import { NextResponse } from "next/server";
import { api } from "@/server/http/handler";
import { CLINIC_SESSION_COOKIE, logoutClinic } from "@/server/services/clinic-accounts";

/** POST /api/v1/clinic/auth/logout */
export const POST = api({ auth: "clinic" }, async ({ req }) => {
  await logoutClinic(req.cookies.get(CLINIC_SESSION_COOKIE)?.value);
  const res = NextResponse.json({ data: { ok: true } });
  res.cookies.set(CLINIC_SESSION_COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
  return res;
});
