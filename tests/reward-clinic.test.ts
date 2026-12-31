import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { prisma } from "@/server/db";
import { env } from "@/server/env";
import { decryptField } from "@/server/crypto";
import { ConsoleOtpProvider, setClinicOtpProvider } from "@/server/otp";
import { ZaloOtpProvider, ZaloSendError } from "@/server/zalo-otp";
import { resetRateLimits } from "@/server/rate-limit";
import { clinicFromToken, clinicLedger, clinicProfile, CLINIC_SESSION_COOKIE, registerClinic, requestClinicOtp, verifyClinicOtp } from "@/server/services/clinic-accounts";
import { revokeCode } from "@/server/services/warranty-codes";
import { claimCard, checkCard, rejectClaim } from "@/server/services/reward-claims";
import { cancelOrder, changeOrderByLab, confirmReceived, createOrder, getClinicOrder, getLabOrder, linkCardToOrder, listLabOrders, orderOptions, updateOrderSetting } from "@/server/services/clinic-orders";
import { exportRewardsXlsx, getProgramSettings, setAccountStatus, updateProgram } from "@/server/services/reward-admin";
import { getPublicPassport } from "@/server/services/passport";
import { clinicOrderSchema } from "@/server/validation";
import { GET as meRoute, PATCH as patchMe } from "@/app/api/v1/clinic/me/route";
import { POST as claimRoute } from "@/app/api/v1/clinic/cards/claim/route";
import { GET as giftsRoute } from "@/app/api/v1/clinic/gifts/route";
import { POST as otpRoute } from "@/app/api/v1/clinic/auth/otp/route";
import { GET as orderRoute } from "@/app/api/v1/clinic/orders/[id]/route";
import { GET as labOrdersRoute } from "@/app/api/v1/lab-orders/route";
import { login, WEB_SESSION_COOKIE } from "@/server/auth/auth-service";
import { makeUser, resetDb } from "./helpers";
import { activate, points, reasonOf, seedRewards, type Seed } from "./reward-helpers";

let otp: ConsoleOtpProvider;
beforeEach(async () => {
  await resetDb();
  resetRateLimits();
  setClinicOtpProvider((otp = new ConsoleOtpProvider()));
});

const PHONE = "0912 345 678";
const meta = { ip: "10.1.1.1", userAgent: "test" };
const profile = { clinicName: "Nha khoa Mới", contactName: "BS. An", address: "5 Trần Phú", termsVersion: "v1" };
async function signUp(phone = PHONE) {
  await requestClinicOtp(phone, meta);
  const v = await verifyClinicOtp(phone, otp.outbox.at(-1)!.code, meta);
  return registerClinic({ registrationToken: v.registrationToken!, ...profile }, meta);
}
const forgetSends = () => prisma.clinicOtpChallenge.updateMany({ data: { createdAt: new Date(Date.now() - 3_600_000) } });
const req = (path: string, opts: { cookie?: string; method?: string; body?: unknown } = {}) =>
  new NextRequest(`http://localhost:3000/api/v1${path}`, {
    method: opts.method ?? "GET", body: opts.body ? JSON.stringify(opts.body) : undefined,
    headers: { host: "localhost:3000", origin: "http://localhost:3000", ...(opts.cookie ? { cookie: opts.cookie } : {}) },
  });
const none = { params: Promise.resolve({}) };

const orderInput = (s: Seed, extra: Record<string, unknown> = {}) =>
  clinicOrderSchema.parse({ laboratoryId: s.labA.id, productId: s.cProduct.id, restorationType: "Cầu răng (Bridge)", teeth: [21, 11, 12, 22], shade: "A2", caseRef: "K-01", dentistName: "BS. An", note: "Giao buổi sáng", ...extra });
async function deliveredOrder(s: Seed) {
  const o = await createOrder(s.c1, orderInput(s));
  await changeOrderByLab(s.labAUser, o.id, "accept", null);
  await changeOrderByLab(s.labAUser, o.id, "deliver", null);
  return o;
}
const status = async (id: string) => (await prisma.clinicOrder.findUniqueOrThrow({ where: { id } })).status;

describe("clinic accounts", () => {
  it("signs up with phone + code, usable at once; the phone is stored encrypted; signing in again finds the account", async () => {
    await seedRewards();
    const session = await signUp();
    const clinic = (await clinicFromToken(session.token))!;
    expect(clinic.clinicName).toBe("Nha khoa Mới");
    const row = await prisma.clinicAccount.findUniqueOrThrow({ where: { id: clinic.clinicAccountId } });
    expect(row.phoneEnc).not.toContain("0912345678");
    expect(decryptField(row.phoneEnc)).toBe("0912345678");
    expect(row).toMatchObject({ status: "ACTIVE", termsVersion: "v1" });
    expect(await prisma.user.count({ where: { role: "CLINIC_USER" } })).toBe(0);

    await forgetSends();
    await requestClinicOtp("+84 912 345 678", meta);
    const again = await verifyClinicOtp("0912345678", otp.outbox.at(-1)!.code, meta);
    expect((await clinicFromToken(again.session!.token))!.clinicAccountId).toBe(clinic.clinicAccountId);
  });

  it("codes work once, expire after 5 wrong tries, and sending is limited", async () => {
    await seedRewards();
    await requestClinicOtp(PHONE, meta);
    expect(await reasonOf(requestClinicOtp(PHONE, meta))).toBe("RATE_LIMITED");
    const good = otp.outbox.at(-1)!.code;
    const wrong = good === "000000" ? "000001" : "000000";
    for (let i = 0; i < 5; i++) expect(await reasonOf(verifyClinicOtp(PHONE, wrong, meta))).toBe("OTP_WRONG");
    expect(await reasonOf(verifyClinicOtp(PHONE, good, meta))).toBe("OTP_EXPIRED");
    await forgetSends();
    await requestClinicOtp(PHONE, meta);
    const code = otp.outbox.at(-1)!.code;
    expect((await Promise.all([1, 2, 3].map(() => reasonOf(verifyClinicOtp(PHONE, code, meta))))).filter((r) => r === "OK")).toHaveLength(1);
  });

  it("registration needs a genuine token and the current terms", async () => {
    await seedRewards();
    expect(await reasonOf(registerClinic({ registrationToken: "v1.aaaa.bbbb.cccc-fake-token", ...profile }, meta))).toBe("REGISTRATION_EXPIRED");
    await requestClinicOtp(PHONE, meta);
    const v = await verifyClinicOtp(PHONE, otp.outbox.at(-1)!.code, meta);
    expect(await reasonOf(registerClinic({ registrationToken: v.registrationToken!, ...profile, termsVersion: "v0" }, meta))).toBe("TERMS_CHANGED");
  });

  it("a suspended account is signed out at once and cannot sign in", async () => {
    const s = await seedRewards();
    const session = await signUp();
    const id = (await clinicFromToken(session.token))!.clinicAccountId;
    await setAccountStatus(s.admin, id, "SUSPENDED", "kiểm tra");
    expect(await clinicFromToken(session.token)).toBeNull();
    await forgetSends();
    await requestClinicOtp(PHONE, meta);
    expect(await reasonOf(verifyClinicOtp(PHONE, otp.outbox.at(-1)!.code, meta))).toBe("CLINIC_SUSPENDED");
  });

  it("says plainly that nothing was sent when no channel is configured", async () => {
    await seedRewards();
    setClinicOtpProvider(null);
    const res = await otpRoute(req("/clinic/auth/otp", { method: "POST", body: { phone: PHONE } }), none);
    expect(res.status).toBe(400);
    expect((await res.json()).error).toMatchObject({ reason: "OTP_UNAVAILABLE", message: expect.stringContaining("chưa có tin nhắn nào được gửi") });
    expect(await prisma.clinicOtpChallenge.count()).toBe(0);
  });

  it("Zalo and incomplete settings: provider stays off instead of pretending", async () => {
    setClinicOtpProvider(undefined);
    const e = env();
    const before = e.CLINIC_OTP_PROVIDER;
    e.CLINIC_OTP_PROVIDER = "zalo";
    try {
      const { clinicOtpProvider } = await import("@/server/otp");
      expect(clinicOtpProvider()).toBeNull();
    } finally {
      e.CLINIC_OTP_PROVIDER = before;
      setClinicOtpProvider(undefined);
    }
  });
});

describe("Zalo client", () => {
  const cfg = { appId: "app", secretKey: "secret", refreshToken: "refresh-0", templateId: "t1", otpParam: "otp" };
  const json = (v: unknown) => new Response(JSON.stringify(v));

  it("refreshes, stores the rotated token encrypted, reuses it, and retries once on an invalid token", async () => {
    const calls: { url: string; body: string; token: string | null }[] = [];
    let n = 0;
    const sends = [{ error: 0 }, { error: 0 }, { error: -124 }, { error: 0 }];
    const fake = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
      calls.push({ url: String(url), body: String(init?.body), token: new Headers(init?.headers).get("access_token") });
      return String(url).includes("oauth") ? json({ access_token: `access-${++n}`, refresh_token: `refresh-${n}`, expires_in: "90000" }) : json(sends.shift());
    }) as unknown as typeof fetch;
    const p = new ZaloOtpProvider(cfg, fake);
    await p.send("0912345678", "123456");
    expect(JSON.parse(calls[1].body)).toMatchObject({ phone: "84912345678", template_id: "t1", template_data: { otp: "123456" } });
    const row = await prisma.systemSetting.findUniqueOrThrow({ where: { key: "zalo_oa_token" } });
    expect(row.valueEnc).not.toContain("refresh-1");
    // A restarted server continues with the stored token.
    const p2 = new ZaloOtpProvider(cfg, fake);
    await p2.send("0912345678", "111111");
    expect(n).toBe(1);
    await p2.send("0912345678", "222222");
    expect(n).toBe(2);
    expect(calls.filter((c) => c.url.includes("oauth")).map((c) => new URLSearchParams(c.body).get("refresh_token"))).toEqual(["refresh-0", "refresh-1"]);
  });

  it("reports failures instead of success", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const p = new ZaloOtpProvider(cfg, (async (url: string) => (url.includes("oauth") ? json({ access_token: "a", refresh_token: "b", expires_in: 90000 }) : json({ error: -118 }))) as never);
    const e = await p.send("0912345678", "123456").catch((x) => x);
    expect(e).toBeInstanceOf(ZaloSendError);
    expect(e.recipientIssue).toBe(true);
    await prisma.systemSetting.deleteMany();
    const refused = new ZaloOtpProvider(cfg, (async () => json({ error: -14014 })) as never);
    await expect(refused.send("0912345678", "123456")).rejects.toBeInstanceOf(ZaloSendError);
    vi.restoreAllMocks();
  });
});

describe("orders", () => {
  it("lists only labs that agreed, are active and carry the brand", async () => {
    const s = await seedRewards();
    expect((await orderOptions()).labs).toHaveLength(2);
    await prisma.laboratoryBrand.deleteMany({ where: { laboratoryId: s.labB.id, brandId: s.cBrand.id } });
    expect((await orderOptions()).labs.map((l) => l.name)).toEqual(["Labo A"]);
    const labAdmin = await makeUser("LAB_ADMIN", { laboratoryId: s.labA.id });
    expect(await reasonOf(updateOrderSetting(s.labAUser, { acceptsOrders: false, publicNote: null }))).toBe("FORBIDDEN");
    await updateOrderSetting(labAdmin, { acceptsOrders: false, publicNote: null });
    expect((await orderOptions()).labs).toHaveLength(0);
    expect(await reasonOf(createOrder(s.c1, orderInput(s)))).toBe("LAB_UNAVAILABLE");
  });

  it("completes and pays only when the card is activated AND the clinic received it", async () => {
    const s = await seedRewards();
    const o = await createOrder(s.c1, orderInput(s));
    expect(await reasonOf(activate(s, s.cards[0], o.id))).toBe("ORDER_STATE");
    await changeOrderByLab(s.labAUser, o.id, "accept", null);
    await changeOrderByLab(s.labAUser, o.id, "start", null);
    await activate(s, s.cards[0], o.id);
    expect(await points(s.c1)).toBe(0);
    expect(await reasonOf(confirmReceived(s.c1, o.id))).toBe("NOT_DELIVERED");
    await changeOrderByLab(s.labAUser, o.id, "deliver", null);
    expect(await confirmReceived(s.c1, o.id)).toMatchObject({ status: "COMPLETED", points: 40 });
    expect(await points(s.c1)).toBe(40);
    const view = await getClinicOrder(s.c1, o.id);
    expect(view.events.map((e) => e.toStatus)).toEqual(["SENT", "ACCEPTED", "IN_PROGRESS", "IN_PROGRESS", "DELIVERED", "COMPLETED"]);
    expect(view.claim).toMatchObject({ points: 40, status: "ACTIVE" });
  });

  it("received first, card later: completed and paid at activation; no card, no points", async () => {
    const s = await seedRewards();
    const o = await deliveredOrder(s);
    expect(await confirmReceived(s.c1, o.id)).toMatchObject({ status: "DELIVERED", points: null });
    expect(await points(s.c1)).toBe(0);
    await activate(s, s.cards[0], o.id);
    expect(await status(o.id)).toBe("COMPLETED");
    expect(await points(s.c1)).toBe(40);
  });

  it("ordering and scanning the same case earns once, also at the same time", async () => {
    const s = await seedRewards();
    for (const [i, race] of [false, true, true].entries()) {
      const o = await deliveredOrder(s);
      await activate(s, s.cards[i], o.id);
      const scan = () => reasonOf(claimCard(s.c1, s.cards[i]));
      const receive = () => reasonOf(confirmReceived(s.c1, o.id));
      if (race) await Promise.all([scan(), receive()]);
      else {
        expect(await scan()).toBe("OK"); // scanning the order's card confirms receipt
        expect(await status(o.id)).toBe("COMPLETED");
        await receive();
      }
      expect(await status(o.id)).toBe("COMPLETED");
      expect(await points(s.c1)).toBe(40 * (i + 1));
    }
  });

  it("another clinic scanning a card made for an order is refused, until Vtech rejects the first claim", async () => {
    const s = await seedRewards();
    const o = await deliveredOrder(s);
    await activate(s, s.cards[0], o.id);
    expect(await reasonOf(checkCard(s.c2, s.cards[0]))).toBe("ORDER_BOUND");
    expect(await reasonOf(claimCard(s.c2, s.cards[0]))).toBe("ORDER_BOUND");
    await confirmReceived(s.c1, o.id);
    expect(await reasonOf(claimCard(s.c2, s.cards[0]))).toBe("ALREADY_CLAIMED");
    await rejectClaim(s.admin, (await prisma.rewardClaim.findFirstOrThrow()).id, "sai");
    expect(await reasonOf(claimCard(s.c2, s.cards[0]))).toBe("OK");
    expect([await points(s.c1), await points(s.c2)]).toEqual([0, 40]);
  });

  it("over the monthly cap the order still completes and its card stays reserved", async () => {
    const s = await seedRewards({ monthlyCap: 10 });
    const o = await deliveredOrder(s);
    await activate(s, s.cards[0], o.id);
    expect(await confirmReceived(s.c1, o.id)).toMatchObject({ status: "COMPLETED", points: null, message: expect.stringContaining("tối đa") });
    expect(await reasonOf(claimCard(s.c2, s.cards[0]))).toBe("ORDER_BOUND");
    await prisma.rewardProgram.updateMany({ data: { monthlyCap: null } });
    expect(await confirmReceived(s.c1, o.id)).toMatchObject({ points: 40 });
  });

  it("one order takes one card of its product; a revoked card can be replaced; an existing card can be attached", async () => {
    const s = await seedRewards();
    const o = await deliveredOrder(s);
    const other = await prisma.product.create({ data: { brandId: s.cBrand.id, sku: "SINTRON", name: "Sintron" } });
    await prisma.clinicOrder.update({ where: { id: o.id }, data: { productId: other.id } });
    expect(await reasonOf(activate(s, s.cards[0], o.id))).toBe("ORDER_PRODUCT_MISMATCH");
    expect((await prisma.warrantyCode.findUniqueOrThrow({ where: { code: s.cards[0] } })).activationStatus).not.toBe("ACTIVATED");
    await prisma.clinicOrder.update({ where: { id: o.id }, data: { productId: s.cProduct.id } });
    await activate(s, s.cards[0], o.id);
    await activate(s, s.cards[1]);
    expect(await reasonOf(linkCardToOrder(s.labAUser, o.id, s.cards[1]))).toBe("ORDER_HAS_CARD");
    await revokeCode(s.admin, s.cards[0], "hỏng thẻ");
    expect(await confirmReceived(s.c1, o.id)).toMatchObject({ status: "DELIVERED" });
    expect(await reasonOf(linkCardToOrder(s.labBUser, o.id, s.cards[1]))).toBe("NOT_FOUND");
    await linkCardToOrder(s.labAUser, o.id, s.cards[1]);
    expect(await status(o.id)).toBe("COMPLETED");
    expect(await points(s.c1)).toBe(40);
  });

  it("a card another clinic already scanned cannot be attached to an order", async () => {
    const s = await seedRewards();
    const o = await deliveredOrder(s);
    await activate(s, s.cards[0]);
    await claimCard(s.c2, s.cards[0]);
    expect(await reasonOf(linkCardToOrder(s.labAUser, o.id, s.cards[0]))).toBe("CARD_CLAIMED");
  });

  it("reject and cancel need a reason and respect the state", async () => {
    const s = await seedRewards();
    const a = await createOrder(s.c1, orderInput(s));
    expect(await reasonOf(changeOrderByLab(s.labAUser, a.id, "reject", null))).toBe("VALIDATION_ERROR");
    expect(await reasonOf(changeOrderByLab(s.labBUser, a.id, "accept", null))).toBe("NOT_FOUND");
    await changeOrderByLab(s.labAUser, a.id, "reject", "quá tải");
    expect(await reasonOf(cancelOrder(s.c1, a.id, "đổi ý"))).toBe("ORDER_STARTED");
    const b = await createOrder(s.c1, orderInput(s));
    expect(await reasonOf(cancelOrder(s.c2, b.id, "x"))).toBe("NOT_FOUND");
    await cancelOrder(s.c1, b.id, "đổi ý");
    expect(await reasonOf(changeOrderByLab(s.labAUser, b.id, "accept", null))).toBe("ORDER_STATE");
  });
});

describe("privacy and separation", () => {
  it("a clinic sees neither other clinics' data nor anything about the patient", async () => {
    const s = await seedRewards();
    const o = await deliveredOrder(s);
    await activate(s, s.cards[0], o.id);
    await activate(s, s.cards[1]);
    expect(await reasonOf(getClinicOrder(s.c2, o.id))).toBe("NOT_FOUND");
    expect(await reasonOf(confirmReceived(s.c2, o.id))).toBe("NOT_FOUND");
    const seen = JSON.stringify([
      await checkCard(s.c1, s.cards[1]), await claimCard(s.c1, s.cards[1]), await confirmReceived(s.c1, o.id), await getClinicOrder(s.c1, o.id),
      await clinicLedger(s.c1, { page: 1, pageSize: 20 }), await clinicProfile(s.c1),
    ]);
    expect(seen).not.toMatch(/Nguyễn Văn A|901234567|901 234 567|1985|Trần B/);
    expect((await clinicLedger(s.c2, { page: 1, pageSize: 20 })).total).toBe(0);
    const refusal = await checkCard(s.c2, s.cards[1]).catch((e) => e);
    expect(JSON.stringify([refusal.message, refusal.details])).not.toContain("Nha khoa Một");
  });

  it("the lab sees its own orders only", async () => {
    const s = await seedRewards();
    const o = await createOrder(s.c1, orderInput(s));
    expect((await listLabOrders(s.labAUser, { page: 1, pageSize: 20 })).total).toBe(1);
    expect((await listLabOrders(s.labBUser, { page: 1, pageSize: 20 })).total).toBe(0);
    expect(await reasonOf(getLabOrder(s.labBUser, o.id))).toBe("NOT_FOUND");
    expect(await reasonOf(getProgramSettings(s.labAUser))).toBe("FORBIDDEN");
  });

  it("clinic and staff sessions are not interchangeable, and changes need our own origin", async () => {
    await seedRewards();
    const cookie = `${CLINIC_SESSION_COOKIE}=${(await signUp()).token}`;
    expect((await meRoute(req("/clinic/me", { cookie }), none)).status).toBe(200);
    expect((await labOrdersRoute(req("/lab-orders", { cookie: cookie.replace(CLINIC_SESSION_COOKIE, WEB_SESSION_COOKIE) }), none)).status).toBe(401);
    await makeUser("SUPER_ADMIN", { email: "sa@test.local", password: "Correct-Pass-123" });
    const staff = await login({ email: "sa@test.local", password: "Correct-Pass-123", kind: "WEB" });
    if (staff.kind !== "WEB") throw new Error("web");
    expect((await meRoute(req("/clinic/me", { cookie: `${CLINIC_SESSION_COOKIE}=${staff.sessionToken}; ${WEB_SESSION_COOKIE}=${staff.sessionToken}` }), none)).status).toBe(401);
    const evil = new NextRequest("http://localhost:3000/api/v1/clinic/me", { method: "PATCH", body: "{}", headers: { host: "localhost:3000", origin: "https://evil.example", cookie } });
    expect((await patchMe(evil, none)).status).toBe(403);
  });

  it("the public passport says nothing about points", async () => {
    const s = await seedRewards();
    await activate(s, s.cards[0]);
    const before = JSON.stringify(await getPublicPassport(s.cards[0]));
    await claimCard(s.c1, s.cards[0]);
    const after = JSON.stringify(await getPublicPassport(s.cards[0]));
    expect(after).toBe(before);
    expect(after).not.toMatch(/điểm thưởng|tích điểm|reward|claim"/i);
  });
});

describe("programme switch", () => {
  it("off (the default): every clinic and lab-order endpoint is 404, old flows and corrections go on", async () => {
    const s = await seedRewards();
    const cookie = `${CLINIC_SESSION_COOKIE}=${(await signUp()).token}`;
    await activate(s, s.cards[0]);
    await claimCard(s.c1, s.cards[0]);
    const o = await createOrder(s.c1, orderInput(s));
    await prisma.rewardProgram.updateMany({ data: { enabled: false } });

    const params = { params: Promise.resolve({ id: o.id }) };
    const res = await Promise.all([
      meRoute(req("/clinic/me", { cookie }), none), meRoute(req("/clinic/me"), none), giftsRoute(req("/clinic/gifts"), none), orderRoute(req("/clinic/orders/x", { cookie }), params),
      claimRoute(req("/clinic/cards/claim", { cookie, method: "POST", body: { code: s.cards[1] } }), none), otpRoute(req("/clinic/auth/otp", { method: "POST", body: { phone: PHONE } }), none),
    ]);
    expect(res.map((r) => r.status)).toEqual([404, 404, 404, 404, 404, 404]);
    expect(await reasonOf(listLabOrders(s.labAUser, { page: 1, pageSize: 20 }))).toBe("PROGRAM_OFF");
    expect(await reasonOf(activate(s, s.cards[1], o.id))).toBe("PROGRAM_OFF");

    await activate(s, s.cards[1]);
    expect(await getPublicPassport(s.cards[1])).not.toBeNull();
    await revokeCode(s.admin, s.cards[0], "x");
    expect(await points(s.c1)).toBe(0);
    await prisma.rewardProgram.deleteMany(); // never configured = off
    expect((await giftsRoute(req("/clinic/gifts"), none)).status).toBe(404);
  });

  it("switching on needs the legal confirmation, a start date and terms, and is logged", async () => {
    const s = await seedRewards();
    await prisma.rewardProgram.deleteMany();
    expect((await getProgramSettings(s.admin)).program).toMatchObject({ enabled: false, waitDays: 30, expiryMonths: null, monthlyCap: null });
    const base = { enabled: true, legalConfirmed: false, claimFrom: new Date("2027-01-01"), waitDays: 30, expiryMonths: null, monthlyCap: null, termsVersion: "v1", termsBody: "Nội dung", flagScanCount: 10, flagScanHours: 24, flagClinicNames: 3 };
    expect(await reasonOf(updateProgram(s.admin, base))).toBe("LEGAL_CONFIRMATION");
    expect(await reasonOf(updateProgram(s.admin, { ...base, legalConfirmed: true, claimFrom: null }))).toBe("VALIDATION_ERROR");
    expect(await reasonOf(updateProgram(s.admin, { ...base, legalConfirmed: true, termsBody: "" }))).toBe("VALIDATION_ERROR");
    await updateProgram(s.admin, { ...base, legalConfirmed: true });
    expect(await reasonOf(updateProgram(s.admin, { ...base, termsBody: "Khác" }))).toBe("TERMS_VERSION");
    expect(await prisma.auditLog.count({ where: { action: "reward.program_on" } })).toBe(1);
    expect(await reasonOf(updateProgram(await makeUser("BRAND_ADMIN"), base))).toBe("FORBIDDEN");
  });

  it("exports Excel without patient data", async () => {
    const s = await seedRewards();
    await activate(s, s.cards[0]);
    await claimCard(s.c1, s.cards[0]);
    const { default: ExcelJS } = await import("exceljs");
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load((await exportRewardsXlsx(s.admin)).buffer as never);
    expect(wb.worksheets.map((w) => w.name)).toEqual(["Tài khoản", "Sổ điểm", "Đổi quà", "Đơn đặt răng"]);
    const text = JSON.stringify(wb.worksheets.map((w) => w.getSheetValues()));
    expect(text).toContain(s.cards[0]);
    expect(text).not.toMatch(/Nguyễn Văn A|0901234567/);
  });
});
