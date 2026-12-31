"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Keyboard, QrCode } from "lucide-react";
import { extractCode, Scanner } from "@/components/qr-scanner";
import { Button } from "@/components/ui/button";
import { Alert, Field, Textarea } from "@/components/ui/field";
import { apiFetch, ApiError } from "@/lib/api-client";
import { cn } from "@/lib/cn";
import { fmtDateVN, fmtNumber } from "@/lib/format";

type Card = { code: string; product: string; laboratory: string; unitCount: number; pointsPerTooth: number; points: number; waitDays: number; order: { orderNumber: string; status: string } | null };
type Claimed = { code: string; points: number; unitCount: number; availableAt: string; orderCompleted: boolean };
type Failure = { message: string; reason?: string; code: string };

/** Refusals the clinic can contest, because the card may really be its own. */
const DISPUTABLE = ["ALREADY_CLAIMED", "ORDER_BOUND", "CLAIM_REJECTED"];

export function ScanCard({ initialCode }: { initialCode?: string }) {
  const [mode, setMode] = useState<"scan" | "manual">(initialCode ? "manual" : "scan");
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [card, setCard] = useState<Card | null>(null);
  const [done, setDone] = useState<Claimed | null>(null);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [dispute, setDispute] = useState<"closed" | "open" | "sent">("closed");

  const call = useCallback(async <T,>(path: string, code: string, onOk: (r: T) => void, extra = {}) => {
    setBusy(true);
    setFailure(null);
    try {
      onOk(await apiFetch<T>(path, { body: { code, ...extra } }));
    } catch (e) {
      setFailure({ message: (e as Error).message, reason: e instanceof ApiError ? e.reason : undefined, code });
    } finally {
      setBusy(false);
    }
  }, []);

  const check = useCallback((raw: string) => {
    const code = extractCode(raw);
    if (!code) return;
    setDispute("closed");
    call<Card>("/clinic/cards/check", code, setCard);
  }, [call]);

  useEffect(() => {
    if (initialCode) check(initialCode);
  }, [initialCode, check]);

  const reset = () => { setCard(null); setDone(null); setFailure(null); setTyped(""); setDispute("closed"); setMode(initialCode ? "scan" : mode); };

  if (done) {
    return (
      <div className="card p-6 text-center">
        <CheckCircle2 className="mx-auto size-14 text-emerald-600" />
        <h2 className="mt-3 text-xl font-bold">Đã tích {fmtNumber(done.points)} điểm</h2>
        <p className="mt-1 text-sm text-muted"><span className="mono">{done.code}</span> · {done.unitCount} răng</p>
        <p className="mt-3 text-sm">{new Date(done.availableAt) > new Date() ? `Điểm dùng được từ ${fmtDateVN(done.availableAt)}.` : "Điểm đã dùng được ngay."}</p>
        {done.orderCompleted && <p className="mt-1 text-sm">Đơn đặt răng của thẻ này đã hoàn thành.</p>}
        <Button size="xl" className="mt-6 w-full" onClick={reset}><QrCode /> Quét thẻ tiếp theo</Button>
        <Link href="/nha-khoa/cua-toi" className="mt-4 inline-block py-2 text-sm text-navy-700 underline">Về tổng quan</Link>
      </div>
    );
  }

  if (card) {
    const rows = [["Sản phẩm", card.product], ["Labo", card.laboratory], ["Số răng", `${card.unitCount} răng × ${fmtNumber(card.pointsPerTooth)} điểm`]];
    return (
      <div className="card p-6">
        <div className="mono text-center text-lg font-bold">{card.code}</div>
        <dl className="mt-4 divide-y divide-line border-y border-line text-sm">
          {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-3"><dt className="text-muted">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}
        </dl>
        <div className="py-5 text-center"><div className="text-sm text-muted">Số điểm nhận được</div><div className="text-4xl font-bold tabular-nums">{fmtNumber(card.points)}</div>{card.waitDays > 0 && <div className="mt-1 text-sm text-muted">Dùng được sau {card.waitDays} ngày</div>}</div>
        {card.order && card.order.status !== "COMPLETED" && <div className="mb-4"><Alert tone="blue">Thẻ thuộc đơn {card.order.orderNumber} của nha khoa. Tích điểm cũng là xác nhận đã nhận răng.</Alert></div>}
        {failure && <div className="mb-4"><Alert>{failure.message}</Alert></div>}
        {failure ? (
          <Button size="xl" className="w-full" onClick={reset}>Quét thẻ khác</Button>
        ) : (
          <>
            <Button size="xl" className="w-full" loading={busy} onClick={() => call<Claimed>("/clinic/cards/claim", card.code, setDone)}>Tích điểm</Button>
            <button type="button" className="mt-3 w-full py-2 text-sm text-navy-700 underline" onClick={reset}>Quét thẻ khác</button>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-white p-1 ring-1 ring-line">
        {([["scan", "Quét QR", QrCode], ["manual", "Nhập mã", Keyboard]] as const).map(([m, label, Icon]) => (
          <button key={m} type="button" aria-pressed={mode === m} onClick={() => { setMode(m); setFailure(null); }} className={cn("flex h-11 items-center justify-center gap-2 rounded-xl font-semibold", mode === m ? "bg-navy-900 text-white" : "text-muted")}><Icon className="size-5" /> {label}</button>
        ))}
      </div>

      {failure && (
        <Alert tone={failure.reason === "NOT_ACTIVATED" || failure.reason === "ALREADY_YOURS" ? "amber" : "red"}>
          <div className="font-semibold">{failure.message}</div>
          <div className="mono text-xs">{failure.code}</div>
          {failure.reason && DISPUTABLE.includes(failure.reason) && dispute === "closed" && (
            <button type="button" className="mt-2 py-1 font-semibold underline" onClick={() => setDispute("open")}>Gửi khiếu nại</button>
          )}
        </Alert>
      )}
      {failure && dispute === "open" && (
        <form
          className="card space-y-3 p-4"
          onSubmit={async (e) => {
            e.preventDefault();
            const message = String(new FormData(e.currentTarget).get("message") ?? "");
            await call("/clinic/disputes", failure.code, () => setDispute("sent"), { message });
          }}
        >
          <Field label="Vì sao thẻ này thuộc nha khoa của bạn?" hint="Ví dụ: labo đã làm, ngày nhận răng, mã ca nội bộ. Không ghi tên hoặc số điện thoại bệnh nhân."><Textarea name="message" required maxLength={1000} rows={3} /></Field>
          <Button type="submit" className="w-full" loading={busy}>Gửi khiếu nại</Button>
        </form>
      )}
      {dispute === "sent" && <Alert tone="green">Đã gửi khiếu nại. Vtech sẽ đối chiếu với labo và cập nhật điểm nếu khiếu nại đúng.</Alert>}

      {mode === "scan" ? (
        <Scanner onResult={check} paused={busy} />
      ) : (
        <form className="card space-y-4 p-5" onSubmit={(e) => { e.preventDefault(); check(typed); }}>
          <label className="block">
            <span className="label">Mã trên thẻ</span>
            <input value={typed} onChange={(e) => setTyped(e.target.value.toUpperCase())} placeholder="CE48291037" className="field mono h-14 text-center text-xl font-bold uppercase" autoCapitalize="characters" autoComplete="off" required />
          </label>
          <Button type="submit" size="xl" className="w-full" loading={busy}>Kiểm tra thẻ</Button>
        </form>
      )}
    </div>
  );
}
