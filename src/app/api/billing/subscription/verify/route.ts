import { NextResponse } from "next/server";
import { z } from "zod";
import { parseBody, serverError } from "@/lib/api";
import { syncSubscription } from "@/lib/billing";
import { billingContext } from "@/lib/billing-api";
import { prisma } from "@/lib/db";
import { fetchSubscription, verifySubscriptionSignature } from "@/lib/razorpay";

const schema = z.object({ subscriptionId: z.string().min(1).max(64), paymentId: z.string().min(1).max(64), signature: z.string().min(1).max(256) });

/** Checkout success for a subscription. Its state is read back from Razorpay, never taken from the browser. */
export async function POST(req: Request) {
  const ctx = await billingContext();
  if ("error" in ctx) return ctx.error;
  const parsed = await parseBody(req, schema);
  if ("error" in parsed) return parsed.error;
  const { subscriptionId, paymentId, signature } = parsed.data;

  const sub = await prisma.subscription.findUnique({ where: { razorpaySubscriptionId: subscriptionId } });
  if (!sub || sub.userId !== ctx.user.id) return NextResponse.json({ error: "Subscription not found." }, { status: 404 });
  if (!verifySubscriptionSignature(paymentId, subscriptionId, signature, ctx.cfg.keySecret)) {
    return NextResponse.json({ error: "We couldn’t verify this payment. If money was taken, it will be confirmed automatically within a few minutes." }, { status: 400 });
  }
  try {
    const synced = await syncSubscription(await fetchSubscription(ctx.cfg, subscriptionId));
    return NextResponse.json({ ok: true, active: synced?.status === "ACTIVE" });
  } catch (e) {
    return serverError(e);
  }
}
