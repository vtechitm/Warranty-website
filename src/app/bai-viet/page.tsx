import { articleListMetadata, renderArticleList } from "@/components/brand-article-routes";

/** Articles on a verified brand domain (404 on the platform domain). */
export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return articleListMetadata();
}
export default async function Page() {
  return renderArticleList();
}
