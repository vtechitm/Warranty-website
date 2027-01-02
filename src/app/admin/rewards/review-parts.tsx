import { TriangleAlert } from "lucide-react";
import type { AccountReview } from "@/server/services/reward-admin";
import { fmtDateTimeVN, fmtNumber } from "@/lib/format";
import { Empty, Kpi } from "@/components/ui/misc";
import { ToneBadge } from "@/components/clinic-ui";
import { FormDialog } from "@/components/form-dialog";

const SOURCE = { SCAN: "Quét thẻ", ORDER: "Đơn đặt răng", DISPUTE: "Khiếu nại" } as const;

/** Wallet, warnings and every card behind an account's points. Nothing about patients. */
export function ReviewCards({ review: r }: { review: AccountReview }) {
  return (
    <>
      {r.flags.length > 0 && (
        <section className="rounded-2xl bg-amber-50 p-5 text-sm text-amber-950 ring-1 ring-amber-200">
          <h2 className="flex items-center gap-2 font-semibold"><TriangleAlert className="size-4" /> Cần xem kỹ</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">{r.flags.map((f) => <li key={f.code}>{f.message}</li>)}</ul>
        </section>
      )}
      <div className="grid gap-4 sm:grid-cols-3">
        <Kpi label="Số dư" value={fmtNumber(r.wallet.balance)} /><Kpi label="Khả dụng" value={fmtNumber(r.wallet.available)} /><Kpi label="Đang chờ" value={fmtNumber(r.wallet.pending)} />
      </div>
      <section className="card overflow-hidden">
        <h2 className="px-5 py-4 font-semibold">Thẻ đã tích ({r.cards.length})</h2>
        {r.cards.length === 0 ? <Empty>Chưa tích thẻ nào.</Empty> : (
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead><tr><th>Thẻ</th><th>Labo</th><th>Phòng khám (labo nhập)</th><th className="text-right">Răng</th><th className="text-right">Điểm</th><th>Kích hoạt</th><th>Tích điểm</th><th>Trạng thái</th></tr></thead>
              <tbody>
                {r.cards.map((c) => (
                  <tr key={c.id}>
                    <td><span className="mono font-semibold">{c.code}</span><div className="text-xs text-muted">{c.product}</div></td>
                    <td className="min-w-32">{c.laboratory}</td><td className="min-w-32">{c.clinicName}</td><td className="text-right tabular-nums">{c.unitCount}</td><td className="text-right font-semibold tabular-nums">{fmtNumber(c.points)}</td>
                    <td>{fmtDateTimeVN(c.activatedAt)}</td>
                    <td>{fmtDateTimeVN(c.claimedAt)}<div className="text-xs text-muted">{SOURCE[c.source]}</div></td>
                    <td>{c.status === "REJECTED" ? <><ToneBadge tone="bad">Đã từ chối</ToneBadge><div className="max-w-52 text-xs text-muted">{c.rejectReason}</div></> : c.revoked ? <ToneBadge tone="bad">Thẻ thu hồi</ToneBadge> : c.suspended ? <ToneBadge tone="wait">Tạm ngưng</ToneBadge> : <ToneBadge tone="ok">Hiệu lực</ToneBadge>}
                      <div className="mt-2">
                      {c.status === "ACTIVE" ? (
                        <FormDialog trigger="Từ chối" triggerVariant="outline" triggerSize="sm" title={`Từ chối lượt tích thẻ ${c.code}`} description="Điểm bị đảo bằng một bút toán. Nha khoa khác tích lại được thẻ này; nha khoa này thì không." endpoint={`/rewards/claims/${c.id}/reject`} submitLabel="Từ chối lượt tích" fields={[{ name: "reason", label: "Lý do", type: "textarea", required: true }]} />
                      ) : (
                        <FormDialog trigger="Khôi phục" triggerVariant="outline" triggerSize="sm" title={`Khôi phục lượt tích thẻ ${c.code}`} endpoint={`/rewards/claims/${c.id}/restore`} submitLabel="Khôi phục" fields={[{ name: "reason", label: "Lý do", type: "textarea", required: true }]} />
                      )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
