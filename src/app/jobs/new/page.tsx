"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CalendarDays, Save } from "lucide-react";
import { db } from "@/lib/db";
import { Job, JobStatus } from "@/lib/domain/types";
import { generateId } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

function isoNow() {
  return new Date().toISOString();
}

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return getLocalDateString(date);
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

type FieldErrors = Partial<Record<"company" | "role" | "location", string>>;

export default function NewJobPage() {
  const router = useRouter();
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [location, setLocation] = useState("");
  const [status, setStatus] = useState<JobStatus>(JobStatus.ToApply);
  const [nextFollowUpDate, setNextFollowUpDate] = useState("");
  const [tags, setTags] = useState("");
  const [notes, setNotes] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();

    const errors: FieldErrors = {};
    if (!company.trim()) errors.company = "Company is required.";
    if (!role.trim()) errors.role = "Role is required.";
    if (!location.trim()) errors.location = "Location is required.";

    setFieldErrors(errors);
    setSubmitError("");

    if (Object.keys(errors).length > 0) return;

    setSaving(true);
    const now = isoNow();
    const job: Job = {
      id: generateId(),
      company: company.trim(),
      role: role.trim(),
      location: location.trim(),
      status,
      nextFollowUpDate: nextFollowUpDate || undefined,
      tags: tags.split(",").map((tag) => tag.trim()).filter(Boolean),
      notes: notes.trim() || undefined,
      createdAt: now,
      updatedAt: now,
    };

    try {
      await db.jobs.add(job);
      router.push("/jobs");
    } catch (error) {
      console.error(error);
      setSubmitError("The job could not be saved. Please try again.");
      setSaving(false);
    }
  }

  function updateField(field: keyof FieldErrors, value: string, setter: (value: string) => void) {
    setter(value);
    if (fieldErrors[field]) {
      setFieldErrors((current) => ({ ...current, [field]: undefined }));
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 pb-28 pt-6 sm:px-6 lg:px-8">
      <div className="mb-5">
        <Link
          href="/jobs"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to jobs
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl sm:text-3xl">New job</CardTitle>
          <p className="text-sm text-muted-foreground">Add an application and the next useful follow-up.</p>
        </CardHeader>

        <CardContent>
          <form onSubmit={onSubmit} noValidate className="space-y-6">
            {submitError && (
              <div role="alert" className="rounded-lg border border-destructive/25 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {submitError}
              </div>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="company">Company <span className="text-destructive">*</span></Label>
                <Input
                  id="company"
                  value={company}
                  onChange={(event) => updateField("company", event.target.value, setCompany)}
                  placeholder="e.g. Byron Hostel"
                  aria-invalid={Boolean(fieldErrors.company)}
                  aria-describedby={fieldErrors.company ? "company-error" : undefined}
                  className={fieldErrors.company ? "border-destructive focus-visible:ring-destructive" : ""}
                />
                {fieldErrors.company && <p id="company-error" className="text-xs text-destructive">{fieldErrors.company}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">Role <span className="text-destructive">*</span></Label>
                <Input
                  id="role"
                  value={role}
                  onChange={(event) => updateField("role", event.target.value, setRole)}
                  placeholder="e.g. Cleaner / Reception"
                  aria-invalid={Boolean(fieldErrors.role)}
                  aria-describedby={fieldErrors.role ? "role-error" : undefined}
                  className={fieldErrors.role ? "border-destructive focus-visible:ring-destructive" : ""}
                />
                {fieldErrors.role && <p id="role-error" className="text-xs text-destructive">{fieldErrors.role}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Location <span className="text-destructive">*</span></Label>
                <Input
                  id="location"
                  value={location}
                  onChange={(event) => updateField("location", event.target.value, setLocation)}
                  placeholder="e.g. Byron Bay, NSW"
                  aria-invalid={Boolean(fieldErrors.location)}
                  aria-describedby={fieldErrors.location ? "location-error" : undefined}
                  className={fieldErrors.location ? "border-destructive focus-visible:ring-destructive" : ""}
                />
                {fieldErrors.location && <p id="location-error" className="text-xs text-destructive">{fieldErrors.location}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <select
                  id="status"
                  className="h-10 w-full rounded-md border border-input bg-card px-3 text-sm text-foreground shadow-sm"
                  value={status}
                  onChange={(event) => setStatus(event.target.value as JobStatus)}
                >
                  {Object.values(JobStatus).map((item) => (
                    <option key={item} value={item}>{statusLabel(item)}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="follow-up">Next follow-up</Label>
                <div className="mb-2 flex flex-wrap gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => setNextFollowUpDate(addDays(3))}>
                    <CalendarDays className="size-3.5" /> +3 days
                  </Button>
                  <Button type="button" variant="outline" size="sm" onClick={() => setNextFollowUpDate(addDays(7))}>
                    <CalendarDays className="size-3.5" /> +1 week
                  </Button>
                  {nextFollowUpDate && (
                    <Button type="button" variant="ghost" size="sm" onClick={() => setNextFollowUpDate("")}>
                      Clear
                    </Button>
                  )}
                </div>
                <Input
                  id="follow-up"
                  type="date"
                  value={nextFollowUpDate}
                  onChange={(event) => setNextFollowUpDate(event.target.value)}
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="tags">Tags</Label>
                <Input
                  id="tags"
                  value={tags}
                  onChange={(event) => setTags(event.target.value)}
                  placeholder="e.g. hostel, gardening, cash"
                />
                <p className="text-xs text-muted-foreground">Separate multiple tags with commas.</p>
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  rows={5}
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Anything important…"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2 border-t border-border pt-5 sm:flex-row sm:justify-end">
              <Link
                href="/jobs"
                className="inline-flex h-10 w-full items-center justify-center rounded-md border border-border bg-card px-4 text-sm font-medium text-foreground shadow-soft transition-colors hover:bg-accent sm:w-auto"
              >
                Cancel
              </Link>
              <Button type="submit" size="lg" disabled={saving} className="w-full sm:w-auto">
                <Save className="size-4" />
                {saving ? "Saving…" : "Save job"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
