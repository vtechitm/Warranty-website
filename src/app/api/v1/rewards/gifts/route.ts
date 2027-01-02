import { api } from "@/server/http/handler";
import { createGift, listGiftsAdmin } from "@/server/services/reward-admin";
import { rewardGiftSchema } from "@/server/validation";

export const GET = api({ auth: "required", permission: "rewards:read" }, ({ actor }) => listGiftsAdmin(actor));
export const POST = api({ auth: "required", permission: "rewards:manage" }, async ({ actor, body }) => createGift(actor, await body(rewardGiftSchema)));
