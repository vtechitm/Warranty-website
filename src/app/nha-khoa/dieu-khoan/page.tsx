import { clinicSite } from "@/server/auth/clinic-session";
import { ClinicTheme } from "@/components/clinic-theme";

export const dynamic = "force-dynamic";
export const metadata = { title: "Điều khoản tích điểm nha khoa" };

export default async function TermsPage() {
  const program = await clinicSite();
  return (
    <ClinicTheme color={program.brand.primaryColor} className="min-h-dvh bg-surface px-4 py-8">
      <main className="card mx-auto max-w-2xl p-6">
        <a href="/nha-khoa" className="text-sm text-navy-700 underline">Về trang nha khoa</a>
        <h1 className="mt-4 text-2xl font-bold">Điều khoản tích điểm nha khoa {program.brand.name}</h1>
        <p className="mt-1 text-sm text-muted">Phiên bản {program.termsVersion}</p>
        <div className="mt-6 whitespace-pre-line text-[15px] leading-relaxed">{program.termsBody}</div>
      </main>
    </ClinicTheme>
  );
}
