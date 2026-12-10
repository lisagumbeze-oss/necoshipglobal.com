"use client";

import { QueryClient, QueryClientProvider } from "react-query";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { ToastProvider } from "@/components/feedback/toast-provider";
import { LegalModalHost } from "@/components/public/legal-modal";
import { MotionObserver } from "@/components/motion/motion-observer";
import { SessionProvider } from "next-auth/react";

export type ThemeMode = "light" | "dark";

type ThemeContextValue = {
  theme: ThemeMode;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
};

const THEME_STORAGE_KEY = "necoship-theme";
const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  setTheme: () => {},
  toggleTheme: () => {}
});

export function useTheme() {
  return useContext(ThemeContext);
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>("light");
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
            retry: 1,
            staleTime: 30000
          }
        }
      })
  );

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "dark" || saved === "light") {
        setThemeState(saved);
        document.documentElement.classList.toggle("dark", saved === "dark");
      }
    } catch {
      /* ignore */
    }
  }, []);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  const themeValue = useMemo(
    () => ({ theme, setTheme, toggleTheme }),
    [theme, setTheme, toggleTheme]
  );

  return (
    <SessionProvider>
      <ThemeContext.Provider value={themeValue}>
        <QueryClientProvider client={client}>
          <ToastProvider>
            <MotionObserver />
            {children}
            <LegalModalHost />
          </ToastProvider>
        </QueryClientProvider>
      </ThemeContext.Provider>
    </SessionProvider>
  );
}
