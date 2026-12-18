"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { StateSelect } from "@/components/state-select";
import { useToast } from "@/components/toast";
import { Button, Field } from "@/components/ui";
import { api } from "@/lib/client";
import { gstinError } from "@/lib/gst";

type D = { billingName: string; billingAddress: string; billingState: string; billingGstin: string };

/** The customer's details printed on their future invoices. */
export function InvoiceDetails({ initial, fallbackName }: { initial: D; fallbackName: string }) {
  const router = useRouter();
  const toast = useToast();
  const [f, setF] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const text = (k: keyof D) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((x) => ({ ...x, [k]: e.target.value }));
  const gstin = f.billingGstin.trim().toUpperCase();
  const gstinBad = gstin ? gstinError(gstin) : null;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErrors({});
    const res = await api("/api/account/billing", "PATCH", f);
    setBusy(false);
    if (!res.ok) { setErrors(res.fields); if (!Object.keys(res.fields).length) toast.error(res.error); return; }
    toast.success("Invoice details saved");
    router.refresh();
  }

  return (
    <section className="mt-10">
      <h2 className="mb-1 text-2xl">Invoice details</h2>
      <p className="mb-3 text-sm text-ink-mute">Printed on your future invoices. Add your GSTIN if your business is GST-registered. Invoices already issued don’t change.</p>
      <form onSubmit={save} className="card space-y-4 p-6" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name or business name" error={errors.billingName} hint={`Leave blank to use “${fallbackName}”.`}>
            {(id, bad) => <input id={id} className={`input ${bad ? "input-error" : ""}`} value={f.billingName} onChange={text("billingName")} maxLength={120} />}
          </Field>
          <Field label="GSTIN (optional)" error={errors.billingGstin ?? gstinBad ?? undefined}>
            {(id, bad) => <input id={id} className={`input uppercase ${bad ? "input-error" : ""}`} value={f.billingGstin} onChange={text("billingGstin")} maxLength={15} placeholder="08ABCDE1234F1Z0" />}
          </Field>
        </div>
        <Field label="Address (optional)" error={errors.billingAddress}>
          {(id, bad) => <textarea id={id} rows={2} className={`input ${bad ? "input-error" : ""}`} value={f.billingAddress} onChange={text("billingAddress")} maxLength={400} />}
        </Field>
        <div className="grid items-end gap-4 sm:grid-cols-2">
          <Field label="State" error={errors.billingState}>
            {(id, bad) => <StateSelect id={id} value={f.billingState} onChange={(v) => setF((x) => ({ ...x, billingState: v }))} invalid={bad} placeholder="Not given" />}
          </Field>
          <div className="flex justify-end"><Button type="submit" loading={busy}>Save details</Button></div>
        </div>
      </form>
    </section>
  );
}
