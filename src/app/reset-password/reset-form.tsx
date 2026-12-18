"use client";
import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Field } from "@/components/ui";
import { api } from "@/lib/client";

export function ResetForm({ token }: { token: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) return setErrors({ confirm: "Passwords don’t match" });
    setBusy(true); setError(""); setErrors({});
    const res = await api<{ role: string }>("/api/auth/reset", "POST", { token, password });
    if (res.ok) {
      router.replace(res.data.role === "SUPER_ADMIN" ? "/admin" : "/dashboard");
      router.refresh();
      return;
    }
    setBusy(false);
    setErrors(res.fields);
    setError(res.error);
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <Field label="New password" hint="At least 8 characters" error={errors.password}>
        {(id, bad) => (
          <div className="relative">
            <input id={id} type={show ? "text" : "password"} autoComplete="new-password" className={`input pr-11 ${bad ? "input-error" : ""}`} value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-mute hover:text-ink">
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        )}
      </Field>
      <Field label="Type it again" error={errors.confirm}>
        {(id, bad) => <input id={id} type={show ? "text" : "password"} autoComplete="new-password" className={`input ${bad ? "input-error" : ""}`} value={confirm} onChange={(e) => setConfirm(e.target.value)} />}
      </Field>
      {error && !Object.keys(errors).length && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <Button type="submit" className="w-full" loading={busy} disabled={!password || !confirm}>Save new password</Button>
    </form>
  );
}
