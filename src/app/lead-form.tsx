"use client";
import { CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { Button, Field } from "@/components/ui";
import { api } from "@/lib/client";

export function LeadForm() {
  const [v, setV] = useState({ name: "", phone: "", email: "", kind: "COUPLE", city: "", volume: "", message: "", website: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setV((s) => ({ ...s, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(""); setErrors({});
    const r = await api("/api/leads", "POST", v);
    setBusy(false);
    if (r.ok) return setDone(true);
    setErrors(r.fields); setError(r.error);
  }

  if (done) return (
    <div className="py-6 text-center">
      <CheckCircle2 className="mx-auto h-12 w-12 text-green-600" />
      <p className="mt-3 font-serif text-2xl">Thank you!</p>
      <p className="mt-1 text-sm text-ink-soft">We’ve received your details and will contact you shortly.</p>
    </div>
  );

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="I am a">
        {([["COUPLE", "Couple / family"], ["PLANNER", "Planner / agency"]] as const).map(([k, l]) => (
          <button key={k} type="button" role="radio" aria-checked={v.kind === k} onClick={() => setV((s) => ({ ...s, kind: k }))}
            className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition ${v.kind === k ? "border-gold bg-gold-wash text-gold-dark" : "border-line-strong bg-white hover:border-ink"}`}>{l}</button>
        ))}
      </div>
      <Field label="Your name" error={errors.name}>{(id, bad) => <input id={id} className={`input ${bad ? "input-error" : ""}`} value={v.name} onChange={set("name")} autoComplete="name" />}</Field>
      <Field label="Phone / WhatsApp" error={errors.phone}>{(id, bad) => <input id={id} type="tel" inputMode="tel" className={`input ${bad ? "input-error" : ""}`} value={v.phone} onChange={set("phone")} placeholder="98765 43210" autoComplete="tel" />}</Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="City" error={errors.city}>{(id) => <input id={id} className="input" value={v.city} onChange={set("city")} />}</Field>
        <Field label={v.kind === "PLANNER" ? "Weddings per year" : "Approx. guests"} error={errors.volume}>{(id) => <input id={id} className="input" value={v.volume} onChange={set("volume")} />}</Field>
      </div>
      <Field label="Email (optional)" error={errors.email}>{(id, bad) => <input id={id} type="email" className={`input ${bad ? "input-error" : ""}`} value={v.email} onChange={set("email")} autoComplete="email" />}</Field>
      <Field label="Anything we should know? (optional)">{(id) => <textarea id={id} rows={2} className="input" value={v.message} onChange={set("message")} />}</Field>
      {/* Honeypot — hidden from people, tempting for bots */}
      <input tabIndex={-1} autoComplete="off" aria-hidden className="absolute left-[-9999px] h-0 w-0 opacity-0" name="website" value={v.website} onChange={set("website")} />
      {error && !Object.keys(errors).length && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <Button type="submit" variant="gold" className="w-full" loading={busy}>Request free demo</Button>
    </form>
  );
}
