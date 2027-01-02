import { notFound } from "next/navigation";
import { requireClinic } from "@/server/auth/clinic-session";
import { getClinicOrder } from "@/server/services/clinic-orders";
import { AppError } from "@/server/errors";
import { fmtDateTimeVN, fmtDateVN, fmtNumber } from "@/lib/format";
import { CLINIC_ORDER_STATUS, ORDER_TONE } from "@/lib/rewards";
import { PageHeader } from "@/components/ui/misc";
import { Alert } from "@/components/ui/field";
import { ToneBadge } from "@/components/clinic-ui";
import { ActionButton } from "@/components/action-button";
import { FormDialog } from "@/components/form-dialog";
import { OrderSpec, OrderTimeline } from "@/components/order-parts";

export const metadata = { title: "Đơn đặt răng" };

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { clinic, program } = await requireClinic();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const o = await getClinicOrder(clinic, id).catch((e) => {
    if (e instanceof AppError && e.code === "NOT_FOUND") notFound();
    throw e;
  });
  const paid = o.claim?.status === "ACTIVE";
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <PageHeader title={`Đơn ${o.orderNumber}`} back={{ href: "/nha-khoa/cua-toi/don", label: "Đơn của tôi" }} description={<>{o.laboratory.name}{o.laboratory.phone ? <> · <a className="underline" href={`tel:${o.laboratory.phone.replace(/\s/g, "")}`}>{o.laboratory.phone}</a></> : null} · gửi {fmtDateTimeVN(o.createdAt)}</>} actions={<ToneBadge tone={ORDER_TONE[o.status]}>{CLINIC_ORDER_STATUS[o.status]}</ToneBadge>} />
      {o.closeReason && <Alert tone="amber">Lý do: {o.closeReason}</Alert>}
      {paid && <Alert tone="green">Đã cộng {fmtNumber(o.claim!.points)} điểm{o.claim!.availableAt > new Date() ? `, dùng được từ ${fmtDateVN(o.claim!.availableAt)}` : ""}. Thẻ <span className="mono">{o.card?.code}</span></Alert>}
      {o.status === "DELIVERED" && o.receivedAt && !o.card && <Alert tone="blue">Bạn đã xác nhận nhận răng. Đơn sẽ hoàn thành và cộng điểm khi labo kích hoạt thẻ bảo hành.</Alert>}
      {o.status === "DELIVERED" && !(o.receivedAt && !o.card) && <ActionButton endpoint={`/clinic/orders/${o.id}/received`} size="xl">Tôi đã nhận răng</ActionButton>}
      {o.status === "COMPLETED" && o.card && !o.claim && <ActionButton endpoint={`/clinic/orders/${o.id}/received`} size="lg">Nhận điểm của đơn này</ActionButton>}
      <OrderSpec o={o} accent={program.brand.primaryColor} />
      <OrderTimeline events={o.events} />
      {["SENT", "ACCEPTED"].includes(o.status) && !o.card && (
        <FormDialog trigger="Hủy đơn" triggerVariant="outline" title="Hủy đơn" endpoint={`/clinic/orders/${o.id}/cancel`} submitLabel="Hủy đơn này" fields={[{ name: "reason", label: "Lý do", type: "textarea", required: true }]} />
      )}
    </div>
  );
}
