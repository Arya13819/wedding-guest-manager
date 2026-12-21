import assert from "node:assert/strict";
import { test } from "node:test";
import { brandingVisible, detectImageType, normalizeWebsite, showsBrandingPage, websiteLabel } from "../src/lib/branding";
import { brandingInput } from "../src/lib/validators";

const DAY = 86_400_000;

test("logo type comes from the file's bytes", () => {
  assert.equal(detectImageType(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0])), "image/png");
  assert.equal(detectImageType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0])), "image/jpeg");
  assert.equal(detectImageType(new TextEncoder().encode("RIFF\0\0\0\0WEBPVP8 ")), "image/webp");
  assert.equal(detectImageType(new TextEncoder().encode("<svg xmlns='http://www.w3.org/2000/svg'><script/></svg>")), null, "SVG is refused");
  assert.equal(detectImageType(new TextEncoder().encode("GIF89a")), null);
  assert.equal(detectImageType(new Uint8Array([])), null);
});

test("website input becomes a safe link", () => {
  assert.equal(normalizeWebsite(""), "");
  assert.equal(normalizeWebsite("mehtaevents.in"), "https://mehtaevents.in/");
  assert.equal(normalizeWebsite("http://mehta.in/weddings"), "http://mehta.in/weddings");
  assert.equal(normalizeWebsite("@mehta.events"), "https://instagram.com/mehta.events");
  assert.equal(normalizeWebsite("javascript:alert(1)"), null);
  assert.equal(normalizeWebsite("data:text/html,hi"), null);
  assert.equal(normalizeWebsite("localhost"), null);
  assert.equal(normalizeWebsite("https://user:pw@evil.com"), null);
  assert.equal(normalizeWebsite("not a url"), null);
});

test("website labels are short", () => {
  assert.equal(websiteLabel("https://www.mehtaevents.in/"), "mehtaevents.in");
  assert.equal(websiteLabel("https://instagram.com/mehta.events"), "@mehta.events");
  assert.equal(websiteLabel("https://mehta.in/weddings/"), "mehta.in/weddings");
});

test("branding shows only on paid Agency weddings with a name", () => {
  const now = Date.now();
  const paid = { agencyUntil: new Date(now + DAY), brandName: "Mehta Events" };
  const manual = { agencyUntil: null, brandName: "Mehta Events" };
  const lapsed = { agencyUntil: new Date(now - 10 * DAY), brandName: "Mehta Events" };
  const on = { plan: "AGENCY" as const, showBranding: true };
  assert.equal(brandingVisible(on, paid, now), true);
  assert.equal(brandingVisible(on, manual, now), true, "admin-billed Agency");
  assert.equal(brandingVisible(on, lapsed, now), false);
  assert.equal(brandingVisible({ ...on, showBranding: false }, paid, now), false);
  assert.equal(brandingVisible({ ...on, plan: "PREMIUM" }, paid, now), false);
  assert.equal(brandingVisible(on, { ...paid, brandName: "  " }, now), false);
});

test("Branding page is for planners and Agency accounts", () => {
  assert.equal(showsBrandingPage("PLANNER", ["TRIAL"]), true);
  assert.equal(showsBrandingPage("COUPLE", ["AGENCY"]), true);
  assert.equal(showsBrandingPage("COUPLE", ["PREMIUM"]), false);
});

test("branding input is partial (no defaults)", () => {
  assert.deepEqual(brandingInput.parse({ showBranding: false }), { showBranding: false });
  assert.equal(brandingInput.parse({ brandPhone: "98765 43210" }).brandPhone, "+919876543210");
  assert.equal(brandingInput.safeParse({ brandName: "x".repeat(61) }).success, false);
});
