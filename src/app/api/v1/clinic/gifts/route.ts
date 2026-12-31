import { api } from "@/server/http/handler";
import { listGifts } from "@/server/services/reward-redemptions";

/** GET /api/v1/clinic/gifts — gifts with their points. The public page shows them without points. */
export const GET = api({ auth: "clinic" }, () => listGifts());
