import { api } from "@/server/http/handler";
import { changeOwnRedemption } from "@/server/services/reward-redemptions";

export const POST = api<{ id: string }>({ auth: "clinic" }, ({ clinic, params }) => changeOwnRedemption(clinic, params.id, "CANCELLED"));
