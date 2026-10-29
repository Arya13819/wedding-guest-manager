"use client";
import { BellRing, Info, Mail, MessageCircle, MessageSquare, Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/components/toast";
import { Badge, Button, ConfirmModal, EmptyState, Field, Modal } from "@/components/ui";
import { api } from "@/lib/client";
import { fmtDateTime, fromLocalInput, toLocalInput } from "@/lib/format";
import { CHANNEL_LABEL, REMINDER_TARGETS, targetLabel } from "@/lib/labels";
import type { ReminderDTO } from "@/lib/types";

const CHANNEL_ICON = { WHATSAPP: MessageCircle, SMS: MessageSquare, EMAIL: Mail };

/** No provider is wired up, so nothing is ever reported as delivered. */
function deliveryBadge(r: ReminderDTO) {
  if (r.status === "CANCELLED") return <Badge>Cancelled</Badge>;
  if (r.status === "SENT") return <Badge tone="green">Delivered</Badge>;
  if (r.status === "FAILED") return <Badge tone="red">Failed</Badge>;
  return new Date(r.scheduledAt) < new Date() ? <Badge tone="amber">Due · not sent (no integration)</Badge> : <Badge tone="gold">Scheduled · not connected</Badge>;
}

export function RemindersManager({ reminders, audience }: { reminders: ReminderDTO[]; audience: Record<string, number> }) {
  const router = useRouter();
  const toast = useToast();
  const [editing, setEditing] = useState<ReminderDTO | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<ReminderDTO | null>(null);
  const [busy, setBusy] = useState(false);

  async function remove() {
    if (!deleting) return;
    setBusy(true);
    const res = await api(`/api/reminders/${deleting.id}`, "DELETE");
    setBusy(false);
    if (!res.ok) return toast.error(res.error);
    toast.success("Reminder deleted");
    setDeleting(null);
    router.refresh();
  }

  return (
    <>
      <div className="mb-6 flex gap-3 rounded-2xl border border-line bg-white p-4 text-sm">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" />
        <div>
          <p className="font-medium">Messaging integrations are not connected yet</p>
          <p className="mt-0.5 text-ink-soft">Reminders are saved and scheduled here, but nothing is sent automatically — WhatsApp, SMS and email providers can be plugged in later. Until then, use the WhatsApp share button on the Invitations page.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {(["WHATSAPP", "SMS", "EMAIL"] as const).map((c) => { const I = CHANNEL_ICON[c]; return <span key={c} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1 text-xs text-ink-mute"><I className="h-3 w-3" />{CHANNEL_LABEL[c]} · not connected</span>; })}
          </div>
        </div>
      </div>

      <div className="mb-4 flex justify-end"><Button variant="gold" onClick={() => setEditing(null)}><Plus className="h-4 w-4" />New reminder</Button></div>

      <div className="card divide-y divide-line overflow-hidden">
        {reminders.length === 0 && <EmptyState icon={<BellRing className="h-5 w-5" />} title="No reminders yet" body="Create a reminder for pending RSVPs, food preferences or travel details." action={<Button variant="gold" onClick={() => setEditing(null)}><Plus className="h-4 w-4" />New reminder</Button>} />}
        {reminders.map((r) => {
          const I = CHANNEL_ICON[r.channel];
          return (
            <div key={r.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-ivory"><I className="h-4 w-4 text-ink-soft" strokeWidth={1.6} /></div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2"><span className="font-medium">{r.title}</span>{deliveryBadge(r)}</div>
                <div className="mt-1 text-xs text-ink-mute">{fmtDateTime(r.scheduledAt)} · {CHANNEL_LABEL[r.channel]} · {targetLabel(r.target)} ({audience[r.target] ?? 0} guests)</div>
                {r.message && <p className="mt-1.5 line-clamp-2 text-sm text-ink-soft">{r.message}</p>}
              </div>
              <div className="flex gap-1">
                <Button size="sm" variant="secondary" onClick={() => setEditing(r)}><Pencil className="h-3.5 w-3.5" />Edit</Button>
                <Button size="sm" variant="ghost" aria-label={`Delete ${r.title}`} onClick={() => setDeleting(r)}><Trash2 className="h-3.5 w-3.5" /></Button>
              </div>
            </div>
          );
        })}
      </div>

      {editing !== undefined && <ReminderModal key={editing?.id ?? "new"} reminder={editing} onClose={() => setEditing(undefined)} />}
      <ConfirmModal open={!!deleting} loading={busy} title="Delete reminder?" body={`“${deleting?.title ?? ""}” will be removed permanently.`} onConfirm={remove} onClose={() => setDeleting(null)} />
    </>
  );
}

function ReminderModal({ reminder, onClose }: { reminder: ReminderDTO | null; onClose: () => void }) {
  const router = useRouter();
  const toast = useToast();
  const [f, setF] = useState({
    title: reminder?.title ?? "", message: reminder?.message ?? "", channel: reminder?.channel ?? "WHATSAPP",
    when: toLocalInput(reminder?.scheduledAt ?? new Date(Date.now() + 86_400_000)), target: reminder?.target ?? "PENDING",
    status: reminder?.status === "CANCELLED" ? "CANCELLED" : "SCHEDULED",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    if (!f.when) return setErrors({ scheduledAt: "Pick a date and time" });
    setBusy(true);
    const body = { title: f.title, message: f.message, channel: f.channel, scheduledAt: fromLocalInput(f.when).toISOString(), target: f.target, status: f.status };
    const res = reminder ? await api(`/api/reminders/${reminder.id}`, "PATCH", body) : await api("/api/reminders", "POST", body);
    setBusy(false);
    if (!res.ok) { setErrors(res.fields); if (!Object.keys(res.fields).length) toast.error(res.error); return; }
    toast.success(reminder ? "Reminder updated" : "Reminder scheduled");
    router.refresh();
    onClose();
  }

  return (
    <Modal open onClose={onClose} title={reminder ? "Edit reminder" : "New reminder"}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Title" error={errors.title}>{(id, bad) => <input id={id} className={`input ${bad ? "input-error" : ""}`} value={f.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. RSVP nudge" />}</Field>
        <Field label="Message" error={errors.message} hint="Shown to guests once a channel is connected">{(id) => <textarea id={id} rows={3} maxLength={600} className="input" value={f.message} onChange={(e) => set("message", e.target.value)} />}</Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Send on" error={errors.scheduledAt}>{(id, bad) => <input id={id} type="datetime-local" className={`input ${bad ? "input-error" : ""}`} value={f.when} onChange={(e) => set("when", e.target.value)} />}</Field>
          <Field label="Channel">{(id) => <select id={id} className="input" value={f.channel} onChange={(e) => set("channel", e.target.value as typeof f.channel)}>{Object.entries(CHANNEL_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>}</Field>
        </div>
        <Field label="Target guests" error={errors.target}>{(id) => <select id={id} className="input" value={f.target} onChange={(e) => set("target", e.target.value)}>{REMINDER_TARGETS.map((t) => <option key={t} value={t}>{targetLabel(t)}</option>)}</select>}</Field>
        {reminder && (
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-[#B39555]" checked={f.status === "CANCELLED"} onChange={(e) => set("status", e.target.checked ? "CANCELLED" : "SCHEDULED")} />Cancel this reminder</label>
        )}
        <div className="flex justify-end gap-2 pt-2"><Button type="button" variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" loading={busy}>{reminder ? "Save changes" : "Schedule reminder"}</Button></div>
      </form>
    </Modal>
  );
}
