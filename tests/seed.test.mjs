import test from "node:test";
import assert from "node:assert/strict";
import { seedIfEmpty } from "../src/lib/db/seed.ts";

// Minimal in-memory stand-in for the Dexie tables used by seedIfEmpty.
function fakeDb({ jobs = [], templates = [] } = {}) {
  const table = (rows) => ({
    rows,
    async count() { return this.rows.length; },
    async bulkAdd(items) { this.rows = [...this.rows, ...items]; },
  });
  const db = {
    jobs: table(jobs),
    templates: table(templates),
    transactionTables: null,
    async transaction(mode, ...args) {
      const callback = args.pop();
      db.transactionTables = args;
      return callback();
    },
  };
  return db;
}

const demoJobs = [{ id: "demo-1" }, { id: "demo-2" }];
const demoTemplates = [{ id: "tpl-1" }];

test("seedIfEmpty adds jobs and templates to an empty database", async () => {
  const db = fakeDb();
  const result = await seedIfEmpty(db, demoJobs, demoTemplates);

  assert.deepEqual(result, { jobsAdded: true, templatesAdded: true });
  assert.equal(db.jobs.rows.length, 2);
  assert.equal(db.templates.rows.length, 1);
  assert.ok(db.transactionTables.includes(db.jobs) && db.transactionTables.includes(db.templates));
});

test("seedIfEmpty does not mix demo jobs into existing jobs", async () => {
  const db = fakeDb({ jobs: [{ id: "real" }] });
  const result = await seedIfEmpty(db, demoJobs, demoTemplates);

  assert.deepEqual(result, { jobsAdded: false, templatesAdded: true });
  assert.deepEqual(db.jobs.rows.map((row) => row.id), ["real"]);
});

test("seedIfEmpty keeps existing templates", async () => {
  const db = fakeDb({ templates: [{ id: "mine" }] });
  const result = await seedIfEmpty(db, demoJobs, demoTemplates);

  assert.deepEqual(result, { jobsAdded: true, templatesAdded: false });
  assert.deepEqual(db.templates.rows.map((row) => row.id), ["mine"]);
});

test("a second click adds nothing", async () => {
  const db = fakeDb();
  await seedIfEmpty(db, demoJobs, demoTemplates);
  const result = await seedIfEmpty(db, demoJobs, demoTemplates);

  assert.deepEqual(result, { jobsAdded: false, templatesAdded: false });
  assert.equal(db.jobs.rows.length, 2);
  assert.equal(db.templates.rows.length, 1);
});
