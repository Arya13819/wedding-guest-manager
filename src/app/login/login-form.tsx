"use client";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Field } from "@/components/ui";
import { api } from "@/lib/client";

export function LoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await api<{ role: string }>("/api/auth/login", "POST", { email, password });
    if (res.ok) {
      const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : null;
      router.replace(safeNext ?? (res.data.role === "SUPER_ADMIN" ? "/admin" : "/dashboard"));
      router.refresh();
    } else {
      setError(res.error);
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <Field label="Email">
        {(id, bad) => <input id={id} type="email" autoComplete="username" required className={`input ${bad ? "input-error" : ""}`} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@family.com" />}
      </Field>
      <Field label="Password">
        {(id) => (
          <div className="relative">
            <input id={id} type={show ? "text" : "password"} autoComplete="current-password" required className="input pr-11" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-mute hover:text-ink">
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        )}
      </Field>
      <p className="-mt-2 text-right text-xs"><Link href="/forgot-password" className="text-ink-mute underline-offset-4 hover:text-ink hover:underline">Forgot password?</Link></p>
      {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <Button type="submit" loading={loading} className="w-full" disabled={!email || !password}>Sign in</Button>
    </form>
  );
}
