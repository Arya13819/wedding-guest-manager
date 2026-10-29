"use client";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/components/toast";
import { Button, ConfirmModal, Field, Modal } from "@/components/ui";
import { api } from "@/lib/client";
import { fmtDateTime, fromLocalInput, toLocalInput } from "@/lib/format";
import type { EventDTO } from "@/lib/types";

type W = { partnerOne: string; partnerTwo: string; weddingDate: string; venue: string; city: string; blessing: string; message: string; rsvpDeadline: string | null };

export function SettingsClient({ wedding, events }: { wedding: W; events: EventDTO[] }) {
  const router = useRouter();
  const toast = useToast();
  const [f, setF] = useState({ ...wedding, weddingDate: toLocalInput(wedding.weddingDate), rsvpDeadline: wedding.rsvpDeadline ? toLocalInput(wedding.rsvpDeadline).slice(0, 10) : "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<EventDTO | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<EventDTO | null>(null);
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErrors({});
    const res = await api("/api/wedding", "PATCH", {
      ...f, weddingDate: fromLocalInput(f.weddingDate).toISOString(),
      rsvpDeadline: f.rsvpDeadline ? fromLocalInput(`${f.rsvpDeadline}T23:59`).toISOString() : null,
    });
    setBusy(false);
    if (!res.ok) { setErrors(res.fields); return toast.error(res.error); }
    toast.success("Wedding details saved");
    router.refresh();
  }

  async function removeEvent() {
    if (!deleting) return;
    const res = await api(`/api/events/${deleting.id}`, "DELETE");
    if (!res.ok) return toast.error(res.error);
    toast.success("Event removed"); setDeleting(null); router.refresh();
  }

  const text = (k: keyof typeof f, label: string, extra?: { hint?: string; placeholder?: string }) => (
    <Field label={label} error={errors[k]} hint={extra?.hint}>{(id, bad) => <input id={id} className={`input ${bad ? "input-error" : ""}`} value={f[k] ?? ""} placeholder={extra?.placeholder} onChange={(e) => set(k, e.target.value)} />}</Field>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-5">
      <form onSubmit={save} className="card space-y-4 p-6 lg:col-span-3" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">{text("partnerOne", "Partner one")}{text("partnerTwo", "Partner two")}</div>
        <Field label="Wedding date & time" error={errors.weddingDate}>{(id) => <input id={id} type="datetime-local" className="input" value={f.weddingDate} onChange={(e) => set("weddingDate", e.target.value)} />}</Field>
        <div className="grid gap-4 sm:grid-cols-2">{text("venue", "Venue")}{text("city", "City")}</div>
        <Field label="RSVP deadline" hint="Shown on the invitation (optional)">{(id) => <input id={id} type="date" className="input" value={f.rsvpDeadline} onChange={(e) => set("rsvpDeadline", e.target.value)} />}</Field>
        {text("blessing", "Opening blessing", { hint: "Optional, shown at the top of the invitation", placeholder: "॥ श्री गणेशाय नमः ॥" })}
        <Field label="Invitation message" error={errors.message}>{(id) => <textarea id={id} rows={4} maxLength={1000} className="input" value={f.message} onChange={(e) => set("message", e.target.value)} />}</Field>
        <div className="flex justify-end"><Button type="submit" loading={busy}>Save details</Button></div>
      </form>

      <div className="lg:col-span-2">
        <div className="mb-3 flex items-center justify-between"><h2 className="text-2xl">Event schedule</h2><Button size="sm" variant="gold" onClick={() => setEditing(null)}><Plus className="h-3.5 w-3.5" />Add</Button></div>
        <div className="card divide-y divide-line">
          {events.length === 0 && <p className="p-6 text-center text-sm text-ink-mute">No events yet. Add the ceremonies guests are invited to.</p>}
          {events.map((ev) => (
            <div key={ev.id} className="flex items-start gap-3 p-4">
              <div className="min-w-0 flex-1"><div className="font-medium">{ev.title}</div><div className="text-xs text-ink-mute">{fmtDateTime(ev.startsAt)} · {ev.venue}</div></div>
              <button aria-label={`Edit ${ev.title}`} onClick={() => setEditing(ev)} className="rounded-full p-2 text-ink-mute hover:bg-ivory-deep hover:text-ink"><Pencil className="h-4 w-4" /></button>
              <button aria-label={`Delete ${ev.title}`} onClick={() => setDeleting(ev)} className="rounded-full p-2 text-ink-mute hover:bg-ivory-deep hover:text-red-700"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      </div>

      {editing !== undefined && <EventModal key={editing?.id ?? "new"} event={editing} onClose={() => setEditing(undefined)} />}
      <ConfirmModal open={!!deleting} title="Remove event?" body={`“${deleting?.title ?? ""}” will be removed from every invitation.`} confirmLabel="Remove" onConfirm={removeEvent} onClose={() => setDeleting(null)} />
    </div>
  );
}

function EventModal({ event, onClose }: { event: EventDTO | null; onClose: () => void }) {
  const router = useRouter();
  const toast = useToast();
  const [f, setF] = useState({ title: event?.title ?? "", when: event ? toLocalInput(event.startsAt) : "", venue: event?.venue ?? "", description: event?.description ?? "", dressCode: event?.dressCode ?? "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!f.when) return setErrors({ startsAt: "Pick a date and time" });
    setBusy(true); setErrors({});
    const body = { title: f.title, startsAt: fromLocalInput(f.when).toISOString(), venue: f.venue, description: f.description, dressCode: f.dressCode };
    const res = event ? await api(`/api/events/${event.id}`, "PATCH", body) : await api("/api/events", "POST", body);
    setBusy(false);
    if (!res.ok) { setErrors(res.fields); if (!Object.keys(res.fields).length) toast.error(res.error); return; }
    toast.success("Event saved"); router.refresh(); onClose();
  }

  return (
    <Modal open onClose={onClose} title={event ? "Edit event" : "Add event"}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Event name" error={errors.title}>{(id, bad) => <input id={id} className={`input ${bad ? "input-error" : ""}`} value={f.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Sangeet" />}</Field>
        <Field label="Date & time" error={errors.startsAt}>{(id, bad) => <input id={id} type="datetime-local" className={`input ${bad ? "input-error" : ""}`} value={f.when} onChange={(e) => set("when", e.target.value)} />}</Field>
        <Field label="Venue" error={errors.venue}>{(id, bad) => <input id={id} className={`input ${bad ? "input-error" : ""}`} value={f.venue} onChange={(e) => set("venue", e.target.value)} />}</Field>
        <Field label="Description (optional)">{(id) => <input id={id} className="input" value={f.description} onChange={(e) => set("description", e.target.value)} />}</Field>
        <Field label="Dress code (optional)">{(id) => <input id={id} className="input" value={f.dressCode} onChange={(e) => set("dressCode", e.target.value)} />}</Field>
        <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" loading={busy}>Save event</Button></div>
      </form>
    </Modal>
  );
}
