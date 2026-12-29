import type { ApplyFlowDB } from "@/lib/db";

// Clears all tables, all or nothing.
export async function resetAllData(db: ApplyFlowDB) {
  await db.transaction("rw", db.jobs, db.contacts, db.interactions, db.templates, async () => {
    await db.jobs.clear();
    await db.contacts.clear();
    await db.interactions.clear();
    await db.templates.clear();
  });
}
