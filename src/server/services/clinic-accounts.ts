import { randomInt, randomUUID } from "node:crypto";
import { prisma } from "../db";
import { AppError, conflict } from "../errors";
import { decryptField, encryptField, hashToken, normalizePhone, phoneHash, randomToken, safeEqualHex } from "../crypto";
import { clinicOtpProvider } from "../otp";
import { ZaloSendError } from "../zalo-otp";
import { rateLimit } from "../rate-limit";
import type { ClinicActor } from "../auth/permissions";
import { audit } from "./audit";
import { getWallet } from "./reward-ledger";
import { requireProgram } from "./reward-program";

/** Dental clinics sign in with their phone number and a one-time code; there is no password. */
export const CLINIC_SESSION_COOKIE = "vt_clinic";
const SESSION_DAYS = 30;
const DAY = 86_400_000;
const OTP_TTL_MINUTES = 5;
const OTP_MAX_ATTEMPTS = 5;
const OTP_RESEND_SECONDS = 60;
const OTP_MAX_SENDS = 3;
const OTP_SEND_WINDOW_MS = 15 * 60_000;
const REGISTER_MINUTES = 20;

type Meta = { ip?: string | null; userAgent?: string | null };
const otpHash = (id: string, otp: string) => hashToken(`clinic-otp:${id}:${otp}`);

/** Vietnamese mobile numbers only: that is where a code can be received. */
function mobile(raw: string) {
  const p = normalizePhone(raw);
  if (!p || !/^0[35789]\d{8}$/.test(p)) throw new AppError("VALIDATION_ERROR", "Vui lòng nhập số điện thoại di động Việt Nam gồm 10 số");
  return { phone: p, hash: phoneHash(p)! };
}

/** Same answer whether or not the number has an account. */
export async function requestClinicOtp(rawPhone: string, meta: Meta) {
  const program = await requireProgram();
  const provider = clinicOtpProvider();
  if (!provider) throw new AppError("BAD_REQUEST", "Hệ thống chưa được cấu hình để gửi mã xác thực, nên chưa có tin nhắn nào được gửi. Vui lòng liên hệ Vtech.", undefined, "OTP_UNAVAILABLE");
  rateLimit(`clinic:otp:ip:${meta.ip ?? "unknown"}`, 20, 60 * 60_000);
  const { phone, hash } = mobile(rawPhone);
  const otp = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const id = randomUUID();
  await prisma.$transaction(async (tx) => {
    // One request at a time per number, so the limits below hold.
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${hash}))`;
    const now = new Date();
    const recent = await tx.clinicOtpChallenge.findMany({ where: { phoneHash: hash, createdAt: { gte: new Date(now.getTime() - OTP_SEND_WINDOW_MS) } }, orderBy: { createdAt: "desc" }, select: { createdAt: true } });
    const wait = recent[0] ? Math.ceil(OTP_RESEND_SECONDS - (now.getTime() - recent[0].createdAt.getTime()) / 1000) : 0;
    if (wait > 0) throw new AppError("RATE_LIMITED", `Vui lòng đợi ${wait} giây trước khi gửi lại mã.`, { retryAfterSeconds: wait });
    if (recent.length >= OTP_MAX_SENDS) throw new AppError("RATE_LIMITED", "Đã gửi quá nhiều mã. Vui lòng thử lại sau 15 phút.", { retryAfterSeconds: OTP_SEND_WINDOW_MS / 1000 });
    // A new code replaces any earlier unused one.
    await tx.clinicOtpChallenge.updateMany({ where: { phoneHash: hash, consumedAt: null, expiresAt: { gt: now } }, data: { expiresAt: now } });
    await tx.clinicOtpChallenge.create({ data: { id, phoneHash: hash, codeHash: otpHash(id, otp), provider: provider.name, expiresAt: new Date(now.getTime() + OTP_TTL_MINUTES * 60_000), ip: meta.ip ?? null } });
  });
  try {
    await provider.send(phone, otp, { ttlMinutes: OTP_TTL_MINUTES, brandName: program.brand.name });
  } catch (e) {
    await prisma.clinicOtpChallenge.update({ where: { id }, data: { expiresAt: new Date() } });
    if (e instanceof ZaloSendError && e.recipientIssue) throw new AppError("BAD_REQUEST", "Không gửi được mã qua Zalo tới số này (số chưa dùng Zalo hoặc đang chặn tin nhắn). Vui lòng dùng số khác hoặc liên hệ Vtech.", undefined, "OTP_RECIPIENT");
    console.error("[clinic-otp] delivery failed", provider.name, e instanceof Error ? e.message : "");
    throw new AppError("INTERNAL", "Không gửi được mã xác thực. Vui lòng thử lại sau ít phút.", undefined, "OTP_DELIVERY_FAILED");
  }
  // `channel` lets the page say plainly that nothing was really sent on a test server.
  return { sent: true, channel: provider.name, expiresInSeconds: OTP_TTL_MINUTES * 60, resendAfterSeconds: OTP_RESEND_SECONDS };
}

async function consumeOtp(hash: string, value: string) {
  const c = await prisma.clinicOtpChallenge.findFirst({ where: { phoneHash: hash, consumedAt: null, expiresAt: { gt: new Date() } }, orderBy: { createdAt: "desc" } });
  if (!c) throw new AppError("BAD_REQUEST", "Mã đã hết hạn hoặc chưa được gửi. Vui lòng gửi lại mã.", undefined, "OTP_EXPIRED");
  const bumped = await prisma.clinicOtpChallenge.updateMany({ where: { id: c.id, consumedAt: null, attempts: { lt: OTP_MAX_ATTEMPTS } }, data: { attempts: { increment: 1 } } });
  if (!bumped.count) throw new AppError("BAD_REQUEST", "Mã đã hết lượt nhập. Vui lòng gửi lại mã.", undefined, "OTP_EXPIRED");
  if (!safeEqualHex(otpHash(c.id, value), c.codeHash)) throw new AppError("BAD_REQUEST", "Mã xác thực không đúng", undefined, "OTP_WRONG");
  // Single use, even when two requests arrive together.
  const used = await prisma.clinicOtpChallenge.updateMany({ where: { id: c.id, consumedAt: null }, data: { consumedAt: new Date() } });
  if (!used.count) throw new AppError("BAD_REQUEST", "Mã đã được sử dụng. Vui lòng gửi lại mã.", undefined, "OTP_EXPIRED");
}

const lockedAccount = () => new AppError("FORBIDDEN", "Tài khoản nha khoa đang bị khóa. Vui lòng liên hệ Vtech.", undefined, "CLINIC_SUSPENDED");

async function openSession(accountId: string, meta: Meta) {
  const token = randomToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * DAY);
  await prisma.$transaction([
    prisma.clinicSession.create({ data: { accountId, tokenHash: hashToken(token), expiresAt, ip: meta.ip ?? null, userAgent: meta.userAgent?.slice(0, 300) ?? null } }),
    prisma.clinicAccount.update({ where: { id: accountId }, data: { lastLoginAt: new Date() } }),
  ]);
  return { token, expiresAt };
}

/** Signs in, or hands out a short-lived registration token when the (now proven) number has no account yet. */
export async function verifyClinicOtp(rawPhone: string, code: string, meta: Meta) {
  await requireProgram();
  rateLimit(`clinic:verify:ip:${meta.ip ?? "unknown"}`, 40, 10 * 60_000);
  const { phone, hash } = mobile(rawPhone);
  await consumeOtp(hash, code);
  const account = await prisma.clinicAccount.findUnique({ where: { phoneHash: hash } });
  if (!account) return { session: null, registrationToken: encryptField(JSON.stringify({ k: "clinic-register", phone, exp: Date.now() + REGISTER_MINUTES * 60_000 })) };
  if (account.status !== "ACTIVE") throw lockedAccount();
  return { session: await openSession(account.id, meta), registrationToken: null };
}

function readRegistration(token: string) {
  try {
    const v = JSON.parse(decryptField(token) ?? "null") as { k?: string; phone?: string; exp?: number } | null;
    if (v?.k === "clinic-register" && v.phone && (v.exp ?? 0) > Date.now()) return v.phone;
  } catch {
    // Tampered or not ours: same answer as expired.
  }
  throw new AppError("BAD_REQUEST", "Phiên đăng ký đã hết hạn. Vui lòng xác thực lại số điện thoại.", undefined, "REGISTRATION_EXPIRED");
}

/** Usable at once: Vtech checks accounts when a gift is requested, not here. */
export async function registerClinic(input: { registrationToken: string; clinicName: string; contactName: string; address: string; termsVersion: string }, meta: Meta) {
  const program = await requireProgram();
  const phone = readRegistration(input.registrationToken);
  if (input.termsVersion !== program.termsVersion) throw conflict("Điều khoản chương trình vừa được cập nhật. Vui lòng tải lại trang và đọc lại.", "TERMS_CHANGED");
  const hash = phoneHash(phone)!;
  if (await prisma.clinicAccount.findUnique({ where: { phoneHash: hash }, select: { id: true } })) throw conflict("Số điện thoại này đã có tài khoản. Vui lòng đăng nhập lại.", "PHONE_TAKEN");
  const account = await prisma.$transaction(async (tx) => {
    const a = await tx.clinicAccount.create({
      data: {
        clinicName: input.clinicName, contactName: input.contactName, address: input.address, phoneEnc: encryptField(phone), phoneHash: hash,
        termsAcceptedAt: new Date(), termsVersion: program.termsVersion, balance: { create: {} },
      },
    });
    await audit({ clinicAccountId: a.id, clinicName: a.clinicName, contactName: a.contactName, sessionId: "", ...meta }, { action: "clinic.register", entityType: "ClinicAccount", entityId: a.id, metadata: { termsVersion: a.termsVersion } }, tx);
    return a;
  });
  return openSession(account.id, meta);
}

/** The signed-in clinic, or null. Suspended accounts are signed out everywhere at once. */
export async function clinicFromToken(token: string | undefined, meta: Meta = {}): Promise<ClinicActor | null> {
  if (!token) return null;
  const s = await prisma.clinicSession.findUnique({ where: { tokenHash: hashToken(token) }, include: { account: true } });
  if (!s || s.revokedAt || s.expiresAt < new Date() || s.account.status !== "ACTIVE") return null;
  if (Date.now() - s.lastUsedAt.getTime() > 3_600_000) {
    await prisma.clinicSession.update({ where: { id: s.id }, data: { lastUsedAt: new Date(), expiresAt: new Date(Date.now() + SESSION_DAYS * DAY) } });
  }
  return { clinicAccountId: s.accountId, clinicName: s.account.clinicName, contactName: s.account.contactName, sessionId: s.id, ip: meta.ip ?? null, userAgent: meta.userAgent ?? null };
}

export async function logoutClinic(token: string | undefined) {
  if (token) await prisma.clinicSession.updateMany({ where: { tokenHash: hashToken(token), revokedAt: null }, data: { revokedAt: new Date() } });
}

export async function clinicProfile(clinic: ClinicActor) {
  const program = await requireProgram();
  const [a, wallet] = await Promise.all([prisma.clinicAccount.findUniqueOrThrow({ where: { id: clinic.clinicAccountId } }), getWallet(clinic.clinicAccountId)]);
  return { clinicName: a.clinicName, contactName: a.contactName, address: a.address, phone: decryptField(a.phoneEnc)!, termsVersion: a.termsVersion, termsAcceptedAt: a.termsAcceptedAt, wallet, waitDays: program.waitDays };
}

export async function updateClinicProfile(clinic: ClinicActor, input: { clinicName: string; contactName: string; address: string }) {
  await requireProgram();
  await prisma.$transaction(async (tx) => {
    const before = await tx.clinicAccount.findUniqueOrThrow({ where: { id: clinic.clinicAccountId } });
    await tx.clinicAccount.update({ where: { id: before.id }, data: input });
    await audit(clinic, { action: "clinic.update", entityType: "ClinicAccount", entityId: before.id, metadata: { from: before.clinicName, to: input.clinicName } }, tx);
  });
  return { ok: true };
}

/** Point movements, newest first. Each says which card or gift it is about, never whose patient. */
export async function clinicLedger(clinic: ClinicActor, params: { page: number; pageSize: number }) {
  await requireProgram();
  await getWallet(clinic.clinicAccountId); // applies expiry that is due
  const where = { accountId: clinic.clinicAccountId };
  const now = new Date();
  const [rows, total] = await Promise.all([
    prisma.rewardLedgerEntry.findMany({
      where, orderBy: [{ createdAt: "desc" }, { id: "desc" }], skip: (params.page - 1) * params.pageSize, take: params.pageSize,
      include: { claim: { select: { availableAt: true, heldAt: true, expiresAt: true, status: true, product: { select: { name: true } }, warrantyCode: { select: { code: true } } } }, redemption: { select: { number: true, giftName: true } } },
    }),
    prisma.rewardLedgerEntry.count({ where }),
  ]);
  return {
    items: rows.map((e) => ({
      id: e.id, kind: e.kind, delta: e.delta, balanceAfter: e.balanceAfter, reason: e.reason, createdAt: e.createdAt, unitCount: e.unitCount, pointsPerTooth: e.pointsPerTooth,
      card: e.claim ? { code: e.claim.warrantyCode.code, product: e.claim.product.name } : null,
      /** When these points become spendable; only while they are still pending. */
      pendingUntil: e.delta > 0 && e.claim?.status === "ACTIVE" && !e.claim.heldAt && e.claim.availableAt > now ? e.claim.availableAt : null,
      held: Boolean(e.delta > 0 && e.claim?.status === "ACTIVE" && e.claim.heldAt),
      redemption: e.redemption ? { number: e.redemption.number, giftName: e.redemption.giftName } : null,
    })),
    total,
  };
}
