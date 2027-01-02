import { api, paginated } from "@/server/http/handler";
import { clinicLedger } from "@/server/services/clinic-accounts";
import { clinicPageSchema } from "@/server/validation";

export const GET = api({ auth: "clinic" }, async ({ clinic, query }) => {
  const f = query(clinicPageSchema);
  const r = await clinicLedger(clinic, f);
  return paginated(r.items, r.total, f.page, f.pageSize);
});
