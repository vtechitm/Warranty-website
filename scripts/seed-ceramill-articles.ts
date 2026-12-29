/**
 * Publishes the starting articles of the Ceramill site (prisma/ceramill-articles.ts) with the pictures already stored
 * by seed-ceramill.ts. Safe to run again: an article whose address exists (also a deleted one) is left as the marketing
 * team has it, unless --force is given (every article) or --only=slug,slug (just those, for a correction).
 *   npx tsx --env-file=.env scripts/seed-ceramill-articles.ts [--force | --only=slug,slug] [--home]
 * --home also refreshes the few home page texts that changed with the articles, only where they still hold the old words.
 */
import type { Prisma } from "@prisma/client";
import { prisma } from "../src/server/db";
import { LANDING_LIMITS, landingSchema, type LandingContent } from "../src/server/landing-schema";
import { articleInputSchema } from "../src/server/services/brand-articles";
import { CERAMILL_ARTICLES } from "../prisma/ceramill-articles";
import { CERAMILL_BRAND, CERAMILL_LANDING, type CeramillImage } from "../prisma/ceramill-landing";
import { storedImageUrls } from "./ceramill-images";

const force = process.argv.includes("--force");
const only = process.argv.find((a) => a.startsWith("--only="))?.slice("--only=".length).split(",") ?? [];
const home = process.argv.includes("--home");

/** Home page texts replaced by --home: [read, write, the wording it replaces, the new wording]. */
function refreshHome(c: LandingContent) {
  const changed: string[] = [];
  const swap = <T extends object, K extends keyof T>(o: T, k: K, was: string, now: T[K] | undefined) => {
    if (o[k] === was && now) { o[k] = now; changed.push(String(k)); }
  };
  const L = CERAMILL_LANDING;
  swap(c.hero, "subtitle", "Răng sứ chuẩn châu Âu, đẹp tự nhiên và bền chắc. Nhập mã trên thẻ để xác thực chính hãng.", L.hero?.subtitle);
  swap(c.seo, "title", "Răng sứ Ceramill Zolid chuẩn châu Âu, tra cứu chính hãng", L.seo?.title);
  swap(c.seo, "description", "Răng sứ zirconia từ phôi Ceramill Zolid, hơn 90 năm kinh nghiệm nha khoa châu Âu. Nhập mã trên thẻ để xác thực răng sứ chính hãng.", L.seo?.description);
  swap(c.contact, "credit", "Ảnh sản phẩm, nhà máy và ca phục hình: Amann Girrbach AG.", L.contact?.credit);
  // The maker's warranty section and its question, only where the page has none yet.
  if (L.maker && !c.maker.title && !c.maker.body && !c.maker.lookupUrl) { c.maker = landingSchema.parse({ maker: L.maker }).maker; changed.push("maker"); }
  const asked = L.faq?.find((f) => f.q.includes("bảo hành toàn cầu"));
  if (asked && c.faq.length < LANDING_LIMITS.faq && !c.faq.some((f) => f.q === asked.q)) { c.faq.push(asked); changed.push("faq"); }
  return changed;
}

async function main() {
  const unknown = only.filter((s) => !CERAMILL_ARTICLES.some((a) => a.slug === s));
  if (unknown.length) throw new Error(`--only: no such article: ${unknown.join(", ")}`);
  const brand = await prisma.brand.findUniqueOrThrow({ where: { slug: CERAMILL_BRAND.slug } });
  const content = landingSchema.parse(brand.landingConfig);
  const urls = storedImageUrls(content);
  const picture = (key: CeramillImage) => {
    if (!urls[key]) console.warn(`  ! no stored picture for "${key}"`);
    return urls[key] ?? null;
  };

  // Oldest first, a minute apart, so the list keeps the order of the file with the overview article on top.
  const start = Date.now() - CERAMILL_ARTICLES.length * 60_000;
  for (const [i, a] of CERAMILL_ARTICLES.entries()) {
    const existing = await prisma.brandArticle.findFirst({ where: { brandId: brand.id, slug: a.slug } });
    if (existing && !force && !only.includes(a.slug)) { console.log(`  kept       ${a.slug}`); continue; }
    const body = a.body.trim().replace(/\{\{(\w+)\|([^}]+)\}\}\n*/g, (_, key: CeramillImage, caption: string) => {
      const url = picture(key);
      return url ? `![${caption}](${url})\n\n` : "";
    });
    const { status, ...data } = articleInputSchema.parse({ title: a.title, slug: a.slug, excerpt: a.excerpt, coverUrl: picture(a.cover), body, status: "PUBLISHED" });
    const row = { ...data, slug: a.slug, status, deletedAt: null };
    if (existing) await prisma.brandArticle.update({ where: { id: existing.id }, data: row });
    else await prisma.brandArticle.create({ data: { ...row, brandId: brand.id, publishedAt: new Date(start + i * 60_000) } });
    console.log(`  ${existing ? "rewritten " : "published "} ${a.slug} (${body.split(/\s+/).length} words)`);
  }

  if (home) {
    const changed = refreshHome(content);
    if (changed.length) await prisma.brand.update({ where: { id: brand.id }, data: { landingConfig: landingSchema.parse(content) as unknown as Prisma.InputJsonValue } });
    console.log(`Home page: ${changed.length ? `updated ${changed.join(", ")}` : "nothing to update"}.`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
