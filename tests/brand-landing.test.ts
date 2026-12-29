import sharp from "sharp";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { NextRequest } from "next/server";
import { prisma } from "@/server/db";
import { AppError } from "@/server/errors";
import { LocalStorage, setStorage } from "@/server/storage";
import { sniffImageType } from "@/server/images";
import { coversOf, EMBEDDABLE_HOSTS, isEmbeddable, landingSchema, parseLanding } from "@/server/landing-schema";
import { getBrandAsset, getBrandLanding, publicBrandPage, updateBrandLanding, uploadBrandAsset } from "@/server/services/brand-landing";
import { GET as assetRoute } from "@/app/api/v1/brand-assets/[brandId]/[name]/route";
import { CERAMILL_LANDING } from "../prisma/ceramill-landing";
import { DEMO_LANDING } from "../prisma/demo-landing";
import { makeUser, resetDb, seedBasics } from "./helpers";

type Ctx = Awaited<ReturnType<typeof seedBasics>>;
let ctx: Ctx;
const storageDir = mkdtempSync(path.join(tmpdir(), "vtech-brand-"));
const PNG = await sharp({ create: { width: 8, height: 8, channels: 4, background: "#005BA0" } }).png().toBuffer();
const file = (name: string, body: Buffer, type: string) => new File([new Uint8Array(body)], name, { type });

async function expectAppError(p: Promise<unknown>, code: AppError["code"]) {
  const err = await p.then(() => null, (e) => e);
  expect(err).toBeInstanceOf(AppError);
  expect((err as AppError).code).toBe(code);
}

beforeEach(async () => {
  await resetDb();
  ctx = await seedBasics();
  setStorage(new LocalStorage(storageDir));
});
afterAll(() => {
  setStorage(null);
  rmSync(storageDir, { recursive: true, force: true });
});

describe("brand page content", () => {
  it("validates limits and image sources; empty content is valid and hides sections", () => {
    expect(landingSchema.parse({}).products).toEqual([]);
    expect(landingSchema.parse(DEMO_LANDING).products).toHaveLength(3);
    expect(landingSchema.safeParse({ hero: { title: "x".repeat(91) } }).success).toBe(false);
    expect(landingSchema.safeParse({ products: Array.from({ length: 8 }, (_, i) => ({ name: `P${i}` })) }).success).toBe(true);
    expect(landingSchema.safeParse({ products: Array.from({ length: 9 }, (_, i) => ({ name: `P${i}` })) }).success).toBe(false);
    expect(landingSchema.safeParse({ gallery: { items: Array.from({ length: 13 }, () => ({ caption: "x" })) } }).success).toBe(false);
    expect(landingSchema.safeParse({ gallery: { items: [{ imageUrl: "javascript:alert(1)" }] } }).success).toBe(false);
    expect(landingSchema.safeParse({ hero: { imageUrl: "javascript:alert(1)" } }).success).toBe(false);
    expect(landingSchema.safeParse({ hero: { imageUrl: "http://insecure.example/a.jpg" } }).success).toBe(false);
    expect(landingSchema.safeParse({ partners: [{ name: "A", url: "javascript:alert(1)" }] }).success).toBe(false);
    const ok = landingSchema.parse({ hero: { imageUrl: `/api/v1/brand-assets/${ctx.brand.id}/0b8a2f62-3c1f-4c3e-9f55-6a1d2e3f4a5b.webp` } });
    expect(ok.hero.imageUrl).toMatch(/\.webp$/);
    // Corrupt stored JSON never breaks the public page.
    expect(parseLanding({ hero: { title: 42 } }).hero.title).toBeNull();
  });

  it("banners: up to eight, safe pictures only, the ones without a picture are not shown", () => {
    // Pages stored before banners existed keep their title and picture.
    const old = parseLanding({ hero: { title: "x", imageUrl: "https://cdn.example.com/a.jpg" } });
    expect(old.hero).toMatchObject({ title: "x", imageUrl: "https://cdn.example.com/a.jpg", covers: [] });
    const cover = { imageUrl: "https://cdn.example.com/a.jpg" };
    expect(landingSchema.safeParse({ hero: { covers: Array(8).fill(cover) } }).success).toBe(true);
    expect(landingSchema.safeParse({ hero: { covers: Array(9).fill(cover) } }).success).toBe(false);
    expect(landingSchema.safeParse({ hero: { covers: [{ imageUrl: "javascript:alert(1)" }] } }).success).toBe(false);
    expect(landingSchema.safeParse({ hero: { covers: [{ ...cover, mobileImageUrl: "http://a.example/x.jpg" }] } }).success).toBe(false);
    const c = landingSchema.parse({ hero: { covers: [{ alt: "chưa có ảnh" }, { ...cover, alt: "một" }] } });
    expect(coversOf(c)).toEqual([{ ...cover, mobileImageUrl: null, alt: "một" }]);
  });

  it("the maker's warranty: safe links only, lookup framed only for allowed hosts, documents exist", () => {
    // Content stored before this section existed still parses, with the section empty (hidden).
    expect(parseLanding({ hero: { title: "x" } }).maker).toMatchObject({ title: null, lookupUrl: null, documents: [] });
    for (const url of ["javascript:alert(1)", "http://a.example/x.pdf", "//evil.example/x.pdf", "/tai-lieu/../admin.pdf", "/admin", ""])
      expect(landingSchema.safeParse({ maker: { documents: [{ label: "x", url }] } }).success, url).toBe(false);
    expect(landingSchema.safeParse({ maker: { lookupUrl: "javascript:alert(1)" } }).success).toBe(false);

    const { maker } = landingSchema.parse({ maker: CERAMILL_LANDING.maker });
    expect(isEmbeddable(maker.lookupUrl!)).toBe(true);
    expect(isEmbeddable("https://www.amanngirrbach.com.evil.example/")).toBe(false);
    expect(isEmbeddable("http://www.amanngirrbach.com/")).toBe(false);
    expect(isEmbeddable("nonsense")).toBe(false);
    const config = readFileSync("next.config.ts", "utf8");
    for (const h of EMBEDDABLE_HOSTS) expect(config).toContain(`https://${h}`);
    for (const d of maker.documents.filter((x) => x.url.startsWith("/"))) expect(existsSync(`public${d.url}`), d.url).toBe(true);
  });

  it("super admin and the brand's own admin can edit; other brand admins and labs cannot", async () => {
    const content = landingSchema.parse(DEMO_LANDING);
    await updateBrandLanding(ctx.admin, ctx.brand.id, content);
    expect((await getBrandLanding(ctx.admin, ctx.brand.id)).content.hero.title).toBe(content.hero.title);

    const own = { ...(await makeUser("BRAND_ADMIN")), brandIds: [ctx.brand.id] };
    await updateBrandLanding(own, ctx.brand.id, { ...content, faq: [] });
    expect((await publicBrandPage({ slug: "origin" }))!.content.faq).toEqual([]);

    const other = await prisma.brand.create({ data: { name: "Other", slug: "other", codePrefix: "OT" } });
    const otherAdmin = { ...(await makeUser("BRAND_ADMIN")), brandIds: [other.id] };
    await expectAppError(updateBrandLanding(otherAdmin, ctx.brand.id, content), "FORBIDDEN");
    await expectAppError(updateBrandLanding(ctx.labAUser, ctx.brand.id, content), "FORBIDDEN");
    expect(await prisma.auditLog.count({ where: { action: "brand.landing_update" } })).toBe(2);

    await prisma.brand.update({ where: { id: ctx.brand.id }, data: { isActive: false } });
    expect(await publicBrandPage({ slug: "origin" })).toBeNull();
  });

  it("shrinks phone photos, turns them upright and drops their camera data", async () => {
    const photo = await sharp({ create: { width: 3000, height: 1500, channels: 3, background: "#e9e1d5" } })
      .withExif({ IFD0: { Make: "Phone" }, IFD3: { GPSLatitudeRef: "N", GPSLatitude: "10/1 46/1 0/1" } })
      .withMetadata({ orientation: 6 })
      .jpeg()
      .toBuffer();
    expect((await sharp(photo).metadata()).exif).toBeDefined();
    const { url, contentType } = await uploadBrandAsset(ctx.admin, ctx.brand.id, file("case.jpg", photo, "image/jpeg"));
    expect(contentType).toBe("image/webp");
    const m = await sharp((await getBrandAsset(ctx.brand.id, url.split("/").pop()!)).body).metadata();
    expect([m.width, m.height, m.exif]).toEqual([1000, 2000, undefined]);
  });

  it("uploads images (validated by content) and serves them publicly with immutable caching", async () => {
    const { url } = await uploadBrandAsset(ctx.admin, ctx.brand.id, file("banner.png", PNG, "image/png"));
    expect(url).toMatch(new RegExp(`^/api/v1/brand-assets/${ctx.brand.id}/[0-9a-f-]{36}\\.png$`));
    expect(landingSchema.parse({ hero: { imageUrl: url } }).hero.imageUrl).toBe(url);
    const name = url.split("/").pop()!;
    expect(sniffImageType((await getBrandAsset(ctx.brand.id, name)).body)).toBe("image/png");

    const res = await assetRoute(new NextRequest(`http://localhost:3000${url}`), { params: Promise.resolve({ brandId: ctx.brand.id, name }) });
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toContain("immutable");
    expect(res.headers.get("content-type")).toBe("image/png");

    await expectAppError(uploadBrandAsset(ctx.admin, ctx.brand.id, file("x.svg", Buffer.from("<svg onload=alert(1)>"), "image/svg+xml")), "BAD_REQUEST");
    await expectAppError(uploadBrandAsset(ctx.admin, ctx.brand.id, file("broken.png", PNG.subarray(0, 40), "image/png")), "BAD_REQUEST");
    await expectAppError(uploadBrandAsset(ctx.labAUser, ctx.brand.id, file("a.png", PNG, "image/png")), "FORBIDDEN");
    await expectAppError(getBrandAsset(ctx.brand.id, "../secret.png"), "NOT_FOUND");
    await expectAppError(getBrandAsset(ctx.brand.id, "0b8a2f62-3c1f-4c3e-9f55-6a1d2e3f4a5b.png"), "NOT_FOUND");
  });
});
