import { api } from "@/server/http/handler";
import { getAccountReview } from "@/server/services/reward-admin";

export const GET = api<{ id: string }>({ auth: "required", permission: "rewards:read" }, ({ actor, params }) => getAccountReview(actor, params.id));
