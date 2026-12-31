import { api, paginated } from "@/server/http/handler";
import { createOrder, listClinicOrders } from "@/server/services/clinic-orders";
import { clinicOrderSchema, clinicPageSchema } from "@/server/validation";

export const GET = api({ auth: "clinic" }, async ({ clinic, query }) => {
  const f = query(clinicPageSchema);
  const r = await listClinicOrders(clinic, f);
  return paginated(r.items, r.total, f.page, f.pageSize);
});
export const POST = api({ auth: "clinic" }, async ({ clinic, body }) => createOrder(clinic, await body(clinicOrderSchema)));
