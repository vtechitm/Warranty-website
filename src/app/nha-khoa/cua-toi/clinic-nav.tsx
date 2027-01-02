"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, Gift, History, Home, LogOut, QrCode } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { cn } from "@/lib/cn";

const ROOT = "/nha-khoa/cua-toi";
const ITEMS = [
  { href: ROOT, label: "Tổng quan", icon: Home },
  { href: `${ROOT}/quet`, label: "Quét thẻ", icon: QrCode },
  { href: `${ROOT}/don`, label: "Đơn của tôi", icon: ClipboardList },
  { href: `${ROOT}/doi-qua`, label: "Đổi quà", icon: Gift },
  { href: `${ROOT}/lich-su`, label: "Điểm", icon: History },
];

const useActive = () => {
  const path = usePathname();
  return (href: string) => (href === ROOT ? path === ROOT : path.startsWith(href) || (href.endsWith("/don") && path.startsWith(`${ROOT}/dat-rang`)));
};

export function ClinicTopNav() {
  const active = useActive();
  return (
    <nav className="hidden items-center gap-1 sm:flex" aria-label="Khu nha khoa">
      {ITEMS.map((n) => (
        <Link key={n.href} href={n.href} aria-current={active(n.href) ? "page" : undefined} className={cn("rounded-lg px-3 py-1.5 text-sm hover:bg-white/10", active(n.href) ? "bg-white/15 font-semibold" : "text-white/80")}>{n.label}</Link>
      ))}
    </nav>
  );
}

export function ClinicBottomNav() {
  const active = useActive();
  return (
    <nav aria-label="Khu nha khoa" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] sm:hidden">
      {ITEMS.map(({ href, label, icon: Icon }) => (
        <Link key={href} href={href} aria-current={active(href) ? "page" : undefined} className={cn("flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px]", active(href) ? "font-bold text-navy-900" : "font-medium text-muted")}>
          <Icon className="size-5" /> {label}
        </Link>
      ))}
    </nav>
  );
}

export function ClinicLogout() {
  return (
    <button
      type="button"
      aria-label="Đăng xuất"
      className="flex size-11 items-center justify-center text-white/80 hover:text-white"
      onClick={async () => {
        await apiFetch("/clinic/auth/logout", { method: "POST" }).catch(() => null);
        window.location.assign("/nha-khoa");
      }}
    >
      <LogOut className="size-4" />
    </button>
  );
}
