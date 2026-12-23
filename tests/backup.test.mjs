import test from "node:test";
import assert from "node:assert/strict";
import { parseBackup } from "../src/lib/db/backup.ts";

const empty = { jobs: [], contacts: [], interactions: [], templates: [] };

test("parseBackup rejects a file without tables", () => {
  assert.throws(() => parseBackup("{}"), /Missing table/);
});

test("parseBackup rejects a broken job", () => {
  const text = JSON.stringify({ ...empty, jobs: [{ id: "1" }] });
  assert.throws(() => parseBackup(text), /Invalid record/);
});

test("parseBackup accepts a complete backup", () => {
  assert.deepEqual(parseBackup(JSON.stringify(empty)), empty);
});