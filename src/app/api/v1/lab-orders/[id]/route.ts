import { api } from "@/server/http/handler";
import { getLabOrder } from "@/server/services/clinic-orders";

export const GET = api<{ id: string }>({ auth: "required", permission: "clinic-orders:handle" }, ({ actor, params }) => getLabOrder(actor, params.id));
