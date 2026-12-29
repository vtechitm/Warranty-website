import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth-shell";
import { getActor, homeFor } from "@/server/auth/session";
import { safeNext } from "@/lib/safe-next";
import { LoginForm } from "./login-form";

export const metadata = { title: "Đăng nhập" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const actor = await getActor();
  // Portal pages send a role that may not open them to its own home, so `next` needs no role check here.
  if (actor) redirect(safeNext(next) ?? homeFor(actor.role));
  return <AuthShell title="Đăng nhập hệ thống" subtitle="Dành cho Vtech, thương hiệu và labo được ủy quyền"><LoginForm next={next} /></AuthShell>;
}
