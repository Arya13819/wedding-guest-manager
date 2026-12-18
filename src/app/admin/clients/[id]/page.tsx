import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { ClientDetail } from "./client-detail";

export default async function ClientPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await prisma.user.findFirst({
    where: { id, role: "ORGANIZER" },
    include: {
      weddings: { orderBy: { createdAt: "asc" }, include: { _count: { select: { guests: { where: { isDemo: false } } } } } },
      auditLogs: { orderBy: { createdAt: "desc" }, take: 15 },
      payments: { where: { status: { not: "CREATED" } }, orderBy: { createdAt: "desc" }, take: 20 },
      subscriptions: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });
  if (!user) notFound();

  const responded = await prisma.guest.groupBy({ by: ["weddingId"], where: { weddingId: { in: user.weddings.map((w) => w.id) }, isDemo: false, rsvpStatus: { not: "PENDING" } }, _count: true });
  const respondedBy = new Map(responded.map((r) => [r.weddingId, r._count]));

  return (
    <>
      <Link href="/admin" className="mb-6 inline-flex items-center gap-1.5 text-sm text-ink-mute hover:text-ink"><ArrowLeft className="h-4 w-4" />All clients</Link>
      <ClientDetail
        client={{ id: user.id, name: user.name, email: user.email, accountType: user.accountType, company: user.company, phone: user.phone, notes: user.notes, active: user.active, weddingLimit: user.weddingLimit, lastLoginAt: user.lastLoginAt?.toISOString() ?? null, createdAt: user.createdAt.toISOString() }}
        weddings={user.weddings.map((w) => ({
          id: w.id, label: `${w.partnerOne} & ${w.partnerTwo}`, date: w.weddingDate.toISOString(), venue: w.venue, plan: w.plan, guestLimit: w.guestLimit,
          expiresAt: w.expiresAt?.toISOString() ?? null, guests: w._count.guests, responded: respondedBy.get(w.id) ?? 0,
        }))}
        billing={{
          source: user.source,
          emailVerified: !!user.emailVerifiedAt,
          agencyUntil: user.agencyUntil?.toISOString() ?? null,
          sub: user.subscriptions[0] ? { id: user.subscriptions[0].razorpaySubscriptionId, status: user.subscriptions[0].status, currentEnd: user.subscriptions[0].currentEnd?.toISOString() ?? null, cancelAtCycleEnd: user.subscriptions[0].cancelAtCycleEnd } : null,
          payments: user.payments.map((p) => ({ id: p.id, at: (p.paidAt ?? p.createdAt).toISOString(), kind: p.kind, plan: p.plan, amount: p.amount, status: p.status, ref: p.razorpayPaymentId ?? p.razorpayOrderId ?? "" })),
        }}
        logs={user.auditLogs.map((l) => ({ id: l.id, actor: l.actorName, action: l.action, detail: l.detail, at: l.createdAt.toISOString() }))}
      />
    </>
  );
}
