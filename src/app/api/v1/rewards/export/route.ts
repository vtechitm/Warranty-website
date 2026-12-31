import { api, fileResponse } from "@/server/http/handler";
import { exportRewardsXlsx } from "@/server/services/reward-admin";

export const GET = api({ auth: "required", permission: "rewards:read" }, async ({ actor }) => {
  const f = await exportRewardsXlsx(actor);
  return fileResponse(f.buffer, f.filename, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
});
