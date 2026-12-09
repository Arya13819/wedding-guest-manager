import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Minimal Razorpay client over the REST API (no SDK).
 * Keys come from the environment; when they are missing, online payment is switched off
 * and the Billing page says so.
 */
export type RazorpayConfig = { keyId: string; keySecret: string; webhookSecret: string; agencyPlanId: string };

export function razorpayConfig(): RazorpayConfig | null {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() ?? "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() ?? "";
  if (!keyId || !keySecret) return null;
  return {
    keyId,
    keySecret,
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET?.trim() ?? "",
    agencyPlanId: process.env.RAZORPAY_AGENCY_PLAN_ID?.trim() ?? "",
  };
}

// ── Signatures ──────────────────────────────────────────────────────────────
function hmacHex(secret: string, data: string) {
  return createHmac("sha256", secret).update(data).digest("hex");
}

function safeEqualHex(expected: string, given: string) {
  if (typeof given !== "string" || given.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(expected), Buffer.from(given));
}

/** Checkout success for an order: HMAC(order_id|payment_id) with the key secret. */
export const verifyOrderSignature = (orderId: string, paymentId: string, signature: string, keySecret: string) =>
  safeEqualHex(hmacHex(keySecret, `${orderId}|${paymentId}`), signature);

/** Checkout success for a subscription: HMAC(payment_id|subscription_id) with the key secret. */
export const verifySubscriptionSignature = (paymentId: string, subscriptionId: string, signature: string, keySecret: string) =>
  safeEqualHex(hmacHex(keySecret, `${paymentId}|${subscriptionId}`), signature);

/** Webhooks: HMAC of the raw request body with the webhook secret (X-Razorpay-Signature). */
export const verifyWebhookSignature = (rawBody: string, signature: string, webhookSecret: string) =>
  !!webhookSecret && safeEqualHex(hmacHex(webhookSecret, rawBody), signature);

// ── REST API ────────────────────────────────────────────────────────────────
export type RzpOrder = { id: string; amount: number; currency: string; status: string };
export type RzpSubscription = {
  id: string;
  status: string;
  plan_id: string;
  current_start: number | null;
  current_end: number | null;
  notes?: Record<string, string>;
};

export class RazorpayError extends Error {}

async function call<T>(cfg: RazorpayConfig, method: "GET" | "POST", path: string, body?: unknown): Promise<T> {
  const res = await fetch(`https://api.razorpay.com/v1${path}`, {
    method,
    headers: {
      Authorization: `Basic ${Buffer.from(`${cfg.keyId}:${cfg.keySecret}`).toString("base64")}`,
      ...(body !== undefined && { "Content-Type": "application/json" }),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const desc = (json as { error?: { description?: string } }).error?.description ?? `HTTP ${res.status}`;
    throw new RazorpayError(`Razorpay ${method} ${path} failed: ${desc}`);
  }
  return json as T;
}

export const createOrder = (cfg: RazorpayConfig, o: { amount: number; receipt: string; notes: Record<string, string> }) =>
  call<RzpOrder>(cfg, "POST", "/orders", { amount: o.amount, currency: "INR", receipt: o.receipt, notes: o.notes });

/** Monthly subscription to the Agency plan. 60 cycles = 5 years; the customer can cancel any time. */
export const createSubscription = (cfg: RazorpayConfig, notes: Record<string, string>) =>
  call<RzpSubscription>(cfg, "POST", "/subscriptions", { plan_id: cfg.agencyPlanId, total_count: 60, quantity: 1, customer_notify: 1, notes });

export const fetchSubscription = (cfg: RazorpayConfig, id: string) =>
  call<RzpSubscription>(cfg, "GET", `/subscriptions/${encodeURIComponent(id)}`);

export const cancelSubscription = (cfg: RazorpayConfig, id: string, atCycleEnd: boolean) =>
  call<RzpSubscription>(cfg, "POST", `/subscriptions/${encodeURIComponent(id)}/cancel`, { cancel_at_cycle_end: atCycleEnd ? 1 : 0 });
