import { NextResponse } from "next/server";
import { z } from "zod";
import { parseBody, serverError } from "@/lib/api";
import { billingContext } from "@/lib/billing-api";
import { prisma } from "@/lib/db";
import { isExpired, PLAN_LABEL, upgradeQuote } from "@/lib/plans";
import { createOrder } from "@/lib/razorpay";

const schema = z.object({ plan: z.enum(["STARTER", "PREMIUM"]) });

/** Starts a one-time upgrade of the current wedding. The amount is always worked out here. */
export async function POST(req: Request) {
  const ctx = await billingContext();
  if ("error" in ctx) return ctx.error;
  const parsed = await parseBody(req, schema);
  if ("error" in parsed) return parsed.error;
  const { user, wedding, cfg } = ctx;

  if (isExpired(wedding)) return NextResponse.json({ error: "This wedding has ended, so it can’t be upgraded." }, { status: 403 });
  const quote = upgradeQuote(wedding.plan, parsed.data.plan);
  if (!quote.ok) return NextResponse.json({ error: quote.error }, { status: 422 });

  try {
    const payment = await prisma.payment.create({
      data: { userId: user.id, weddingId: wedding.id, kind: "PLAN_UPGRADE", plan: parsed.data.plan, fromPlan: wedding.plan, amount: quote.amount },
    });
    const order = await createOrder(cfg, { amount: quote.amount, receipt: payment.id, notes: { paymentId: payment.id, weddingId: wedding.id, plan: parsed.data.plan } });
    await prisma.payment.update({ where: { id: payment.id }, data: { razorpayOrderId: order.id } });
    return NextResponse.json({
      keyId: cfg.keyId,
      orderId: order.id,
      amount: quote.amount,
      currency: "INR",
      description: `${PLAN_LABEL[parsed.data.plan]} plan · ${wedding.partnerOne} & ${wedding.partnerTwo}`,
      prefill: { name: user.name, email: user.email, contact: user.phone },
    }, { status: 201 });
  } catch (e) {
    return serverError(e);
  }
}
