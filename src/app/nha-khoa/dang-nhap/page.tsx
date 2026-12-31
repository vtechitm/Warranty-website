import { redirect } from "next/navigation";
import { clinicSite, getClinic } from "@/server/auth/clinic-session";
import { safeNext } from "@/lib/safe-next";
import { ClinicTheme } from "@/components/clinic-theme";
import { ClinicLogin } from "./clinic-login";

export const dynamic = "force-dynamic";
export const metadata = { title: "Đăng nhập nha khoa" };

export default async function ClinicLoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const program = await clinicSite();
  const next = safeNext((await searchParams).next) ?? "/nha-khoa/cua-toi";
  if (await getClinic()) redirect(next);
  return (
    <ClinicTheme color={program.brand.primaryColor} className="flex min-h-dvh flex-col bg-surface">
      <header className="bg-navy-900 px-4 py-4 text-white">
        <a href="/nha-khoa" className="mx-auto block max-w-md font-bold">{program.brand.name} · Nha khoa</a>
      </header>
      <main className="mx-auto w-full max-w-md flex-1 px-4 py-8">
        <ClinicLogin next={next} termsVersion={program.termsVersion} />
        <p className="mt-5 text-center text-sm"><a href="/nha-khoa" className="inline-block py-2 text-navy-700 underline">Giới thiệu chương trình và quà</a></p>
      </main>
    </ClinicTheme>
  );
}
