import { PageHeader, StatCard } from "@/components/ui";
import { prisma } from "@/lib/db";
import { isExpired, PLAN_LABEL } from "@/lib/plans";
import { AdminClients, type ClientRow } from "./admin-clients";

export default async function AdminPage() {
  const [users, guestCounts, responded, logs] = await Promise.all([
    prisma.user.findMany({ where: { role: "ORGANIZER" }, orderBy: { createdAt: "desc" }, include: { weddings: { select: { id: true, plan: true, guestLimit: true, expiresAt: true, _count: { select: { guests: { where: { isDemo: false } } } } } } } }),
    prisma.guest.count({ where: { isDemo: false } }),
    prisma.guest.count({ where: { isDemo: false, rsvpStatus: { not: "PENDING" } } }),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 8, include: { target: { select: { name: true } } } }),
  ]);

  const rows: ClientRow[] = users.map((u) => ({
    id: u.id, name: u.name, email: u.email, accountType: u.accountType, company: u.company, active: u.active,
    lastLoginAt: u.lastLoginAt?.toISOString() ?? null, createdAt: u.createdAt.toISOString(),
    weddings: u.weddings.length, weddingLimit: u.weddingLimit,
    guests: u.weddings.reduce((a, w) => a + w._count.guests, 0),
    guestLimit: u.weddings.reduce((a, w) => a + w.guestLimit, 0),
    plans: [...new Set(u.weddings.map((w) => PLAN_LABEL[w.plan]))],
    expired: u.weddings.length > 0 && u.weddings.every((w) => isExpired(w)),
  }));

  const weddings = users.reduce((a, u) => a + u.weddings.length, 0);
  const active = users.filter((u) => u.active).length;

  return (
    <>
      <PageHeader eyebrow="Business" title="Clients" subtitle="Create accounts, set plans and limits, and support your clients." />
      <div className="mb-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard label="Clients" value={users.length} sub={`${active} active · ${users.length - active} suspended`} />
        <StatCard label="Weddings" value={weddings} sub={`${users.filter((u) => u.accountType === "PLANNER").length} planner accounts`} />
        <StatCard tone="green" label="Guests managed" value={guestCounts} sub="excluding sample data" />
        <StatCard tone="amber" label="RSVPs received" value={responded} sub={guestCounts ? `${Math.round((responded / guestCounts) * 100)}% response rate` : undefined} />
      </div>
      <AdminClients rows={rows} />
      {logs.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 text-2xl">Recent admin activity</h2>
          <ul className="card divide-y divide-line">
            {logs.map((l) => (
              <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-sm">
                <span><strong className="font-medium">{l.actorName}</strong> <span className="text-ink-mute">· {l.action}</span>{l.target && <> · {l.target.name}</>}{l.detail && <span className="text-ink-mute"> — {l.detail}</span>}</span>
                <time className="text-xs text-ink-mute" dateTime={l.createdAt.toISOString()}>{l.createdAt.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })}</time>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
