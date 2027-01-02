import Link from "next/link";
import { requireActor } from "@/server/auth/session";
import { listOrdersAdmin } from "@/server/services/reward-admin";
import { rewardAdminFilterSchema } from "@/server/validation";
import { parseParams } from "@/lib/params";
import { fmtDateTimeVN } from "@/lib/format";
import { CLINIC_ORDER_STATUS, ORDER_TONE } from "@/lib/rewards";
import { PageHeader } from "@/components/ui/misc";
import { ToneBadge } from "@/components/clinic-ui";
import { RewardList } from "@/components/reward-list";

export const metadata = { title: "Đơn đặt răng" };

export default async function OrdersPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const actor = await requireActor(["SUPER_ADMIN"]);
  const sp = await searchParams;
  const q = parseParams(rewardAdminFilterSchema, sp);
  const r = await listOrdersAdmin(actor, q);
  return (
    <div className="space-y-6">
      <PageHeader title="Đơn đặt răng" />
      <RewardList base="/admin/rewards/orders" sp={sp} {...q} total={r.total} statuses={CLINIC_ORDER_STATUS} search="Số đơn, nha khoa, labo" head={["Đơn", "Nha khoa", "Labo", "Sản phẩm", "Răng", "Thẻ", "Trạng thái"]}>
        {r.items.map((o) => (
          <tr key={o.id}>
            <td><span className="mono font-semibold">{o.orderNumber}</span><div className="text-xs text-muted">{fmtDateTimeVN(o.createdAt)}</div></td>
            <td><Link href={`/admin/rewards/accounts/${o.accountId}`} className="text-navy-800 underline">{o.clinicName}</Link></td>
            <td>{o.laboratory}</td><td>{o.product}</td><td className="tabular-nums">{o.units}</td>
            <td>{o.code && <Link href={`/admin/warranties/${o.code}`} className="mono underline">{o.code}</Link>}</td>
            <td><ToneBadge tone={ORDER_TONE[o.status]}>{CLINIC_ORDER_STATUS[o.status]}</ToneBadge></td>
          </tr>
        ))}
      </RewardList>
    </div>
  );
}
