"use client";

import { useState } from "react";
import { Download, ShieldAlert, Upload } from "lucide-react";
import type { Contact, Interaction, Job, Template } from "@/lib/domain/types";
import { db } from "@/lib/db";
import { useLiveQuery } from "dexie-react-hooks";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Toast } from "@/components/ui/toast";

function getLocalDateString() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function SettingsPage() {
  const jobCount = useLiveQuery(() => db.jobs.count()) ?? 0;
  const contactCount = useLiveQuery(() => db.contacts.count()) ?? 0;
  const templateCount = useLiveQuery(() => db.templates.count()) ?? 0;
  const [importing, setImporting] = useState(false);
  const [pendingImport, setPendingImport] = useState<File | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [toast, setToast] = useState("");

  async function downloadBackup() {
    try {
      const data = {
        jobs: await db.jobs.toArray(),
        contacts: await db.contacts.toArray(),
        interactions: await db.interactions.toArray(),
        templates: await db.templates.toArray(),
        exportedAt: new Date().toISOString(),
        version: 2,
      };

      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `applyflow-backup-${getLocalDateString()}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      setToast("Backup downloaded.");
    } catch (error) {
      console.error(error);
      setToast("Backup could not be created.");
    }
  }

  function handleImportSelection(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setPendingImport(file);
    event.target.value = "";
  }

  async function confirmImport() {
    if (!pendingImport) return;

    setImporting(true);
    try {
      const text = await pendingImport.text();
      const data = JSON.parse(text) as {
        jobs?: Job[];
        contacts?: Contact[];
        interactions?: Interaction[];
        templates?: Template[];
      };

      await db.transaction("rw", db.jobs, db.contacts, db.interactions, db.templates, async () => {
        await db.jobs.clear();
        await db.contacts.clear();
        await db.interactions.clear();
        await db.templates.clear();

        if (data.jobs) await db.jobs.bulkAdd(data.jobs);
        if (data.contacts) await db.contacts.bulkAdd(data.contacts);
        if (data.interactions) await db.interactions.bulkAdd(data.interactions);
        if (data.templates) await db.templates.bulkAdd(data.templates);
      });

      setPendingImport(null);
      setToast("Backup imported successfully.");
    } catch (error) {
      console.error(error);
      setPendingImport(null);
      setToast("Import failed. Choose a valid ApplyFlow backup.");
    } finally {
      setImporting(false);
    }
  }

  async function resetApp() {
    await db.jobs.clear();
    await db.contacts.clear();
    await db.interactions.clear();
    await db.templates.clear();
    setConfirmReset(false);
    setToast("Application data reset.");
  }

  return (
    <>
      <main className="mx-auto max-w-3xl space-y-8 px-4 pb-28 pt-6 sm:px-6 lg:px-8">
        <header className="motion-safe:animate-[fade-slide-in_420ms_ease-out_both]">
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-primary">Preferences</p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Settings</h1>
          <p className="mt-2 text-sm text-muted-foreground">Manage your local data and backup options.</p>
        </header>

        <section className="space-y-4" aria-labelledby="backup-heading">
          <div>
            <h2 id="backup-heading" className="text-xl font-semibold">Data &amp; Backup</h2>
            <p className="mt-1 text-sm text-muted-foreground">Everything is stored locally on this device.</p>
          </div>

          <Card>
            <CardContent className="space-y-5 p-5 sm:p-6">
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                <DataMetric value={jobCount} label="Jobs" />
                <DataMetric value={contactCount} label="Contacts" />
                <DataMetric value={templateCount} label="Templates" />
              </div>

              <div className="border-t border-border pt-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Download className="size-4" />
                    </div>
                    <div>
                      <h3 className="font-semibold">Export data</h3>
                      <p className="mt-1 text-sm text-muted-foreground">Download a complete JSON backup.</p>
                    </div>
                  </div>
                  <Button onClick={() => void downloadBackup()} className="w-full sm:w-auto">
                    <Download className="size-4" /> Download
                  </Button>
                </div>
              </div>

              <div className="border-t border-border pt-5">
                <div className="flex flex-col gap-4">
                  <div className="flex items-start gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                      <Upload className="size-4" />
                    </div>
                    <div>
                      <h3 className="font-semibold">Import data</h3>
                      <p className="mt-1 text-sm text-muted-foreground">Restore an ApplyFlow backup. Existing data will be replaced.</p>
                    </div>
                  </div>
                  <label
                    htmlFor="backup-file"
                    className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-border bg-muted/30 px-4 text-sm font-medium text-foreground transition-colors hover:bg-accent"
                  >
                    <Upload className="size-4" /> Choose backup file
                  </label>
                  <input
                    id="backup-file"
                    type="file"
                    accept="application/json,.json"
                    onChange={handleImportSelection}
                    disabled={importing}
                    className="sr-only"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="space-y-4" aria-labelledby="danger-heading">
          <div>
            <h2 id="danger-heading" className="text-xl font-semibold text-destructive">Danger zone</h2>
            <p className="mt-1 text-sm text-muted-foreground">Irreversible local data actions.</p>
          </div>

          <Card className="border-destructive/25 bg-destructive/5">
            <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
                  <ShieldAlert className="size-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-destructive">Reset application</h3>
                  <p className="mt-1 text-sm text-destructive/80">Permanently delete all jobs and local data.</p>
                </div>
              </div>
              <Button
                variant="destructive"
                onClick={() => setConfirmReset(true)}
                className="w-full sm:w-auto"
              >
                Reset everything
              </Button>
            </CardContent>
          </Card>
        </section>

        <div className="pt-4 text-center text-xs text-muted-foreground">ApplyFlow v0.3.0</div>
      </main>

      <ConfirmDialog
        open={Boolean(pendingImport)}
        onCancel={() => setPendingImport(null)}
        onConfirm={() => void confirmImport()}
        title="Import backup?"
        description={`This replaces all current local data with “${pendingImport?.name ?? "the selected backup"}”.`}
        confirmLabel={importing ? "Importing…" : "Import backup"}
      />

      <ConfirmDialog
        open={confirmReset}
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => void resetApp()}
        title="Reset everything?"
        description="This permanently deletes all jobs, contacts, interactions and templates from this device."
        confirmLabel="Reset application"
      />

      {toast && <Toast message={toast} onClose={() => setToast("")} />}
    </>
  );
}

function DataMetric({ value, label }: { value: number; label: string }) {
  return (
    <div className="rounded-lg border border-border bg-muted/25 px-2 py-3 text-center sm:px-4">
      <div className="text-xl font-semibold tracking-tight sm:text-2xl">{value}</div>
      <div className="mt-1 text-[10px] uppercase tracking-[0.14em] text-muted-foreground sm:text-xs">{label}</div>
    </div>
  );
}
