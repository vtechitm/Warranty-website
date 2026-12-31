"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { Keyboard, QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/field";
import { extractCode, Scanner } from "@/components/qr-scanner";
import { apiFetch, ApiError } from "@/lib/api-client";
import { cn } from "@/lib/cn";

export function CodeEntry({ initialMode, orderId }: { initialMode: "scan" | "manual"; /** Clinic order the card is activated for. */ orderId?: string }) {
  const router = useRouter();
  const [mode, setMode] = useState(initialMode);
  const [code, setCode] = useState("");
  const [error, setError] = useState<{ message: string; reason?: string } | null>(null);
  const [checking, setChecking] = useState(false);

  const check = useCallback(
    async (raw: string) => {
      const c = extractCode(raw);
      if (!c) return;
      setChecking(true);
      setError(null);
      try {
        await apiFetch(`/warranties/${encodeURIComponent(c)}/check`);
        router.push(`/lab/activate/${encodeURIComponent(c)}${orderId ? `?order=${orderId}` : ""}`);
      } catch (e) {
        setError({ message: (e as Error).message, reason: e instanceof ApiError ? e.reason : undefined });
        setChecking(false);
        if (e instanceof ApiError && e.reason === "ALREADY_ACTIVATED") setCode(c);
      }
    },
    [router, orderId],
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-white p-1 ring-1 ring-line">
        {(
          [
            ["scan", "Quét QR", QrCode],
            ["manual", "Nhập mã", Keyboard],
          ] as const
        ).map(([m, label, Icon]) => (
          <button key={m} onClick={() => { setMode(m); setError(null); }} className={cn("flex h-11 items-center justify-center gap-2 rounded-xl font-semibold", mode === m ? "bg-navy-900 text-white" : "text-muted")}>
            <Icon className="size-5" /> {label}
          </button>
        ))}
      </div>

      {error && (
        <Alert tone={error.reason === "ALREADY_ACTIVATED" ? "amber" : "red"}>
          <div className="font-semibold">{error.message}</div>
          {error.reason === "ALREADY_ACTIVATED" && code && (
            <a className="mt-1 inline-block underline" href={`/lab/warranties/${encodeURIComponent(code)}`}>Xem hồ sơ bảo hành</a>
          )}
        </Alert>
      )}

      {mode === "scan" ? (
        <Scanner onResult={check} paused={checking} />
      ) : (
        <form
          className="card space-y-4 p-5"
          onSubmit={(e) => {
            e.preventDefault();
            check(code);
          }}
        >
          <label className="block">
            <span className="label">Mã bảo hành</span>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="OR48291037"
              className="field mono h-14 text-center text-xl font-bold uppercase"
              autoCapitalize="characters"
              autoComplete="off"
              autoFocus
              required
            />
          </label>
          <Button type="submit" size="xl" className="w-full" loading={checking}>KIỂM TRA MÃ</Button>
        </form>
      )}
    </div>
  );
}
