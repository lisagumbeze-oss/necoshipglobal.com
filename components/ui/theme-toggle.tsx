"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/providers/app-providers";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={cn(
        "focus-ring inline-flex h-touch w-touch items-center justify-center rounded-input border border-ns-border text-slate-600 transition hover:bg-brand-surface-muted dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800",
        className
      )}
    >
      {isDark ? <Sun size={16} aria-hidden /> : <Moon size={16} aria-hidden />}
    </button>
  );
}
