import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { mergeFilters, parseFilters } from "../src/lib/filters.ts";

const statuses = ["TO_APPLY", "APPLIED", "FOLLOW_UP", "INTERVIEW", "OFFER", "REJECTED"];

test("parseFilters reads saved filters", () => {
  const raw = JSON.stringify({ status: "APPLIED", quickFilter: "OVERDUE" });
  assert.deepEqual(parseFilters(raw, statuses), { status: "APPLIED", quickFilter: "OVERDUE" });
});

test("parseFilters falls back to ALL for missing, unknown or broken values", () => {
  const all = { status: "ALL", quickFilter: "ALL" };
  assert.deepEqual(parseFilters(null, statuses), all);
  assert.deepEqual(parseFilters("not json", statuses), all);
  assert.deepEqual(parseFilters("null", statuses), all);
  assert.deepEqual(parseFilters(JSON.stringify({ status: "HIRED", quickFilter: "SOON" }), statuses), all);
});

test("two updates in a row keep each other (Clear all)", () => {
  let raw = JSON.stringify({ status: "APPLIED", quickFilter: "OVERDUE" });
  raw = mergeFilters(raw, statuses, { status: "ALL" });
  raw = mergeFilters(raw, statuses, { quickFilter: "ALL" });
  assert.deepEqual(JSON.parse(raw), { status: "ALL", quickFilter: "ALL" });
});

test("jobs page reads saved filters through useSyncExternalStore with a server snapshot", async () => {
  const source = await readFile(new URL("../src/app/jobs/page.tsx", import.meta.url), "utf8");
  assert.match(source, /useSyncExternalStore\(subscribeFilters, readStoredFilters, \(\) => null\)/);
  assert.doesNotMatch(source, /typeof window/);
});
