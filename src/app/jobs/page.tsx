"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import {
  CalendarDays,
  Filter,
  MapPin,
  Plus,
  RotateCcw,
  Search,
  Tags,
  X,
} from "lucide-react";
import { db } from "@/lib/db";
import { seedDemoJobs } from "@/lib/db/demo";
import { Job, JobStatus } from "@/lib/domain/types";
import { FILTERS_STORAGE_KEY, mergeFilters, parseFilters, type QuickFilter, type StoredFilters } from "@/lib/filters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const EMPTY_JOBS: Job[] = [];

function statusLabel(s: JobStatus) {
  switch (s) {
    case JobStatus.ToApply: return "To apply";
    case JobStatus.Applied: return "Applied";
    case JobStatus.FollowUp: return "Follow-up";
    case JobStatus.Interview: return "Interview";
    case JobStatus.Offer: return "Offer";
    case JobStatus.Rejected: return "Rejected";
  }
}

function badgeVariant(status: JobStatus) {
  switch (status) {
    case JobStatus.ToApply: return "secondary" as const;
    case JobStatus.Applied: return "default" as const;
    case JobStatus.FollowUp: return "warning" as const;
    case JobStatus.Interview: return "default" as const;
    case JobStatus.Offer: return "success" as const;
    case JobStatus.Rejected: return "destructive" as const;
  }
}

function getLocalDateString() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const JOB_STATUSES = Object.values(JobStatus);

// Saved filters live in localStorage. useSyncExternalStore renders the server snapshot
// (no saved filters) during hydration and the saved value right after, so the HTML matches.
const filterListeners = new Set<() => void>();

function subscribeFilters(callback: () => void) {
  filterListeners.add(callback);
  return () => {
    filterListeners.delete(callback);
  };
}

function readStoredFilters() {
  try {
    return localStorage.getItem(FILTERS_STORAGE_KEY);
  } catch {
    return null;
  }
}

function saveFilters(patch: Partial<StoredFilters<JobStatus>>) {
  try {
    localStorage.setItem(FILTERS_STORAGE_KEY, mergeFilters(readStoredFilters(), JOB_STATUSES, patch));
  } catch {
    // storage unavailable: filters just are not remembered
  }
  filterListeners.forEach((listener) => listener());
}

export default function JobsPage() {
  const jobs = useLiveQuery(() => db.jobs.toArray()) ?? EMPTY_JOBS;
  
  // -- State --
  const [showFilters, setShowFilters] = useState(false);
  
  // Persistable filters
  const [q, setQ] = useState("");
  const storedFilters = useSyncExternalStore(subscribeFilters, readStoredFilters, () => null);
  const { status, quickFilter } = useMemo(() => parseFilters(storedFilters, JOB_STATUSES), [storedFilters]);
  const setStatus = (next: JobStatus | "ALL") => saveFilters({ status: next });
  const setQuickFilter = (next: QuickFilter) => saveFilters({ quickFilter: next });
  const [selectedTags, setSelectedTags] = useState<string[]>([]);


  // -- Derived Data --
  const availableTags = useMemo(() => {
     const tags = new Set<string>();
     jobs.forEach(j => j.tags?.forEach(t => tags.add(t)));
     return Array.from(tags).sort();
  }, [jobs]);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    const today = getLocalDateString();

    return jobs
      .filter((j) => {
        // 1. Status Filter
        if (status !== "ALL" && j.status !== status) return false;
        
        // 2. Quick Filter
        if (quickFilter === "OVERDUE") {
            if (!j.nextFollowUpDate || j.nextFollowUpDate >= today) return false;
        } else if (quickFilter === "UPCOMING") {
            if (!j.nextFollowUpDate || j.nextFollowUpDate < today) return false;
        } else if (quickFilter === "NO_FOLLOW_UP") {
            if (j.nextFollowUpDate) return false;
        }

        // 3. Tags Filter (AND logic: must have ALL selected tags)
        if (selectedTags.length > 0) {
            const jobTags = j.tags ?? [];
            const hasAll = selectedTags.every(t => jobTags.includes(t));
            if (!hasAll) return false;
        }

        // 4. Text Search
        if (!query) return true;
        return (
          j.company.toLowerCase().includes(query) ||
          j.role.toLowerCase().includes(query) ||
          j.location.toLowerCase().includes(query) ||
          (j.tags ?? []).join(" ").toLowerCase().includes(query)
        );
      })
      .sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""));
  }, [jobs, q, status, quickFilter, selectedTags]);

  // -- Handlers --
  function toggleTag(tag: string) {
    setSelectedTags(prev => 
        prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  }

  function clearFilters() {
      setQ("");
      setStatus("ALL");
      setSelectedTags([]);
      setQuickFilter("ALL");
  }

  const activeFilterCount = (status !== "ALL" ? 1 : 0) + (quickFilter !== "ALL" ? 1 : 0) + selectedTags.length + (q ? 1 : 0);

  return (
    <main className="mx-auto max-w-5xl space-y-5 px-4 pb-28 pt-6 sm:px-6 lg:px-8">
      <header className="flex items-end justify-between gap-4 motion-safe:animate-[fade-slide-in_420ms_ease-out_both]">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-primary">Applications</p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Jobs</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {filtered.length} {filtered.length === 1 ? "application" : "applications"} found
          </p>
        </div>

        <div className="flex shrink-0 gap-2">
          <Button
            variant="outline"
            size="icon"
            aria-label="Add demo jobs"
            title="Add demo jobs"
            onClick={() => void seedDemoJobs()}
            className="sm:hidden"
          >
            <RotateCcw className="size-4" />
          </Button>
          <Button
            variant="outline"
            onClick={() => void seedDemoJobs()}
            className="hidden sm:inline-flex"
          >
            <RotateCcw className="size-4" />
            Demo
          </Button>
          <Link
            href="/jobs/new"
            className="inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-soft transition-[background-color,color,box-shadow,transform] hover:brightness-95 active:scale-[0.99]"
          >
            <Plus className="size-4" />
            <span className="hidden sm:inline">New job</span>
            <span className="sm:hidden">New</span>
          </Link>
        </div>
      </header>

      <Card className="overflow-visible">
        <CardContent className="space-y-3 p-3 sm:p-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                aria-label="Search applications"
                className="h-11 pl-9 pr-10"
                placeholder="Search company, role or location…"
                value={q}
                onChange={(event) => setQ(event.target.value)}
              />
              {q && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setQ("")}
                  className="absolute right-1.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>
            <Button
              type="button"
              variant={showFilters || activeFilterCount > 0 ? "default" : "outline"}
              size="icon"
              aria-label="Toggle filters"
              aria-expanded={showFilters}
              onClick={() => setShowFilters((current) => !current)}
              className="size-11 shrink-0"
            >
              <Filter className="size-4" />
            </Button>
          </div>

          {showFilters && (
            <div className="space-y-4 rounded-lg border border-border bg-muted/35 p-3 motion-safe:animate-[fade-slide-in_180ms_ease-out_both] sm:p-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold">Filters</h2>
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                  >
                    Clear all
                  </button>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="status-filter" className="text-xs font-medium text-muted-foreground">Status</label>
                  <select
                    id="status-filter"
                    className="h-10 w-full rounded-md border border-input bg-card px-3 text-sm text-foreground"
                    value={status}
                    onChange={(event) => setStatus(event.target.value as JobStatus | "ALL")}
                  >
                    <option value="ALL">All statuses</option>
                    {Object.values(JobStatus).map((item) => (
                      <option key={item} value={item}>{statusLabel(item)}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs font-medium text-muted-foreground">Urgency</span>
                  <div className="grid grid-cols-2 gap-1 rounded-md border border-border bg-card p-1 sm:grid-cols-4">
                    {[
                      { id: "ALL", label: "All" },
                      { id: "OVERDUE", label: "Overdue" },
                      { id: "UPCOMING", label: "Upcoming" },
                      { id: "NO_FOLLOW_UP", label: "No follow-up" },
                    ].map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setQuickFilter(option.id as QuickFilter)}
                        className={`min-h-8 rounded px-2 text-xs font-medium transition-colors ${
                          quickFilter === option.id
                            ? "bg-primary text-primary-foreground shadow-sm"
                            : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {availableTags.length > 0 && (
                <div className="space-y-2">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <Tags className="size-3.5" /> Tags
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {availableTags.map((tag) => {
                      const selected = selectedTags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => toggleTag(tag)}
                          className={`min-h-9 rounded-full border px-3 text-xs font-medium transition-colors ${
                            selected
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                          }`}
                        >
                          #{tag}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <section className="space-y-3" aria-label="Applications">
        {filtered.length === 0 ? (
          <Card className="border-dashed bg-card/50">
            <CardContent className="flex min-h-52 flex-col items-center justify-center px-6 py-10 text-center">
              <div className="mb-3 flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <Search className="size-5" />
              </div>
              <h2 className="font-semibold">No applications found</h2>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Try a different search or reset the active filters.
              </p>
              {activeFilterCount > 0 && (
                <Button variant="outline" onClick={clearFilters} className="mt-4">
                  <RotateCcw className="size-4" />
                  Reset filters
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          filtered.map((job) => {
            const today = getLocalDateString();
            const overdue = Boolean(job.nextFollowUpDate && job.nextFollowUpDate < today);

            return (
              <Link key={job.id} href={`/jobs/${job.id}`} className="group block">
                <Card className="transition-[transform,border-color,box-shadow,background-color] duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-elevated">
                  <CardContent className="p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="truncate pr-2 text-lg font-semibold tracking-tight text-foreground">
                          {job.company}
                        </h2>
                        <p className="mt-1 truncate text-sm text-muted-foreground">{job.role}</p>
                      </div>
                      <Badge variant={badgeVariant(job.status)} className="shrink-0">
                        {statusLabel(job.status)}
                      </Badge>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="size-3.5" />
                        {job.location || "No location"}
                      </span>
                      {job.nextFollowUpDate && (
                        <span className={`flex items-center gap-1.5 ${overdue ? "font-semibold text-destructive" : ""}`}>
                          <CalendarDays className="size-3.5" />
                          {overdue ? "Overdue · " : "Follow-up · "}{job.nextFollowUpDate}
                        </span>
                      )}
                    </div>

                    {job.tags && job.tags.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {job.tags.slice(0, 4).map((tag) => (
                          <Badge key={tag} variant="outline" className="px-2 py-0.5 text-[10px]">
                            #{tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </Link>
            );
          })
        )}
      </section>
    </main>
  );
}
