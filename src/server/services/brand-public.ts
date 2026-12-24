import { permanentRedirect } from "next/navigation";
import { prisma } from "../db";
import { appUrl } from "../env";
import { parseLanding } from "../landing-schema";
import { primaryDomain, resolveBrandByHost } from "./catalog";

/**
 * The one public address of a brand's pages, used for canonical links, the sitemap and structured data:
 * its verified primary domain, or /b/{slug} on the platform while it has none.
 */
export async function brandSiteUrl(brand: { id: string; slug: string }) {
  const domains = await prisma.brandDomain.findMany({ where: { brandId: brand.id }, select: { hostname: true, isPrimary: true, verifiedAt: true } });
  const primary = primaryDomain({ domains });
  return primary ? `https://${primary.hostname}` : `${appUrl()}/b/${brand.slug}`;
}

/**
 * Finds the public brand for a page: by slug (/b/{slug}/…) or, without a slug, by the verified brand domain of the
 * request. `base` is the path prefix links on that brand's pages must use; `site` is the canonical address.
 */
export async function publicBrand(by: { slug: string } | { host: string | null }) {
  if ("slug" in by) {
    const brand = await prisma.brand.findFirst({ where: { slug: by.slug, isActive: true, deletedAt: null } });
    return brand ? { brand, content: parseLanding(brand.landingConfig), base: `/b/${brand.slug}`, site: await brandSiteUrl(brand) } : null;
  }
  const resolved = await resolveBrandByHost(by.host);
  return resolved
    ? { brand: resolved.brand, content: parseLanding(resolved.brand.landingConfig), base: "", site: await brandSiteUrl(resolved.brand) }
    : null;
}

/** Sends a secondary domain flagged "Chuyển hướng" (www, an old name) to the same page on the primary one. */
export async function redirectToPrimaryDomain(host: string | null, path: string) {
  const resolved = await resolveBrandByHost(host);
  if (!resolved?.domain.redirectToPrimary) return;
  const primary = primaryDomain(resolved.brand);
  if (primary && primary.hostname !== resolved.domain.hostname) permanentRedirect(`https://${primary.hostname}${path}`);
}
