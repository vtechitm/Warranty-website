import { requireClinic } from "@/server/auth/clinic-session";
import { orderOptions } from "@/server/services/clinic-orders";
import { RESTORATION_TYPES } from "@/server/validation";
import { Empty } from "@/components/ui/misc";
import { OrderForm } from "./order-form";

export const metadata = { title: "Đặt răng" };

export default async function OrderPage() {
  const { program } = await requireClinic();
  const { labs, products } = await orderOptions();
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold">Đặt răng</h1>
      <p className="mb-5 mt-1 text-sm text-muted">Gửi đơn tới labo. Điểm được cộng khi labo đã kích hoạt thẻ và nha khoa xác nhận đã nhận răng.</p>
      {labs.length && products.length ? (
        <OrderForm labs={labs} products={products} types={[...RESTORATION_TYPES]} accent={program.brand.primaryColor} />
      ) : (
        <div className="card"><Empty>Hiện chưa có labo nào nhận đơn qua trang này. Bạn vẫn tích điểm được bằng cách quét thẻ bảo hành.</Empty></div>
      )}
    </div>
  );
}
