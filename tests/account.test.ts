import assert from "node:assert/strict";
import { test } from "node:test";
import { receiptMail, resetPasswordMail, verifyEmailMail } from "../src/lib/emails";
import { sessionStillValid } from "../src/lib/session";
import { checkToken, hashToken, TOKEN_TTL_MS } from "../src/lib/tokens";

test("token checks: kind, used, expiry", () => {
  const now = Date.now();
  const row = { kind: "RESET_PASSWORD" as const, expiresAt: new Date(now + 1000), usedAt: null };
  assert.equal(checkToken(row, "RESET_PASSWORD", now), "ok");
  assert.equal(checkToken(row, "VERIFY_EMAIL", now), "invalid", "a verify link can't reset a password");
  assert.equal(checkToken(null, "RESET_PASSWORD", now), "invalid");
  assert.equal(checkToken({ ...row, usedAt: new Date(now) }, "RESET_PASSWORD", now), "used");
  assert.equal(checkToken({ ...row, expiresAt: new Date(now) }, "RESET_PASSWORD", now), "expired");
  assert.equal(TOKEN_TTL_MS.RESET_PASSWORD, 60 * 60 * 1000);
  assert.equal(TOKEN_TTL_MS.VERIFY_EMAIL, 48 * 60 * 60 * 1000);
});

test("only a hash of the token is stored", () => {
  const h = hashToken("abc");
  assert.match(h, /^[0-9a-f]{64}$/);
  assert.notEqual(h, "abc");
  assert.equal(h, hashToken("abc"));
});

test("sessions issued before a password change stop working", () => {
  const changed = new Date("2027-01-01T10:00:00.700Z");
  const at = (iso: string) => Math.floor(new Date(iso).getTime() / 1000);
  assert.equal(sessionStillValid(at("2027-01-01T09:59:59Z"), changed), false);
  assert.equal(sessionStillValid(at("2027-01-01T10:00:00.900Z"), changed), true, "same second, issued right after the change");
  assert.equal(sessionStillValid(at("2027-01-01T11:00:00Z"), changed), true);
  assert.equal(sessionStillValid(0, null), true, "never changed");
});

test("emails carry the link in text and HTML, and escape user input", () => {
  const url = "http://localhost:3000/reset-password?token=XYZ";
  const m = resetPasswordMail("a@b.com", "<script>Riya</script>", url);
  assert.equal(m.to, "a@b.com");
  assert.ok(m.text.includes(url));
  assert.ok(m.html.includes(`href="${url}"`));
  assert.ok(!m.html.includes("<script>"), "name is escaped");
  assert.ok(verifyEmailMail("a@b.com", "Riya", url).text.includes("48 hours"));
  const r = receiptMail("a@b.com", "Riya", { what: "Premium plan", amount: 3_000_00, paymentId: "pay_1", at: new Date() });
  assert.equal(r.subject, "Payment received: ₹3,000");
  assert.ok(r.text.includes("pay_1"));
});
