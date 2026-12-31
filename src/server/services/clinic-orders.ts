import type { ClinicOrder, ClinicOrderStatus, Prisma } from "@prisma/client";
import type { z } from "zod";
import { prisma, type Tx } from "../db";
import { AppError, conflict, notFound } from "../errors";
import { decryptField, randomString } from "../crypto";
import { rateLimit } from "../rate-limit";
import { assertCan, requireLab, type Actor, type ClinicActor } from "../auth/permissions";
import type { clinicOrderSchema } from "../validation";
import { audit } from "./audit";
import { normalizeCode } from "./warranty-codes";
import { claimForOrder, completeOrder } from "./reward-claims";
import { requireProgram } from "./reward-program";
import { todayVN } from "./validity";

/**
 * Orders a clinic places with a laboratory through the brand site. One order = one case = one card. It never carries
 * the patient's name or phone. Points follow the card: they are given once the card is activated AND the clinic
 * confirmed it received the work, whichever happens last.
 */
export const LAB_ORDER_CONSENT_VERSION = "2026-12";

const OPEN: ClinicOrderStatus[] = ["SENT", "ACCEPTED", "IN_PROGRESS", "DELIVERED"];
/** Orders a card can be activated for. */
const WORKING: ClinicOrderStatus[] = ["ACCEPTED", "IN_PROGRESS", "DELIVERED"];

export type LabOrderAction = "accept" | "start" | "deliver" | "reject" | "cancel";
const LAB_ACTIONS: Record<LabOrderAction, { from: ClinicOrderStatus[]; to: ClinicOrderStatus; reason?: true }> = {
  accept: { from: ["SENT"], to: "ACCEPTED" },
  start: { from: ["ACCEPTED"], to: "IN_PROGRESS" },
  deliver: { from: ["ACCEPTED", "IN_PROGRESS"], to: "DELIVERED" },
  reject: { from: ["SENT"], to: "REJECTED", reason: true },
  cancel: { from: ["ACCEPTED", "IN_PROGRESS", "DELIVERED"], to: "CANCELLED", reason: true },
};

// ─────────────── What a clinic can choose ───────────────

/** Labs a clinic may order from: active, authorized for the brand, and they agreed to be listed. */
const listedLab = (brandId: string): Prisma.LaboratoryWhereInput => ({
  status: "ACTIVE", deletedAt: null, brands: { some: { brandId } }, orderSetting: { acceptsOrders: true },
});

export async function orderOptions() {
  const program = await requireProgram();
  const [labs, products] = await Promise.all([
    prisma.laboratory.findMany({ where: listedLab(program.brandId), orderBy: { name: "asc" }, select: { id: true, name: true, address: true, orderSetting: { select: { publicNote: true } } } }),
    prisma.product.findMany({ where: { brandId: program.brandId, isActive: true, deletedAt: null }, orderBy: { name: "asc" }, select: { id: true, name: true, materialType: true } }),
  ]);
  return { labs: labs.map((l) => ({ id: l.id, name: l.name, address: l.address, note: l.orderSetting?.publicNote ?? null })), products };
}

// ─────────────── Clinic side ───────────────

async function newOrderNumber(tx: Tx) {
  for (;;) {
    const orderNumber = `DR${randomString(8, "0123456789")}`;
    if (!(await tx.clinicOrder.findUnique({ where: { orderNumber }, select: { id: true } }))) return orderNumber;
  }
}

export async function createOrder(clinic: ClinicActor, input: z.infer<typeof clinicOrderSchema>) {
  const program = await requireProgram();
  rateLimit(`clinic:order:${clinic.clinicAccountId}`, 60, 60 * 60_000);
  if (input.neededBy && input.neededBy < todayVN()) throw new AppError("VALIDATION_ERROR", "Ngày cần không thể ở quá khứ");
  return prisma.$transaction(async (tx) => {
    const [lab, product, account] = await Promise.all([
      tx.laboratory.findFirst({ where: { id: input.laboratoryId, ...listedLab(program.brandId) } }),
      tx.product.findFirst({ where: { id: input.productId, brandId: program.brandId, isActive: true, deletedAt: null } }),
      tx.clinicAccount.findUniqueOrThrow({ where: { id: clinic.clinicAccountId } }),
    ]);
    if (!lab) throw conflict("Labo này hiện không nhận đơn", "LAB_UNAVAILABLE");
    if (!product) throw conflict("Sản phẩm không còn được đặt", "PRODUCT_UNAVAILABLE");
    const order = await tx.clinicOrder.create({
      data: {
        orderNumber: await newOrderNumber(tx), accountId: account.id, laboratoryId: lab.id, productId: product.id,
        restorationType: input.restorationType, teeth: input.teeth.slice().sort((a, b) => a - b), shade: input.shade, caseRef: input.caseRef,
        dentistName: input.dentistName, neededBy: input.neededBy ?? null, note: input.note,
        clinicName: account.clinicName, contactName: account.contactName, phoneEnc: account.phoneEnc, address: account.address,
        events: { create: { toStatus: "SENT" } },
      },
    });
    await audit(clinic, { action: "clinic_order.create", entityType: "ClinicOrder", entityId: order.id, laboratoryId: lab.id, metadata: { orderNumber: order.orderNumber, product: product.sku, units: input.teeth.length } }, tx);
    return { id: order.id, orderNumber: order.orderNumber };
  });
}

const orderInclude = {
  laboratory: { select: { name: true, phone: true } },
  product: { select: { id: true, name: true } },
  warrantyCode: { select: { code: true, revokedAt: true, case: { select: { unitCount: true } } } },
} satisfies Prisma.ClinicOrderInclude;

export async function listClinicOrders(clinic: ClinicActor, params: { page: number; pageSize: number }) {
  await requireProgram();
  const where = { accountId: clinic.clinicAccountId };
  const [items, total] = await Promise.all([
    prisma.clinicOrder.findMany({ where, orderBy: { createdAt: "desc" }, skip: (params.page - 1) * params.pageSize, take: params.pageSize, include: orderInclude }),
    prisma.clinicOrder.count({ where }),
  ]);
  return {
    items: items.map((o) => ({ id: o.id, orderNumber: o.orderNumber, status: o.status, laboratory: o.laboratory.name, product: o.product.name, teeth: o.teeth, caseRef: o.caseRef, neededBy: o.neededBy, receivedAt: o.receivedAt, createdAt: o.createdAt })),
    total,
  };
}

export async function getClinicOrder(clinic: ClinicActor, id: string) {
  await requireProgram();
  const o = await prisma.clinicOrder.findFirst({ where: { id, accountId: clinic.clinicAccountId }, include: { ...orderInclude, events: { orderBy: { createdAt: "asc" } } } });
  if (!o) throw notFound("Đơn không tồn tại");
  const claim = o.warrantyCodeId ? await prisma.rewardClaim.findFirst({ where: { accountId: o.accountId, warrantyCodeId: o.warrantyCodeId } }) : null;
  const card = o.warrantyCode && !o.warrantyCode.revokedAt ? o.warrantyCode : null;
  return {
    id: o.id, orderNumber: o.orderNumber, status: o.status, laboratory: o.laboratory, product: o.product, restorationType: o.restorationType, teeth: o.teeth, shade: o.shade,
    caseRef: o.caseRef, dentistName: o.dentistName, neededBy: o.neededBy, note: o.note, closeReason: o.closeReason, receivedAt: o.receivedAt, createdAt: o.createdAt,
    card: card ? { code: card.code, unitCount: card.case?.unitCount ?? null } : null,
    claim: claim ? { status: claim.status, points: claim.points, availableAt: claim.availableAt } : null,
    events: o.events.map((e) => ({ id: e.id, toStatus: e.toStatus, note: e.note, createdAt: e.createdAt })),
  };
}
export type ClinicOrderDetail = Awaited<ReturnType<typeof getClinicOrder>>;

/** Locks an order, its card first (see the lock order in reward-ledger.ts). `where` limits it to its owner. */
async function lockOrder(tx: Tx, where: { id: string; accountId?: string; laboratoryId?: string }) {
  const peek = await tx.clinicOrder.findFirst({ where, select: { id: true, warrantyCodeId: true } });
  if (!peek) throw notFound("Đơn không tồn tại");
  if (peek.warrantyCodeId) {
    await tx.$queryRaw`SELECT "id" FROM "WarrantyCode" WHERE "id" = ${peek.warrantyCodeId}::uuid FOR UPDATE`;
    await tx.$queryRaw`SELECT "id" FROM "RestorationCase" WHERE "warrantyCodeId" = ${peek.warrantyCodeId}::uuid FOR UPDATE`;
  }
  await tx.$queryRaw`SELECT "id" FROM "ClinicOrder" WHERE "id" = ${peek.id}::uuid FOR UPDATE`;
  const order = await tx.clinicOrder.findUniqueOrThrow({ where: { id: peek.id }, include: { warrantyCode: { select: { revokedAt: true } } } });
  // The lab attached a card between the two reads: start over rather than lock in the wrong order.
  if (order.warrantyCodeId !== peek.warrantyCodeId) throw conflict("Đơn vừa được cập nhật, vui lòng thử lại");
  return order;
}

const hasCard = (o: { warrantyCodeId: string | null; warrantyCode: { revokedAt: Date | null } | null }) => Boolean(o.warrantyCodeId && !o.warrantyCode?.revokedAt);

export async function cancelOrder(clinic: ClinicActor, id: string, reason: string) {
  await requireProgram();
  return prisma.$transaction(async (tx) => {
    const o = await lockOrder(tx, { id, accountId: clinic.clinicAccountId });
    if (!["SENT", "ACCEPTED"].includes(o.status) || hasCard(o)) throw conflict("Labo đã bắt đầu làm. Vui lòng liên hệ labo để hủy đơn.", "ORDER_STARTED");
    await tx.clinicOrder.update({ where: { id }, data: { status: "CANCELLED", closeReason: reason } });
    await tx.clinicOrderEvent.create({ data: { orderId: id, fromStatus: o.status, toStatus: "CANCELLED", note: `Nha khoa hủy: ${reason}` } });
    await audit(clinic, { action: "clinic_order.cancel", entityType: "ClinicOrder", entityId: id, laboratoryId: o.laboratoryId, metadata: { orderNumber: o.orderNumber, reason } }, tx);
    return { status: "CANCELLED" as const, points: null, message: null };
  });
}

/**
 * The clinic received the work. With an activated card the order is completed and its points are given; without one it
 * waits for the lab to activate the card. Pressing it again on a completed order retries points refused earlier.
 */
export async function confirmReceived(clinic: ClinicActor, id: string) {
  await requireProgram();
  return prisma.$transaction(async (tx) => {
    const o = await lockOrder(tx, { id, accountId: clinic.clinicAccountId });
    if (o.status !== "DELIVERED" && o.status !== "COMPLETED") throw conflict("Labo chưa báo đã giao đơn này", "NOT_DELIVERED");
    if (o.status === "DELIVERED" && !hasCard(o)) {
      if (!o.receivedAt) {
        await tx.clinicOrder.update({ where: { id }, data: { receivedAt: new Date() } });
        await tx.clinicOrderEvent.create({ data: { orderId: id, fromStatus: o.status, toStatus: o.status, note: "Nha khoa xác nhận đã nhận, chờ labo kích hoạt thẻ" } });
        await audit(clinic, { action: "clinic_order.received", entityType: "ClinicOrder", entityId: id, laboratoryId: o.laboratoryId, metadata: { orderNumber: o.orderNumber, card: false } }, tx);
      }
      return { status: o.status, points: null, message: "Đã ghi nhận. Đơn sẽ hoàn thành và cộng điểm khi labo kích hoạt thẻ bảo hành." };
    }
    if (o.status === "DELIVERED") {
      await completeOrder(tx, o, "Nha khoa xác nhận đã nhận");
      await audit(clinic, { action: "clinic_order.received", entityType: "ClinicOrder", entityId: id, laboratoryId: o.laboratoryId, metadata: { orderNumber: o.orderNumber, card: true } }, tx);
    }
    const r = await claimForOrder(tx, o);
    return { status: "COMPLETED" as const, points: r.claim?.points ?? null, message: r.reason };
  }, { timeout: 20_000 });
}

// ─────────────── Laboratory side ───────────────

/** Open orders of the lab, for the badge in its menu. null = programme off (menu hidden). */
export async function labOrderBadge(laboratoryId: string): Promise<number | null> {
  const program = await requireProgram().catch(() => null);
  if (!program) return null;
  const authorized = await prisma.laboratoryBrand.findUnique({ where: { laboratoryId_brandId: { laboratoryId, brandId: program.brandId } } });
  if (!authorized) return null;
  return prisma.clinicOrder.count({ where: { laboratoryId, status: "SENT" } });
}

export async function getOrderSetting(actor: Actor) {
  assertCan(actor, "clinic-orders:handle");
  const laboratoryId = requireLab(actor);
  await requireProgram();
  const s = await prisma.labOrderSetting.findUnique({ where: { laboratoryId } });
  return { acceptsOrders: s?.acceptsOrders ?? false, publicNote: s?.publicNote ?? null, consentAt: s?.consentAt ?? null };
}

export async function updateOrderSetting(actor: Actor, input: { acceptsOrders: boolean; publicNote: string | null }) {
  assertCan(actor, "clinic-orders:settings");
  const laboratoryId = requireLab(actor);
  await requireProgram();
  const consent = input.acceptsOrders ? { consentAt: new Date(), consentById: actor.userId } : {};
  return prisma.$transaction(async (tx) => {
    const s = await tx.labOrderSetting.upsert({ where: { laboratoryId }, create: { laboratoryId, ...input, ...consent }, update: { ...input, ...consent } });
    await audit(actor, { action: "clinic_order.lab_setting", entityType: "Laboratory", entityId: laboratoryId, laboratoryId, metadata: { ...input, consentVersion: LAB_ORDER_CONSENT_VERSION } }, tx);
    return { acceptsOrders: s.acceptsOrders, publicNote: s.publicNote, consentAt: s.consentAt };
  });
}

export async function listLabOrders(actor: Actor, params: { status?: ClinicOrderStatus; open?: boolean; page: number; pageSize: number }) {
  assertCan(actor, "clinic-orders:handle");
  const laboratoryId = requireLab(actor);
  await requireProgram();
  const where: Prisma.ClinicOrderWhereInput = { laboratoryId, status: params.status ?? (params.open ? { in: OPEN } : undefined) };
  const [items, total] = await Promise.all([
    prisma.clinicOrder.findMany({ where, orderBy: { createdAt: "desc" }, skip: (params.page - 1) * params.pageSize, take: params.pageSize, include: orderInclude }),
    prisma.clinicOrder.count({ where }),
  ]);
  return {
    items: items.map((o) => ({
      id: o.id, orderNumber: o.orderNumber, status: o.status, clinicName: o.clinicName, dentistName: o.dentistName, product: o.product.name, teeth: o.teeth, shade: o.shade, caseRef: o.caseRef,
      neededBy: o.neededBy, receivedAt: o.receivedAt, createdAt: o.createdAt, code: o.warrantyCode && !o.warrantyCode.revokedAt ? o.warrantyCode.code : null,
    })),
    total,
  };
}

export async function getLabOrder(actor: Actor, id: string) {
  assertCan(actor, "clinic-orders:handle");
  const laboratoryId = requireLab(actor);
  await requireProgram();
  const o = await prisma.clinicOrder.findFirst({ where: { id, laboratoryId }, include: { ...orderInclude, events: { orderBy: { createdAt: "asc" } } } });
  if (!o) throw notFound("Đơn không tồn tại");
  return {
    id: o.id, orderNumber: o.orderNumber, status: o.status, product: o.product, restorationType: o.restorationType, teeth: o.teeth, shade: o.shade, caseRef: o.caseRef,
    dentistName: o.dentistName, neededBy: o.neededBy, note: o.note, closeReason: o.closeReason, receivedAt: o.receivedAt, createdAt: o.createdAt,
    clinic: { name: o.clinicName, contactName: o.contactName, phone: decryptField(o.phoneEnc), address: o.address },
    code: o.warrantyCode && !o.warrantyCode.revokedAt ? o.warrantyCode.code : null,
    events: o.events.map((e) => ({ id: e.id, toStatus: e.toStatus, note: e.note, createdAt: e.createdAt })),
  };
}
export type LabOrderDetail = Awaited<ReturnType<typeof getLabOrder>>;

export async function changeOrderByLab(actor: Actor, id: string, action: LabOrderAction, reason: string | null) {
  assertCan(actor, "clinic-orders:handle");
  const laboratoryId = requireLab(actor);
  await requireProgram();
  const step = LAB_ACTIONS[action];
  if (step.reason && !reason) throw new AppError("VALIDATION_ERROR", "Vui lòng nhập lý do");
  return prisma.$transaction(async (tx) => {
    const o = await lockOrder(tx, { id, laboratoryId });
    if (!step.from.includes(o.status)) throw conflict("Trạng thái đơn đã thay đổi, vui lòng tải lại trang", "ORDER_STATE");
    if (action === "cancel" && hasCard(o)) throw conflict("Đơn đã có thẻ kích hoạt nên không hủy được. Liên hệ Vtech nếu cần thu hồi thẻ.", "ORDER_HAS_CARD");
    await tx.clinicOrder.update({ where: { id }, data: { status: step.to, ...(step.reason ? { closeReason: reason } : {}) } });
    await tx.clinicOrderEvent.create({ data: { orderId: id, fromStatus: o.status, toStatus: step.to, note: reason, actorId: actor.userId } });
    await audit(actor, { action: `clinic_order.${action}`, entityType: "ClinicOrder", entityId: id, laboratoryId, metadata: { orderNumber: o.orderNumber, reason } }, tx);
    return { status: step.to };
  });
}

/** Called inside the activation transaction, before the case is created. */
export async function lockOrderForCard(tx: Tx, laboratoryId: string, orderId: string, productId: string): Promise<ClinicOrder> {
  await requireProgram(tx);
  await tx.$queryRaw`SELECT "id" FROM "ClinicOrder" WHERE "id" = ${orderId}::uuid AND "laboratoryId" = ${laboratoryId}::uuid FOR UPDATE`;
  const o = await tx.clinicOrder.findFirst({ where: { id: orderId, laboratoryId }, include: { warrantyCode: { select: { revokedAt: true } } } });
  if (!o) throw notFound("Đơn không tồn tại");
  if (!WORKING.includes(o.status)) throw conflict("Hãy nhận đơn trước khi kích hoạt thẻ cho đơn", "ORDER_STATE");
  // A revoked card may be replaced by a new one.
  if (hasCard(o)) throw conflict("Đơn này đã có thẻ kích hoạt", "ORDER_HAS_CARD");
  if (o.productId !== productId) throw conflict("Thẻ thuộc loại phôi khác với sản phẩm trong đơn. Hãy dùng thẻ đúng loại phôi.", "ORDER_PRODUCT_MISMATCH");
  return o;
}

/** Binds an activated card to its order; completes the order when the clinic had already confirmed it. */
export async function attachCardToOrder(tx: Tx, actor: Actor, order: ClinicOrder, card: { warrantyCodeId: string; code: string }) {
  const updated = await tx.clinicOrder.update({ where: { id: order.id }, data: { warrantyCodeId: card.warrantyCodeId, cardReleasedAt: null } });
  await tx.clinicOrderEvent.create({ data: { orderId: order.id, fromStatus: order.status, toStatus: order.status, note: `Labo kích hoạt thẻ ${card.code}`, actorId: actor.userId } });
  await audit(actor, { action: "clinic_order.card", entityType: "ClinicOrder", entityId: order.id, laboratoryId: order.laboratoryId, metadata: { orderNumber: order.orderNumber, code: card.code } }, tx);
  if (updated.receivedAt && updated.status === "DELIVERED") {
    await completeOrder(tx, updated, "Thẻ đã kích hoạt, nha khoa đã nhận trước đó", actor.userId);
    await claimForOrder(tx, updated);
  }
}

/** The lab activated the card without opening the order: attach it afterwards, unless its points were already taken. */
export async function linkCardToOrder(actor: Actor, orderId: string, rawCode: string) {
  assertCan(actor, "clinic-orders:handle");
  const laboratoryId = requireLab(actor);
  return prisma.$transaction(async (tx) => {
    const code = normalizeCode(rawCode);
    await tx.$queryRaw`SELECT "id" FROM "WarrantyCode" WHERE "code" = ${code} FOR UPDATE`;
    const wc = await tx.warrantyCode.findUnique({ where: { code }, include: { case: { select: { laboratoryId: true } }, rewardClaims: { where: { status: "ACTIVE" } }, clinicOrder: { select: { id: true } } } });
    if (!wc?.case || wc.case.laboratoryId !== laboratoryId) throw notFound("Không tìm thấy thẻ này trong các ca labo đã kích hoạt");
    if (wc.revokedAt) throw conflict("Thẻ đã bị thu hồi");
    if (wc.clinicOrder) throw conflict("Thẻ này đã gắn với một đơn khác", "CARD_HAS_ORDER");
    const order = await lockOrderForCard(tx, laboratoryId, orderId, wc.productId);
    if (wc.rewardClaims.length && wc.rewardClaims[0].accountId !== order.accountId) throw conflict("Thẻ này đã được tích điểm nên không gắn vào đơn được. Vui lòng liên hệ Vtech.", "CARD_CLAIMED");
    await attachCardToOrder(tx, actor, order, { warrantyCodeId: wc.id, code });
    return { code };
  }, { timeout: 20_000 });
}
