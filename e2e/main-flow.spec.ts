import { expect, test, type Page } from "@playwright/test";
import sharp from "sharp";
import { loadEnv } from "vite";

/**
 * Main business flow across the three portals:
 * admin generates & assigns a batch → lab activates a code by manual entry → patient page shows ACTIVE
 * and the patient verifies with the access code from the activation screen.
 */
const env = loadEnv("e2e", process.cwd(), "");
const ADMIN = { email: env.SEED_ADMIN_EMAIL ?? "admin@vtech.local", password: env.SEED_ADMIN_PASSWORD ?? "" };
const LAB = { email: "lab-a@vtech.local", password: env.SEED_LAB_PASSWORD ?? "" };

async function login(page: Page, user: { email: string; password: string }, expectPath: RegExp) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(user.email);
  await page.getByLabel("Mật khẩu").fill(user.password);
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  await expect(page).toHaveURL(expectPath);
}

test("admin generates cards & sells tooth units → lab activates → patient verifies", async ({ browser }) => {
  // ── Admin: generate a batch of 5 cards (not assigned to any lab) ──
  const adminCtx = await browser.newContext();
  const admin = await adminCtx.newPage();
  await login(admin, ADMIN, /\/admin$/);
  await admin.goto("/admin/batches");
  await admin.getByRole("button", { name: "Sinh lô mã mới" }).click();
  // [required] = the dialog's select (the list filter above has one with the same name).
  const product = admin.locator('select[name="productId"][required]');
  const productValue = await product.locator("option", { hasText: "Origin Beyond Plus" }).first().getAttribute("value");
  await product.selectOption(productValue!);
  await admin.locator('input[name="quantity"]').fill("5");
  await admin.getByRole("button", { name: "Sinh mã" }).click();
  await expect(admin).toHaveURL(/\/admin\/batches\/[0-9a-f-]{36}$/);
  const batchId = admin.url().split("/").pop()!;

  // ── Admin: Labo Răng Sứ Sài Gòn buys 10 more tooth units of Origin Beyond Plus (seed: 200) ──
  await admin.goto("/admin/units");
  await admin.getByRole("button", { name: "Cấp đơn vị răng" }).click();
  const lab = admin.locator('select[name="laboratoryId"][required]');
  await lab.selectOption((await lab.locator("option", { hasText: "Labo Răng Sứ Sài Gòn" }).getAttribute("value"))!);
  const unitProduct = admin.locator('select[name="productId"][required]');
  await unitProduct.selectOption((await unitProduct.locator("option", { hasText: "Origin Beyond Plus" }).first().getAttribute("value"))!);
  await admin.locator('input[name="units"]').fill("10");
  await admin.locator('input[name="reference"]').fill("HD-E2E-001");
  await admin.getByRole("button", { name: "Cấp", exact: true }).click();
  const unitRow = admin.locator("tr", { hasText: "Labo Răng Sứ Sài Gòn" }).filter({ hasText: "Origin Beyond Plus" }).first();
  await expect(unitRow).toContainText("210");

  await admin.goto(`/admin/warranties?batchId=${batchId}`);
  const code = (await admin.locator("a.mono").first().innerText()).trim();
  expect(code).toMatch(/^OR\d{8}$/);
  await adminCtx.close();

  // ── Lab: manual code entry + activation ──
  const labCtx = await browser.newContext();
  const labPage = await labCtx.newPage();
  await login(labPage, LAB, /\/lab$/);
  await labPage.goto("/lab/activate?mode=manual");
  await labPage.getByPlaceholder("OR48291037").fill(code.toLowerCase());
  await labPage.getByRole("button", { name: "KIỂM TRA MÃ" }).click();
  await expect(labPage).toHaveURL(new RegExp(`/lab/activate/${code}$`));

  await labPage.getByPlaceholder("Nguyễn Văn A").fill("Trần Thị E2E");
  await labPage.getByPlaceholder("09xx xxx xxx").fill("0912 345 678");
  await labPage.getByPlaceholder("Tìm hoặc nhập tên phòng khám").fill("Nha khoa Kiểm Thử");
  // The balance shown on the form (seed allocations and demo activations included).
  const unitsBox = labPage.getByText(/^Labo còn \d+ đơn vị răng phôi/);
  await expect(unitsBox).toBeVisible();
  const unitsBefore = Number((await unitsBox.innerText()).match(/còn (\d+)/)![1]);
  expect(unitsBefore).toBeGreaterThanOrEqual(10);
  // Units are required; picking teeth on the optional chart fills the count.
  await labPage.getByRole("button", { name: "Răng 11", exact: true }).click();
  await labPage.getByRole("button", { name: "Răng 21", exact: true }).click();
  await expect(labPage.getByLabel("Số lượng răng *")).toHaveValue("2");
  const completion = await labPage.getByLabel("Ngày hoàn thành phục hình").inputValue();
  await labPage.getByLabel("Ngày lắp cho bệnh nhân").fill(completion);
  // Warranty is the lab's: pre-filled with Vtech's suggestion (10 years for this product); the lab picks 5 years.
  await expect(labPage.getByLabel("Thời hạn bảo hành (tháng) *")).toHaveValue("120");
  await labPage.getByRole("button", { name: "5 năm", exact: true }).click();
  await expect(labPage.getByLabel("Thời hạn bảo hành (tháng) *")).toHaveValue("60");
  await labPage.getByRole("checkbox", { name: /Nghị định 13\/2023/ }).check();
  await labPage.getByRole("button", { name: "KÍCH HOẠT" }).click();

  await expect(labPage.getByText(`Labo còn ${unitsBefore - 2} đơn vị răng cho phôi này`)).toBeVisible();
  const accessCodeBox = labPage.getByText("Mã xác thực bệnh nhân").locator("..");
  await expect(accessCodeBox).toBeVisible();
  const accessCode = (await accessCodeBox.locator(".mono").innerText()).trim();
  expect(accessCode).toMatch(/^[A-Z0-9]{4}-[A-Z0-9]{4}$/);
  await labCtx.close();

  // ── Patient (anonymous): public page is ACTIVE, private data only after verification ──
  const patientCtx = await browser.newContext();
  const patient = await patientCtx.newPage();
  await patient.goto(`/w/${code}`);
  await expect(patient.getByText("CHỨNG NHẬN NGUỒN GỐC XUẤT XỨ", { exact: true })).toBeVisible();
  await expect(patient.getByText("Nguồn gốc đã xác thực bởi Vtech")).toBeVisible();
  await expect(patient.getByText(/Xuất xứ: Phôi nhập khẩu chính hãng/)).toBeVisible();
  const labWarranty = patient.getByText("Bảo hành do labo cung cấp", { exact: true }).locator("..");
  await expect(labWarranty).toContainText("5 năm");
  await expect(labWarranty).toContainText("Labo Răng Sứ Sài Gòn");
  await expect(patient.getByText("2 răng")).toBeVisible();
  await expect(patient.getByText("Trần Thị E2E")).toHaveCount(0);

  await patient.getByRole("button", { name: "Xác thực để xem hồ sơ" }).click();
  await patient.getByPlaceholder(/in trên chứng nhận/).fill(accessCode);
  await patient.getByRole("button", { name: "Xác thực", exact: true }).click();
  await expect(patient.getByText("Trần Thị E2E")).toBeVisible();
  await expect(patient.getByText("Nha khoa Kiểm Thử")).toBeVisible();
  await expect(patient.getByText("11, 21")).toBeVisible();
  // Claims are not part of the traceability platform.
  await expect(patient.getByRole("button", { name: "Gửi yêu cầu bảo hành" })).toHaveCount(0);
  await patientCtx.close();
});

test("lab scans a new card's QR → signs in → lands on that card's activation form", async ({ browser }) => {
  // An unused card of a brand the lab is authorized for.
  const adminCtx = await browser.newContext();
  const admin = await adminCtx.newPage();
  await login(admin, ADMIN, /\/admin$/);
  await admin.goto("/admin/warranties?status=CREATED&q=OR");
  const code = (await admin.locator("a.mono").first().innerText()).trim();
  await adminCtx.close();

  // The QR printed on the card opens the public page; its button leads through sign-in to this card's form.
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(`/w/${code}`);
  await page.getByRole("link", { name: "Kích hoạt thẻ này" }).click();
  await expect(page).toHaveURL(new RegExp(`/login\\?next=.*${code}$`));
  await page.getByLabel("Email").fill(LAB.email);
  await page.getByLabel("Mật khẩu").fill(LAB.password);
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  await expect(page).toHaveURL(new RegExp(`/lab/activate/${code}$`));
  await expect(page.getByPlaceholder("Nguyễn Văn A")).toBeVisible();

  // Already signed in: the next scan goes straight to the form.
  await page.goto(`/w/${code}`);
  await page.getByRole("link", { name: "Kích hoạt thẻ này" }).click();
  await expect(page).toHaveURL(new RegExp(`/lab/activate/${code}$`));

  // The brand page leads to the portal.
  await page.goto("/b/origin");
  await page.locator(".bp-mast").getByRole("link", { name: "Tra cứu mã" }).click();
  await expect(page.getByRole("link", { name: "Đăng nhập để kích hoạt thẻ" })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.locator(".bp-mast").getByRole("link", { name: "Đăng nhập labo" }).click();
  await expect(page).toHaveURL(/\/lab$/);
  await ctx.close();
});

/** A stand-in banner: a flat colour with its name written on it. */
async function banner(name: string, color: string, width: number, height: number) {
  const label = Buffer.from(`<svg width="${width}" height="${height}"><rect x="8" y="8" width="${width - 16}" height="${height - 16}" fill="none" stroke="white" stroke-width="8"/><text x="50%" y="50%" fill="white" font-size="${width / 12}" text-anchor="middle">${name}</text></svg>`);
  const buffer = await sharp({ create: { width, height, channels: 3, background: color } }).composite([{ input: label }]).png().toBuffer();
  return { name: `${name}.png`, mimeType: "image/png", buffer };
}

test("marketing uploads banners → they take turns on the brand page, the lookup opens from the button only", async ({ browser }, info) => {
  const shot = (page: Page, name: string) => page.screenshot({ path: info.outputPath(`${name}.png`) });
  const adminCtx = await browser.newContext();
  const admin = await adminCtx.newPage();
  await login(admin, ADMIN, /\/admin$/);
  const brands: { id: string; slug: string }[] = (await (await admin.request.get("/api/v1/brands")).json()).data;
  await admin.goto(`/admin/brands/${brands.find((b) => b.slug === "origin")!.id}/landing`);
  const section = admin.locator("#muc-1");
  await section.locator('input[type="file"][multiple]').setInputFiles([
    await banner("Bia 1", "#16325c", 1920, 800),
    await banner("Bia 2", "#7a4b1e", 1920, 800),
    await banner("Bia 3", "#1e6b4f", 1600, 1200),
  ]);
  await expect(section.getByText("#3", { exact: true })).toBeVisible();
  // The odd-sized banner is pointed out, the matching one is not.
  await expect(section.getByText(/khác tỉ lệ với ảnh bìa đầu tiên/)).toHaveCount(1);
  await section.getByRole("button", { name: "Xoá mục" }).nth(2).click();
  await expect(section.getByText(/khác tỉ lệ/)).toHaveCount(0);
  await section.getByLabel("Nội dung ảnh").first().fill("Ảnh bìa số một");
  const phone = section.locator("div:has(> span.label:text-is('Ảnh điện thoại (1080×1350)')) input[type=file]");
  await phone.first().setInputFiles(await banner("Dien thoai 1", "#16325c", 1080, 1350));
  await expect(section.getByText(/Chưa có ảnh điện thoại/)).toHaveCount(1);
  await shot(admin, "admin");
  await admin.getByRole("button", { name: "Lưu nội dung" }).click();
  await expect(admin.getByText("Đã lưu.")).toBeVisible();
  await adminCtx.close();

  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
  const page = await ctx.newPage();
  await page.goto("/b/origin");
  const covers = page.locator(".bp-cover");
  await expect(covers).toHaveCount(2);
  await expect(page.getByRole("img", { name: "Ảnh bìa số một" })).toBeVisible();
  const dialog = page.getByRole("dialog", { name: "Tra cứu nguồn gốc" });
  await expect(dialog).toBeHidden();
  // Edge to edge and whole.
  expect(await covers.first().locator("img").evaluate((el) => [el.clientWidth === document.documentElement.clientWidth, Math.round((el.clientWidth / el.clientHeight) * 10)])).toEqual([true, 24]);
  await shot(page, "desktop-1");
  await expect(covers.nth(1)).toHaveAttribute("data-on", "", { timeout: 15_000 });
  await page.getByRole("button", { name: "Ảnh trước" }).click();
  await expect(covers.first()).toHaveAttribute("data-on", "");

  // The button opens the lookup; Esc, Back and the cross close it, and it opens again each time.
  const open = page.locator(".bp-mast").getByRole("link", { name: "Tra cứu mã" });
  for (const close of [() => page.keyboard.press("Escape"), () => page.goBack(), () => dialog.getByRole("button", { name: "Đóng" }).click()]) {
    await open.click();
    await expect(dialog).toBeVisible();
    await expect(page.getByLabel("Mã bảo hành")).toBeFocused();
    if (close.toString().includes("goBack")) await shot(page, "lookup");
    await close();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/\/b\/origin$/);
  }
  // Links from other pages arrive with the lookup open, and it still finds a card.
  await page.goto("/b/origin#tra-cuu");
  await expect(dialog).toBeVisible();
  await page.getByLabel("Mã bảo hành").fill("OR00000000");
  await dialog.getByRole("button", { name: "Tra cứu" }).click();
  await expect(page).toHaveURL(/\/w\/OR00000000$/);
  await ctx.close();

  const small = await browser.newContext({ viewport: { width: 360, height: 740 }, reducedMotion: "reduce" });
  const mobile = await small.newPage();
  await mobile.goto("/b/origin");
  const picture = mobile.locator(".bp-cover img").first();
  await expect.poll(() => picture.evaluate((el: HTMLImageElement) => Math.round((el.clientWidth / el.clientHeight) * 10))).toBe(8);
  expect(await mobile.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await expect(mobile.getByRole("button", { name: "Tự chuyển ảnh" })).toBeVisible();
  await shot(mobile, "phone");
  await mobile.locator(".bp-mast").getByRole("link", { name: "Tra cứu mã" }).click();
  await expect(mobile.getByRole("dialog", { name: "Tra cứu nguồn gốc" })).toBeVisible();
  await shot(mobile, "phone-lookup");
  await small.close();
});
