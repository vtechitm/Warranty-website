import { z } from "zod";

/**
 * Content model of a brand's public page (stored in `Brand.landingConfig`). Every limit here is also written in the
 * media brief (docs/BRIEF-MEDIA-TRANG-THUONG-HIEU.md) — keep them in sync. All sections are optional; empty
 * sections are hidden, and the verification steps fall back to platform defaults.
 */

export const text = (max: number) => z.string().trim().max(max, `Tối đa ${max} ký tự`).optional().nullable().transform((v) => (v ? v : null));
export const requiredText = (max: number) => z.string().trim().min(1, "Bắt buộc").max(max, `Tối đa ${max} ký tự`);

/** Uploaded asset (/api/v1/brand-assets/…) or an absolute https URL. */
export const imageUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^https:\/\/\S+$/.test(v) || /^\/api\/v1\/brand-assets\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp)$/.test(v), "Ảnh phải được tải lên hệ thống hoặc là link https")
  .optional()
  .nullable()
  .transform((v) => (v ? v : null));
const httpsUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^https:\/\/\S+$/.test(v), "Link phải bắt đầu bằng https://")
  .optional()
  .nullable()
  .transform((v) => (v ? v : null));

/** A document visitors download: an https link, or a file shipped with the app in public/tai-lieu. */
const documentUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => /^https:\/\/\S+$/.test(v) || /^\/tai-lieu\/[a-z0-9-]+\.pdf$/.test(v), "Link phải bắt đầu bằng https://");

/** Makers whose lookup page may be shown inside the brand page; others get a button. Keep in step with frame-src in next.config.ts. */
export const EMBEDDABLE_HOSTS = ["www.amanngirrbach.com"];

export const LANDING_LIMITS = {
  covers: 8, products: 8, gallery: 12, highlights: 4, certificates: 8, steps: 6, care: 8, testimonials: 9, partners: 24, faq: 12, makerSteps: 5, documents: 4,
} as const;

export const LANDING_PALETTES = ["atelier", "brand"] as const;

export const landingSchema = z.object({
  /** atelier: limewash paper with the brand colour as a small signal. brand: white page in the brand's own colours. */
  palette: z.enum(LANDING_PALETTES).default("atelier"),
  /** iconUrl: square picture for the browser tab and Google results; without it the brand initial is drawn. */
  seo: z.object({ title: text(70), description: text(160), ogImageUrl: imageUrl, iconUrl: imageUrl }).default({}),
  /** Heading over the product rail. */
  range: z.object({ title: text(90), lead: text(220) }).default({}),
  hero: z
    .object({
      logoUrl: imageUrl,
      /** Designed banners that fill the top of the page and take turns. Without any, the title, subtitle and `imageUrl` are shown instead. */
      covers: z.array(z.object({ imageUrl, mobileImageUrl: imageUrl, alt: text(120) })).max(LANDING_LIMITS.covers).default([]),
      eyebrow: text(40),
      title: text(90),
      subtitle: text(220),
      imageUrl,
      mobileImageUrl: imageUrl,
    })
    .default({}),
  story: z.object({ title: text(90), body: text(1500), imageUrl }).default({}),
  origin: z
    .object({
      title: text(90),
      body: text(1500),
      imageUrl,
      highlights: z.array(z.object({ value: requiredText(12), label: requiredText(60) })).max(LANDING_LIMITS.highlights).default([]),
      certificates: z.array(z.object({ name: requiredText(60), imageUrl })).max(LANDING_LIMITS.certificates).default([]),
    })
    .default({}),
  products: z.array(z.object({ name: requiredText(60), tagline: text(80), description: text(300), imageUrl })).max(LANDING_LIMITS.products).default([]),
  gallery: z
    .object({ title: text(90), items: z.array(z.object({ imageUrl, caption: text(80) })).max(LANDING_LIMITS.gallery).default([]) })
    .default({}),
  warranty: z.object({ title: text(90), body: text(3000) }).default({}),
  /** The blank maker's own warranty (separate from the lab's): what it is, the maker's lookup page, documents to download. */
  maker: z
    .object({
      title: text(90),
      body: text(1500),
      highlights: z.array(z.object({ value: requiredText(12), label: requiredText(60) })).max(3).default([]),
      lookupTitle: text(90),
      lookupUrl: httpsUrl,
      steps: z.array(requiredText(200)).max(LANDING_LIMITS.makerSteps).default([]),
      note: text(400),
      documents: z.array(z.object({ label: requiredText(80), url: documentUrl })).max(LANDING_LIMITS.documents).default([]),
    })
    .default({}),
  steps: z.array(z.object({ title: requiredText(60), body: text(200) })).max(LANDING_LIMITS.steps).default([]),
  care: z.array(requiredText(200)).max(LANDING_LIMITS.care).default([]),
  testimonials: z.array(z.object({ quote: requiredText(300), name: requiredText(60), meta: text(60), avatarUrl: imageUrl })).max(LANDING_LIMITS.testimonials).default([]),
  partners: z.array(z.object({ name: requiredText(60), logoUrl: imageUrl, url: httpsUrl })).max(LANDING_LIMITS.partners).default([]),
  faq: z.array(z.object({ q: requiredText(150), a: requiredText(1000) })).max(LANDING_LIMITS.faq).default([]),
  contact: z.object({ ctaTitle: text(90), ctaBody: text(200), address: text(200), zaloUrl: httpsUrl, facebookUrl: httpsUrl, credit: text(160) }).default({}),
});

export type LandingContent = z.infer<typeof landingSchema>;
export type LandingInput = z.input<typeof landingSchema>;

/** Platform default for "how to verify" when the brand has not written its own steps. */
export const DEFAULT_STEPS: LandingContent["steps"] = [
  { title: "Quét mã QR hoặc nhập mã", body: "Mã in trên thẻ đi kèm phục hình (2 chữ cái + 8 chữ số)." },
  { title: "Xem nguồn gốc xuất xứ", body: "Phôi chính hãng, thương hiệu, xuất xứ và labo chế tác được Vtech xác nhận." },
  { title: "Xem hồ sơ của bạn", body: "Nhập mã xác thực in trên chứng nhận để xem thông tin phục hình cá nhân." },
  { title: "Liên hệ khi cần bảo hành", body: "Bảo hành do labo chế tác cung cấp — liên hệ phòng khám đã lắp để được hỗ trợ." },
];

/** True when the maker's lookup page may be framed on the brand page. */
export function isEmbeddable(url: string) {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && EMBEDDABLE_HOSTS.includes(u.host);
  } catch {
    return false;
  }
}

/** Whether the page has a section about the blank maker's own warranty (#bao-hanh-phoi). */
export const hasMaker = ({ maker }: LandingContent) => Boolean(maker.title || maker.body || maker.lookupUrl);

export type Cover = { imageUrl: string; mobileImageUrl: string | null; alt: string | null };

/** The banners that have a picture, in the order visitors see them. */
export function coversOf(c: LandingContent): Cover[] {
  return c.hero.covers.filter((x): x is Cover => Boolean(x.imageUrl));
}

/** Parses stored JSON leniently: invalid or legacy content falls back to empty sections instead of breaking the page. */
export function parseLanding(raw: unknown): LandingContent {
  const r = landingSchema.safeParse(raw ?? {});
  return r.success ? r.data : landingSchema.parse({});
}
