"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { GiftCard } from "@/server/services/reward-redemptions";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Alert, Field, Input } from "@/components/ui/field";
import { Empty } from "@/components/ui/misc";
import { apiFetch } from "@/lib/api-client";
import { fmtPoints } from "@/lib/rewards";

/** crypto.randomUUID only exists on HTTPS pages; this also works on a plain-HTTP test address. */
function newId() {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 15) | 64;
  b[8] = (b[8] & 63) | 128;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export function GiftList({ gifts, available, contactName, address }: { gifts: GiftCard[]; available: number; contactName: string; address: string }) {
  const router = useRouter();
  const [picked, setPicked] = useState<{ gift: GiftCard; requestId: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  if (!gifts.length) return <div className="card"><Empty>Chưa có món quà nào.</Empty></div>;
  return (
    <>
      {done && <div role="status"><Alert tone="green">Đã gửi yêu cầu {done}. Vtech sẽ kiểm tra rồi giao quà.</Alert></div>}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {gifts.map((g) => {
          const short = g.pointsCost - available;
          return (
            <li key={g.id} className="card flex flex-col overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {g.imageUrl && <img src={g.imageUrl} alt="" className="aspect-[4/3] w-full object-cover" loading="lazy" />}
              <div className="flex flex-1 flex-col p-4">
                <h2 className="font-semibold">{g.name}</h2>
                {g.description && <p className="mt-1 text-sm text-muted">{g.description}</p>}
                <div className="mt-auto pt-4">
                  <div className="mb-2 text-lg font-bold tabular-nums">{fmtPoints(g.pointsCost)}</div>
                  <Button size="lg" className="w-full" disabled={!g.inStock || short > 0} onClick={() => { setError(null); setDone(null); setPicked({ gift: g, requestId: newId() }); }}>
                    {!g.inStock ? "Tạm hết hàng" : short > 0 ? `Còn thiếu ${fmtPoints(short)}` : "Đổi quà"}
                  </Button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <Dialog open={Boolean(picked)} onClose={() => setPicked(null)} title={`Đổi ${picked?.gift.name ?? ""}`} description={picked ? `Trừ ${fmtPoints(picked.gift.pointsCost)} khỏi điểm khả dụng. Hủy được khi Vtech chưa duyệt.` : undefined}>
        <form
          className="space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!picked) return;
            const f = new FormData(e.currentTarget);
            setBusy(true);
            setError(null);
            try {
              const r = await apiFetch<{ number: string }>("/clinic/redemptions", { body: { giftId: picked.gift.id, pointsCost: picked.gift.pointsCost, requestId: picked.requestId, recipientName: f.get("recipientName"), address: f.get("address"), note: f.get("note") } });
              setDone(r.number);
              setPicked(null);
              router.refresh();
            } catch (err) {
              setError((err as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        >
          {error && <Alert>{error}</Alert>}
          <Field label="Người nhận"><Input name="recipientName" defaultValue={contactName} required maxLength={120} /></Field>
          <Field label="Địa chỉ nhận quà"><Input name="address" defaultValue={address} required maxLength={400} /></Field>
          <Field label="Ghi chú"><Input name="note" maxLength={500} /></Field>
          <Button type="submit" size="lg" className="w-full" loading={busy}>Xác nhận đổi quà</Button>
        </form>
      </Dialog>
    </>
  );
}
