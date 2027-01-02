import { requireClinic } from "@/server/auth/clinic-session";
import { ClinicTheme } from "@/components/clinic-theme";
import { ClinicBottomNav, ClinicLogout, ClinicTopNav } from "./clinic-nav";

export const dynamic = "force-dynamic";
export const metadata = { title: { default: "Khu nha khoa", template: "%s · Khu nha khoa" } };

export default async function ClinicLayout({ children }: { children: React.ReactNode }) {
  const { clinic, program } = await requireClinic();
  return (
    <ClinicTheme color={program.brand.primaryColor} className="min-h-dvh bg-surface pb-24 sm:pb-0">
      <header className="sticky top-0 z-30 bg-navy-900 text-white">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-3 px-4">
          <a href="/nha-khoa/cua-toi" className="min-w-0">
            <div className="truncate text-sm font-bold">{clinic.clinicName}</div>
            <div className="text-[11px] text-white/70">Tích điểm {program.brand.name}</div>
          </a>
          <div className="flex items-center gap-1"><ClinicTopNav /><ClinicLogout /></div>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-5">{children}</main>
      <ClinicBottomNav />
    </ClinicTheme>
  );
}
