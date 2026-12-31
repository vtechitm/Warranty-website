import type { ClinicOrder, Prisma, RewardClaim, RewardClaimSource } from "@prisma/client";
import { prisma, type Tx } from "../db";
import { AppError, conflict, notFound } from "../errors";
import { assertCan, type Actor, type ClinicActor } from "../auth/permissions";
import { rateLimit } from "../rate-limit";
import { audit } from "./audit";
import { CODE_PATTERN, normalizeCode } from "./warranty-codes";
import { lockBalance, settleClaim } from "./reward-ledger";
import { getProgram, requireProgram, type Program } from "./reward-program";
import { addMonths, todayVN } from "./validity";

/** Codes that do not exist, per clinic and per IP, before scanning pauses (persisted). */
const WRONG_WINDOW_MS = 30 * 60_000;
const WRONG_MAX_ACCOUNT = 10;
const WRONG_MAX_IP = 30;

/** Why a card earns nothing. The clinic never learns who else is involved. */
const REFUSAL = {
  CARD_NOT_FOUND: "Mã thẻ không tồn tại. Vui lòng kiểm tra lại mã in trên thẻ.",
  WRONG_BRAND: "Thẻ này không thuộc thương hiệu của chương trình nên không tích điểm được.",
  REVOKED: "Thẻ này đã bị thu hồi. Vui lòng liên hệ labo hoặc Vtech.",
  NOT_ACTIVATED: "Thẻ chưa được labo kích hoạt. Hãy liên hệ labo đã làm ca này để kích hoạt thẻ, sau đó quét lại.",
  SUSPENDED: "Bảo hành của thẻ đang tạm ngưng nên chưa tích điểm được. Vui lòng liên hệ Vtech.",
  ALREADY_CLAIMED: "Thẻ này đã được tích điểm.",
  ALREADY_YOURS: "Nha khoa đã tích điểm thẻ này rồi.",
  CLAIM_REJECTED: "Vtech đã từ chối lượt tích điểm của thẻ này. Nếu có nhầm lẫn, hãy gửi khiếu nại.",
  ORDER_BOUND: "Thẻ này thuộc đơn đặt răng của một nha khoa khác nên không tích điểm được.",
  BEFORE_START: "Thẻ được kích hoạt trước ngày bắt đầu chương trình nên không được tích điểm.",
  NO_RULE: "Sản phẩm này chưa có mức điểm. Thẻ chưa bị ghi nhận, bạn có thể quét lại sau.",
  MONTHLY_CAP: "Nha khoa đã đạt mức điểm tối đa của tháng này. Thẻ chưa bị ghi nhận, bạn có thể tích vào tháng sau.",
} as const;
export type RefusalReason = keyof typeof REFUSAL;

const refuse = (reason: RefusalReason) => new AppError(reason === "CARD_NOT_FOUND" ? "NOT_FOUND" : "CONFLICT", REFUSAL[reason], undefined, reason);

/** Reasons a clinic can contest. */
const DISPUTABLE: string[] = ["ALREADY_CLAIMED", "ORDER_BOUND", "CLAIM_REJECTED"] satisfies RefusalReason[];

const cardInclude = {
  product: { select: { id: true, name: true } },
  case: { include: { laboratory: { select: { id: true, name: true } } } },
  rewardClaims: true,
  clinicOrder: true,
} satisfies Prisma.WarrantyCodeInclude;
type Card = Prisma.WarrantyCodeGetPayload<{ include: typeof cardInclude }>;
type ActiveCard = Card & { case: NonNullable<Card["case"]> };

/** Loads a card; with `lock`, no one can revoke, correct, suspend or claim it until this transaction ends. */
async function loadCard(tx: Tx, code: string, lock: boolean): Promise<Card | null> {
  if (lock) {
    const wc = await tx.$queryRaw<{ id: string }[]>`SELECT "id" FROM "WarrantyCode" WHERE "code" = ${code} FOR UPDATE`;
    if (!wc.length) return null;
    await tx.$queryRaw`SELECT "id" FROM "RestorationCase" WHERE "warrantyCodeId" = ${wc[0].id}::uuid FOR UPDATE`;
    await tx.$queryRaw`SELECT "id" FROM "ClinicOrder" WHERE "warrantyCodeId" = ${wc[0].id}::uuid FOR UPDATE`;
  }
  return tx.warrantyCode.findUnique({ where: { code }, include: cardInclude });
}

/** The card itself can earn points: right brand, activated by a lab, not revoked, not suspended. */
function assertEligibleCard(program: Program, card: Card): asserts card is ActiveCard {
  if (card.brandId !== program.brandId) throw refuse("WRONG_BRAND");
  if (card.revokedAt) throw refuse("REVOKED");
  if (card.activationStatus !== "ACTIVATED" || !card.case) throw refuse("NOT_ACTIVATED");
  if (card.case.suspendedAt) throw refuse("SUSPENDED");
}

/** Nobody else has a right to the card. */
function assertFree(card: Card, accountId: string) {
  const active = card.rewardClaims.find((c) => c.status === "ACTIVE");
  if (active) throw refuse(active.accountId === accountId ? "ALREADY_YOURS" : "ALREADY_CLAIMED");
  if (card.rewardClaims.some((c) => c.accountId === accountId)) throw refuse("CLAIM_REJECTED");
  const order = card.clinicOrder;
  if (order && !order.cardReleasedAt && order.accountId !== accountId) throw refuse("ORDER_BOUND");
}

/** The rule in force on the day the lab activated the card (Vietnam time). */
async function ruleFor(tx: Tx, program: Program, card: ActiveCard) {
  const day = todayVN(card.activatedAt ?? card.case.createdAt);
  if (!program.claimFrom || day < program.claimFrom) throw refuse("BEFORE_START");
  const rule = await tx.rewardRule.findFirst({ where: { productId: card.productId, effectiveFrom: { lte: day } }, orderBy: { effectiveFrom: "desc" } });
  if (!rule || rule.pointsPerTooth <= 0) throw refuse("NO_RULE");
  return rule;
}

/** First instant of the current calendar month in Vietnam. */
export function monthStartVN(now = new Date()) {
  const d = todayVN(now);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1) - 7 * 3_600_000);
}

async function assertUnderCap(tx: Tx, program: Program, accountId: string, points: number) {
  if (program.monthlyCap === null) return;
  const month = await tx.rewardClaim.aggregate({ where: { accountId, status: "ACTIVE", claimedAt: { gte: monthStartVN() } }, _sum: { points: true } });
  if ((month._sum.points ?? 0) + points > program.monthlyCap) throw refuse("MONTHLY_CAP");
}

/** Records the claim and posts its points. The card is locked, eligible and free; checks that may refuse come first. */
async function grant(tx: Tx, program: Program, card: ActiveCard, accountId: string, source: RewardClaimSource, opts: { ignoreCap?: boolean; actorId?: string; reason: string }) {
  const rule = await ruleFor(tx, program, card);
  await lockBalance(tx, accountId);
  if (!opts.ignoreCap) await assertUnderCap(tx, program, accountId, rule.pointsPerTooth * card.case.unitCount);
  const now = new Date();
  const availableAt = new Date(now.getTime() + program.waitDays * 86_400_000);
  // The unique `activeCodeId` is the last guard against two claims in force on one card.
  const claim = await tx.rewardClaim.create({
    data: {
      accountId, warrantyCodeId: card.id, activeCodeId: card.id, restorationCaseId: card.case.id, productId: card.productId, laboratoryId: card.case.laboratoryId,
      source, ruleId: rule.id, pointsPerTooth: rule.pointsPerTooth, claimedAt: now, availableAt,
      expiresAt: program.expiryMonths ? addMonths(availableAt, program.expiryMonths) : null,
    },
  });
  await settleClaim(tx, claim.id, { event: "claim", reason: opts.reason, actorId: opts.actorId });
  return tx.rewardClaim.findUniqueOrThrow({ where: { id: claim.id } });
}

// ─────────────── Clinic: check and claim a card ───────────────

async function assertScanAllowed(clinic: ClinicActor) {
  rateLimit(`clinic:scan:${clinic.clinicAccountId}`, 120, 60_000);
  const since = new Date(Date.now() - WRONG_WINDOW_MS);
  const [byAccount, byIp] = await Promise.all([
    prisma.clinicScanAttempt.count({ where: { accountId: clinic.clinicAccountId, createdAt: { gte: since } } }),
    clinic.ip ? prisma.clinicScanAttempt.count({ where: { ip: clinic.ip, createdAt: { gte: since } } }) : 0,
  ]);
  if (byAccount >= WRONG_MAX_ACCOUNT || byIp >= WRONG_MAX_IP) {
    throw new AppError("RATE_LIMITED", "Bạn đã nhập sai mã quá nhiều lần. Vui lòng thử lại sau 30 phút.", { retryAfterSeconds: WRONG_WINDOW_MS / 1000 });
  }
}

/** Runs `fn`, and records the attempt when the code does not exist. */
async function countingWrongCodes<T>(clinic: ClinicActor, fn: () => Promise<T>) {
  await assertScanAllowed(clinic);
  try {
    return await fn();
  } catch (e) {
    if (e instanceof AppError && e.reason === "CARD_NOT_FOUND") await prisma.clinicScanAttempt.create({ data: { accountId: clinic.clinicAccountId, ip: clinic.ip ?? null } });
    throw e;
  }
}

function parseCode(raw: string) {
  const code = normalizeCode(raw);
  if (!CODE_PATTERN.test(code)) throw refuse("CARD_NOT_FOUND");
  return code;
}

/** What the clinic sees before pressing "Tích điểm". Nothing about the patient, the dentist or the lab's notes. */
export async function checkCard(clinic: ClinicActor, rawCode: string) {
  const program = await requireProgram();
  return countingWrongCodes(clinic, async () => {
    const card = await loadCard(prisma, parseCode(rawCode), false);
    if (!card) throw refuse("CARD_NOT_FOUND");
    assertEligibleCard(program, card);
    assertFree(card, clinic.clinicAccountId);
    const rule = await ruleFor(prisma, program, card);
    const points = rule.pointsPerTooth * card.case.unitCount;
    await assertUnderCap(prisma, program, clinic.clinicAccountId, points);
    const order = card.clinicOrder?.accountId === clinic.clinicAccountId ? card.clinicOrder : null;
    return {
      code: card.code, product: card.product.name, laboratory: card.case.laboratory.name,
      unitCount: card.case.unitCount, pointsPerTooth: rule.pointsPerTooth, points, waitDays: program.waitDays,
      /** The card was made for this clinic's own order: claiming it also confirms the work was received. */
      order: order ? { id: order.id, orderNumber: order.orderNumber, status: order.status } : null,
    };
  });
}

export async function claimCard(clinic: ClinicActor, rawCode: string) {
  return countingWrongCodes(clinic, () =>
    prisma.$transaction(async (tx) => {
      const program = await requireProgram(tx);
      const card = await loadCard(tx, parseCode(rawCode), true);
      if (!card) throw refuse("CARD_NOT_FOUND");
      assertEligibleCard(program, card);
      assertFree(card, clinic.clinicAccountId);
      const own = card.clinicOrder?.accountId === clinic.clinicAccountId ? card.clinicOrder : null;
      const claim = await grant(tx, program, card, clinic.clinicAccountId, own ? "ORDER" : "SCAN", { reason: own ? `Đơn ${own.orderNumber}, thẻ ${card.code}` : `Quét thẻ ${card.code}` });
      if (own && own.status !== "COMPLETED") await completeOrder(tx, own, "Nha khoa quét thẻ của đơn: xác nhận đã nhận");
      await audit(clinic, { action: "reward.claim", entityType: "RewardClaim", entityId: claim.id, laboratoryId: card.case.laboratoryId, metadata: { code: card.code, units: card.case.unitCount, points: claim.points, source: claim.source } }, tx);
      return { claimId: claim.id, code: card.code, points: claim.points, unitCount: card.case.unitCount, availableAt: claim.availableAt, orderCompleted: Boolean(own) };
    }, { timeout: 20_000 }),
  );
}

// ─────────────── Orders: points when the work is received and its card is activated ───────────────

export async function completeOrder(tx: Tx, order: Pick<ClinicOrder, "id" | "status" | "receivedAt">, note: string, actorId: string | null = null) {
  const now = new Date();
  await tx.clinicOrder.update({ where: { id: order.id }, data: { status: "COMPLETED", completedAt: now, receivedAt: order.receivedAt ?? now } });
  await tx.clinicOrderEvent.create({ data: { orderId: order.id, fromStatus: order.status, toStatus: "COMPLETED", note, actorId } });
}

/**
 * Points for a completed order. Never fails the caller: when the card cannot earn now (monthly cap, no rule yet,
 * programme off…) it returns the reason and the card stays reserved for the ordering clinic, which can claim it later.
 */
export async function claimForOrder(tx: Tx, order: ClinicOrder): Promise<{ claim: RewardClaim | null; reason: string | null }> {
  const code = order.warrantyCodeId ? await tx.warrantyCode.findUnique({ where: { id: order.warrantyCodeId }, select: { code: true } }) : null;
  if (!code) return { claim: null, reason: "Đơn chưa có thẻ kích hoạt" };
  try {
    const program = await requireProgram(tx);
    const card = await loadCard(tx, code.code, true);
    if (!card) throw refuse("CARD_NOT_FOUND");
    assertEligibleCard(program, card);
    assertFree(card, order.accountId);
    const claim = await grant(tx, program, card, order.accountId, "ORDER", { reason: `Đơn ${order.orderNumber}, thẻ ${card.code}` });
    await audit(null, { action: "reward.claim", entityType: "RewardClaim", entityId: claim.id, laboratoryId: card.case.laboratoryId, metadata: { code: card.code, units: card.case.unitCount, points: claim.points, source: "ORDER", order: order.orderNumber } }, tx);
    return { claim, reason: null };
  } catch (e) {
    // Every refusal is thrown before the first write, so the transaction is still good.
    if (e instanceof AppError) return { claim: null, reason: e.message };
    throw e;
  }
}

// ─────────────── Disputes ───────────────

/** "I am the clinic this card belongs to": only for cards refused because of someone else or an earlier rejection. */
export async function openDispute(clinic: ClinicActor, rawCode: string, message: string) {
  const program = await requireProgram();
  return countingWrongCodes(clinic, async () => {
    const card = await loadCard(prisma, parseCode(rawCode), false);
    if (!card) throw refuse("CARD_NOT_FOUND");
    assertEligibleCard(program, card);
    let reason: string | undefined;
    try {
      assertFree(card, clinic.clinicAccountId);
    } catch (e) {
      reason = (e as AppError).reason;
    }
    if (!reason || !DISPUTABLE.includes(reason)) throw conflict("Thẻ này không cần khiếu nại.", "NOT_DISPUTABLE");
    const openKey = `${clinic.clinicAccountId}:${card.id}`;
    if (await prisma.rewardDispute.findUnique({ where: { openKey } })) throw conflict("Bạn đã gửi khiếu nại cho thẻ này. Vtech đang xử lý.", "DISPUTE_OPEN");
    const d = await prisma.rewardDispute.create({ data: { accountId: clinic.clinicAccountId, warrantyCodeId: card.id, openKey, message } });
    await audit(clinic, { action: "reward.dispute_open", entityType: "RewardDispute", entityId: d.id, metadata: { code: card.code, reason } });
    return { id: d.id, status: d.status };
  });
}

/** Takes a claim's points back and frees the card. The clinic that made it cannot scan the card again. */
async function rejectInTx(tx: Tx, actor: Actor, claim: { id: string; accountId: string; warrantyCodeId: string }, reason: string) {
  await tx.rewardClaim.update({ where: { id: claim.id }, data: { status: "REJECTED", activeCodeId: null, rejectedAt: new Date(), rejectedById: actor.userId, rejectReason: reason } });
  await settleClaim(tx, claim.id, { event: "reject", reason: `Vtech từ chối lượt tích: ${reason}`, actorId: actor.userId });
  // A card made for that clinic's order is no longer reserved for it.
  await tx.clinicOrder.updateMany({ where: { warrantyCodeId: claim.warrantyCodeId, accountId: claim.accountId }, data: { cardReleasedAt: new Date() } });
  await audit(actor, { action: "reward.claim_reject", entityType: "RewardClaim", entityId: claim.id, metadata: { accountId: claim.accountId, reason } }, tx);
}

async function lockCardOfClaim(tx: Tx, claimId: string) {
  const c = await tx.rewardClaim.findUnique({ where: { id: claimId }, include: { warrantyCode: { select: { code: true } } } });
  if (!c) throw notFound("Lượt tích điểm không tồn tại");
  const card = (await loadCard(tx, c.warrantyCode.code, true))!;
  return { card, claim: card.rewardClaims.find((x) => x.id === claimId)! };
}

export async function rejectClaim(actor: Actor, claimId: string, reason: string) {
  assertCan(actor, "rewards:review");
  return prisma.$transaction(async (tx) => {
    const { claim } = await lockCardOfClaim(tx, claimId);
    if (claim.status !== "ACTIVE") throw conflict("Lượt tích này đã bị từ chối trước đó");
    await rejectInTx(tx, actor, claim, reason);
    return { ok: true };
  }, { timeout: 20_000 });
}

async function restoreInTx(tx: Tx, actor: Actor, claim: RewardClaim, reason: string) {
  await tx.rewardClaim.update({ where: { id: claim.id }, data: { status: "ACTIVE", activeCodeId: claim.warrantyCodeId, rejectedAt: null, rejectedById: null, rejectReason: null } });
  await settleClaim(tx, claim.id, { event: "restore", reason: `Vtech khôi phục lượt tích: ${reason}`, actorId: actor.userId });
  await tx.clinicOrder.updateMany({ where: { warrantyCodeId: claim.warrantyCodeId, accountId: claim.accountId }, data: { cardReleasedAt: null } });
  await audit(actor, { action: "reward.claim_restore", entityType: "RewardClaim", entityId: claim.id, metadata: { accountId: claim.accountId, reason } }, tx);
}

/** Undo a rejection made by mistake, as long as no other clinic has claimed the card since. */
export async function restoreClaim(actor: Actor, claimId: string, reason: string) {
  assertCan(actor, "rewards:review");
  return prisma.$transaction(async (tx) => {
    const { card, claim } = await lockCardOfClaim(tx, claimId);
    if (claim.status !== "REJECTED") throw conflict("Lượt tích này đang có hiệu lực");
    if (card.rewardClaims.some((c) => c.status === "ACTIVE")) throw conflict("Thẻ đã được nha khoa khác tích điểm. Hãy từ chối lượt đó trước.");
    await restoreInTx(tx, actor, claim, reason);
    return { ok: true };
  }, { timeout: 20_000 });
}

/** Upheld: the claim in force (if any) is rejected and the card goes to the clinic that complained, in one step. */
export async function resolveDispute(actor: Actor, id: string, input: { decision: "UPHELD" | "DISMISSED"; note: string }) {
  assertCan(actor, "rewards:review");
  return prisma.$transaction(async (tx) => {
    const d = await tx.rewardDispute.findUnique({ where: { id }, include: { warrantyCode: { select: { code: true } } } });
    if (!d) throw notFound("Khiếu nại không tồn tại");
    const card = (await loadCard(tx, d.warrantyCode.code, true))!;
    const closed = await tx.rewardDispute.updateMany({
      where: { id, status: "OPEN" },
      data: { status: input.decision, openKey: null, resolutionNote: input.note, resolvedById: actor.userId, resolvedAt: new Date() },
    });
    if (closed.count !== 1) throw conflict("Khiếu nại này đã được xử lý");
    if (input.decision === "UPHELD") {
      // Works with the programme switched off too: Vtech can finish open cases.
      const program = await getProgram(tx);
      if (!program) throw conflict("Chương trình chưa được cấu hình");
      assertEligibleCard(program, card);
      const active = card.rewardClaims.find((c) => c.status === "ACTIVE");
      if (active?.accountId === d.accountId) throw conflict("Nha khoa này đang giữ điểm của thẻ");
      if (active) await rejectInTx(tx, actor, active, `Khiếu nại được chấp nhận: ${input.note}`);
      const own = card.rewardClaims.find((c) => c.accountId === d.accountId);
      if (own) await restoreInTx(tx, actor, own, input.note);
      else await grant(tx, program, card, d.accountId, "DISPUTE", { ignoreCap: true, actorId: actor.userId, reason: `Khiếu nại được chấp nhận, thẻ ${card.code}` });
    }
    await audit(actor, { action: "reward.dispute_resolve", entityType: "RewardDispute", entityId: id, metadata: { code: card.code, decision: input.decision, note: input.note } }, tx);
    return { ok: true };
  }, { timeout: 20_000 });
}
