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
