import { randomUUID } from "node:crypto";
import { beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/server/db";
import { resetRateLimits } from "@/server/rate-limit";
import { activateWarranty, correctWarranty, setSuspension } from "@/server/services/activation";
import { reinstateCode, revokeCode } from "@/server/services/warranty-codes";
import { checkCard, claimCard, monthStartVN, openDispute, rejectClaim, resolveDispute, restoreClaim } from "@/server/services/reward-claims";
import { getWallet } from "@/server/services/reward-ledger";
import { redeemGift, reviewRedemption, changeOwnRedemption } from "@/server/services/reward-redemptions";
import { adjustPoints, getRedemptionReview, updateGift } from "@/server/services/reward-admin";
import { activationInput, resetDb } from "./helpers";
import { activate, daysAgo, gift, makeClinic, points, reasonOf, redeemInput, seedRewards } from "./reward-helpers";

beforeEach(async () => {
  await resetDb();
  resetRateLimits();
});

const claimOf = (code: string) => prisma.rewardClaim.findFirstOrThrow({ where: { warrantyCode: { code }, status: "ACTIVE" } });

describe("claiming a card", () => {
  it("two clinics scanning the same card at once: exactly one gets the points", async () => {
    const s = await seedRewards();
    await activate(s, s.cards[0]);
    const clinics = [s.c1, s.c2, ...(await Promise.all(["A", "B", "C", "D"].map((x) => makeClinic(x))))];
    const r = await Promise.all(clinics.map((c) => reasonOf(claimCard(c, s.cards[0]))));
    expect(r.filter((x) => x === "OK")).toHaveLength(1);
    expect(r.filter((x) => x === "ALREADY_CLAIMED")).toHaveLength(5);
    expect((await Promise.all(clinics.map(points))).reduce((a, b) => a + b)).toBe(40);
  });

  it("the same clinic pressing twice earns once", async () => {
    const s = await seedRewards();
    await activate(s, s.cards[0]);
    const r = await Promise.all([1, 2, 3].map(() => reasonOf(claimCard(s.c1, s.cards[0]))));
    expect(r.sort()).toEqual(["ALREADY_YOURS", "ALREADY_YOURS", "OK"]);
    expect(await points(s.c1)).toBe(40);
  });

  it("the database itself refuses a second claim in force on a card, and edits to the ledger", async () => {
    const s = await seedRewards();
    await activate(s, s.cards[0]);
    await claimCard(s.c1, s.cards[0]);
    const { id: _id, ...c } = await claimOf(s.cards[0]);
    await expect(prisma.rewardClaim.create({ data: { ...c, accountId: s.c2.clinicAccountId } })).rejects.toThrow(/Unique constraint/);
    await expect(prisma.rewardClaim.create({ data: { ...c, accountId: s.c2.clinicAccountId, activeCodeId: null } })).rejects.toThrow(/active_code/);
    await expect(prisma.rewardLedgerEntry.updateMany({ data: { delta: 1 } })).rejects.toThrow(/append-only/);
    await expect(prisma.rewardLedgerEntry.deleteMany()).rejects.toThrow(/append-only/);
  });

  it("the clinic name, dentist and phone typed by the lab play no part", async () => {
    const s = await seedRewards();
    await activateWarranty(s.labAUser, s.cards[0], { ...activationInput(), clinic: { clinicId: null, name: "Phòng khám hoàn toàn khác", dentistName: "BS. Khác", phone: "0999888777" } });
    expect((await claimCard(s.c1, s.cards[0])).points).toBe(40);
  });

  it("refuses cards that are not activated, revoked, suspended, unknown or of another brand, and records nothing", async () => {
    const s = await seedRewards();
    const [fresh, revoked, suspended] = s.cards;
    await activate(s, revoked);
    await revokeCode(s.admin, revoked, "x");
    await activate(s, suspended);
    await setSuspension(s.admin, suspended, true, "x");
    const other = await prisma.warrantyCode.findFirstOrThrow({ where: { batchId: (await (await import("@/server/services/warranty-codes")).createAndGenerateBatch(s.admin, { productId: s.product.id, quantity: 1, notes: null })).id } });
    await activateWarranty(s.labAUser, other.code, activationInput());
    for (const [code, reason] of [[fresh, "NOT_ACTIVATED"], [revoked, "REVOKED"], [suspended, "SUSPENDED"], [other.code, "WRONG_BRAND"], ["CE26-22222222", "CARD_NOT_FOUND"]]) {
      expect(await reasonOf(checkCard(s.c1, code))).toBe(reason);
      expect(await reasonOf(claimCard(s.c1, code))).toBe(reason);
    }
    expect(await points(s.c1)).toBe(0);
    expect(await prisma.rewardClaim.count()).toBe(0);
  });

  it("no rate, or activated before the start date: refused without using up the card", async () => {
    const s = await seedRewards();
    await activate(s, s.cards[0]);
    await prisma.rewardRule.deleteMany();
    expect(await reasonOf(claimCard(s.c1, s.cards[0]))).toBe("NO_RULE");
    await prisma.rewardRule.create({ data: { productId: s.cProduct.id, pointsPerTooth: 5, effectiveFrom: new Date("2020-01-01") } });
    await prisma.rewardProgram.updateMany({ data: { claimFrom: new Date(Date.now() + 3 * 86_400_000) } });
    expect(await reasonOf(claimCard(s.c1, s.cards[0]))).toBe("BEFORE_START");
    await prisma.rewardProgram.updateMany({ data: { claimFrom: new Date("2020-01-01") } });
    expect((await claimCard(s.c1, s.cards[0])).points).toBe(20);
  });

  it("uses the rate in force on the activation day and keeps it with the entry", async () => {
    const s = await seedRewards();
    await activate(s, s.cards[0]);
    await prisma.warrantyCode.update({ where: { code: s.cards[0] }, data: { activatedAt: daysAgo(10) } });
    await prisma.rewardRule.create({ data: { productId: s.cProduct.id, pointsPerTooth: 99, effectiveFrom: daysAgo(3) } });
    expect((await claimCard(s.c1, s.cards[0])).points).toBe(40);
    expect(await prisma.rewardLedgerEntry.findFirst()).toMatchObject({ kind: "EARN", ruleId: s.rule.id, pointsPerTooth: 10, unitCount: 4, delta: 40 });
  });

  it("monthly cap: refused, and the card can still be claimed the next month", async () => {
    const s = await seedRewards({ monthlyCap: 60 });
    await activate(s, s.cards[0]);
    await activate(s, s.cards[1]);
    await claimCard(s.c1, s.cards[0]);
    expect(await reasonOf(claimCard(s.c1, s.cards[1]))).toBe("MONTHLY_CAP");
    await prisma.rewardClaim.updateMany({ data: { claimedAt: new Date(monthStartVN().getTime() - 1000) } });
    expect((await claimCard(s.c1, s.cards[1])).points).toBe(40);
  });

  it("pauses after too many codes that do not exist", async () => {
    const s = await seedRewards();
    await activate(s, s.cards[0]);
    for (let i = 0; i < 10; i++) expect(await reasonOf(checkCard(s.c1, `CE26-2222222${"23456789AB"[i]}`))).toBe("CARD_NOT_FOUND");
    expect(await reasonOf(claimCard(s.c1, s.cards[0]))).toBe("RATE_LIMITED");
    expect(await reasonOf(claimCard(s.c2, s.cards[0]))).toBe("OK");
  });
});

describe("points follow the card", () => {
  it("revoke takes them back, reinstate gives them back once", async () => {
    const s = await seedRewards();
    await activate(s, s.cards[0]);
    await claimCard(s.c1, s.cards[0]);
    await revokeCode(s.admin, s.cards[0], "sai");
    expect(await points(s.c1)).toBe(0);
    await reinstateCode(s.admin, s.cards[0], "nhầm");
    await reinstateCode(s.admin, s.cards[0], "nhầm").catch(() => null);
    expect(await points(s.c1)).toBe(40);
    expect((await prisma.rewardLedgerEntry.findMany({ orderBy: { createdAt: "asc" } })).map((e) => e.kind)).toEqual(["EARN", "REVERSE", "EARN"]);
  });

  it("a revoke racing a claim never leaves points on a revoked card", async () => {
    const s = await seedRewards();
    for (const code of s.cards.slice(0, 5)) {
      await activate(s, code);
      await Promise.all([reasonOf(claimCard(s.c1, code)), revokeCode(s.admin, code, "x")]);
    }
    expect(await points(s.c1)).toBe(0);
  });

  it("correcting the tooth count adjusts the difference, up and down, with the saved rate", async () => {
    const s = await seedRewards();
    await activateWarranty(s.labAUser, s.cards[0], activationInput({ teeth: [] }));
    await claimCard(s.c1, s.cards[0]);
    await prisma.rewardRule.create({ data: { productId: s.cProduct.id, pointsPerTooth: 99, effectiveFrom: daysAgo(1) } });
    const set = (n: number) => correctWarranty(s.admin, s.cards[0], { units: n, reason: "sửa số răng" } as never);
    await set(6);
    expect(await points(s.c1)).toBe(60);
    await set(2);
    expect(await points(s.c1)).toBe(20);
    expect(await prisma.rewardLedgerEntry.count({ where: { kind: "ADJUST" } })).toBe(2);
  });

  it("spent points can go negative, and redeeming is locked until the debt is covered", async () => {
    const s = await seedRewards();
    const g = await gift(5);
    for (const code of s.cards.slice(0, 3)) await activate(s, code);
    await claimCard(s.c1, s.cards[0]);
    const r = await redeemGift(s.c1, redeemInput(g));
    await revokeCode(s.admin, s.cards[0], "sai");
    expect(await points(s.c1)).toBe(-30);
    expect(await reasonOf(redeemGift(s.c1, redeemInput(g)))).toBe("NOT_ENOUGH_POINTS");
    expect(await reasonOf(reviewRedemption(s.admin, r.id, "SHIPPING", null))).toBe("NEGATIVE_BALANCE");
    await claimCard(s.c1, s.cards[1]);
    expect(await points(s.c1)).toBe(10);
    expect(await reasonOf(redeemGift(s.c1, redeemInput(g)))).toBe("NOT_ENOUGH_POINTS");
    await claimCard(s.c1, s.cards[2]);
    expect(await reasonOf(redeemGift(s.c1, redeemInput(g)))).toBe("OK");
  });

  it("new points wait; suspending holds pending ones and leaves spendable ones alone", async () => {
    const s = await seedRewards({ waitDays: 30 });
    await activate(s, s.cards[0]);
    await activate(s, s.cards[1]);
    await claimCard(s.c1, s.cards[0]);
    await claimCard(s.c1, s.cards[1]);
    const g = await gift(5);
    expect(await getWallet(s.c1.clinicAccountId)).toEqual({ balance: 80, pending: 80, available: 0 });
    expect(await reasonOf(redeemGift(s.c1, redeemInput(g)))).toBe("NOT_ENOUGH_POINTS");
    const matured = (code: string) => prisma.rewardClaim.updateMany({ where: { warrantyCode: { code } }, data: { availableAt: daysAgo(1) } });
    await matured(s.cards[1]);
    await setSuspension(s.admin, s.cards[0], true, "kiểm tra");
    await setSuspension(s.admin, s.cards[1], true, "kiểm tra");
    await matured(s.cards[0]); // the waiting period passes while suspended
    expect(await getWallet(s.c1.clinicAccountId)).toEqual({ balance: 80, pending: 40, available: 40 });
    await setSuspension(s.admin, s.cards[0], false, "xong");
    expect(await getWallet(s.c1.clinicAccountId)).toEqual({ balance: 80, pending: 0, available: 80 });
  });

  it("expires only what was not spent, oldest first, once", async () => {
    const s = await seedRewards({ expiryMonths: 12 });
    await activate(s, s.cards[0]);
    await activate(s, s.cards[1]);
    await claimCard(s.c1, s.cards[0]);
    await claimCard(s.c1, s.cards[1]);
    await redeemGift(s.c1, redeemInput(await gift(1)));
    await prisma.rewardClaim.updateMany({ where: { warrantyCode: { code: s.cards[0] } }, data: { expiresAt: daysAgo(1) } });
    await Promise.all([1, 2, 3].map(() => getWallet(s.c1.clinicAccountId)));
    expect(await points(s.c1)).toBe(40); // 80 − 30 spent − 10 expired
    await prisma.rewardClaim.updateMany({ data: { expiresAt: daysAgo(1) } });
    expect(await getWallet(s.c1.clinicAccountId)).toEqual({ balance: 0, pending: 0, available: 0 });
    await revokeCode(s.admin, s.cards[0], "x"); // the 30 spent points came from this card
    expect(await points(s.c1)).toBe(-30);
  });
});

describe("Vtech corrections", () => {
  it("a rejected claim is reversed; another clinic can then claim the card exactly once", async () => {
    const s = await seedRewards();
    await activate(s, s.cards[0]);
    await claimCard(s.c1, s.cards[0]);
    const claim = await claimOf(s.cards[0]);
    await rejectClaim(s.admin, claim.id, "không phải ca của nha khoa này");
    expect(await points(s.c1)).toBe(0);
    expect(await reasonOf(claimCard(s.c1, s.cards[0]))).toBe("CLAIM_REJECTED");
    const c3 = await makeClinic("Ba");
    const r = await Promise.all([s.c2, c3, s.c2].map((c) => reasonOf(claimCard(c, s.cards[0]))));
    expect(r.filter((x) => x === "OK")).toHaveLength(1);
    expect((await points(s.c2)) + (await points(c3))).toBe(40);
    expect(await reasonOf(restoreClaim(s.admin, claim.id, "nhầm"))).toBe("CONFLICT");
    expect(await prisma.auditLog.count({ where: { action: "reward.claim_reject" } })).toBe(1);
  });

  it("restores a claim rejected by mistake", async () => {
    const s = await seedRewards();
    await activate(s, s.cards[0]);
    await claimCard(s.c1, s.cards[0]);
    const claim = await claimOf(s.cards[0]);
    await rejectClaim(s.admin, claim.id, "nhầm");
    await restoreClaim(s.admin, claim.id, "đúng ca");
    expect(await points(s.c1)).toBe(40);
  });

  it("an upheld dispute moves the card in one step; a dismissed one changes nothing", async () => {
    const s = await seedRewards();
    await activate(s, s.cards[0]);
    expect(await reasonOf(openDispute(s.c2, s.cards[0], "của tôi"))).toBe("NOT_DISPUTABLE");
    await claimCard(s.c1, s.cards[0]);
    const d = await openDispute(s.c2, s.cards[0], "Ca này của chúng tôi");
    expect(await reasonOf(openDispute(s.c2, s.cards[0], "lần nữa"))).toBe("DISPUTE_OPEN");
    await resolveDispute(s.admin, d.id, { decision: "DISMISSED", note: "thiếu bằng chứng" });
    expect(await points(s.c1)).toBe(40);
    const d2 = await openDispute(s.c2, s.cards[0], "Có ảnh chụp thẻ");
    const r = await Promise.all([1, 2].map(() => reasonOf(resolveDispute(s.admin, d2.id, { decision: "UPHELD", note: "đã đối chiếu labo" }))));
    expect(r.filter((x) => x === "OK")).toHaveLength(1);
    expect([await points(s.c1), await points(s.c2)]).toEqual([0, 40]);
  });

  it("manual adjustments are ledger entries and count once", async () => {
    const s = await seedRewards();
    const requestId = randomUUID();
    await Promise.all([1, 2].map(() => adjustPoints(s.admin, s.c1.clinicAccountId, { delta: 15, reason: "bù", requestId })));
    expect(await points(s.c1)).toBe(15);
  });

  it("shows the reviewer cards and flags, and no patient data", async () => {
    const s = await seedRewards();
    await prisma.rewardProgram.updateMany({ data: { flagScanCount: 3, flagClinicNames: 3 } });
    await prisma.laboratory.update({ where: { id: s.labA.id }, data: { phone: "+84 911 222 333" } });
    const c = await makeClinic("Đáng ngờ", "0911222333");
    for (const [i, name] of ["Nha khoa X", "Nha khoa  x", "Nha khoa Y", "Nha khoa Z"].entries()) {
      await activateWarranty(s.labAUser, s.cards[i], { ...activationInput({ notes: "Ghi chú riêng của labo" }), clinic: { clinicId: null, name, dentistName: null, phone: null } });
      await claimCard(c, s.cards[i]);
    }
    const r = await redeemGift(c, redeemInput(await gift(1)));
    const view = await getRedemptionReview(s.admin, r.id);
    expect(view.review.flags.map((f) => f.code).sort()).toEqual(["BURST", "LAB_PHONE", "MANY_NAMES"]);
    expect(view.review.flags.find((f) => f.code === "MANY_NAMES")!.message).toContain("3 tên");
    expect(view.review.cards[0]).toMatchObject({ laboratory: "Labo A", clinicName: "Nha khoa Z" });
    expect(JSON.stringify(view)).not.toMatch(/Nguyễn Văn A|901234567|Ghi chú riêng/);
  });
});

describe("gifts", () => {
  it("two clinics after the last gift: one gets it, stock never goes negative", async () => {
    const s = await seedRewards();
    const g = await gift(1);
    await activate(s, s.cards[0]);
    await activate(s, s.cards[1]);
    await claimCard(s.c1, s.cards[0]);
    await claimCard(s.c2, s.cards[1]);
    const r = await Promise.all([s.c1, s.c2].map((c) => reasonOf(redeemGift(c, redeemInput(g)))));
    expect(r.sort()).toEqual(["OK", "OUT_OF_STOCK"]);
    expect((await prisma.rewardGift.findUniqueOrThrow({ where: { id: g.id } })).stock).toBe(0);
    expect(((await points(s.c1)) + (await points(s.c2)))).toBe(50);
    await expect(prisma.rewardGift.update({ where: { id: g.id }, data: { stock: -1 } })).rejects.toThrow(/stock_nonnegative/);
  });

  it("one clinic cannot spend the same points twice; resending a request returns the same redemption", async () => {
    const s = await seedRewards();
    const g = await gift(10);
    await activate(s, s.cards[0]);
    await claimCard(s.c1, s.cards[0]);
    const input = redeemInput(g);
    const same = await Promise.all([redeemGift(s.c1, input), redeemGift(s.c1, input)]);
    expect(same[0].id).toBe(same[1].id);
    const r = await Promise.all([1, 2, 3].map(() => reasonOf(redeemGift(s.c1, redeemInput(g)))));
    expect(r).toEqual(["NOT_ENOUGH_POINTS", "NOT_ENOUGH_POINTS", "NOT_ENOUGH_POINTS"]);
    expect(await points(s.c1)).toBe(10);
  });

  it("cancelling returns points and stock once; steps cannot be skipped", async () => {
    const s = await seedRewards();
    const g = await gift(1);
    await activate(s, s.cards[0]);
    await claimCard(s.c1, s.cards[0]);
    const r = await redeemGift(s.c1, redeemInput(g));
    expect(await reasonOf(reviewRedemption(s.admin, r.id, "RECEIVED", null))).toBe("REDEMPTION_STATE");
    expect(await reasonOf(changeOwnRedemption(s.c2, r.id, "CANCELLED"))).toBe("NOT_FOUND");
    const x = await Promise.all([reasonOf(reviewRedemption(s.admin, r.id, "CANCELLED", "hết quà")), reasonOf(changeOwnRedemption(s.c1, r.id, "CANCELLED"))]);
    expect(x.sort()).toEqual(["OK", "REDEMPTION_STATE"]);
    expect([await points(s.c1), (await prisma.rewardGift.findFirstOrThrow()).stock]).toEqual([40, 1]);

    const r2 = await redeemGift(s.c1, redeemInput(g));
    await reviewRedemption(s.admin, r2.id, "SHIPPING", "GHN 123");
    expect(await reasonOf(changeOwnRedemption(s.c1, r2.id, "CANCELLED"))).toBe("REDEMPTION_STATE");
    await changeOwnRedemption(s.c1, r2.id, "RECEIVED");
    expect(await reasonOf(reviewRedemption(s.admin, r2.id, "CANCELLED", "x"))).toBe("REDEMPTION_STATE");
    expect(await points(s.c1)).toBe(10);
  });

  it("stock is edited by a difference and never below zero; a changed price is refused", async () => {
    const s = await seedRewards();
    const g = await gift(2);
    await activate(s, s.cards[0]);
    await claimCard(s.c1, s.cards[0]);
    expect((await updateGift(s.admin, g.id, { stockChange: 3 })).stock).toBe(5);
    expect(await reasonOf(updateGift(s.admin, g.id, { stockChange: -6 }))).toBe("STOCK_BELOW_ZERO");
    await updateGift(s.admin, g.id, { pointsCost: 40 });
    expect(await reasonOf(redeemGift(s.c1, redeemInput(g)))).toBe("PRICE_CHANGED");
  });
});
