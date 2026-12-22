import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { publicBrand } from "@/server/services/brand-public";
import { publicBrandArticle, publicBrandArticles } from "@/server/services/brand-articles";
import { ArticleListPage, ArticlePage } from "@/components/brand-articles";

/** Shared by /b/{slug}/bai-viet… and /bai-viet… on a verified brand domain. */
async function brandFor(slug?: string) {
  return publicBrand(slug ? { slug } : { host: (await headers()).get("host") });
}

export async function articleListMetadata(slug?: string): Promise<Metadata> {
  const page = await brandFor(slug);
  if (!page) return {};
  return { title: { absolute: `Bài viết, ${page.brand.name}` }, description: `Tin tức và kiến thức răng sứ từ ${page.brand.name}.` };
}

export async function renderArticleList(slug?: string) {
  const page = await brandFor(slug);
  if (!page) notFound();
  const articles = await publicBrandArticles(page.brand.id);
  return <ArticleListPage brand={page.brand} content={page.content} base={page.base} articles={articles} />;
}

export async function articleMetadata(articleSlug: string, slug?: string): Promise<Metadata> {
  const page = await brandFor(slug);
  const article = page && (await publicBrandArticle(page.brand.id, articleSlug));
  if (!page || !article) return {};
  return {
    title: { absolute: `${article.title}, ${page.brand.name}` },
    description: article.excerpt ?? undefined,
    robots: { index: true, follow: true },
    openGraph: { title: article.title, description: article.excerpt ?? undefined, type: "article", images: article.coverUrl ? [article.coverUrl] : undefined },
  };
}

export async function renderArticle(articleSlug: string, slug?: string) {
  const page = await brandFor(slug);
  const article = page && (await publicBrandArticle(page.brand.id, articleSlug));
  if (!page || !article) notFound();
  return <ArticlePage brand={page.brand} content={page.content} base={page.base} article={article} />;
}
