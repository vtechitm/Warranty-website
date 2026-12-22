import type { Brand, BrandArticle } from "@prisma/client";
import type { LandingContent } from "@/server/landing-schema";
import type { ArticleSummary } from "@/server/services/brand-articles";
import { parseArticle, readingMinutes } from "@/lib/article-markup";
import "./brand-landing.css";

/** Article date as the reader in Vietnam expects it, e.g. 22/12/2026. */
export function articleDate(d: Date | string | null) {
  if (!d) return null;
  return new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(d));
}

/** Renders article markup (see lib/article-markup). Used on the public page and in the admin preview. */
export function ArticleBody({ body }: { body: string }) {
  return (
    <div className="bp-prose">
      {parseArticle(body).map((b, i) => {
        if (b.type === "h") return <h2 key={i}>{b.text}</h2>;
        if (b.type === "ul") return <ul key={i}>{b.items.map((it, j) => <li key={j}>{it}</li>)}</ul>;
        if (b.type === "img") {
          return (
            <figure key={i}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={b.url} alt={b.caption} loading="lazy" decoding="async" />
              {b.caption && <figcaption>{b.caption}</figcaption>}
            </figure>
          );
        }
        return <p key={i}>{b.text}</p>;
      })}
    </div>
  );
}

/** Article teasers: cover, date, title, summary. */
export function ArticleCards({ articles, base }: { articles: ArticleSummary[]; base: string }) {
  return (
    <ul className="bp-posts" role="list">
      {articles.map((a) => (
        <li key={a.id}>
          <a href={`${base}/bai-viet/${a.slug}`} className="bp-post">
            <div className="bp-post__cover">
              {a.coverUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={a.coverUrl} alt="" loading="lazy" decoding="async" />
              ) : null}
            </div>
            {a.publishedAt && <time className="bp-post__date" dateTime={new Date(a.publishedAt).toISOString()}>{articleDate(a.publishedAt)}</time>}
            <h3>{a.title}</h3>
            {a.excerpt && <p>{a.excerpt}</p>}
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

/** Masthead and footer around the article pages, matching the brand page. */
function ArticleShell({ brand, content: c, base, children }: { brand: Brand; content: LandingContent; base: string; children: React.ReactNode }) {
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
          <a href={`${base}/#tra-cuu`} className="bp-btn bp-mast__action">Tra cứu mã</a>
        </div>
        <nav className="bp-container bp-mast__sub" aria-label="Điều hướng">
          <a href={home}>Trang chủ</a>
          <a href={`${base}/bai-viet`}>Bài viết</a>
        </nav>
      </header>
      {children}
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

export function ArticleListPage({ brand, content, base, articles }: { brand: Brand; content: LandingContent; base: string; articles: ArticleSummary[] }) {
  return (
    <ArticleShell brand={brand} content={content} base={base}>
      <section className="bp-section" aria-labelledby="bp-posts-title">
        <div className="bp-container">
          <div className="bp-grid">
            <div className="bp-head">
              <h1 id="bp-posts-title" className="bp-page-title">Bài viết</h1>
              <p className="bp-lead">{`Tin tức và kiến thức răng sứ từ ${brand.name}.`}</p>
            </div>
          </div>
          {articles.length ? <ArticleCards articles={articles} base={base} /> : <p className="bp-lead bp-empty">Chưa có bài viết nào.</p>}
        </div>
      </section>
    </ArticleShell>
  );
}

export function ArticlePage({ brand, content, base, article }: { brand: Brand; content: LandingContent; base: string; article: BrandArticle }) {
  const date = articleDate(article.publishedAt);
  return (
    <ArticleShell brand={brand} content={content} base={base}>
      <article className="bp-section bp-article">
        <div className="bp-container">
          <a href={`${base}/bai-viet`} className="bp-link bp-small">Tất cả bài viết</a>
          <h1 className="bp-page-title">{article.title}</h1>
          <p className="bp-article__meta">
            {date && <time dateTime={new Date(article.publishedAt!).toISOString()}>{date}</time>}
            <span>{`${readingMinutes(article.body)} phút đọc`}</span>
          </p>
          {article.excerpt && <p className="bp-lead bp-article__lead">{article.excerpt}</p>}
          {article.coverUrl && (
            <figure className="bp-print bp-article__cover">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <div className="bp-print__mat"><img src={article.coverUrl} alt={article.title} /></div>
            </figure>
          )}
          <ArticleBody body={article.body} />
          <p className="bp-article__cta">
            <a href={`${base}/#tra-cuu`} className="bp-btn bp-btn--ink">Tra cứu răng sứ chính hãng</a>
          </p>
        </div>
      </article>
    </ArticleShell>
  );
}
