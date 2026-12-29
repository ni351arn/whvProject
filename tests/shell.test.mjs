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
