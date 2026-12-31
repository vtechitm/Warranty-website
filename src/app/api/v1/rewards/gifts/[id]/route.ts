import { api } from "@/server/http/handler";
import { updateGift } from "@/server/services/reward-admin";
import { rewardGiftUpdateSchema } from "@/server/validation";

export const PATCH = api<{ id: string }>({ auth: "required", permission: "rewards:manage" }, async ({ actor, params, body }) => updateGift(actor, params.id, await body(rewardGiftUpdateSchema)));
