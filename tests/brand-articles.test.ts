import { beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/server/db";
import { AppError } from "@/server/errors";
import { parseArticle, slugify } from "@/lib/article-markup";
import {
  articleInputSchema, createBrandArticle, deleteBrandArticle, listBrandArticles, publicBrandArticle, publicBrandArticles, updateBrandArticle,
} from "@/server/services/brand-articles";
import { makeUser, resetDb, seedBasics } from "./helpers";

type Ctx = Awaited<ReturnType<typeof seedBasics>>;
let ctx: Ctx;
const input = (patch: Record<string, unknown> = {}) => articleInputSchema.parse({ title: "Răng sứ zirconia có bền không?", body: "Đoạn một.", ...patch });

async function expectAppError(p: Promise<unknown>, code: AppError["code"]) {
  const err = await p.then(() => null, (e) => e);
  expect(err).toBeInstanceOf(AppError);
  expect((err as AppError).code).toBe(code);
}

beforeEach(async () => {
  await resetDb();
  ctx = await seedBasics();
});

describe("article markup", () => {
  it("parses paragraphs, headings, lists and only safe images", () => {
    const blocks = parseArticle([
      "Dòng một", "dòng hai", "", "## Tiêu đề", "- a", "- b", "Sau danh sách",
      "![Ca 1](/api/v1/brand-assets/3d453fb4-2e66-464d-ae12-ced56a041584/dc27b37d-7df5-4d2d-b6d9-49802a8df9ee.webp)",
      "![x](javascript:alert(1))", "![y](http://insecure.example/a.jpg)",
    ].join("\n"));
    expect(blocks).toEqual([
      { type: "p", text: "Dòng một dòng hai" },
      { type: "h", text: "Tiêu đề" },
      { type: "ul", items: ["a", "b"] },
      { type: "p", text: "Sau danh sách" },
      { type: "img", url: "/api/v1/brand-assets/3d453fb4-2e66-464d-ae12-ced56a041584/dc27b37d-7df5-4d2d-b6d9-49802a8df9ee.webp", caption: "Ca 1" },
    ]);
  });

  it("makes URL parts from Vietnamese titles", () => {
    expect(slugify("Răng sứ có bền không? Đúng vậy!")).toBe("rang-su-co-ben-khong-dung-vay");
  });
});

describe("brand articles", () => {
  it("drafts stay private; publishing shows them; slugs stay unique", async () => {
    const a = await createBrandArticle(ctx.admin, ctx.brand.id, input());
    expect(a.slug).toBe("rang-su-zirconia-co-ben-khong");
    expect(a.publishedAt).toBeNull();
    expect(await publicBrandArticles(ctx.brand.id)).toHaveLength(0);

    const b = await createBrandArticle(ctx.admin, ctx.brand.id, input({ status: "PUBLISHED" }));
    expect(b.slug).toBe("rang-su-zirconia-co-ben-khong-2");
    expect(b.publishedAt).not.toBeNull();
    expect((await publicBrandArticles(ctx.brand.id)).map((x) => x.id)).toEqual([b.id]);

    const published = await updateBrandArticle(ctx.admin, ctx.brand.id, a.id, input({ status: "PUBLISHED", slug: "bai-a" }));
    expect(published.slug).toBe("bai-a");
    expect(await publicBrandArticle(ctx.brand.id, "bai-a")).not.toBeNull();

    // Unpublishing keeps the first publication date; deleting hides it everywhere.
    const draft = await updateBrandArticle(ctx.admin, ctx.brand.id, a.id, input({ status: "DRAFT", slug: "bai-a" }));
    expect(draft.publishedAt).toEqual(published.publishedAt);
    expect(await publicBrandArticle(ctx.brand.id, "bai-a")).toBeNull();
    await deleteBrandArticle(ctx.admin, ctx.brand.id, b.id);
    expect(await listBrandArticles(ctx.admin, ctx.brand.id)).toHaveLength(1);
    expect(await publicBrandArticles(ctx.brand.id)).toHaveLength(0);
    expect(await prisma.auditLog.count({ where: { action: { startsWith: "brand.article_" } } })).toBe(5);
  });

  it("only the brand's own admins can write", async () => {
    const own = { ...(await makeUser("BRAND_ADMIN")), brandIds: [ctx.brand.id] };
    const other = await prisma.brand.create({ data: { name: "Khác", slug: "khac", codePrefix: "KH" } });
    const stranger = { ...(await makeUser("BRAND_ADMIN")), brandIds: [other.id] };
    const a = await createBrandArticle(own, ctx.brand.id, input());
    await expectAppError(updateBrandArticle(stranger, ctx.brand.id, a.id, input()), "FORBIDDEN");
    await expectAppError(updateBrandArticle(own, other.id, a.id, input()), "FORBIDDEN");
    await expectAppError(createBrandArticle(ctx.labAUser, ctx.brand.id, input()), "FORBIDDEN");
  });

  it("validates input", () => {
    expect(articleInputSchema.safeParse({ title: "" }).success).toBe(false);
    expect(articleInputSchema.safeParse({ title: "x", slug: "Có Dấu" }).success).toBe(false);
    expect(articleInputSchema.safeParse({ title: "x", coverUrl: "javascript:alert(1)" }).success).toBe(false);
  });
});
