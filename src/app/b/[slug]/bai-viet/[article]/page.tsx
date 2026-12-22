import { articleMetadata, renderArticle } from "@/components/brand-article-routes";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string; article: string }> };

export async function generateMetadata({ params }: Props) {
  const p = await params;
  return articleMetadata(p.article, p.slug);
}
export default async function Page({ params }: Props) {
  const p = await params;
  return renderArticle(p.article, p.slug);
}
