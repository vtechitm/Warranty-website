# Brief media — Trang thương hiệu

Bản brief đầy đủ để gửi bộ phận media (chia sẻ được, chỉnh sửa và bình luận trực tiếp):
**https://claude.ai/artifact/AbX5kaygpYMA39zDRqZ3Ch**

Nội dung: cách làm, quy định chung, bảng nội dung chữ cho 11 phần (giới hạn ký tự), bảng ảnh (kích thước),
thông tin thương hiệu chung, cách bàn giao và checklist.

## Cho lập trình viên

- Nguồn chuẩn của mọi giới hạn ký tự / số mục: `src/server/landing-schema.ts` (`landingSchema`, `LANDING_LIMITS`).
  Đổi giới hạn ở đó thì cập nhật brief tương ứng.
- Form nhập: `/admin/brands/{id}/landing` (`src/app/admin/brands/[id]/landing/landing-editor.tsx`).
- Trang công khai: tên miền đã xác minh của thương hiệu (`/`) hoặc `/b/{slug}` (`src/components/brand-landing.tsx`).
- Ảnh: `POST /api/v1/brands/{id}/assets` (JPG/PNG/WebP ≤ 5 MB, kiểm tra theo nội dung tệp) → phục vụ công khai tại
  `/api/v1/brand-assets/{brandId}/{uuid}.{ext}` (cache 1 năm).
- Nội dung mẫu cho Origin (demo): `prisma/demo-landing.ts`.
- Nội dung Ceramill (Amann Girrbach) và script nạp ảnh: `prisma/ceramill-landing.ts`,
  `npx tsx --env-file=.env scripts/seed-ceramill.ts [--force]`.

## Thay đổi từ giao diện Atelier (2026-12-22), cần cập nhật vào bản brief chia sẻ

- Ảnh đầu trang đổi sang **ảnh dọc 4:5, tối thiểu 1200×1500** (trước là ảnh ngang). Ảnh điện thoại tuỳ chọn 1080×1350.
  Dòng "chú thích nhỏ" giờ là chú thích dưới ảnh chính (ví dụ "Phôi Zolid Lunaris, sản xuất tại Áo").
- Sản phẩm: tối đa **8** dòng (trước là 6). Ảnh sản phẩm nên là PNG nền trong suốt, vuông, ≥ 900 px.
  "Mô tả ngắn" hiển thị như dòng thông số (ví dụ "1.000 MPa, trong mờ 46%").
- Phần mới **Ca phục hình thật** (giữa Sản phẩm và Câu chuyện): tiêu đề ≤ 90 ký tự, tối đa **12** ảnh dọc 2:3
  (≥ 800×1200, nền tối đẹp nhất), mỗi ảnh một chú thích ≤ 80 ký tự. 5 ảnh đầu hiển thị lớn (ảnh số 1 lớn nhất), các ảnh sau xếp lưới.
  Trong form có ô kéo thả để tải nhiều ảnh một lần và mũi tên để đổi thứ tự.
- Phần Liên hệ có thêm ô **Ghi nguồn ảnh** (≤ 160 ký tự) ở chân trang.
- Màu: "Màu nhấn" (accentColor) của thương hiệu làm màu nền giấy nếu khác mặc định; "Màu chính" là màu điểm nhấn.
- Dải sản phẩm có **tiêu đề mục** (≤ 90 ký tự) và **câu giới thiệu** (≤ 220 ký tự) riêng.
- **Bài viết** (Admin › Thương hiệu › Bài viết): tiêu đề ≤ 120 ký tự, tóm tắt ≤ 300 ký tự, ảnh bìa ngang 3:2
  (1500×1000), nội dung ≤ 30.000 ký tự. Trang thương hiệu hiện 3 bài mới nhất; danh sách đầy đủ ở `/bai-viet`
  (tên miền thương hiệu) hoặc `/b/{slug}/bai-viet`. Cách trình bày nội dung: `src/lib/article-markup.ts`.

- Phần mới **Bảo hành của hãng phôi** (giữa Các bước xác thực và Bảo hành): tiêu đề ≤ 90, nội dung ≤ 1.500, lưu ý ≤ 400,
  tối đa 3 số liệu, 5 bước tra cứu (≤ 200 mỗi bước), 4 tài liệu. Trang tra cứu của hãng chỉ nhúng được khi tên miền có trong
  `EMBEDDABLE_HOSTS` (`landing-schema.ts`) và `frame-src` (`next.config.ts`); hãng khác chỉ hiện link.
  Tệp PDF đi kèm ứng dụng đặt ở `public/tai-lieu/` (địa chỉ `/tai-lieu/<tên>.pdf`).

- **Ảnh bìa** (2026-12-29): đầu trang giờ là dải ảnh bìa tự chuyển sau mỗi 6 giây, tối đa **8** ảnh, media thiết kế trọn cả chữ
  lẫn hình. Ảnh máy tính **1920×800** (12:5), ảnh điện thoại **1080×1350** (4:5, nên có vì ảnh ngang thu nhỏ rất khó đọc chữ).
  Các ảnh cùng một kích thước, vì ảnh đầu tiên quyết định chiều cao khung và ảnh khác tỉ lệ sẽ bị cắt mép.
  Chừa trống khoảng 80 px dưới cùng ảnh máy tính cho nút chuyển ảnh. Mỗi ảnh kèm một câu mô tả nội dung (≤ 120 ký tự).
  Khi chưa có ảnh bìa, trang vẫn hiện tiêu đề, mô tả và ảnh chính dọc như trước. "Tiêu đề trang" luôn cần có (Google đọc dòng này).
- Ô **Tra cứu nguồn gốc** không còn nằm ở đầu trang, chỉ mở ra khi khách bấm **Tra cứu mã** hoặc một link tới `/#tra-cuu`.

## SEO (tự động) và cách viết bài

- Hệ thống tự tạo: địa chỉ chuẩn (canonical) về tên miền chính, `/sitemap.xml`, `/robots.txt`, dữ liệu có cấu trúc
  (bài viết, hỏi đáp, đường dẫn), ảnh chia sẻ, icon tab. Tên miền phụ (www) tự chuyển về tên miền chính.
- Tiêu đề bài nên ≤ 60 ký tự và có từ khoá chính; tóm tắt 140–160 ký tự (hiện trên Google).
- Trong nội dung: `## Mục`, `### Mục nhỏ`, `- ý`, `**in đậm**`, `[chữ](/bai-viet/duong-dan)`, bảng `| cột | cột |`.
  Mục `##` tự vào mục lục. Mỗi bài nên có 2–4 liên kết tới bài khác và ghi nguồn cho số liệu.
- 8 bài khởi đầu của Ceramill: `prisma/ceramill-articles.ts`, nạp bằng `scripts/seed-ceramill-articles.ts`
  (không ghi đè bài đã có, trừ khi thêm `--force`).
- Icon trên tab trình duyệt: ảnh vuông, PNG nền trong, từ 192×192, chỉ gồm biểu tượng (không kèm chữ vì tab rất nhỏ).
  Tải lên ở mục SEO của trang thương hiệu. Bỏ trống thì hệ thống vẽ chữ cái đầu của tên thương hiệu.
