import { api } from "@/server/http/handler";
import { rejectClaim } from "@/server/services/reward-claims";
import { reasonSchema } from "@/server/validation";

export const POST = api<{ id: string }>({ auth: "required", permission: "rewards:review" }, async ({ actor, params, body }) => rejectClaim(actor, params.id, (await body(reasonSchema)).reason));
