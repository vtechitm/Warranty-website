import { api } from "@/server/http/handler";
import { deleteRule } from "@/server/services/reward-admin";

export const DELETE = api<{ id: string }>({ auth: "required", permission: "rewards:manage" }, ({ actor, params }) => deleteRule(actor, params.id));
