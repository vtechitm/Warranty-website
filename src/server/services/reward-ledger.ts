import type { RewardEntryKind } from "@prisma/client";
import { prisma, type Tx } from "../db";
import { notFound } from "../errors";

/**
 * Points ledger. Every movement is one `RewardLedgerEntry` (append-only, unique idempotency key) and keeps
 * `RewardBalance` in step inside the same transaction, after locking the clinic's balance row. Lock order everywhere:
 * WarrantyCode → RestorationCase → ClinicOrder → RewardBalance → RewardGift.
 *
 * A card's points are never "added" or "removed" blindly: `settleClaim` brings what the claim holds to what it should
 * hold now, so running it twice changes nothing.
 */

/** Locks the clinic's balance row; everything read afterwards in this transaction is up to date. */
export async function lockBalance(tx: Tx, accountId: string) {
  const rows = await tx.$queryRaw<{ balance: number }[]>`
    SELECT "balance" FROM "RewardBalance" WHERE "accountId" = ${accountId}::uuid FOR UPDATE`;
  if (!rows.length) throw notFound("Tài khoản nha khoa không tồn tại");
  return rows[0].balance;
}

export type PointEntry = {
  accountId: string;
  kind: RewardEntryKind;
  delta: number;
  key: string;
  claimId?: string;
  redemptionId?: string;
  rule?: { id: string; pointsPerTooth: number; unitCount: number };
  reason?: string | null;
  actorId?: string | null;
};

/** Writes one entry. The caller holds the balance lock (`lockBalance`). */
export async function postEntry(tx: Tx, e: PointEntry) {
  const { balance } = await tx.rewardBalance.update({ where: { accountId: e.accountId }, data: { balance: { increment: e.delta } } });
  if (e.claimId) await tx.rewardClaim.update({ where: { id: e.claimId }, data: { points: { increment: e.delta } } });
  return tx.rewardLedgerEntry.create({
    data: {
      accountId: e.accountId, kind: e.kind, delta: e.delta, balanceAfter: balance, idempotencyKey: e.key,
      claimId: e.claimId ?? null, redemptionId: e.redemptionId ?? null,
      ruleId: e.rule?.id ?? null, pointsPerTooth: e.rule?.pointsPerTooth ?? null, unitCount: e.rule?.unitCount ?? null,
      reason: e.reason ?? null, actorId: e.actorId ?? null,
    },
  });
}

export type SettleReason = { event: "claim" | "revoke" | "reinstate" | "correct" | "reject" | "restore"; reason: string; actorId?: string | null };

/**
 * Brings a claim to the points it should hold: nothing while rejected or while its card is revoked, otherwise
 * tooth count × the rule the claim was made with. Once expired, no more than what had been spent by then.
 */
export async function settleClaim(tx: Tx, claimId: string, why: SettleReason) {
  const { accountId } = await tx.rewardClaim.findUniqueOrThrow({ where: { id: claimId }, select: { accountId: true } });
  await lockBalance(tx, accountId);
  const c = await tx.rewardClaim.findUniqueOrThrow({
    where: { id: claimId },
    include: { warrantyCode: { select: { revokedAt: true } }, restorationCase: { select: { unitCount: true } } },
  });
  const units = c.restorationCase.unitCount;
  const full = units * c.pointsPerTooth;
  const target = c.status === "REJECTED" || c.warrantyCode.revokedAt ? 0 : c.expiredAt ? Math.min(full, c.keptPoints ?? 0) : full;
  const delta = target - c.points;
  if (delta === 0) return null;
  const n = await tx.rewardLedgerEntry.count({ where: { claimId } });
  return postEntry(tx, {
    accountId, claimId, delta, key: `claim:${claimId}:${n}`,
    kind: why.event === "correct" ? "ADJUST" : delta > 0 ? "EARN" : "REVERSE",
    rule: { id: c.ruleId, pointsPerTooth: c.pointsPerTooth, unitCount: units },
    reason: why.reason, actorId: why.actorId,
  });
}

/** Called by the warranty services after a card is revoked, reinstated or its tooth count corrected. */
export async function settleCaseRewards(tx: Tx, caseId: string, why: SettleReason) {
  const claim = await tx.rewardClaim.findFirst({ where: { restorationCaseId: caseId, status: "ACTIVE" }, select: { id: true } });
  if (claim) await settleClaim(tx, claim.id, why);
}

/** Warranty suspended / resumed: points still pending are held back, then released. Points already spendable stay so. */
export async function holdCaseRewards(tx: Tx, caseId: string, held: boolean) {
  const claim = await tx.rewardClaim.findFirst({ where: { restorationCaseId: caseId, status: "ACTIVE" }, select: { id: true, accountId: true } });
  if (!claim) return;
  await lockBalance(tx, claim.accountId);
  if (held) await tx.rewardClaim.updateMany({ where: { id: claim.id, heldAt: null, availableAt: { gt: new Date() } }, data: { heldAt: new Date() } });
  else await tx.rewardClaim.updateMany({ where: { id: claim.id }, data: { heldAt: null } });
}

/**
 * Expires unspent points whose date has passed. There is no scheduler: this runs, under the balance lock, whenever a
 * clinic opens its account and before every redemption. Points are spent oldest expiry first.
 */
export async function expireDuePoints(tx: Tx, accountId: string, now = new Date()) {
  await lockBalance(tx, accountId);
  const due = await tx.rewardClaim.findMany({
    where: { accountId, status: "ACTIVE", expiredAt: null, heldAt: null, expiresAt: { lte: now }, points: { gt: 0 } },
    orderBy: [{ expiresAt: "asc" }, { claimedAt: "asc" }],
  });
  if (!due.length) return;
  const [redeemed, manual, kept] = await Promise.all([
    tx.rewardLedgerEntry.aggregate({ where: { accountId, kind: { in: ["REDEEM", "REFUND"] } }, _sum: { delta: true } }),
    tx.rewardLedgerEntry.aggregate({ where: { accountId, kind: "ADJUST", claimId: null, delta: { lt: 0 } }, _sum: { delta: true } }),
    tx.rewardClaim.aggregate({ where: { accountId, expiredAt: { not: null } }, _sum: { points: true } }),
  ]);
  let spent = Math.max(0, -(redeemed._sum.delta ?? 0) - (manual._sum.delta ?? 0) - (kept._sum.points ?? 0));
  for (const c of due) {
    const keep = Math.min(c.points, spent);
    spent -= keep;
    await tx.rewardClaim.update({ where: { id: c.id }, data: { expiredAt: now, keptPoints: keep } });
    if (c.points > keep) await postEntry(tx, { accountId, claimId: c.id, kind: "EXPIRE", delta: keep - c.points, key: `expire:${c.id}`, reason: "Điểm hết hạn dùng" });
  }
}

export type Wallet = { balance: number; pending: number; available: number };

/** `available` may be negative; nothing can be redeemed until it covers the gift again. */
export async function readWallet(tx: Tx, accountId: string, now = new Date()): Promise<Wallet> {
  const [row, pending] = await Promise.all([
    tx.rewardBalance.findUniqueOrThrow({ where: { accountId } }),
    tx.rewardClaim.aggregate({ where: { accountId, status: "ACTIVE", OR: [{ availableAt: { gt: now } }, { heldAt: { not: null } }] }, _sum: { points: true } }),
  ]);
  const p = pending._sum.points ?? 0;
  return { balance: row.balance, pending: p, available: row.balance - p };
}

/** Wallet shown to the clinic and to Vtech; applies expiry first when something is due. */
export async function getWallet(accountId: string): Promise<Wallet> {
  const due = await prisma.rewardClaim.count({ where: { accountId, status: "ACTIVE", expiredAt: null, heldAt: null, expiresAt: { lte: new Date() }, points: { gt: 0 } } });
  if (due) return prisma.$transaction(async (tx) => { await expireDuePoints(tx, accountId); return readWallet(tx, accountId); });
  return readWallet(prisma, accountId);
}
