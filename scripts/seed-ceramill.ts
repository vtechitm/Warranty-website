/**
 * Creates (or refreshes) the Ceramill brand and its brand page: downloads each picture from Amann Girrbach, stores it
 * as a brand asset (WebP, resized) and writes the page content. Safe to run again: it keeps a page the marketing team
 * has already edited unless --force is given.
 *   npx tsx --env-file=.env scripts/seed-ceramill.ts [--force | --text | --icon]
 * --icon only sets the browser-tab icon and leaves everything else as it is.
 * --text keeps the pictures already stored and only rewrites the words from prisma/ceramill-landing.ts.
 */
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import type { Prisma } from "@prisma/client";
import { prisma } from "../src/server/db";
import { storage } from "../src/server/storage";
import { landingSchema } from "../src/server/landing-schema";
import { brandAssetUrl } from "../src/server/services/brand-landing";
import { CERAMILL_BRAND, CERAMILL_IMAGES, CERAMILL_LANDING, type CeramillImage } from "../prisma/ceramill-landing";
import { storedImageUrls } from "./ceramill-images";

const force = process.argv.includes("--force");
const textOnly = process.argv.includes("--text");
const iconOnly = process.argv.includes("--icon");

/** The symbol at the left of a wide SVG logo, centred in a transparent square. `part` is its share of the logo width. */
async function symbolSquare(svg: Buffer, part: number, size: number) {
  const logo = await sharp(svg, { density: 900 }).png().toBuffer();
  const { width = 0, height = 0 } = await sharp(logo).metadata();
  const symbol = await sharp(logo).extract({ left: 0, top: 0, width: Math.round(width * part), height }).toBuffer();
  const pad = Math.round(size * 0.04);
  const trimmed = await sharp(symbol).trim().resize(size - 2 * pad, size - 2 * pad, { fit: "contain", background: "#0000" }).toBuffer();
  return sharp(trimmed).extend({ top: pad, bottom: pad, left: pad, right: pad, background: "#0000" });
}

async function storeImage(brandId: string, key: CeramillImage) {
  const src = CERAMILL_IMAGES[key];
  const res = await fetch(src.url, { headers: { "User-Agent": "Vtech brand page seed" } });
  if (!res.ok) throw new Error(`${key}: HTTP ${res.status} for ${src.url}`);
  const input = Buffer.from(await res.arrayBuffer());
  const img = "symbol" in src ? await symbolSquare(input, src.symbol, src.width) : sharp(input, { density: 300 }).resize({ width: src.width, withoutEnlargement: !src.url.endsWith(".svg") });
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
      Object.entries(value).map(([k, v]) => [k, /(?:imageUrl|logoUrl|ogImageUrl|iconUrl)$/.test(k) && typeof v === "string" ? urls[v] ?? v : resolveImages(v, urls)]),
    );
  }
  return value;
}

async function main() {
  const existing = await prisma.brand.findUnique({ where: { slug: CERAMILL_BRAND.slug } });
  const brand = existing ?? (await prisma.brand.create({ data: CERAMILL_BRAND }));
  console.log(`${existing ? "Found" : "Created"} brand ${brand.name} (${brand.id})`);

  const current = landingSchema.safeParse(brand.landingConfig);
  if (iconOnly) {
    if (!current.success) throw new Error("The stored page does not parse; run with --force instead.");
    if (current.data.seo.iconUrl && !force) return console.log("The page already has an icon; nothing changed.");
    current.data.seo.iconUrl = await storeImage(brand.id, "icon");
    await prisma.brand.update({ where: { id: brand.id }, data: { landingConfig: current.data as unknown as Prisma.InputJsonValue } });
    return console.log(`Icon set: ${current.data.seo.iconUrl}`);
  }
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
  if (!force && current.success && (current.data.hero.imageUrl || current.data.hero.covers.length)) {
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
