import type { clinicLedger } from "@/server/services/clinic-accounts";
import { fmtDateTimeVN, fmtDateVN, fmtNumber } from "@/lib/format";
import { fmtDelta, REWARD_ENTRY_KIND } from "@/lib/rewards";

type Item = Awaited<ReturnType<typeof clinicLedger>>["items"][number];

export function LedgerList({ items }: { items: Item[] }) {
  return (
    <ul className="divide-y divide-line border-t border-line">
      {items.map((e) => (
        <li key={e.id} className="flex items-start justify-between gap-4 px-4 py-3">
          <div className="min-w-0">
            <div className="font-medium">{REWARD_ENTRY_KIND[e.kind]}{e.redemption ? `: ${e.redemption.giftName}` : ""}</div>
            <div className="text-sm text-muted">
              {e.card ? <><span className="mono">{e.card.code}</span> · {e.card.product}{e.kind === "EARN" && e.unitCount ? ` · ${e.unitCount} răng × ${fmtNumber(e.pointsPerTooth ?? 0)}` : ""}</> : e.redemption ? `Yêu cầu ${e.redemption.number}` : null}
            </div>
            {e.reason && e.kind !== "EARN" && !e.redemption && <div className="text-sm text-muted">{e.reason}</div>}
            <div className="text-xs text-muted">{fmtDateTimeVN(e.createdAt)}</div>
            {e.pendingUntil && <div className="text-xs font-medium text-amber-700">Đang chờ, dùng được từ {fmtDateVN(e.pendingUntil)}</div>}
            {e.held && <div className="text-xs font-medium text-amber-700">Tạm giữ vì bảo hành của thẻ đang tạm ngưng</div>}
          </div>
          <div className="shrink-0 text-right">
            <div className={`text-lg font-bold tabular-nums ${e.delta > 0 ? "text-emerald-700" : "text-red-700"}`}>{fmtDelta(e.delta)}</div>
            <div className="text-xs tabular-nums text-muted">Số dư {fmtNumber(e.balanceAfter)}</div>
          </div>
        </li>
      ))}
    </ul>
  );
}
