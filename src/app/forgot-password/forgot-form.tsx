"use client";
import { MailCheck } from "lucide-react";
import { useState } from "react";
import { Button, Field } from "@/components/ui";
import { api } from "@/lib/client";

export function ForgotForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    const res = await api("/api/auth/forgot", "POST", { email });
    setBusy(false);
    if (res.ok) return setSent(true);
    setError(res.error);
  }

  if (sent) return (
    <div className="rounded-2xl border border-gold/40 bg-gold-wash p-4 text-sm text-gold-dark">
      <MailCheck className="mb-2 h-5 w-5" />
      If an account exists for <strong>{email}</strong>, a reset link is on its way. It works for 1 hour. Check your spam folder too.
    </div>
  );

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <Field label="Email" error={error || undefined}>
        {(id, bad) => <input id={id} type="email" autoComplete="email" className={`input ${bad ? "input-error" : ""}`} value={email} onChange={(e) => setEmail(e.target.value)} />}
      </Field>
      <Button type="submit" className="w-full" loading={busy} disabled={!email}>Email me a reset link</Button>
    </form>
  );
}
