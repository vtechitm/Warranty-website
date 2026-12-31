import { publicBrand } from "@/server/services/brand-public";

export const dynamic = "force-dynamic";

/**
 * Crawl rules. Signed-in areas and the API stay out, uploaded brand pictures stay in (image search). The platform
 * domain itself is kept out of the index by its `noindex` tag, which crawlers can only see if they may fetch the page.
 */
export async function GET(req: Request) {
  const page = await publicBrand({ host: req.headers.get("host") });
  const lines = [
    "User-agent: *",
    "Allow: /",
    "Allow: /api/v1/brand-assets/",
    ...["/api/", "/admin", "/lab", "/login", "/invite", "/embed", "/nha-khoa/cua-toi", "/nha-khoa/dang-nhap"].map((p) => `Disallow: ${p}`),
    ...(page ? ["", `Sitemap: ${page.site}/sitemap.xml`] : []),
  ];
  return new Response(`${lines.join("\n")}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
