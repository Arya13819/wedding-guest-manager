import assert from "node:assert/strict";
import { test } from "node:test";
import { amountInWords, financialYear, gstinError, invoiceNumber, splitInclusive } from "../src/lib/gst";
import { billingDetailsInput, invoiceSettingsInput } from "../src/lib/validators";

test("GSTIN: format, state code and check digit", () => {
  assert.equal(gstinError("27AAPFU0939F1ZV"), null);
  assert.equal(gstinError(" 27aapfu0939f1zv "), null);
  assert.match(gstinError("27AAPFU0939F1ZX")!, /check digit/);
  assert.match(gstinError("99AAPFU0939F1ZV")!, /state code/);
  assert.match(gstinError("27AAPFU0939F1Z")!, /15 characters/);
  assert.match(gstinError("")!, /15 characters/);
});

test("financial year follows India time and starts in April", () => {
  assert.equal(financialYear(new Date("2026-12-05T10:00:00Z")), "2026-27");
  assert.equal(financialYear(new Date("2027-03-31T18:30:00Z")), "2027-28"); // 1 Apr 2027, 00:00 IST
  assert.equal(financialYear(new Date("2027-03-31T18:29:00Z")), "2026-27"); // 31 Mar, 23:59 IST
  assert.equal(financialYear(new Date("2099-06-01T00:00:00Z")), "2099-00");
  assert.equal(invoiceNumber("WGM", "2026-27", 7), "WGM/2026-27/0007");
  assert.equal(invoiceNumber("", "2026-27", 12345), "INV/2026-27/12345");
});

test("not registered: no GST, plain invoice", () => {
  const s = splitInclusive(499900, { registered: false, gstRate: 18, sellerState: "08", buyerState: "27" });
  assert.deepEqual(s, { kind: "INVOICE", total: 499900, taxable: 499900, cgst: 0, sgst: 0, igst: 0, gstRate: 0, placeOfSupply: "27" });
});

test("registered: GST is taken out of the inclusive price", () => {
  const same = splitInclusive(499900, { registered: true, gstRate: 18, sellerState: "08", buyerState: "08" });
  assert.equal(same.kind, "TAX_INVOICE");
  assert.equal(same.taxable, 423644); // 4,999 × 100/118 = 4,236.44
  assert.equal(same.cgst + same.sgst, 499900 - 423644);
  assert.ok(Math.abs(same.cgst - same.sgst) <= 1);
  assert.equal(same.igst, 0);

  const other = splitInclusive(199900, { registered: true, gstRate: 18, sellerState: "08", buyerState: "27" });
  assert.equal(other.igst, 199900 - other.taxable);
  assert.equal(other.cgst + other.sgst, 0);
  assert.equal(other.placeOfSupply, "27");

  // Unknown customer state: place of supply is the supplier's state, so CGST + SGST.
  const unknown = splitInclusive(1499900, { registered: true, gstRate: 18, sellerState: "08", buyerState: "" });
  assert.equal(unknown.placeOfSupply, "08");
  assert.equal(unknown.igst, 0);
  assert.equal(unknown.taxable + unknown.cgst + unknown.sgst, 1499900);
});

test("amount in words (Indian numbering)", () => {
  assert.equal(amountInWords(499900), "Rupees Four Thousand Nine Hundred Ninety-Nine Only");
  assert.equal(amountInWords(1499900), "Rupees Fourteen Thousand Nine Hundred Ninety-Nine Only");
  assert.equal(amountInWords(423644), "Rupees Four Thousand Two Hundred Thirty-Six and Forty-Four Paise Only");
  assert.equal(amountInWords(1_23_45_678_00), "Rupees One Crore Twenty-Three Lakh Forty-Five Thousand Six Hundred Seventy-Eight Only");
  assert.equal(amountInWords(0), "Rupees Zero Only");
});

test("invoice validators", () => {
  const base = { legalName: "A", address: "B", stateCode: "27", gstin: "", email: "", phone: "", prefix: "wgm", sac: "998314", gstRate: 18 };
  const ok = invoiceSettingsInput.safeParse(base);
  assert.ok(ok.success && ok.data.prefix === "WGM");
  assert.ok(invoiceSettingsInput.safeParse({ ...base, gstin: "27aapfu0939f1zv" }).success);
  assert.ok(!invoiceSettingsInput.safeParse({ ...base, gstin: "27AAPFU0939F1ZV", stateCode: "08" }).success, "GSTIN state must match");
  assert.ok(!invoiceSettingsInput.safeParse({ ...base, gstin: "27AAPFU0939F1ZX" }).success);
  assert.ok(!invoiceSettingsInput.safeParse({ ...base, sac: "9983" }).success);
  assert.ok(!invoiceSettingsInput.safeParse({ ...base, stateCode: "99" }).success);
  assert.ok(billingDetailsInput.safeParse({ billingName: "", billingAddress: "", billingState: "", billingGstin: "" }).success);
  assert.ok(!billingDetailsInput.safeParse({ billingName: "", billingAddress: "", billingState: "", billingGstin: "27AAPFU0939F1ZV" }).success);
});
