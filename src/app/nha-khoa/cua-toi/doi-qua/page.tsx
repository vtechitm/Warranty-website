import { requireClinic } from "@/server/auth/clinic-session";
import { clinicProfile } from "@/server/services/clinic-accounts";
import { listClinicRedemptions, listGifts } from "@/server/services/reward-redemptions";
import { clinicPageSchema } from "@/server/validation";
import { parseParams } from "@/lib/params";
import { fmtDateVN } from "@/lib/format";
import { fmtPoints, REDEMPTION_STATUS, REDEMPTION_TONE } from "@/lib/rewards";
import { Empty, Pager } from "@/components/ui/misc";
import { ToneBadge, WalletCard } from "@/components/clinic-ui";
import { ActionButton } from "@/components/action-button";
import { GiftList } from "./gift-list";

export const metadata = { title: "Đổi quà" };

export default async function GiftsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { clinic } = await requireClinic();
  const q = parseParams(clinicPageSchema, await searchParams);
  const [me, gifts, mine] = await Promise.all([clinicProfile(clinic), listGifts(), listClinicRedemptions(clinic, q)]);
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Đổi quà</h1>
      <WalletCard wallet={me.wallet} waitDays={me.waitDays} />
      <GiftList gifts={gifts} available={me.wallet.available} contactName={me.contactName} address={me.address} />
      <section className="card overflow-hidden" aria-labelledby="yeu-cau">
        <h2 id="yeu-cau" className="px-4 py-3 font-semibold">Yêu cầu đổi quà</h2>
        {mine.items.length === 0 ? <Empty>Chưa có yêu cầu nào.</Empty> : (
          <ul className="divide-y divide-line border-t border-line">
            {mine.items.map((r) => (
              <li key={r.id} className="space-y-2 px-4 py-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0"><div className="font-medium">{r.giftName}</div><div className="text-sm text-muted">{r.number} · {fmtPoints(r.pointsCost)} · {fmtDateVN(r.createdAt)}</div>{r.statusNote && <div className="text-sm text-muted">{r.statusNote}</div>}</div>
                  <ToneBadge tone={REDEMPTION_TONE[r.status]}>{REDEMPTION_STATUS[r.status]}</ToneBadge>
                </div>
                {r.status === "PENDING" && <ActionButton endpoint={`/clinic/redemptions/${r.id}/cancel`} confirm="Hủy yêu cầu này và nhận lại điểm?" variant="outline" className="sm:max-w-48">Hủy yêu cầu</ActionButton>}
                {r.status === "SHIPPING" && <ActionButton endpoint={`/clinic/redemptions/${r.id}/received`} className="sm:max-w-48">Đã nhận quà</ActionButton>}
              </li>
            ))}
          </ul>
        )}
        <Pager page={q.page} totalPages={Math.max(1, Math.ceil(mine.total / q.pageSize))} total={mine.total} makeHref={(p) => `/nha-khoa/cua-toi/doi-qua?page=${p}`} />
      </section>
    </div>
  );
}
