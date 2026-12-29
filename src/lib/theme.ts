export type Theme = "light" | "dark" | "system";

export const THEME_STORAGE_KEY = "applyflow-theme";

// Turns a stored value into a valid theme; anything unknown falls back to "system".
export function parseTheme(saved: string | null): Theme {
  return saved === "light" || saved === "dark" || saved === "system" ? saved : "system";
}

export function resolveTheme(theme: Theme, systemDark: boolean): "light" | "dark" {
  if (theme === "system") return systemDark ? "dark" : "light";
  return theme;
}
