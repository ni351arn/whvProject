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

// Runs inline in <head> before the first paint, so a saved dark theme never
// flashes light. Same rules as parseTheme/resolveTheme above, kept in plain
// ES5 because it is not bundled.
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)});if(t!=="light"&&t!=="dark")t="system";var d=t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var e=document.documentElement;e.classList.toggle("dark",d);e.style.colorScheme=d?"dark":"light"}catch(_){}})();`;
