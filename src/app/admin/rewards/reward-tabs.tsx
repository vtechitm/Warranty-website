"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const TABS = [
  { href: "/admin/rewards", label: "Tổng quan và cấu hình" },
  { href: "/admin/rewards/redemptions", label: "Đổi quà", key: "redemptions" },
  { href: "/admin/rewards/disputes", label: "Khiếu nại", key: "disputes" },
  { href: "/admin/rewards/accounts", label: "Nha khoa" },
  { href: "/admin/rewards/orders", label: "Đơn đặt răng" },
  { href: "/admin/rewards/gifts", label: "Quà" },
] as const;

export function RewardTabs({ counts }: { counts: { redemptions: number; disputes: number } }) {
  const path = usePathname();
  return (
    <nav aria-label="Tích điểm nha khoa" className="flex gap-1 overflow-x-auto border-b border-line [scrollbar-width:none]">
      {TABS.map((t) => {
        const on = t.href === "/admin/rewards" ? path === t.href : path.startsWith(t.href);
        const n = "key" in t ? counts[t.key] : 0;
        return (
          <Link key={t.href} href={t.href} aria-current={on ? "page" : undefined} className={cn("shrink-0 border-b-2 px-3 py-2.5 text-sm font-medium", on ? "border-navy-900 text-navy-900" : "border-transparent text-muted hover:text-ink")}>
            {t.label}{n > 0 && <span className="ml-1.5 rounded-full bg-amber-100 px-1.5 text-xs font-bold text-amber-900">{n}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
