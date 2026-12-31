import { Badge } from "@/components/ui/badge";
import type { Tone } from "@/lib/rewards";
import { fmtNumber } from "@/lib/format";

const TONES = { ok: "green", wait: "amber", bad: "red", off: "gray" } as const;
export const ToneBadge = ({ tone, children }: { tone: Tone; children: React.ReactNode }) => <Badge tone={TONES[tone]}>{children}</Badge>;

/** Spendable and pending points, always shown apart. */
export function WalletCard({ wallet, waitDays, children }: { wallet: { available: number; pending: number }; waitDays: number; children?: React.ReactNode }) {
  return (
    <section className="rounded-2xl bg-navy-900 p-5 text-white">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <div className="text-sm text-white/75">Điểm khả dụng</div>
          <div className="text-4xl font-bold tabular-nums" data-testid="available">{fmtNumber(wallet.available)}</div>
        </div>
        <div>
          <div className="text-sm text-white/75">Điểm chờ</div>
          <div className="text-2xl font-semibold tabular-nums" data-testid="pending">{fmtNumber(wallet.pending)}</div>
        </div>
      </div>
      <p className="mt-3 text-sm text-white/75">
        {wallet.available < 0
          ? "Điểm khả dụng đang âm vì có thẻ bị thu hồi hoặc điều chỉnh sau khi đã đổi quà. Bạn đổi quà được khi điểm đã bù đủ."
          : waitDays > 0 ? `Điểm mới tích dùng được sau ${waitDays} ngày.` : "Điểm mới tích dùng được ngay."}
      </p>
      {children}
    </section>
  );
}
