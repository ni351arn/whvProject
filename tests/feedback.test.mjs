import test from "node:test";
import assert from "node:assert/strict";
import { withFeedback } from "../src/lib/feedback.ts";

const messages = { success: "Saved.", failure: "Could not save." };

test("withFeedback reports success", async () => {
  const shown = [];
  const ok = await withFeedback(async () => {}, (m) => shown.push(m), messages);
  assert.equal(ok, true);
  assert.deepEqual(shown, ["Saved."]);
});

test("withFeedback reports a failed action instead of failing silently", async (t) => {
  t.mock.method(console, "error", () => {});
  const shown = [];
  const ok = await withFeedback(async () => { throw new Error("db closed"); }, (m) => shown.push(m), messages);
  assert.equal(ok, false);
  assert.deepEqual(shown, ["Could not save."]);
  assert.equal(console.error.mock.callCount(), 1);
});

test("withFeedback shows nothing on success without a success message", async () => {
  const shown = [];
  const ok = await withFeedback(async () => {}, (m) => shown.push(m), { failure: "Could not delete." });
  assert.equal(ok, true);
  assert.deepEqual(shown, []);
});
