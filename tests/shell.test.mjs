import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(`../src/${path}`, import.meta.url), "utf8");

// globals.css sets scroll-behavior: smooth on <html>. Next.js warns unless
// <html> carries data-scroll-behavior="smooth" (it then disables smooth
// scrolling during route changes).
test("<html> declares data-scroll-behavior when CSS uses smooth scrolling", async () => {
  const css = await read("app/globals.css");
  const layout = await read("app/layout.tsx");
  if (/scroll-behavior:\s*smooth/.test(css)) {
    assert.match(layout, /<html\b[^>]*data-scroll-behavior="smooth"/);
  }
});

// The body in layout.tsx already reserves room for the fixed BottomNav.
// A page <main> with its own large bottom padding doubles that gap.
test("only the body reserves space for the BottomNav, not each page", async () => {
  const { readdir } = await import("node:fs/promises");
  const layout = await read("app/layout.tsx");
  assert.match(layout, /<body\b[^>]*pb-\[calc\([^\]]*safe-area-inset-bottom\)+\]/);

  const appDir = new URL("../src/app/", import.meta.url);
  const entries = await readdir(appDir, { withFileTypes: true, recursive: true });
  const offenders = [];
  for (const entry of entries) {
    if (!entry.isFile() || entry.name !== "page.tsx") continue;
    const file = `${entry.parentPath ?? entry.path}/${entry.name}`;
    const source = await readFile(file, "utf8");
    for (const [, classes] of source.matchAll(/<main\b[^>]*className="([^"]*)"/g)) {
      if (/(^|\s)pb-/.test(classes)) offenders.push(file);
    }
  }
  assert.deepEqual(offenders, []);
});

// Without this script a saved dark theme flashes light until React hydrates.
test("layout runs THEME_INIT_SCRIPT inside <head>", async () => {
  const layout = await read("app/layout.tsx");
  assert.match(
    layout,
    /<head>\s*<script dangerouslySetInnerHTML=\{\{ __html: THEME_INIT_SCRIPT \}\} \/>\s*<\/head>/,
  );
});

// Tailwind 4 bases dark: on prefers-color-scheme by default. The app toggles
// the .dark class instead, so dark: utilities must follow that class.
test("dark: utilities follow the .dark class, not the OS setting", async () => {
  const css = await read("app/globals.css");
  assert.match(css, /@custom-variant dark \(&:where\(\.dark, \.dark \*\)\);/);
});

// The job detail page uses design tokens (bg-muted, bg-background, ...) so it
// follows both themes. Fixed palette colors and manual dark: overrides drift.
test("job detail page uses theme tokens instead of fixed colors", async () => {
  const source = await read("app/jobs/[id]/page.tsx");
  const fixed = source.match(
    /\b(bg|text|border)-(white|black|(gray|slate|zinc|neutral)-\d+)\b|\bdark:[\w-]+/g,
  );
  assert.equal(fixed, null);
});
