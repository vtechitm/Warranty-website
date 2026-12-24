"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Warranty lookup box (landing page & embeddable widget). Opens /w/{code}.
 * `variant="paper"` is the brand-page card-stock style: a label over a ruled line and a hairline ink button.
 */
export function LookupForm({
  target = "_self",
  compact = false,
  accent = "#C9A96E",
  variant = "default",
  prefix = "OR",
}: {
  target?: "_self" | "_blank" | "_top";
  compact?: boolean;
  accent?: string;
  variant?: "default" | "paper";
  /** Brand letters shown in the example code. */
  prefix?: string;
}) {
  const example = `${prefix}48291037`;
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const c = code.trim().toUpperCase().replace(/\s+/g, "");
    if (!/^(?:[A-Z]{2,4}\d{8}|[A-Z]{2,4}\d{2}-[A-Z0-9]{8})$/.test(c)) {
      setError(`Mã bảo hành có dạng ${example} (chữ cái đầu và 8 chữ số)`);
      return;
    }
    setError(null);
    window.open(`/w/${encodeURIComponent(c)}`, target);
  };

  if (variant === "paper") {
    return (
      <form onSubmit={onSubmit} className="bp-lookup" noValidate>
        <label className="bp-lookup__label" htmlFor="bp-lookup-code">Mã in trên thẻ</label>
        <div className="bp-lookup__row">
          <input
            id="bp-lookup-code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={`VD: ${example}`}
            className="bp-lookup__input"
            aria-label="Mã bảo hành"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "bp-lookup-error" : undefined}
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
          />
          <button type="submit" className="bp-btn bp-btn--ink">
            <Search aria-hidden="true" /> Tra cứu
          </button>
        </div>
        {error && <p id="bp-lookup-error" className="bp-lookup__error" role="alert">{error}</p>}
      </form>
    );
  }

  return (
    <form onSubmit={onSubmit} className="w-full">
      <div className={cn("flex gap-2 rounded-2xl bg-white p-2 shadow-lg ring-1 ring-black/5", compact && "shadow-none")}>
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder={`Nhập mã bảo hành, VD: ${example}`}
          className="mono min-w-0 flex-1 rounded-xl px-3 text-base uppercase text-ink outline-none placeholder:normal-case placeholder:tracking-normal"
          aria-label="Mã bảo hành"
          autoCapitalize="characters"
          autoComplete="off"
        />
        <button type="submit" className="inline-flex h-12 items-center gap-2 rounded-xl px-5 font-semibold text-navy-950 transition-opacity hover:opacity-90" style={{ background: accent }}>
          <Search className="size-5" /> <span className="hidden sm:inline">Tra cứu</span>
        </button>
      </div>
      {error && <p className="mt-2 text-sm font-medium text-bad-soft">{error}</p>}
    </form>
  );
}
