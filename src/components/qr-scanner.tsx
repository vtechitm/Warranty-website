"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, CameraOff } from "lucide-react";

/** Card code from a scanned QR (its /w/{code} address) or from typed text. */
export function extractCode(text: string) {
  const fromUrl = text.match(/\/w\/([A-Za-z0-9-]+)/);
  return (fromUrl ? fromUrl[1] : text).trim().toUpperCase().replace(/\s+/g, "");
}

/** Camera QR reader for warranty cards, shared by the lab portal and the clinic area. */
export function Scanner({ onResult, paused }: { onResult: (text: string) => void; paused: boolean }) {
  const id = "qr-reader";
  const scannerRef = useRef<{ stop: () => Promise<void>; isScanning: boolean } | null>(null);
  const [state, setState] = useState<"starting" | "running" | "error">("starting");
  const [message, setMessage] = useState<string | null>(null);
  const lastRef = useRef<string>("");
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { Html5Qrcode } = await import("html5-qrcode");
        if (cancelled) return;
        const scanner = new Html5Qrcode(id, { verbose: false });
        scannerRef.current = scanner;
        await scanner.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: (w: number, h: number) => ({ width: Math.min(w, h) * 0.7, height: Math.min(w, h) * 0.7 }) },
          (text) => {
            if (pausedRef.current || text === lastRef.current) return;
            lastRef.current = text;
            if (navigator.vibrate) navigator.vibrate(60);
            onResult(text);
            setTimeout(() => (lastRef.current = ""), 3000);
          },
          () => {},
        );
        if (!cancelled) setState("running");
      } catch (e) {
        setState("error");
        setMessage(
          window.isSecureContext
            ? "Không mở được camera. Hãy cho phép trình duyệt truy cập camera hoặc dùng chế độ Nhập mã."
            : "Camera chỉ hoạt động trên kết nối HTTPS. Vui lòng dùng chế độ Nhập mã.",
        );
        console.warn(e);
      }
    })();
    return () => {
      cancelled = true;
      const s = scannerRef.current;
      if (s?.isScanning) s.stop().catch(() => {});
    };
  }, [onResult]);

  return (
    <div className="card overflow-hidden">
      <div className="relative aspect-square w-full bg-navy-950">
        <div id={id} className="h-full w-full [&_video]:h-full [&_video]:w-full [&_video]:object-cover" />
        {state !== "running" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center text-white/80">
            {state === "starting" ? <Camera className="size-10 animate-pulse" /> : <CameraOff className="size-10" />}
            <p className="text-sm">{state === "starting" ? "Đang mở camera…" : message}</p>
          </div>
        )}
        {paused && <div className="absolute inset-0 flex items-center justify-center bg-navy-950/70 text-white">Đang kiểm tra mã…</div>}
      </div>
      <p className="px-5 py-3 text-center text-sm text-muted">Đưa mã QR trên thẻ bảo hành vào khung hình</p>
    </div>
  );
}
