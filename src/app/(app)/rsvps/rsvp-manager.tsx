"use client";
import { ClipboardCheck, Pencil } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Stepper } from "@/components/stepper";
import { FoodTag, RsvpBadge } from "@/components/status-badges";
import { useToast } from "@/components/toast";
import { Button, EmptyState, Field, Modal, cn } from "@/components/ui";
import { api } from "@/lib/client";
import { fmtDateTime } from "@/lib/format";
import { FOOD_LABEL } from "@/lib/labels";
import { maxAttendees } from "@/lib/rsvp";
import type { GuestDTO } from "@/lib/types";

const TABS = [["ALL", "All"], ["CONFIRMED", "Confirmed"], ["PENDING", "Pending"], ["DECLINED", "Declined"]] as const;

export function RsvpManager({ guests }: { guests: GuestDTO[] }) {
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("ALL");
  const [editing, setEditing] = useState<GuestDTO | null>(null);
  const counts = useMemo(() => ({
    ALL: guests.length,
    CONFIRMED: guests.filter((g) => g.rsvpStatus === "CONFIRMED").length,
    PENDING: guests.filter((g) => g.rsvpStatus === "PENDING").length,
    DECLINED: guests.filter((g) => g.rsvpStatus === "DECLINED").length,
  }), [guests]);
  const rows = tab === "ALL" ? guests : guests.filter((g) => g.rsvpStatus === tab);

  return (
    <>
      <div role="tablist" aria-label="Filter responses" className="mb-4 flex gap-1 overflow-x-auto rounded-full border border-line bg-white p-1 sm:w-fit">
        {TABS.map(([k, label]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
            className={cn("whitespace-nowrap rounded-full px-4 py-1.5 text-sm transition", tab === k ? "bg-ink text-ivory" : "text-ink-soft hover:bg-ivory-deep")}>
            {label} <span className={cn("ml-1 text-xs", tab === k ? "text-gold" : "text-ink-mute")}>{counts[k]}</span>
          </button>
        ))}
      </div>
      <div className="card divide-y divide-line overflow-hidden">
        {rows.length === 0 && <EmptyState icon={<ClipboardCheck className="h-5 w-5" />} title="Nothing here yet" body={tab === "ALL" ? "Responses will appear as guests reply to their invitation." : "No guests in this category."} />}
        {rows.map((g) => (
          <div key={g.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2"><span className="font-medium">{g.name}</span><RsvpBadge status={g.rsvpStatus} /></div>
              <div className="mt-1 text-xs text-ink-mute">
                {g.familyName || "Individual"} · {g.respondedAt ? `responded ${fmtDateTime(g.respondedAt)}` : "no response yet"}
              </div>
              {g.dietaryNotes && <div className="mt-1 text-xs italic text-ink-soft">“{g.dietaryNotes}”</div>}
            </div>
            <div className="flex items-center gap-4 text-sm sm:gap-6">
              <div className="shrink-0 whitespace-nowrap tabular-nums"><span className="font-serif text-2xl">{g.rsvpStatus === "CONFIRMED" ? g.attendees : "–"}</span><span className="text-ink-mute"> / {g.invitedCount}</span></div>
              <FoodTag food={g.foodPreference} />
              <Button size="sm" variant="secondary" onClick={() => setEditing(g)}><Pencil className="h-3.5 w-3.5" />Update</Button>
            </div>
          </div>
        ))}
      </div>
      {editing && <UpdateModal key={editing.id} guest={editing} onClose={() => setEditing(null)} />}
    </>
  );
}

function UpdateModal({ guest, onClose }: { guest: GuestDTO; onClose: () => void }) {
  const router = useRouter();
  const toast = useToast();
  const max = maxAttendees(guest);
  const [status, setStatus] = useState(guest.rsvpStatus);
  const [attendees, setAttendees] = useState(Math.min(Math.max(guest.attendees, 1), max));
  const [food, setFood] = useState<GuestDTO["foodPreference"]>(guest.foodPreference);
  const [notes, setNotes] = useState(guest.dietaryNotes);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save() {
    setBusy(true); setError("");
    const body = status === "CONFIRMED" ? { rsvpStatus: status, attendees, foodPreference: food, dietaryNotes: notes } : { rsvpStatus: status };
    const res = await api(`/api/guests/${guest.id}`, "PATCH", body);
    setBusy(false);
    if (!res.ok) return setError(res.error);
    toast.success("Response updated");
    router.refresh();
    onClose();
  }

  return (
    <Modal open onClose={onClose} title={`Update response — ${guest.name}`}>
      <div className="space-y-5">
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="RSVP status">
          {(["CONFIRMED", "DECLINED", "PENDING"] as const).map((s) => (
            <button key={s} role="radio" aria-checked={status === s} onClick={() => setStatus(s)}
              className={cn("rounded-xl border px-3 py-3 text-sm transition", status === s ? "border-gold bg-gold-wash font-medium text-ink" : "border-line-strong bg-white text-ink-soft hover:border-ink")}>
              {s === "CONFIRMED" ? "Attending" : s === "DECLINED" ? "Declined" : "Pending"}
            </button>
          ))}
        </div>
        {status === "CONFIRMED" && (<>
          <div className="flex items-center justify-between rounded-xl border border-line bg-white p-4">
            <div><div className="text-sm font-medium">Attendees</div><div className="text-xs text-ink-mute">Up to {max} for this invitation</div></div>
            <Stepper label="attendees" value={attendees} min={1} max={max} onChange={setAttendees} />
          </div>
          <Field label="Food preference">
            {(id) => (
              <select id={id} className="input" value={food ?? ""} onChange={(e) => setFood((e.target.value || null) as GuestDTO["foodPreference"])}>
                <option value="">Not specified</option>{Object.entries(FOOD_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            )}
          </Field>
          <Field label="Dietary restrictions / allergies">{(id) => <textarea id={id} rows={2} maxLength={300} className="input" value={notes} onChange={(e) => setNotes(e.target.value)} />}</Field>
        </>)}
        {status === "PENDING" && <p className="text-sm text-ink-mute">Resetting to pending clears the guest’s attendees and food choice.</p>}
        {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <div className="flex justify-end gap-2"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button loading={busy} onClick={save}>Save response</Button></div>
      </div>
    </Modal>
  );
}
