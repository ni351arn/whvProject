"use client";

import { createContext, useContext, useEffect, useSyncExternalStore } from "react";
import { parseTheme, resolveTheme, THEME_STORAGE_KEY, type Theme } from "@/lib/theme";

type ThemeContextValue = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  resolvedTheme: "light" | "dark";
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

// The server has no localStorage or matchMedia. useSyncExternalStore renders the
// server snapshot during hydration and switches to the browser value afterwards,
// so the server HTML and the first client render always match.
const themeListeners = new Set<() => void>();

function subscribeTheme(callback: () => void) {
  themeListeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    themeListeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

function readTheme(): Theme {
  return parseTheme(localStorage.getItem(THEME_STORAGE_KEY));
}

const DARK_QUERY = "(prefers-color-scheme: dark)";

function subscribeSystemDark(callback: () => void) {
  const media = window.matchMedia(DARK_QUERY);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function readSystemDark() {
  return window.matchMedia(DARK_QUERY).matches;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore<Theme>(subscribeTheme, readTheme, () => "system");
  const systemDark = useSyncExternalStore(subscribeSystemDark, readSystemDark, () => false);
  const resolvedTheme = resolveTheme(theme, systemDark);

  // Read the browser values here, not resolvedTheme: during hydration
  // resolvedTheme is still the server snapshot ("light") and would undo the
  // class that THEME_INIT_SCRIPT already set.
  useEffect(() => {
    const actual = resolveTheme(readTheme(), readSystemDark());
    document.documentElement.classList.toggle("dark", actual === "dark");
    document.documentElement.style.colorScheme = actual;
  }, [resolvedTheme]);

  function setTheme(nextTheme: Theme) {
    localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    themeListeners.forEach((listener) => listener());
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme, resolvedTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within ThemeProvider");
  return context;
}
