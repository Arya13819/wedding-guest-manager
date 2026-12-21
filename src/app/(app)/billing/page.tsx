import { PageHeader } from "@/components/ui";
import { requireWedding } from "@/lib/auth";
import { LIVE_SUB_STATUSES } from "@/lib/billing";
import { prisma } from "@/lib/db";
import { agencyPaid, upgradeQuote } from "@/lib/plans";
import { razorpayConfig } from "@/lib/razorpay";
import { issuePendingInvoices } from "@/lib/invoices";
import { BillingClient } from "./billing-client";
import { InvoiceDetails } from "./invoice-details";

export const metadata = { title: "Billing" };

export default async function BillingPage({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const sp = await searchParams;
  const { user, wedding, lock } = await requireWedding();
  await issuePendingInvoices(user.id).catch((e) => console.error("[invoice]", e));
  const [used, payments, billing, sub] = await Promise.all([
    prisma.guest.count({ where: { weddingId: wedding.id, isDemo: false } }),
    prisma.payment.findMany({
      where: { userId: user.id, status: { not: "CREATED" } },
      orderBy: { createdAt: "desc" },
      take: 30,
      include: { wedding: { select: { partnerOne: true, partnerTwo: true } }, invoice: { select: { id: true, number: true } } },
    }),
    prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: { billingName: true, billingAddress: true, billingState: true, billingGstin: true, company: true } }),
    prisma.subscription.findFirst({ where: { userId: user.id, status: { in: LIVE_SUB_STATUSES } }, orderBy: { createdAt: "desc" } }),
  ]);
  const cfg = razorpayConfig();
  const quote = (to: "STARTER" | "PREMIUM") => {
    const q = upgradeQuote(wedding.plan, to);
    return q.ok ? q.amount : null;
  };

  return (
    <>
      <PageHeader eyebrow="Your account" title="Billing" subtitle="Upgrade this wedding, manage your Agency subscription and see your payments." />
      <BillingClient
        online={!!cfg}
        agencyOnline={!!cfg?.agencyPlanId}
        viewingAs={!!user.impersonator}
        unverified={user.needsVerification}
        highlight={sp.plan === "STARTER" || sp.plan === "PREMIUM" || sp.plan === "AGENCY" ? sp.plan : null}
        wedding={{ label: `${wedding.partnerOne} & ${wedding.partnerTwo}`, plan: wedding.plan, used, limit: wedding.guestLimit, ended: lock === "ended" }}
        quotes={{ STARTER: quote("STARTER"), PREMIUM: quote("PREMIUM") }}
        agency={{
          paidUntil: user.agencyUntil?.toISOString() ?? null,
          paidNow: agencyPaid(user.agencyUntil) === true,
          sub: sub && { status: sub.status, currentEnd: sub.currentEnd?.toISOString() ?? null, cancelAtCycleEnd: sub.cancelAtCycleEnd },
        }}
        payments={payments.map((p) => ({
          id: p.id,
          at: (p.paidAt ?? p.createdAt).toISOString(),
          what: p.kind === "SUBSCRIPTION" ? "Agency · monthly" : `${p.plan === "PREMIUM" ? "Premium" : "Starter"} plan${p.wedding ? ` · ${p.wedding.partnerOne} & ${p.wedding.partnerTwo}` : ""}`,
          amount: p.amount,
          status: p.status,
          ref: p.razorpayPaymentId ?? "",
          invoice: p.invoice,
        }))}
      />
      <InvoiceDetails
        fallbackName={billing.company || user.name}
        initial={{ billingName: billing.billingName, billingAddress: billing.billingAddress, billingState: billing.billingState, billingGstin: billing.billingGstin }}
      />
    </>
  );
}
