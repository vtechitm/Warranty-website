import type { LandingInput } from "../src/server/landing-schema";

/**
 * Ceramill (Amann Girrbach) brand page: starting content for the marketing team, who edit it afterwards in
 * Admin › Thương hiệu › Trang thương hiệu. Every figure below is taken from amanngirrbach.com (product pages for each
 * Zolid line, company footer), checked on 2026-12-22. The factory is named only as Europe (châu Âu), at the brand's request. Nothing here is invented: no testimonials, no partners.
 *
 * Image fields hold a key of CERAMILL_IMAGES; scripts/seed-ceramill.ts downloads each picture, stores it as a brand
 * asset and swaps the key for the stored URL.
 */

const AG = "https://www.amanngirrbach.com/en-gb/wp-content/uploads/sites/2";

/** Source pictures (Amann Girrbach AG). `width` is the size the seed script stores, as WebP. */
export const CERAMILL_IMAGES = {
  logo: { url: "https://www.amanngirrbach.com/en-gb/wp-content/themes/basalt-two-oh/public/images/icons/ag-logo.e43f64.svg", width: 760, format: "png" },
  // The three arcs at the left of the logo (35 of its 251 units), as a square for the browser tab.
  icon: { url: "https://www.amanngirrbach.com/en-gb/wp-content/themes/basalt-two-oh/public/images/icons/ag-logo.e43f64.svg", width: 192, format: "png", symbol: 35 / 251 },
  hero: { url: `${AG}/2026/09/zolid-lunaris-material-4.jpg`, width: 1200 },
  material: { url: `${AG}/2026/09/zolid-ht-white-material-1.jpg`, width: 900 },
  hq: { url: `${AG}/2026/06/amann-girrbach-headquarter-maeder-austria.jpg`, width: 1600 },
  og: { url: `${AG}/2026/09/zolid-lunaris-header.jpg`, width: 1200 },
  lunaris: { url: `${AG}/2026/06/zolid-lunaris.png`, width: 900 },
  bion: { url: `${AG}/2024/05/Ceramill-Zolid-Bion-98-Combi-Right.png`, width: 900 },
  fx: { url: `${AG}/2024/05/Ceramill-Zolid-FX-Multilayer-Group-Front.png`, width: 900 },
  preshades: { url: `${AG}/2024/05/Ceramill-Zolid-HT-Preshade-98-Combi-Right.png`, width: 900 },
  white: { url: `${AG}/2024/05/Ceramill-Zolid-HT-White-98-Combi-Right.png`, width: 900 },
  drs: { url: `${AG}/2026/10/zolid-drs.png`, width: 900 },
  zi: { url: `${AG}/2024/06/Ceramill-Zolid-ZI.png`, width: 900 },
  caseLunaris: { url: `${AG}/2026/10/zolid-lunaris-schauarbeit-1.jpg`, width: 800 },
  caseBion: { url: `${AG}/2026/10/zolid-bion-schauarbeit-1-schwarz.jpg`, width: 800 },
  caseFx: { url: `${AG}/2026/10/zolid-fx-multilayer-schauarbeit-1.jpg`, width: 800 },
  caseDrs: { url: `${AG}/2026/10/zolid-drs-schauarbeit-1.jpg`, width: 800 },
  casePreshades: { url: `${AG}/2026/10/zolid-ht-preshades-schauarbeit-1.jpg`, width: 800 },
} as const satisfies Record<string, { url: string; width: number; format?: "png"; symbol?: number }>;

export type CeramillImage = keyof typeof CERAMILL_IMAGES;

export const CERAMILL_BRAND = {
  slug: "ceramill",
  name: "Ceramill",
  codePrefix: "CE",
  tagline: "Răng sứ zirconia Ceramill Zolid, sản xuất tại châu Âu",
  // Amann Girrbach's own palette (amanngirrbach.com theme variables): intense blue, smart blue, cosy cashmere.
  primaryColor: "#002D5F",
  secondaryColor: "#005BA0",
  accentColor: "#F2E9DD",
  websiteUrl: "https://www.amanngirrbach.com",
};

/** Patient-facing copy: dental terms in plain Vietnamese, the origin given as Europe (châu Âu). */
export const CERAMILL_LANDING: LandingInput = {
  palette: "brand",
  seo: {
    title: "Răng sứ Ceramill Zolid: các dòng, tra cứu chính hãng",
    description: "Răng sứ Ceramill từ phôi zirconia Zolid sản xuất tại châu Âu. So sánh 7 dòng, xem ca phục hình thật và nhập mã trên thẻ để kiểm tra chính hãng.",
    ogImageUrl: "og",
    iconUrl: "icon",
  },
  hero: {
    logoUrl: "logo",
    eyebrow: "Phôi Zolid Lunaris, sản xuất tại châu Âu",
    title: "Hơn 90 năm tinh hoa nha khoa châu Âu",
    subtitle: "Răng sứ Ceramill Zolid đẹp tự nhiên và bền chắc. Nhập mã trên thẻ để xác thực chính hãng.",
    imageUrl: "hero",
  },
  range: {
    title: "Răng sứ Ceramill Zolid",
    lead: "Mỗi dòng phôi một thế mạnh riêng về độ bền, độ trong và màu sắc, để bác sĩ chọn đúng cho từng vị trí răng.",
  },
  products: [
    { name: "Zolid Lunaris", tagline: "Đẹp tự nhiên, độ bền 1.000 MPa", description: "Phôi đa lớp chuyển màu từ cổ răng đến rìa cắn như răng thật. 16 màu VITA và 5 màu trắng sáng (BL0 đến BL4), dùng cho cả răng cửa lẫn răng hàm.", imageUrl: "lunaris" },
    { name: "Zolid Bion", tagline: "Độ bền 1.100 MPa, trong như men răng", description: "Độ trong mờ tăng dần về phía rìa cắn cho nụ cười tự nhiên. Đủ chắc cho mão sứ và cầu răng sứ ở mọi vị trí trên cung hàm.", imageUrl: "bion" },
    { name: "Zolid FX Multilayer", tagline: "Trong mờ 49%, dành cho răng cửa", description: "Độ trong mờ cao nhất dòng Zolid, chuyển màu mềm giữa men, ngà và cổ răng. Lựa chọn cho mão sứ răng cửa đòi hỏi thẩm mỹ cao.", imageUrl: "fx" },
    { name: "Zolid HT+ Preshades", tagline: "Màu nhuộm sẵn, độ bền 1.000 MPa", description: "Phôi nhuộm sẵn theo 16 màu VITA, màu răng đồng đều và ổn định từ mão sứ đơn lẻ đến cầu răng nhiều đơn vị.", imageUrl: "preshades" },
    { name: "Zolid HT+ White", tagline: "Độ bền 1.100 MPa cho cầu răng dài", description: "Phôi trắng để kỹ thuật viên nhuộm màu riêng cho từng ca. Bờ viền sứ mảnh, phù hợp mão sứ và cầu răng dài.", imageUrl: "white" },
    { name: "Zolid DRS", tagline: "Răng sứ trong ngày", description: "Thiêu kết chỉ 20 phút với lò Therm CS, giúp mão sứ và cầu răng ngắn có thể hoàn tất ngay trong một buổi hẹn.", imageUrl: "drs" },
    { name: "Zolid ZI", tagline: "Độ bền 1.200 MPa, che màu cùi răng", description: "Độ bền cao nhất dòng Zolid và độ che phủ tốt, che được cùi răng nhiễm màu hoặc trụ kim loại bên dưới.", imageUrl: "zi" },
  ],
  gallery: {
    title: "Nụ cười thật từ phôi Zolid",
    items: [
      { imageUrl: "caseLunaris", caption: "Mão sứ răng cửa, Zolid Lunaris" },
      { imageUrl: "caseBion", caption: "Phục hình toàn hàm, Zolid Bion" },
      { imageUrl: "caseFx", caption: "Mão sứ răng hàm, Zolid FX Multilayer" },
      { imageUrl: "caseDrs", caption: "Mão sứ trong ngày, Zolid DRS" },
      { imageUrl: "casePreshades", caption: "Cầu răng toàn hàm, Zolid HT+ Preshades" },
    ],
  },
  steps: [
    { title: "Tìm mã trên thẻ", body: "Mã gồm 2 chữ cái và 8 chữ số, in trên thẻ bảo hành phòng khám trao cho bạn." },
    { title: "Nhập mã hoặc quét QR", body: "Nhập mã ở đầu trang này, hoặc quét mã QR trên thẻ bằng điện thoại." },
    { title: "Xem nguồn gốc răng sứ", body: "Dòng phôi Ceramill Zolid, xuất xứ và labo chế tác được Vtech xác nhận." },
    { title: "Liên hệ khi cần bảo hành", body: "Bảo hành do labo chế tác cung cấp. Vui lòng liên hệ phòng khám đã gắn răng cho bạn." },
  ],
  story: {
    title: "Từ năm 1936, kiến tạo những nụ cười",
    body:
      "Amann Girrbach phát triển vật liệu và thiết bị nha khoa từ năm 1936. Hệ thống Ceramill khép kín cả quy trình làm răng sứ: thiết kế trên máy tính (CAD/CAM), phay, thiêu kết và hoàn thiện.\n" +
      "Phôi Zolid được sản xuất tại châu Âu theo tiêu chuẩn vật liệu y tế CE. Răng sứ zirconia không có sườn kim loại, lành tính với nướu và giữ màu ổn định theo thời gian.",
    imageUrl: "material",
  },
  origin: {
    title: "Sản xuất tại châu Âu",
    body:
      "Phôi Ceramill Zolid được sản xuất tại nhà máy của Amann Girrbach ở châu Âu và mang dấu chứng nhận CE dành cho vật liệu y tế.\n" +
      "Mỗi răng sứ làm từ phôi Ceramill đi kèm một mã riêng, để bạn tự kiểm tra nguồn gốc phôi và labo đã chế tác.",
    imageUrl: "hq",
    highlights: [
      { value: "1936", label: "năm Amann Girrbach thành lập" },
      { value: "1.200 MPa", label: "độ bền uốn cao nhất dòng Zolid (Zolid ZI)" },
      { value: "16", label: "màu răng chuẩn VITA trên các dòng nhuộm màu" },
      { value: "20 phút", label: "thiêu kết răng sứ trong ngày (Zolid DRS)" },
    ],
    certificates: [{ name: "CE 0123, in trên từng phôi" }],
  },
  warranty: {
    title: "Bảo hành răng sứ",
    body: "Vtech xác nhận nguồn gốc phôi. Labo và phòng khám chịu trách nhiệm về răng sứ đã gắn cho bạn.",
  },
  // From the maker's flyer AG9019 (Zolid 10-year warranty): the beneficiary is the lab or dentist, never the patient;
  // section 7 lists 64 countries, Vietnam among them; section 2 lists 8 blanks. Vietnamese copy in public/tai-lieu.
  maker: {
    title: "Phôi Zolid được hãng bảo hành 10 năm tại 64 quốc gia",
    body:
      "Amann Girrbach, hãng sản xuất phôi Zolid tại châu Âu, có chương trình bảo hành toàn cầu cho răng sứ làm từ phôi chính hãng. Việt Nam nằm trong danh sách áp dụng.\n" +
      "Nếu răng sứ gãy vỡ do vật liệu sau khi gắn, labo hoặc nha sĩ có thể yêu cầu hãng bồi hoàn hoặc đổi phôi, theo điều kiện của hãng.",
    highlights: [
      { value: "10 năm", label: "bảo hành vật liệu từ hãng" },
      { value: "64", label: "quốc gia, có Việt Nam" },
      { value: "8", label: "dòng phôi được bảo hành" },
    ],
    note: "Bảo hành này dành cho labo và nha sĩ. Bệnh nhân không yêu cầu trực tiếp với hãng: khi răng sứ có vấn đề, hãy liên hệ phòng khám đã gắn răng cho bạn.",
    lookupTitle: "Tra cứu bảo hành theo mã phôi",
    lookupUrl: "https://www.amanngirrbach.com/zolid-certificate/",
    steps: [
      "Tìm mã HIBC trên nhãn phôi, bắt đầu bằng dấu +. Bệnh nhân có thể hỏi phòng khám hoặc labo.",
      "Nhập mã vào ô HIBC Code và e-mail của bạn vào ô Email Address.",
      "Bấm Generate Certificate để tải giấy chứng nhận bảo hành của hãng (PDF).",
    ],
    documents: [
      { label: "Tải điều kiện bảo hành (tiếng Việt)", url: "/tai-lieu/bao-hanh-10-nam-zolid.pdf" },
      { label: "Bản gốc tiếng Anh của hãng", url: "https://www.amanngirrbach.com/zolid-certificate/wp-content/uploads/sites/2/2026/11/Zolid-10-Jahre-Garantie_Flyer_A4h_AG9019_v01_EN_1026.pdf" },
    ],
  },
  care: [
    "Chải răng 2 lần mỗi ngày bằng bàn chải lông mềm và kem đánh răng không chứa hạt mài.",
    "Dùng chỉ nha khoa hoặc tăm nước để làm sạch kẽ răng và chân răng sứ.",
    "Tránh cắn vật quá cứng như đá lạnh, xương, vỏ cua; không dùng răng để mở nắp chai.",
    "Nếu răng sứ có cảm giác cộm, ê buốt hoặc lung lay, hãy đến phòng khám kiểm tra sớm.",
    "Khám răng định kỳ 6 tháng một lần.",
  ],
  faq: [
    { q: "Làm sao biết răng sứ của tôi dùng phôi Ceramill chính hãng?", a: "Nhập mã in trên thẻ đi kèm răng sứ. Trang kết quả hiển thị dòng phôi, labo chế tác và thời hạn bảo hành do labo cung cấp." },
    { q: "Răng sứ zirconia có bị đen viền nướu không?", a: "Không. Răng sứ zirconia là sứ toàn phần, không có sườn kim loại nên không gây đen viền nướu như răng sứ kim loại." },
    { q: "Răng sứ Ceramill Zolid có bền không?", a: "Phôi Zolid có độ bền uốn từ 700 đến 1.200 MPa tuỳ dòng, đủ chịu lực nhai cho cả răng cửa và răng hàm khi được chế tác và gắn đúng kỹ thuật." },
    { q: "Mất thẻ thì tra cứu thế nào?", a: "Liên hệ phòng khám đã gắn răng để được cung cấp lại mã của răng sứ." },
    { q: "Phôi Ceramill Zolid có được bảo hành toàn cầu không?", a: "Có. Amann Girrbach bảo hành vật liệu 10 năm cho răng sứ làm từ phôi Zolid tại 64 quốc gia, có Việt Nam. Người được bảo hành là labo hoặc nha sĩ đã làm răng, không phải bệnh nhân. Khi răng sứ có vấn đề, bạn liên hệ phòng khám đã gắn răng." },
    { q: "Ai chịu trách nhiệm bảo hành?", a: "Labo chế tác cung cấp bảo hành, thời hạn hiển thị khi bạn tra cứu mã. Vtech xác nhận nguồn gốc phôi." },
  ],
  contact: {
    ctaTitle: "Sẵn sàng cho nụ cười chuẩn châu Âu?",
    ctaBody: "Liên hệ để được tư vấn răng sứ Ceramill và tìm phòng khám, labo dùng phôi chính hãng gần bạn.",
    credit: "Ceramill và Zolid là nhãn hiệu của Amann Girrbach AG. Ảnh sản phẩm, nhà máy và ca phục hình: Amann Girrbach AG.",
  },
};
