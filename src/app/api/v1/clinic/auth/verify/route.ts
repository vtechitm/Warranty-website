import { NextResponse } from "next/server";
import { api } from "@/server/http/handler";
import { CLINIC_SESSION_COOKIE, verifyClinicOtp } from "@/server/services/clinic-accounts";
import { clinicVerifySchema } from "@/server/validation";

const withSession = (s: { token: string; expiresAt: Date }) => {
  const res = NextResponse.json({ data: { signedIn: true } }, { headers: { "Cache-Control": "no-store" } });
  res.cookies.set(CLINIC_SESSION_COOKIE, s.token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", expires: s.expiresAt });
  return res;
};

/** POST /api/v1/clinic/auth/verify — signs in, or returns a registration token when the number has no account yet. */
export const POST = api({ auth: "none" }, async ({ body, ip, userAgent }) => {
  const input = await body(clinicVerifySchema);
  const r = await verifyClinicOtp(input.phone, input.code, { ip, userAgent });
  return r.session ? withSession(r.session) : { signedIn: false, registrationToken: r.registrationToken };
});
