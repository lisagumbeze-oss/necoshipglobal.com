import type { CSSProperties, ReactNode } from "react";

export type RevealVariant = "fade-up" | "fade-in" | "scale-in" | "line-draw";

/**
 * Lightweight, Server-Component-compatible scroll reveal wrapper.
 * Powered by app/motion.css and the single shared MotionObserver (zero GSAP / Framer Motion).
 * Content is always visible in SSR HTML and without JavaScript.
 */
export function Reveal({
  children,
  className = "",
  variant = "fade-up",
  stagger = false,
  delay = 0
}: {
  children: ReactNode;
  className?: string;
  variant?: RevealVariant;
  stagger?: boolean;
  /** Optional delay in seconds (<= 2) or milliseconds (> 2) for backward compatibility. */
  delay?: number;
  /** @deprecated Kept for backward compatibility; travel distance is tokenized in app/motion.css */
  y?: number;
  /** @deprecated Kept for backward compatibility; duration is tokenized in app/motion.css */
  duration?: number;
}) {
  const delayMs = delay > 0 ? (delay <= 2 ? Math.round(delay * 1000) : Math.round(delay)) : 0;
  const style: CSSProperties | undefined =
    delayMs > 0 ? ({ "--ns-delay": `${delayMs}ms` } as CSSProperties) : undefined;

  return (
    <div
      className={className}
      data-animate={stagger ? undefined : variant}
      data-stagger={stagger ? "" : undefined}
      style={style}
    >
      {children}
    </div>
  );
}
