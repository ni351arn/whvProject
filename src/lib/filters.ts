export type QuickFilter = "ALL" | "OVERDUE" | "UPCOMING" | "NO_FOLLOW_UP";

export const QUICK_FILTERS: readonly QuickFilter[] = ["ALL", "OVERDUE", "UPCOMING", "NO_FOLLOW_UP"];

export const FILTERS_STORAGE_KEY = "applyflow_filters";

export interface StoredFilters<S extends string> {
  status: S | "ALL";
  quickFilter: QuickFilter;
}

// Reads the saved job-list filters; anything missing, unknown or broken falls back to "ALL".
export function parseFilters<S extends string>(raw: string | null, statuses: readonly S[]): StoredFilters<S> {
  let parsed: { status?: unknown; quickFilter?: unknown } = {};
  try {
    const value: unknown = JSON.parse(raw ?? "{}");
    if (typeof value === "object" && value !== null) parsed = value;
  } catch {
    // broken JSON: use the defaults
  }

  const status = statuses.includes(parsed.status as S) ? (parsed.status as S) : "ALL";
  const quickFilter = QUICK_FILTERS.includes(parsed.quickFilter as QuickFilter)
    ? (parsed.quickFilter as QuickFilter)
    : "ALL";
  return { status, quickFilter };
}

// Changes only the given fields, so two updates in a row (e.g. "Clear all") do not undo each other.
export function mergeFilters<S extends string>(
  raw: string | null,
  statuses: readonly S[],
  patch: Partial<StoredFilters<S>>,
): string {
  return JSON.stringify({ ...parseFilters(raw, statuses), ...patch });
}
