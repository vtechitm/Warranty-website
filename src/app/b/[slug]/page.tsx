import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { publicBrand } from "@/server/services/brand-public";
import { programRunsFor } from "@/server/services/reward-program";
import { BrandLanding } from "@/components/brand-landing";
import { LandingJsonLd } from "@/components/brand-json-ld";
import { brandMetadata } from "@/lib/brand-metadata";
import { publicBrandArticles } from "@/server/services/brand-articles";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await publicBrand({ slug: (await params).slug });
  return page ? brandMetadata(page.brand, page.content.seo, page.site) : {};
}

/** Brand page by slug — preview before a brand domain is connected, or a shareable link (e.g. /b/origin). */
export default async function BrandPage({ params }: Props) {
  const page = await publicBrand({ slug: (await params).slug });
  if (!page) notFound();
  const articles = await publicBrandArticles(page.brand.id, 3);
  return (
    <>
      <LandingJsonLd brand={page.brand} content={page.content} site={page.site} />
      <BrandLanding brand={page.brand} content={page.content} articles={articles} base={page.base} clinics={await programRunsFor(page.brand.id)} />
    </>
  );
}
