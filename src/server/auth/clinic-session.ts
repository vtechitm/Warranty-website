import "server-only";
import { cookies, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { clinicFromToken, CLINIC_SESSION_COOKIE } from "../services/clinic-accounts";
import { resolveBrandByHost } from "../services/catalog";
import { getProgram, type Program } from "../services/reward-program";
import { clientIp } from "../http/handler";
import type { ClinicActor } from "./permissions";
import { RETURN_PATH_HEADER } from "@/lib/return-path";

/** Signed-in clinic for Server Components; null while the rewards programme is off. */
export async function getClinic(): Promise<ClinicActor | null> {
  const token = (await cookies()).get(CLINIC_SESSION_COOKIE)?.value;
  if (!token || !(await getProgram())?.enabled) return null;
  const h = await headers();
  return clinicFromToken(token, { ip: clientIp(h), userAgent: h.get("user-agent") });
}

/** The running programme for /nha-khoa pages: 404 while it is off, and on the domain of another brand. */
export async function clinicSite(): Promise<Program> {
  const program = await getProgram();
  if (!program?.enabled) notFound();
  const site = await resolveBrandByHost((await headers()).get("host"));
  if (site && site.brand.id !== program.brandId) notFound();
  return program;
}

/** For every page of the clinic area; signs in first when needed and comes back to the same page. */
export async function requireClinic() {
  const program = await clinicSite();
  const clinic = await getClinic();
  if (!clinic) {
    const back = (await headers()).get(RETURN_PATH_HEADER);
    redirect(`/nha-khoa/dang-nhap${back ? `?next=${encodeURIComponent(back)}` : ""}`);
  }
  return { clinic, program };
}
