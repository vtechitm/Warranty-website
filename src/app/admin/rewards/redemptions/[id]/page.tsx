import Link from "next/link";
import { notFound } from "next/navigation";
import { requireActor } from "@/server/auth/session";
import { getRedemptionReview } from "@/server/services/reward-admin";
import { fmtDateTimeVN } from "@/lib/format";
import { fmtPoints, REDEMPTION_STATUS, REDEMPTION_TONE } from "@/lib/rewards";
import { PageHeader } from "@/components/ui/misc";
import { ToneBadge } from "@/components/clinic-ui";
import { FormDialog } from "@/components/form-dialog";
import { ActionButton } from "@/components/action-button";
import { ReviewCards } from "../../review-parts";

export const metadata = { title: "Duyệt đổi quà" };

export default async function RedemptionPage({ params }: { params: Promise<{ id: string }> }) {
  const actor = await requireActor(["SUPER_ADMIN"]);
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { redemption: r, review } = await getRedemptionReview(actor, id);
  const endpoint = `/rewards/redemptions/${r.id}`;
  const rows = [["Quà", `${r.giftName}, ${fmtPoints(r.pointsCost)}`], ["Người nhận", r.recipientName], ["Địa chỉ", r.address], ["Điện thoại", review.account.phone], ["Ghi chú", r.note], ["Ghi chú xử lý", r.statusNote]].filter(([, v]) => v);
  return (
    <div className="space-y-6">
      <PageHeader
        title={`Yêu cầu ${r.number}`} back={{ href: "/admin/rewards/redemptions", label: "Yêu cầu đổi quà" }}
        description={<><Link className="underline" href={`/admin/rewards/accounts/${review.account.id}`}>{review.account.clinicName}</Link> · {fmtDateTimeVN(r.createdAt)}</>}
        actions={<ToneBadge tone={REDEMPTION_TONE[r.status]}>{REDEMPTION_STATUS[r.status]}</ToneBadge>}
      />
      <section className="card p-5">
        <dl className="grid gap-4 text-sm sm:grid-cols-2">{rows.map(([k, v]) => <div key={k}><dt className="text-muted">{k}</dt><dd className="break-words font-medium">{v}</dd></div>)}</dl>
        <div className="mt-5 flex flex-wrap items-start gap-2">
          {r.status === "PENDING" && <FormDialog trigger="Duyệt và giao quà" title="Duyệt và giao quà" endpoint={endpoint} extraBody={{ status: "SHIPPING" }} submitLabel="Chuyển sang Đang giao" fields={[{ name: "note", label: "Đơn vị và mã vận chuyển", hint: "Nha khoa sẽ thấy" }]} />}
          {r.status === "SHIPPING" && <ActionButton endpoint={endpoint} body={{ status: "RECEIVED" }}>Đánh dấu Đã nhận</ActionButton>}
          {["PENDING", "SHIPPING"].includes(r.status) && <FormDialog trigger="Hủy yêu cầu" triggerVariant="outline" title="Hủy yêu cầu" description="Điểm và tồn kho được hoàn lại." endpoint={endpoint} extraBody={{ status: "CANCELLED" }} submitLabel="Hủy và hoàn điểm" fields={[{ name: "note", label: "Lý do (nha khoa sẽ thấy)", type: "textarea", required: true }]} />}
        </div>
        <ol className="mt-5 space-y-2 border-t border-line pt-4 text-sm">{r.events.map((e) => <li key={e.id}><span className="font-medium">{REDEMPTION_STATUS[e.toStatus]}</span> <span className="text-muted">{fmtDateTimeVN(e.createdAt)}{e.note ? ` · ${e.note}` : ""}</span></li>)}</ol>
      </section>
      <ReviewCards review={review} />
    </div>
  );
}
