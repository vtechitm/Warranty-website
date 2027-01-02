import { api } from "@/server/http/handler";
import { confirmReceived } from "@/server/services/clinic-orders";

export const POST = api<{ id: string }>({ auth: "clinic" }, ({ clinic, params }) => confirmReceived(clinic, params.id));
