import Link from "next/link";
import { ChevronRight, ClipboardList, Gift, History, QrCode, Smile, UserRound } from "lucide-react";
import { requireClinic } from "@/server/auth/clinic-session";
import { clinicLedger, clinicProfile } from "@/server/services/clinic-accounts";
import { listClinicOrders } from "@/server/services/clinic-orders";
import { Empty } from "@/components/ui/misc";
import { ToneBadge, WalletCard } from "@/components/clinic-ui";
import { CLINIC_ORDER_STATUS, ORDER_TONE } from "@/lib/rewards";
import { fmtDateVN } from "@/lib/format";
import { LedgerList } from "./lich-su/ledger-list";

const ROOT = "/nha-khoa/cua-toi";

export default async function ClinicHome() {
  const { clinic } = await requireClinic();
  const [me, ledger, orders] = await Promise.all([clinicProfile(clinic), clinicLedger(clinic, { page: 1, pageSize: 5 }), listClinicOrders(clinic, { page: 1, pageSize: 3 })]);
  const links = [
    { href: `${ROOT}/dat-rang`, label: "Đặt răng", icon: Smile },
    { href: `${ROOT}/don`, label: "Đơn của tôi", icon: ClipboardList },
    { href: `${ROOT}/doi-qua`, label: "Đổi quà", icon: Gift },
    { href: `${ROOT}/lich-su`, label: "Lịch sử điểm", icon: History },
    { href: `${ROOT}/tai-khoan`, label: "Tài khoản", icon: UserRound },
  ];
  return (
    <div className="space-y-5">
      <h1 className="sr-only">Tổng quan</h1>
      <WalletCard wallet={me.wallet} waitDays={me.waitDays}>
        <Link href={`${ROOT}/quet`} className="mt-4 flex h-14 items-center justify-center gap-2 rounded-xl bg-white text-lg font-bold text-navy-900"><QrCode className="size-6" /> Quét thẻ</Link>
      </WalletCard>

      <nav aria-label="Chức năng" className="card divide-y divide-line overflow-hidden">
        {links.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} className="flex min-h-13 items-center gap-3 px-4 font-medium hover:bg-surface"><Icon className="size-5 text-muted" /> {label} <ChevronRight className="ml-auto size-4 text-muted" /></Link>
        ))}
      </nav>

      {orders.items.length > 0 && (
        <section className="card overflow-hidden">
          <h2 className="px-4 py-3 font-semibold">Đơn gần đây</h2>
          <ul className="divide-y divide-line border-t border-line">
            {orders.items.map((o) => (
              <li key={o.id}>
                <Link href={`${ROOT}/don/${o.id}`} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-surface">
                  <div className="min-w-0"><div className="truncate font-medium">{o.product} · {o.teeth.length} răng</div><div className="truncate text-xs text-muted">{o.laboratory} · {fmtDateVN(o.createdAt)}</div></div>
                  <ToneBadge tone={ORDER_TONE[o.status]}>{CLINIC_ORDER_STATUS[o.status]}</ToneBadge>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="card overflow-hidden">
        <h2 className="px-4 py-3 font-semibold">Điểm gần đây</h2>
        {ledger.items.length ? <LedgerList items={ledger.items} /> : <Empty>Chưa có điểm nào. Quét thẻ bảo hành của một ca đã được labo kích hoạt để bắt đầu.</Empty>}
      </section>
    </div>
  );
}
