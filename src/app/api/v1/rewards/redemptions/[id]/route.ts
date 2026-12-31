import { api } from "@/server/http/handler";
import { getRedemptionReview } from "@/server/services/reward-admin";
import { reviewRedemption } from "@/server/services/reward-redemptions";
import { redemptionStatusSchema } from "@/server/validation";

export const GET = api<{ id: string }>({ auth: "required", permission: "rewards:read" }, ({ actor, params }) => getRedemptionReview(actor, params.id));
export const POST = api<{ id: string }>({ auth: "required", permission: "rewards:review" }, async ({ actor, params, body }) => {
  const input = await body(redemptionStatusSchema);
  return reviewRedemption(actor, params.id, input.status, input.note);
});
