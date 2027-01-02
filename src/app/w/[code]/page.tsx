import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getPrivatePassport, getPublicPassport, PATIENT_ACCESS_COOKIE, phoneOtpEnabled, readPatientAccessToken } from "@/server/services/passport";
import { primaryDomain, resolveBrandByHost } from "@/server/services/catalog";
import { clientIp } from "@/server/http/handler";
import { AppError } from "@/server/errors";
import { getClinic } from "@/server/auth/clinic-session";
import { REWARD_BRAND_SLUG } from "@/server/services/reward-program";
import { PassportView } from "./passport-view";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params;
  return { title: `Nguồn gốc xuất xứ ${decodeURIComponent(code).toUpperCase()}`, robots: { index: false, follow: false } };
}

export default async function WarrantyPage({ params }: Props) {
  const { code: raw } = await params;
  const code = decodeURIComponent(raw);
  const h = await headers();

  // Canonical-domain redirects (only for verified brand domains flagged for redirect).
  const resolved = await resolveBrandByHost(h.get("host"));
  if (resolved?.domain.redirectToPrimary) {
    const primary = primaryDomain(resolved.brand);
    if (primary && primary.hostname !== resolved.domain.hostname) redirect(`https://${primary.hostname}/w/${encodeURIComponent(code)}`);
  }

  let passport;
  try {
    passport = await getPublicPassport(code, clientIp(h));
  } catch (e) {
    if (e instanceof AppError && e.code === "RATE_LIMITED") return <Message title="Quá nhiều lượt tra cứu" body="Vui lòng thử lại sau ít phút." />;
    throw e;
  }
  if (!passport) {
    return <Message title="Không tìm thấy mã bảo hành" body="Mã bạn quét hoặc nhập không tồn tại trong hệ thống. Vui lòng kiểm tra lại mã trên thẻ bảo hành hoặc liên hệ phòng khám." />;
  }

  const token = (await cookies()).get(PATIENT_ACCESS_COOKIE)?.value;
  const verified = passport.state !== "NOT_ACTIVATED" && passport.state !== "REVOKED" && (await readPatientAccessToken(token, passport.code));
  const privateData = verified ? await getPrivatePassport(passport.code) : null;

  const view = <PassportView passport={passport} privateData={privateData} options={{ otpEnabled: phoneOtpEnabled() }} />;
  // Only a browser where a clinic is signed in shows the way to its points; patients never see it.
  const clinic = passport.brand.slug === REWARD_BRAND_SLUG ? await getClinic() : null;
  if (!clinic) return view;
  return (
    <>
      <a href={`/nha-khoa/cua-toi/quet?code=${encodeURIComponent(passport.code)}`} className="no-print flex items-center justify-between gap-3 bg-navy-900 px-4 py-3 text-sm text-white">
        <span className="min-w-0 truncate">{clinic.clinicName}</span>
        <span className="shrink-0 rounded-lg bg-white px-3 py-1.5 font-semibold text-navy-900">Tích điểm thẻ này</span>
      </a>
      {view}
    </>
  );
}

function Message({ title, body }: { title: string; body: string }) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-navy-950 p-6 text-center text-white">
      <div className="max-w-sm">
        <div className="text-sm font-bold tracking-[0.3em] text-gold-500">VTECH DENTAL</div>
        <h1 className="mt-6 text-2xl font-bold">{title}</h1>
        <p className="mt-3 text-white/60">{body}</p>
        <a href="/" className="mt-8 inline-block rounded-full border border-white/20 px-5 py-2 text-sm hover:bg-white/10">Tra cứu mã khác</a>
      </div>
    </main>
  );
}
