"use client";
import { MessageCircle, Phone, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/components/toast";
import { Badge, ConfirmModal, EmptyState } from "@/components/ui";
import { api } from "@/lib/client";
import { timeAgo } from "@/lib/format";
import { formatPhone, waLink } from "@/lib/phone";

export type LeadRow = { id: string; name: string; phone: string; email: string; kind: "COUPLE" | "PLANNER"; city: string; volume: string; message: string; status: string; notes: string; createdAt: string };

const STATUSES = [["NEW", "New"], ["CONTACTED", "Contacted"], ["DEMO_DONE", "Demo done"], ["WON", "Won"], ["LOST", "Lost"]] as const;
const TONE: Record<string, "amber" | "blue" | "gold" | "green" | "red"> = { NEW: "amber", CONTACTED: "blue", DEMO_DONE: "gold", WON: "green", LOST: "red" };

export function LeadsBoard({ rows }: { rows: LeadRow[] }) {
  const router = useRouter();
  const toast = useToast();
  const [filter, setFilter] = useState("");
  const [del, setDel] = useState<LeadRow | null>(null);
  const list = rows.filter((r) => !filter || r.status === filter);

  async function patch(id: string, body: object) {
    const r = await api(`/api/admin/leads/${id}`, "PATCH", body);
    if (!r.ok) return toast.error(r.error);
    router.refresh();
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2">
        {[["", "All"], ...STATUSES].map(([k, l]) => (
          <button key={k} onClick={() => setFilter(k)} className={`rounded-full border px-3.5 py-1.5 text-[13px] font-medium ${filter === k ? "border-ink bg-ink text-ivory" : "border-line-strong bg-white hover:border-ink"}`}>{l}</button>
        ))}
      </div>
      {list.length === 0 ? (
        <EmptyState icon={<Phone className="h-6 w-6" />} title="No leads here yet" body="When someone fills the “Get a free demo” form on your landing page, they appear here." />
      ) : (
        <ul className="space-y-3">
          {list.map((l) => (
            <li key={l.id} className="card p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{l.name} <Badge tone={TONE[l.status]}>{STATUSES.find(([k]) => k === l.status)?.[1]}</Badge> <Badge>{l.kind === "PLANNER" ? "Planner" : "Couple"}</Badge></p>
                  <p className="mt-0.5 text-sm text-ink-soft">{formatPhone(l.phone)}{l.email && ` · ${l.email}`}{l.city && ` · ${l.city}`}{l.volume && ` · ${l.volume}`}</p>
                  {l.message && <p className="mt-1.5 text-sm text-ink-mute">“{l.message}”</p>}
                  <p className="mt-1 text-xs text-ink-mute">{timeAgo(l.createdAt)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <a href={`tel:${l.phone}`} aria-label={`Call ${l.name}`} className="rounded-full border border-line-strong p-2 hover:border-ink"><Phone className="h-4 w-4" /></a>
                  <a href={waLink(l.phone, `Hi ${l.name}, thanks for your interest in Wedding Guest Manager. When is a good time for a quick 10-minute demo?`)} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${l.name}`} className="rounded-full border border-line-strong p-2 hover:border-ink"><MessageCircle className="h-4 w-4" /></a>
                  <select aria-label="Status" className="input !w-auto !py-1.5 text-sm" value={l.status} onChange={(e) => patch(l.id, { status: e.target.value })}>
                    {STATUSES.map(([k, t]) => <option key={k} value={k}>{t}</option>)}
                  </select>
                  <button aria-label="Delete lead" onClick={() => setDel(l)} className="rounded-full p-2 text-ink-mute hover:bg-red-50 hover:text-red-700"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
              <input aria-label="Notes" className="input mt-3 text-sm" placeholder="Notes (budget, follow-up date…)" defaultValue={l.notes} onBlur={(e) => e.target.value !== l.notes && patch(l.id, { notes: e.target.value })} />
            </li>
          ))}
        </ul>
      )}
      <ConfirmModal open={!!del} title="Delete this lead?" body={del ? `${del.name} will be removed permanently.` : ""} onClose={() => setDel(null)}
        onConfirm={async () => { if (!del) return; const r = await api(`/api/admin/leads/${del.id}`, "DELETE"); setDel(null); if (!r.ok) return toast.error(r.error); router.refresh(); }} />
    </>
  );
}
