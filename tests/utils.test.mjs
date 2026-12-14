import test from "node:test";
import assert from "node:assert/strict";

import { cn } from "../src/lib/cn.ts";
import { generateId } from "../src/lib/utils/index.ts";

test("cn merges truthy class names", () => {
  assert.equal(cn("base", false, null, "active", undefined), "base active");
});

test("generateId returns a UUID-shaped string", () => {
  const id = generateId();
  assert.match(id, /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
});
