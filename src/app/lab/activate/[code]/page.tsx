import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { requireActor } from "@/server/auth/session";
import { checkCodeForActivation } from "@/server/services/activation";
import { AppError, conflict } from "@/server/errors";
import { getLabOrder } from "@/server/services/clinic-orders";
import { RESTORATION_TYPES } from "@/server/validation";
import { Button } from "@/components/ui/button";
import { ActivationForm } from "./activation-form";

export const metadata = { title: "Kích hoạt bảo hành" };

export default async function ActivateCodePage({ params, searchParams }: { params: Promise<{ code: string }>; searchParams: Promise<{ order?: string }> }) {
  const actor = await requireActor(["LAB_ADMIN", "LAB_STAFF"]);
  const { code } = await params;
  const { order: orderId } = await searchParams;
  const back = `/lab/activate${orderId ? `?order=${encodeURIComponent(orderId)}` : ""}`;
  let checked;
  let order = null;
  try {
    checked = await checkCodeForActivation(actor, decodeURIComponent(code));
    if (orderId) {
      const o = await getLabOrder(actor, orderId);
      if (o.product.id !== checked.product.id) throw conflict(`Thẻ này là phôi ${checked.product.name}, còn đơn ${o.orderNumber} đặt ${o.product.name}. Hãy dùng thẻ đúng loại phôi.`);
      order = { id: o.id, orderNumber: o.orderNumber, restorationType: o.restorationType, teeth: o.teeth, shade: o.shade, caseRef: o.caseRef, dentistName: o.dentistName, clinicName: o.clinic.name, clinicPhone: o.clinic.phone };
    }
  } catch (e) {
    if (!(e instanceof AppError)) throw e;
    return (
      <div className="mx-auto max-w-lg">
        <div className="card p-6 text-center">
          <AlertTriangle className="mx-auto size-10 text-amber-500" />
          <h1 className="mt-3 text-lg font-bold">Không thể kích hoạt mã này</h1>
          <p className="mono mt-1 text-sm text-muted">{decodeURIComponent(code).toUpperCase()}</p>
          <p className="mt-4 text-sm">{e.message}</p>
          <div className="mt-6 flex flex-col gap-2">
            {e.reason === "ALREADY_ACTIVATED" && (
              <Link href={`/lab/warranties/${encodeURIComponent(decodeURIComponent(code).toUpperCase())}`}><Button variant="outline" className="w-full">Xem hồ sơ bảo hành</Button></Link>
            )}
            <Link href={back}><Button className="w-full">Quét / nhập mã khác</Button></Link>
          </div>
        </div>
      </div>
    );
  }
  return <ActivationForm checked={JSON.parse(JSON.stringify(checked))} restorationTypes={[...RESTORATION_TYPES]} order={order} />;
}
