import type { Metadata } from "next";
import type { LandingContent } from "@/server/landing-schema";

/**
 * Metadata shared by every public brand page. `site` is the brand's canonical address (see brandSiteUrl), so the same
 * page opened on another host or under /b/{slug} still points search engines at one URL.
 */
export function brandPageMetadata(p: {
  brand: { name: string; slug: string };
  site: string;
  /** Path under `site`: "" for the home page, "/bai-viet/…" otherwise. */
  path: string;
  title: string;
  description?: string | null;
  image?: string | null;
  /** Square tab icon uploaded by the brand; the drawn initial is used without it. */
  icon?: string | null;
  article?: { publishedTime?: string; modifiedTime?: string };
}): Metadata {
  const url = `${p.site}${p.path}` || p.site;
  const description = p.description ?? undefined;
  const images = p.image ? [p.image] : undefined;
  const og = { title: p.title, description, url, siteName: p.brand.name, locale: "vi_VN", images };
  return {
    metadataBase: new URL(new URL(p.site).origin),
    title: { absolute: p.title },
    description,
    alternates: { canonical: url },
    robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    icons: { icon: p.icon ? [{ url: p.icon }] : [{ url: `/brand-icon/${p.brand.slug}`, type: "image/svg+xml", sizes: "any" }] },
    openGraph: p.article ? { ...og, type: "article", ...p.article } : { ...og, type: "website" },
    twitter: { card: "summary_large_image", title: p.title, description, images },
  };
}

/** Metadata for a brand's home page. Brand pages are public marketing pages, so they may be indexed. */
export function brandMetadata(brand: { name: string; slug: string }, seo: LandingContent["seo"], site: string): Metadata {
  return brandPageMetadata({
    brand,
    site,
    path: "",
    title: seo.title ?? `${brand.name}, truy xuất nguồn gốc chính hãng`,
    description: seo.description ?? `Tra cứu nguồn gốc xuất xứ và bảo hành răng sứ ${brand.name} chính hãng.`,
    image: seo.ogImageUrl,
    icon: seo.iconUrl,
  });
}
