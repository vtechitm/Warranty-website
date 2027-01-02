import { publicBrand } from "@/server/services/brand-public";
import { programRunsFor } from "@/server/services/reward-program";
import { publicBrandArticles } from "@/server/services/brand-articles";

export const dynamic = "force-dynamic";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Sitemap of a brand domain: home, article list, every published article. 404 on any other host. */
export async function GET(req: Request) {
  const page = await publicBrand({ host: req.headers.get("host") });
  if (!page) return new Response("Not found", { status: 404 });
  const { site } = page;
  const articles = await publicBrandArticles(page.brand.id);
  const newest = articles.reduce<Date | null>((d, a) => (!d || a.updatedAt > d ? a.updatedAt : d), null);
  const urls: { loc: string; lastmod?: Date | null; image?: string | null }[] = [
    { loc: `${site}/`, lastmod: page.brand.updatedAt },
    ...(articles.length ? [{ loc: `${site}/bai-viet`, lastmod: newest }] : []),
    ...((await programRunsFor(page.brand.id)) ? [{ loc: `${site}/nha-khoa` }] : []),
    ...articles.map((a) => ({ loc: `${site}/bai-viet/${a.slug}`, lastmod: a.updatedAt, image: a.coverUrl })),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls
  .map((u) => {
    const image = u.image ? `<image:image><image:loc>${esc(new URL(u.image, site).href)}</image:loc></image:image>` : "";
    return `<url><loc>${esc(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod.toISOString()}</lastmod>` : ""}${image}</url>`;
  })
  .join("\n")}
</urlset>
`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
