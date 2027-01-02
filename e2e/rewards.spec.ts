import { createHmac } from "node:crypto";
import { expect, test, type Browser, type Page } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { loadEnv } from "vite";

/**
 * Clinic rewards, on phones 360 px wide: off → nothing to see; Vtech configures and switches on → clinics register,
 * scan and order → the lab activates from the order → points → gift → Vtech reviews. Data comes from rewards-seed.ts.
 */
const env = loadEnv("e2e", process.cwd(), "");
const ADMIN = { email: env.SEED_ADMIN_EMAIL ?? "admin@vtech.local", password: env.SEED_ADMIN_PASSWORD ?? "" };
const LAB = { email: "lab-a@vtech.local", password: env.SEED_LAB_PASSWORD ?? "" };
const PATIENT = /Bệnh Nhân Bí Mật|Nguyễn Thị Kín|0933\s?444\s?555|0944\s?555\s?666/;
const PHONE = { viewport: { width: 360, height: 740 } };

test.describe.configure({ mode: "serial" });
test.use({ actionTimeout: 15_000, navigationTimeout: 60_000 });
let db: PrismaClient;
let cards: string[];
test.beforeAll(async () => {
  db = new PrismaClient({ datasourceUrl: process.env.E2E_DATABASE_URL_RESOLVED });
  cards = (await db.warrantyCode.findMany({ where: { product: { sku: "ZOLID" } }, orderBy: { serial: "asc" } })).map((c) => c.code);
});
test.afterAll(() => db.$disconnect());

async function portal(browser: Browser, user: typeof ADMIN, options = {}) {
  const page = await (await browser.newContext(options)).newPage();
  await page.goto("/login");
  await page.getByLabel("Email").fill(user.email);
  await page.getByLabel("Mật khẩu").fill(user.password);
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  await expect(page).toHaveURL(/\/(admin|lab)$/);
  return page;
}

/** Codes are stored hashed only; the test database lets us try all of them. */
async function lastOtp() {
  const c = await db.clinicOtpChallenge.findFirstOrThrow({ orderBy: { createdAt: "desc" } });
  for (let i = 0; i < 1_000_000; i++) {
    const otp = String(i).padStart(6, "0");
    if (createHmac("sha256", env.HASH_PEPPER).update(`clinic-otp:${c.id}:${otp}`).digest("hex") === c.codeHash) return otp;
  }
  throw new Error("code not found");
}

async function register(browser: Browser, phone: string, name: string) {
  const page = await (await browser.newContext(PHONE)).newPage();
  await page.goto("/nha-khoa/cua-toi/quet");
  await expect(page).toHaveURL(/\/nha-khoa\/dang-nhap\?next=/);
  await page.getByLabel("Số điện thoại").fill(phone);
  await page.getByRole("button", { name: "Gửi mã xác thực" }).click();
  await expect(page.getByText("chưa gửi tin nhắn thật")).toBeVisible();
  await page.getByLabel("Mã xác thực").fill(await lastOtp());
  await page.getByRole("button", { name: "Tiếp tục" }).click();
  await page.getByLabel("Tên nha khoa").fill(name);
  await page.getByLabel("Người liên hệ").fill("Chị Hoa");
  await page.getByLabel("Địa chỉ nhận quà").fill("12 Lê Lợi, Quận 1, TP.HCM");
  await page.getByRole("checkbox").check();
  return page;
}

async function check(page: Page, code: string) {
  await page.goto("/nha-khoa/cua-toi/quet");
  await page.getByRole("button", { name: "Nhập mã" }).click();
  await page.getByLabel("Mã trên thẻ").fill(code.toLowerCase());
  await page.getByRole("button", { name: "Kiểm tra thẻ" }).click();
}

test("clinic rewards from switch-off to delivered gift", async ({ browser }, info) => {
  test.setTimeout(600_000);
  const shot = async (page: Page, name: string, full = true) => {
    await page.addStyleTag({ content: "nextjs-portal { display: none }" });
    await page.screenshot({ path: info.outputPath(`${name}.png`), fullPage: full });
  };
  /** No sideways scroll, and a picture for the report. */
  const phoneShot = async (page: Page, name: string) => {
    await page.waitForLoadState("networkidle");
    expect(await page.evaluate(() => document.documentElement.scrollWidth), name).toBeLessThanOrEqual(360);
    await shot(page, name);
  };

  // ── Off: nothing to see, nothing to call ──
  const visitor = await (await browser.newContext(PHONE)).newPage();
  for (const path of ["/nha-khoa", "/b/ceramill/nha-khoa", "/nha-khoa/dang-nhap", "/nha-khoa/cua-toi", "/nha-khoa/dieu-khoan"]) expect((await visitor.goto(path))!.status(), path).toBe(404);
  expect((await visitor.request.get("/api/v1/clinic/me")).status()).toBe(404);
  await visitor.goto("/b/ceramill");
  await expect(visitor.locator(".bp-mast").getByRole("link", { name: "Đăng nhập nha khoa" })).toHaveCount(0);
  const lab = await portal(browser, LAB, PHONE);
  await expect(lab.getByRole("link", { name: "Đơn răng" })).toHaveCount(0);
  expect((await lab.goto("/lab/orders"))!.status()).toBe(404);

  // ── Vtech configures and switches on ──
  const admin = await portal(browser, ADMIN);
  await admin.goto("/admin/rewards");
  await expect(admin.getByText("Chương trình đang tắt")).toBeVisible();
  await admin.getByRole("button", { name: "Thêm mức điểm" }).click();
  await admin.locator('select[name="productId"]').selectOption({ index: 0 });
  await admin.locator('input[name="pointsPerTooth"]').fill("10");
  await admin.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(admin.locator("tr", { hasText: "Zolid Gen-X" })).toContainText("10");
  const today = new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10);
  await admin.locator('input[name="claimFrom"]').fill(today);
  await admin.locator('input[name="waitDays"]').fill("0");
  await admin.locator('input[name="termsVersion"]').fill("thu-1");
  await admin.locator('textarea[name="termsBody"]').fill("Điều khoản thử nghiệm.\nKhông đổi điểm ra tiền mặt.");
  await admin.getByRole("checkbox", { name: "Bật chương trình cho nha khoa và labo" }).check();
  await expect(admin.getByRole("button", { name: "Lưu cấu hình" })).toBeDisabled();
  await admin.getByRole("checkbox", { name: /Luật sư đã xem/ }).check();
  await admin.getByRole("button", { name: "Lưu cấu hình" }).click();
  await expect(admin.getByText("Đã lưu cấu hình.")).toBeVisible();
  await expect(admin.getByText("chưa gửi tin nhắn thật")).toBeVisible();
  await admin.waitForLoadState("networkidle");
  await shot(admin, "admin-1-cau-hinh");
  await admin.goto("/admin/rewards/gifts");
  await admin.getByRole("button", { name: "Thêm quà" }).click();
  await admin.locator('input[name="name"]').fill("Bộ so màu răng");
  await admin.locator('textarea[name="description"]').fill("Dùng tại ghế");
  await admin.locator('input[name="pointsCost"]').fill("40");
  await admin.locator('input[name="stock"]').fill("1");
  await admin.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(admin.locator("tr", { hasText: "Bộ so màu răng" })).toBeVisible();

  // ── Public page: gifts without points; the button beside the lab's sign-in ──
  await visitor.goto("/b/ceramill");
  await visitor.waitForLoadState("networkidle");
  expect(await visitor.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  const mast = visitor.locator(".bp-mast");
  await expect(mast.getByRole("link", { name: "Đăng nhập labo" })).toBeVisible();
  await shot(visitor, "cong-khai-1-dau-trang", false);
  // One row, inside the page, at every width around the breakpoints.
  for (const width of [320, 360, 481, 640, 641, 768, 1024, 1089, 1280]) {
    await visitor.setViewportSize({ width, height: 740 });
    const row = await visitor.evaluate(() => {
      const items = [...document.querySelectorAll(".bp-mast__actions > a")].map((a) => a.getBoundingClientRect());
      const left = [...document.querySelectorAll(".bp-mast__mark, .bp-mast__links")].map((e) => e.getBoundingClientRect().right);
      return { page: document.documentElement.scrollWidth, tops: new Set(items.map((r) => Math.round(r.top + r.height / 2))).size, gap: Math.min(...items.map((r) => r.left)) - Math.max(...left) };
    });
    expect(row.page, `${width}`).toBeLessThanOrEqual(width);
    expect(row.tops, `${width}`).toBe(1);
    expect(row.gap, `${width}`).toBeGreaterThan(4);
    if ([641, 1280].includes(width)) await shot(visitor, `cong-khai-dau-trang-${width}`, false);
  }
  await visitor.setViewportSize(PHONE.viewport);
  await mast.getByRole("link", { name: "Đăng nhập nha khoa" }).click();
  await expect(visitor).toHaveURL(/\/nha-khoa\/dang-nhap$/);
  await phoneShot(visitor, "nha-khoa-0-dang-nhap");
  await visitor.goto("/b/ceramill/nha-khoa");
  await expect(visitor).toHaveURL(/\/b\/ceramill\/nha-khoa$/);
  await expect(visitor.getByText("Bộ so màu răng")).toBeVisible();
  await expect(visitor.locator("body")).not.toContainText("40 điểm");
  await phoneShot(visitor, "cong-khai-2-gioi-thieu");
  const wide = await (await browser.newContext({ viewport: { width: 1280, height: 860 } })).newPage();
  await wide.goto("/nha-khoa");
  await expect(wide).toHaveURL(/\/b\/ceramill\/nha-khoa$/);
  await wide.waitForLoadState("networkidle");
  await shot(wide, "cong-khai-3-may-tinh");

  // ── Clinic 1 registers and lands on the page it asked for ──
  const c1 = await register(browser, "0901 111 222", "Nha khoa Hoa Sen");
  await phoneShot(c1, "nha-khoa-1-dang-ky");
  await c1.getByRole("button", { name: "Tạo tài khoản" }).click();
  await expect(c1).toHaveURL(/\/cua-toi\/quet$/);

  // A card nobody activated, then one activated under another clinic's name.
  await check(c1, cards[1]);
  await expect(c1.getByText(/chưa được labo kích hoạt/)).toBeVisible();
  await phoneShot(c1, "nha-khoa-2-chua-kich-hoat");
  await c1.goto(`/w/${cards[0]}`);
  await phoneShot(c1, "the-1-co-phien-nha-khoa");
  await c1.getByRole("link", { name: /Tích điểm thẻ này/ }).click();
  await expect(c1.getByText("Labo Răng Sứ Sài Gòn")).toBeVisible();
  await expect(c1.locator("main")).not.toContainText(PATIENT);
  await phoneShot(c1, "nha-khoa-3-xem-the");
  await c1.getByRole("button", { name: "Tích điểm", exact: true }).click();
  await expect(c1.getByText("Đã tích 30 điểm")).toBeVisible();
  await phoneShot(c1, "nha-khoa-4-da-tich");
  await c1.getByRole("button", { name: "Quét thẻ tiếp theo" }).click();
  await expect(c1.getByRole("button", { name: "Nhập mã" })).toBeVisible();

  // The patient's view of the same card says nothing about points.
  await visitor.goto(`/w/${cards[0]}`);
  await expect(visitor.locator("body")).not.toContainText(/[Tt]ích điểm|điểm thưởng/);

  // ── Clinic 2: the card is taken; it can object ──
  const c2 = await register(browser, "0902 333 444", "Nha khoa Bình Minh");
  await c2.getByRole("button", { name: "Tạo tài khoản" }).click();
  await expect(c2).toHaveURL(/\/cua-toi\/quet$/);
  await check(c2, cards[0]);
  await expect(c2.getByText("Thẻ này đã được tích điểm")).toBeVisible();
  await expect(c2.locator("main")).not.toContainText("Hoa Sen");
  await c2.getByRole("button", { name: "Gửi khiếu nại" }).click();
  await c2.getByLabel(/Vì sao thẻ này/).fill("Ca này do nha khoa chúng tôi đặt labo.");
  await phoneShot(c2, "nha-khoa-5-khieu-nai");
  await c2.getByRole("button", { name: "Gửi khiếu nại" }).last().click();
  await expect(c2.getByText("Đã gửi khiếu nại.")).toBeVisible();

  // ── The lab opts in; clinic 1 orders ──
  await lab.goto("/lab");
  await lab.getByRole("link", { name: "Đơn răng" }).last().click();
  await lab.getByRole("checkbox", { name: /Labo đồng ý hiển thị/ }).check();
  await lab.getByRole("button", { name: "Bật nhận đơn" }).click();
  await expect(lab.getByText(/Đang bật từ/)).toBeVisible();
  await c1.goto("/nha-khoa/cua-toi/dat-rang");
  await c1.getByLabel("Loại phục hình").selectOption("Cầu răng (Bridge)");
  await c1.getByRole("button", { name: "Răng 11", exact: true }).click();
  await c1.getByRole("button", { name: "Răng 21", exact: true }).click();
  await c1.getByLabel("Màu răng").fill("A2");
  await c1.getByLabel("Mã ca nội bộ").fill("HS-77");
  await c1.getByLabel("Bác sĩ").fill("BS. Lan");
  await phoneShot(c1, "nha-khoa-6-dat-rang");
  await c1.getByRole("button", { name: "Gửi đơn cho labo" }).click();
  await expect(c1).toHaveURL(/\/cua-toi\/don\/[0-9a-f-]{36}$/);
  const orderUrl = c1.url();

  // ── Lab: accept → activate from the order → deliver ──
  await lab.goto("/lab/orders");
  await phoneShot(lab, "labo-1-danh-sach-don");
  await lab.getByRole("link", { name: /Nha khoa Hoa Sen/ }).click();
  await lab.getByRole("button", { name: "Nhận đơn", exact: true }).click();
  await expect(lab.getByRole("button", { name: "Bắt đầu làm" })).toBeVisible();
  await phoneShot(lab, "labo-2-chi-tiet-don");
  await lab.getByRole("link", { name: "Kích hoạt thẻ cho đơn" }).click();
  await lab.getByRole("button", { name: /Nhập mã/ }).click();
  await lab.getByPlaceholder("OR48291037").fill(cards[2]);
  await lab.getByRole("button", { name: "KIỂM TRA MÃ" }).click();
  await expect(lab).toHaveURL(new RegExp(`/lab/activate/${cards[2]}\\?order=`));
  await expect(lab.getByPlaceholder("Tìm hoặc nhập tên phòng khám")).toHaveValue("Nha khoa Hoa Sen");
  await expect(lab.getByLabel("Số lượng răng *")).toHaveValue("2");
  await phoneShot(lab, "labo-3-kich-hoat-tu-don");
  await lab.getByPlaceholder("Nguyễn Văn A").fill("Nguyễn Thị Kín");
  await lab.getByPlaceholder("09xx xxx xxx").first().fill("0944 555 666");
  await lab.getByRole("checkbox", { name: /Nghị định 13\/2023/ }).check();
  await lab.getByRole("button", { name: "KÍCH HOẠT" }).click();
  await expect(lab.getByText("Mã xác thực bệnh nhân")).toBeVisible();

  // Another clinic scanning the order's card is refused.
  await check(c2, cards[2]);
  await expect(c2.getByRole("button", { name: "Gửi khiếu nại" })).toBeVisible();
  await expect(c2.getByRole("button", { name: "Tích điểm", exact: true })).toHaveCount(0);

  await lab.goto("/lab/orders");
  await lab.getByRole("link", { name: /Nha khoa Hoa Sen/ }).click();
  await lab.getByRole("button", { name: "Đã giao răng" }).click();
  await expect(lab.getByText("Đang chờ nha khoa xác nhận")).toBeVisible();

  // ── Clinic confirms → completed → 20 more points ──
  await c1.goto(orderUrl);
  await expect(c1.locator("main")).not.toContainText(PATIENT);
  await c1.getByRole("button", { name: "Tôi đã nhận răng" }).click();
  await expect(c1.getByText(/Đã cộng 20 điểm/)).toBeVisible();
  await phoneShot(c1, "nha-khoa-7-don-hoan-thanh");
  await check(c1, cards[2]);
  await expect(c1.getByRole("button", { name: "Tích điểm", exact: true })).toHaveCount(0);
  expect((await c2.request.get(`/api/v1/clinic/orders/${orderUrl.split("/").pop()}`)).status()).toBe(404);
  await c1.goto("/nha-khoa/cua-toi");
  await expect(c1.getByTestId("available")).toHaveText("50");
  await phoneShot(c1, "nha-khoa-8-tong-quan");
  await c1.goto("/nha-khoa/cua-toi/don");
  await phoneShot(c1, "nha-khoa-9-don-cua-toi");

  // ── Gift ──
  await c1.goto("/nha-khoa/cua-toi/doi-qua");
  await phoneShot(c1, "nha-khoa-10-doi-qua");
  await c1.getByRole("button", { name: "Đổi quà", exact: true }).click();
  await c1.getByRole("button", { name: "Xác nhận đổi quà" }).click();
  await expect(c1.getByText(/Đã gửi yêu cầu/)).toBeVisible();
  await expect(c1.getByTestId("available")).toHaveText("10");
  await expect(c1.getByRole("button", { name: "Tạm hết hàng" })).toBeDisabled();

  // ── Vtech reviews: labs and clinic names, never patients ──
  await admin.goto("/admin/rewards/redemptions");
  await admin.locator("table a.mono").first().click();
  await expect(admin.getByText("Phòng khám Tên Khác")).toBeVisible();
  await expect(admin.locator("main")).not.toContainText(PATIENT);
  await admin.waitForLoadState("networkidle");
  await shot(admin, "admin-2-duyet-qua");
  await admin.getByRole("button", { name: "Duyệt và giao quà" }).click();
  await admin.locator('input[name="note"]').fill("GHN 123");
  await admin.getByRole("button", { name: "Chuyển sang Đang giao" }).click();
  await expect(admin.getByRole("button", { name: "Đánh dấu Đã nhận" })).toBeVisible();
  await c1.reload();
  await c1.getByRole("button", { name: "Đã nhận quà" }).click();
  await expect(c1.getByText("Đã nhận", { exact: true })).toBeVisible();

  // ── The objection is right: the points move, and clinic 1 goes negative ──
  await admin.goto("/admin/rewards/disputes");
  await expect(admin.getByText("Ca này do nha khoa chúng tôi đặt labo.")).toBeVisible();
  await shot(admin, "admin-3-khieu-nai");
  await admin.getByRole("button", { name: "Chấp nhận" }).click();
  await admin.locator('textarea[name="note"]').fill("Labo xác nhận");
  await admin.getByRole("dialog").getByRole("button", { name: "Chấp nhận" }).click();
  await expect(admin.getByRole("button", { name: "Chấp nhận" })).toHaveCount(0);
  await c2.goto("/nha-khoa/cua-toi/lich-su");
  await expect(c2.getByTestId("available")).toHaveText("30");
  await c1.goto("/nha-khoa/cua-toi/lich-su");
  await expect(c1.getByTestId("available")).toHaveText("-20");
  await expect(c1.getByText(/đang âm/)).toBeVisible();
  await phoneShot(c1, "nha-khoa-11-lich-su-diem");
  await c1.goto("/nha-khoa/cua-toi/tai-khoan");
  await phoneShot(c1, "nha-khoa-12-tai-khoan");
  for (const path of ["accounts", "orders"]) {
    await admin.goto(`/admin/rewards/${path}`);
    await expect(admin.locator("table")).toContainText("Nha khoa Hoa Sen");
  }
  const xlsx = await admin.request.get("/api/v1/rewards/export");
  expect(xlsx.status()).toBe(200);
  expect((await xlsx.body()).subarray(0, 2).toString()).toBe("PK");

  // ── Switched off again: signed-in clinics are out, the patient's page still works ──
  await admin.goto("/admin/rewards");
  await admin.getByRole("checkbox", { name: "Bật chương trình cho nha khoa và labo" }).uncheck();
  await admin.getByRole("button", { name: "Lưu cấu hình" }).click();
  await expect(admin.getByText("Đã lưu cấu hình.")).toBeVisible();
  expect((await c1.goto("/nha-khoa/cua-toi"))!.status()).toBe(404);
  await c1.goto(`/w/${cards[0]}`);
  await expect(c1.getByText("CHỨNG NHẬN NGUỒN GỐC XUẤT XỨ", { exact: true })).toBeVisible();
  await expect(c1.getByText("Tích điểm thẻ này")).toHaveCount(0);
});
