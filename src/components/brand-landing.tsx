import { Download, Plus } from "lucide-react";
import type { Brand } from "@prisma/client";
import { DEFAULT_STEPS, isEmbeddable, type LandingContent } from "@/server/landing-schema";
import { LookupForm } from "@/components/lookup-form";
import type { ArticleSummary } from "@/server/services/brand-articles";
import { ArticleCards } from "@/components/brand-articles";
import { MastActions } from "@/components/brand-mast-actions";
import "./brand-landing.css";

/**
 * Public brand page (brand domain home or /b/{slug}), Hallmark "Atelier" system: limewash paper, light serif heads,
 * hairlines, one signal colour taken from the brand. Every word and picture comes from `Brand.landingConfig`, which
 * the marketing team edits in Admin › Thương hiệu › Trang thương hiệu; sections with no content are hidden.
 */
export function BrandLanding({ brand, content: c, articles = [], base = "" }: {
  brand: Brand;
  content: LandingContent;
  /** Latest published articles (up to 3 are shown). */
  articles?: ArticleSummary[];
  /** Path prefix of this brand's pages: "" on the brand's own domain, "/b/{slug}" otherwise. */
  base?: string;
}) {
  const steps = c.steps.length ? c.steps : DEFAULT_STEPS;
  const cases = c.gallery.items.filter((g): g is { imageUrl: string; caption: string | null } => Boolean(g.imageUrl));
  const hasOrigin = Boolean(c.origin.title || c.origin.body || c.origin.highlights.length || c.origin.certificates.length);
  const hasWarranty = Boolean(c.warranty.body || c.care.length);
  const hasMaker = Boolean(c.maker.title || c.maker.body || c.maker.lookupUrl);
  const hasStory = Boolean(c.story.title || c.story.body);
  const logo = c.hero.logoUrl ?? brand.logoUrl;
  const paper = brand.accentColor && brand.accentColor.toLowerCase() !== "#f5f5f7" ? brand.accentColor : undefined;
  const nav = [
    c.products.length > 0 && ["#san-pham", "Sản phẩm"],
    cases.length > 0 && ["#ca-phuc-hinh", "Ca phục hình"],
    hasOrigin && ["#nguon-goc", "Nguồn gốc"],
    ["#xac-thuc", "Xác thực"],
    hasMaker && ["#bao-hanh-phoi", "Bảo hành phôi"],
    hasWarranty && ["#bao-hanh", "Bảo hành"],
    articles.length > 0 && ["#bai-viet", "Bài viết"],
    c.faq.length > 0 && ["#hoi-dap", "Hỏi đáp"],
  ].filter(Boolean) as [string, string][];
  // The bar has room for four; the lookup button beside it already covers "Xác thực".
  const bar = nav.filter(([href]) => !["#xac-thuc", "#bao-hanh", "#bao-hanh-phoi"].includes(href)).slice(0, 4);
  const contacts = [
    brand.supportPhone && { label: "Hotline", value: brand.supportPhone, href: `tel:${brand.supportPhone.replace(/\s/g, "")}` },
    c.contact.zaloUrl && { label: "Zalo", value: "Nhắn tin qua Zalo", href: c.contact.zaloUrl, external: true },
    c.contact.facebookUrl && { label: "Facebook", value: "Trang Facebook", href: c.contact.facebookUrl, external: true },
    brand.supportEmail && { label: "Email", value: brand.supportEmail, href: `mailto:${brand.supportEmail}` },
    brand.websiteUrl && { label: "Website", value: brand.websiteUrl.replace(/^https?:\/\//, "").replace(/\/$/, ""), href: brand.websiteUrl, external: true },
    c.contact.address && { label: "Địa chỉ", value: c.contact.address },
  ].filter(Boolean) as { label: string; value: string; href?: string; external?: boolean }[];

  return (
    <main
      className={c.palette === "brand" ? "bp bp--brand" : "bp"}
      style={{
        ["--bp-brand" as string]: brand.primaryColor,
        ["--bp-brand-2" as string]: brand.secondaryColor,
        ...(paper ? { ["--bp-paper-brand" as string]: paper } : {}),
      }}
    >
      {/* Masthead: the wordmark centred over a rule */}
      <header className="bp-mast">
        <div className="bp-container bp-mast__bar">
          <nav className="bp-mast__links" aria-label="Mục trên trang">
            {bar.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
          </nav>
          <a href="#top" className="bp-mast__mark" aria-label={`${brand.name}, về đầu trang`}>
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt={brand.name} />
            ) : (
              <span className="bp-mast__word">{brand.name}</span>
            )}
          </a>
          <MastActions lookupHref="#tra-cuu" />
        </div>
        <nav className="bp-container bp-mast__sub" aria-label="Mục trên trang">
          {nav.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
        </nav>
      </header>

      {/* Hero: the lookup card under the text on wide screens, over the foot of the print on small ones */}
      <section id="top" className="bp-hero bp-air">
        <div className="bp-container bp-grid bp-hero__grid">
          <div className="bp-hero__text">
            {(() => {
              const title = c.hero.title ?? brand.tagline ?? `Răng sứ ${brand.name} chính hãng`;
              // A long slogan steps down one size so it keeps to three lines beside the print.
              return <h1 className={title.length > 32 ? "bp-hero__title--long" : undefined}>{title}</h1>;
            })()}
            <p className="bp-lead">
              {c.hero.subtitle ?? "Nhập mã trên thẻ để xác thực phôi chính hãng, labo chế tác và thời hạn bảo hành."}
            </p>
          </div>
          <div className={`bp-hero__stage${c.hero.imageUrl ? "" : " bp-hero__stage--solo"}`}>
            {c.hero.imageUrl && (
              <figure className="bp-print">
                <div className="bp-print__mat">
                  <picture>
                    {c.hero.mobileImageUrl && <source media="(max-width: 767px)" srcSet={c.hero.mobileImageUrl} />}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={c.hero.imageUrl} alt={c.hero.eyebrow ?? brand.name} fetchPriority="high" />
                  </picture>
                </div>
                <figcaption className="bp-print__label">
                  <span>{c.hero.eyebrow ?? "Truy xuất nguồn gốc"}</span>
                  <span>{brand.name}</span>
                </figcaption>
              </figure>
            )}
            <div id="tra-cuu" className="bp-stock">
              <h2>Tra cứu nguồn gốc</h2>
              <LookupForm variant="paper" prefix={brand.codePrefix} />
              <p className="bp-stock__note">Mã gồm 2 chữ cái và 8 chữ số, in trên thẻ đi kèm phục hình.</p>
              {hasMaker && <p className="bp-stock__alt"><a href="#bao-hanh-phoi" className="bp-link">Tra cứu bảo hành của hãng theo mã phôi</a></p>}
              <p className="bp-stock__alt">Bạn là labo? <a href="/lab" rel="nofollow" className="bp-link">Đăng nhập để kích hoạt thẻ</a></p>
            </div>
          </div>
        </div>
      </section>

      {/* The range, as a rail */}
      {c.products.length > 0 && (
        <section id="san-pham" className="bp-section" aria-labelledby="bp-products-title">
          <div className="bp-container bp-grid">
            <div className="bp-head--split">
              <h2 id="bp-products-title">{c.range.title ?? `Dòng phôi ${brand.name}`}</h2>
              <p className="bp-lead">{c.range.lead ?? "Mỗi dòng một cân bằng riêng giữa độ bền, độ trong và màu sắc."}</p>
            </div>
          </div>
          <ul className="bp-rail" role="list" tabIndex={0} aria-label={`Các dòng phôi ${brand.name}, cuộn ngang để xem thêm`}>
            {c.products.map((p, i) => (
              <li key={i} className="bp-rail__item">
                <div className="bp-rail__plate">
                  {p.imageUrl ? (
                    <Img src={p.imageUrl} alt={p.name} />
                  ) : (
                    <svg className="bp-rail__mark" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="1" /></svg>
                  )}
                </div>
                <h3>{p.name}</h3>
                {p.tagline && <p className="bp-rail__spec">{p.tagline}</p>}
                {p.description && <p>{p.description}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Real cases, shot on black: the page's one ink band */}
      {cases.length > 0 && (
        <section id="ca-phuc-hinh" className="bp-section bp-cases" aria-labelledby="bp-cases-title">
          <div className="bp-container">
            <div className="bp-grid">
              <div className="bp-head">
                <h2 id="bp-cases-title">{c.gallery.title ?? "Phục hình thật, ánh sáng thật"}</h2>
              </div>
            </div>
            <div className="bp-cases__grid" data-count={Math.min(cases.length, CASES_FEATURED)}>
              {cases.slice(0, CASES_FEATURED).map((g, i) => (
                <figure key={i}>
                  <Img src={g.imageUrl} alt={g.caption ?? `Ca phục hình ${i + 1}`} />
                  {g.caption && <figcaption>{g.caption}</figcaption>}
                </figure>
              ))}
            </div>
            {cases.length > CASES_FEATURED && (
              <div className="bp-cases__more">
                {cases.slice(CASES_FEATURED).map((g, i) => (
                  <figure key={i}>
                    <Img src={g.imageUrl} alt={g.caption ?? `Ca phục hình ${i + CASES_FEATURED + 1}`} />
                    {g.caption && <figcaption>{g.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Story, set as a statement */}
      {hasStory && (
        <section className="bp-section">
          <div className="bp-container bp-grid">
            {c.story.title && <h2 className="bp-statement">{c.story.title}</h2>}
            {c.story.imageUrl && (
              <figure className="bp-print bp-story__print">
                <div className="bp-print__mat"><Img src={c.story.imageUrl} alt="" /></div>
              </figure>
            )}
            <Paragraphs text={c.story.body} className="bp-story__body" />
          </div>
        </section>
      )}

      {/* Origin & certifications */}
      {hasOrigin && (
        <section id="nguon-goc" className="bp-section bp-band" aria-labelledby="bp-origin-title">
          <div className="bp-container">
            <div className="bp-grid bp-origin__grid">
              {c.origin.imageUrl && (
                <figure className="bp-print bp-origin__print">
                  <div className="bp-print__mat"><Img src={c.origin.imageUrl} alt={c.origin.title ?? `Nhà máy ${brand.name}`} /></div>
                </figure>
              )}
              <div className={c.origin.imageUrl ? "bp-origin__text" : "bp-head"}>
                <h2 id="bp-origin-title">{c.origin.title ?? `Xuất xứ ${brand.name}`}</h2>
                <Paragraphs text={c.origin.body} className="bp-paras" />
              </div>
            </div>
            {c.origin.highlights.length > 0 && (
              <dl className="bp-figures">
                {c.origin.highlights.map((h, i) => (
                  <div key={i}>
                    <dt className={h.value.length > 12 ? "bp-figures__long" : undefined}>{h.value}</dt>
                    <dd>{h.label}</dd>
                  </div>
                ))}
              </dl>
            )}
            {c.origin.certificates.length > 0 && (
              <ul className="bp-certs" aria-label="Chứng nhận">
                {c.origin.certificates.map((cert, i) => (
                  <li key={i}>
                    {cert.imageUrl && <Img src={cert.imageUrl} alt="" />}
                    {cert.name}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {/* How to verify, as ruled rows */}
      <section id="xac-thuc" className="bp-section" aria-labelledby="bp-steps-title">
        <div className="bp-container bp-grid">
          <div className="bp-rows__head">
            <h2 id="bp-steps-title">{`Xác thực trong ${steps.length} bước`}</h2>
            <a href="#tra-cuu" className="bp-link">Nhập mã ngay</a>
          </div>
          <ol className="bp-rows">
            {steps.map((s, i) => (
              <li key={i} className="bp-step">
                <span className="bp-step__n" aria-hidden="true">{i + 1}</span>
                <div>
                  <h3>{s.title}</h3>
                  {s.body && <p>{s.body}</p>}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* The blank maker's own warranty, with the maker's lookup page beside it */}
      {hasMaker && (
        <section id="bao-hanh-phoi" className="bp-section" aria-labelledby="bp-maker-title">
          <div className="bp-container bp-grid">
            <div className={c.maker.lookupUrl ? "bp-maker__text" : "bp-head"}>
              <h2 id="bp-maker-title">{c.maker.title ?? "Bảo hành của hãng phôi"}</h2>
              <Paragraphs text={c.maker.body} className="bp-paras" />
              {c.maker.highlights.length > 0 && (
                <dl className="bp-maker__figures">
                  {c.maker.highlights.map((h, i) => <div key={i}><dt>{h.value}</dt><dd>{h.label}</dd></div>)}
                </dl>
              )}
              {c.maker.note && <p className="bp-warranty__note">{c.maker.note}</p>}
              {c.maker.documents.length > 0 && (
                <ul className="bp-docs" aria-label="Tài liệu tải về">
                  {c.maker.documents.map((d, i) => {
                    const own = d.url.startsWith("/");
                    return (
                      <li key={i}>
                        <a href={d.url} className={i === 0 ? "bp-btn" : "bp-link"} {...(own ? { download: true } : { target: "_blank", rel: "noopener noreferrer" })}>
                          {i === 0 && <Download aria-hidden="true" />}{d.label}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
            {c.maker.lookupUrl && (
              <div className="bp-maker__lookup">
                <h3>{c.maker.lookupTitle ?? "Tra cứu theo mã phôi"}</h3>
                {c.maker.steps.length > 0 && <ol>{c.maker.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>}
                {isEmbeddable(c.maker.lookupUrl) && (
                  <iframe
                    src={c.maker.lookupUrl}
                    title={c.maker.lookupTitle ?? "Trang tra cứu bảo hành của hãng phôi"}
                    loading="lazy"
                    // The height fits the maker's form and its message; without this the maker's page draws two scrollbars.
                    scrolling="no"
                    sandbox="allow-scripts allow-forms allow-same-origin allow-downloads allow-popups allow-popups-to-escape-sandbox"
                  />
                )}
                <p className="bp-small">
                  Thông tin bạn nhập được gửi thẳng tới trang của hãng, website này không lưu.{" "}
                  <a href={c.maker.lookupUrl} target="_blank" rel="noopener noreferrer" className="bp-link">Mở trang tra cứu của hãng</a>
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Warranty and care */}
      {hasWarranty && (
        <section id="bao-hanh" className="bp-section bp-band" aria-labelledby="bp-warranty-title">
          <div className="bp-container bp-grid">
            <div className="bp-warranty__text">
              <h2 id="bp-warranty-title">{c.warranty.title ?? "Thông tin bảo hành"}</h2>
              <p className="bp-warranty__note">
                Thời hạn bảo hành do labo chế tác cung cấp và hiển thị khi bạn tra cứu mã. Khi cần bảo hành, vui lòng liên hệ phòng khám đã lắp.
              </p>
              <Paragraphs text={c.warranty.body} className="bp-paras" />
            </div>
            {c.care.length > 0 && (
              <div className="bp-care">
                <h3>Chăm sóc sau khi gắn</h3>
                <ol>
                  {c.care.map((t, i) => <li key={i}>{t}</li>)}
                </ol>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Testimonials (only when the brand has real, consented quotes) */}
      {c.testimonials.length > 0 && (
        <section className="bp-section" aria-labelledby="bp-voices-title">
          <div className="bp-container">
            <div className="bp-grid"><div className="bp-head"><h2 id="bp-voices-title">{`Cảm nhận về ${brand.name}`}</h2></div></div>
            <div className="bp-voices">
              {c.testimonials.map((t, i) => (
                <figure key={i}>
                  <blockquote>“{t.quote}”</blockquote>
                  <figcaption>
                    {t.avatarUrl && <Img src={t.avatarUrl} alt="" />}
                    <span><b>{t.name}</b>{t.meta}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Partners */}
      {c.partners.length > 0 && (
        <section className="bp-section bp-band" aria-labelledby="bp-partners-title">
          <div className="bp-container">
            <div className="bp-grid"><div className="bp-head"><h2 id="bp-partners-title">Labo và nha khoa đối tác</h2></div></div>
            <ul className="bp-partners">
              {c.partners.map((p, i) => {
                const inner = p.logoUrl ? <Img src={p.logoUrl} alt={p.name} /> : <span>{p.name}</span>;
                return (
                  <li key={i} title={p.name}>
                    {p.url ? <a href={p.url} target="_blank" rel="noopener noreferrer">{inner}</a> : inner}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      {/* Latest articles */}
      {articles.length > 0 && (
        <section id="bai-viet" className="bp-section" aria-labelledby="bp-posts-title">
          <div className="bp-container">
            <div className="bp-grid">
              <div className="bp-head--split">
                <h2 id="bp-posts-title">Bài viết mới</h2>
                <p className="bp-lead">{`Tìm hiểu răng sứ ${brand.name} trước khi quyết định: các dòng, chi phí, chăm sóc.`}</p>
              </div>
            </div>
            <ArticleCards articles={articles.slice(0, 3)} base={base} />
            <a href={`${base}/bai-viet`} className="bp-link bp-posts__all">Xem tất cả bài viết</a>
          </div>
        </section>
      )}

      {/* FAQ */}
      {c.faq.length > 0 && (
        <section id="hoi-dap" className="bp-section" aria-labelledby="bp-faq-title">
          <div className="bp-container bp-grid bp-faq">
            <div className="bp-rows__head">
              <h2 id="bp-faq-title">Câu hỏi thường gặp</h2>
            </div>
            <div className="bp-rows">
              {c.faq.map((f, i) => (
                <details key={i}>
                  <summary>
                    {f.q}
                    <Plus className="bp-faq__icon" aria-hidden="true" />
                  </summary>
                  <Paragraphs text={f.a} className="bp-paras" />
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Footer: one closing sentence, the ways to reach the brand beneath */}
      <footer className="bp-section bp-close">
        <div className="bp-container bp-grid">
          <div className="bp-close__statement">
            <h2 className="bp-statement">{c.contact.ctaTitle ?? "Bạn cần tư vấn thêm về răng sứ?"}</h2>
            <p className="bp-lead">{c.contact.ctaBody ?? `Liên hệ ${brand.name} để được hỗ trợ xác thực sản phẩm và tìm phòng khám, labo đối tác gần bạn.`}</p>
          </div>
          {contacts.length > 0 && (
            <dl className="bp-contacts">
              {contacts.map((ct) => (
                <div key={ct.label}>
                  <dt>{ct.label}</dt>
                  <dd>
                    {ct.href ? (
                      <a href={ct.href} target={ct.external ? "_blank" : undefined} rel={ct.external ? "noopener noreferrer" : undefined}>{ct.value}</a>
                    ) : (
                      ct.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          <div className="bp-colophon">
            <p>© {new Date().getFullYear()} {brand.name}. Nền tảng truy xuất nguồn gốc xuất xứ bởi Vtech Dental Supply.</p>
            {c.contact.credit && <p>{c.contact.credit}</p>}
            <p><a href="/lab" rel="nofollow" className="bp-link">Đăng nhập labo</a></p>
          </div>
        </div>
      </footer>
    </main>
  );
}

/** The first five case photographs get the large composition; any more follow in an even grid. */
const CASES_FEATURED = 5;

function Paragraphs({ text, className }: { text: string | null; className?: string }) {
  if (!text) return null;
  return (
    <div className={className}>
      {text.split(/\r?\n\s*\r?\n|\r?\n/).filter((p) => p.trim()).map((p, i) => <p key={i}>{p}</p>)}
    </div>
  );
}

function Img({ src, alt = "", className }: { src: string; alt?: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading="lazy" decoding="async" className={className} />;
}
