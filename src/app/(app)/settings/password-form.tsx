"use client";
import { useState } from "react";
import { useToast } from "@/components/toast";
import { Button, Field } from "@/components/ui";
import { api } from "@/lib/client";

export function PasswordForm({ disabled }: { disabled: boolean }) {
  const toast = useToast();
  const [f, setF] = useState({ current: "", next: "", confirm: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (f.next !== f.confirm) return setErrors({ confirm: "Passwords don’t match" });
    setBusy(true); setErrors({});
    const res = await api("/api/account/password", "POST", { current: f.current, next: f.next });
    setBusy(false);
    if (!res.ok) { setErrors(res.fields); if (!Object.keys(res.fields).length) toast.error(res.error); return; }
    toast.success("Password changed");
    setF({ current: "", next: "", confirm: "" });
  }

  const pw = (k: keyof typeof f, label: string, auto: string, hint?: string) => (
    <Field label={label} error={errors[k === "next" ? "next" : k]} hint={hint}>{(id, bad) => <input id={id} type="password" autoComplete={auto} disabled={disabled} className={`input ${bad ? "input-error" : ""}`} value={f[k]} onChange={(e) => set(k, e.target.value)} />}</Field>
  );
  return (
    <form onSubmit={submit} className="card space-y-4 p-6" noValidate>
      {pw("current", "Current password", "current-password")}
      {pw("next", "New password", "new-password", "At least 8 characters")}
      {pw("confirm", "Confirm new password", "new-password")}
      <div className="flex justify-end"><Button type="submit" loading={busy} disabled={disabled || !f.current || !f.next}>Change password</Button></div>
    </form>
  );
}
