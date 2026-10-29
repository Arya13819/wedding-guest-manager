import assert from "node:assert/strict";
import { test } from "node:test";
import { parseCsv, toCsv } from "../src/lib/csv";
import { formatPhone, normalizePhone } from "../src/lib/phone";

test("normalizePhone handles Indian formats", () => {
  assert.equal(normalizePhone("98765 43210"), "+919876543210");
  assert.equal(normalizePhone("09876543210"), "+919876543210");
  assert.equal(normalizePhone("+91 98765-43210"), "+919876543210");
  assert.equal(normalizePhone(""), "");
  assert.equal(normalizePhone("123"), null);
  assert.equal(formatPhone("+919876543210"), "+91 98765 43210");
});

test("csv round-trips quotes, commas and newlines", () => {
  const rows = [["a", 'b "q", c', "line1\nline2"], ["1", "2", "3"]];
  assert.deepEqual(parseCsv(toCsv(rows)), rows);
});

test("csv export neutralises formula injection but keeps phone numbers", () => {
  assert.equal(toCsv([["=SUM(A1)", "+919876543210"]]), "'=SUM(A1),+919876543210");
});

import { checkGuestCapacity, defaultExpiry, generatePassword, isExpired } from "../src/lib/plans";

test("guest capacity enforcement", () => {
  assert.deepEqual(checkGuestCapacity(24, 25), { ok: true });
  const full = checkGuestCapacity(25, 25);
  assert.equal(full.ok, false);
  assert.match((full as { error: string }).error, /limit reached \(25\)/);
  const imp = checkGuestCapacity(20, 25, 10);
  assert.equal(imp.ok, false);
  assert.match((imp as { error: string }).error, /can add 5 more/);
  assert.deepEqual(checkGuestCapacity(20, 25, 5), { ok: true });
});

test("expiry and generated passwords", () => {
  const d = new Date("2027-02-20T00:00:00Z");
  assert.equal(defaultExpiry(d).toISOString(), "2027-03-22T00:00:00.000Z");
  assert.equal(isExpired({ expiresAt: new Date(Date.now() - 1000) }), true);
  assert.equal(isExpired({ expiresAt: null }), false);
  const pw = generatePassword();
  assert.equal(pw.length, 12);
  assert.notEqual(pw, generatePassword());
});
