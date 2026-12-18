"use client";
import { Copy, Eye, KeyRound, Pause, Play, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/components/toast";
import { Badge, Button, ConfirmModal, Field, Modal, PageHeader } from "@/components/ui";
import { api, copyText } from "@/lib/client";
import { fmtDate, fmtDateTime, timeAgo, toLocalInput } from "@/lib/format";
import { ACCOUNT_LABEL, agencyPaid, formatInr, PLAN_GUEST_LIMIT, PLAN_LABEL, PLANS } from "@/lib/plans";

type Plan = keyof typeof PLAN_LABEL;
type Client = { id: string; name: string; email: string; accountType: "COUPLE" | "PLANNER"; company: string; phone: string; notes: string; active: boolean; weddingLimit: number; lastLoginAt: string | null; createdAt: string };
type W = { id: string; label: string; date: string; venue: string; plan: Plan; guestLimit: number; expiresAt: string | null; guests: number; responded: number };
type Log = { id: string; actor: string; action: string; detail: string; at: string };
type Billing = {
  source: string;
  emailVerified: boolean;
  agencyUntil: string | null;
  sub: { id: string; status: string; currentEnd: string | null; cancelAtCycleEnd: boolean } | null;
  payments: { id: string; at: string; kind: "PLAN_UPGRADE" | "SUBSCRIPTION"; plan: Plan; amount: number; status: "CREATED" | "PAID" | "FAILED"; ref: string }[];
};

export function ClientDetail({ client, weddings, logs, billing }: { client: Client; weddings: W[]; logs: Log[]; billing: Billing }) {
  const router = useRouter();
  const toast = useToast();
  const refresh = () => router.refresh();
  const [f, setF] = useState({ name: client.name, accountType: client.accountType, company: client.company, phone: client.phone, notes: client.notes, weddingLimit: String(client.weddingLimit) });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState<null | "suspend" | "delete" | "reset">(null);
  const [busy, setBusy] = useState(false);
  const [newPassword, setNewPassword] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setErrors({});
    const res = await api(`/api/admin/clients/${client.id}`, "PATCH", { ...f, weddingLimit: Number(f.weddingLimit) });
    setSaving(false);
    if (!res.ok) { setErrors(res.fields); return toast.error(res.error); }
    toast.success("Client updated"); refresh();
  }

  async function run() {
    setBusy(true);
    if (confirm === "suspend") {
      const res = await api(`/api/admin/clients/${client.id}`, "PATCH", { active: !client.active });
      if (!res.ok) toast.error(res.error); else { toast.success(client.active ? "Account suspended" : "Account reactivated"); refresh(); }
    } else if (confirm === "reset") {
      const res = await api<{ password: string }>(`/api/admin/clients/${client.id}/reset-password`, "POST");
      if (!res.ok) toast.error(res.error); else setNewPassword(res.data.password);
    } else if (confirm === "delete") {
      const res = await api(`/api/admin/clients/${client.id}`, "DELETE");
      if (!res.ok) toast.error(res.error); else { toast.success("Client deleted"); router.replace("/admin"); router.refresh(); }
    }
    setBusy(false);
    setConfirm(null);
  }

  async function viewAs(weddingId?: string) {
    const res = await api("/api/admin/impersonate", "POST", { userId: client.id, weddingId });
    if (!res.ok) return toast.error(res.error);
    router.push("/dashboard");
    router.refresh();
  }

  const text = (k: "name" | "company" | "phone", label: string) => (
    <Field label={label} error={errors[k]}>{(id, bad) => <input id={id} className={`input ${bad ? "input-error" : ""}`} value={f[k]} onChange={(e) => set(k, e.target.value)} />}</Field>
  );

  return (
    <>
      <PageHeader eyebrow={`${ACCOUNT_LABEL[client.accountType]}${billing.source === "signup" ? ` · self sign-up · email ${billing.emailVerified ? "confirmed" : "not confirmed"}` : ""}`} title={client.name} subtitle={`${client.email} · client since ${fmtDate(client.createdAt)} · last login ${client.lastLoginAt ? timeAgo(client.lastLoginAt) : "never"}`}
        actions={<>{client.active ? <Badge tone="green">Active</Badge> : <Badge tone="red">Suspended</Badge>}
          <Button size="sm" variant="secondary" disabled={!client.active} onClick={() => viewAs(weddings[0]?.id)}><Eye className="h-3.5 w-3.5" />View as client</Button></>} />

      <div className="grid gap-8 lg:grid-cols-5">
        <form onSubmit={save} className="card space-y-4 p-6 lg:col-span-3" noValidate>
          <h2 className="text-2xl">Profile</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {text("name", "Full name")}{text("phone", "Phone")}
            <Field label="Account type">{(id) => <select id={id} className="input" value={f.accountType} onChange={(e) => set("accountType", e.target.value as typeof f.accountType)}>{Object.entries(ACCOUNT_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>}</Field>
            <Field label="Weddings allowed" error={errors.weddingLimit}>{(id, bad) => <input id={id} type="number" min={1} className={`input ${bad ? "input-error" : ""}`} value={f.weddingLimit} onChange={(e) => set("weddingLimit", e.target.value)} />}</Field>
          </div>
          {text("company", "Company / agency")}
          <Field label="Internal notes (never shown to the client)">{(id) => <textarea id={id} rows={3} className="input" value={f.notes} onChange={(e) => set("notes", e.target.value)} />}</Field>
          <div className="flex justify-end"><Button type="submit" loading={saving}>Save profile</Button></div>
        </form>

        <div className="space-y-4 lg:col-span-2">
          <div className="card p-6">
            <h2 className="mb-4 text-2xl">Account</h2>
            <div className="space-y-2">
              <Button variant="secondary" className="w-full" onClick={() => setConfirm("reset")}><KeyRound className="h-4 w-4" />Reset password</Button>
              <Button variant="secondary" className="w-full" onClick={() => setConfirm("suspend")}>{client.active ? <><Pause className="h-4 w-4" />Suspend account</> : <><Play className="h-4 w-4" />Reactivate account</>}</Button>
              <Button variant="danger" className="w-full" onClick={() => setConfirm("delete")}><Trash2 className="h-4 w-4" />Delete client & all data</Button>
            </div>
            <p className="mt-3 text-xs text-ink-mute">Suspending blocks sign-in (e.g. for non-payment). Guests’ invitation links keep working.</p>
          </div>
        </div>
      </div>

      <section className="mt-10">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-2xl">Weddings <span className="text-base text-ink-mute">{weddings.length} / {client.weddingLimit}</span></h2>
          <Button size="sm" variant="gold" onClick={() => setAdding(true)}><Plus className="h-3.5 w-3.5" />Add wedding</Button>
        </div>
        <div className="space-y-3">
          {weddings.length === 0 && <div className="card p-8 text-center text-sm text-ink-mute">No weddings yet.</div>}
          {weddings.map((w) => <WeddingCard key={w.id} w={w} onChanged={refresh} onView={() => viewAs(w.id)} disabled={!client.active} />)}
        </div>
      </section>

      <BillingSection clientId={client.id} billing={billing} onChanged={refresh} />

      <section className="mt-10">
        <h2 className="mb-3 text-2xl">Activity log</h2>
        <ul className="card divide-y divide-line">
          {logs.length === 0 && <li className="p-6 text-center text-sm text-ink-mute">Nothing recorded yet.</li>}
          {logs.map((l) => (
            <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-sm">
              <span><strong className="font-medium">{l.actor}</strong> <span className="text-ink-mute">· {l.action}{l.detail && ` — ${l.detail}`}</span></span>
              <time className="text-xs text-ink-mute" dateTime={l.at}>{fmtDateTime(l.at)}</time>
            </li>
          ))}
        </ul>
      </section>

      <ConfirmModal open={confirm === "suspend"} loading={busy} title={client.active ? "Suspend this account?" : "Reactivate this account?"}
        body={client.active ? `${client.name} will be signed out and unable to log in until you reactivate them. Their data is kept.` : `${client.name} will be able to sign in again.`}
        confirmLabel={client.active ? "Suspend" : "Reactivate"} onConfirm={run} onClose={() => setConfirm(null)} />
      <ConfirmModal open={confirm === "reset"} loading={busy} title="Reset password?" body="A new temporary password is generated and shown once. Their current password stops working immediately." confirmLabel="Reset password" onConfirm={run} onClose={() => setConfirm(null)} />
      <DeleteModal open={confirm === "delete"} loading={busy} email={client.email} onConfirm={run} onClose={() => setConfirm(null)} />
      <Modal open={!!newPassword} onClose={() => setNewPassword(null)} title="New password">
        <p className="text-sm text-ink-soft">Share this with {client.name}. It is shown <strong>only once</strong>.</p>
        <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-gold/40 bg-gold-wash px-4 py-3"><code className="text-lg tracking-wide">{newPassword}</code>
          <Button size="sm" variant="secondary" onClick={async () => toast.success((await copyText(newPassword ?? "")) ? "Copied" : "Could not copy")}><Copy className="h-3.5 w-3.5" />Copy</Button></div>
        <div className="mt-5 flex justify-end"><Button onClick={() => setNewPassword(null)}>Done</Button></div>
      </Modal>
      {adding && <AddWeddingModal clientId={client.id} onClose={() => setAdding(false)} onDone={refresh} />}
    </>
  );
}

function DeleteModal({ open, loading, email, onConfirm, onClose }: { open: boolean; loading: boolean; email: string; onConfirm: () => void; onClose: () => void }) {
  const [typed, setTyped] = useState("");
  return (
    <Modal open={open} onClose={onClose} title="Delete client permanently?">
      <p className="text-sm text-ink-soft">This permanently deletes the account, all weddings, guests, RSVPs and reminders. It cannot be undone. Type <strong>{email}</strong> to confirm.</p>
      <input aria-label="Type the client email to confirm" className="input mt-4" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={email} autoComplete="off" />
      <div className="mt-5 flex justify-end gap-2"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button className="!bg-red-700 hover:!bg-red-800" disabled={typed.trim().toLowerCase() !== email} loading={loading} onClick={onConfirm}>Delete forever</Button></div>
    </Modal>
  );
}

function WeddingCard({ w, onChanged, onView, disabled }: { w: W; onChanged: () => void; onView: () => void; disabled: boolean }) {
  const toast = useToast();
  const [plan, setPlan] = useState<Plan>(w.plan);
  const [limit, setLimit] = useState(String(w.guestLimit));
  const [expires, setExpires] = useState(w.expiresAt ? toLocalInput(w.expiresAt).slice(0, 10) : "");
  const [busy, setBusy] = useState(false);
  const [del, setDel] = useState(false);
  const [err, setErr] = useState("");
  const dirty = plan !== w.plan || Number(limit) !== w.guestLimit || expires !== (w.expiresAt ? toLocalInput(w.expiresAt).slice(0, 10) : "");
  const pct = Math.min(100, Math.round((w.guests / w.guestLimit) * 100));

  function changePlan(p: Plan) { setPlan(p); setLimit(String(PLAN_GUEST_LIMIT[p])); }

  async function save() {
    setBusy(true); setErr("");
    const res = await api(`/api/admin/weddings/${w.id}`, "PATCH", { plan, guestLimit: Number(limit), expiresAt: expires ? new Date(`${expires}T23:59:00+05:30`).toISOString() : null });
    setBusy(false);
    if (!res.ok) return setErr(res.error);
    toast.success("Wedding updated"); onChanged();
  }
  async function remove() {
    const res = await api(`/api/admin/weddings/${w.id}`, "DELETE");
    if (!res.ok) return toast.error(res.error);
    toast.success("Wedding deleted"); setDel(false); onChanged();
  }

  return (
    <div className="card p-5">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
        <div><div className="font-serif text-2xl leading-tight">{w.label}</div><div className="text-xs text-ink-mute">{fmtDate(w.date)} · {w.venue}</div></div>
        <div className="flex gap-1.5"><Button size="sm" variant="secondary" disabled={disabled} onClick={onView}><Eye className="h-3.5 w-3.5" />View as client</Button><Button size="sm" variant="ghost" aria-label={`Delete ${w.label}`} onClick={() => setDel(true)}><Trash2 className="h-3.5 w-3.5" /></Button></div>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-4">
        <Field label="Plan">{(id) => <select id={id} className="input" value={plan} onChange={(e) => changePlan(e.target.value as Plan)}>{PLANS.map((p) => <option key={p} value={p}>{PLAN_LABEL[p]}</option>)}</select>}</Field>
        <Field label="Guest limit">{(id) => <input id={id} type="number" min={1} className="input" value={limit} onChange={(e) => setLimit(e.target.value)} />}</Field>
        <Field label="Read-only after" hint="Blank = never">{(id) => <input id={id} type="date" className="input" value={expires} onChange={(e) => setExpires(e.target.value)} />}</Field>
        <div className="flex flex-col justify-end text-sm"><div className="mb-1 flex justify-between text-xs text-ink-mute"><span>{w.guests} guests</span><span>{w.responded} responded</span></div>
          <div className="h-1.5 overflow-hidden rounded-full bg-ivory-deep"><div className={`h-full rounded-full ${pct >= 90 ? "bg-red-600" : "bg-gold"}`} style={{ width: `${pct}%` }} /></div></div>
      </div>
      {err && <p role="alert" className="mt-3 text-sm text-red-700">{err}</p>}
      {dirty && <div className="mt-4 flex justify-end"><Button size="sm" loading={busy} onClick={save}>Save changes</Button></div>}
      <ConfirmModal open={del} title="Delete this wedding?" body={`${w.label} and its ${w.guests} guests, RSVPs and reminders will be permanently deleted.`} confirmLabel="Delete wedding" onConfirm={remove} onClose={() => setDel(false)} />
    </div>
  );
}

function AddWeddingModal({ clientId, onClose, onDone }: { clientId: string; onClose: () => void; onDone: () => void }) {
  const toast = useToast();
  const [f, setF] = useState({ partnerOne: "", partnerTwo: "", date: "", venue: "", city: "", plan: "STARTER" as Plan });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }));
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!f.date) return setErrors({ weddingDate: "Pick a date" });
    setBusy(true); setErrors({});
    const res = await api(`/api/admin/clients/${clientId}/weddings`, "POST", { partnerOne: f.partnerOne, partnerTwo: f.partnerTwo, weddingDate: `${f.date}T19:00:00+05:30`, venue: f.venue, city: f.city, plan: f.plan });
    setBusy(false);
    if (!res.ok) { setErrors(res.fields); if (!Object.keys(res.fields).length) toast.error(res.error); return; }
    toast.success("Wedding added"); onDone(); onClose();
  }
  return (
    <Modal open onClose={onClose} title="Add wedding">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Partner one" error={errors.partnerOne}>{(id, bad) => <input id={id} className={`input ${bad ? "input-error" : ""}`} value={f.partnerOne} onChange={(e) => set("partnerOne", e.target.value)} />}</Field>
          <Field label="Partner two" error={errors.partnerTwo}>{(id, bad) => <input id={id} className={`input ${bad ? "input-error" : ""}`} value={f.partnerTwo} onChange={(e) => set("partnerTwo", e.target.value)} />}</Field>
          <Field label="Wedding date" error={errors.weddingDate}>{(id, bad) => <input id={id} type="date" className={`input ${bad ? "input-error" : ""}`} value={f.date} onChange={(e) => set("date", e.target.value)} />}</Field>
          <Field label="Plan">{(id) => <select id={id} className="input" value={f.plan} onChange={(e) => set("plan", e.target.value)}>{PLANS.map((p) => <option key={p} value={p}>{PLAN_LABEL[p]} — {PLAN_GUEST_LIMIT[p]} guests</option>)}</select>}</Field>
          <Field label="Venue" error={errors.venue}>{(id, bad) => <input id={id} className={`input ${bad ? "input-error" : ""}`} value={f.venue} onChange={(e) => set("venue", e.target.value)} />}</Field>
          <Field label="City">{(id) => <input id={id} className="input" value={f.city} onChange={(e) => set("city", e.target.value)} />}</Field>
        </div>
        <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" loading={busy}>Add wedding</Button></div>
      </form>
    </Modal>
  );
}

function BillingSection({ clientId, billing, onChanged }: { clientId: string; billing: Billing; onChanged: () => void }) {
  const toast = useToast();
  const initial = billing.agencyUntil ? toLocalInput(billing.agencyUntil).slice(0, 10) : "";
  const [until, setUntil] = useState(initial);
  const [busy, setBusy] = useState(false);
  const paid = agencyPaid(billing.agencyUntil ? new Date(billing.agencyUntil) : null);
  const total = billing.payments.filter((p) => p.status === "PAID").reduce((a, p) => a + p.amount, 0);

  async function save() {
    setBusy(true);
    const res = await api(`/api/admin/clients/${clientId}`, "PATCH", { agencyUntil: until ? new Date(`${until}T23:59:00+05:30`).toISOString() : null });
    setBusy(false);
    if (!res.ok) return toast.error(res.error);
    toast.success("Agency access updated"); onChanged();
  }

  return (
    <section className="mt-10">
      <h2 className="mb-3 text-2xl">Billing <span className="text-base text-ink-mute">{formatInr(total)} paid online</span></h2>
      <div className="grid gap-4 lg:grid-cols-5">
        <div className="card space-y-3 p-5 text-sm lg:col-span-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-ink-mute">Agency subscription</span>
            {billing.sub ? <Badge tone={billing.sub.status === "ACTIVE" ? "green" : billing.sub.status === "PENDING" ? "amber" : "neutral"}>{billing.sub.status.toLowerCase()}</Badge> : <Badge>none</Badge>}
            {billing.sub?.cancelAtCycleEnd && <Badge tone="amber">cancels at period end</Badge>}
          </div>
          {billing.sub && <p className="break-all text-xs text-ink-mute">{billing.sub.id}{billing.sub.currentEnd && ` · period ends ${fmtDate(billing.sub.currentEnd)}`}</p>}
          <Field label="Agency paid until" hint={paid === null ? "Blank: not billed by subscription, Agency weddings never lock." : paid ? "Agency weddings are editable." : "Lapsed: Agency weddings are read-only."}>
            {(id) => <input id={id} type="date" className="input" value={until} onChange={(e) => setUntil(e.target.value)} />}
          </Field>
          {until !== initial && <div className="flex justify-end"><Button size="sm" loading={busy} onClick={save}>Save</Button></div>}
        </div>
        <div className="card overflow-hidden lg:col-span-3">
          {billing.payments.length === 0 ? <p className="p-6 text-center text-sm text-ink-mute">No online payments yet.</p> : (
            <ul className="divide-y divide-line">
              {billing.payments.map((p) => (
                <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-sm">
                  <span>{p.kind === "SUBSCRIPTION" ? "Agency monthly" : `${PLAN_LABEL[p.plan]} upgrade`} <span className="text-xs text-ink-mute">· {fmtDateTime(p.at)}{p.ref && ` · ${p.ref}`}</span></span>
                  <span className="flex items-center gap-2"><span className="tabular-nums">{formatInr(p.amount)}</span>{p.status === "PAID" ? <Badge tone="green">paid</Badge> : <Badge tone="red">failed</Badge>}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
