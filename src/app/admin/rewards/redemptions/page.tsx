import Link from "next/link";
import { requireActor } from "@/server/auth/session";
import { listRedemptions } from "@/server/services/reward-admin";
import { rewardAdminFilterSchema } from "@/server/validation";
import { parseParams } from "@/lib/params";
import { fmtDateTimeVN } from "@/lib/format";
import { fmtPoints, REDEMPTION_STATUS, REDEMPTION_TONE } from "@/lib/rewards";
import { PageHeader } from "@/components/ui/misc";
import { ToneBadge } from "@/components/clinic-ui";
import { RewardList } from "@/components/reward-list";

export const metadata = { title: "Yêu cầu đổi quà" };

export default async function RedemptionsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const actor = await requireActor(["SUPER_ADMIN"]);
  const sp = await searchParams;
  const q = parseParams(rewardAdminFilterSchema, sp);
  const r = await listRedemptions(actor, q);
  return (
    <div className="space-y-6">
      <PageHeader title="Yêu cầu đổi quà" />
      <RewardList base="/admin/rewards/redemptions" sp={sp} {...q} total={r.total} statuses={REDEMPTION_STATUS} search="Số yêu cầu, nha khoa, số điện thoại" head={["Yêu cầu", "Nha khoa", "Quà", "Thời gian", "Trạng thái"]}>
        {r.items.map((x) => (
          <tr key={x.id}>
            <td><Link href={`/admin/rewards/redemptions/${x.id}`} className="mono font-semibold text-navy-800 underline">{x.number}</Link></td>
            <td><Link href={`/admin/rewards/accounts/${x.account.id}`} className="hover:underline">{x.account.clinicName}</Link></td>
            <td>{x.giftName}<div className="text-xs text-muted">{fmtPoints(x.pointsCost)}</div></td>
            <td className="whitespace-nowrap">{fmtDateTimeVN(x.createdAt)}</td>
            <td><ToneBadge tone={REDEMPTION_TONE[x.status]}>{REDEMPTION_STATUS[x.status]}</ToneBadge></td>
          </tr>
        ))}
      </RewardList>
    </div>
  );
}
