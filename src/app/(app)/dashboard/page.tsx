import { PageHeader, StatCard } from "@/components/ui";
import { ClearDemo } from "@/components/clear-demo";
import { GuestManager } from "@/components/guests/guest-manager";
import { requireWedding } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { daysUntil, fmtDate } from "@/lib/format";
import { getStats } from "@/lib/stats";
import { toGuestDTO } from "@/lib/types";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const { wedding } = await requireWedding();
  const [guests, s] = await Promise.all([
    prisma.guest.findMany({ where: { weddingId: wedding.id }, orderBy: { name: "asc" } }),
    getStats(wedding.id),
  ]);
  const t = s.totals;
  const days = daysUntil(wedding.weddingDate);

  return (
    <>
      <PageHeader
        eyebrow={`${wedding.partnerOne} & ${wedding.partnerTwo} · ${fmtDate(wedding.weddingDate)}`}
        title="Wedding Guest Manager"
        subtitle={days > 0 ? `${days} day${days === 1 ? "" : "s"} to go · ${t.responseRate}% of invitations have responded.` : "Congratulations — the big day is here."}
      />
      {t.hasDemo && <ClearDemo />}
      <div className="mb-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard label="Total invited" value={t.invitedSeats} sub={`${t.invitations} invitations · ${t.invitationsSent} sent`} />
        <StatCard tone="green" label="Confirmed attendees" value={t.confirmedAttendees} sub={`from ${t.confirmedInvitations} invitations`} />
        <StatCard tone="amber" label="Pending responses" value={t.pendingInvitations} sub={`${t.pendingSeats} seats awaiting`} />
        <StatCard tone="red" label="Declined" value={t.declinedInvitations} sub={`${t.declinedSeats} seats released`} />
      </div>
      <div className="mb-4 flex items-end justify-between"><h2 className="text-2xl">Guest list</h2></div>
      <GuestManager guests={guests.map(toGuestDTO)} />
    </>
  );
}
