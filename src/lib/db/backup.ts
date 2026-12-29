import type { Contact, Interaction, Job, Template } from "@/lib/domain/types";

export interface Backup {
  jobs: Job[];
  contacts: Contact[];
  interactions: Interaction[];
  templates: Template[];
}

const REQUIRED: Record<keyof Backup, string[]> = {
  jobs: ["id", "company", "role", "location", "status"],
  contacts: ["id", "jobId", "name"],
  interactions: ["id", "jobId", "date"],
  templates: ["id", "title", "body"],
};

const STATUSES = ["TO_APPLY", "APPLIED", "FOLLOW_UP", "INTERVIEW", "OFFER", "REJECTED"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseBackup(text: string): Backup {
  const data: unknown = JSON.parse(text);
  if (!isRecord(data)) throw new Error("Not a backup file.");

  for (const [table, fields] of Object.entries(REQUIRED)) {
    const rows = data[table];
    if (!Array.isArray(rows)) throw new Error(`Missing table: ${table}`);

    for (const row of rows) {
      if (!isRecord(row) || fields.some((field) => typeof row[field] !== "string")) {
        throw new Error(`Invalid record in ${table}`);
      }
      if (table === "jobs") {
        if (!STATUSES.includes(row.status as string)) throw new Error("Invalid job status");
        if (!Array.isArray(row.tags)) throw new Error("Invalid job tags");
      }
    }
  }

  return data as unknown as Backup;
}