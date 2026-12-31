import { api } from "@/server/http/handler";
import { setAccountStatus } from "@/server/services/reward-admin";
import { clinicAccountStatusSchema } from "@/server/validation";

export const POST = api<{ id: string }>({ auth: "required", permission: "rewards:review" }, async ({ actor, params, body }) => {
  const input = await body(clinicAccountStatusSchema);
  return setAccountStatus(actor, params.id, input.status, input.reason);
});
