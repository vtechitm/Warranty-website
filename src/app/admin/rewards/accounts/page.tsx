import Link from "next/link";
import { requireActor } from "@/server/auth/session";
import { listAccounts } from "@/server/services/reward-admin";
import { rewardAdminFilterSchema } from "@/server/validation";
import { parseParams } from "@/lib/params";
import { fmtDateTimeVN, fmtNumber } from "@/lib/format";
import { PageHeader } from "@/components/ui/misc";
import { ToneBadge } from "@/components/clinic-ui";
import { RewardList } from "@/components/reward-list";

export const metadata = { title: "Tài khoản nha khoa" };

export default async function AccountsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const actor = await requireActor(["SUPER_ADMIN"]);
  const sp = await searchParams;
  const q = parseParams(rewardAdminFilterSchema, sp);
  const r = await listAccounts(actor, q);
  return (
    <div className="space-y-6">
      <PageHeader title="Tài khoản nha khoa" />
      <RewardList base="/admin/rewards/accounts" sp={sp} {...q} total={r.total} statuses={{ ACTIVE: "Hoạt động", SUSPENDED: "Đã khóa" }} search="Tên hoặc số điện thoại đầy đủ" head={["Nha khoa", "Điện thoại", "Số dư", "Thẻ", "Đơn", "Đăng nhập gần nhất", "Trạng thái"]}>
        {r.items.map((a) => (
          <tr key={a.id}>
            <td><Link href={`/admin/rewards/accounts/${a.id}`} className="font-medium text-navy-800 underline">{a.clinicName}</Link><div className="text-xs text-muted">{a.contactName}</div></td>
            <td className="whitespace-nowrap">{a.phone}</td><td className={`font-semibold tabular-nums ${a.balance < 0 ? "text-red-700" : ""}`}>{fmtNumber(a.balance)}</td><td className="tabular-nums">{a.cards}</td><td className="tabular-nums">{a.orders}</td>
            <td className="whitespace-nowrap">{a.lastLoginAt ? fmtDateTimeVN(a.lastLoginAt) : ""}</td>
            <td><ToneBadge tone={a.status === "ACTIVE" ? "ok" : "bad"}>{a.status === "ACTIVE" ? "Hoạt động" : "Đã khóa"}</ToneBadge></td>
          </tr>
        ))}
      </RewardList>
    </div>
  );
}
