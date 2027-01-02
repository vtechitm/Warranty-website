import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { publicBrand, redirectToPrimaryDomain } from "@/server/services/brand-public";
import { programRunsFor, requireProgram, REWARD_BRAND_SLUG } from "@/server/services/reward-program";
import { listGifts } from "@/server/services/reward-redemptions";
import { getClinic } from "@/server/auth/clinic-session";
import { brandPageMetadata } from "@/lib/brand-metadata";
import { ArticleShell } from "@/components/brand-articles";

/** Shared by /b/{slug}/nha-khoa and /nha-khoa on the brand's own domain. Null while the programme is off. */
async function pageFor(slug?: string) {
  const page = await publicBrand(slug ? { slug } : { host: (await headers()).get("host") });
  return page && (await programRunsFor(page.brand.id)) ? page : null;
}

export async function clinicPublicMetadata(slug?: string): Promise<Metadata> {
  const page = await pageFor(slug);
  if (!page) return {};
  return brandPageMetadata({
    brand: page.brand, site: page.site, path: "/nha-khoa", title: `Tích điểm nha khoa ${page.brand.name}`,
    description: `Chương trình dành cho nha khoa dùng răng sứ ${page.brand.name}: tích điểm từ thẻ bảo hành đã kích hoạt, đặt răng với labo và đổi quà.`,
    image: page.content.seo.ogImageUrl, icon: page.content.seo.iconUrl,
  });
}

const STEPS = [
  ["Đăng ký bằng số điện thoại", "Xác thực số điện thoại, nhập tên nha khoa và địa chỉ nhận quà. Dùng được ngay."],
  ["Quét thẻ bảo hành hoặc đặt răng", "Quét thẻ của ca đã được labo kích hoạt, hoặc đặt răng với labo ngay trên trang này."],
  ["Đổi quà", "Điểm dùng được sau thời gian chờ. Vtech kiểm tra yêu cầu rồi giao quà tới nha khoa."],
];

export async function renderClinicPublic(slug?: string) {
  const host = (await headers()).get("host");
  if (!slug) await redirectToPrimaryDomain(host, "/nha-khoa");
  const page = await pageFor(slug);
  if (!page) {
    // The platform's own address has no brand: send it to the brand's page there.
    if (!slug && !(await publicBrand({ host })) && (await requireProgram().catch(() => null))) redirect(`/b/${REWARD_BRAND_SLUG}/nha-khoa`);
    notFound();
  }
  const [gifts, clinic] = await Promise.all([listGifts(), getClinic()]);
  return (
    <ArticleShell brand={page.brand} content={page.content} base={page.base} clinics>
      <section className="bp-section" aria-labelledby="bp-clinic-title">
        <div className="bp-container">
          <div className="bp-grid">
            <div className="bp-head">
              <h1 id="bp-clinic-title" className="bp-page-title">Tích điểm nha khoa {page.brand.name}</h1>
              <p className="bp-lead">Dành cho nha khoa có ca răng {page.brand.name} đã được labo kích hoạt thẻ bảo hành.</p>
              <div className="bp-clinic__actions">
                {clinic ? (
                  <a className="bp-btn bp-btn--ink" href="/nha-khoa/cua-toi">Vào khu nha khoa</a>
                ) : (
                  <a className="bp-btn bp-btn--ink" href="/nha-khoa/dang-nhap">Đăng nhập hoặc đăng ký</a>
                )}
                <a className="bp-link" href="/nha-khoa/dieu-khoan">Điều khoản chương trình</a>
              </div>
            </div>
          </div>
          <ol className="bp-clinic__steps">
            {STEPS.map(([title, body]) => <li key={title}><h2>{title}</h2><p>{body}</p></li>)}
          </ol>
          {gifts.length > 0 && (
            <>
              <h2 className="bp-clinic__gifts-title">Quà trong chương trình</h2>
              <ul className="bp-clinic__gifts">
                {gifts.map((g) => (
                  <li key={g.id}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {g.imageUrl ? <img src={g.imageUrl} alt="" loading="lazy" /> : gifts.some((x) => x.imageUrl) && <div className="bp-clinic__noimg" aria-hidden="true" />}
                    <h3>{g.name}</h3>
                    {g.description && <p>{g.description}</p>}
                  </li>
                ))}
              </ul>
              <p className="bp-small bp-clinic__note">Số điểm của từng món quà hiện sau khi đăng nhập. Không đổi điểm ra tiền mặt.</p>
            </>
          )}
        </div>
      </section>
    </ArticleShell>
  );
}
