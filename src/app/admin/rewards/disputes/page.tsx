import Link from "next/link";
import { requireActor } from "@/server/auth/session";
import { listDisputes } from "@/server/services/reward-admin";
import { rewardAdminFilterSchema } from "@/server/validation";
import { parseParams } from "@/lib/params";
import { fmtDateTimeVN } from "@/lib/format";
import { DISPUTE_STATUS } from "@/lib/rewards";
import { PageHeader } from "@/components/ui/misc";
import { ToneBadge } from "@/components/clinic-ui";
import { FormDialog } from "@/components/form-dialog";
import { RewardList } from "@/components/reward-list";

export const metadata = { title: "Khiếu nại" };
const TONE = { OPEN: "wait", UPHELD: "ok", DISMISSED: "off" } as const;

export default async function DisputesPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const actor = await requireActor(["SUPER_ADMIN"]);
  const sp = await searchParams;
  const q = parseParams(rewardAdminFilterSchema, sp);
  const r = await listDisputes(actor, q);
  const note = [{ name: "note", label: "Ghi chú xử lý", type: "textarea" as const, required: true }];
  return (
    <div className="space-y-6">
      <PageHeader title="Khiếu nại" description="Chấp nhận: đảo điểm của lượt tích hiện tại (nếu có) và cộng cho nha khoa khiếu nại, trong cùng một lần." />
      <RewardList base="/admin/rewards/disputes" sp={sp} {...q} total={r.total} statuses={DISPUTE_STATUS} head={["Thẻ", "Nha khoa khiếu nại", "Nội dung", "Đang giữ điểm", "Trạng thái", "Xử lý"]}>
        {r.items.map((d) => (
          <tr key={d.id} className="align-top">
            <td><span className="mono font-semibold">{d.code}</span><div className="text-xs text-muted">{d.laboratory} · {d.unitCount} răng<br />Labo ghi: {d.clinicName}</div></td>
            <td><Link href={`/admin/rewards/accounts/${d.account.id}`} className="text-navy-800 underline">{d.account.clinicName}</Link><div className="text-xs text-muted">{fmtDateTimeVN(d.createdAt)}</div></td>
            <td className="min-w-56 max-w-md whitespace-pre-line">{d.message}</td>
            <td>{d.holder ? <><Link href={`/admin/rewards/accounts/${d.holder.id}`} className="text-navy-800 underline">{d.holder.clinicName}</Link><div className="text-xs text-muted">{fmtDateTimeVN(d.holder.claimedAt)}</div></> : <span className="text-muted">Chưa ai</span>}{d.order && <div className="text-xs text-muted">Đơn {d.order.orderNumber} của {d.order.clinicName}</div>}</td>
            <td><ToneBadge tone={TONE[d.status]}>{DISPUTE_STATUS[d.status]}</ToneBadge>{d.resolutionNote && <div className="max-w-52 text-xs text-muted">{d.resolutionNote}</div>}</td>
            <td>
              {d.status === "OPEN" && (
                <div className="flex gap-2">
                  <FormDialog trigger="Chấp nhận" triggerSize="sm" title="Chấp nhận khiếu nại" description={d.holder ? `Điểm của ${d.holder.clinicName} bị đảo và cộng cho ${d.account.clinicName}.` : `Điểm được cộng cho ${d.account.clinicName}.`} endpoint={`/rewards/disputes/${d.id}`} extraBody={{ decision: "UPHELD" }} submitLabel="Chấp nhận" fields={note} />
                  <FormDialog trigger="Bác" triggerVariant="outline" triggerSize="sm" title="Không chấp nhận khiếu nại" endpoint={`/rewards/disputes/${d.id}`} extraBody={{ decision: "DISMISSED" }} submitLabel="Không chấp nhận" fields={note} />
                </div>
              )}
            </td>
          </tr>
        ))}
      </RewardList>
    </div>
  );
}
