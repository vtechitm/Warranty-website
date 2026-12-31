import type { RewardProgram } from "@prisma/client";
import { prisma, type Tx } from "../db";
import { AppError } from "../errors";

/**
 * Clinic rewards ("Tích điểm nha khoa") belong to one brand. The programme is a row of `RewardProgram`; without a row,
 * or with `enabled = false` (the default everywhere), clinics and labs get 404 for every page and endpoint of it.
 * What happens to points already earned (a card is revoked, a tooth count corrected…) keeps running while it is off,
 * so the ledger never drifts.
 */
export const REWARD_BRAND_SLUG = "ceramill";

export type Program = RewardProgram & { brand: { id: string; name: string; slug: string; primaryColor: string; secondaryColor: string; codePrefix: string } };

export async function getProgram(tx: Tx = prisma): Promise<Program | null> {
  return tx.rewardProgram.findFirst({
    where: { brand: { slug: REWARD_BRAND_SLUG, isActive: true, deletedAt: null } },
    include: { brand: { select: { id: true, name: true, slug: true, primaryColor: true, secondaryColor: true, codePrefix: true } } },
  });
}

export async function programEnabled(tx: Tx = prisma) {
  return (await getProgram(tx))?.enabled === true;
}

/** The running programme, or 404 as if the feature did not exist. */
export async function requireProgram(tx: Tx = prisma): Promise<Program> {
  const p = await getProgram(tx);
  if (!p?.enabled) throw new AppError("NOT_FOUND", "Không tìm thấy dữ liệu", undefined, "PROGRAM_OFF");
  return p;
}

/** Whether this brand's public pages link to the clinics' page. */
export async function programRunsFor(brandId: string) {
  const p = await getProgram();
  return p?.enabled === true && p.brandId === brandId;
}
