import { NextResponse } from "next/server";
import { serverError } from "@/lib/api";
import { audit } from "@/lib/audit";
import { LIVE_SUB_STATUSES, syncSubscription } from "@/lib/billing";
import { billingContext } from "@/lib/billing-api";
import { prisma } from "@/lib/db";
import { cancelSubscription } from "@/lib/razorpay";

/** Cancels the Agency subscription. An active one stops at the end of the month already paid. */
export async function POST() {
  const ctx = await billingContext();
  if ("error" in ctx) return ctx.error;
  const sub = await prisma.subscription.findFirst({ where: { userId: ctx.user.id, status: { in: LIVE_SUB_STATUSES } }, orderBy: { createdAt: "desc" } });
  if (!sub) return NextResponse.json({ error: "You don’t have an active subscription." }, { status: 404 });
  if (sub.cancelAtCycleEnd) return NextResponse.json({ error: "This subscription is already set to cancel." }, { status: 409 });

  try {
    const atCycleEnd = sub.status === "ACTIVE";
    const rzp = await cancelSubscription(ctx.cfg, sub.razorpaySubscriptionId, atCycleEnd);
    await prisma.subscription.update({ where: { id: sub.id }, data: { cancelAtCycleEnd: atCycleEnd } });
    await syncSubscription(rzp);
    await audit(ctx.user, "subscription.cancel", ctx.user.id, atCycleEnd ? "at end of paid month" : "immediately");
    return NextResponse.json({ ok: true, atCycleEnd });
  } catch (e) {
    return serverError(e);
  }
}
