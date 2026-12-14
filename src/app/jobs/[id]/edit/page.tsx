"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { db } from "@/lib/db";
import { Job, JobStatus } from "@/lib/domain/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";

function isoNow() {
  return new Date().toISOString();
}

function statusLabel(status: JobStatus) {
  switch (status) {
    case JobStatus.ToApply:
      return "To apply";
    case JobStatus.Applied:
      return "Applied";
    case JobStatus.FollowUp:
      return "Follow-up";
    case JobStatus.Interview:
      return "Interview";
    case JobStatus.Offer:
      return "Offer";
    case JobStatus.Rejected:
      return "Rejected";
  }
}

type FieldErrors = Partial<Record<"company" | "role" | "location", string>>;

export default function EditJobPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [job, setJob] = useState<Job | null>(null);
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

  useEffect(() => {
    let active = true;

    db.jobs
      .get(id)
      .then((item) => {
        if (!active) return;
        if (item) {
          setJob(item);
          setCompany(item.company);
          setRole(item.role);
          setLocation(item.location);
          setStatus(item.status);
          setNextFollowUpDate(item.nextFollowUpDate || "");
          setTags(item.tags ? item.tags.join(", ") : "");
          setNotes(item.notes || "");
        }
        setLoading(false);
      })
      .catch((error) => {
        console.error(error);
        if (active) {
          setSubmitError("The job could not be loaded.");
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!job) return;

    const errors: FieldErrors = {};
    if (!company.trim()) errors.company = "Company is required.";
    if (!role.trim()) errors.role = "Role is required.";
    if (!location.trim()) errors.location = "Location is required.";

    setFieldErrors(errors);
    setSubmitError("");
    if (Object.keys(errors).length > 0) return;

    setSaving(true);
    const updates: Partial<Job> = {
      company: company.trim(),
      role: role.trim(),
      location: location.trim(),
      status,
      nextFollowUpDate: nextFollowUpDate || undefined,
      tags: tags.split(",").map((tag) => tag.trim()).filter(Boolean),
      notes: notes.trim() || undefined,
      updatedAt: isoNow(),
    };

    try {
      await db.jobs.update(id, updates);
      router.push(`/jobs/${id}`);
    } catch (error) {
      console.error(error);
      setSubmitError("Your changes could not be saved. Please try again.");
      setSaving(false);
    }
  }

  function updateField(
    field: keyof FieldErrors,
    value: string,
    setter: (value: string) => void
  ) {
    setter(value);
    if (fieldErrors[field]) {
      setFieldErrors((current) => ({ ...current, [field]: undefined }));
    }
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-3xl px-4 pb-28 pt-6 sm:px-6 lg:px-8">
        <Skeleton className="mb-5 h-5 w-28" />
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-40" />
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              {[0, 1, 2, 3].map((item) => (
                <Skeleton key={item} className="h-11 w-full" />
              ))}
            </div>
            <Skeleton className="h-32 w-full" />
          </CardContent>
        </Card>
      </main>
    );
  }

  if (!job) {
    return (
      <main className="mx-auto max-w-3xl px-4 pb-28 pt-6 sm:px-6 lg:px-8">
        <Card className="border-dashed">
          <CardContent className="flex min-h-52 flex-col items-center justify-center text-center">
            <h1 className="text-xl font-semibold">Job not found</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              This application may have been deleted or is unavailable.
            </p>
            <Link
              href="/jobs"
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-md border border-border bg-card px-4 text-sm font-medium shadow-soft hover:bg-accent"
            >
              <ArrowLeft className="size-4" /> Back to jobs
            </Link>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 pb-28 pt-6 sm:px-6 lg:px-8">
      <div className="mb-5">
        <Link
          href={`/jobs/${id}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to job
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl sm:text-3xl">Edit job</CardTitle>
          <p className="text-sm text-muted-foreground">
            Update the application details and follow-up.
          </p>
        </CardHeader>

        <CardContent>
          <form onSubmit={onSubmit} noValidate className="space-y-6">
            {submitError && (
              <div
                role="alert"
                className="rounded-lg border border-destructive/25 bg-destructive/10 px-4 py-3 text-sm text-destructive"
              >
                {submitError}
              </div>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="company">
                  Company{" "}
                  <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="company"
                  value={company}
                  onChange={(event) =>
                    updateField("company", event.target.value, setCompany)
                  }
                  aria-invalid={Boolean(fieldErrors.company)}
                  aria-describedby={
                    fieldErrors.company ? "company-error" : undefined
                  }
                  className={
                    fieldErrors.company
                      ? "border-destructive focus-visible:ring-destructive"
                      : ""
                  }
                />
                {fieldErrors.company && (
                  <p
                    id="company-error"
                    className="text-xs text-destructive"
                  >
                    {fieldErrors.company}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">
                  Role <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="role"
                  value={role}
                  onChange={(event) =>
                    updateField("role", event.target.value, setRole)
                  }
                  aria-invalid={Boolean(fieldErrors.role)}
                  aria-describedby={fieldErrors.role ? "role-error" : undefined}
                  className={
                    fieldErrors.role
                      ? "border-destructive focus-visible:ring-destructive"
                      : ""
                  }
                />
                {fieldErrors.role && (
                  <p id="role-error" className="text-xs text-destructive">
                    {fieldErrors.role}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">
                  Location <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="location"
                  value={location}
                  onChange={(event) =>
                    updateField("location", event.target.value, setLocation)
                  }
                  aria-invalid={Boolean(fieldErrors.location)}
                  aria-describedby={
                    fieldErrors.location ? "location-error" : undefined
                  }
                  className={
                    fieldErrors.location
                      ? "border-destructive focus-visible:ring-destructive"
                      : ""
                  }
                />
                {fieldErrors.location && (
                  <p
                    id="location-error"
                    className="text-xs text-destructive"
                  >
                    {fieldErrors.location}
                  </p>
                )}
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
                    <option key={item} value={item}>
                      {statusLabel(item)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="follow-up">Next follow-up</Label>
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
                <p className="text-xs text-muted-foreground">
                  Separate multiple tags with commas.
                </p>
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  rows={5}
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-col gap-2 border-t border-border pt-5 sm:flex-row sm:justify-end">
              <Link
                href={`/jobs/${id}`}
                className="inline-flex h-10 w-full items-center justify-center rounded-md border border-border bg-card px-4 text-sm font-medium text-foreground shadow-soft transition-colors hover:bg-accent sm:w-auto"
              >
                Cancel
              </Link>
              <Button type="submit" size="lg" disabled={saving} className="w-full sm:w-auto">
                <Save className="size-4" />
                {saving ? "Saving…" : "Save changes"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
