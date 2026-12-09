import { NextResponse } from "next/server";
import { serverError } from "@/lib/api";
import { LIVE_SUB_STATUSES } from "@/lib/billing";
import { billingContext } from "@/lib/billing-api";
import { prisma } from "@/lib/db";
import { createSubscription } from "@/lib/razorpay";

/** Starts a monthly Agency subscription; the customer approves the mandate in Razorpay Checkout. */
export async function POST() {
  const ctx = await billingContext();
  if ("error" in ctx) return ctx.error;
  const { user, cfg } = ctx;
  if (!cfg.agencyPlanId) {
    return NextResponse.json({ error: "The Agency plan isn’t available online yet. Please contact us." }, { status: 503 });
  }
  const live = await prisma.subscription.findFirst({ where: { userId: user.id, status: { in: LIVE_SUB_STATUSES } } });
  if (live) return NextResponse.json({ error: "You already have an Agency subscription." }, { status: 409 });

  try {
    const rzp = await createSubscription(cfg, { userId: user.id });
    await prisma.subscription.create({ data: { userId: user.id, razorpaySubscriptionId: rzp.id } });
    return NextResponse.json({
      keyId: cfg.keyId,
      subscriptionId: rzp.id,
      description: "Agency plan · monthly",
      prefill: { name: user.name, email: user.email, contact: user.phone },
    }, { status: 201 });
  } catch (e) {
    return serverError(e);
  }
}
