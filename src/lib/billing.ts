import type { Plan, SubscriptionStatus } from "@prisma/client";
import { audit } from "./audit";
import { prisma } from "./db";
import { receiptMail, subscriptionTroubleMail } from "./emails";
import { tryIssueInvoice } from "./invoices";
import { sendMail } from "./mail";
import { AGENCY_WEDDING_LIMIT, formatInr, PLAN_GUEST_LIMIT, PLAN_LABEL, PLAN_PRICE } from "./plans";
import type { RzpSubscription } from "./razorpay";

/** Audit-log actor for changes made by payments (no human involved). */
const RAZORPAY = { id: "razorpay", name: "Razorpay" };

const SUB_STATUSES: SubscriptionStatus[] = ["CREATED", "AUTHENTICATED", "ACTIVE", "PENDING", "HALTED", "PAUSED", "CANCELLED", "COMPLETED", "EXPIRED"];
export const toSubStatus = (s: string): SubscriptionStatus => {
  const up = s.toUpperCase() as SubscriptionStatus;
  return SUB_STATUSES.includes(up) ? up : "CREATED";
};

/** A subscription in one of these states blocks starting another one. */
export const LIVE_SUB_STATUSES: SubscriptionStatus[] = ["AUTHENTICATED", "ACTIVE", "PENDING"];

const fromUnix = (s: number | null | undefined) => (s ? new Date(s * 1000) : null);

/** Best-effort email to the account owner (never blocks or fails a payment). */
async function mailOwner(userId: string, build: (to: string, name: string) => Parameters<typeof sendMail>[0]) {
  const u = await prisma.user.findUnique({ where: { id: userId }, select: { email: true, name: true } });
  if (u) await sendMail(build(u.email, u.name));
}

/**
 * Marks an upgrade order paid and applies the plan to its wedding, exactly once.
 * Safe to call from both the checkout callback and the webhook.
 * Returns true only for the call that applied it.
 */
export async function markOrderPaid(orderId: string, paymentId: string): Promise<boolean> {
  const applied = await prisma.$transaction(async (tx) => {
    const claimed = await tx.payment.updateMany({
      where: { razorpayOrderId: orderId, status: { not: "PAID" } },
      data: { status: "PAID", razorpayPaymentId: paymentId, paidAt: new Date() },
    });
    if (claimed.count !== 1) return null;
    const payment = await tx.payment.findUniqueOrThrow({ where: { razorpayOrderId: orderId } });
    if (!payment.weddingId) return { payment, wedding: null };
    const wedding = await tx.wedding.findUnique({ where: { id: payment.weddingId } });
    if (!wedding) return { payment, wedding: null };
    // Keep a higher custom limit the admin may have set.
    const guestLimit = Math.max(wedding.guestLimit, PLAN_GUEST_LIMIT[payment.plan]);
    await tx.wedding.update({ where: { id: wedding.id }, data: { plan: payment.plan, guestLimit } });
    return { payment, wedding };
  });
  if (!applied) return false;
  const { payment, wedding } = applied;
  await audit(RAZORPAY, "payment.upgrade", payment.userId,
    `${wedding ? `${wedding.partnerOne} & ${wedding.partnerTwo}: ` : ""}${payment.fromPlan ? PLAN_LABEL[payment.fromPlan] : "?"} → ${PLAN_LABEL[payment.plan]}, ${formatInr(payment.amount)} (${paymentId})`);
  const invoice = await tryIssueInvoice(payment.id);
  await mailOwner(payment.userId, (to, name) => receiptMail(to, name, {
    what: `${PLAN_LABEL[payment.plan]} plan${wedding ? ` for ${wedding.partnerOne} & ${wedding.partnerTwo}` : ""}`,
    amount: payment.amount, paymentId, at: payment.paidAt ?? new Date(), invoice,
  }));
  return true;
}

export async function markOrderFailed(orderId: string) {
  await prisma.payment.updateMany({ where: { razorpayOrderId: orderId, status: "CREATED" }, data: { status: "FAILED" } });
}

/**
 * Copies Razorpay's view of a subscription into our database.
 * While it is ACTIVE, the owner's Agency access runs until the end of the paid period,
 * their wedding limit is raised and their Trial weddings move to the Agency plan.
 * Weddings already bought per wedding keep their plan and never lock.
 */
export async function syncSubscription(rzp: RzpSubscription): Promise<{ userId: string; status: SubscriptionStatus } | null> {
  const sub = await prisma.subscription.findUnique({ where: { razorpaySubscriptionId: rzp.id } });
  if (!sub) return null; // not created by this app
  const status = toSubStatus(rzp.status);
  const currentStart = fromUnix(rzp.current_start);
  const currentEnd = fromUnix(rzp.current_end);
  const wasActive = sub.status === "ACTIVE";

  await prisma.subscription.update({ where: { id: sub.id }, data: { status, currentStart, currentEnd } });

  if (status === "ACTIVE" && currentEnd) {
    const user = await prisma.user.findUniqueOrThrow({ where: { id: sub.userId }, select: { agencyUntil: true, weddingLimit: true } });
    // Only ever move the paid-until date forward.
    const agencyUntil = user.agencyUntil && user.agencyUntil > currentEnd ? user.agencyUntil : currentEnd;
    await prisma.$transaction([
      prisma.user.update({ where: { id: sub.userId }, data: { agencyUntil, accountType: "PLANNER", weddingLimit: Math.max(user.weddingLimit, AGENCY_WEDDING_LIMIT) } }),
      prisma.wedding.updateMany({ where: { ownerId: sub.userId, plan: "TRIAL" }, data: { plan: "AGENCY", guestLimit: PLAN_GUEST_LIMIT.AGENCY } }),
    ]);
    if (!wasActive) await audit(RAZORPAY, "subscription.active", sub.userId, `Agency, paid until ${currentEnd.toISOString().slice(0, 10)}`);
  } else if (status !== sub.status) {
    await audit(RAZORPAY, `subscription.${status.toLowerCase()}`, sub.userId, rzp.id);
    if (status === "PENDING" || status === "HALTED") await mailOwner(sub.userId, (to, name) => subscriptionTroubleMail(to, name, status === "HALTED"));
  }
  return { userId: sub.userId, status };
}

/** Records one monthly charge of a subscription (idempotent on the Razorpay payment id). */
export async function recordSubscriptionCharge(rzp: RzpSubscription, paymentId: string, amount: number) {
  const sub = await prisma.subscription.findUnique({ where: { razorpaySubscriptionId: rzp.id } });
  if (!sub) return;
  const existing = await prisma.payment.findUnique({ where: { razorpayPaymentId: paymentId } });
  if (existing) return;
  const payment = await prisma.payment.create({
    data: { userId: sub.userId, subscriptionId: sub.id, kind: "SUBSCRIPTION", plan: "AGENCY", amount: amount || PLAN_PRICE.AGENCY, status: "PAID", razorpayPaymentId: paymentId, paidAt: new Date(),
      periodStart: fromUnix(rzp.current_start), periodEnd: fromUnix(rzp.current_end) },
  });
  await audit(RAZORPAY, "payment.subscription", sub.userId, `Agency monthly, ${formatInr(amount || PLAN_PRICE.AGENCY)} (${paymentId})`);
  const invoice = await tryIssueInvoice(payment.id);
  await mailOwner(sub.userId, (to, name) => receiptMail(to, name, { what: "Agency plan, monthly", amount: payment.amount, paymentId, at: payment.paidAt ?? new Date(), invoice }));
}

/** Plan for a wedding the user adds themselves: Agency while their subscription is paid, else Trial. */
export function planForNewWedding(agencyUntil: Date | null, now = Date.now()): Plan {
  return agencyUntil && agencyUntil.getTime() > now ? "AGENCY" : "TRIAL";
}
