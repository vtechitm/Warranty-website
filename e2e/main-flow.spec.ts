import { expect, test, type Page } from "@playwright/test";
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
  await expect(page.getByRole("link", { name: "Đăng nhập để kích hoạt thẻ" })).toBeVisible();
  await page.locator(".bp-mast").getByRole("link", { name: "Đăng nhập labo" }).click();
  await expect(page).toHaveURL(/\/lab$/);
  await ctx.close();
});
