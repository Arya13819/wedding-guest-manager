/** GST helpers for invoices. Pure functions, no database. Amounts are in paise. */

/** GST state codes (first two digits of a GSTIN). */
export const GST_STATES: Record<string, string> = {
  "01": "Jammu and Kashmir", "02": "Himachal Pradesh", "03": "Punjab", "04": "Chandigarh", "05": "Uttarakhand",
  "06": "Haryana", "07": "Delhi", "08": "Rajasthan", "09": "Uttar Pradesh", "10": "Bihar", "11": "Sikkim",
  "12": "Arunachal Pradesh", "13": "Nagaland", "14": "Manipur", "15": "Mizoram", "16": "Tripura", "17": "Meghalaya",
  "18": "Assam", "19": "West Bengal", "20": "Jharkhand", "21": "Odisha", "22": "Chhattisgarh", "23": "Madhya Pradesh",
  "24": "Gujarat", "26": "Dadra and Nagar Haveli and Daman and Diu", "27": "Maharashtra", "29": "Karnataka", "30": "Goa",
  "31": "Lakshadweep", "32": "Kerala", "33": "Tamil Nadu", "34": "Puducherry", "35": "Andaman and Nicobar Islands",
  "36": "Telangana", "37": "Andhra Pradesh", "38": "Ladakh",
};
export const stateLabel = (code: string) => (GST_STATES[code] ? `${GST_STATES[code]} (${code})` : "");

const CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** GSTIN check: format, a real state code, and the check digit. Returns an error message or null. */
export function gstinError(raw: string): string | null {
  const g = raw.trim().toUpperCase();
  if (!/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(g)) return "A GSTIN has 15 characters, like 08ABCDE1234F1Z0";
  if (!GST_STATES[g.slice(0, 2)]) return "The first two digits aren’t a valid state code";
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const p = CHARS.indexOf(g[i]) * ((i % 2) + 1);
    sum += Math.floor(p / 36) + (p % 36);
  }
  if (CHARS[(36 - (sum % 36)) % 36] !== g[14]) return "This GSTIN’s check digit is wrong; please re-check it";
  return null;
}

/** Indian financial year of a date (April–March, India time): 5 Dec 2026 → "2026-27". */
export function financialYear(d: Date) {
  const ist = new Date(d.getTime() + 330 * 60_000);
  const y = ist.getUTCFullYear();
  const start = ist.getUTCMonth() >= 3 ? y : y - 1;
  return `${start}-${String((start + 1) % 100).padStart(2, "0")}`;
}

export const invoiceNumber = (prefix: string, fy: string, n: number) => `${prefix || "INV"}/${fy}/${String(n).padStart(4, "0")}`;

export type TaxSplit = { kind: "TAX_INVOICE" | "INVOICE"; total: number; taxable: number; cgst: number; sgst: number; igst: number; gstRate: number; placeOfSupply: string };

/**
 * Splits a GST-inclusive price.
 * - Not registered (no GSTIN): no GST; everything is the value of supply.
 * - Registered: taxable = total × 100/(100+rate). Same state as the supplier → CGST + SGST, else IGST.
 *   Place of supply is the customer's state when known, otherwise the supplier's (unknown B2C customer).
 */
export function splitInclusive(total: number, o: { registered: boolean; gstRate: number; sellerState: string; buyerState: string }): TaxSplit {
  const placeOfSupply = o.buyerState || o.sellerState;
  if (!o.registered || o.gstRate <= 0) return { kind: "INVOICE", total, taxable: total, cgst: 0, sgst: 0, igst: 0, gstRate: 0, placeOfSupply };
  const taxable = Math.round((total * 100) / (100 + o.gstRate));
  const tax = total - taxable;
  if (placeOfSupply && placeOfSupply === o.sellerState) {
    const cgst = Math.floor(tax / 2);
    return { kind: "TAX_INVOICE", total, taxable, cgst, sgst: tax - cgst, igst: 0, gstRate: o.gstRate, placeOfSupply };
  }
  return { kind: "TAX_INVOICE", total, taxable, cgst: 0, sgst: 0, igst: tax, gstRate: o.gstRate, placeOfSupply };
}

// ── Amount in words (Indian numbering) ──────────────────────────────────────
const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function upTo99(n: number) {
  return n < 20 ? ONES[n] : `${TENS[Math.floor(n / 10)]}${n % 10 ? `-${ONES[n % 10]}` : ""}`;
}
function upTo999(n: number) {
  const h = Math.floor(n / 100), r = n % 100;
  return [h ? `${ONES[h]} Hundred` : "", r ? upTo99(r) : ""].filter(Boolean).join(" ");
}
function words(n: number): string {
  if (n === 0) return "Zero";
  const parts: string[] = [];
  const crore = Math.floor(n / 1_00_00_000); n %= 1_00_00_000;
  const lakh = Math.floor(n / 1_00_000); n %= 1_00_000;
  const thousand = Math.floor(n / 1000); n %= 1000;
  if (crore) parts.push(`${words(crore)} Crore`);
  if (lakh) parts.push(`${upTo99(lakh)} Lakh`);
  if (thousand) parts.push(`${upTo99(thousand)} Thousand`);
  if (n) parts.push(upTo999(n));
  return parts.join(" ");
}

/** 4_999_00 → "Rupees Four Thousand Nine Hundred Ninety-Nine Only". */
export function amountInWords(paise: number) {
  const rupees = Math.floor(paise / 100), p = paise % 100;
  return `Rupees ${words(rupees)}${p ? ` and ${upTo99(p)} Paise` : ""} Only`;
}
