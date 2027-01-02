import { api } from "@/server/http/handler";
import { getClinicOrder } from "@/server/services/clinic-orders";

export const GET = api<{ id: string }>({ auth: "clinic" }, ({ clinic, params }) => getClinicOrder(clinic, params.id));
