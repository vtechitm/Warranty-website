import { NextResponse } from "next/server";
import { api } from "@/server/http/handler";
import { CLINIC_SESSION_COOKIE, registerClinic } from "@/server/services/clinic-accounts";
import { clinicRegisterSchema } from "@/server/validation";

const withSession = (s: { token: string; expiresAt: Date }) => {
  const res = NextResponse.json({ data: { signedIn: true } }, { headers: { "Cache-Control": "no-store" } });
  res.cookies.set(CLINIC_SESSION_COOKIE, s.token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", expires: s.expiresAt });
  return res;
};

/** POST /api/v1/clinic/auth/register — creates the clinic account for a verified number and signs in. */
export const POST = api({ auth: "none" }, async ({ body, ip, userAgent }) => withSession(await registerClinic(await body(clinicRegisterSchema), { ip, userAgent })));
