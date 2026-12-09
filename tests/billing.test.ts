import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import { planForNewWedding } from "../src/lib/billing";
import { AGENCY_GRACE_DAYS, agencyPaid, formatInr, lockReason, PLAN_PRICE, upgradeQuote } from "../src/lib/plans";
import { verifyOrderSignature, verifySubscriptionSignature, verifyWebhookSignature } from "../src/lib/razorpay";
import { clientPatch, guestPatch, signupInput } from "../src/lib/validators";

const DAY = 86_400_000;
const hmac = (secret: string, data: string) => createHmac("sha256", secret).update(data).digest("hex");

test("upgrade prices: full price from Trial, only the difference from Starter", () => {
  assert.deepEqual(upgradeQuote("TRIAL", "STARTER"), { ok: true, amount: PLAN_PRICE.STARTER });
  assert.deepEqual(upgradeQuote("TRIAL", "PREMIUM"), { ok: true, amount: PLAN_PRICE.PREMIUM });
  assert.deepEqual(upgradeQuote("STARTER", "PREMIUM"), { ok: true, amount: PLAN_PRICE.PREMIUM - PLAN_PRICE.STARTER });
  assert.equal(PLAN_PRICE.PREMIUM - PLAN_PRICE.STARTER, 3_000_00);
});

test("upgrades that make no sense are refused", () => {
  for (const [from, to] of [["STARTER", "STARTER"], ["PREMIUM", "STARTER"], ["PREMIUM", "PREMIUM"], ["AGENCY", "PREMIUM"], ["TRIAL", "AGENCY"], ["TRIAL", "TRIAL"]] as const) {
    assert.equal(upgradeQuote(from, to).ok, false, `${from} → ${to}`);
  }
});

test("rupee formatting", () => {
  assert.equal(formatInr(1_999_00), "₹1,999");
  assert.equal(formatInr(14_999_00), "₹14,999");
  assert.equal(formatInr(3_000_50), "₹3,000.5");
});

test("agency access: null means manually billed, otherwise paid-until plus grace", () => {
  const now = Date.now();
  assert.equal(agencyPaid(null, now), null);
  assert.equal(agencyPaid(new Date(now + DAY), now), true);
  assert.equal(agencyPaid(new Date(now - (AGENCY_GRACE_DAYS - 1) * DAY), now), true, "inside grace");
  assert.equal(agencyPaid(new Date(now - (AGENCY_GRACE_DAYS + 1) * DAY), now), false, "after grace");
});

test("lock rules", () => {
  const now = Date.now();
  const lapsed = { agencyUntil: new Date(now - 10 * DAY) };
  const manual = { agencyUntil: null };
  assert.equal(lockReason({ plan: "AGENCY", expiresAt: null }, lapsed, now), "agency-lapsed");
  assert.equal(lockReason({ plan: "AGENCY", expiresAt: null }, manual, now), null, "admin-set Agency never locks");
  assert.equal(lockReason({ plan: "PREMIUM", expiresAt: null }, lapsed, now), null, "paid-per-wedding plans never lock on a lapsed subscription");
  assert.equal(lockReason({ plan: "PREMIUM", expiresAt: new Date(now - DAY) }, manual, now), "ended");
  assert.equal(lockReason({ plan: "AGENCY", expiresAt: new Date(now - DAY) }, lapsed, now), "ended", "ended wins");
});

test("new weddings are Agency only while the subscription is paid", () => {
  const now = Date.now();
  assert.equal(planForNewWedding(null, now), "TRIAL");
  assert.equal(planForNewWedding(new Date(now + DAY), now), "AGENCY");
  assert.equal(planForNewWedding(new Date(now - DAY), now), "TRIAL");
});

test("checkout signatures (order and subscription)", () => {
  const secret = "test_key_secret";
  const sig = hmac(secret, "order_ABC|pay_XYZ");
  assert.equal(verifyOrderSignature("order_ABC", "pay_XYZ", sig, secret), true);
  assert.equal(verifyOrderSignature("order_ABC", "pay_OTHER", sig, secret), false);
  assert.equal(verifyOrderSignature("order_ABC", "pay_XYZ", sig, "wrong_secret"), false);
  assert.equal(verifyOrderSignature("order_ABC", "pay_XYZ", "short", secret), false);

  const subSig = hmac(secret, "pay_XYZ|sub_123");
  assert.equal(verifySubscriptionSignature("pay_XYZ", "sub_123", subSig, secret), true);
  assert.equal(verifySubscriptionSignature("pay_XYZ", "sub_999", subSig, secret), false);
});

test("webhook signature covers the exact raw body", () => {
  const secret = "whsec";
  const body = JSON.stringify({ event: "order.paid", payload: {} });
  assert.equal(verifyWebhookSignature(body, hmac(secret, body), secret), true);
  assert.equal(verifyWebhookSignature(body + " ", hmac(secret, body), secret), false);
  assert.equal(verifyWebhookSignature(body, hmac(secret, body), ""), false, "no secret configured = reject");
});

test("partial updates leave missing fields alone", () => {
  assert.deepEqual(guestPatch.parse({ invitationStatus: "SENT" }), { invitationStatus: "SENT" });
  assert.deepEqual(clientPatch.parse({ active: false }), { active: false });
  assert.deepEqual(clientPatch.parse({ agencyUntil: null }), { agencyUntil: null });
});

test("sign-up needs a phone and a proper password", () => {
  const base = {
    name: "Riya Shah", email: "Riya@Example.com", password: "longenough", phone: "98765 43210",
    wedding: { partnerOne: "Riya", partnerTwo: "Kabir", weddingDate: "2027-02-14T19:00:00+05:30", venue: "Taj, Udaipur" },
  };
  const ok = signupInput.parse(base);
  assert.equal(ok.email, "riya@example.com");
  assert.equal(ok.phone, "+919876543210");
  assert.equal(ok.accountType, "COUPLE");
  assert.equal(signupInput.safeParse({ ...base, phone: "" }).success, false);
  assert.equal(signupInput.safeParse({ ...base, password: "short" }).success, false);
  assert.equal(signupInput.safeParse({ ...base, plan: "TRIAL" }).success, false);
});
