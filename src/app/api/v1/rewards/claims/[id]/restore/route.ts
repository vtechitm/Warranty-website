import { api } from "@/server/http/handler";
import { restoreClaim } from "@/server/services/reward-claims";
import { reasonSchema } from "@/server/validation";

export const POST = api<{ id: string }>({ auth: "required", permission: "rewards:review" }, async ({ actor, params, body }) => restoreClaim(actor, params.id, (await body(reasonSchema)).reason));
