import { NextResponse } from "next/server";
import { markOrderFailed, markOrderPaid, recordSubscriptionCharge, syncSubscription } from "@/lib/billing";
import { razorpayConfig, verifyWebhookSignature, type RzpSubscription } from "@/lib/razorpay";

type Entity<T> = { entity: T };
type Event = {
  event: string;
  payload: {
    order?: Entity<{ id: string }>;
    payment?: Entity<{ id: string; order_id?: string | null; amount?: number }>;
    subscription?: Entity<RzpSubscription>;
  };
};

/**
 * Razorpay webhook (public; authenticated by its signature).
 * Subscribe in the Razorpay dashboard to: order.paid, payment.failed and all subscription.* events.
 * Everything here is idempotent, because Razorpay may deliver an event more than once.
 */
export async function POST(req: Request) {
  const cfg = razorpayConfig();
  if (!cfg?.webhookSecret) return NextResponse.json({ error: "Webhook not configured." }, { status: 503 });

  const raw = await req.text();
  if (!verifyWebhookSignature(raw, req.headers.get("x-razorpay-signature") ?? "", cfg.webhookSecret)) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  let evt: Event;
  try {
    evt = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid body." }, { status: 400 });
  }

  try {
    const { order, payment, subscription } = evt.payload ?? {};
    switch (evt.event) {
      case "order.paid":
        if (order && payment) await markOrderPaid(order.entity.id, payment.entity.id);
        break;
      case "payment.captured":
        if (payment?.entity.order_id) await markOrderPaid(payment.entity.order_id, payment.entity.id);
        break;
      case "payment.failed":
        if (payment?.entity.order_id) await markOrderFailed(payment.entity.order_id);
        break;
      default:
        if (evt.event.startsWith("subscription.") && subscription) {
          if (evt.event === "subscription.charged" && payment) {
            await recordSubscriptionCharge(subscription.entity.id, payment.entity.id, payment.entity.amount ?? 0);
          }
          await syncSubscription(subscription.entity);
        }
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("Razorpay webhook failed", evt.event, e);
    // 500 makes Razorpay retry later.
    return NextResponse.json({ error: "Processing failed." }, { status: 500 });
  }
}
