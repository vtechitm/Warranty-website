import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, PenLine, Plus } from "lucide-react";
import { requireActor } from "@/server/auth/session";
import { AppError } from "@/server/errors";
import { getBrandLanding } from "@/server/services/brand-landing";
import { listBrandArticles } from "@/server/services/brand-articles";
import { articleDate } from "@/components/brand-articles";
import { Empty, PageHeader } from "@/components/ui/misc";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Bài viết" };

export default async function BrandArticlesPage({ params }: { params: Promise<{ id: string }> }) {
  const actor = await requireActor(["SUPER_ADMIN", "BRAND_ADMIN"]);
  const { id } = await params;
  let brand, articles;
  try {
    brand = (await getBrandLanding(actor, id)).brand;
    articles = await listBrandArticles(actor, id);
  } catch (e) {
    if (e instanceof AppError) notFound();
    throw e;
  }
  const published = articles.filter((a) => a.status === "PUBLISHED").length;
  return (
    <div>
      <PageHeader
        back={{ href: "/admin/brands", label: "Thương hiệu" }}
        title={`Bài viết — ${brand.name}`}
        description={<>Tin tức, kiến thức răng sứ, ca lâm sàng. Bài đã đăng hiện ở mục Bài viết trên <a className="text-navy-700 underline" href={`/b/${brand.slug}`} target="_blank">trang thương hiệu</a> (3 bài mới nhất) và tại <a className="text-navy-700 underline" href={`/b/${brand.slug}/bai-viet`} target="_blank">/b/{brand.slug}/bai-viet</a>.</>}
        actions={<Link href={`/admin/brands/${id}/articles/new`}><Button><Plus /> Viết bài mới</Button></Link>}
      />
      {articles.length === 0 ? (
        <Empty>Chưa có bài viết. Bấm “Viết bài mới” để bắt đầu.</Empty>
      ) : (
        <section className="card overflow-hidden">
          <div className="border-b border-line px-5 py-3 text-sm text-muted">{articles.length} bài, {published} bài đang hiển thị</div>
          <ul className="divide-y divide-line">
            {articles.map((a) => (
              <li key={a.id} className="flex items-center gap-4 px-5 py-4">
                <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-surface">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {a.coverUrl && <img src={a.coverUrl} alt="" className="size-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <Link href={`/admin/brands/${id}/articles/${a.id}`} className="font-semibold text-navy-900 hover:underline">{a.title}</Link>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
                    {a.status === "PUBLISHED" ? <Badge tone="green">Đã đăng</Badge> : <Badge tone="amber">Bản nháp</Badge>}
                    {a.publishedAt && <span>Đăng ngày {articleDate(a.publishedAt)}</span>}
                    <span>Sửa lần cuối {articleDate(a.updatedAt)}</span>
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  {a.status === "PUBLISHED" && (
                    <a href={`/b/${brand.slug}/bai-viet/${a.slug}`} target="_blank" rel="noopener noreferrer"><Button variant="ghost" size="sm" aria-label="Xem trên trang"><ExternalLink /></Button></a>
                  )}
                  <Link href={`/admin/brands/${id}/articles/${a.id}`}><Button variant="outline" size="sm"><PenLine /> Sửa</Button></Link>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
