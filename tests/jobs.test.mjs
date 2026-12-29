import test from "node:test";
import assert from "node:assert/strict";
import { deleteJobWithRelations } from "../src/lib/db/jobs.ts";

// Minimal in-memory stand-in for the Dexie tables used by deleteJobWithRelations.
function fakeTable(rows) {
  return {
    rows,
    async delete(id) {
      this.rows = this.rows.filter((row) => row.id !== id);
    },
    where(field) {
      return {
        equals: (value) => ({
          delete: async () => {
            this.rows = this.rows.filter((row) => row[field] !== value);
          },
        }),
      };
    },
  };
}

function fakeDb() {
  const db = {
    jobs: fakeTable([{ id: "a" }, { id: "b" }]),
    contacts: fakeTable([{ id: "c1", jobId: "a" }, { id: "c2", jobId: "b" }]),
    interactions: fakeTable([{ id: "i1", jobId: "a" }, { id: "i2", jobId: "b" }]),
    transactionTables: null,
    async transaction(mode, ...args) {
      const callback = args.pop();
      db.transactionTables = args;
      await callback();
    },
  };
  return db;
}

test("deleteJobWithRelations removes the job, its contacts and interactions", async () => {
  const db = fakeDb();
  await deleteJobWithRelations(db, "a");

  assert.deepEqual(db.jobs.rows.map((row) => row.id), ["b"]);
  assert.deepEqual(db.contacts.rows.map((row) => row.id), ["c2"]);
  assert.deepEqual(db.interactions.rows.map((row) => row.id), ["i2"]);
});

test("deleteJobWithRelations runs inside one transaction over all three tables", async () => {
  const db = fakeDb();
  await deleteJobWithRelations(db, "a");

  assert.equal(db.transactionTables.length, 3);
  assert.ok(db.transactionTables.includes(db.jobs));
  assert.ok(db.transactionTables.includes(db.contacts));
  assert.ok(db.transactionTables.includes(db.interactions));
});
