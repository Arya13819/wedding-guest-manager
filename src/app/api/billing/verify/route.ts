import { NextResponse } from "next/server";
import { z } from "zod";
import { parseBody, serverError } from "@/lib/api";
import { markOrderPaid } from "@/lib/billing";
import { billingContext } from "@/lib/billing-api";
import { prisma } from "@/lib/db";
import { verifyOrderSignature } from "@/lib/razorpay";

const schema = z.object({ orderId: z.string().min(1).max(64), paymentId: z.string().min(1).max(64), signature: z.string().min(1).max(256) });

/** Checkout success callback for an upgrade. The webhook does the same, so either one is enough. */
export async function POST(req: Request) {
  const ctx = await billingContext();
  if ("error" in ctx) return ctx.error;
  const parsed = await parseBody(req, schema);
  if ("error" in parsed) return parsed.error;
  const { orderId, paymentId, signature } = parsed.data;

  const payment = await prisma.payment.findUnique({ where: { razorpayOrderId: orderId } });
  if (!payment || payment.userId !== ctx.user.id) return NextResponse.json({ error: "Payment not found." }, { status: 404 });
  if (!verifyOrderSignature(orderId, paymentId, signature, ctx.cfg.keySecret)) {
    return NextResponse.json({ error: "We couldn’t verify this payment. If money was taken, it will be confirmed automatically within a few minutes." }, { status: 400 });
  }
  try {
    await markOrderPaid(orderId, paymentId);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return serverError(e);
  }
}
