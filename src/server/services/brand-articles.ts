import { z } from "zod";
import type { BrandArticle } from "@prisma/client";
import { prisma } from "../db";
import { conflict, notFound } from "../errors";
import type { Actor } from "../auth/permissions";
import { imageUrl, requiredText, text } from "../landing-schema";
import { slugify } from "@/lib/article-markup";
import { brandFor } from "./brand-landing";
import { audit } from "./audit";

export const ARTICLE_LIMITS = { title: 120, excerpt: 300, body: 30_000 } as const;

export const articleInputSchema = z.object({
  title: requiredText(ARTICLE_LIMITS.title),
  /** Optional: made from the title when empty. */
  slug: z.string().trim().max(80).regex(/^[a-z0-9-]*$/, "Chỉ dùng chữ thường không dấu, số và dấu gạch ngang").optional().nullable(),
  excerpt: text(ARTICLE_LIMITS.excerpt),
  coverUrl: imageUrl,
  body: z.string().max(ARTICLE_LIMITS.body, `Tối đa ${ARTICLE_LIMITS.body} ký tự`).default(""),
  status: z.enum(["DRAFT", "PUBLISHED"]).default("DRAFT"),
});
export type ArticleInput = z.infer<typeof articleInputSchema>;

export type ArticleSummary = Pick<BrandArticle, "id" | "slug" | "title" | "excerpt" | "coverUrl" | "status" | "publishedAt" | "updatedAt">;
const SUMMARY = { id: true, slug: true, title: true, excerpt: true, coverUrl: true, status: true, publishedAt: true, updatedAt: true } as const;

async function uniqueSlug(brandId: string, wanted: string, exceptId?: string) {
  const base = wanted || "bai-viet";
  for (let n = 1; n < 100; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    const taken = await prisma.brandArticle.findFirst({ where: { brandId, slug, ...(exceptId ? { id: { not: exceptId } } : {}) }, select: { id: true } });
    if (!taken) return slug;
  }
  throw conflict("Đường dẫn bài viết đã được dùng, hãy đổi đường dẫn khác");
}

async function articleFor(actor: Actor, brandId: string, id: string) {
  await brandFor(actor, brandId);
  const article = await prisma.brandArticle.findFirst({ where: { id, brandId, deletedAt: null } });
  if (!article) throw notFound("Bài viết không tồn tại");
  return article;
}

export async function listBrandArticles(actor: Actor, brandId: string): Promise<ArticleSummary[]> {
  await brandFor(actor, brandId);
  return prisma.brandArticle.findMany({ where: { brandId, deletedAt: null }, select: SUMMARY, orderBy: [{ updatedAt: "desc" }] });
}

export const getBrandArticle = articleFor;

export async function createBrandArticle(actor: Actor, brandId: string, input: ArticleInput) {
  await brandFor(actor, brandId);
  const slug = await uniqueSlug(brandId, input.slug || slugify(input.title));
  const article = await prisma.brandArticle.create({
    data: {
      brandId, slug, title: input.title, excerpt: input.excerpt, coverUrl: input.coverUrl, body: input.body, status: input.status,
      publishedAt: input.status === "PUBLISHED" ? new Date() : null, createdById: actor.userId,
    },
  });
  await audit(actor, { action: "brand.article_create", entityType: "Brand", entityId: brandId, metadata: { articleId: article.id, slug, status: article.status } });
  return article;
}

export async function updateBrandArticle(actor: Actor, brandId: string, id: string, input: ArticleInput) {
  const existing = await articleFor(actor, brandId, id);
  const slug = await uniqueSlug(brandId, input.slug || existing.slug || slugify(input.title), id);
  const article = await prisma.brandArticle.update({
    where: { id },
    data: {
      slug, title: input.title, excerpt: input.excerpt, coverUrl: input.coverUrl, body: input.body, status: input.status,
      // First publication sets the date shown on the page; unpublishing keeps it for a later re-publish.
      publishedAt: input.status === "PUBLISHED" ? existing.publishedAt ?? new Date() : existing.publishedAt,
    },
  });
  await audit(actor, { action: "brand.article_update", entityType: "Brand", entityId: brandId, metadata: { articleId: id, slug, status: article.status } });
  return article;
}

/** Soft delete: the article disappears from the site and the admin list. */
export async function deleteBrandArticle(actor: Actor, brandId: string, id: string) {
  await articleFor(actor, brandId, id);
  await prisma.brandArticle.update({ where: { id }, data: { deletedAt: new Date(), status: "DRAFT" } });
  await audit(actor, { action: "brand.article_delete", entityType: "Brand", entityId: brandId, metadata: { articleId: id } });
  return { ok: true };
}

export async function publicBrandArticles(brandId: string, take?: number): Promise<ArticleSummary[]> {
  return prisma.brandArticle.findMany({ where: { brandId, status: "PUBLISHED", deletedAt: null }, select: SUMMARY, orderBy: { publishedAt: "desc" }, take });
}

export async function publicBrandArticle(brandId: string, slug: string) {
  return prisma.brandArticle.findFirst({ where: { brandId, slug, status: "PUBLISHED", deletedAt: null } });
}
