import { api } from "@/server/http/handler";
import { articleInputSchema, createBrandArticle, listBrandArticles } from "@/server/services/brand-articles";

/** Brand page articles. Super admin, or brand admin for own brands. */
export const GET = api<{ id: string }>({ auth: "required" }, async ({ actor, params }) => listBrandArticles(actor, params.id));
export const POST = api<{ id: string }>({ auth: "required" }, async ({ actor, params, body }) => createBrandArticle(actor, params.id, await body(articleInputSchema)));
