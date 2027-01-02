import { api } from "@/server/http/handler";
import { resolveDispute } from "@/server/services/reward-claims";
import { disputeResolveSchema } from "@/server/validation";

export const POST = api<{ id: string }>({ auth: "required", permission: "rewards:review" }, async ({ actor, params, body }) => resolveDispute(actor, params.id, await body(disputeResolveSchema)));
