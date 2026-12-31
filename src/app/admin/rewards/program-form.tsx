"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Alert, Field, Input, Textarea } from "@/components/ui/field";
import { apiFetch } from "@/lib/api-client";

type Program = {
  enabled: boolean; claimFrom: string; waitDays: number; expiryMonths: number | null; monthlyCap: number | null;
  termsVersion: string; termsBody: string; flagScanCount: number; flagScanHours: number; flagClinicNames: number;
};

export function ProgramForm({ initial }: { initial: Program }) {
  const router = useRouter();
  const [enabled, setEnabled] = useState(initial.enabled);
  const [legal, setLegal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "red" | "green"; text: string } | null>(null);
  const turningOn = enabled && !initial.enabled;

  return (
    <form
      className="card space-y-5 p-5"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const text = (k: string) => String(f.get(k) ?? "").trim();
        const num = (k: string) => (text(k) === "" ? null : Number(text(k)));
        setBusy(true);
        setMsg(null);
        try {
          await apiFetch("/rewards/program", {
            method: "PUT",
            body: {
              enabled, legalConfirmed: turningOn && legal, claimFrom: text("claimFrom") || null, waitDays: num("waitDays") ?? 30, expiryMonths: num("expiryMonths"), monthlyCap: num("monthlyCap"),
              termsVersion: text("termsVersion"), termsBody: text("termsBody"), flagScanCount: num("flagScanCount"), flagScanHours: num("flagScanHours"), flagClinicNames: num("flagClinicNames"),
            },
          });
          setLegal(false);
          setMsg({ tone: "green", text: "Đã lưu cấu hình." });
          router.refresh();
        } catch (err) {
          setMsg({ tone: "red", text: (err as Error).message });
        } finally {
          setBusy(false);
        }
      }}
    >
      <h2 className="font-semibold">Cấu hình chương trình</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Nhận thẻ kích hoạt từ ngày" hint="Thẻ kích hoạt trước ngày này không được tích."><Input type="date" name="claimFrom" defaultValue={initial.claimFrom} /></Field>
        <Field label="Số ngày chờ" hint="Sau số ngày này điểm mới đổi quà được."><Input type="number" name="waitDays" min={0} max={365} required defaultValue={initial.waitDays} /></Field>
        <Field label="Hạn dùng điểm (tháng)" hint="Tính từ ngày điểm dùng được. Để trống: không hết hạn."><Input type="number" name="expiryMonths" min={1} max={120} defaultValue={initial.expiryMonths ?? ""} /></Field>
        <Field label="Trần điểm mỗi tháng" hint="Mỗi nha khoa. Nên lớn hơn điểm của một ca 32 răng. Để trống: không giới hạn."><Input type="number" name="monthlyCap" min={1} defaultValue={initial.monthlyCap ?? ""} /></Field>
      </div>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">Cờ cảnh báo khi duyệt quà (chỉ nhắc người duyệt, không tự chặn)</legend>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Từ bao nhiêu thẻ"><Input type="number" name="flagScanCount" min={2} max={1000} required defaultValue={initial.flagScanCount} /></Field>
          <Field label="Trong bao nhiêu giờ"><Input type="number" name="flagScanHours" min={1} max={720} required defaultValue={initial.flagScanHours} /></Field>
          <Field label="Từ bao nhiêu tên phòng khám khác nhau"><Input type="number" name="flagClinicNames" min={2} max={100} required defaultValue={initial.flagClinicNames} /></Field>
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-[12rem_1fr]">
        <Field label="Phiên bản điều khoản" hint="Đổi phiên bản mỗi khi sửa nội dung."><Input name="termsVersion" maxLength={40} defaultValue={initial.termsVersion} placeholder="2027-01" /></Field>
        <Field label="Nội dung điều khoản" hint="Nha khoa phải đồng ý khi đăng ký. Nội dung cần luật sư duyệt."><Textarea name="termsBody" rows={8} maxLength={50000} defaultValue={initial.termsBody} /></Field>
      </div>
      <div className="space-y-3 rounded-xl border border-line p-4">
        <label className="flex items-center gap-3 font-semibold"><input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} className="size-5 accent-navy-900" /> Bật chương trình cho nha khoa và labo</label>
        {turningOn && <label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={legal} onChange={(e) => setLegal(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-navy-900" /> Luật sư đã xem và đồng ý chương trình cùng điều khoản này.</label>}
        {!enabled && initial.enabled && <p className="text-sm text-muted">Khi tắt, nha khoa không vào được tài khoản. Điểm đã có được giữ nguyên, và thu hồi hoặc sửa thẻ vẫn điều chỉnh điểm.</p>}
      </div>
      {msg && <div role="status"><Alert tone={msg.tone}>{msg.text}</Alert></div>}
      <Button type="submit" loading={busy} disabled={turningOn && !legal}>Lưu cấu hình</Button>
    </form>
  );
}
