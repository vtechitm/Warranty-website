import { api } from "@/server/http/handler";
import { articleInputSchema, deleteBrandArticle, getBrandArticle, updateBrandArticle } from "@/server/services/brand-articles";

type P = { id: string; articleId: string };
export const GET = api<P>({ auth: "required" }, async ({ actor, params }) => getBrandArticle(actor, params.id, params.articleId));
export const PUT = api<P>({ auth: "required" }, async ({ actor, params, body }) => updateBrandArticle(actor, params.id, params.articleId, await body(articleInputSchema)));
export const DELETE = api<P>({ auth: "required" }, async ({ actor, params }) => deleteBrandArticle(actor, params.id, params.articleId));
