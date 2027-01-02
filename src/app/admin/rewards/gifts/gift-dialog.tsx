"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Alert, Field, Input, Textarea } from "@/components/ui/field";
import { apiFetch } from "@/lib/api-client";

type Gift = { id: string; name: string; description: string | null; imageUrl: string | null; pointsCost: number; stock: number; isActive: boolean; sortOrder: number };

export function GiftDialog({ brandId, gift }: { brandId: string; gift?: Gift }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [image, setImage] = useState<string | null>(gift?.imageUrl ?? null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button variant={gift ? "outline" : "primary"} size={gift ? "sm" : "md"} onClick={() => { setImage(gift?.imageUrl ?? null); setError(null); setOpen(true); }}>{gift ? "Sửa" : "Thêm quà"}</Button>
      <Dialog open={open} onClose={() => setOpen(false)} title={gift ? `Sửa ${gift.name}` : "Thêm quà"}>
        <form
          className="space-y-4 text-left"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const n = (k: string) => Number(f.get(k) || 0);
            run(async () => {
              const body = { name: f.get("name"), description: f.get("description"), imageUrl: image, pointsCost: n("pointsCost"), sortOrder: n("sortOrder"), isActive: f.get("isActive") === "on", ...(gift ? { stockChange: n("stockChange") } : { stock: n("stock") }) };
              await apiFetch(gift ? `/rewards/gifts/${gift.id}` : "/rewards/gifts", { method: gift ? "PATCH" : "POST", body });
              setOpen(false);
              router.refresh();
            });
          }}
        >
          {error && <Alert>{error}</Alert>}
          <Field label="Tên quà"><Input name="name" required maxLength={150} defaultValue={gift?.name} /></Field>
          <Field label="Mô tả"><Textarea name="description" rows={2} maxLength={1000} defaultValue={gift?.description ?? ""} /></Field>
          <Field label="Ảnh" hint="JPG, PNG hoặc WebP, tối đa 5 MB. Nên dùng ảnh ngang 4:3.">
            <Input
              type="file" accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                run(async () => {
                  const fd = new FormData();
                  fd.set("file", file);
                  setImage((await apiFetch<{ url: string }>(`/brands/${brandId}/assets`, { body: fd })).url);
                });
              }}
            />
          </Field>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {image && <div className="flex items-center gap-3"><img src={image} alt="" className="h-20 rounded-lg" /><button type="button" className="text-sm underline" onClick={() => setImage(null)}>Bỏ ảnh</button></div>}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Số điểm"><Input name="pointsCost" type="number" min={1} max={1000000} required defaultValue={gift?.pointsCost} /></Field>
            {gift ? (
              <Field label={`Thêm / bớt tồn kho (đang có ${gift.stock})`} hint="Số âm để giảm"><Input name="stockChange" type="number" defaultValue={0} /></Field>
            ) : (
              <Field label="Tồn kho"><Input name="stock" type="number" min={0} required defaultValue={0} /></Field>
            )}
            <Field label="Thứ tự hiển thị"><Input name="sortOrder" type="number" min={0} max={10000} defaultValue={gift?.sortOrder ?? 0} /></Field>
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isActive" defaultChecked={gift?.isActive ?? true} className="size-4 accent-navy-900" /> Cho phép đổi</label>
          <Button type="submit" className="w-full" loading={busy}>Lưu</Button>
        </form>
      </Dialog>
    </>
  );
}
