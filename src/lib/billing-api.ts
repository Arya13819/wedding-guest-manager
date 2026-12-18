import { NextResponse } from "next/server";
import { apiWedding } from "./auth";
import { razorpayConfig } from "./razorpay";

/** Common checks for billing routes: signed in, not "view as client", payments configured. */
export async function billingContext() {
  const ctx = await apiWedding();
  if (ctx.error) return { error: ctx.error } as const;
  if (ctx.user.impersonator) {
    return { error: NextResponse.json({ error: "Payments are disabled while viewing as a client." }, { status: 403 }) } as const;
  }
  if (ctx.user.needsVerification) {
    return { error: NextResponse.json({ error: "Please confirm your email first. Use the link we sent you, or “Resend email” at the top of the page." }, { status: 403 }) } as const;
  }
  const cfg = razorpayConfig();
  if (!cfg) {
    return { error: NextResponse.json({ error: "Online payment isn’t switched on yet. Please contact us to upgrade." }, { status: 503 }) } as const;
  }
  return { user: ctx.user, wedding: ctx.wedding, cfg } as const;
}
