import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { publicBrand, redirectToPrimaryDomain } from "@/server/services/brand-public";
import { publicBrandArticle, publicBrandArticles } from "@/server/services/brand-articles";
import { programRunsFor } from "@/server/services/reward-program";
import { brandPageMetadata } from "@/lib/brand-metadata";
import { ArticleListPage, ArticlePage } from "@/components/brand-articles";
import { ArticleJsonLd, ArticleListJsonLd } from "@/components/brand-json-ld";

/** Shared by /b/{slug}/bai-viet… and /bai-viet… on a verified brand domain. */
async function brandFor(slug?: string) {
  return publicBrand(slug ? { slug } : { host: (await headers()).get("host") });
}

export async function articleListMetadata(slug?: string): Promise<Metadata> {
  const page = await brandFor(slug);
  if (!page) return {};
  return brandPageMetadata({
    brand: page.brand, site: page.site, path: "/bai-viet",
    title: `Kiến thức răng sứ ${page.brand.name}: các dòng, chi phí, chăm sóc`,
    description: `Bài viết về răng sứ ${page.brand.name}: các dòng phôi, cách chọn cho từng vị trí răng, chi phí, chăm sóc và cách kiểm tra chính hãng.`,
    image: page.content.seo.ogImageUrl,
    icon: page.content.seo.iconUrl,
  });
}

export async function renderArticleList(slug?: string) {
  if (!slug) await redirectToPrimaryDomain((await headers()).get("host"), "/bai-viet");
  const page = await brandFor(slug);
  if (!page) notFound();
  const articles = await publicBrandArticles(page.brand.id);
  return (
    <>
      <ArticleListJsonLd brand={page.brand} site={page.site} articles={articles} />
      <ArticleListPage brand={page.brand} content={page.content} base={page.base} articles={articles} clinics={await programRunsFor(page.brand.id)} />
    </>
  );
}

export async function articleMetadata(articleSlug: string, slug?: string): Promise<Metadata> {
  const page = await brandFor(slug);
  const article = page && (await publicBrandArticle(page.brand.id, articleSlug));
  if (!page || !article) return {};
  return brandPageMetadata({
    brand: page.brand, site: page.site, path: `/bai-viet/${article.slug}`,
    // Search results cut titles near 60 characters: the brand is added only when the title does not name it.
    title: article.title.toLowerCase().includes(page.brand.name.toLowerCase()) ? article.title : `${article.title} | ${page.brand.name}`,
    description: article.excerpt,
    image: article.coverUrl ?? page.content.seo.ogImageUrl,
    icon: page.content.seo.iconUrl,
    article: { publishedTime: article.publishedAt?.toISOString(), modifiedTime: article.updatedAt.toISOString() },
  });
}

export async function renderArticle(articleSlug: string, slug?: string) {
  if (!slug) await redirectToPrimaryDomain((await headers()).get("host"), `/bai-viet/${encodeURIComponent(articleSlug)}`);
  const page = await brandFor(slug);
  const article = page && (await publicBrandArticle(page.brand.id, articleSlug));
  if (!page || !article) notFound();
  const others = (await publicBrandArticles(page.brand.id, 4)).filter((a) => a.id !== article.id).slice(0, 3);
  return (
    <>
      <ArticleJsonLd brand={page.brand} site={page.site} article={article} />
      <ArticlePage brand={page.brand} content={page.content} base={page.base} article={article} others={others} clinics={await programRunsFor(page.brand.id)} />
    </>
  );
}
