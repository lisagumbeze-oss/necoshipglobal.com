"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Single shared IntersectionObserver for all [data-animate] and [data-stagger] elements.
 * - Progressive enhancement: SSR HTML is visible by default; `html.ns-js` activates reveal
 *   transitions only on JS-capable devices with reduced-motion off and Save-Data off.
 * - Unobserves each element immediately after first reveal (zero ongoing scroll cost).
 * - Cleans up cleanly on route change and unmount.
 */
export function MotionObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const html = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    const saveData = Boolean(nav.connection?.saveData);
    const disabled = html.getAttribute("data-motion") === "off";

    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-animate], [data-stagger]"));

    if (reduced || saveData || disabled || typeof IntersectionObserver === "undefined") {
      html.classList.remove("ns-js");
      for (const el of targets) {
        el.setAttribute("data-revealed", "true");
      }
      return;
    }

    html.classList.add("ns-js");

    // Reveal elements already inside or above the viewport immediately so nothing flashes.
    const vh = window.innerHeight || 800;
    const pending: HTMLElement[] = [];
    for (const el of targets) {
      if (el.getAttribute("data-revealed") === "true") continue;
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.96) {
        el.setAttribute("data-revealed", "true");
      } else {
        pending.push(el);
      }
    }

    if (pending.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          el.setAttribute("data-revealed", "true");
          observer.unobserve(el);
        }
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -32px 0px"
      }
    );

    for (const el of pending) {
      observer.observe(el);
    }

    return () => {
      observer.disconnect();
    };
  }, [pathname]);

  return null;
}
