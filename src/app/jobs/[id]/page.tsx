"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { ArrowLeft, CalendarDays, Check, Pencil, Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { deleteJobWithRelations } from "@/lib/db/jobs";
import { withFeedback } from "@/lib/feedback";
import {
  Job,
  JobStatus,
  ContactChannel,
  InteractionType
} from "@/lib/domain/types";
import { generateId, copyToClipboard } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Toast } from "@/components/ui/toast";

function isoNow() {
  return new Date().toISOString();
}

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(dateStr: string | undefined, days: number): string {
  const date = dateStr ? new Date(`${dateStr}T12:00:00`) : new Date();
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

export default function JobDetailPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();

  const job = useLiveQuery(() => db.jobs.get(id), [id]);

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [toast, setToast] = useState("");

  if (!job) {
    return (
      <div className="p-8 text-center">
        <p className="opacity-60">Loading or job not found...</p>
        <Link href="/jobs" className="mt-4 inline-block underline">
          Back to jobs
        </Link>
      </div>
    );
  }

  async function updateStatus(status: JobStatus) {
    const updates: Partial<Job> = { status, updatedAt: isoNow() };

    if (status === JobStatus.Applied && !job?.nextFollowUpDate) {
      updates.nextFollowUpDate = addDays(undefined, 3);
    } else if (status === JobStatus.FollowUp) {
      updates.nextFollowUpDate = addDays(undefined, 4);
    } else if (status === JobStatus.Interview) {
      updates.nextFollowUpDate = addDays(undefined, 1);
    }

    await withFeedback(() => db.jobs.update(id, updates), setToast, {
      success: "Status updated.",
      failure: "Status could not be saved. Please try again.",
    });
  }

  async function setFollowUp(days: number) {
    const nextDate = addDays(undefined, days);
    await withFeedback(() => db.jobs.update(id, { nextFollowUpDate: nextDate, updatedAt: isoNow() }), setToast, {
      success: "Follow-up updated.",
      failure: "Follow-up could not be saved. Please try again.",
    });
  }

  async function deleteJob() {
    const deleted = await withFeedback(() => deleteJobWithRelations(db, id), setToast, {
      failure: "The job could not be deleted. Please try again.",
    });
    setConfirmDelete(false);
    if (deleted) router.push("/jobs");
  }

  return (
    <>
      <main className="mx-auto max-w-5xl px-4 pb-28 pt-6 sm:px-6 lg:px-8">
        <div className="mb-5">
          <Link
            href="/jobs"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Back to jobs
          </Link>
        </div>

        <Card className="mb-6 overflow-hidden">
          <CardContent className="relative flex flex-col gap-5 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
            <div className="min-w-0">
              <Badge variant={statusVariant(job.status)} className="mb-3">{statusLabel(job.status)}</Badge>
              <h1 className="break-words text-3xl font-semibold tracking-tight sm:text-4xl">{job.company}</h1>
              <p className="mt-2 text-base text-muted-foreground sm:text-lg">
                {job.role} · {job.location}
              </p>
            </div>
            <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
              <Link
                href={`/jobs/${id}/edit`}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md border border-border bg-card px-4 text-sm font-medium text-foreground shadow-soft transition-colors hover:bg-accent sm:w-auto"
              >
                <Pencil className="size-4" /> Edit
              </Link>
              <Button variant="destructive" onClick={() => setConfirmDelete(true)} className="w-full sm:w-auto">
                <Trash2 className="size-4" /> Delete
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.65fr)_minmax(260px,0.75fr)]">
          <div className="space-y-6">
            
            {/* Status Section */}
            <Card>
              <CardContent className="space-y-4 p-5">
                <h2 className="text-base font-semibold">Status</h2>
                <div className="flex flex-wrap gap-2">
                  {Object.values(JobStatus).map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => updateStatus(item)}
                      aria-pressed={job.status === item}
                      className={`min-h-9 rounded-full border px-3 text-sm font-medium transition-colors ${
                        job.status === item
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                      }`}
                    >
                      {statusLabel(item)}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Follow Up Display */}
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <CalendarDays className="size-4" /> Next follow-up
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {job.nextFollowUpDate ? (
                    <>
                      <span className="text-lg font-semibold">{job.nextFollowUpDate}</span>
                      {job.nextFollowUpDate < getLocalDateString() && (
                        <Badge variant="destructive">Overdue</Badge>
                      )}
                    </>
                  ) : (
                    <span className="text-sm italic text-muted-foreground">None set</span>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Notes */}
            <Card>
              <CardContent className="p-5">
                <h2 className="mb-3 text-sm font-medium text-muted-foreground">Notes</h2>
                <div className="whitespace-pre-wrap text-sm leading-7">
                  {job.notes || <span className="italic text-muted-foreground">No notes</span>}
                </div>
              </CardContent>
            </Card>

            {/* Tags */}
            <Card>
              <CardContent className="p-5">
                <h2 className="mb-3 text-sm font-medium text-muted-foreground">Tags</h2>
                <div className="flex flex-wrap gap-2">
                  {job.tags?.length ? (
                    job.tags.map((tag) => (
                      <Badge key={tag} variant="outline">#{tag}</Badge>
                    ))
                  ) : (
                    <span className="text-sm italic text-muted-foreground">No tags</span>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Templates Component */}
            <TemplatesSection job={job} />
          </div>

          {/* Right Column (Sidebar) */}
          <div className="space-y-6">
              
              {/* Quick Actions */}
              <Card>
                <CardContent className="space-y-3 p-5">
                  <h3 className="text-sm font-semibold">Quick actions</h3>
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant="outline" size="sm" onClick={() => setFollowUp(1)}>
                      <CalendarDays className="size-3.5" /> Tomorrow
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setFollowUp(7)}>
                      <CalendarDays className="size-3.5" /> +1 week
                    </Button>
                    {job.status !== JobStatus.Applied && (
                      <Button variant="secondary" size="sm" onClick={() => updateStatus(JobStatus.Applied)} className="col-span-2">
                        <Check className="size-3.5" /> Mark applied
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Contacts */}
              <ContactsSection jobId={id} />

              {/* Interactions */}
              <InteractionsSection jobId={id} />
          </div>
        </div>

        {/* Confirm Delete Dialog */}
        <ConfirmDialog
          open={confirmDelete}
          onCancel={() => setConfirmDelete(false)}
          onConfirm={deleteJob}
          title="Delete job application?"
          description="This permanently removes the application and cannot be undone."
          confirmLabel="Delete job"
        />

        {toast && <Toast message={toast} onClose={() => setToast("")} />}
      </main>
    </>
  );
}

// ------------------------------------------------------------------
// Subcomponents
// ------------------------------------------------------------------

function TemplatesSection({ job }: { job: Job }) {
  const templates = useLiveQuery(() => db.templates.toArray()) ?? [];
  const contacts = useLiveQuery(() => db.contacts.where("jobId").equals(job.id).toArray()) ?? [];

  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [selectedContactId, setSelectedContactId] = useState("");
  const [templateToast, setTemplateToast] = useState("");

  const selectedTemplate = templates.find((template) => template.id === selectedTemplateId);
  const selectedContact = contacts.find((contact) => contact.id === selectedContactId);

  const preview = useMemo(() => {
    if (!selectedTemplate) return "";

    return selectedTemplate.body
      .replace(/{{role}}/g, job.role || "")
      .replace(/{{company}}/g, job.company || "")
      .replace(/{{location}}/g, job.location || "")
      .replace(/{{name}}/g, selectedContact?.name || "(Name)");
  }, [selectedTemplate, selectedContact, job.role, job.company, job.location]);

  async function copyAndLog() {
    if (!selectedTemplate) return;

    try {
      const ok = await copyToClipboard(preview);
      
      // Log interaction
      await db.interactions.add({
        id: generateId(),
        jobId: job.id,
        date: getLocalDateString(),
        type: selectedTemplate.channel === "WHATSAPP" ? "MSG" : "EMAIL",
        notes: `Template used: ${selectedTemplate.title}`,
        createdAt: isoNow(),
      });
      
      if (ok) {
        setTemplateToast("Copied to clipboard & logged! ✅");
      } else {
        setTemplateToast("Logged to history! (Clipboard blocked, please copy manually)");
      }
    } catch (err) {
      console.error(err);
      setTemplateToast("Error processing request.");
    }
  }

  if (templates.length === 0) return null;

  return (
    <section className="rounded-xl bg-gray-50 p-4 dark:bg-gray-900 border">
      <h2 className="mb-3 text-lg font-semibold">Message Templates</h2>
      
      <div className="space-y-3">
        <div>
           <label className="text-xs font-medium opacity-70">1. Choose Template</label>
           <select 
             className="w-full rounded border p-2 text-sm bg-white dark:bg-black"
             value={selectedTemplateId}
             onChange={(e) => setSelectedTemplateId(e.target.value)}
           >
             <option value="">-- Select template --</option>
             {templates.map(t => (
               <option key={t.id} value={t.id}>{t.title}</option>
             ))}
           </select>
        </div>

        {selectedTemplate && (
            <div>
              <label className="text-xs font-medium opacity-70">2. Choose Contact (for {"{{name}}"})</label>
              <select 
                className="w-full rounded border p-2 text-sm bg-white dark:bg-black"
                value={selectedContactId}
                onChange={(e) => setSelectedContactId(e.target.value)}
              >
                <option value="">-- No specific contact --</option>
                {contacts.map(c => (
                  <option key={c.id} value={c.id}>{c.name} ({c.channel})</option>
                ))}
              </select>
            </div>
        )}

        {preview && (
          <div className="space-y-2">
            <div className="relative rounded border bg-white p-3 text-sm dark:bg-black">
              <pre className="whitespace-pre-wrap font-sans">{preview}</pre>
            </div>
            <button 
              onClick={copyAndLog}
              className="w-full rounded-xl bg-black py-2 text-sm font-medium text-white hover:opacity-90 dark:bg-white dark:text-black"
            >
              Copy & Log Interaction
            </button>
             {selectedTemplate?.channel === "EMAIL" && (
              <a 
                href={`mailto:${selectedContact?.handle || ""}?body=${encodeURIComponent(preview)}`}
                className="block text-center text-xs opacity-60 hover:opacity-100"
              >
                Click to open Mail app
              </a>
            )}
            {selectedTemplate?.channel === "WHATSAPP" && selectedContact?.handle && (
               <a 
                href={`https://wa.me/${selectedContact.handle.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(preview)}`}
                target="_blank"
                className="block text-center text-xs opacity-60 hover:opacity-100"
              >
                Open WhatsApp Web
              </a>
            )}
          </div>
        )}

        {templateToast && (
          <Toast message={templateToast} onClose={() => setTemplateToast("")} />
        )}
      </div>
    </section>
  );
}

function ContactsSection({ jobId }: { jobId: string }) {
  const contacts = useLiveQuery(() => db.contacts.where("jobId").equals(jobId).toArray()) ?? [];
  const [isAdding, setIsAdding] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState("");

  // Form
  const [name, setName] = useState("");
  const [channel, setChannel] = useState<ContactChannel>("WHATSAPP");
  const [handle, setHandle] = useState("");

  async function onAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name) return;
    
    await db.contacts.add({
      id: generateId(),
      jobId,
      name: name.trim(),
      channel,
      handle: handle.trim(),
      createdAt: isoNow(),
    });
    setName("");
    setHandle("");
    setIsAdding(false);
  }

  async function onDelete(id: string) {
    await db.contacts.delete(id);
    setConfirmDeleteId("");
  }

  return (
    <section>
       <div className="mb-3 flex items-center justify-between">
         <h2 className="text-lg font-semibold">Contacts</h2>
         <button onClick={() => setIsAdding(!isAdding)} className="text-sm underline">
           {isAdding ? "Cancel" : "+ Add"}
         </button>
       </div>

       {isAdding && (
         <form onSubmit={onAdd} className="mb-4 space-y-2 rounded-xl border p-3 bg-gray-50 dark:bg-gray-900">
            <input 
              className="w-full rounded border px-2 py-1 text-sm mb-2" 
              placeholder="Name *" 
              value={name} onChange={e => setName(e.target.value)} 
              autoFocus
            />
            <div className="flex gap-2 mb-2">
                <select 
                className="w-1/3 rounded border px-2 py-1 text-sm"
                value={channel} onChange={e => setChannel(e.target.value as ContactChannel)}
                >
                <option value="WHATSAPP">WhatsApp</option>
                <option value="CALL">Call</option>
                <option value="EMAIL">Email</option>
                <option value="IN_PERSON">In Person</option>
                <option value="LINKEDIN">LinkedIn</option>
                <option value="OTHER">Other</option>
                </select>
                <input 
                className="w-2/3 rounded border px-2 py-1 text-sm" 
                placeholder="Handle (phone/email)" 
                value={handle} onChange={e => setHandle(e.target.value)} 
                />
            </div>
            <button className="w-full rounded bg-black py-1 text-sm text-white dark:bg-white dark:text-black">Save Contact</button>
         </form>
       )}

       <div className="space-y-2">
         {contacts.length === 0 && !isAdding && (
            <p className="text-sm opacity-50">No contacts yet.</p>
         )}
         {contacts.map(c => (
           <div key={c.id} className="group relative rounded-lg border p-3 text-sm flex justify-between items-center">
              <div>
                <div className="font-semibold">{c.name}</div>
                <div className="opacity-70 text-xs">{c.channel} · {c.handle}</div>
              </div>
              <button 
                onClick={() => setConfirmDeleteId(c.id)}
                className="opacity-0 group-hover:opacity-50 hover:!opacity-100 text-lg px-2"
              >
                ×
              </button>
           </div>
         ))}
       </div>
       <ConfirmDialog
         open={Boolean(confirmDeleteId)}
         onCancel={() => setConfirmDeleteId("")}
         onConfirm={() => void onDelete(confirmDeleteId)}
         title="Delete contact?"
         description="The contact will be removed from this application."
         confirmLabel="Delete contact"
       />
    </section>
  );
}

function InteractionsSection({ jobId }: { jobId: string }) {
  // Sort interactions by date desc (newest first)
  const interactions = useLiveQuery(
    () => db.interactions.where("jobId").equals(jobId).reverse().sortBy("date")
  ) ?? [];
  
  const [isAdding, setIsAdding] = useState(false);
  const [confirmDeleteLogId, setConfirmDeleteLogId] = useState("");
  const [confirmSaveWithoutNotes, setConfirmSaveWithoutNotes] = useState(false);
  
  // Form
  const [type, setType] = useState<InteractionType>("MSG");
  const [date, setDate] = useState(() => getLocalDateString());
  const [notes, setNotes] = useState("");

  async function onAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!notes && !confirmSaveWithoutNotes) {
      setConfirmSaveWithoutNotes(true);
      return;
    }
    
    await db.interactions.add({
      id: generateId(),
      jobId,
      date,
      type,
      notes: notes.trim(),
      createdAt: isoNow(),
    });
    setNotes("");
    setIsAdding(false);
  }

  async function saveInteraction() {
    await db.interactions.add({
      id: generateId(),
      jobId,
      date,
      type,
      notes: notes.trim(),
      createdAt: isoNow(),
    });
    setNotes("");
    setIsAdding(false);
  }

  async function onDelete(id: string) {
    await db.interactions.delete(id);
    setConfirmDeleteLogId("");
  }

  return (
    <section>
       <div className="mb-3 flex items-center justify-between">
         <h2 className="text-lg font-semibold">History</h2>
         <button onClick={() => setIsAdding(!isAdding)} className="text-sm underline">
           {isAdding ? "Cancel" : "+ Log"}
         </button>
       </div>

       {isAdding && (
         <form onSubmit={onAdd} className="mb-4 space-y-2 rounded-xl border p-3 bg-gray-50 dark:bg-gray-900">
            <div className="flex gap-2 mb-2">
              <input 
                type="date"
                className="w-full rounded border px-2 py-1 text-sm" 
                value={date} onChange={e => setDate(e.target.value)} 
              />
              <select 
                className="w-full rounded border px-2 py-1 text-sm"
                value={type} onChange={e => setType(e.target.value as InteractionType)}
              >
                <option value="MSG">Msg</option>
                <option value="CALL">Call</option>
                <option value="EMAIL">Email</option>
                <option value="IN_PERSON">Visit</option>
                <option value="LINKEDIN">LinkedIn</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <textarea 
              className="w-full rounded border px-2 py-1 text-sm mb-2" 
              placeholder="What happened? outcome?" 
              rows={2}
              value={notes} onChange={e => setNotes(e.target.value)} 
            />
            <button className="w-full rounded bg-black py-1 text-sm text-white dark:bg-white dark:text-black">Save Log</button>
         </form>
       )}

       <div className="relative border-l-2 border-gray-100 dark:border-gray-800 ml-3 space-y-6">
         {interactions.length === 0 && !isAdding && (
            <p className="ml-4 text-sm opacity-50">No interactions yet.</p>
         )}
         {interactions.map(i => (
           <div key={i.id} className="relative ml-4">
              <div className="absolute -left-[21px] mt-1.5 h-3 w-3 rounded-full border border-white bg-gray-300 dark:border-black dark:bg-gray-700"></div>
              <div className="group text-sm">
                <div className="flex justify-between">
                  <span className="font-semibold opacity-80">{i.date} · {i.type}</span>
                  <button 
                    onClick={() => setConfirmDeleteLogId(i.id)}
                    className="opacity-0 group-hover:opacity-50 hover:!opacity-100 px-2"
                  >
                    ×
                  </button>
                </div>
                <div className="whitespace-pre-wrap opacity-70">{i.notes}</div>
              </div>
           </div>
         ))}
       </div>

       {/* Confirm Save Without Notes Dialog */}
       <ConfirmDialog
         open={confirmSaveWithoutNotes}
         onCancel={() => setConfirmSaveWithoutNotes(false)}
         onConfirm={() => {
           setConfirmSaveWithoutNotes(false);
           void saveInteraction();
         }}
         title="Save without notes?"
         description="Are you sure you want to save this interaction without any notes?"
         confirmLabel="Yes, save"
       />

       {/* Confirm Delete Log Dialog */}
       <ConfirmDialog
         open={Boolean(confirmDeleteLogId)}
         onCancel={() => setConfirmDeleteLogId("")}
         onConfirm={() => void onDelete(confirmDeleteLogId)}
         title="Delete interaction log?"
         description="This log will be permanently removed."
         confirmLabel="Delete log"
       />
    </section>
  );
}
