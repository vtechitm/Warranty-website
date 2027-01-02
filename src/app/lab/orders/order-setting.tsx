"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Alert, Field, Input } from "@/components/ui/field";
import { apiFetch } from "@/lib/api-client";

export function OrderSettingForm({ initial }: { initial: { acceptsOrders: boolean; publicNote: string | null } }) {
  const router = useRouter();
  const [note, setNote] = useState(initial.publicNote ?? "");
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(acceptsOrders: boolean) {
    setBusy(true);
    setError(null);
    try {
      await apiFetch("/lab-orders/settings", { method: "PUT", body: { acceptsOrders, publicNote: note } });
      setAgreed(false);
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4 space-y-4">
      {error && <Alert>{error}</Alert>}
      <Field label="Ghi chú hiển thị cho nha khoa" hint="Ví dụ: khu vực giao nhận"><Input value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} /></Field>
      {initial.acceptsOrders ? (
        <div className="flex flex-wrap gap-2">
          <Button loading={busy} onClick={() => save(true)}>Lưu ghi chú</Button>
          <Button variant="outline" disabled={busy} onClick={() => save(false)}>Ngừng nhận đơn</Button>
        </div>
      ) : (
        <>
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-navy-900" />
            <span>Labo đồng ý hiển thị tên, địa chỉ, số điện thoại cho nha khoa có tài khoản và nhận đơn đặt răng qua hệ thống.</span>
          </label>
          <Button loading={busy} disabled={!agreed} onClick={() => save(true)}>Bật nhận đơn</Button>
        </>
      )}
    </div>
  );
}
