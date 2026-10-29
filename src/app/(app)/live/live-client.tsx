"use client";
import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { COLORS, DailyBars, Donut, StackedBars, TrendArea } from "@/components/charts";
import { DemoBanner, StatCard, EmptyState } from "@/components/ui";
import { ConfirmModal } from "@/components/ui";
import { useToast } from "@/components/toast";
import { api } from "@/lib/client";
import { timeAgo } from "@/lib/format";
import { CATEGORY_LABEL } from "@/lib/labels";
import type { Stats } from "@/lib/stats";
import { Activity } from "lucide-react";

export function LiveClient({ initial }: { initial: Stats }) {
  const router = useRouter();
  const toast = useToast();
  const [s, setS] = useState(initial);
  const [updated, setUpdated] = useState<Date | null>(null);
  useEffect(() => setUpdated(new Date()), []);
  const [spin, setSpin] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setSpin(true);
    const res = await api<Stats>("/api/stats", "GET");
    if (res.ok) { setS(res.data); setUpdated(new Date()); }
    setSpin(false);
  }, []);

  useEffect(() => {
    const t = setInterval(() => document.visibilityState === "visible" && load(), 15_000);
    return () => clearInterval(t);
  }, [load]);

  async function clearDemo() {
    setBusy(true);
    const res = await api("/api/demo", "DELETE");
    setBusy(false);
    if (!res.ok) return toast.error(res.error);
    setConfirm(false); toast.success("Sample data cleared"); await load(); router.refresh();
  }

  const t = s.totals;
  return (
    <>
      {t.hasDemo && <DemoBanner onClear={() => setConfirm(true)} />}
      <div className="mb-4 flex items-center justify-end gap-2 text-xs text-ink-mute" aria-live="polite">
        <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" /></span>
        Live{updated && <> · updated {updated.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", second: "2-digit" })}</>}
        <button onClick={load} aria-label="Refresh now" className="rounded-full p-1.5 hover:bg-ivory-deep"><RefreshCw className={`h-3.5 w-3.5 ${spin ? "animate-spin" : ""}`} /></button>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard tone="green" label="Attending" value={t.confirmedAttendees} sub={`${t.confirmedInvitations} invitations`} />
        <StatCard tone="red" label="Declined" value={t.declinedInvitations} sub={`${t.declinedSeats} seats`} />
        <StatCard tone="amber" label="Pending" value={t.pendingInvitations} sub={`${t.pendingSeats} seats`} />
        <StatCard label="Response rate" value={`${t.responseRate}%`} sub={`${t.invitations - t.pendingInvitations} of ${t.invitations} replied`} />
      </div>

      <div className="mb-6 grid gap-4 lg:grid-cols-5">
        <div className="card p-6 lg:col-span-3"><h2 className="text-xl">Responses over time</h2><p className="mb-3 text-xs text-ink-mute">Cumulative, last 14 days</p><TrendArea data={s.trend} /></div>
        <div className="card p-6 lg:col-span-2">
          <h2 className="text-xl">Confirmed vs declined</h2><p className="mb-1 text-xs text-ink-mute">Invitations by status</p>
          <Donut center={`${t.responseRate}%`} centerLabel="responded" data={[
            { name: "Confirmed", value: t.confirmedInvitations, color: COLORS.confirmed }, { name: "Declined", value: t.declinedInvitations, color: COLORS.declined }, { name: "Pending", value: t.pendingInvitations, color: COLORS.pending },
          ]} />
          <Legend3 />
        </div>
      </div>

      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        <div className="card p-6"><h2 className="text-xl">Daily responses</h2><p className="mb-3 text-xs text-ink-mute">Confirmed and declined per day</p><DailyBars data={s.trend} /></div>
        <div className="card p-6"><h2 className="text-xl">By guest category</h2><p className="mb-3 text-xs text-ink-mute">Invitation status per group</p>
          <StackedBars data={s.categories.map((c) => ({ name: CATEGORY_LABEL[c.category], confirmed: c.confirmed, declined: c.declined, pending: c.pending }))}
            series={[{ key: "confirmed", name: "Confirmed", color: COLORS.confirmed }, { key: "declined", name: "Declined", color: COLORS.declined }, { key: "pending", name: "Pending", color: COLORS.pending }]} />
        </div>
      </div>

      <div className="card overflow-hidden">
        <h2 className="border-b border-line px-6 py-4 text-xl">Recent activity</h2>
        {s.activity.length === 0 ? <EmptyState icon={<Activity className="h-5 w-5" />} title="No responses yet" body="New RSVPs will appear here the moment guests submit them." /> : (
          <ul className="divide-y divide-line">
            {s.activity.map((a) => (
              <li key={a.id} className="flex items-center gap-3 px-6 py-3.5">
                <span className={`h-2 w-2 shrink-0 rounded-full ${a.status === "CONFIRMED" ? "bg-emerald-600" : "bg-red-600"}`} />
                <p className="min-w-0 flex-1 text-sm"><strong className="font-medium">{a.name}</strong>{" "}
                  {a.status === "CONFIRMED" ? `confirmed for ${a.attendees} ${a.attendees === 1 ? "person" : "people"}` : "declined the invitation"}
                  {a.source === "organizer" && <span className="text-ink-mute"> (updated by you)</span>}</p>
                <time className="shrink-0 text-xs text-ink-mute" dateTime={a.createdAt}>{timeAgo(a.createdAt)}</time>
              </li>
            ))}
          </ul>
        )}
      </div>
      <ConfirmModal open={confirm} loading={busy} title="Clear sample data?" body="Sample guests and their RSVPs will be removed." confirmLabel="Clear sample data" onConfirm={clearDemo} onClose={() => setConfirm(false)} />
    </>
  );
}

const Legend3 = () => (
  <div className="mt-1 flex justify-center gap-4 text-xs text-ink-soft">
    {[["Confirmed", COLORS.confirmed], ["Declined", COLORS.declined], ["Pending", COLORS.pending]].map(([n, c]) => <span key={n} className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: c }} />{n}</span>)}
  </div>
);
