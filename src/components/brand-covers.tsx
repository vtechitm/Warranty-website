"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { Cover } from "@/server/landing-schema";

/** How long each banner stays. */
const HOLD_MS = 6000;
/** A finger has to travel this far sideways to change the banner. */
const SWIPE_PX = 40;

/**
 * The brand's banners at the top of its page, taking turns. They stop while the visitor points at them, uses the
 * controls or has paused them, and never move on their own for visitors who ask for reduced motion.
 */
export function CoverSlides({ covers }: { covers: Cover[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);
  const touchX = useRef<number | null>(null);
  const many = covers.length > 1;
  const go = useCallback((i: number) => setAt((i + covers.length) % covers.length), [covers.length]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  useEffect(() => {
    if (!many || !playing || held) return;
    const next = (at + 1) % covers.length;
    const timer = setInterval(() => {
      // Wait for a slow picture rather than fade to an empty frame.
      if (!document.hidden && root.current?.querySelectorAll("img")[next]?.complete) setAt(next);
    }, HOLD_MS);
    return () => clearInterval(timer);
  }, [at, covers.length, held, many, playing]);

  return (
    <div
      ref={root}
      className="bp-covers"
      role="group"
      aria-roledescription={many ? "băng ảnh" : undefined}
      aria-label="Ảnh bìa"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHeld(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setHeld(true)}
      onBlur={() => setHeld(false)}
      onTouchStart={(e) => { touchX.current = e.touches.length === 1 ? e.touches[0].clientX : null; }}
      onTouchEnd={(e) => {
        const dx = touchX.current === null ? 0 : e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (many && Math.abs(dx) > SWIPE_PX) go(at + (dx < 0 ? 1 : -1));
      }}
    >
      {covers.map((s, i) => (
        <picture key={i} className={s.mobileImageUrl ? "bp-cover bp-cover--phone" : "bp-cover"} data-on={i === at ? "" : undefined} aria-hidden={i === at ? undefined : true}>
          {s.mobileImageUrl && <source media="(max-width: 767px)" srcSet={s.mobileImageUrl} />}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={s.imageUrl} alt={s.alt ?? ""} fetchPriority={i === 0 ? "high" : "low"} draggable={false} />
        </picture>
      ))}
      {many && (
        <div className="bp-covers__bar">
          <div className="bp-covers__set">
            <button type="button" className="bp-covers__icon" aria-label="Ảnh trước" onClick={() => go(at - 1)}><ChevronLeft aria-hidden="true" /></button>
            {covers.map((_, i) => (
              <button key={i} type="button" className="bp-covers__dot" aria-label={`Ảnh bìa ${i + 1}`} aria-current={i === at ? "true" : undefined} onClick={() => go(i)} />
            ))}
            <button type="button" className="bp-covers__icon" aria-label="Ảnh sau" onClick={() => go(at + 1)}><ChevronRight aria-hidden="true" /></button>
            <button type="button" className="bp-covers__icon" aria-label={playing ? "Dừng chuyển ảnh" : "Tự chuyển ảnh"} onClick={() => setPlaying(!playing)}>
              {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
