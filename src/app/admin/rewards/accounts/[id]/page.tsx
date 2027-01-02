import { randomUUID } from "node:crypto";
import { notFound } from "next/navigation";
import { requireActor } from "@/server/auth/session";
import { getAccountReview } from "@/server/services/reward-admin";
import { fmtDateTimeVN, fmtNumber } from "@/lib/format";
import { fmtDelta, REWARD_ENTRY_KIND } from "@/lib/rewards";
import { Empty, PageHeader } from "@/components/ui/misc";
import { Alert } from "@/components/ui/field";
import { FormDialog } from "@/components/form-dialog";
import { ActionButton } from "@/components/action-button";
import { ReviewCards } from "../../review-parts";

export const metadata = { title: "Tài khoản nha khoa" };

export default async function AccountPage({ params }: { params: Promise<{ id: string }> }) {
  const actor = await requireActor(["SUPER_ADMIN"]);
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const r = await getAccountReview(actor, id);
  const a = r.account;
  const rows = [["Người liên hệ", a.contactName], ["Điện thoại đăng nhập", a.phone], ["Địa chỉ nhận quà", a.address], ["Điều khoản", `Phiên bản ${a.termsVersion}, ${fmtDateTimeVN(a.termsAcceptedAt)}`], ["Ngày tạo", fmtDateTimeVN(a.createdAt)]];
  return (
    <div className="space-y-6">
      <PageHeader
        title={a.clinicName} back={{ href: "/admin/rewards/accounts", label: "Tài khoản nha khoa" }}
        actions={
          <>
            <FormDialog trigger="Điều chỉnh điểm" triggerVariant="outline" title="Điều chỉnh điểm" description="Ghi thêm một bút toán; số âm để trừ." endpoint={`/rewards/accounts/${a.id}/adjust`} extraBody={{ requestId: randomUUID() }} submitLabel="Ghi bút toán" fields={[{ name: "delta", label: "Số điểm (+ cộng, − trừ)", type: "number", required: true }, { name: "reason", label: "Lý do (nha khoa sẽ thấy)", type: "textarea", required: true }]} />
            {a.status === "ACTIVE"
              ? <FormDialog trigger="Khóa tài khoản" triggerVariant="danger" title="Khóa tài khoản" description="Nha khoa bị đăng xuất ngay và không đăng nhập lại được. Điểm được giữ nguyên." endpoint={`/rewards/accounts/${a.id}/status`} extraBody={{ status: "SUSPENDED" }} submitLabel="Khóa" fields={[{ name: "reason", label: "Lý do", type: "textarea", required: true }]} />
              : <ActionButton endpoint={`/rewards/accounts/${a.id}/status`} body={{ status: "ACTIVE", reason: null }}>Mở khóa</ActionButton>}
          </>
        }
      />
      {a.status === "SUSPENDED" && <Alert>Tài khoản đang bị khóa: {a.suspendedReason}</Alert>}
      <section className="card p-5"><dl className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">{rows.map(([k, v]) => <div key={k}><dt className="text-muted">{k}</dt><dd className="break-words font-medium">{v}</dd></div>)}</dl></section>
      <ReviewCards review={r} />
      <section className="card overflow-hidden">
        <h2 className="px-5 py-4 font-semibold">Sổ điểm (50 bút toán gần nhất)</h2>
        {r.entries.length === 0 ? <Empty>Chưa có bút toán.</Empty> : (
          <div className="overflow-x-auto"><table className="table-base"><thead><tr><th>Thời gian</th><th>Loại</th><th>Lý do</th><th className="text-right">Điểm</th><th className="text-right">Số dư sau</th></tr></thead>
            <tbody>{r.entries.map((e) => <tr key={e.id}><td className="whitespace-nowrap">{fmtDateTimeVN(e.createdAt)}</td><td className="whitespace-nowrap">{REWARD_ENTRY_KIND[e.kind]}</td><td>{e.reason}</td><td className="text-right font-semibold tabular-nums">{fmtDelta(e.delta)}</td><td className="text-right tabular-nums">{fmtNumber(e.balanceAfter)}</td></tr>)}</tbody></table></div>
        )}
      </section>
    </div>
  );
}
