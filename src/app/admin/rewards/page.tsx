import { Download } from "lucide-react";
import { requireActor } from "@/server/auth/session";
import { getProgramSettings, rewardOverview } from "@/server/services/reward-admin";
import { AppError } from "@/server/errors";
import { fmtDate, fmtNumber } from "@/lib/format";
import { Alert } from "@/components/ui/field";
import { buttonVariants } from "@/components/ui/button";
import { Empty, Kpi, PageHeader } from "@/components/ui/misc";
import { FormDialog } from "@/components/form-dialog";
import { ActionButton } from "@/components/action-button";
import { ProgramForm } from "./program-form";

export const metadata = { title: "Tích điểm nha khoa" };

export default async function RewardsPage() {
  const actor = await requireActor(["SUPER_ADMIN"]);
  const o = await rewardOverview(actor);
  const s = await getProgramSettings(actor).catch((e) => {
    if (e instanceof AppError) return e.message;
    throw e;
  });
  if (typeof s === "string") return <Alert tone="amber">{s}</Alert>;
  const today = new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10);
  const p = s.program;
  return (
    <div className="space-y-6">
      <PageHeader title="Tích điểm nha khoa" description={`Chương trình của thương hiệu ${s.brand.name}.`} actions={<a href="/api/v1/rewards/export" className={buttonVariants({ variant: "outline" })}><Download /> Xuất Excel</a>} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Điểm chưa đổi" value={fmtNumber(o.outstanding)} sub={`trong đó ${fmtNumber(o.pending)} điểm đang chờ`} />
        <Kpi label="Điểm âm" value={fmtNumber(o.negative.points)} sub={`${fmtNumber(o.negative.accounts)} nha khoa`} />
        <Kpi label="Nha khoa" value={fmtNumber(o.accounts)} />
        <Kpi label="Đơn đang xử lý" value={fmtNumber(o.openOrders)} />
      </div>

      <section className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div><h2 className="font-semibold">Điểm mỗi răng</h2><p className="text-sm text-muted">Áp dụng theo ngày labo kích hoạt thẻ. Sản phẩm chưa có mức điểm thì chưa tích được, thẻ không bị ghi nhận.</p></div>
          {s.products.length > 0 && (
            <FormDialog
              trigger="Thêm mức điểm" title="Thêm mức điểm" endpoint="/rewards/rules"
              fields={[
                { name: "productId", label: "Sản phẩm", type: "select", required: true, options: s.products.map((x) => ({ value: x.id, label: `${x.name} (${x.sku})` })) },
                { name: "pointsPerTooth", label: "Điểm mỗi răng", type: "number", required: true, min: 0, max: 1000000, hint: "Nhập 0 để ngừng tích điểm sản phẩm này từ ngày đã chọn." },
                { name: "effectiveFrom", label: "Có hiệu lực từ", type: "date", required: true, defaultValue: today },
              ]}
            />
          )}
        </div>
        {s.products.length === 0 ? <Empty>Thương hiệu {s.brand.name} chưa có sản phẩm. Hãy thêm ở mục Sản phẩm (phôi).</Empty> : (
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead><tr><th>Sản phẩm</th><th className="text-right">Điểm mỗi răng</th><th>Hiệu lực từ</th><th className="text-right">Số thẻ đã dùng</th><th /></tr></thead>
              <tbody>
                {s.products.flatMap((x) => x.rules.length ? x.rules.map((r, i) => (
                  <tr key={r.id}>
                    <td>{i === 0 && <>{x.name}<div className="text-xs text-muted">{x.sku}</div></>}</td>
                    <td className="text-right font-semibold tabular-nums">{fmtNumber(r.pointsPerTooth)}</td><td>{fmtDate(r.effectiveFrom)}</td><td className="text-right tabular-nums">{fmtNumber(r.used)}</td>
                    <td className="text-right">{r.used === 0 && <ActionButton endpoint={`/rewards/rules/${r.id}`} method="DELETE" confirm="Xóa mức điểm này?" variant="ghost" size="sm" className="inline-block">Xóa</ActionButton>}</td>
                  </tr>
                )) : [<tr key={x.id}><td>{x.name}<div className="text-xs text-muted">{x.sku}</div></td><td colSpan={4} className="text-muted">Chưa có mức điểm</td></tr>])}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ProgramForm initial={{ ...p, claimFrom: p.claimFrom?.toISOString().slice(0, 10) ?? "" }} />
    </div>
  );
}
