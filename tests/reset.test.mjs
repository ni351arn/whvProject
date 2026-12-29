import test from "node:test";
import assert from "node:assert/strict";
import { resetAllData } from "../src/lib/db/reset.ts";

// Minimal in-memory stand-in for Dexie: a failing transaction restores every table.
function fakeDb({ failOn } = {}) {
  const table = (name, rows) => ({
    rows,
    async clear() {
      if (name === failOn) throw new Error(`clear ${name} failed`);
      this.rows = [];
    },
  });

  const db = {
    jobs: table("jobs", [{ id: "j1" }]),
    contacts: table("contacts", [{ id: "c1" }]),
    interactions: table("interactions", [{ id: "i1" }]),
    templates: table("templates", [{ id: "t1" }]),
    transactionTables: null,
    async transaction(mode, ...args) {
      const callback = args.pop();
      db.transactionTables = args;
      const snapshot = args.map((t) => t.rows);
      try {
        await callback();
      } catch (error) {
        args.forEach((t, i) => { t.rows = snapshot[i]; });
        throw error;
      }
    },
  };
  return db;
}

test("resetAllData clears all four tables in one transaction", async () => {
  const db = fakeDb();
  await resetAllData(db);

  for (const name of ["jobs", "contacts", "interactions", "templates"]) {
    assert.deepEqual(db[name].rows, [], name);
    assert.ok(db.transactionTables.includes(db[name]), name);
  }
});

test("resetAllData propagates errors so nothing is half deleted", async () => {
  const db = fakeDb({ failOn: "interactions" });
  await assert.rejects(() => resetAllData(db), /clear interactions failed/);

  assert.equal(db.jobs.rows.length, 1);
  assert.equal(db.contacts.rows.length, 1);
});
