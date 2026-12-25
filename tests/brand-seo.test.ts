import { beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/server/db";
import { articleHeadings, parseArticle, parseInline, slugify } from "@/lib/article-markup";
import { articleInputSchema, createBrandArticle } from "@/server/services/brand-articles";
import { brandSiteUrl, redirectToPrimaryDomain } from "@/server/services/brand-public";
import { brandMetadata } from "@/lib/brand-metadata";
import { GET as sitemap } from "@/app/sitemap.xml/route";
import { GET as robots } from "@/app/robots.txt/route";
import { CERAMILL_ARTICLES } from "../prisma/ceramill-articles";
import { resetDb, seedBasics } from "./helpers";

type Ctx = Awaited<ReturnType<typeof seedBasics>>;
let ctx: Ctx;
const at = (host: string) => new Request("http://internal/", { headers: { host } });

describe("article markup: tables, links, contents list", () => {
  it("parses tables and sub-headings", () => {
    expect(parseArticle("Mở đầu\n| A | B |\n|---|---|\n| 1 |\nKết\n### Nhỏ")).toEqual([
      { type: "p", text: "Mở đầu" },
      { type: "table", head: ["A", "B"], rows: [["1", ""]] },
      { type: "p", text: "Kết" },
      { type: "h3", text: "Nhỏ" },
    ]);
  });

  it("keeps only safe links", () => {
    expect(parseInline("Xem **kỹ** [bài](/bai-viet/a), [x](javascript:alert) [y](//evil.example)")).toEqual([
      { type: "text", text: "Xem " }, { type: "b", text: "kỹ" }, { type: "text", text: " " },
      { type: "a", text: "bài", url: "/bai-viet/a" }, { type: "text", text: ", " },
      { type: "text", text: "x" }, { type: "text", text: " " }, { type: "text", text: "y" },
    ]);
  });

  it("gives repeated headings different anchors", () => {
    expect(articleHeadings(parseArticle("## Giá\n\n## Giá")).map((h) => h.id)).toEqual(["gia", "gia-2"]);
  });
});

describe("Ceramill articles", () => {
  it("fit the limits, link only to each other and keep the agreed wording", () => {
    const slugs = new Set(CERAMILL_ARTICLES.map((a) => a.slug));
    for (const a of CERAMILL_ARTICLES) {
      expect(slugify(a.slug)).toBe(a.slug);
      expect(a.title.length, a.slug).toBeLessThanOrEqual(65);
      expect(a.excerpt.length, a.slug).toBeLessThanOrEqual(165);
      expect(`${a.title} ${a.excerpt} ${a.body}`, a.slug).not.toMatch(/(^|[^\p{L}])Áo([^\p{L}]|$)/u);
      for (const [, slug] of a.body.matchAll(/\]\(\/bai-viet\/([^)]+)\)/g)) expect(slugs, a.slug).toContain(slug);
    }
  });
});

describe("search engine files", () => {
  beforeEach(async () => {
    await resetDb();
    ctx = await seedBasics();
    await prisma.brandDomain.createMany({
      data: [
        { brandId: ctx.brand.id, hostname: "brand.example", isPrimary: true, redirectToPrimary: true, verifiedAt: new Date(), verificationToken: "a" },
        { brandId: ctx.brand.id, hostname: "www.brand.example", redirectToPrimary: true, verifiedAt: new Date(), verificationToken: "b" },
      ],
    });
  });

  it("canonical address is the primary domain, whatever host served the page", async () => {
    const site = await brandSiteUrl(ctx.brand);
    expect(site).toBe("https://brand.example");
    const meta = brandMetadata(ctx.brand, { title: null, description: null, ogImageUrl: null, iconUrl: null }, site);
    expect(meta.alternates?.canonical).toBe("https://brand.example");
    expect(String(meta.metadataBase)).toBe("https://brand.example/");
    expect(meta.icons).toMatchObject({ icon: [{ url: `/brand-icon/${ctx.brand.slug}` }] });
    const own = brandMetadata(ctx.brand, { title: null, description: null, ogImageUrl: null, iconUrl: "https://cdn.example/i.png" }, site);
    expect(own.icons).toEqual({ icon: [{ url: "https://cdn.example/i.png" }] });
  });

  it("sitemap lists published articles only, and only on brand domains", async () => {
    await createBrandArticle(ctx.admin, ctx.brand.id, articleInputSchema.parse({ title: "Đã đăng", body: "x", status: "PUBLISHED" }));
    await createBrandArticle(ctx.admin, ctx.brand.id, articleInputSchema.parse({ title: "Bản nháp", body: "x" }));
    const xml = await (await sitemap(at("www.brand.example"))).text();
    expect(xml).toContain("<loc>https://brand.example/bai-viet/da-dang</loc>");
    expect(xml).not.toContain("ban-nhap");
    expect((await sitemap(at("platform.example"))).status).toBe(404);
    expect(await (await robots(at("brand.example"))).text()).toContain("Sitemap: https://brand.example/sitemap.xml");
  });

  it("redirects www to the primary domain and never the primary to itself", async () => {
    await expect(redirectToPrimaryDomain("brand.example", "/bai-viet")).resolves.toBeUndefined();
    const err = await redirectToPrimaryDomain("www.brand.example", "/bai-viet").then(() => null, (e) => e);
    expect(err?.digest).toContain("https://brand.example/bai-viet");
  });
});
