import Link from "next/link";
import { Plus } from "lucide-react";
import { requireClinic } from "@/server/auth/clinic-session";
import { listClinicOrders } from "@/server/services/clinic-orders";
import { clinicPageSchema } from "@/server/validation";
import { parseParams } from "@/lib/params";
import { fmtDate, fmtDateVN } from "@/lib/format";
import { CLINIC_ORDER_STATUS, ORDER_TONE } from "@/lib/rewards";
import { Empty, Pager } from "@/components/ui/misc";
import { buttonVariants } from "@/components/ui/button";
import { ToneBadge } from "@/components/clinic-ui";

export const metadata = { title: "Đơn của tôi" };

export default async function OrdersPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { clinic } = await requireClinic();
  const q = parseParams(clinicPageSchema, await searchParams);
  const r = await listClinicOrders(clinic, q);
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3"><h1 className="text-2xl font-bold">Đơn của tôi</h1><Link href="/nha-khoa/cua-toi/dat-rang" className={buttonVariants({ size: "lg" })}><Plus /> Đặt răng</Link></div>
      <section className="card overflow-hidden">
        {r.items.length === 0 ? <Empty>Chưa có đơn nào.</Empty> : (
          <ul className="divide-y divide-line">
            {r.items.map((o) => (
              <li key={o.id}>
                <Link href={`/nha-khoa/cua-toi/don/${o.id}`} className="block px-4 py-3 hover:bg-surface">
                  <div className="flex items-center justify-between gap-3"><span className="mono font-semibold">{o.orderNumber}</span><ToneBadge tone={ORDER_TONE[o.status]}>{CLINIC_ORDER_STATUS[o.status]}</ToneBadge></div>
                  <div className="mt-1 text-sm">{o.product} · {o.teeth.length} răng ({o.teeth.join(", ")})</div>
                  <div className="text-sm text-muted">{o.laboratory} · gửi {fmtDateVN(o.createdAt)}{o.neededBy ? ` · cần ${fmtDate(o.neededBy)}` : ""}{o.caseRef ? ` · mã ca ${o.caseRef}` : ""}</div>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <Pager page={q.page} totalPages={Math.max(1, Math.ceil(r.total / q.pageSize))} total={r.total} makeHref={(p) => `/nha-khoa/cua-toi/don?page=${p}`} />
      </section>
    </div>
  );
}
