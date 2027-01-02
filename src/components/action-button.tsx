"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, type ButtonProps } from "@/components/ui/button";
import { Alert } from "@/components/ui/field";
import { apiFetch } from "@/lib/api-client";

/** One-click call that refreshes the page and shows the server's `message`, or the error, under the button. */
export function ActionButton({ endpoint, method = "POST", body, confirm, className, children, ...button }: { endpoint: string; method?: string; body?: unknown; confirm?: string } & Omit<ButtonProps, "onClick">) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "red" | "blue"; text: string } | null>(null);
  return (
    <div className={className}>
      <Button
        {...button}
        className="w-full"
        loading={busy}
        onClick={async () => {
          if (confirm && !window.confirm(confirm)) return;
          setBusy(true);
          setMsg(null);
          try {
            const r = await apiFetch<{ message?: string | null } | null>(endpoint, { method, body });
            if (r?.message) setMsg({ tone: "blue", text: r.message });
            router.refresh();
          } catch (e) {
            setMsg({ tone: "red", text: (e as Error).message });
          } finally {
            setBusy(false);
          }
        }}
      >
        {children}
      </Button>
      {msg && <div className="mt-2" role="status"><Alert tone={msg.tone}>{msg.text}</Alert></div>}
    </div>
  );
}
