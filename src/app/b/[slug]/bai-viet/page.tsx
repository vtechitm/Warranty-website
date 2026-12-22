import { articleListMetadata, renderArticleList } from "@/components/brand-article-routes";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  return articleListMetadata((await params).slug);
}
export default async function Page({ params }: Props) {
  return renderArticleList((await params).slug);
}
