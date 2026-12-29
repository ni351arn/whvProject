import test from "node:test";
import assert from "node:assert/strict";
import { cn } from "../src/lib/cn.ts";

test("cn lets a page's padding override the CardContent default", () => {
  // CardContent default + the className used by the job cards on /jobs
  assert.equal(cn("p-5 pt-0 sm:p-6 sm:pt-0", "p-4 sm:p-5"), "p-4 sm:p-5");
});

test("cn lets hidden override the Button's inline-flex", () => {
  assert.equal(cn("inline-flex items-center", "hidden sm:inline-flex"), "items-center hidden sm:inline-flex");
});

test("cn skips falsy values and keeps unrelated classes", () => {
  assert.equal(cn("rounded-xl", false, null, undefined, "border"), "rounded-xl border");
});

test("CardContent default does not block a page's top padding on larger screens", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/components/ui/card.tsx", import.meta.url), "utf8");
  const defaults = source.match(/function CardContent[\s\S]*?cn\("([^"]+)"/)[1];

  assert.doesNotMatch(defaults, /pt-0/);
  // The job detail cards pass "p-5": nothing may reset the top padding afterwards.
  const merged = cn(defaults, "p-5").split(" ");
  assert.ok(merged.includes("p-5"));
  assert.ok(!merged.some((name) => /(^|:)pt-0$/.test(name)));
});
