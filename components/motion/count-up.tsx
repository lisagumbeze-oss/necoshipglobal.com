"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Lightweight rAF counter.
 * - Renders the exact final `value` in SSR HTML for crawlers and no-JS users.
 * - Animates once when scrolled into view (850ms, ease-out cubic).
 * - Respects prefers-reduced-motion and data-motion="off".
 */
export function CountUp({
  value,
  durationMs = 850
}: {
  /** Final formatted string, e.g. "340+", "850+", "15K+" */
  value: string;
  durationMs?: number;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const disabled = document.documentElement.getAttribute("data-motion") === "off";
    if (reduced || disabled || typeof IntersectionObserver === "undefined") return;

    const match = value.match(/^(\d+(?:\.\d+)?)(.*)$/);
    if (!match) return;

    const target = Number(match[1]);
    const suffix = match[2] ?? "";
    if (!Number.isFinite(target) || target <= 0) return;

    let rafId = 0;
    let started = false;

    const run = () => {
      if (started) return;
      started = true;
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / durationMs);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(target * eased);
        setDisplay(`${current}${suffix}`);
        if (progress < 1) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          setDisplay(value);
        }
      };
      rafId = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect();
          run();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [value, durationMs]);

  return (
    <span ref={ref} aria-label={value}>
      {display}
    </span>
  );
}
