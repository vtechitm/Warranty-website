import { api } from "@/server/http/handler";
import { openDispute } from "@/server/services/reward-claims";
import { disputeSchema } from "@/server/validation";

export const POST = api({ auth: "clinic" }, async ({ clinic, body }) => {
  const input = await body(disputeSchema);
  return openDispute(clinic, input.code, input.message);
});
