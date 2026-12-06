"use client";

import { useCallback, useEffect, useState } from "react";

const DEFAULT_INTERVAL_MS = 8000;

/**
 * Tab-aware live tracking visibility + timestamp tracker.
 * Calls `onPoll` every `intervalMs` only while the document tab is visible.
 */
export function useTrackPolling(
  enabled: boolean,
  onPoll: () => Promise<unknown> | void,
  intervalMs = DEFAULT_INTERVAL_MS
) {
  const [lastFetchedAt, setLastFetchedAt] = useState<number | null>(null);

  const runPoll = useCallback(async () => {
    if (typeof document !== "undefined" && document.hidden) return;
    await onPoll();
    setLastFetchedAt(Date.now());
  }, [onPoll]);

  useEffect(() => {
    if (!enabled) return;

    setLastFetchedAt(Date.now());
    const id = window.setInterval(() => {
      void runPoll();
    }, intervalMs);

    const onVisibility = () => {
      if (!document.hidden) {
        void runPoll();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [enabled, intervalMs, runPoll]);

  return { lastFetchedAt, refreshNow: runPoll };
}
