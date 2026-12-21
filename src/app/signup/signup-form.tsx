"use client";
import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Field } from "@/components/ui";
import { api } from "@/lib/client";

export function SignupForm({ plan }: { plan?: "STARTER" | "PREMIUM" | "AGENCY" }) {
  const router = useRouter();
  const [f, setF] = useState({
    accountType: (plan === "AGENCY" ? "PLANNER" : "COUPLE") as "COUPLE" | "PLANNER",
    name: "", email: "", phone: "", password: "", company: "",
    partnerOne: "", partnerTwo: "", date: "", venue: "", city: "", website: "",
  });
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof typeof f>(k: K) => (e: React.ChangeEvent<HTMLInputElement>) => setF((x) => ({ ...x, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!f.date) return setErrors({ "wedding.weddingDate": "Pick the wedding date" });
    setBusy(true); setError(""); setErrors({});
    const res = await api<{ next: string }>("/api/auth/signup", "POST", {
      name: f.name, email: f.email, phone: f.phone, password: f.password, accountType: f.accountType, company: f.company, plan, website: f.website,
      wedding: { partnerOne: f.partnerOne, partnerTwo: f.partnerTwo, weddingDate: `${f.date}T19:00:00+05:30`, venue: f.venue, city: f.city },
    });
    if (res.ok) {
      router.replace(res.data.next);
      router.refresh();
      return;
    }
    setBusy(false);
    setErrors(res.fields);
    setError(res.error);
  }

  const input = (k: keyof typeof f, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, errKey: string = k, className?: string) => (
    <Field label={label} error={errors[errKey]} className={className}>
      {(id, bad) => <input id={id} className={`input ${bad ? "input-error" : ""}`} value={f[k]} onChange={set(k)} {...props} />}
    </Field>
  );

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="I am a">
        {([["COUPLE", "Couple / family"], ["PLANNER", "Planner / agency"]] as const).map(([k, l]) => (
          <button key={k} type="button" role="radio" aria-checked={f.accountType === k} onClick={() => setF((x) => ({ ...x, accountType: k }))}
            className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition ${f.accountType === k ? "border-gold bg-gold-wash text-gold-dark" : "border-line-strong bg-white hover:border-ink"}`}>{l}</button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {input("name", "Your name", { autoComplete: "name" })}
        {input("phone", "Phone / WhatsApp", { type: "tel", inputMode: "tel", autoComplete: "tel", placeholder: "98765 43210" })}
        {f.accountType === "PLANNER" && input("company", "Company / agency (optional)", { autoComplete: "organization" }, "company", "sm:col-span-2")}
        {input("email", "Email (you’ll sign in with this)", { type: "email", autoComplete: "email" }, "email", "sm:col-span-2")}
        <Field label="Password" hint="At least 8 characters" error={errors.password} className="sm:col-span-2">
          {(id, bad) => (
            <div className="relative">
              <input id={id} type={show ? "text" : "password"} autoComplete="new-password" className={`input pr-11 ${bad ? "input-error" : ""}`} value={f.password} onChange={set("password")} />
              <button type="button" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-mute hover:text-ink">
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          )}
        </Field>
      </div>

      <fieldset className="rounded-2xl border border-line bg-white p-4">
        <legend className="px-1 text-sm font-medium">{f.accountType === "PLANNER" ? "Your first client’s wedding" : "Your wedding"}</legend>
        <div className="mt-2 grid gap-4 sm:grid-cols-2">
          {input("partnerOne", "Partner one", {}, "wedding.partnerOne")}
          {input("partnerTwo", "Partner two", {}, "wedding.partnerTwo")}
          {input("date", "Wedding date", { type: "date" }, "wedding.weddingDate")}
          {input("city", "City", {}, "wedding.city")}
          {input("venue", "Venue", {}, "wedding.venue", "sm:col-span-2")}
        </div>
        <p className="mt-3 text-xs text-ink-mute">You can change all of this later.</p>
      </fieldset>

      {/* Honeypot: hidden from people, tempting for bots */}
      <input tabIndex={-1} autoComplete="off" aria-hidden className="absolute left-[-9999px] h-0 w-0 opacity-0" name="website" value={f.website} onChange={set("website")} />
      {error && !Object.keys(errors).length && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <Button type="submit" variant="gold" className="w-full" loading={busy}>{plan ? "Create account & continue to payment" : "Create free account"}</Button>
    </form>
  );
}
