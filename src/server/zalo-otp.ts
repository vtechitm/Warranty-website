import { randomUUID } from "node:crypto";
import { prisma } from "./db";
import { decryptField, encryptField, sha256 } from "./crypto";
import type { OtpProvider } from "./otp";

/**
 * One-time codes through a Zalo Official Account (template message sent to a phone number).
 * The access token lives about 25 hours; the refresh token works once, and each refresh returns a new one. Both are
 * therefore kept (encrypted) in `SystemSetting` and renewed here. Never use the refresh token of another application:
 * whoever refreshes first locks the other out.
 * Codes, tokens and full phone numbers are never logged.
 */
const SEND_URL = "https://business.openapi.zalo.me/message/template";
const OAUTH_URL = "https://oauth.zaloapp.com/v4/oa/access_token";
const TOKEN_KEY = "zalo_oa_token";
const REFRESH_EARLY_MS = 10 * 60_000;
const TIMEOUT_MS = 10_000;
/** The person cannot receive it: no Zalo account on that number, old version, or messages refused. */
const RECIPIENT_ERRORS = new Set([-108, -110, -118, -139, -140, -141]);
const INVALID_TOKEN = -124;

export type ZaloConfig = { appId: string; secretKey: string; refreshToken: string; templateId: string; otpParam: string };
type Token = { accessToken: string; refreshToken: string; expiresAt: number; seed: string };

export class ZaloSendError extends Error {
  constructor(readonly zaloCode: number | null, readonly recipientIssue: boolean) {
    super(`Zalo send failed (${zaloCode ?? "network"})`);
  }
}

export class ZaloOtpProvider implements OtpProvider {
  readonly name = "zalo";
  private token: Token | null = null;
  private refreshing: Promise<Token> | null = null;
  constructor(private cfg: ZaloConfig, private fetchImpl: typeof fetch = fetch) {}

  async send(phone: string, code: string) {
    let error = await this.post(await this.accessToken(), phone, code);
    if (error === INVALID_TOKEN) error = await this.post(await this.accessToken(true), phone, code);
    if (error !== 0) {
      console.error(`[zalo-otp] send failed, error ${error ?? "network"}`);
      throw new ZaloSendError(error, error !== null && RECIPIENT_ERRORS.has(error));
    }
  }

  /** Zalo's error number, 0 when accepted, null when Zalo could not be reached. */
  private async post(accessToken: string, phone: string, code: string): Promise<number | null> {
    try {
      const res = await this.fetchImpl(SEND_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", access_token: accessToken },
        body: JSON.stringify({ phone: phone.replace(/^0/, "84"), template_id: this.cfg.templateId, template_data: { [this.cfg.otpParam]: code }, tracking_id: randomUUID().replace(/-/g, "") }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      const data = (await res.json().catch(() => null)) as { error?: unknown } | null;
      const n = Number(data?.error ?? NaN);
      return Number.isFinite(n) ? n : -100;
    } catch {
      return null;
    }
  }

  private async accessToken(force = false): Promise<string> {
    // A new ZALO_REFRESH_TOKEN in the environment starts over from it.
    const seed = sha256(this.cfg.refreshToken);
    this.token ??= await load();
    const current = this.token?.seed === seed ? this.token : null;
    if (!force && current && current.expiresAt - REFRESH_EARLY_MS > Date.now()) return current.accessToken;
    this.refreshing ??= this.refresh(current?.refreshToken ?? this.cfg.refreshToken, seed).finally(() => { this.refreshing = null; });
    return (await this.refreshing).accessToken;
  }

  private async refresh(refreshToken: string, seed: string): Promise<Token> {
    let data: { access_token?: unknown; refresh_token?: unknown; expires_in?: unknown; error?: unknown } | null = null;
    try {
      const res = await this.fetchImpl(OAUTH_URL, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded", secret_key: this.cfg.secretKey },
        body: new URLSearchParams({ refresh_token: refreshToken, app_id: this.cfg.appId, grant_type: "refresh_token" }).toString(),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      data = await res.json().catch(() => null);
    } catch {
      throw new ZaloSendError(null, false);
    }
    if (typeof data?.access_token !== "string" || typeof data.refresh_token !== "string") {
      console.error(`[zalo-otp] token refresh refused, error ${String(data?.error ?? "?")}. Get a new refresh token and update ZALO_REFRESH_TOKEN.`);
      throw new ZaloSendError(null, false);
    }
    const seconds = Number(data.expires_in) > 0 ? Number(data.expires_in) : 90_000;
    const token: Token = { accessToken: data.access_token, refreshToken: data.refresh_token, expiresAt: Date.now() + seconds * 1000, seed };
    // Saved before anything else: the old refresh token is already dead.
    const valueEnc = encryptField(JSON.stringify(token));
    await prisma.systemSetting.upsert({ where: { key: TOKEN_KEY }, create: { key: TOKEN_KEY, valueEnc }, update: { valueEnc } });
    this.token = token;
    return token;
  }
}

async function load(): Promise<Token | null> {
  const row = await prisma.systemSetting.findUnique({ where: { key: TOKEN_KEY } });
  try {
    return row ? (JSON.parse(decryptField(row.valueEnc)!) as Token) : null;
  } catch {
    return null;
  }
}
