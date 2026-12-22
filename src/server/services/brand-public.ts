import { prisma } from "../db";
import { parseLanding } from "../landing-schema";
import { resolveBrandByHost } from "./catalog";

/**
 * Finds the public brand for a page: by slug (/b/{slug}/…) or, without a slug, by the verified brand domain of the
 * request. `base` is the path prefix links on that brand's pages must use.
 */
export async function publicBrand(by: { slug: string } | { host: string | null }) {
  if ("slug" in by) {
    const brand = await prisma.brand.findFirst({ where: { slug: by.slug, isActive: true, deletedAt: null } });
    return brand ? { brand, content: parseLanding(brand.landingConfig), base: `/b/${brand.slug}` } : null;
  }
  const resolved = await resolveBrandByHost(by.host);
  return resolved ? { brand: resolved.brand, content: parseLanding(resolved.brand.landingConfig), base: "" } : null;
}
