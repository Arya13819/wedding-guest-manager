"use client";
import { ArrowDown, ArrowUp, ChevronsUpDown, Download, Link2, Pencil, Plus, Search, Trash2, Upload, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useToast } from "@/components/toast";
import { FoodTag, InviteBadge, RsvpBadge } from "@/components/status-badges";
import { Button, ConfirmModal, EmptyState, cn } from "@/components/ui";
import { useOrigin } from "@/components/use-origin";
import { api, copyText } from "@/lib/client";
import { formatPhone } from "@/lib/phone";
import { CATEGORIES, CATEGORY_LABEL, FOOD_LABEL, INVITE_LABEL, RSVP_LABEL } from "@/lib/labels";
import type { GuestDTO } from "@/lib/types";
import { GuestFormModal } from "./guest-form";
import { ImportModal } from "./import-modal";

type SortKey = "name" | "group" | "attendees" | "rsvp" | "invitation";
const RSVP_ORDER = { CONFIRMED: 0, PENDING: 1, DECLINED: 2 } as const;
const INV_ORDER = { VIEWED: 0, SENT: 1, NOT_SENT: 2 } as const;

export function GuestManager({ guests, tools = false, weddingName }: { guests: GuestDTO[]; tools?: boolean; weddingName?: string }) {
  const router = useRouter();
  const toast = useToast();
  const origin = useOrigin();

  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [rsvp, setRsvp] = useState("");
  const [food, setFood] = useState("");
  const [invite, setInvite] = useState("");
  const [plusOnly, setPlusOnly] = useState(false);
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "name", dir: 1 });
  const [grouped, setGrouped] = useState(false);
  const [editing, setEditing] = useState<GuestDTO | null | undefined>(undefined); // undefined = closed, null = new
  const [deleting, setDeleting] = useState<GuestDTO | null>(null);
  const [delBusy, setDelBusy] = useState(false);
  const [importing, setImporting] = useState(false);

  const families = useMemo(() => [...new Set(guests.map((g) => g.familyName).filter(Boolean))].sort(), [guests]);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = guests.filter((g) => {
      if (needle && ![g.name, g.familyName, g.phone, g.email].some((v) => v.toLowerCase().includes(needle.replace(/\s/g, "")) || v.toLowerCase().includes(needle))) return false;
      if (category && g.category !== category) return false;
      if (rsvp && g.rsvpStatus !== rsvp) return false;
      if (invite && g.invitationStatus !== invite) return false;
      if (food === "NONE" ? g.foodPreference !== null : food && g.foodPreference !== food) return false;
      if (plusOnly && !g.plusOneAllowed) return false;
      return true;
    });
    const cmp: Record<SortKey, (a: GuestDTO, b: GuestDTO) => number> = {
      name: (a, b) => a.name.localeCompare(b.name),
      group: (a, b) => (a.familyName || CATEGORY_LABEL[a.category]).localeCompare(b.familyName || CATEGORY_LABEL[b.category]),
      attendees: (a, b) => a.attendees - b.attendees || a.invitedCount - b.invitedCount,
      rsvp: (a, b) => RSVP_ORDER[a.rsvpStatus] - RSVP_ORDER[b.rsvpStatus],
      invitation: (a, b) => INV_ORDER[a.invitationStatus] - INV_ORDER[b.invitationStatus],
    };
    return list.sort((a, b) => cmp[sort.key](a, b) * sort.dir || a.name.localeCompare(b.name));
  }, [guests, q, category, rsvp, food, invite, plusOnly, sort]);

  const filtered = !!(q || category || rsvp || food || invite || plusOnly);
  const clear = () => { setQ(""); setCategory(""); setRsvp(""); setFood(""); setInvite(""); setPlusOnly(false); };
  const toggleSort = (key: SortKey) => setSort((s) => (s.key === key ? { key, dir: (s.dir * -1) as 1 | -1 } : { key, dir: 1 }));
  const refresh = () => router.refresh();
  const link = (g: GuestDTO) => `${origin}/i/${g.token}`;

  async function remove() {
    if (!deleting) return;
    setDelBusy(true);
    const res = await api(`/api/guests/${deleting.id}`, "DELETE");
    setDelBusy(false);
    if (!res.ok) return toast.error(res.error);
    toast.success(`${deleting.name} removed`);
    setDeleting(null);
    refresh();
  }

  async function copy(g: GuestDTO) {
    (await copyText(link(g))) ? toast.success(`Invitation link copied for ${g.name}`) : toast.error("Could not copy the link");
  }

  const groups = useMemo(() => {
    if (!grouped) return null;
    const m = new Map<string, GuestDTO[]>();
    for (const g of rows) {
      const k = g.familyName || `${CATEGORY_LABEL[g.category]} (individual)`;
      m.set(k, [...(m.get(k) ?? []), g]);
    }
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [rows, grouped]);

  const SortHead = ({ k, children, className }: { k: SortKey; children: React.ReactNode; className?: string }) => (
    <th scope="col" aria-sort={sort.key === k ? (sort.dir === 1 ? "ascending" : "descending") : "none"} className={cn("px-4 py-3 text-left font-medium", className)}>
      <button onClick={() => toggleSort(k)} className="inline-flex items-center gap-1 hover:text-ink">
        {children}
        {sort.key === k ? (sort.dir === 1 ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />) : <ChevronsUpDown className="h-3 w-3 opacity-40" />}
      </button>
    </th>
  );

  const rowActions = (g: GuestDTO) => (
    <div className="flex items-center justify-end gap-0.5">
      <IconBtn label={`Copy invitation link for ${g.name}`} onClick={() => copy(g)}><Link2 className="h-4 w-4" /></IconBtn>
      <IconBtn label={`Edit ${g.name}`} onClick={() => setEditing(g)}><Pencil className="h-4 w-4" /></IconBtn>
      <IconBtn label={`Remove ${g.name}`} onClick={() => setDeleting(g)} danger><Trash2 className="h-4 w-4" /></IconBtn>
    </div>
  );

  const Row = ({ g }: { g: GuestDTO }) => (
    <tr className="border-t border-line transition-colors hover:bg-gold-wash/50">
      <td className="px-4 py-3.5">
        <div className="font-medium">{g.name}</div>
        {g.dietaryNotes && <div className="mt-0.5 max-w-[16rem] truncate text-xs text-ink-mute" title={g.dietaryNotes}>{g.dietaryNotes}</div>}
      </td>
      <td className="px-4 py-3.5 text-sm text-ink-soft">{g.familyName || <span className="text-ink-mute">{CATEGORY_LABEL[g.category]}</span>}</td>
      <td className="whitespace-nowrap px-4 py-3.5 text-sm tabular-nums text-ink-soft">{g.phone ? formatPhone(g.phone) : "—"}</td>
      <td className="px-4 py-3.5 text-sm tabular-nums">
        {g.rsvpStatus === "CONFIRMED" ? <><strong>{g.attendees}</strong><span className="text-ink-mute"> of {g.invitedCount}</span></> : <span className="text-ink-mute">0 of {g.invitedCount}</span>}
        {g.plusOneAllowed && <span className="ml-1.5 rounded bg-gold-soft px-1 text-[10px] font-medium text-gold-dark">+1</span>}
      </td>
      <td className="px-4 py-3.5"><RsvpBadge status={g.rsvpStatus} /></td>
      <td className="px-4 py-3.5"><FoodTag food={g.foodPreference} /></td>
      <td className="px-4 py-3.5"><InviteBadge status={g.invitationStatus} /></td>
      <td className="px-2 py-3.5">{rowActions(g)}</td>
    </tr>
  );

  const Card = ({ g }: { g: GuestDTO }) => (
    <li className="border-t border-line p-4 first:border-t-0">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate font-medium">{g.name}</div>
          <div className="text-xs text-ink-mute">{g.familyName || CATEGORY_LABEL[g.category]}{g.phone && ` · ${formatPhone(g.phone)}`}</div>
        </div>
        <RsvpBadge status={g.rsvpStatus} />
      </div>
      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm">
        <span className="tabular-nums"><strong>{g.rsvpStatus === "CONFIRMED" ? g.attendees : 0}</strong><span className="text-ink-mute"> of {g.invitedCount} attending</span></span>
        <FoodTag food={g.foodPreference} />
        <InviteBadge status={g.invitationStatus} />
      </div>
      <div className="mt-2 -mb-1 -mr-2">{rowActions(g)}</div>
    </li>
  );

  const selectCls = "input !w-auto !py-2 !pr-8 text-[13px]";

  return (
    <section aria-label="Guest list">
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative lg:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute" />
          <input type="search" aria-label="Search guests" className="input !pl-10" placeholder="Search name, family, phone…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {tools && (<>
            <Button size="sm" variant="secondary" onClick={() => setImporting(true)}><Upload className="h-3.5 w-3.5" />Import CSV</Button>
            <ExportMenu />
          </>)}
          <Button size="sm" variant="gold" onClick={() => setEditing(null)}><Plus className="h-3.5 w-3.5" />Add guest</Button>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <select aria-label="Filter by category" className={selectCls} value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All groups</option>{CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
        </select>
        <select aria-label="Filter by RSVP status" className={selectCls} value={rsvp} onChange={(e) => setRsvp(e.target.value)}>
          <option value="">Any RSVP</option>{Object.entries(RSVP_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select aria-label="Filter by food preference" className={selectCls} value={food} onChange={(e) => setFood(e.target.value)}>
          <option value="">Any food</option>{Object.entries(FOOD_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}<option value="NONE">Not specified</option>
        </select>
        <select aria-label="Filter by invitation status" className={selectCls} value={invite} onChange={(e) => setInvite(e.target.value)}>
          <option value="">Any invitation</option>{Object.entries(INVITE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-line-strong bg-white px-3 py-2 text-[13px]">
          <input type="checkbox" className="accent-[#B39555]" checked={plusOnly} onChange={(e) => setPlusOnly(e.target.checked)} />Plus-one allowed
        </label>
        {tools && (
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-line-strong bg-white px-3 py-2 text-[13px]">
            <input type="checkbox" className="accent-[#B39555]" checked={grouped} onChange={(e) => setGrouped(e.target.checked)} />Group by family
          </label>
        )}
        {filtered && <button onClick={clear} className="px-2 text-[13px] text-gold-dark underline-offset-4 hover:underline">Clear filters</button>}
        <span className="ml-auto text-xs text-ink-mute" aria-live="polite">{rows.length} of {guests.length} invitations</span>
      </div>

      <div className="card overflow-hidden">
        {guests.length === 0 ? (
          <EmptyState icon={<Users className="h-5 w-5" />} title="Your guest list is empty" body="Add your first guest, or import an existing list from a CSV file."
            action={<div className="flex gap-2"><Button variant="gold" onClick={() => setEditing(null)}><Plus className="h-4 w-4" />Add guest</Button><Button variant="secondary" onClick={() => setImporting(true)}><Upload className="h-4 w-4" />Import CSV</Button></div>} />
        ) : rows.length === 0 ? (
          <EmptyState icon={<Search className="h-5 w-5" />} title="No guests match" body="Try a different search or clear the filters." action={<Button variant="secondary" onClick={clear}>Clear filters</Button>} />
        ) : (
          <>
            <div className="relative hidden overflow-x-auto md:block">
              <table className="w-full min-w-[56rem] text-left">
                <thead className="bg-ivory/70 text-xs uppercase tracking-wider text-ink-mute">
                  <tr>
                    <SortHead k="name">Guest</SortHead><SortHead k="group">Family / group</SortHead>
                    <th scope="col" className="px-4 py-3 font-medium">Phone</th>
                    <SortHead k="attendees">Attending</SortHead><SortHead k="rsvp">RSVP</SortHead>
                    <th scope="col" className="px-4 py-3 font-medium">Food</th><SortHead k="invitation">Invitation</SortHead>
                    <th scope="col" className="px-2 py-3"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {groups
                    ? groups.map(([name, members]) => (
                        <FragmentGroup key={name} name={name} members={members} render={(g) => <Row key={g.id} g={g} />} />
                      ))
                    : rows.map((g) => <Row key={g.id} g={g} />)}
                </tbody>
              </table>
            </div>
            <ul className="md:hidden">
              {groups
                ? groups.map(([name, members]) => (
                    <li key={name}><div className="bg-ivory/80 px-4 py-2 text-xs font-medium uppercase tracking-wider text-ink-mute">{name} · {members.length}</div><ul>{members.map((g) => <Card key={g.id} g={g} />)}</ul></li>
                  ))
                : rows.map((g) => <Card key={g.id} g={g} />)}
            </ul>
          </>
        )}
      </div>

      {editing !== undefined && <GuestFormModal key={editing?.id ?? "new"} guest={editing} open onClose={() => setEditing(undefined)} onSaved={refresh} families={families} />}
      <ImportModal open={importing} onClose={() => setImporting(false)} onDone={refresh} />
      <ConfirmModal open={!!deleting} loading={delBusy} title="Remove guest?" body={`${deleting?.name ?? "This guest"} and any RSVP they've submitted will be permanently deleted. This can't be undone.`} confirmLabel="Remove guest" onConfirm={remove} onClose={() => setDeleting(null)} />
    </section>
  );
}

function FragmentGroup({ name, members, render }: { name: string; members: GuestDTO[]; render: (g: GuestDTO) => React.ReactNode }) {
  const attending = members.reduce((a, g) => a + (g.rsvpStatus === "CONFIRMED" ? g.attendees : 0), 0);
  const seats = members.reduce((a, g) => a + g.invitedCount, 0);
  return (
    <>
      <tr className="border-t border-line bg-ivory/80"><td colSpan={8} className="px-4 py-2 text-xs font-medium uppercase tracking-wider text-ink-mute">{name} <span className="ml-2 normal-case tracking-normal">{members.length} invitation{members.length > 1 ? "s" : ""} · {attending} of {seats} attending</span></td></tr>
      {members.map(render)}
    </>
  );
}

function IconBtn({ label, onClick, danger, children }: { label: string; onClick: () => void; danger?: boolean; children: React.ReactNode }) {
  return (
    <button aria-label={label} title={label} onClick={onClick} className={cn("rounded-full p-2 text-ink-mute transition hover:bg-ivory-deep", danger ? "hover:text-red-700" : "hover:text-ink")}>
      {children}
    </button>
  );
}

function ExportMenu() {
  return (
    <details className="relative">
      <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded-full border border-line-strong bg-white px-3.5 py-1.5 text-[13px] font-medium transition hover:border-ink [&::-webkit-details-marker]:hidden">
        <Download className="h-3.5 w-3.5" />Export
      </summary>
      <div className="absolute right-0 z-20 mt-2 w-56 overflow-hidden rounded-xl border border-line bg-white p-1 shadow-lg">
        <a href="/api/guests/export?type=guests" className="block rounded-lg px-3 py-2 text-sm hover:bg-ivory-deep">Guest list (CSV)</a>
        <a href="/api/guests/export?type=summary" className="block rounded-lg px-3 py-2 text-sm hover:bg-ivory-deep">RSVP summary (CSV)</a>
      </div>
    </details>
  );
}

