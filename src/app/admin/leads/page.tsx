import { PageHeader, StatCard } from "@/components/ui";
import { prisma } from "@/lib/db";
import { LeadsBoard, type LeadRow } from "./leads-board";

export default async function LeadsPage() {
  const leads = await prisma.lead.findMany({ orderBy: { createdAt: "desc" }, take: 500 });
  const rows: LeadRow[] = leads.map((l) => ({ id: l.id, name: l.name, phone: l.phone, email: l.email, kind: l.kind, city: l.city, volume: l.volume, message: l.message, status: l.status, notes: l.notes, createdAt: l.createdAt.toISOString() }));
  const count = (s: string) => leads.filter((l) => l.status === s).length;
  return (
    <>
      <PageHeader eyebrow="Sales" title="Leads" subtitle="Enquiries from your landing page. Call them, book a demo, convert." />
      <div className="mb-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard tone="amber" label="New" value={count("NEW")} sub="not contacted yet" />
        <StatCard label="In progress" value={count("CONTACTED") + count("DEMO_DONE")} />
        <StatCard tone="green" label="Won" value={count("WON")} sub={leads.length ? `${Math.round((count("WON") / leads.length) * 100)}% conversion` : undefined} />
        <StatCard label="Total" value={leads.length} />
      </div>
      <LeadsBoard rows={rows} />
    </>
  );
}
