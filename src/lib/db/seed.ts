import type { ApplyFlowDB } from "@/lib/db";
import type { Job, Template } from "@/lib/domain/types";

export interface SeedResult {
  jobsAdded: boolean;
  templatesAdded: boolean;
}

// Adds demo templates only if there are none, and demo jobs only if the job list is empty,
// so the demo button never mixes duplicates into real data. One transaction, so a double
// click cannot add the demo twice.
export async function seedIfEmpty(db: ApplyFlowDB, jobs: Job[], templates: Template[]): Promise<SeedResult> {
  return db.transaction("rw", db.jobs, db.templates, async () => {
    const templatesAdded = (await db.templates.count()) === 0;
    if (templatesAdded) await db.templates.bulkAdd(templates);

    const jobsAdded = (await db.jobs.count()) === 0;
    if (jobsAdded) await db.jobs.bulkAdd(jobs);

    return { jobsAdded, templatesAdded };
  });
}
