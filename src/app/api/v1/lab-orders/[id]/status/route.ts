import { api } from "@/server/http/handler";
import { changeOrderByLab } from "@/server/services/clinic-orders";
import { labOrderActionSchema } from "@/server/validation";

export const POST = api<{ id: string }>({ auth: "required", permission: "clinic-orders:handle" }, async ({ actor, params, body }) => {
  const input = await body(labOrderActionSchema);
  return changeOrderByLab(actor, params.id, input.action, input.reason);
});
