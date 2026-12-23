"use client";

import { useEffect, useState } from "react";
import {
  ThemeSwitcher,
  type ThemePreference,
} from "@react-nx-poc/ui/components/theme-switcher";
import { darkColorScheme, themeStorageKey } from "./settings";

function readPreference(): ThemePreference {
  try {
    const preference = localStorage.getItem(themeStorageKey);
    if (preference === "light" || preference === "dark") return preference;
  } catch {
    // The browser can block storage. System is still available.
  }
  return "system";
}

export function HostThemeControl() {
  const [preference, setPreference] = useState<ThemePreference | null>(null);

  useEffect(() => {
    setPreference(readPreference());

    function syncPreference(event: StorageEvent) {
      if (event.key === themeStorageKey || event.key === null) {
        setPreference(readPreference());
      }
    }

    window.addEventListener("storage", syncPreference);
    return () => window.removeEventListener("storage", syncPreference);
  }, []);

  useEffect(() => {
    if (preference === null) return;
    if (preference !== "system") {
      document.documentElement.dataset.theme = preference;
      return;
    }

    const media = window.matchMedia(darkColorScheme);
    function applySystemTheme() {
      document.documentElement.dataset.theme = media.matches ? "dark" : "light";
    }
    applySystemTheme();
    media.addEventListener("change", applySystemTheme);
    return () => media.removeEventListener("change", applySystemTheme);
  }, [preference]);

  function selectTheme(value: ThemePreference) {
    setPreference(value);
    try {
      localStorage.setItem(themeStorageKey, value);
    } catch {
      // The current page can still apply the selected mode.
    }
  }

  return (
    <ThemeSwitcher value={preference ?? "system"} onChange={selectTheme} />
  );
}
