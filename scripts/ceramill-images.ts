import type { LandingContent } from "../src/server/landing-schema";
import { CERAMILL_LANDING, type CeramillImage } from "../prisma/ceramill-landing";

/** Image key -> URL already stored on the page, read back from where each key was placed. */
export function storedImageUrls(c: LandingContent): Partial<Record<CeramillImage, string>> {
  const out: Partial<Record<string, string | null>> = {
    logo: c.hero.logoUrl, hero: c.hero.imageUrl, og: c.seo.ogImageUrl, icon: c.seo.iconUrl, hq: c.origin.imageUrl, material: c.story.imageUrl,
  };
  (CERAMILL_LANDING.products ?? []).forEach((p, i) => { if (p.imageUrl) out[p.imageUrl] = c.products[i]?.imageUrl; });
  (CERAMILL_LANDING.gallery?.items ?? []).forEach((g, i) => { if (g.imageUrl) out[g.imageUrl] = c.gallery.items[i]?.imageUrl; });
  return Object.fromEntries(Object.entries(out).filter(([, v]) => v)) as Partial<Record<CeramillImage, string>>;
}
