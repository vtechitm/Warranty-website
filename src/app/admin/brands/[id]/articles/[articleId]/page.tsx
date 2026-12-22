import { notFound } from "next/navigation";
import { requireActor } from "@/server/auth/session";
import { AppError } from "@/server/errors";
import { getBrandLanding } from "@/server/services/brand-landing";
import { getBrandArticle } from "@/server/services/brand-articles";
import { PageHeader } from "@/components/ui/misc";
import { ArticleEditor } from "./article-editor";

export const metadata = { title: "Soạn bài viết" };

export default async function ArticleEditPage({ params, searchParams }: { params: Promise<{ id: string; articleId: string }>; searchParams: Promise<{ moi?: string }> }) {
  const actor = await requireActor(["SUPER_ADMIN", "BRAND_ADMIN"]);
  const { id, articleId } = await params;
  let data, article = null;
  try {
    data = await getBrandLanding(actor, id);
    if (articleId !== "new") article = await getBrandArticle(actor, id, articleId);
  } catch (e) {
    if (e instanceof AppError) notFound();
    throw e;
  }
  const { brand, content } = data;
  return (
    <div>
      <PageHeader back={{ href: `/admin/brands/${id}/articles`, label: "Bài viết" }} title={article ? "Sửa bài viết" : "Viết bài mới"} description={brand.name} />
      <ArticleEditor
        brandId={id}
        brandSlug={brand.slug}
        palette={content.palette}
        colors={{ primaryColor: brand.primaryColor, secondaryColor: brand.secondaryColor, accentColor: brand.accentColor }}
        initial={article ? JSON.parse(JSON.stringify(article)) : null}
        justCreated={Boolean(article && (await searchParams).moi)}
      />
    </div>
  );
}
