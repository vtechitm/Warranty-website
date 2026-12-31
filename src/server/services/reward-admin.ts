import ExcelJS from "exceljs";
import type { ClinicAccountStatus, ClinicOrderStatus, Prisma, RedemptionStatus, RewardDisputeStatus } from "@prisma/client";
import type { z } from "zod";
import { fmtDate, fmtDateTimeVN } from "@/lib/format";
import { CLINIC_ORDER_STATUS, REDEMPTION_STATUS, REWARD_ENTRY_KIND } from "@/lib/rewards";
import { prisma } from "../db";
import { AppError, conflict, notFound } from "../errors";
import { decryptField, normalizePhone, phoneHash } from "../crypto";
import { clinicOtpProvider } from "../otp";
import { env } from "../env";
import { assertCan, type Actor } from "../auth/permissions";
import type { rewardGiftSchema, rewardGiftUpdateSchema, rewardProgramSchema, rewardRuleSchema } from "../validation";
import { audit } from "./audit";
import { lockBalance, postEntry, readWallet } from "./reward-ledger";
import { getProgram, REWARD_BRAND_SLUG } from "./reward-program";

/** Vtech's side of the rewards programme. Usable while the switch is off, so it can be prepared and wound down. */

async function rewardBrand() {
  const brand = await prisma.brand.findFirst({ where: { slug: REWARD_BRAND_SLUG, deletedAt: null }, select: { id: true, name: true } });
  if (!brand) throw conflict("Chưa có thương hiệu Ceramill trên hệ thống. Hãy tạo thương hiệu trước.", "NO_REWARD_BRAND");
  return brand;
}

// ─────────────── Programme, rules ───────────────

export async function rewardOverview(actor: Actor) {
  assertCan(actor, "rewards:read");
  const program = await getProgram();
  const [accounts, balances, debts, pending, openRedemptions, openDisputes, orders] = await Promise.all([
    prisma.clinicAccount.count(),
    prisma.rewardBalance.aggregate({ where: { balance: { gt: 0 } }, _sum: { balance: true } }),
    prisma.rewardBalance.aggregate({ where: { balance: { lt: 0 } }, _sum: { balance: true }, _count: true }),
    prisma.rewardClaim.aggregate({ where: { status: "ACTIVE", OR: [{ availableAt: { gt: new Date() } }, { heldAt: { not: null } }] }, _sum: { points: true } }),
    prisma.rewardRedemption.count({ where: { status: "PENDING" } }),
    prisma.rewardDispute.count({ where: { status: "OPEN" } }),
    prisma.clinicOrder.count({ where: { status: { in: ["SENT", "ACCEPTED", "IN_PROGRESS", "DELIVERED"] } } }),
  ]);
  const e = env();
  return {
    enabled: program?.enabled ?? false,
    accounts, openRedemptions, openDisputes, openOrders: orders,
    /** Points Vtech still owes: every positive balance, pending included. */
    outstanding: balances._sum.balance ?? 0,
    pending: pending._sum.points ?? 0,
    negative: { points: debts._sum.balance ?? 0, accounts: debts._count },
    otp: { provider: e.CLINIC_OTP_PROVIDER, ready: clinicOtpProvider() !== null, real: clinicOtpProvider() !== null && e.CLINIC_OTP_PROVIDER !== "console" },
  };
}

export async function getProgramSettings(actor: Actor) {
  assertCan(actor, "rewards:read");
  const brand = await rewardBrand();
  const [program, products] = await Promise.all([
    prisma.rewardProgram.findUnique({ where: { brandId: brand.id } }),
    prisma.product.findMany({ where: { brandId: brand.id, deletedAt: null }, orderBy: { name: "asc" }, select: { id: true, sku: true, name: true, isActive: true, rewardRules: { orderBy: { effectiveFrom: "desc" }, include: { _count: { select: { claims: true } } } } } }),
  ]);
  return {
    brand,
    program: {
      enabled: program?.enabled ?? false, claimFrom: program?.claimFrom ?? null, waitDays: program?.waitDays ?? 30, expiryMonths: program?.expiryMonths ?? null, monthlyCap: program?.monthlyCap ?? null,
      termsVersion: program?.termsVersion ?? "", termsBody: program?.termsBody ?? "", flagScanCount: program?.flagScanCount ?? 10, flagScanHours: program?.flagScanHours ?? 24, flagClinicNames: program?.flagClinicNames ?? 3,
    },
    products: products.map((p) => ({ id: p.id, sku: p.sku, name: p.name, isActive: p.isActive, rules: p.rewardRules.map((r) => ({ id: r.id, pointsPerTooth: r.pointsPerTooth, effectiveFrom: r.effectiveFrom, used: r._count.claims })) })),
  };
}

export async function updateProgram(actor: Actor, input: z.infer<typeof rewardProgramSchema>) {
  assertCan(actor, "rewards:manage");
  const brand = await rewardBrand();
  const { legalConfirmed, ...data } = input;
  if (data.enabled) {
    if (!data.claimFrom) throw new AppError("VALIDATION_ERROR", "Hãy chọn ngày bắt đầu nhận thẻ trước khi bật chương trình");
    if (!data.termsVersion || !data.termsBody) throw new AppError("VALIDATION_ERROR", "Hãy nhập phiên bản và nội dung điều khoản trước khi bật chương trình");
  }
  return prisma.$transaction(async (tx) => {
    const before = await tx.rewardProgram.findUnique({ where: { brandId: brand.id } });
    if (data.enabled && !before?.enabled && !legalConfirmed) throw new AppError("VALIDATION_ERROR", "Chỉ bật chương trình sau khi luật sư đã đồng ý. Hãy đánh dấu xác nhận.", undefined, "LEGAL_CONFIRMATION");
    if (before && before.termsBody && before.termsBody !== data.termsBody && before.termsVersion === data.termsVersion) throw new AppError("VALIDATION_ERROR", "Nội dung điều khoản đã đổi, hãy đổi cả số phiên bản", undefined, "TERMS_VERSION");
    await tx.rewardProgram.upsert({ where: { brandId: brand.id }, create: { brandId: brand.id, ...data }, update: data });
    // The terms text is long: the log keeps its version.
    const summary = { ...data, termsBody: undefined, claimFrom: data.claimFrom?.toISOString().slice(0, 10) ?? null };
    await audit(actor, { action: before?.enabled === data.enabled || (!before && !data.enabled) ? "reward.program_update" : data.enabled ? "reward.program_on" : "reward.program_off", entityType: "RewardProgram", entityId: brand.id, metadata: { ...summary, ...(legalConfirmed ? { legalConfirmed } : {}) } }, tx);
    return { enabled: data.enabled };
  });
}

export async function createRule(actor: Actor, input: z.infer<typeof rewardRuleSchema>) {
  assertCan(actor, "rewards:manage");
  const brand = await rewardBrand();
  const product = await prisma.product.findFirst({ where: { id: input.productId, brandId: brand.id, deletedAt: null } });
  if (!product) throw notFound("Sản phẩm không thuộc chương trình");
  const key = { productId: input.productId, effectiveFrom: input.effectiveFrom };
  if (await prisma.rewardRule.findUnique({ where: { productId_effectiveFrom: key } })) throw conflict("Sản phẩm đã có mức điểm từ ngày này. Hãy xóa mức cũ (nếu chưa dùng) hoặc chọn ngày khác.", "RULE_EXISTS");
  const rule = await prisma.rewardRule.create({ data: { ...input, createdById: actor.userId } });
  await audit(actor, { action: "reward.rule_create", entityType: "RewardRule", entityId: rule.id, metadata: { product: product.sku, pointsPerTooth: input.pointsPerTooth, effectiveFrom: input.effectiveFrom.toISOString().slice(0, 10) } });
  return { id: rule.id };
}

/** Only a rule no card has used yet can go; used rules are part of the history. */
export async function deleteRule(actor: Actor, id: string) {
  assertCan(actor, "rewards:manage");
  const rule = await prisma.rewardRule.findUnique({ where: { id }, include: { product: { select: { sku: true } }, _count: { select: { claims: true } } } });
  if (!rule) throw notFound("Mức điểm không tồn tại");
  if (rule._count.claims) throw conflict("Mức điểm đã được dùng nên không xóa được. Hãy thêm mức mới với ngày hiệu lực khác.", "RULE_USED");
  await prisma.rewardRule.delete({ where: { id } });
  await audit(actor, { action: "reward.rule_delete", entityType: "RewardRule", entityId: id, metadata: { product: rule.product.sku, pointsPerTooth: rule.pointsPerTooth } });
  return { ok: true };
}

// ─────────────── Gifts ───────────────

export async function listGiftsAdmin(actor: Actor) {
  assertCan(actor, "rewards:read");
  return prisma.rewardGift.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }], include: { _count: { select: { redemptions: { where: { status: { not: "CANCELLED" } } } } } } });
}

export async function createGift(actor: Actor, input: z.infer<typeof rewardGiftSchema>) {
  assertCan(actor, "rewards:manage");
  const gift = await prisma.rewardGift.create({ data: input });
  await audit(actor, { action: "reward.gift_create", entityType: "RewardGift", entityId: gift.id, metadata: { name: gift.name, pointsCost: gift.pointsCost, stock: gift.stock } });
  return { id: gift.id };
}

export async function updateGift(actor: Actor, id: string, input: z.infer<typeof rewardGiftUpdateSchema>) {
  assertCan(actor, "rewards:manage");
  const { stockChange, ...data } = input;
  return prisma.$transaction(async (tx) => {
    const n = await tx.rewardGift.updateMany({ where: { id, ...(stockChange && stockChange < 0 ? { stock: { gte: -stockChange } } : {}) }, data: { ...data, ...(stockChange ? { stock: { increment: stockChange } } : {}) } });
    if (!n.count && !(await tx.rewardGift.findUnique({ where: { id } }))) throw notFound("Quà không tồn tại");
    if (!n.count) throw conflict("Không trừ được tồn kho quá số đang có", "STOCK_BELOW_ZERO");
    const gift = await tx.rewardGift.findUniqueOrThrow({ where: { id } });
    await audit(actor, { action: "reward.gift_update", entityType: "RewardGift", entityId: id, metadata: { ...data, stockChange, stock: gift.stock } }, tx);
    return { id, stock: gift.stock };
  });
}

// ─────────────── Clinic accounts and review ───────────────

const like = (q: string): Prisma.StringFilter => ({ contains: q, mode: "insensitive" });
const accountMatch = (q?: string): Prisma.ClinicAccountWhereInput | undefined => (q ? { OR: [{ clinicName: like(q) }, { contactName: like(q) }, ...(phoneHash(q) ? [{ phoneHash: phoneHash(q)! }] : [])] } : undefined);

type Paging = { page: number; pageSize: number };
const slice = (p: Paging) => ({ skip: (p.page - 1) * p.pageSize, take: p.pageSize });

export async function listAccounts(actor: Actor, f: Paging & { q?: string; status?: string }) {
  assertCan(actor, "rewards:read");
  const where: Prisma.ClinicAccountWhereInput = { ...accountMatch(f.q), ...(f.status === "ACTIVE" || f.status === "SUSPENDED" ? { status: f.status } : {}) };
  const [rows, total] = await Promise.all([
    prisma.clinicAccount.findMany({ where, orderBy: { createdAt: "desc" }, ...slice(f), include: { balance: true, _count: { select: { claims: { where: { status: "ACTIVE" } }, orders: true } } } }),
    prisma.clinicAccount.count({ where }),
  ]);
  return { items: rows.map((a) => ({ id: a.id, clinicName: a.clinicName, contactName: a.contactName, phone: decryptField(a.phoneEnc)!, status: a.status, balance: a.balance?.balance ?? 0, cards: a._count.claims, orders: a._count.orders, createdAt: a.createdAt, lastLoginAt: a.lastLoginAt })), total };
}

export type RewardFlag = { code: "LAB_PHONE" | "BURST" | "MANY_NAMES"; message: string };

const sameName = (s: string) => s.normalize("NFC").toLocaleLowerCase("vi").replace(/\s+/g, " ").trim();

/** Hints for the reviewer. They never block anything by themselves. */
async function fraudFlags(phone: string, claims: { claimedAt: Date; clinicName: string | null }[]): Promise<RewardFlag[]> {
  const program = await getProgram();
  const scanCount = program?.flagScanCount ?? 10, scanHours = program?.flagScanHours ?? 24, nameCount = program?.flagClinicNames ?? 3;
  const flags: RewardFlag[] = [];
  const mine = normalizePhone(phone);
  const [labs, users] = await Promise.all([
    prisma.laboratory.findMany({ where: { phone: { not: null } }, select: { name: true, phone: true } }),
    prisma.user.findMany({ where: { phone: { not: null }, laboratoryId: { not: null } }, select: { phone: true, laboratory: { select: { name: true } } } }),
  ]);
  const owners = new Set([...labs.filter((l) => normalizePhone(l.phone) === mine).map((l) => l.name), ...users.filter((u) => normalizePhone(u.phone) === mine).map((u) => `nhân viên ${u.laboratory?.name ?? "labo"}`)]);
  if (owners.size) flags.push({ code: "LAB_PHONE", message: `Số điện thoại tài khoản trùng với labo: ${[...owners].join(", ")}` });

  const times = claims.map((c) => c.claimedAt.getTime()).sort((a, b) => a - b);
  let most = 0;
  for (let i = 0, j = 0; j < times.length; j++) {
    while (times[j] - times[i] > scanHours * 3_600_000) i++;
    most = Math.max(most, j - i + 1);
  }
  if (most >= scanCount) flags.push({ code: "BURST", message: `Tích ${most} thẻ trong vòng ${scanHours} giờ` });

  const names = new Set(claims.map((c) => c.clinicName).filter((n): n is string => Boolean(n)).map(sameName));
  if (names.size >= nameCount) flags.push({ code: "MANY_NAMES", message: `Các thẻ mang ${names.size} tên phòng khám khác nhau` });
  return flags;
}

/** Account with its cards as a reviewer needs them. Case fields are picked one by one: no patient data, no lab notes. */
export async function getAccountReview(actor: Actor, id: string) {
  assertCan(actor, "rewards:read");
  const a = await prisma.clinicAccount.findUnique({ where: { id } });
  if (!a) throw notFound("Tài khoản nha khoa không tồn tại");
  const [claims, wallet, entries] = await Promise.all([
    prisma.rewardClaim.findMany({
      where: { accountId: id }, orderBy: { claimedAt: "desc" },
      include: { product: { select: { name: true } }, laboratory: { select: { name: true } }, warrantyCode: { select: { code: true, activatedAt: true, revokedAt: true } }, restorationCase: { select: { clinicName: true, unitCount: true, suspendedAt: true } } },
    }),
    readWallet(prisma, id),
    prisma.rewardLedgerEntry.findMany({ where: { accountId: id }, orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: 50 }),
  ]);
  const cards = claims.map((c) => ({
    id: c.id, code: c.warrantyCode.code, product: c.product.name, laboratory: c.laboratory.name, clinicName: c.restorationCase.clinicName, unitCount: c.restorationCase.unitCount, points: c.points, source: c.source, status: c.status,
    revoked: Boolean(c.warrantyCode.revokedAt), suspended: Boolean(c.restorationCase.suspendedAt), activatedAt: c.warrantyCode.activatedAt, claimedAt: c.claimedAt, availableAt: c.availableAt, rejectReason: c.rejectReason,
  }));
  const phone = decryptField(a.phoneEnc)!;
  return {
    account: { id: a.id, clinicName: a.clinicName, contactName: a.contactName, phone, address: a.address, status: a.status, suspendedReason: a.suspendedReason, termsVersion: a.termsVersion, termsAcceptedAt: a.termsAcceptedAt, createdAt: a.createdAt, lastLoginAt: a.lastLoginAt },
    wallet, flags: await fraudFlags(phone, cards.filter((c) => c.status === "ACTIVE")), cards,
    entries: entries.map((e) => ({ id: e.id, kind: e.kind, delta: e.delta, balanceAfter: e.balanceAfter, reason: e.reason, createdAt: e.createdAt })),
  };
}
export type AccountReview = Awaited<ReturnType<typeof getAccountReview>>;

export async function setAccountStatus(actor: Actor, id: string, status: ClinicAccountStatus, reason: string | null) {
  assertCan(actor, "rewards:review");
  if (status === "SUSPENDED" && !reason) throw new AppError("VALIDATION_ERROR", "Vui lòng nhập lý do khóa");
  return prisma.$transaction(async (tx) => {
    const locked = status === "SUSPENDED";
    await tx.clinicAccount.update({ where: { id }, data: { status, suspendedAt: locked ? new Date() : null, suspendedReason: locked ? reason : null } });
    if (locked) await tx.clinicSession.updateMany({ where: { accountId: id, revokedAt: null }, data: { revokedAt: new Date() } });
    await audit(actor, { action: locked ? "clinic.suspend" : "clinic.unsuspend", entityType: "ClinicAccount", entityId: id, metadata: { reason } }, tx);
    return { status };
  });
}

/** Manual correction, as a ledger entry. The request id makes a double click count once. */
export async function adjustPoints(actor: Actor, id: string, input: { delta: number; reason: string; requestId: string }) {
  assertCan(actor, "rewards:review");
  return prisma.$transaction(async (tx) => {
    await lockBalance(tx, id);
    const key = `adjust:${id}:${input.requestId}`;
    const done = await tx.rewardLedgerEntry.findUnique({ where: { idempotencyKey: key } });
    if (done) return { balance: done.balanceAfter };
    const e = await postEntry(tx, { accountId: id, kind: "ADJUST", delta: input.delta, key, reason: `Vtech điều chỉnh: ${input.reason}`, actorId: actor.userId });
    await audit(actor, { action: "reward.adjust", entityType: "ClinicAccount", entityId: id, metadata: { delta: input.delta, reason: input.reason } }, tx);
    return { balance: e.balanceAfter };
  });
}

// ─────────────── Lists ───────────────

const isRedemption = (s?: string): s is RedemptionStatus => Boolean(s && s in REDEMPTION_STATUS);
const isOrder = (s?: string): s is ClinicOrderStatus => Boolean(s && s in CLINIC_ORDER_STATUS);

export async function listRedemptions(actor: Actor, f: Paging & { q?: string; status?: string }) {
  assertCan(actor, "rewards:read");
  const where: Prisma.RewardRedemptionWhereInput = { ...(isRedemption(f.status) ? { status: f.status } : {}), ...(f.q ? { OR: [{ number: like(f.q) }, { account: accountMatch(f.q) }] } : {}) };
  const [rows, total] = await Promise.all([
    prisma.rewardRedemption.findMany({ where, orderBy: { createdAt: "desc" }, ...slice(f), include: { account: { select: { id: true, clinicName: true } } } }),
    prisma.rewardRedemption.count({ where }),
  ]);
  return { items: rows.map((r) => ({ id: r.id, number: r.number, giftName: r.giftName, pointsCost: r.pointsCost, status: r.status, createdAt: r.createdAt, account: r.account })), total };
}

/** The review screen: the request, plus every card behind the account's points. */
export async function getRedemptionReview(actor: Actor, id: string) {
  assertCan(actor, "rewards:read");
  const r = await prisma.rewardRedemption.findUnique({ where: { id }, include: { events: { orderBy: { createdAt: "asc" } } } });
  if (!r) throw notFound("Yêu cầu đổi quà không tồn tại");
  return {
    redemption: { id: r.id, number: r.number, giftName: r.giftName, pointsCost: r.pointsCost, recipientName: r.recipientName, address: r.address, note: r.note, status: r.status, statusNote: r.statusNote, createdAt: r.createdAt, events: r.events.map((e) => ({ id: e.id, toStatus: e.toStatus, note: e.note, createdAt: e.createdAt })) },
    review: await getAccountReview(actor, r.accountId),
  };
}

export async function listDisputes(actor: Actor, f: Paging & { status?: string }) {
  assertCan(actor, "rewards:read");
  const status = (["OPEN", "UPHELD", "DISMISSED"] as const).find((s) => s === f.status) as RewardDisputeStatus | undefined;
  const where: Prisma.RewardDisputeWhereInput = status ? { status } : {};
  const [rows, total] = await Promise.all([
    prisma.rewardDispute.findMany({
      where, orderBy: { createdAt: "desc" }, ...slice(f),
      include: {
        account: { select: { id: true, clinicName: true } },
        warrantyCode: { select: { code: true, activatedAt: true, case: { select: { clinicName: true, unitCount: true, laboratory: { select: { name: true } } } }, rewardClaims: { where: { status: "ACTIVE" }, select: { claimedAt: true, account: { select: { id: true, clinicName: true } } } }, clinicOrder: { select: { orderNumber: true, clinicName: true } } } },
      },
    }),
    prisma.rewardDispute.count({ where }),
  ]);
  return {
    items: rows.map((d) => ({
      id: d.id, status: d.status, message: d.message, resolutionNote: d.resolutionNote, createdAt: d.createdAt, account: d.account, code: d.warrantyCode.code, activatedAt: d.warrantyCode.activatedAt,
      laboratory: d.warrantyCode.case?.laboratory.name ?? null, clinicName: d.warrantyCode.case?.clinicName ?? null, unitCount: d.warrantyCode.case?.unitCount ?? null,
      holder: d.warrantyCode.rewardClaims[0] ? { ...d.warrantyCode.rewardClaims[0].account, claimedAt: d.warrantyCode.rewardClaims[0].claimedAt } : null, order: d.warrantyCode.clinicOrder,
    })),
    total,
  };
}

export async function listOrdersAdmin(actor: Actor, f: Paging & { q?: string; status?: string }) {
  assertCan(actor, "rewards:read");
  const where: Prisma.ClinicOrderWhereInput = { ...(isOrder(f.status) ? { status: f.status } : {}), ...(f.q ? { OR: [{ orderNumber: like(f.q) }, { clinicName: like(f.q) }, { laboratory: { name: like(f.q) } }] } : {}) };
  const [rows, total] = await Promise.all([
    prisma.clinicOrder.findMany({ where, orderBy: { createdAt: "desc" }, ...slice(f), include: { laboratory: { select: { name: true } }, product: { select: { name: true } }, warrantyCode: { select: { code: true } } } }),
    prisma.clinicOrder.count({ where }),
  ]);
  return { items: rows.map((o) => ({ id: o.id, orderNumber: o.orderNumber, accountId: o.accountId, clinicName: o.clinicName, laboratory: o.laboratory.name, product: o.product.name, units: o.teeth.length, status: o.status, code: o.warrantyCode?.code ?? null, createdAt: o.createdAt, completedAt: o.completedAt })), total };
}

// ─────────────── Excel ───────────────

export async function exportRewardsXlsx(actor: Actor) {
  assertCan(actor, "rewards:read");
  assertCan(actor, "report:export");
  const [accounts, entries, redemptions, orders] = await Promise.all([
    prisma.clinicAccount.findMany({ orderBy: { createdAt: "asc" }, include: { balance: true } }),
    prisma.rewardLedgerEntry.findMany({ orderBy: { createdAt: "asc" }, include: { account: { select: { clinicName: true } }, claim: { select: { source: true, warrantyCode: { select: { code: true } }, product: { select: { name: true } }, laboratory: { select: { name: true } } } }, redemption: { select: { number: true } } } }),
    prisma.rewardRedemption.findMany({ orderBy: { createdAt: "asc" }, include: { account: { select: { clinicName: true } } } }),
    prisma.clinicOrder.findMany({ orderBy: { createdAt: "asc" }, include: { laboratory: { select: { name: true } }, product: { select: { name: true } }, warrantyCode: { select: { code: true } } } }),
  ]);
  const wb = new ExcelJS.Workbook();
  wb.creator = "Vtech – Tích điểm nha khoa";
  const sheet = (name: string, columns: [string, number][], rows: unknown[][]) => {
    const ws = wb.addWorksheet(name);
    ws.columns = columns.map(([header, width]) => ({ header, width }));
    ws.addRows(rows);
    const head = ws.getRow(1);
    head.font = { bold: true, color: { argb: "FFFFFFFF" } };
    head.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0B1F3A" } };
    ws.views = [{ state: "frozen", ySplit: 1 }];
  };
  sheet("Tài khoản", [["Nha khoa", 32], ["Người liên hệ", 24], ["Điện thoại", 14], ["Địa chỉ", 44], ["Trạng thái", 14], ["Số dư điểm", 12], ["Ngày tạo", 18]],
    accounts.map((a) => [a.clinicName, a.contactName, decryptField(a.phoneEnc), a.address, a.status === "ACTIVE" ? "Hoạt động" : "Đã khóa", a.balance?.balance ?? 0, fmtDateTimeVN(a.createdAt)]));
  sheet("Sổ điểm", [["Thời gian", 18], ["Nha khoa", 32], ["Loại", 14], ["Điểm", 10], ["Số dư sau", 12], ["Mã thẻ", 16], ["Sản phẩm", 26], ["Labo", 28], ["Số răng", 9], ["Điểm/răng", 10], ["Yêu cầu đổi quà", 16], ["Lý do", 50]],
    entries.map((e) => [fmtDateTimeVN(e.createdAt), e.account.clinicName, REWARD_ENTRY_KIND[e.kind], e.delta, e.balanceAfter, e.claim?.warrantyCode.code ?? "", e.claim?.product.name ?? "", e.claim?.laboratory.name ?? "", e.unitCount ?? "", e.pointsPerTooth ?? "", e.redemption?.number ?? "", e.reason ?? ""]));
  sheet("Đổi quà", [["Số yêu cầu", 14], ["Thời gian", 18], ["Nha khoa", 32], ["Quà", 30], ["Điểm", 10], ["Trạng thái", 14], ["Người nhận", 24], ["Địa chỉ", 44], ["Ghi chú", 40]],
    redemptions.map((r) => [r.number, fmtDateTimeVN(r.createdAt), r.account.clinicName, r.giftName, r.pointsCost, REDEMPTION_STATUS[r.status], r.recipientName, r.address, r.statusNote ?? ""]));
  sheet("Đơn đặt răng", [["Số đơn", 14], ["Thời gian", 18], ["Nha khoa", 32], ["Labo", 28], ["Sản phẩm", 26], ["Răng", 24], ["Trạng thái", 14], ["Ngày cần", 12], ["Mã thẻ", 16], ["Hoàn thành", 18]],
    orders.map((o) => [o.orderNumber, fmtDateTimeVN(o.createdAt), o.clinicName, o.laboratory.name, o.product.name, o.teeth.join(", "), CLINIC_ORDER_STATUS[o.status], o.neededBy ? fmtDate(o.neededBy) : "", o.warrantyCode?.code ?? "", o.completedAt ? fmtDateTimeVN(o.completedAt) : ""]));
  await audit(actor, { action: "export.rewards_xlsx", entityType: "RewardProgram", metadata: { accounts: accounts.length, entries: entries.length } });
  return { filename: `tich-diem-nha-khoa-${new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10)}.xlsx`, buffer: Buffer.from(await wb.xlsx.writeBuffer()) };
}
