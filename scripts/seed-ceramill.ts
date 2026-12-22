/**
 * Creates (or refreshes) the Ceramill brand and its brand page: downloads each picture from Amann Girrbach, stores it
 * as a brand asset (WebP, resized) and writes the page content. Safe to run again: it keeps a page the marketing team
 * has already edited unless --force is given.
 *   npx tsx --env-file=.env scripts/seed-ceramill.ts [--force | --text]
 * --text keeps the pictures already stored and only rewrites the words from prisma/ceramill-landing.ts.
 */
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import type { Prisma } from "@prisma/client";
import { prisma } from "../src/server/db";
import { storage } from "../src/server/storage";
import { landingSchema, type LandingContent } from "../src/server/landing-schema";
import { brandAssetUrl } from "../src/server/services/brand-landing";
import { CERAMILL_BRAND, CERAMILL_IMAGES, CERAMILL_LANDING, type CeramillImage } from "../prisma/ceramill-landing";

const force = process.argv.includes("--force");
const textOnly = process.argv.includes("--text");

/** Image key -> URL already stored on the page, read back from where each key was placed. */
function storedImageUrls(c: LandingContent): Partial<Record<CeramillImage, string>> {
  const out: Partial<Record<string, string | null>> = {
    logo: c.hero.logoUrl, hero: c.hero.imageUrl, og: c.seo.ogImageUrl, hq: c.origin.imageUrl, material: c.story.imageUrl,
  };
  (CERAMILL_LANDING.products ?? []).forEach((p, i) => { if (p.imageUrl) out[p.imageUrl] = c.products[i]?.imageUrl; });
  (CERAMILL_LANDING.gallery?.items ?? []).forEach((g, i) => { if (g.imageUrl) out[g.imageUrl] = c.gallery.items[i]?.imageUrl; });
  return Object.fromEntries(Object.entries(out).filter(([, v]) => v)) as Partial<Record<CeramillImage, string>>;
}

async function storeImage(brandId: string, key: CeramillImage) {
  const src = CERAMILL_IMAGES[key];
  const res = await fetch(src.url, { headers: { "User-Agent": "Vtech brand page seed" } });
  if (!res.ok) throw new Error(`${key}: HTTP ${res.status} for ${src.url}`);
  const input = Buffer.from(await res.arrayBuffer());
  const img = sharp(input, { density: 300 }).resize({ width: src.width, withoutEnlargement: !src.url.endsWith(".svg") });
  const png = "format" in src && src.format === "png";
  const body = png ? await img.png({ compressionLevel: 9 }).toBuffer() : await img.webp({ quality: 82 }).toBuffer();
  const name = `${randomUUID()}.${png ? "png" : "webp"}`;
  await storage().put(`brands/${brandId}/${name}`, body, png ? "image/png" : "image/webp");
  console.log(`  ${key.padEnd(14)} ${(body.length / 1024).toFixed(0).padStart(5)} KB`);
  return brandAssetUrl(brandId, name);
}

/** Replaces every image key in the content with its stored URL. */
function resolveImages(value: unknown, urls: Record<string, string>): unknown {
  if (Array.isArray(value)) return value.map((v) => resolveImages(v, urls));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, /(?:imageUrl|logoUrl|ogImageUrl)$/.test(k) && typeof v === "string" ? urls[v] ?? v : resolveImages(v, urls)]),
    );
  }
  return value;
}

async function main() {
  const existing = await prisma.brand.findUnique({ where: { slug: CERAMILL_BRAND.slug } });
  const brand = existing ?? (await prisma.brand.create({ data: CERAMILL_BRAND }));
  console.log(`${existing ? "Found" : "Created"} brand ${brand.name} (${brand.id})`);

  const current = landingSchema.safeParse(brand.landingConfig);
  if (textOnly) {
    if (!current.success) throw new Error("The stored page does not parse; run with --force instead.");
    const urls = storedImageUrls(current.data);
    const missing = (Object.keys(CERAMILL_IMAGES) as CeramillImage[]).filter((k) => !urls[k]);
    for (const key of missing) urls[key] = await storeImage(brand.id, key);
    const content = landingSchema.parse(resolveImages(CERAMILL_LANDING, urls));
    await prisma.brand.update({ where: { id: brand.id }, data: { landingConfig: content as unknown as Prisma.InputJsonValue, tagline: CERAMILL_BRAND.tagline } });
    console.log(`Words refreshed, pictures kept${missing.length ? ` (stored ${missing.length} new: ${missing.join(", ")})` : ""}.`);
    return;
  }
  if (!force && current.success && current.data.hero.imageUrl) {
    console.log("The brand page already has content; nothing changed. Run with --force to replace it.");
    return;
  }

  console.log("Storing pictures:");
  const urls: Record<string, string> = {};
  for (const key of Object.keys(CERAMILL_IMAGES) as CeramillImage[]) urls[key] = await storeImage(brand.id, key);

  const content = landingSchema.parse(resolveImages(CERAMILL_LANDING, urls));
  await prisma.brand.update({
    where: { id: brand.id },
    data: { landingConfig: content as unknown as Prisma.InputJsonValue, logoUrl: urls.logo, primaryColor: CERAMILL_BRAND.primaryColor, secondaryColor: CERAMILL_BRAND.secondaryColor, accentColor: CERAMILL_BRAND.accentColor },
  });
  console.log(`Done. Preview: /b/${brand.slug}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
