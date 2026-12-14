"use client";

import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  Plus,
  SearchCheck,
  Send,
  Users,
} from "lucide-react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { Job, JobStatus } from "@/lib/domain/types";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

function getTodayStr() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function DashboardPage() {
  const jobs = useLiveQuery(() => db.jobs.toArray()) ?? [];

  const today = getTodayStr();

  // KPIs
  const total = jobs.length;
  const toApply = jobs.filter(j => j.status === JobStatus.ToApply).length;
  const applied = jobs.filter(j => j.status === JobStatus.Applied).length;
  const interview = jobs.filter(j => j.status === JobStatus.Interview).length;

  // Due / Upcoming
  const activeJobs = jobs.filter(j => j.status !== JobStatus.Rejected && j.status !== JobStatus.Offer);
  const overdue = activeJobs.filter(
    (j) => j.nextFollowUpDate && j.nextFollowUpDate < today
  );
  
  const dueToday = activeJobs.filter(
    (j) => j.nextFollowUpDate === today
  );

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 pb-28 pt-6 sm:px-6 lg:px-8">
      <header className="motion-safe:animate-[fade-slide-in_420ms_ease-out_both]">
        <Card className="overflow-hidden border-border/70 bg-card/70">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(37,99,235,0.14),transparent_35%),radial-gradient(circle_at_bottom_left,rgba(196,181,253,0.08),transparent_32%)]" />
          <CardHeader className="relative py-6 sm:py-7">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              <CheckCircle2 className="size-4" /> Application overview
            </div>
            <CardTitle className="text-3xl tracking-tight sm:text-4xl">Good to see you</CardTitle>
            <CardDescription className="max-w-2xl text-sm sm:text-base">
              Keep your application pipeline moving with the next clear action.
            </CardDescription>
          </CardHeader>
        </Card>
      </header>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <KpiCard label="To Apply" value={toApply} icon={ClipboardCheck} tone="secondary" />
        <KpiCard label="Applied" value={applied} icon={Send} tone="primary" />
        <KpiCard label="Interviews" value={interview} icon={Users} tone="accent" />
        <KpiCard label="Total Jobs" value={total} icon={BriefcaseBusiness} tone="muted" />
      </section>

      <section className="space-y-4 motion-safe:animate-[fade-slide-in_500ms_ease-out_both]">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Action Required</h2>
          <Badge variant="outline" className="hidden sm:inline-flex">
            {overdue.length + dueToday.length} open
          </Badge>
        </div>

        {overdue.length === 0 && dueToday.length === 0 && (
          <Card className="border-dashed bg-card/50">
            <CardContent className="flex min-h-40 flex-col items-center justify-center py-8 text-center">
              <div className="mb-3 flex size-11 items-center justify-center rounded-full bg-success/10 text-success">
                <CheckCircle2 className="size-5" />
              </div>
              <p className="font-semibold">You’re all caught up</p>
              <p className="mt-1 text-sm text-muted-foreground">No follow-ups are overdue or due today.</p>
            </CardContent>
          </Card>
        )}

        {overdue.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-destructive">Overdue</h3>
            {overdue.map((j, idx) => (
              <JobTaskCard key={j.id} job={j} type="overdue" index={idx} />
            ))}
          </div>
        )}

        {dueToday.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Due Today</h3>
            {dueToday.map((j, idx) => (
              <JobTaskCard key={j.id} job={j} type="today" index={idx + overdue.length} />
            ))}
          </div>
        )}
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 motion-safe:animate-[fade-slide-in_620ms_ease-out_both]">
        <Card className="bg-gradient-to-br from-primary/12 via-card to-card">
          <CardContent className="flex min-h-40 flex-col items-center justify-center gap-5 py-6 text-center sm:flex-row sm:justify-between sm:text-left">
            <div>
              <p className="text-sm text-muted-foreground">Fast capture</p>
              <p className="text-lg font-semibold">Create a new application</p>
            </div>
            <Link
              href="/jobs/new"
              className="inline-flex h-12 w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-primary px-5 py-2 text-sm font-medium text-primary-foreground shadow-soft transition-[background-color,color,transform] hover:brightness-95 active:scale-[0.99] sm:w-auto"
            >
              <Plus className="size-4" />
              New Job
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex min-h-40 flex-col items-center justify-center gap-5 py-6 text-center sm:flex-row sm:justify-between sm:text-left">
            <div>
              <p className="text-sm text-muted-foreground">Pipeline overview</p>
              <p className="text-lg font-semibold">Review all applications</p>
            </div>
            <Link
              href="/jobs"
              className="inline-flex h-12 w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-border bg-card/60 px-5 py-2 text-sm font-medium text-foreground shadow-soft transition-[background-color,color,transform] hover:bg-accent active:scale-[0.99] sm:w-auto"
            >
              <SearchCheck className="size-4" />
              Open List
            </Link>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}

function KpiCard({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number;
  icon: typeof BriefcaseBusiness;
  tone: "primary" | "secondary" | "accent" | "muted";
}) {
  const toneClasses = {
    primary: "bg-primary/10 text-primary",
    secondary: "bg-secondary text-secondary-foreground",
    accent: "bg-accent text-accent-foreground",
    muted: "bg-muted text-muted-foreground",
  };

  return (
    <Card className="group motion-safe:animate-[fade-slide-in_460ms_ease-out_both] transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-elevated">
      <CardContent className="flex min-h-32 flex-col items-center justify-center py-4 text-center sm:min-h-36">
        <div className={`mb-3 flex size-9 items-center justify-center rounded-xl ${toneClasses[tone]}`}>
          <Icon className="size-4" />
        </div>
        <div className="text-3xl font-semibold tracking-tight sm:text-4xl">{value}</div>
        <div className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground sm:text-xs">
          {label}
        </div>
      </CardContent>
    </Card>
  );
}

function JobTaskCard({
  job,
  type,
  index,
}: {
  job: Job;
  type: "overdue" | "today";
  index: number;
}) {
  const taskStyle =
    type === "overdue"
      ? "border-destructive/25 bg-destructive/5"
      : "border-border/80 bg-card/75";

  return (
    <Link
      href={`/jobs/${job.id}`}
      className={`group block rounded-xl border p-4 shadow-soft transition-[transform,box-shadow,border-color,background-color] duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-elevated focus-visible:outline-none ${taskStyle} motion-safe:animate-[fade-slide-in_380ms_ease-out_both]`}
      style={{ animationDelay: `${80 + index * 40}ms` }}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="truncate font-semibold tracking-tight">{job.company}</div>
          <div className="mt-0.5 truncate text-sm text-muted-foreground">{job.role}</div>
        </div>
        <Badge variant={statusVariant(job.status)} className="shrink-0">
          {statusLabel(job.status)}
        </Badge>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Clock3 className="size-3.5" />
          <span>Follow-up: {job.nextFollowUpDate}</span>
        </div>
        <div className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-primary sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">
          Open
          <ArrowRight className="size-3" />
        </div>
      </div>
    </Link>
  );
}

function statusLabel(status: JobStatus) {
  switch (status) {
    case JobStatus.ToApply: return "To apply";
    case JobStatus.Applied: return "Applied";
    case JobStatus.FollowUp: return "Follow-up";
    case JobStatus.Interview: return "Interview";
    case JobStatus.Offer: return "Offer";
    case JobStatus.Rejected: return "Rejected";
  }
}

function statusVariant(status: JobStatus) {
  switch (status) {
    case JobStatus.ToApply: return "secondary" as const;
    case JobStatus.Applied: return "default" as const;
    case JobStatus.FollowUp: return "warning" as const;
    case JobStatus.Interview: return "default" as const;
    case JobStatus.Offer: return "success" as const;
    case JobStatus.Rejected: return "destructive" as const;
  }
}
