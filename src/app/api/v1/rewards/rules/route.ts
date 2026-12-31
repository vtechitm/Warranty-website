import { api } from "@/server/http/handler";
import { createRule } from "@/server/services/reward-admin";
import { rewardRuleSchema } from "@/server/validation";

export const POST = api({ auth: "required", permission: "rewards:manage" }, async ({ actor, body }) => createRule(actor, await body(rewardRuleSchema)));
