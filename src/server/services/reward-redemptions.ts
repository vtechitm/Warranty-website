import type { Prisma, RedemptionStatus } from "@prisma/client";
import type { z } from "zod";
import { prisma, type Tx } from "../db";
import { AppError, conflict, notFound } from "../errors";
import { randomString } from "../crypto";
import { assertCan, type Actor, type ClinicActor } from "../auth/permissions";
import type { redeemSchema } from "../validation";
import { audit } from "./audit";
import { expireDuePoints, lockBalance, postEntry, readWallet } from "./reward-ledger";
import { requireProgram } from "./reward-program";

/** Gifts shown on the public page and in the clinic area. Never exchangeable for money. */
export async function listGifts() {
  await requireProgram();
  const gifts = await prisma.rewardGift.findMany({ where: { isActive: true }, orderBy: [{ sortOrder: "asc" }, { pointsCost: "asc" }, { name: "asc" }] });
  return gifts.map((g) => ({ id: g.id, name: g.name, description: g.description, imageUrl: g.imageUrl, pointsCost: g.pointsCost, inStock: g.stock > 0 }));
}
export type GiftCard = Awaited<ReturnType<typeof listGifts>>[number];

async function newNumber(tx: Tx) {
  for (;;) {
    const number = `DQ${randomString(8, "0123456789")}`;
    if (!(await tx.rewardRedemption.findUnique({ where: { number }, select: { id: true } }))) return number;
  }
}

/** Points and stock leave in one transaction: the clinic's balance row is locked, then the gift is taken conditionally. */
export async function redeemGift(clinic: ClinicActor, input: z.infer<typeof redeemSchema>) {
  await requireProgram();
  const accountId = clinic.clinicAccountId;
  return prisma.$transaction(async (tx) => {
    await expireDuePoints(tx, accountId); // takes the balance lock
    const again = await tx.rewardRedemption.findUnique({ where: { accountId_requestId: { accountId, requestId: input.requestId } } });
    if (again) return { id: again.id, number: again.number, status: again.status };

    const gift = await tx.rewardGift.findFirst({ where: { id: input.giftId, isActive: true } });
    if (!gift) throw conflict("Món quà này không còn trong chương trình", "GIFT_UNAVAILABLE");
    if (gift.pointsCost !== input.pointsCost) throw conflict("Số điểm của món quà vừa thay đổi. Vui lòng tải lại trang.", "PRICE_CHANGED");
    const wallet = await readWallet(tx, accountId);
    if (wallet.available < gift.pointsCost) {
      throw conflict(wallet.available < 0 ? "Số điểm khả dụng đang âm vì có thẻ bị điều chỉnh. Bạn đổi quà được khi điểm đã bù đủ." : "Chưa đủ điểm khả dụng để đổi món quà này", "NOT_ENOUGH_POINTS");
    }
    const taken = await tx.rewardGift.updateMany({ where: { id: gift.id, isActive: true, stock: { gte: 1 }, pointsCost: gift.pointsCost }, data: { stock: { decrement: 1 } } });
    if (!taken.count) throw conflict("Món quà này vừa hết hàng", "OUT_OF_STOCK");

    const r = await tx.rewardRedemption.create({
      data: {
        number: await newNumber(tx), accountId, giftId: gift.id, requestId: input.requestId, giftName: gift.name, pointsCost: gift.pointsCost,
        recipientName: input.recipientName, address: input.address, note: input.note, events: { create: { toStatus: "PENDING" } },
      },
    });
    await postEntry(tx, { accountId, kind: "REDEEM", delta: -gift.pointsCost, key: `redeem:${r.id}`, redemptionId: r.id, reason: `Đổi quà ${gift.name}` });
    await audit(clinic, { action: "reward.redeem", entityType: "RewardRedemption", entityId: r.id, metadata: { number: r.number, gift: gift.name, points: gift.pointsCost } }, tx);
    return { id: r.id, number: r.number, status: r.status };
  }, { timeout: 20_000 });
}

export async function listClinicRedemptions(clinic: ClinicActor, params: { page: number; pageSize: number }) {
  await requireProgram();
  const where = { accountId: clinic.clinicAccountId };
  const [rows, total] = await Promise.all([
    prisma.rewardRedemption.findMany({ where, orderBy: { createdAt: "desc" }, skip: (params.page - 1) * params.pageSize, take: params.pageSize }),
    prisma.rewardRedemption.count({ where }),
  ]);
  return { items: rows.map((r) => ({ id: r.id, number: r.number, giftName: r.giftName, pointsCost: r.pointsCost, status: r.status, statusNote: r.statusNote, address: r.address, createdAt: r.createdAt })), total };
}

const NEXT: Record<RedemptionStatus, RedemptionStatus[]> = { PENDING: ["SHIPPING", "CANCELLED"], SHIPPING: ["RECEIVED", "CANCELLED"], RECEIVED: [], CANCELLED: [] };

async function moveRedemption(tx: Tx, where: Prisma.RewardRedemptionWhereInput, to: RedemptionStatus, note: string | null, actorId: string | null, from?: RedemptionStatus) {
  const peek = await tx.rewardRedemption.findFirst({ where, select: { id: true, accountId: true } });
  if (!peek) throw notFound("Yêu cầu đổi quà không tồn tại");
  // Same lock order as redeeming: balance first, gift last. It also serializes two reviewers.
  const balance = await lockBalance(tx, peek.accountId);
  const r = await tx.rewardRedemption.findUniqueOrThrow({ where: { id: peek.id } });
  if (from === "PENDING" && r.status === "SHIPPING") throw conflict("Quà đang được giao. Vui lòng liên hệ Vtech nếu muốn hủy.", "REDEMPTION_STATE");
  if (!NEXT[r.status].includes(to)) throw conflict("Trạng thái yêu cầu đã thay đổi, vui lòng tải lại trang", "REDEMPTION_STATE");
  if (to === "SHIPPING" && balance < 0) throw conflict("Số dư của nha khoa đang âm vì có thẻ bị thu hồi hoặc điều chỉnh. Hãy đợi bù đủ điểm hoặc hủy yêu cầu.", "NEGATIVE_BALANCE");
  await tx.rewardRedemption.update({ where: { id: r.id }, data: { status: to, statusNote: note ?? r.statusNote } });
  await tx.rewardRedemptionEvent.create({ data: { redemptionId: r.id, fromStatus: r.status, toStatus: to, note, actorId } });
  if (to === "CANCELLED") {
    await postEntry(tx, { accountId: r.accountId, kind: "REFUND", delta: r.pointsCost, key: `refund:${r.id}`, redemptionId: r.id, reason: `Hủy đổi quà ${r.giftName}`, actorId });
    await tx.rewardGift.update({ where: { id: r.giftId }, data: { stock: { increment: 1 } } });
  }
  return r;
}

/** The clinic may withdraw a request that is not approved yet, or say the gift arrived. */
export async function changeOwnRedemption(clinic: ClinicActor, id: string, to: "CANCELLED" | "RECEIVED") {
  await requireProgram();
  return prisma.$transaction(async (tx) => {
    const r = await moveRedemption(tx, { id, accountId: clinic.clinicAccountId }, to, to === "CANCELLED" ? "Nha khoa hủy yêu cầu" : "Nha khoa xác nhận đã nhận", null, to === "CANCELLED" ? "PENDING" : undefined);
    await audit(clinic, { action: `reward.redemption_${to.toLowerCase()}`, entityType: "RewardRedemption", entityId: id, metadata: { number: r.number, from: r.status } }, tx);
    return { status: to };
  }, { timeout: 20_000 });
}

export async function reviewRedemption(actor: Actor, id: string, to: "SHIPPING" | "RECEIVED" | "CANCELLED", note: string | null) {
  assertCan(actor, "rewards:review");
  if (to === "CANCELLED" && !note) throw new AppError("VALIDATION_ERROR", "Vui lòng nhập lý do hủy");
  return prisma.$transaction(async (tx) => {
    const r = await moveRedemption(tx, { id }, to, note, actor.userId);
    await audit(actor, { action: `reward.redemption_${to.toLowerCase()}`, entityType: "RewardRedemption", entityId: id, metadata: { number: r.number, from: r.status, note } }, tx);
    return { status: to };
  }, { timeout: 20_000 });
}
