import Link from "next/link";
import { notFound } from "next/navigation";
import { QrCode } from "lucide-react";
import { requireActor } from "@/server/auth/session";
import { getLabOrder } from "@/server/services/clinic-orders";
import { AppError } from "@/server/errors";
import { fmtDateTimeVN } from "@/lib/format";
import { CLINIC_ORDER_STATUS, ORDER_TONE } from "@/lib/rewards";
import { PageHeader } from "@/components/ui/misc";
import { Alert } from "@/components/ui/field";
import { buttonVariants } from "@/components/ui/button";
import { ToneBadge } from "@/components/clinic-ui";
import { ActionButton } from "@/components/action-button";
import { FormDialog } from "@/components/form-dialog";
import { OrderSpec, OrderTimeline } from "@/components/order-parts";

export const metadata = { title: "Đơn đặt răng" };

export default async function LabOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const actor = await requireActor(["LAB_ADMIN", "LAB_STAFF"]);
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const o = await getLabOrder(actor, id).catch((e) => {
    if (e instanceof AppError && e.code === "NOT_FOUND") notFound();
    throw e;
  });
  const endpoint = `/lab-orders/${o.id}/status`;
  const working = ["ACCEPTED", "IN_PROGRESS", "DELIVERED"].includes(o.status);
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <PageHeader title={`Đơn ${o.orderNumber}`} back={{ href: "/lab/orders", label: "Đơn đặt răng" }} description={`Gửi ${fmtDateTimeVN(o.createdAt)}`} actions={<ToneBadge tone={ORDER_TONE[o.status]}>{CLINIC_ORDER_STATUS[o.status]}</ToneBadge>} />
      {o.closeReason && <Alert tone="amber">Lý do: {o.closeReason}</Alert>}
      {o.status === "DELIVERED" && (o.receivedAt
        ? <Alert tone="amber">Nha khoa đã xác nhận nhận răng. Kích hoạt thẻ để hoàn thành đơn.</Alert>
        : <Alert tone="blue">Đang chờ nha khoa xác nhận đã nhận răng.</Alert>)}

      <section className="card p-5 text-sm">
        <h2 className="text-base font-semibold">{o.clinic.name}</h2>
        <div className="mt-1">{o.clinic.contactName}{o.clinic.phone && <> · <a className="underline" href={`tel:${o.clinic.phone}`}>{o.clinic.phone}</a></>}</div>
        <div className="text-muted">{o.clinic.address}</div>
      </section>
      <OrderSpec o={o} />

      {working && (
        <section className="card space-y-3 p-5">
          <h2 className="font-semibold">Thẻ bảo hành</h2>
          {o.code ? (
            <p className="text-sm">Đã kích hoạt thẻ <Link className="mono font-semibold underline" href={`/lab/warranties/${o.code}`}>{o.code}</Link> cho đơn này.</p>
          ) : (
            <>
              <p className="text-sm text-muted">Dùng thẻ của phôi {o.product.name}. Phòng khám, bác sĩ và răng được điền sẵn.</p>
              <div className="flex flex-wrap gap-2">
                <Link href={`/lab/activate?order=${o.id}`} className={buttonVariants({ size: "lg" })}><QrCode /> Kích hoạt thẻ cho đơn</Link>
                <FormDialog trigger="Thẻ đã kích hoạt rồi" triggerVariant="outline" triggerSize="lg" title="Gắn thẻ đã kích hoạt" description="Dùng khi labo đã kích hoạt thẻ của ca này mà chưa mở đơn." endpoint={`/lab-orders/${o.id}/card`} submitLabel="Gắn vào đơn" fields={[{ name: "code", label: "Mã thẻ", required: true, placeholder: "CE48291037" }]} />
              </div>
            </>
          )}
        </section>
      )}

      <div className="flex flex-wrap items-start gap-2">
        {o.status === "SENT" && <ActionButton endpoint={endpoint} body={{ action: "accept" }} size="lg">Nhận đơn</ActionButton>}
        {o.status === "ACCEPTED" && <ActionButton endpoint={endpoint} body={{ action: "start" }} size="lg">Bắt đầu làm</ActionButton>}
        {["ACCEPTED", "IN_PROGRESS"].includes(o.status) && <ActionButton endpoint={endpoint} body={{ action: "deliver" }} size="lg" variant={o.status === "ACCEPTED" ? "outline" : "primary"}>Đã giao răng</ActionButton>}
        {o.status === "SENT" && <FormDialog trigger="Từ chối" triggerVariant="outline" triggerSize="lg" title="Từ chối đơn" endpoint={endpoint} extraBody={{ action: "reject" }} submitLabel="Từ chối đơn" fields={[{ name: "reason", label: "Lý do (nha khoa sẽ thấy)", type: "textarea", required: true }]} />}
        {working && !o.code && <FormDialog trigger="Hủy đơn" triggerVariant="outline" triggerSize="lg" title="Hủy đơn" endpoint={endpoint} extraBody={{ action: "cancel" }} submitLabel="Hủy đơn này" fields={[{ name: "reason", label: "Lý do (nha khoa sẽ thấy)", type: "textarea", required: true }]} />}
      </div>
      <OrderTimeline events={o.events} />
    </div>
  );
}
