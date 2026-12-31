import { requireActor } from "@/server/auth/session";
import { getLabOrder } from "@/server/services/clinic-orders";
import { Alert } from "@/components/ui/field";
import { CodeEntry } from "./code-entry";

export const metadata = { title: "Kích hoạt bảo hành" };

export default async function ActivatePage({ searchParams }: { searchParams: Promise<{ mode?: string; error?: string; order?: string }> }) {
  const actor = await requireActor(["LAB_ADMIN", "LAB_STAFF"]);
  const { mode, order: orderId } = await searchParams;
  const order = orderId ? await getLabOrder(actor, orderId).catch(() => null) : null;
  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-2xl font-bold">Kích hoạt bảo hành</h1>
      <p className="mt-1 text-sm text-muted">Quét QR trên thẻ bảo hành hoặc nhập mã thủ công.</p>
      {order && (
        <div className="mt-4"><Alert tone="blue">Kích hoạt cho đơn <b>{order.orderNumber}</b> của {order.clinic.name}. Dùng thẻ của phôi <b>{order.product.name}</b>.</Alert></div>
      )}
      <div className="mt-6">
        <CodeEntry initialMode={mode === "manual" ? "manual" : "scan"} orderId={order?.id} />
      </div>
    </div>
  );
}
