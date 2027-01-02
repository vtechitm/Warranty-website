import { api } from "@/server/http/handler";
import { cancelOrder } from "@/server/services/clinic-orders";
import { reasonSchema } from "@/server/validation";

export const POST = api<{ id: string }>({ auth: "clinic" }, async ({ clinic, params, body }) => cancelOrder(clinic, params.id, (await body(reasonSchema)).reason));
