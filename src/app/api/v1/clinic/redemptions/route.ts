import { api, paginated } from "@/server/http/handler";
import { listClinicRedemptions, redeemGift } from "@/server/services/reward-redemptions";
import { clinicPageSchema, redeemSchema } from "@/server/validation";

export const GET = api({ auth: "clinic" }, async ({ clinic, query }) => {
  const f = query(clinicPageSchema);
  const r = await listClinicRedemptions(clinic, f);
  return paginated(r.items, r.total, f.page, f.pageSize);
});
export const POST = api({ auth: "clinic" }, async ({ clinic, body }) => redeemGift(clinic, await body(redeemSchema)));
