import { randomUUID } from "node:crypto";
import { prisma } from "@/server/db";
import { encryptField, phoneHash } from "@/server/crypto";
import type { ClinicActor } from "@/server/auth/permissions";
import { activateWarranty } from "@/server/services/activation";
import { allocateUnits } from "@/server/services/units";
import { createAndGenerateBatch } from "@/server/services/warranty-codes";
import { activationInput, seedBasics } from "./helpers";

const DAY = 86_400_000;
let n = 0;

/** seedBasics + a Ceramill brand, one product at 10 points per tooth, programme on, two clinics, no waiting period. */
export async function seedRewards(program: { enabled?: boolean; waitDays?: number; monthlyCap?: number | null; expiryMonths?: number | null } = {}) {
  const base = await seedBasics();
  const brand = await prisma.brand.create({ data: { name: "Ceramill", slug: "ceramill", codePrefix: "CE" } });
  const product = await prisma.product.create({ data: { brandId: brand.id, sku: "ZOLID", name: "Zolid", policies: { create: { version: 1, durationMonths: 120 } } } });
  for (const lab of [base.labA, base.labB]) {
    await prisma.laboratoryBrand.create({ data: { laboratoryId: lab.id, brandId: brand.id } });
    await prisma.labOrderSetting.create({ data: { laboratoryId: lab.id, acceptsOrders: true, consentAt: new Date() } });
    await allocateUnits(base.admin, { laboratoryId: lab.id, productId: product.id, units: 500, kind: "ALLOCATION", reference: "T", note: null });
  }
  const long = new Date("2020-01-01T00:00:00Z");
  await prisma.rewardProgram.create({ data: { brandId: brand.id, enabled: true, claimFrom: long, waitDays: 0, termsVersion: "v1", termsBody: "Điều khoản", ...program } });
  const rule = await prisma.rewardRule.create({ data: { productId: product.id, pointsPerTooth: 10, effectiveFrom: long } });
  const cards = (await prisma.warrantyCode.findMany({ where: { batchId: (await createAndGenerateBatch(base.admin, { productId: product.id, quantity: 12, notes: null })).id }, orderBy: { serial: "asc" } })).map((c) => c.code);
  return { ...base, cBrand: brand, cProduct: product, rule, cards, c1: await makeClinic("Nha khoa Một"), c2: await makeClinic("Nha khoa Hai") };
}
export type Seed = Awaited<ReturnType<typeof seedRewards>>;

export async function makeClinic(clinicName: string, phone = `09${String(10_000_000 + ++n)}`): Promise<ClinicActor> {
  const a = await prisma.clinicAccount.create({
    data: { clinicName, contactName: "Chị Hoa", address: "1 Lê Lợi", phoneEnc: encryptField(phone), phoneHash: phoneHash(phone)!, termsAcceptedAt: new Date(), termsVersion: "v1", balance: { create: {} } },
  });
  return { clinicAccountId: a.id, clinicName, contactName: a.contactName, sessionId: randomUUID(), ip: `10.0.0.${n}`, userAgent: "test" };
}

/** Lab A activates a card for 4 teeth (= 40 points). */
export const activate = (s: Seed, code: string, orderId?: string) => activateWarranty(s.labAUser, code, { ...activationInput(), orderId });

export async function points(c: ClinicActor) {
  const [b, sum] = await Promise.all([prisma.rewardBalance.findUniqueOrThrow({ where: { accountId: c.clinicAccountId } }), prisma.rewardLedgerEntry.aggregate({ where: { accountId: c.clinicAccountId }, _sum: { delta: true } })]);
  if (b.balance !== (sum._sum.delta ?? 0)) throw new Error(`balance ${b.balance} ≠ ledger ${sum._sum.delta}`);
  return b.balance;
}

/** The machine reason of a refused call. */
export async function reasonOf(p: Promise<unknown>) {
  try {
    await p;
  } catch (e) {
    const x = e as { reason?: string; code?: string };
    return x.reason ?? x.code ?? String(e);
  }
  return "OK";
}

export const daysAgo = (d: number) => new Date(Date.now() - d * DAY);
export const gift = (stock: number, pointsCost = 30) => prisma.rewardGift.create({ data: { name: "Bộ so màu", pointsCost, stock } });
export const redeemInput = (g: { id: string; pointsCost: number }, requestId: string = randomUUID()) => ({ giftId: g.id, pointsCost: g.pointsCost, requestId, recipientName: "Chị Hoa", address: "1 Lê Lợi", note: null });
