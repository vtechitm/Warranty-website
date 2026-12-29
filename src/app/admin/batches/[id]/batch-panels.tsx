"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FileSpreadsheet, FileText, FolderArchive, Loader2, Package, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, Field, Input, Select, Textarea } from "@/components/ui/field";
import { apiFetch } from "@/lib/api-client";
import { cn } from "@/lib/cn";

export function BatchProgress({ batchId, initial, quantity }: { batchId: string; initial: number; quantity: number }) {
  const router = useRouter();
  const [count, setCount] = useState(initial);
  useEffect(() => {
    const t = setInterval(async () => {
      const b = await apiFetch<{ status: string; generatedCount: number }>(`/batches/${batchId}`).catch(() => null);
      if (!b) return;
      setCount(b.generatedCount);
      if (b.status === "COMPLETED" || b.status === "FAILED") {
        clearInterval(t);
        router.refresh();
      }
    }, 2000);
    return () => clearInterval(t);
  }, [batchId, router]);
  return (
    <div className="card mb-6 p-5">
      <div className="flex items-center gap-2 text-sm font-semibold"><Loader2 className="size-4 animate-spin" /> Đang sinh mã… {count.toLocaleString("vi-VN")}/{quantity.toLocaleString("vi-VN")}</div>
      <div className="mt-3 h-2 rounded-full bg-surface"><div className="h-full rounded-full bg-navy-900 transition-all" style={{ width: `${(count / quantity) * 100}%` }} /></div>
    </div>
  );
}

/** Filename from Content-Disposition (RFC 5987 filename* preferred). */
function filenameFrom(res: Response, fallback: string) {
  const cd = res.headers.get("content-disposition") ?? "";
  const star = cd.match(/filename\*=UTF-8''([^;]+)/i);
  if (star) return decodeURIComponent(star[1]);
  return cd.match(/filename="([^"]+)"/i)?.[1] ?? fallback;
}

/**
 * Downloads a generated file with visible progress. A plain link gave no feedback while the server
 * built large exports, and on failure showed the raw JSON error in a new tab.
 */
function useDownloader() {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  async function download(key: string, url: string, fallbackName: string) {
    if (busy) return;
    setBusy(key);
    setError(null);
    try {
      const res = await fetch(url, { credentials: "same-origin" });
      if (!res.ok) {
        const json = await res.json().catch(() => null);
        throw new Error(
          json?.error?.message ??
            (res.status === 504 || res.status === 502 ? "Máy chủ xử lý quá lâu — hãy chọn khoảng serial nhỏ hơn rồi thử lại." : `Không tạo được tệp (lỗi ${res.status}).`),
        );
      }
      const blob = await res.blob();
      const href = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = href;
      a.download = filenameFrom(res, fallbackName);
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(href), 60_000);
    } catch (e) {
      setError(e instanceof TypeError ? "Mất kết nối tới máy chủ trong lúc tải. Vui lòng thử lại." : (e as Error).message);
    } finally {
      setBusy(null);
    }
  }
  return { busy, error, download };
}

export function ExportPanel({ batchId, total, templates }: { batchId: string; total: number; templates: { value: string; label: string }[] }) {
  const [template, setTemplate] = useState(templates[0]?.value ?? "a4-3x8");
  const [from, setFrom] = useState(1);
  const [to, setTo] = useState(Math.min(total, 2000));
  const [cut, setCut] = useState(true);
  const { busy, error, download } = useDownloader();
  const count = Math.max(0, to - from + 1);
  const rangeError =
    !Number.isInteger(from) || !Number.isInteger(to) || from < 1 || to < from
      ? "Khoảng serial không hợp lệ"
      : to > total
        ? `Lô chỉ có ${total.toLocaleString("vi-VN")} mã`
        : null;
  const range = `serialFrom=${from}&serialTo=${to}`;
  const base = `/api/v1/batches/${batchId}`;
  const label = (key: string, text: React.ReactNode, icon: React.ReactNode) => (busy === key ? <><Loader2 className="animate-spin" /> Đang tạo tệp…</> : <>{icon} {text}</>);
  return (
    <section className="card p-5">
      <h2 className="font-semibold">Xuất dữ liệu & in nhãn</h2>
      <div className="mt-4 rounded-2xl border border-gold-500/40 bg-gold-300/10 p-4">
        <div className="text-sm font-semibold">Gói dữ liệu cho nhà in thẻ</div>
        <p className="mt-1 text-xs text-muted">
          Một tệp ZIP gồm: Excel có ảnh QR từng mã, tệp CSV để trộn in hàng loạt (InDesign Data Merge, CorelDRAW, BarTender), ảnh QR PNG + SVG và hướng dẫn in. Theo khoảng serial bên dưới (tối đa 10.000 mã/gói).
        </p>
        <Button variant="gold" className="mt-3 w-full" disabled={!!busy || !!rangeError || count > 10_000} onClick={() => download("pkg", `${base}/print-package?${range}`, "goi-in.zip")}>
          {label("pkg", `Tải gói dữ liệu in (${count.toLocaleString("vi-VN")} mã)`, <Package />)}
        </Button>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <Button variant="outline" className="w-full" disabled={!!busy} onClick={() => download("xlsx", `${base}/export`, "danh-sach-ma.xlsx")}>{label("xlsx", "Excel + ảnh QR", <FileSpreadsheet />)}</Button>
        <Button variant="outline" className="w-full" disabled={!!busy || !!rangeError} onClick={() => download("png", `${base}/qr-zip?format=png&${range}`, "qr-png.zip")}>{label("png", "ZIP PNG", <FolderArchive />)}</Button>
        <Button variant="outline" className="w-full" disabled={!!busy || !!rangeError} onClick={() => download("svg", `${base}/qr-zip?format=svg&${range}`, "qr-svg.zip")}>{label("svg", "ZIP SVG", <FolderArchive />)}</Button>
      </div>
      {error && <div className="mt-3"><Alert>{error}</Alert></div>}
      <div className="mt-5 space-y-4 rounded-2xl bg-surface p-4">
        <div className="text-sm font-semibold">In nhãn QR (PDF)</div>
        <Field label="Mẫu nhãn">
          <Select value={template} onChange={(e) => setTemplate(e.target.value)}>
            {templates.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </Select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Serial từ"><Input type="number" min={1} max={total} value={from} onChange={(e) => setFrom(Number(e.target.value))} /></Field>
          <Field label="Serial đến" hint="Tối đa 2.000 nhãn/tệp" error={rangeError ?? (count > 2000 ? "Tối đa 2.000 nhãn mỗi tệp PDF" : null)}>
            <Input type="number" min={1} max={total} value={to} onChange={(e) => setTo(Number(e.target.value))} />
          </Field>
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={cut} onChange={(e) => setCut(e.target.checked)} className="size-4 accent-navy-900" /> Hiển thị đường cắt</label>
        <Button className="w-full" disabled={!!busy || !!rangeError || count > 2000} onClick={() => download("pdf", `${base}/labels?template=${template}&${range}&cutLines=${cut ? 1 : 0}`, "nhan-qr.pdf")}>
          {label("pdf", "Tạo PDF nhãn in", <FileText />)}
        </Button>
        <p className="text-xs text-muted">QR được vẽ dạng vector, kích thước tối thiểu 24 mm, mức sửa lỗi Q — đảm bảo quét tốt khi in.</p>
      </div>
    </section>
  );
}
