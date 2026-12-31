import Link from "next/link";
import { headers } from "next/headers";
import { ShieldCheck, QrCode, Layers } from "lucide-react";
import { LookupForm } from "@/components/lookup-form";
import type { Metadata } from "next";
import { publicBrand, redirectToPrimaryDomain } from "@/server/services/brand-public";
import { programRunsFor } from "@/server/services/reward-program";
import { BrandLanding } from "@/components/brand-landing";
import { LandingJsonLd } from "@/components/brand-json-ld";
import { brandMetadata } from "@/lib/brand-metadata";
import { publicBrandArticles } from "@/server/services/brand-articles";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = await publicBrand({ host: (await headers()).get("host") });
  return page ? brandMetadata(page.brand, page.content.seo, page.site) : {};
}

export default async function Home() {
  const host = (await headers()).get("host");
  await redirectToPrimaryDomain(host, "/");
  const page = await publicBrand({ host });
  // A verified brand domain shows that brand's page; the platform domain shows the generic Vtech lookup.
  if (page) {
    const articles = await publicBrandArticles(page.brand.id, 3);
    return (
      <>
        <LandingJsonLd brand={page.brand} content={page.content} site={page.site} />
        <BrandLanding brand={page.brand} content={page.content} articles={articles} clinics={await programRunsFor(page.brand.id)} />
      </>
    );
  }
  const gold = "var(--color-gold-500)";

  return (
    <main className="min-h-dvh text-white" style={{ background: "radial-gradient(120% 80% at 50% 0%, var(--color-navy-900) 0%, var(--color-navy-950) 70%)" }}>
      <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-5 py-6">
        <header className="flex items-center justify-between">
          <div className="text-lg font-bold tracking-[0.2em] text-gold-500">
            VTECH DENTAL
          </div>
          <Link href="/login" className="rounded-full border border-white/20 px-4 py-1.5 text-sm text-white/80 transition-colors hover:bg-white/10">
            Đăng nhập labo
          </Link>
        </header>

        <section className="flex flex-1 flex-col items-center justify-center py-16 text-center">
          <h1 className="max-w-3xl text-balance text-4xl font-bold leading-tight sm:text-5xl">
            Truy xuất nguồn gốc xuất xứ phôi răng sứ chính hãng
          </h1>
          <p className="mt-5 max-w-xl text-pretty text-white/70">
            Quét mã QR trên thẻ hoặc nhập mã để xác thực phôi chính hãng, labo chế tác và thời hạn bảo hành do labo cung cấp.
          </p>
          <div className="mt-10 w-full max-w-xl">
            <LookupForm accent={gold} />
          </div>
          <div className="mt-14 grid w-full max-w-3xl gap-4 text-left sm:grid-cols-3">
            {[
              { icon: QrCode, t: "Một mã, một ca phục hình", d: "Mã QR cố định suốt vòng đời phục hình." },
              { icon: ShieldCheck, t: "Nguồn gốc rõ ràng", d: "Phôi chính hãng, labo ủy quyền, xác thực bởi Vtech." },
              { icon: Layers, t: "Đa thương hiệu", d: "Origin, Elite Zirconia, Overneer và hơn thế." },
            ].map(({ icon: Icon, t, d }) => (
              <div key={t} className="rounded-2xl border border-white/10 bg-navy-900/60 p-5">
                <Icon className="size-6 text-gold-500" />
                <div className="mt-3 font-semibold">{t}</div>
                <div className="mt-1 text-sm text-white/60">{d}</div>
              </div>
            ))}
          </div>
        </section>

        <footer className="text-center text-xs leading-relaxed text-white/60">
          © {new Date().getFullYear()} Vtech Dental Supply
          <br />
          Nền tảng truy xuất nguồn gốc xuất xứ
        </footer>
      </div>
    </main>
  );
}
