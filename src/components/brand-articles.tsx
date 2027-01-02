import type { Brand, BrandArticle } from "@prisma/client";
import { hasMaker, type LandingContent } from "@/server/landing-schema";
import type { ArticleSummary } from "@/server/services/brand-articles";
import { MastActions } from "@/components/brand-mast-actions";
import { LookupDialog } from "@/components/brand-lookup-dialog";
import { articleHeadings, parseArticle, parseInline, readingMinutes } from "@/lib/article-markup";
import "./brand-landing.css";

/** Article date as the reader in Vietnam expects it, e.g. 22/12/2026. */
export function articleDate(d: Date | string | null) {
  if (!d) return null;
  return new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(d));
}

/** Bold and links inside a line of article text. Site paths get the brand's prefix (`base`). */
function Inline({ text, base }: { text: string; base: string }) {
  return (
    <>
      {parseInline(text).map((t, i) => {
        if (t.type === "b") return <strong key={i}>{t.text}</strong>;
        if (t.type === "a") {
          return t.url.startsWith("/") ? (
            <a key={i} href={t.url.startsWith("/tai-lieu/") ? t.url : `${base}${t.url}`}>{t.text}</a>
          ) : (
            <a key={i} href={t.url} target="_blank" rel="noopener noreferrer">{t.text}</a>
          );
        }
        return t.text;
      })}
    </>
  );
}

/** Renders article markup (see lib/article-markup). Used on the public page and in the admin preview. */
export function ArticleBody({ body, base = "" }: { body: string; base?: string }) {
  const blocks = parseArticle(body);
  const ids = new Map(articleHeadings(blocks).map((h) => [h.index, h.id]));
  return (
    <div className="bp-prose">
      {blocks.map((b, i) => {
        if (b.type === "h") return <h2 key={i} id={ids.get(i)}>{b.text}</h2>;
        if (b.type === "h3") return <h3 key={i}>{b.text}</h3>;
        if (b.type === "ul") return <ul key={i}>{b.items.map((it, j) => <li key={j}><Inline text={it} base={base} /></li>)}</ul>;
        if (b.type === "table") {
          return (
            <div key={i} className="bp-table" role="region" aria-label={`Bảng: ${b.head.join(", ")}`} tabIndex={0}>
              <table>
                <thead><tr>{b.head.map((c, j) => <th key={j} scope="col"><Inline text={c} base={base} /></th>)}</tr></thead>
                <tbody>
                  {b.rows.map((r, j) => (
                    <tr key={j}>
                      {r.map((c, k) => (k === 0 ? <th key={k} scope="row"><Inline text={c} base={base} /></th> : <td key={k}><Inline text={c} base={base} /></td>))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        if (b.type === "img") {
          return (
            <figure key={i}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={b.url} alt={b.caption} loading="lazy" decoding="async" />
              {b.caption && <figcaption>{b.caption}</figcaption>}
            </figure>
          );
        }
        return <p key={i}><Inline text={b.text} base={base} /></p>;
      })}
    </div>
  );
}

/** Article teasers: cover, date, title, summary. `lead` sets the first one large. */
export function ArticleCards({ articles, base, lead = false, heading: H = "h3" }: { articles: ArticleSummary[]; base: string; lead?: boolean; heading?: "h2" | "h3" }) {
  return (
    <ul className={lead ? "bp-posts bp-posts--lead" : "bp-posts"} role="list">
      {articles.map((a) => (
        <li key={a.id}>
          <a href={`${base}/bai-viet/${a.slug}`} className="bp-post">
            <div className="bp-post__cover">
              {a.coverUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={a.coverUrl} alt="" loading="lazy" decoding="async" />
              ) : null}
            </div>
            <div className="bp-post__text">
              {a.publishedAt && <time className="bp-post__date" dateTime={new Date(a.publishedAt).toISOString()}>{articleDate(a.publishedAt)}</time>}
              <H>{a.title}</H>
              {a.excerpt && <p>{a.excerpt}</p>}
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}

function shellStyle(brand: Brand) {
  const paper = brand.accentColor && brand.accentColor.toLowerCase() !== "#f5f5f7" ? brand.accentColor : undefined;
  return {
    ["--bp-brand" as string]: brand.primaryColor,
    ["--bp-brand-2" as string]: brand.secondaryColor,
    ...(paper ? { ["--bp-paper-brand" as string]: paper } : {}),
  };
}

/** Masthead and footer around the article pages and the clinics' page, matching the brand page. */
export function ArticleShell({ brand, content: c, base, clinics = false, children }: { brand: Brand; content: LandingContent; base: string; clinics?: boolean; children: React.ReactNode }) {
  const home = base || "/";
  const logo = c.hero.logoUrl ?? brand.logoUrl;
  return (
    <main className={c.palette === "brand" ? "bp bp--brand" : "bp"} style={shellStyle(brand)}>
      <header className="bp-mast">
        <div className="bp-container bp-mast__bar">
          <nav className="bp-mast__links" aria-label="Điều hướng">
            <a href={home}>Trang chủ</a>
            <a href={`${base}/bai-viet`}>Bài viết</a>
          </nav>
          <a href={home} className="bp-mast__mark" aria-label={`${brand.name}, trang chủ`}>
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt={brand.name} />
            ) : (
              <span className="bp-mast__word">{brand.name}</span>
            )}
          </a>
          <MastActions clinics={clinics} />
        </div>
        <nav className="bp-container bp-mast__sub" aria-label="Điều hướng">
          <a href={home}>Trang chủ</a>
          <a href={`${base}/bai-viet`}>Bài viết</a>
        </nav>
      </header>
      {children}
      <LookupDialog prefix={brand.codePrefix} makerHref={hasMaker(c) ? `${base}/#bao-hanh-phoi` : null} />
      <footer className="bp-section--s bp-close">
        <div className="bp-container bp-grid">
          <div className="bp-colophon">
            <p>© {new Date().getFullYear()} {brand.name}. Nền tảng truy xuất nguồn gốc xuất xứ bởi Vtech Dental Supply.</p>
            {c.contact.credit && <p>{c.contact.credit}</p>}
          </div>
        </div>
      </footer>
    </main>
  );
}

export function ArticleListPage({ brand, content, base, articles, clinics }: { brand: Brand; content: LandingContent; base: string; articles: ArticleSummary[]; clinics?: boolean }) {
  return (
    <ArticleShell brand={brand} content={content} base={base} clinics={clinics}>
      <section className="bp-section" aria-labelledby="bp-posts-title">
        <div className="bp-container">
          <div className="bp-grid">
            <div className="bp-head">
              <h1 id="bp-posts-title" className="bp-page-title">{`Kiến thức răng sứ ${brand.name}`}</h1>
              <p className="bp-lead">Các dòng phôi, chi phí, cách chăm sóc và cách kiểm tra răng sứ chính hãng.</p>
            </div>
          </div>
          {articles.length ? <ArticleCards articles={articles} base={base} heading="h2" lead={articles.length > 3} /> : <p className="bp-lead bp-empty">Chưa có bài viết nào.</p>}
        </div>
      </section>
    </ArticleShell>
  );
}

export function ArticlePage({ brand, content, base, article, others = [], clinics }: {
  brand: Brand;
  content: LandingContent;
  base: string;
  article: BrandArticle;
  /** Other published articles, shown under this one. */
  others?: ArticleSummary[];
  clinics?: boolean;
}) {
  const date = articleDate(article.publishedAt);
  const updated = articleDate(article.updatedAt);
  const headings = articleHeadings(parseArticle(article.body));
  return (
    <ArticleShell brand={brand} content={content} base={base} clinics={clinics}>
      <article className="bp-section bp-article">
        <div className="bp-container">
          <header className="bp-article__head">
            <nav aria-label="Vị trí trang">
              <ol className="bp-crumbs">
                <li><a href={base || "/"}>{brand.name}</a></li>
                <li><a href={`${base}/bai-viet`}>Bài viết</a></li>
              </ol>
            </nav>
            <h1 className="bp-page-title">{article.title}</h1>
            <p className="bp-article__meta">
              <span>Vtech Dental Supply biên soạn</span>
              {date && <time dateTime={new Date(article.publishedAt!).toISOString()}>{date}</time>}
              {updated && updated !== date && <span>{`Cập nhật ${updated}`}</span>}
              <span>{`${readingMinutes(article.body)} phút đọc`}</span>
            </p>
            {article.excerpt && <p className="bp-lead bp-article__lead">{article.excerpt}</p>}
          </header>
          {article.coverUrl && (
            <figure className="bp-article__cover">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={article.coverUrl} alt={article.title} fetchPriority="high" />
            </figure>
          )}
          <div className={headings.length > 2 ? "bp-article__cols" : undefined}>
            {headings.length > 2 && (
              <nav className="bp-toc" aria-labelledby="bp-toc-title">
                <p id="bp-toc-title">Trong bài này</p>
                <ol>{headings.map((h) => <li key={h.id}><a href={`#${h.id}`}>{h.text}</a></li>)}</ol>
              </nav>
            )}
            <div className="bp-article__main">
              <ArticleBody body={article.body} base={base} />
              <p className="bp-article__note">Bài viết cung cấp thông tin tham khảo, không thay cho việc thăm khám. Bác sĩ nha khoa là người chọn vật liệu phù hợp với tình trạng răng của bạn.</p>
              <p className="bp-article__cta">
                <a href="#tra-cuu" className="bp-btn bp-btn--ink">Tra cứu răng sứ chính hãng</a>
              </p>
            </div>
          </div>
        </div>
      </article>
      {others.length > 0 && (
        <section className="bp-section--s bp-band" aria-labelledby="bp-more-title">
          <div className="bp-container">
            <h2 id="bp-more-title">Đọc tiếp</h2>
            <ArticleCards articles={others} base={base} />
          </div>
        </section>
      )}
    </ArticleShell>
  );
}
