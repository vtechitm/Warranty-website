import type { Brand, BrandArticle } from "@prisma/client";
import type { LandingContent } from "@/server/landing-schema";
import type { ArticleSummary } from "@/server/services/brand-articles";

/** Structured data for search engines. "<" is escaped so no text can close the script tag. */
function JsonLd({ graph }: { graph: object[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c") }}
    />
  );
}

const absolute = (site: string, url: string) => (url.startsWith("/") ? new URL(url, site).href : url);

/** Vtech runs these pages; the brand is what they are about. */
const publisher = { "@type": "Organization", name: "Vtech Dental Supply" };

function breadcrumb(items: [name: string, url: string][]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })),
  };
}

export function LandingJsonLd({ brand, content: c, site }: { brand: Brand; content: LandingContent; site: string }) {
  const logo = c.hero.logoUrl ?? brand.logoUrl;
  const graph: object[] = [
    { "@type": "WebSite", "@id": `${site}/#website`, url: site, name: brand.name, inLanguage: "vi-VN", publisher },
    {
      "@type": "WebPage", "@id": `${site}/#webpage`, url: site, inLanguage: "vi-VN", isPartOf: { "@id": `${site}/#website` },
      name: c.seo.title ?? brand.name,
      ...(c.seo.description ? { description: c.seo.description } : {}),
      about: { "@type": "Brand", name: brand.name, ...(logo ? { logo: absolute(site, logo) } : {}) },
    },
  ];
  if (c.faq.length) {
    graph.push({
      "@type": "FAQPage", "@id": `${site}/#hoi-dap`, inLanguage: "vi-VN",
      mainEntity: c.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    });
  }
  return <JsonLd graph={graph} />;
}

export function ArticleListJsonLd({ brand, site, articles }: { brand: Brand; site: string; articles: ArticleSummary[] }) {
  return (
    <JsonLd
      graph={[
        breadcrumb([[brand.name, site], ["Bài viết", `${site}/bai-viet`]]),
        {
          "@type": "ItemList",
          itemListElement: articles.map((a, i) => ({ "@type": "ListItem", position: i + 1, name: a.title, url: `${site}/bai-viet/${a.slug}` })),
        },
      ]}
    />
  );
}

export function ArticleJsonLd({ brand, site, article: a }: { brand: Brand; site: string; article: BrandArticle }) {
  const url = `${site}/bai-viet/${a.slug}`;
  return (
    <JsonLd
      graph={[
        breadcrumb([[brand.name, site], ["Bài viết", `${site}/bai-viet`], [a.title, url]]),
        {
          "@type": "BlogPosting", "@id": `${url}#article`, mainEntityOfPage: url, headline: a.title, inLanguage: "vi-VN",
          ...(a.excerpt ? { description: a.excerpt } : {}),
          ...(a.coverUrl ? { image: [absolute(site, a.coverUrl)] } : {}),
          ...(a.publishedAt ? { datePublished: a.publishedAt.toISOString() } : {}),
          dateModified: a.updatedAt.toISOString(),
          author: publisher,
          publisher,
        },
      ]}
    />
  );
}
