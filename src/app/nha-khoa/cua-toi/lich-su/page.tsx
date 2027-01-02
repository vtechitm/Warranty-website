import { requireClinic } from "@/server/auth/clinic-session";
import { clinicLedger, clinicProfile } from "@/server/services/clinic-accounts";
import { clinicPageSchema } from "@/server/validation";
import { parseParams } from "@/lib/params";
import { Empty, Pager } from "@/components/ui/misc";
import { WalletCard } from "@/components/clinic-ui";
import { LedgerList } from "./ledger-list";

export const metadata = { title: "Lịch sử điểm" };

export default async function LedgerPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { clinic } = await requireClinic();
  const q = parseParams(clinicPageSchema, await searchParams);
  const me = await clinicProfile(clinic);
  const r = await clinicLedger(clinic, q);
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Lịch sử điểm</h1>
      <WalletCard wallet={me.wallet} waitDays={me.waitDays} />
      <section className="card overflow-hidden">
        {r.items.length ? <LedgerList items={r.items} /> : <Empty>Chưa có điểm nào.</Empty>}
        <Pager page={q.page} totalPages={Math.max(1, Math.ceil(r.total / q.pageSize))} total={r.total} makeHref={(p) => `/nha-khoa/cua-toi/lich-su?page=${p}`} />
      </section>
    </div>
  );
}
