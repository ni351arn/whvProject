import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parseTheme, resolveTheme } from "../src/lib/theme.ts";

const root = new URL("../", import.meta.url);

test("parseTheme accepts known themes and falls back to system", () => {
  assert.equal(parseTheme("light"), "light");
  assert.equal(parseTheme("dark"), "dark");
  assert.equal(parseTheme("system"), "system");
  assert.equal(parseTheme(null), "system");
  assert.equal(parseTheme("purple"), "system");
});

test("resolveTheme follows the system only for the system theme", () => {
  assert.equal(resolveTheme("system", true), "dark");
  assert.equal(resolveTheme("system", false), "light");
  assert.equal(resolveTheme("light", true), "light");
  assert.equal(resolveTheme("dark", false), "dark");
});

// Browser-only values read during the first render caused hydration mismatches.
for (const file of ["src/components/ui/ThemeProvider.tsx", "src/components/ui/OfflineIndicator.tsx"]) {
  test(`${file} reads browser state through useSyncExternalStore with a server snapshot`, async () => {
    const source = await readFile(new URL(file, root), "utf8");

    assert.match(source, /useSyncExternalStore(<\w+>)?\(\w+, .+, \(\) => /);
    assert.doesNotMatch(source, /typeof (window|navigator)/);
    assert.doesNotMatch(source, /useState\(/);
  });
}

// The inline <head> script must pick the same theme as the React provider,
// otherwise the page would switch theme right after hydration.
test("THEME_INIT_SCRIPT applies the same theme as parseTheme/resolveTheme", async () => {
  const { THEME_INIT_SCRIPT, THEME_STORAGE_KEY } = await import("../src/lib/theme.ts");
  for (const saved of [null, "light", "dark", "system", "bogus"]) {
    for (const systemDark of [false, true]) {
      const classes = new Set(["dark"]);
      const html = {
        classList: { toggle: (name, on) => (on ? classes.add(name) : classes.delete(name)) },
        style: {},
      };
      const window = { matchMedia: () => ({ matches: systemDark }) };
      const localStorage = { getItem: (key) => (key === THEME_STORAGE_KEY ? saved : null) };
      new Function("window", "localStorage", "document", THEME_INIT_SCRIPT)(
        window,
        localStorage,
        { documentElement: html },
      );
      const expected = resolveTheme(parseTheme(saved), systemDark);
      assert.equal(classes.has("dark"), expected === "dark", `${saved}/${systemDark}`);
      assert.equal(html.style.colorScheme, expected);
    }
  }
});

test("THEME_INIT_SCRIPT never throws when storage is blocked", async () => {
  const { THEME_INIT_SCRIPT } = await import("../src/lib/theme.ts");
  const localStorage = { getItem: () => { throw new Error("blocked"); } };
  assert.doesNotThrow(() => new Function("localStorage", THEME_INIT_SCRIPT)(localStorage));
});
