import { requireActor } from "@/server/auth/session";
import { getProgramSettings, listGiftsAdmin } from "@/server/services/reward-admin";
import { fmtNumber } from "@/lib/format";
import { Empty, PageHeader } from "@/components/ui/misc";
import { ToneBadge } from "@/components/clinic-ui";
import { GiftDialog } from "./gift-dialog";

export const metadata = { title: "Quà" };

export default async function GiftsPage() {
  const actor = await requireActor(["SUPER_ADMIN"]);
  const [gifts, { brand }] = await Promise.all([listGiftsAdmin(actor), getProgramSettings(actor)]);
  return (
    <div className="space-y-6">
      <PageHeader title="Quà" description="Quà đang bật hiện trên trang công khai; số điểm chỉ hiện khi nha khoa đã đăng nhập." actions={<GiftDialog brandId={brand.id} />} />
      <section className="card overflow-hidden">
        {gifts.length === 0 ? <Empty>Chưa có quà nào.</Empty> : (
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead><tr><th>Quà</th><th className="text-right">Điểm</th><th className="text-right">Tồn kho</th><th className="text-right">Đã đổi</th><th>Trạng thái</th><th /></tr></thead>
              <tbody>
                {gifts.map((g) => (
                  <tr key={g.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {g.imageUrl ? <img src={g.imageUrl} alt="" className="size-12 rounded-lg object-cover" /> : <div className="size-12 rounded-lg bg-surface" />}
                        <div><div className="font-medium">{g.name}</div>{g.description && <div className="max-w-md text-xs text-muted">{g.description}</div>}</div>
                      </div>
                    </td>
                    <td className="text-right tabular-nums">{fmtNumber(g.pointsCost)}</td><td className="text-right font-semibold tabular-nums">{fmtNumber(g.stock)}</td><td className="text-right tabular-nums">{fmtNumber(g._count.redemptions)}</td>
                    <td><ToneBadge tone={g.isActive ? "ok" : "off"}>{g.isActive ? "Đang bật" : "Đã tắt"}</ToneBadge></td>
                    <td className="text-right"><GiftDialog brandId={brand.id} gift={{ id: g.id, name: g.name, description: g.description, imageUrl: g.imageUrl, pointsCost: g.pointsCost, stock: g.stock, isActive: g.isActive, sortOrder: g.sortOrder }} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
