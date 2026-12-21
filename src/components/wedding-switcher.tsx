"use client";
import { CalendarHeart, ChevronsUpDown, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client";
import { useToast } from "./toast";
import { Button, Field, Modal, cn } from "./ui";

export type SwitcherProps = {
  weddings: { id: string; label: string }[];
  currentId: string;
  canAdd: boolean;
  planLabel: string;
  used: number;
  limit: number;
  expired: boolean;
  lockLabel?: string;
};

export function WeddingSwitcher({ couple, dateLabel, weddings, currentId, canAdd, planLabel, used, limit, expired, lockLabel }: SwitcherProps & { couple: string; dateLabel: string }) {
  const router = useRouter();
  const toast = useToast();
  const [adding, setAdding] = useState(false);
  const pct = Math.min(100, Math.round((used / limit) * 100));
  const near = pct >= 90;

  async function switchTo(id: string) {
    const res = await api("/api/weddings/switch", "POST", { id });
    if (!res.ok) return toast.error(res.error);
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="mb-6">
      <div className="rounded-2xl border border-gold/30 bg-gold-wash p-4">
        <CalendarHeart className="mb-2 h-5 w-5 text-gold-dark" strokeWidth={1.5} />
        {weddings.length > 1 ? (
          <div className="relative">
            <select aria-label="Switch wedding" value={currentId} onChange={(e) => switchTo(e.target.value)} className="w-full cursor-pointer appearance-none bg-transparent pr-6 font-serif text-lg leading-tight focus:outline-none">
              {weddings.map((w) => <option key={w.id} value={w.id}>{w.label}</option>)}
            </select>
            <ChevronsUpDown className="pointer-events-none absolute right-0 top-1.5 h-4 w-4 text-gold-dark" />
          </div>
        ) : <div className="font-serif text-lg leading-tight">{couple}</div>}
        <div className="mt-0.5 text-xs text-gold-dark">{dateLabel}</div>
        <div className="mt-3">
          <div className="mb-1 flex justify-between text-[11px] text-gold-dark"><span>{planLabel} plan</span><span>{used} / {limit} guests</span></div>
          <div className="h-1 overflow-hidden rounded-full bg-gold/20" role="progressbar" aria-valuenow={used} aria-valuemin={0} aria-valuemax={limit} aria-label="Guest limit used">
            <div className={cn("h-full rounded-full transition-all", near ? "bg-red-600" : "bg-gold")} style={{ width: `${pct}%` }} />
          </div>
          {expired && <p className="mt-2 text-[11px] font-medium text-red-700">{lockLabel ?? "Ended · read-only"}</p>}
        </div>
      </div>
      {canAdd && (
        <button onClick={() => setAdding(true)} className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-line-strong py-2 text-xs text-ink-soft transition hover:border-gold hover:bg-gold-wash"><Plus className="h-3.5 w-3.5" />Add another wedding</button>
      )}
      {adding && <AddWeddingModal onClose={() => setAdding(false)} />}
    </div>
  );
}

function AddWeddingModal({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const toast = useToast();
  const [f, setF] = useState({ partnerOne: "", partnerTwo: "", date: "", venue: "", city: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!f.date) return setErrors({ weddingDate: "Pick a date" });
    setBusy(true); setErrors({});
    const res = await api("/api/weddings", "POST", { partnerOne: f.partnerOne, partnerTwo: f.partnerTwo, weddingDate: `${f.date}T19:00:00+05:30`, venue: f.venue, city: f.city });
    setBusy(false);
    if (!res.ok) { setErrors(res.fields); if (!Object.keys(res.fields).length) toast.error(res.error); return; }
    toast.success("Wedding added");
    onClose();
    router.push("/settings");
    router.refresh();
  }

  return (
    <Modal open onClose={onClose} title="Add another wedding">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Partner one" error={errors.partnerOne}>{(id, bad) => <input id={id} className={`input ${bad ? "input-error" : ""}`} value={f.partnerOne} onChange={(e) => set("partnerOne", e.target.value)} />}</Field>
          <Field label="Partner two" error={errors.partnerTwo}>{(id, bad) => <input id={id} className={`input ${bad ? "input-error" : ""}`} value={f.partnerTwo} onChange={(e) => set("partnerTwo", e.target.value)} />}</Field>
        </div>
        <Field label="Wedding date" error={errors.weddingDate}>{(id, bad) => <input id={id} type="date" className={`input ${bad ? "input-error" : ""}`} value={f.date} onChange={(e) => set("date", e.target.value)} />}</Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Venue" error={errors.venue}>{(id, bad) => <input id={id} className={`input ${bad ? "input-error" : ""}`} value={f.venue} onChange={(e) => set("venue", e.target.value)} />}</Field>
          <Field label="City">{(id) => <input id={id} className="input" value={f.city} onChange={(e) => set("city", e.target.value)} />}</Field>
        </div>
        <p className="text-xs text-ink-mute">New weddings start on the Trial plan (25 guests), or on Agency while your Agency subscription is active. Upgrade any time from Billing.</p>
        <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" loading={busy}>Add wedding</Button></div>
      </form>
    </Modal>
  );
}
