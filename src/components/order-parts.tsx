import { ToothChart } from "@/components/tooth-chart";
import { CLINIC_ORDER_STATUS } from "@/lib/rewards";
import { fmtDate, fmtDateTimeVN } from "@/lib/format";
import type { ClinicOrderStatus } from "@prisma/client";

/** What was ordered, shown the same way to the clinic and to the lab. */
export function OrderSpec({ o, accent }: { o: { product: { name: string }; restorationType: string; teeth: number[]; shade: string | null; caseRef: string | null; dentistName: string | null; neededBy: Date | null; note: string | null }; accent?: string }) {
  const rows = [
    ["Sản phẩm", o.product.name], ["Loại phục hình", o.restorationType], ["Số răng", `${o.teeth.length} (${o.teeth.join(", ")})`], ["Màu răng", o.shade], ["Ngày cần", o.neededBy && fmtDate(o.neededBy)],
    ["Mã ca nội bộ", o.caseRef], ["Bác sĩ", o.dentistName], ["Ghi chú", o.note],
  ].filter(([, v]) => v);
  return (
    <section className="card p-5">
      <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
        {rows.map(([k, v]) => <div key={k} className="min-w-0"><dt className="text-muted">{k}</dt><dd className="whitespace-pre-line break-words font-medium">{v}</dd></div>)}
      </dl>
      <div className="mt-5"><ToothChart selected={o.teeth} readOnly showPrimary={o.teeth.some((t) => t > 50)} accent={accent} /></div>
    </section>
  );
}

export function OrderTimeline({ events }: { events: { id: string; toStatus: ClinicOrderStatus; note: string | null; createdAt: Date }[] }) {
  return (
    <section className="card p-5">
      <h2 className="font-semibold">Lịch sử đơn</h2>
      <ol className="mt-3 space-y-3 text-sm">
        {events.map((e) => (
          <li key={e.id} className="border-l-2 border-line pl-3"><div className="font-medium">{CLINIC_ORDER_STATUS[e.toStatus]}</div>{e.note && <div>{e.note}</div>}<div className="text-xs text-muted">{fmtDateTimeVN(e.createdAt)}</div></li>
        ))}
      </ol>
    </section>
  );
}
