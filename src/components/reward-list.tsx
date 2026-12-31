import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { Empty, hrefWith, Pager } from "@/components/ui/misc";

/** Search bar, table and pager shared by the rewards admin lists. */
export function RewardList({ base, sp, page, pageSize, total, statuses, search, head, children }: {
  base: string; sp: Record<string, string | undefined>; page: number; pageSize: number; total: number;
  statuses?: Record<string, string>; search?: string; head: string[]; children: React.ReactNode;
}) {
  return (
    <>
      <form className="card flex flex-wrap gap-3 p-4">
        {search && <Input name="q" defaultValue={sp.q} placeholder={search} aria-label={search} className="max-w-xs" />}
        {statuses && (
          <Select name="status" defaultValue={sp.status ?? ""} aria-label="Trạng thái" className="max-w-52">
            <option value="">Mọi trạng thái</option>
            {Object.entries(statuses).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </Select>
        )}
        <Button type="submit">Lọc</Button>
      </form>
      <section className="card overflow-hidden">
        {total === 0 ? <Empty>Không có dữ liệu.</Empty> : (
          <div className="overflow-x-auto"><table className="table-base"><thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{children}</tbody></table></div>
        )}
        <Pager page={page} totalPages={Math.max(1, Math.ceil(total / pageSize))} total={total} makeHref={(p) => hrefWith(base, sp, { page: p })} />
      </section>
    </>
  );
}
