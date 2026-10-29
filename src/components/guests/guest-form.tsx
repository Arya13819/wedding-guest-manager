"use client";
import { useState } from "react";
import { Stepper } from "@/components/stepper";
import { Button, Field, Modal } from "@/components/ui";
import { api } from "@/lib/client";
import { CATEGORIES, CATEGORY_LABEL } from "@/lib/labels";
import type { GuestDTO } from "@/lib/types";
import { useToast } from "@/components/toast";

export function GuestFormModal({ guest, open, onClose, onSaved, families }: { guest?: GuestDTO | null; open: boolean; onClose: () => void; onSaved: () => void; families: string[] }) {
  const toast = useToast();
  const [form, setForm] = useState(() => init(guest));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    const res = guest ? await api(`/api/guests/${guest.id}`, "PATCH", form) : await api("/api/guests", "POST", form);
    setBusy(false);
    if (!res.ok) {
      setErrors(res.fields);
      if (!Object.keys(res.fields).length) toast.error(res.error);
      return;
    }
    toast.success(guest ? "Guest updated" : "Guest added");
    onSaved();
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title={guest ? "Edit guest" : "Add guest"}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Guest name" error={errors.name}>
          {(id, bad) => <input id={id} className={`input ${bad ? "input-error" : ""}`} value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Rajesh Mehta" autoComplete="off" />}
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Family / group" error={errors.familyName} hint="Households are grouped together">
            {(id) => (<>
              <input id={id} list="families" className="input" value={form.familyName} onChange={(e) => set("familyName", e.target.value)} placeholder="e.g. Mehta Family" />
              <datalist id="families">{families.map((f) => <option key={f} value={f} />)}</datalist>
            </>)}
          </Field>
          <Field label="Category" error={errors.category}>
            {(id) => (
              <select id={id} className="input" value={form.category} onChange={(e) => set("category", e.target.value as typeof form.category)}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
              </select>
            )}
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Phone / WhatsApp" error={errors.phone}>
            {(id, bad) => <input id={id} type="tel" inputMode="tel" className={`input ${bad ? "input-error" : ""}`} value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="98765 43210" />}
          </Field>
          <Field label="Email (optional)" error={errors.email}>
            {(id, bad) => <input id={id} type="email" className={`input ${bad ? "input-error" : ""}`} value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="name@email.com" />}
          </Field>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-line bg-white p-4">
          <div><div className="text-sm font-medium">Seats on this invitation</div><div className="text-xs text-ink-mute">Guest plus family members invited</div></div>
          <Stepper label="seats" value={form.invitedCount} min={1} max={20} onChange={(n) => set("invitedCount", n)} />
        </div>
        {errors.invitedCount && <p className="text-xs text-red-600">{errors.invitedCount}</p>}
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-white p-4">
          <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[#B39555]" checked={form.plusOneAllowed} onChange={(e) => set("plusOneAllowed", e.target.checked)} />
          <span><span className="block text-sm font-medium">Allow a plus-one</span><span className="block text-xs text-ink-mute">Guest may bring one extra person beyond the seats above</span></span>
        </label>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={busy}>{guest ? "Save changes" : "Add guest"}</Button>
        </div>
      </form>
    </Modal>
  );
}

function init(g?: GuestDTO | null) {
  return {
    name: g?.name ?? "", familyName: g?.familyName ?? "", category: (g?.category ?? "FAMILY") as GuestDTO["category"],
    phone: g?.phone ?? "", email: g?.email ?? "", invitedCount: g?.invitedCount ?? 1, plusOneAllowed: g?.plusOneAllowed ?? false,
  };
}
