"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Alert, Field, Input } from "@/components/ui/field";
import { apiFetch, ApiError } from "@/lib/api-client";

type Step = "phone" | "code" | "register";

export function ClinicLogin({ next, termsVersion }: { next: string; termsVersion: string }) {
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [token, setToken] = useState("");
  const [channel, setChannel] = useState("");
  const [wait, setWait] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError((e as Error).message);
      if (e instanceof ApiError && e.reason === "REGISTRATION_EXPIRED") setStep("phone");
    } finally {
      setBusy(false);
    }
  }
  const enter = () => window.location.assign(next);

  const send = () => run(async () => {
    const r = await apiFetch<{ channel: string; resendAfterSeconds: number }>("/clinic/auth/otp", { body: { phone } });
    setChannel(r.channel);
    setWait(r.resendAfterSeconds);
    setCode("");
    setStep("code");
  });
  const verify = () => run(async () => {
    const r = await apiFetch<{ signedIn: boolean; registrationToken?: string }>("/clinic/auth/verify", { body: { phone, code } });
    if (r.signedIn) return enter();
    setToken(r.registrationToken!);
    setStep("register");
  });

  return (
    <div className="card p-6">
      {step === "phone" && (
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <div>
            <h1 className="text-xl font-bold">Đăng nhập nha khoa</h1>
            <p className="mt-1 text-sm text-muted">Nhập số điện thoại để nhận mã xác thực. Số chưa có tài khoản sẽ được đăng ký ngay sau đó.</p>
          </div>
          {error && <Alert>{error}</Alert>}
          <Field label="Số điện thoại">
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="tel" autoComplete="tel" placeholder="09xx xxx xxx" required autoFocus />
          </Field>
          <Button type="submit" size="lg" className="w-full" loading={busy}>Gửi mã xác thực</Button>
        </form>
      )}

      {step === "code" && (
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); verify(); }}>
          <div>
            <h1 className="text-xl font-bold">Nhập mã xác thực</h1>
            {channel !== "console" && <p className="mt-1 text-sm text-muted">Mã 6 số đã được gửi qua Zalo tới {phone}, có hiệu lực trong 5 phút.</p>}
          </div>
          {channel === "console" && <Alert tone="amber">Máy chủ thử nghiệm: chưa gửi tin nhắn thật. Mã được in trong nhật ký máy chủ.</Alert>}
          {error && <Alert>{error}</Alert>}
          <Field label="Mã xác thực">
            <Input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" className="mono h-14 text-center text-2xl font-bold" required autoFocus />
          </Field>
          <Button type="submit" size="lg" className="w-full" loading={busy} disabled={code.length !== 6}>Tiếp tục</Button>
          <div className="flex justify-between text-sm">
            <button type="button" className="py-2 text-navy-700 underline" onClick={() => { setStep("phone"); setError(null); }}>Đổi số điện thoại</button>
            <button type="button" className="py-2 text-navy-700 underline disabled:text-muted disabled:no-underline" disabled={wait > 0 || busy} onClick={send}>{wait > 0 ? `Gửi lại sau ${wait} giây` : "Gửi lại mã"}</button>
          </div>
        </form>
      )}

      {step === "register" && (
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            run(async () => {
              await apiFetch("/clinic/auth/register", { body: { registrationToken: token, clinicName: f.get("clinicName"), contactName: f.get("contactName"), address: f.get("address"), termsVersion, acceptTerms: f.get("terms") === "on" } });
              enter();
            });
          }}
        >
          <div>
            <h1 className="text-xl font-bold">Tạo tài khoản nha khoa</h1>
            <p className="mt-1 text-sm text-muted">Số {phone} đã được xác thực. Tài khoản dùng được ngay sau bước này.</p>
          </div>
          {error && <Alert>{error}</Alert>}
          <Field label="Tên nha khoa"><Input name="clinicName" autoComplete="organization" required maxLength={200} autoFocus /></Field>
          <Field label="Người liên hệ"><Input name="contactName" autoComplete="name" required maxLength={120} /></Field>
          <Field label="Địa chỉ nhận quà"><Input name="address" autoComplete="street-address" required maxLength={400} /></Field>
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" name="terms" required className="mt-0.5 size-5 shrink-0 accent-navy-900" />
            <span>Tôi đã đọc và đồng ý với <a href="/nha-khoa/dieu-khoan" target="_blank" className="text-navy-700 underline">điều khoản chương trình</a>.</span>
          </label>
          <Button type="submit" size="lg" className="w-full" loading={busy}>Tạo tài khoản</Button>
        </form>
      )}
    </div>
  );
}
