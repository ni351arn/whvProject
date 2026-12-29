import type { ApplyFlowDB } from "@/lib/db";

// Deletes a job together with its contacts and interactions, all or nothing.
export async function deleteJobWithRelations(db: ApplyFlowDB, jobId: string) {
  await db.transaction("rw", db.jobs, db.contacts, db.interactions, async () => {
    await db.contacts.where("jobId").equals(jobId).delete();
    await db.interactions.where("jobId").equals(jobId).delete();
    await db.jobs.delete(jobId);
  });
}
