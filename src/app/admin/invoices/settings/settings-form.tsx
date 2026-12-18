"use client";
import { Info } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { StateSelect } from "@/components/state-select";
import { useToast } from "@/components/toast";
import { Button, Field } from "@/components/ui";
import { api } from "@/lib/client";
import { gstinError, invoiceNumber } from "@/lib/gst";

type S = { legalName: string; address: string; stateCode: string; gstin: string; email: string; phone: string; prefix: string; sac: string; gstRate: number };

export function InvoiceSettingsForm({ initial, fy, next }: { initial: S; fy: string; next: number }) {
  const router = useRouter();
  const toast = useToast();
  const [f, setF] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof S>(k: K, v: S[K]) => setF((x) => ({ ...x, [k]: v }));
  const text = (k: keyof S) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(k, e.target.value as never);

  const gstin = f.gstin.trim().toUpperCase();
  const gstinBad = gstin ? gstinError(gstin) : null;
  const registered = !!gstin && !gstinBad;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErrors({});
    const res = await api<{ issued: number }>("/api/admin/invoice-settings", "PUT", f);
    setBusy(false);
    if (!res.ok) { setErrors(res.fields); if (!Object.keys(res.fields).length) toast.error(res.error); else toast.error("Please fix the highlighted fields."); return; }
    toast.success(res.data.issued ? `Saved. ${res.data.issued} pending invoice${res.data.issued === 1 ? "" : "s"} issued.` : "Invoice settings saved");
    router.refresh();
  }

  return (
    <form onSubmit={save} className="grid gap-6 lg:grid-cols-5" noValidate>
      <div className="card space-y-4 p-6 lg:col-span-3">
        <h2 className="text-2xl">Seller</h2>
        <Field label="Legal name" error={errors.legalName} hint="As on your PAN / GST registration.">
          {(id, bad) => <input id={id} className={`input ${bad ? "input-error" : ""}`} value={f.legalName} onChange={text("legalName")} maxLength={120} placeholder="Classic Signages Pvt. Ltd." />}
        </Field>
        <Field label="Address" error={errors.address}>
          {(id, bad) => <textarea id={id} rows={3} className={`input ${bad ? "input-error" : ""}`} value={f.address} onChange={text("address")} maxLength={400} />}
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="State" error={errors.stateCode}>
            {(id, bad) => <StateSelect id={id} value={f.stateCode} onChange={(v) => set("stateCode", v)} invalid={bad} />}
          </Field>
          <Field label="GSTIN" error={errors.gstin ?? gstinBad ?? undefined} hint="Leave blank while you aren’t GST-registered.">
            {(id, bad) => <input id={id} className={`input uppercase ${bad ? "input-error" : ""}`} value={f.gstin} onChange={text("gstin")} maxLength={15} placeholder="Not registered" />}
          </Field>
          <Field label="Email on invoice" error={errors.email}>
            {(id, bad) => <input id={id} type="email" className={`input ${bad ? "input-error" : ""}`} value={f.email} onChange={text("email")} />}
          </Field>
          <Field label="Phone on invoice" error={errors.phone}>
            {(id, bad) => <input id={id} type="tel" className={`input ${bad ? "input-error" : ""}`} value={f.phone} onChange={text("phone")} />}
          </Field>
        </div>
      </div>

      <div className="space-y-6 lg:col-span-2">
        <div className="card space-y-4 p-6">
          <h2 className="text-2xl">Numbering &amp; tax</h2>
          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            <Field label="Prefix" error={errors.prefix}>
              {(id, bad) => <input id={id} className={`input uppercase ${bad ? "input-error" : ""}`} value={f.prefix} onChange={text("prefix")} maxLength={10} />}
            </Field>
            <Field label="SAC" error={errors.sac}>
              {(id, bad) => <input id={id} inputMode="numeric" className={`input ${bad ? "input-error" : ""}`} value={f.sac} onChange={text("sac")} maxLength={6} />}
            </Field>
            <Field label="GST %" error={errors.gstRate}>
              {(id, bad) => <input id={id} type="number" min={0} max={28} className={`input ${bad ? "input-error" : ""}`} value={f.gstRate} onChange={(e) => set("gstRate", Number(e.target.value) || 0)} />}
            </Field>
          </div>
          <p className="text-sm text-ink-soft">Next invoice: <span className="font-medium tabular-nums">{invoiceNumber(f.prefix.trim().toUpperCase(), fy, next)}</span>. Numbers run without gaps and restart every April.</p>
        </div>
        <div role="status" className="flex items-start gap-2.5 rounded-2xl border border-gold/40 bg-gold-wash px-4 py-3 text-sm text-gold-dark">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          {registered
            ? <span>GST-registered: invoices are <strong>Tax invoices</strong>. Prices include {f.gstRate}% GST, split as CGST + SGST for customers in your state and IGST for others.</span>
            : <span>Not GST-registered: invoices are plain <strong>Invoices</strong> with no GST, marked “Supplier not registered under GST”. Add your GSTIN here once you register; invoices from then on become tax invoices.</span>}
        </div>
        <div className="flex justify-end"><Button type="submit" loading={busy}>Save settings</Button></div>
      </div>
    </form>
  );
}
