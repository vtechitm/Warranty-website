import { api, paginated } from "@/server/http/handler";
import { listLabOrders } from "@/server/services/clinic-orders";
import { labOrderFilterSchema } from "@/server/validation";

export const GET = api({ auth: "required", permission: "clinic-orders:handle" }, async ({ actor, query }) => {
  const f = query(labOrderFilterSchema);
  const r = await listLabOrders(actor, { ...f, open: f.open === "1" });
  return paginated(r.items, r.total, f.page, f.pageSize);
});
