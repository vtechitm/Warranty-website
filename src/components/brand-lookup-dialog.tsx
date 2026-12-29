"use client";

import { useCallback, useEffect, useRef } from "react";
import { X } from "lucide-react";
import { LookupForm } from "@/components/lookup-form";

const HASH = "#tra-cuu";

/**
 * The card lookup, hidden until the visitor asks for it. It follows the address: any link to #tra-cuu opens it, on
 * this page or from another one (articles link to /#tra-cuu), and the browser's Back button closes it.
 */
export function LookupDialog({ prefix, makerHref }: {
  prefix: string;
  /** The section with the blank maker's own warranty lookup, when the brand has one. */
  makerHref: string | null;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  /** True when a link on this page opened it, i.e. the history has an entry to step back over. */
  const openedHere = useRef(false);

  useEffect(() => {
    const sync = () => {
      const d = ref.current;
      if (!d) return;
      if (location.hash === HASH) {
        if (!d.open) d.showModal();
      } else {
        openedHere.current = false;
        if (d.open) d.close();
      }
    };
    const onHashChange = () => {
      if (location.hash === HASH) openedHere.current = true;
      sync();
    };
    sync();
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  /** After Esc, the button or a click outside: take #tra-cuu off the address so the next click on a link opens it again. */
  const onClose = useCallback(() => {
    if (location.hash !== HASH) return;
    if (openedHere.current) history.back();
    else history.replaceState(history.state, "", location.pathname + location.search);
    openedHere.current = false;
  }, []);

  return (
    <dialog
      ref={ref}
      id="tra-cuu"
      className="bp-lookup-dialog"
      aria-labelledby="bp-lookup-title"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current.close()}
    >
      <div className="bp-stock">
        <h2 id="bp-lookup-title">Tra cứu nguồn gốc</h2>
        <LookupForm variant="paper" prefix={prefix} />
        <p className="bp-stock__note">Mã gồm 2 chữ cái và 8 chữ số, in trên thẻ đi kèm phục hình.</p>
        {makerHref && <p className="bp-stock__alt"><a href={makerHref} className="bp-link">Tra cứu bảo hành của hãng theo mã phôi</a></p>}
        <p className="bp-stock__alt">Bạn là labo? <a href="/lab" rel="nofollow" className="bp-link">Đăng nhập để kích hoạt thẻ</a></p>
        {/* Last, so the code field takes the focus when the card opens. */}
        <button type="button" className="bp-stock__close" aria-label="Đóng" onClick={() => ref.current?.close()}>
          <X aria-hidden="true" />
        </button>
      </div>
    </dialog>
  );
}
