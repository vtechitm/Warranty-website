import { api, paginated } from "@/server/http/handler";
import { listOrdersAdmin } from "@/server/services/reward-admin";
import { rewardAdminFilterSchema } from "@/server/validation";

export const GET = api({ auth: "required", permission: "rewards:read" }, async ({ actor, query }) => {
  const f = query(rewardAdminFilterSchema);
  const r = await listOrdersAdmin(actor, f);
  return paginated(r.items, r.total, f.page, f.pageSize);
});
