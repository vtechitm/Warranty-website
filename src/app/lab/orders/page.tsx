import Link from "next/link";
import { notFound } from "next/navigation";
import { requireActor } from "@/server/auth/session";
import { getOrderSetting, labOrderBadge, listLabOrders } from "@/server/services/clinic-orders";
import { labOrderFilterSchema } from "@/server/validation";
import { parseParams } from "@/lib/params";
import { cn } from "@/lib/cn";
import { fmtDate, fmtDateTimeVN, fmtDateVN } from "@/lib/format";
import { CLINIC_ORDER_STATUS, ORDER_TONE } from "@/lib/rewards";
import { Empty, hrefWith, PageHeader, Pager } from "@/components/ui/misc";
import { Alert } from "@/components/ui/field";
import { ToneBadge } from "@/components/clinic-ui";
import { OrderSettingForm } from "./order-setting";

export const metadata = { title: "Đơn đặt răng" };

export default async function LabOrdersPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const actor = await requireActor(["LAB_ADMIN", "LAB_STAFF"]);
  if ((await labOrderBadge(actor.laboratoryId!)) === null) notFound();
  const sp = await searchParams;
  const q = parseParams(labOrderFilterSchema, sp);
  const all = sp.all === "1";
  const [setting, r] = await Promise.all([getOrderSetting(actor), listLabOrders(actor, { ...q, open: !all && !q.status })]);
  return (
    <div className="space-y-5">
      <PageHeader title="Đơn đặt răng" description="Đơn nha khoa gửi tới labo qua trang Ceramill." />
      <section className="card p-5">
        <h2 className="font-semibold">Nhận đơn từ nha khoa</h2>
        <p className="mt-1 text-sm text-muted">
          {setting.acceptsOrders ? `Đang bật${setting.consentAt ? ` từ ${fmtDateTimeVN(setting.consentAt)}` : ""}. Nha khoa thấy tên và địa chỉ của labo, và thấy số điện thoại labo trong đơn đã gửi.` : "Đang tắt. Labo không xuất hiện trong danh sách để nha khoa đặt răng."}
        </p>
        {actor.role === "LAB_ADMIN" ? <OrderSettingForm initial={setting} /> : !setting.acceptsOrders && <div className="mt-3"><Alert tone="blue">Quản trị viên của labo có thể bật mục này.</Alert></div>}
      </section>

      <div className="flex gap-2 text-sm">
        {([["Đang xử lý", "/lab/orders", !all], ["Tất cả", "/lab/orders?all=1", all]] as const).map(([label, href, on]) => <Link key={href} href={href} aria-current={on ? "page" : undefined} className={cn("rounded-full px-4 py-2 font-medium ring-1", on ? "bg-navy-900 text-white ring-navy-900" : "bg-white ring-line")}>{label}</Link>)}
      </div>

      <section className="card overflow-hidden">
        {r.items.length === 0 ? <Empty>Chưa có đơn nào.</Empty> : (
          <ul className="divide-y divide-line">
            {r.items.map((o) => (
              <li key={o.id}>
                <Link href={`/lab/orders/${o.id}`} className="block px-4 py-3 hover:bg-surface">
                  <div className="flex items-center justify-between gap-3"><span className="font-semibold">{o.clinicName}</span><ToneBadge tone={ORDER_TONE[o.status]}>{CLINIC_ORDER_STATUS[o.status]}</ToneBadge></div>
                  <div className="mt-1 text-sm">{o.product} · {o.teeth.length} răng ({o.teeth.join(", ")}){o.shade ? ` · màu ${o.shade}` : ""}</div>
                  <div className="text-sm text-muted"><span className="mono">{o.orderNumber}</span> · gửi {fmtDateVN(o.createdAt)}{o.neededBy ? ` · cần ${fmtDate(o.neededBy)}` : ""}{o.code ? <> · thẻ <span className="mono">{o.code}</span></> : ""}</div>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <Pager page={q.page} totalPages={Math.max(1, Math.ceil(r.total / q.pageSize))} total={r.total} makeHref={(p) => hrefWith("/lab/orders", sp, { page: p })} />
      </section>
    </div>
  );
}
