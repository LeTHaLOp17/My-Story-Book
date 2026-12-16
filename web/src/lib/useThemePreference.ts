"use client";

import { useCallback, useEffect, useState } from "react";

export type ThemePreference = "auto" | "device" | "dark" | "light";

const STORAGE_KEY = "meridian-theme-pref";

function isDaytimeHour(date = new Date()): boolean {
  const hour = date.getHours();
  return hour >= 6 && hour < 18;
}

export function useThemePreference() {
  const [preference, setPreference] = useState<ThemePreference>("auto");
  const [isDark, setIsDark] = useState<boolean>(true);
  const [clockLabel, setClockLabel] = useState<string>("Night");

  // Load persisted choice on mount
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) as ThemePreference | null;
      if (saved === "auto" || saved === "device" || saved === "dark" || saved === "light") {
        setPreference(saved);
      }
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  // Recompute resolved dark/light state whenever preference, clock, or OS theme changes
  useEffect(() => {
    const compute = () => {
      const now = new Date();
      const daytime = isDaytimeHour(now);
      setClockLabel(daytime ? "Daytime" : "Night");

      if (preference === "dark") {
        setIsDark(true);
      } else if (preference === "light") {
        setIsDark(false);
      } else if (preference === "device") {
        const prefersDark =
          window.matchMedia?.("(prefers-color-scheme: dark)")?.matches ?? true;
        setIsDark(prefersDark);
      } else {
        setIsDark(!daytime);
      }
    };

    compute();

    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    const onMediaChange = () => compute();
    mq?.addEventListener?.("change", onMediaChange);

    const interval = window.setInterval(compute, 30_000);
    return () => {
      mq?.removeEventListener?.("change", onMediaChange);
      window.clearInterval(interval);
    };
  }, [preference]);

  const setAndPersist = useCallback((next: ThemePreference) => {
    setPreference(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const cycleThemePreference = useCallback(() => {
    const order: ThemePreference[] = ["auto", "device", "dark", "light"];
    const idx = order.indexOf(preference);
    setAndPersist(order[(idx + 1) % order.length]);
  }, [preference, setAndPersist]);

  return {
    preference,
    isDark,
    clockLabel,
    setPreference: setAndPersist,
    cycleThemePreference,
  };
}
