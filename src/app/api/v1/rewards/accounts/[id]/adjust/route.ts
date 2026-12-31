import { api } from "@/server/http/handler";
import { adjustPoints } from "@/server/services/reward-admin";
import { pointAdjustSchema } from "@/server/validation";

export const POST = api<{ id: string }>({ auth: "required", permission: "rewards:review" }, async ({ actor, params, body }) => adjustPoints(actor, params.id, await body(pointAdjustSchema)));
