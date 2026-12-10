"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

declare global {
  interface Window {
    _smartsupp?: Record<string, unknown>;
    smartsupp?: ((...args: unknown[]) => void) & { _: unknown[] };
  }
}

export function ensureSmartsupp(): boolean {
  const key = process.env.NEXT_PUBLIC_SMARTSUPP_KEY?.trim();
  if (!key || typeof document === "undefined") return false;

  window._smartsupp = window._smartsupp || {};
  window._smartsupp.key = key;

  if (document.getElementById("ns-smartsupp-bootstrap")) return true;

  const script = document.createElement("script");
  script.id = "ns-smartsupp-bootstrap";
  script.text = `
    window.smartsupp||(function(d){
      var s,c,o=smartsupp=function(){o._.push(arguments)};o._=[];
      s=d.getElementsByTagName('script')[0];c=d.createElement('script');
      c.type='text/javascript';c.charset='utf-8';c.async=true;
      c.src='https://www.smartsuppchat.com/loader.js?';
      s.parentNode.insertBefore(c,s);
    })(document);
  `;
  document.head.appendChild(script);
  return true;
}

export function openSmartsuppChat(): boolean {
  if (!ensureSmartsupp() || typeof window.smartsupp !== "function") return false;
  window.smartsupp("chat:show");
  window.smartsupp("chat:open");
  return true;
}

export function FloatingActions() {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    ensureSmartsupp();
    const onScroll = () => setShowTop(window.scrollY > 360);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <div className="fixed bottom-4 left-4 z-40 md:bottom-6 md:left-6">
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Back to top"
        tabIndex={showTop ? 0 : -1}
        className={`focus-ring ns-btn-press flex h-11 w-11 items-center justify-center rounded-full bg-brand-navy text-white shadow-card transition-[transform,opacity] duration-fast ease-ns hover:bg-brand-navy-800 dark:bg-brand-yellow dark:text-brand-navy ${
          showTop ? "pointer-events-auto translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0"
        }`}
      >
        <ArrowUp size={18} aria-hidden />
      </button>
    </div>
  );
}
