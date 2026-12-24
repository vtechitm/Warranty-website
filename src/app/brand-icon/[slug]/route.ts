import { publicBrand } from "@/server/services/brand-public";

export const dynamic = "force-dynamic";

/** Browser-tab icon of a brand page: its initial on its primary colour. */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const page = await publicBrand({ slug: (await params).slug });
  if (!page) return new Response("Not found", { status: 404 });
  const color = /^#[0-9a-f]{3,8}$/i.test(page.brand.primaryColor) ? page.brand.primaryColor : "#0b1f3a";
  const initial = /\p{L}/u.exec(page.brand.name)?.[0].toUpperCase() ?? "V";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" rx="20" fill="${color}"/><text x="48" y="50" fill="#fff" font-family="Georgia, 'Times New Roman', serif" font-size="62" text-anchor="middle" dominant-baseline="central">${initial}</text></svg>`;
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=86400", "X-Content-Type-Options": "nosniff" } });
}
