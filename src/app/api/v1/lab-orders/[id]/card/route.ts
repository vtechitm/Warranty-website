import { api } from "@/server/http/handler";
import { linkCardToOrder } from "@/server/services/clinic-orders";
import { cardCodeSchema } from "@/server/validation";

/** Attaches a card this lab already activated. New cards are attached by activating them with `orderId`. */
export const POST = api<{ id: string }>({ auth: "required", permission: "clinic-orders:handle" }, async ({ actor, params, body }) => linkCardToOrder(actor, params.id, (await body(cardCodeSchema)).code));
