import { articleMetadata, renderArticle } from "@/components/brand-article-routes";

/** One article on a verified brand domain (404 on the platform domain). */
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ article: string }> };

export async function generateMetadata({ params }: Props) {
  return articleMetadata((await params).article);
}
export default async function Page({ params }: Props) {
  return renderArticle((await params).article);
}
