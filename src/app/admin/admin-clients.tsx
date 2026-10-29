"use client";
import { Check, Copy, Plus, Search, UserPlus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useToast } from "@/components/toast";
import { Badge, Button, EmptyState, Field, Modal } from "@/components/ui";
import { api, copyText } from "@/lib/client";
import { timeAgo } from "@/lib/format";
import { ACCOUNT_LABEL, PLAN_GUEST_LIMIT, PLAN_LABEL, PLANS } from "@/lib/plans";

export type ClientRow = {
  id: string; name: string; email: string; accountType: "COUPLE" | "PLANNER"; company: string; active: boolean;
  lastLoginAt: string | null; createdAt: string; weddings: number; weddingLimit: number; guests: number; guestLimit: number; plans: string[]; expired: boolean;
};

export function AdminClients({ rows }: { rows: ClientRow[] }) {
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [creating, setCreating] = useState(false);

  const list = useMemo(() => rows.filter((r) => {
    const n = q.trim().toLowerCase();
    if (n && ![r.name, r.email, r.company].some((v) => v.toLowerCase().includes(n))) return false;
    if (type && r.accountType !== type) return false;
    if (status === "active" && !r.active) return false;
    if (status === "suspended" && r.active) return false;
    if (status === "ended" && !r.expired) return false;
    return true;
  }), [rows, q, type, status]);

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute" />
            <input type="search" aria-label="Search clients" className="input !pl-10" placeholder="Search name, email, company…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select aria-label="Account type" className="input !w-auto" value={type} onChange={(e) => setType(e.target.value)}><option value="">All types</option><option value="COUPLE">Couples</option><option value="PLANNER">Planners</option></select>
          <select aria-label="Status" className="input !w-auto" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">Any status</option><option value="active">Active</option><option value="suspended">Suspended</option><option value="ended">Wedding ended</option></select>
        </div>
        <Button variant="gold" onClick={() => setCreating(true)}><UserPlus className="h-4 w-4" />New client</Button>
      </div>

      <div className="card overflow-hidden">
        {rows.length === 0 ? (
          <EmptyState icon={<UserPlus className="h-5 w-5" />} title="No clients yet" body="Create your first client account. They'll get a login and their own private wedding space." action={<Button variant="gold" onClick={() => setCreating(true)}><Plus className="h-4 w-4" />New client</Button>} />
        ) : list.length === 0 ? (
          <EmptyState icon={<Search className="h-5 w-5" />} title="No clients match" body="Try a different search or filter." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[52rem] text-left text-sm">
              <thead className="bg-ivory/70 text-xs uppercase tracking-wider text-ink-mute"><tr>
                <th scope="col" className="px-4 py-3 font-medium">Client</th><th scope="col" className="px-4 py-3 font-medium">Type</th><th scope="col" className="px-4 py-3 font-medium">Plan</th>
                <th scope="col" className="px-4 py-3 font-medium">Weddings</th><th scope="col" className="px-4 py-3 font-medium">Guests</th><th scope="col" className="px-4 py-3 font-medium">Status</th><th scope="col" className="px-4 py-3 font-medium">Last login</th>
              </tr></thead>
              <tbody>
                {list.map((r) => (
                  <tr key={r.id} className="border-t border-line transition-colors hover:bg-gold-wash/50">
                    <td className="px-4 py-3.5"><Link href={`/admin/clients/${r.id}`} className="font-medium underline-offset-4 hover:underline">{r.name}</Link><div className="text-xs text-ink-mute">{r.company ? `${r.company} · ` : ""}{r.email}</div></td>
                    <td className="px-4 py-3.5 text-ink-soft">{ACCOUNT_LABEL[r.accountType]}</td>
                    <td className="px-4 py-3.5">{r.plans.length ? r.plans.join(", ") : <span className="text-ink-mute">—</span>}</td>
                    <td className="px-4 py-3.5 tabular-nums">{r.weddings}<span className="text-ink-mute"> / {r.weddingLimit}</span></td>
                    <td className="px-4 py-3.5 tabular-nums">{r.guests}<span className="text-ink-mute"> / {r.guestLimit}</span></td>
                    <td className="px-4 py-3.5">{!r.active ? <Badge tone="red">Suspended</Badge> : r.expired ? <Badge tone="amber">Wedding ended</Badge> : <Badge tone="green">Active</Badge>}</td>
                    <td className="px-4 py-3.5 text-xs text-ink-mute">{r.lastLoginAt ? timeAgo(r.lastLoginAt) : "Never"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {creating && <NewClientModal onClose={() => setCreating(false)} />}
    </>
  );
}

function NewClientModal({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const toast = useToast();
  const [f, setF] = useState({
    name: "", email: "", accountType: "COUPLE" as "COUPLE" | "PLANNER", company: "", phone: "", notes: "", password: "",
    withWedding: true, partnerOne: "", partnerTwo: "", date: "", venue: "", city: "", plan: "STARTER" as keyof typeof PLAN_LABEL, guestLimit: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState<{ id: string; email: string; password: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (f.withWedding && !f.date) return setErrors({ "wedding.weddingDate": "Pick the wedding date" });
    setBusy(true); setErrors({});
    const res = await api<{ client: { id: string; email: string }; password: string }>("/api/admin/clients", "POST", {
      name: f.name, email: f.email, accountType: f.accountType, company: f.company, phone: f.phone, notes: f.notes, password: f.password,
      wedding: f.withWedding ? { partnerOne: f.partnerOne, partnerTwo: f.partnerTwo, weddingDate: `${f.date}T19:00:00+05:30`, venue: f.venue, city: f.city, plan: f.plan, guestLimit: f.guestLimit ? Number(f.guestLimit) : undefined } : undefined,
    });
    setBusy(false);
    if (!res.ok) { setErrors(res.fields); if (!Object.keys(res.fields).length) toast.error(res.error); return; }
    setCreated({ id: res.data.client.id, email: res.data.client.email, password: res.data.password });
    router.refresh();
  }

  if (created) {
    const text = `Wedding Guest Manager login\n${window.location.origin}/login\nEmail: ${created.email}\nPassword: ${created.password}\n\nPlease change your password after signing in (Wedding Details → Account).`;
    return (
      <Modal open onClose={onClose} title="Client created">
        <p className="text-sm text-ink-soft">Share these login details with your client. <strong>The password is shown only once</strong> — it can’t be retrieved later, only reset.</p>
        <pre className="mt-4 whitespace-pre-wrap break-all rounded-xl border border-gold/40 bg-gold-wash p-4 text-sm">{text}</pre>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <Button variant="secondary" onClick={async () => { (await copyText(text)) ? (setCopied(true), toast.success("Copied")) : toast.error("Could not copy"); }}>{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}Copy details</Button>
          <Button onClick={() => { onClose(); router.push(`/admin/clients/${created.id}`); }}>Open client</Button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal open onClose={onClose} title="New client" wide>
      <form onSubmit={submit} className="space-y-5" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" error={errors.name}>{(id, bad) => <input id={id} className={`input ${bad ? "input-error" : ""}`} value={f.name} onChange={(e) => set("name", e.target.value)} />}</Field>
          <Field label="Email (login)" error={errors.email}>{(id, bad) => <input id={id} type="email" className={`input ${bad ? "input-error" : ""}`} value={f.email} onChange={(e) => set("email", e.target.value)} />}</Field>
          <Field label="Account type">{(id) => <select id={id} className="input" value={f.accountType} onChange={(e) => set("accountType", e.target.value as typeof f.accountType)}>{Object.entries(ACCOUNT_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>}</Field>
          <Field label="Phone / WhatsApp" error={errors.phone}>{(id, bad) => <input id={id} type="tel" className={`input ${bad ? "input-error" : ""}`} value={f.phone} onChange={(e) => set("phone", e.target.value)} />}</Field>
          {f.accountType === "PLANNER" && <Field className="sm:col-span-2" label="Company / agency">{(id) => <input id={id} className="input" value={f.company} onChange={(e) => set("company", e.target.value)} />}</Field>}
          <Field className="sm:col-span-2" label="Password" hint="Leave blank to generate a secure one" error={errors.password}>{(id, bad) => <input id={id} className={`input ${bad ? "input-error" : ""}`} value={f.password} onChange={(e) => set("password", e.target.value)} autoComplete="off" placeholder="Auto-generate" />}</Field>
          <Field className="sm:col-span-2" label="Internal notes (never shown to the client)">{(id) => <textarea id={id} rows={2} className="input" value={f.notes} onChange={(e) => set("notes", e.target.value)} />}</Field>
        </div>

        <div className="rounded-2xl border border-line bg-white p-4">
          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium"><input type="checkbox" className="accent-[#B39555]" checked={f.withWedding} onChange={(e) => set("withWedding", e.target.checked)} />Create their first wedding now</label>
          {f.withWedding && (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Partner one" error={errors["wedding.partnerOne"]}>{(id, bad) => <input id={id} className={`input ${bad ? "input-error" : ""}`} value={f.partnerOne} onChange={(e) => set("partnerOne", e.target.value)} />}</Field>
              <Field label="Partner two" error={errors["wedding.partnerTwo"]}>{(id, bad) => <input id={id} className={`input ${bad ? "input-error" : ""}`} value={f.partnerTwo} onChange={(e) => set("partnerTwo", e.target.value)} />}</Field>
              <Field label="Wedding date" error={errors["wedding.weddingDate"]}>{(id, bad) => <input id={id} type="date" className={`input ${bad ? "input-error" : ""}`} value={f.date} onChange={(e) => set("date", e.target.value)} />}</Field>
              <Field label="Venue" error={errors["wedding.venue"]}>{(id, bad) => <input id={id} className={`input ${bad ? "input-error" : ""}`} value={f.venue} onChange={(e) => set("venue", e.target.value)} />}</Field>
              <Field label="City">{(id) => <input id={id} className="input" value={f.city} onChange={(e) => set("city", e.target.value)} />}</Field>
              <Field label="Plan">{(id) => <select id={id} className="input" value={f.plan} onChange={(e) => set("plan", e.target.value as typeof f.plan)}>{PLANS.map((p) => <option key={p} value={p}>{PLAN_LABEL[p]} — {PLAN_GUEST_LIMIT[p]} guests</option>)}</select>}</Field>
              <Field label="Custom guest limit" hint={`Default for ${PLAN_LABEL[f.plan]}: ${PLAN_GUEST_LIMIT[f.plan]}`}>{(id) => <input id={id} type="number" min={1} className="input" value={f.guestLimit} onChange={(e) => set("guestLimit", e.target.value)} placeholder="Use plan default" />}</Field>
            </div>
          )}
        </div>
        <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" loading={busy}>Create client</Button></div>
      </form>
    </Modal>
  );
}
