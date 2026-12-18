import type { AccountType, Plan } from "@prisma/client";

export const PLAN_LABEL: Record<Plan, string> = { TRIAL: "Trial", STARTER: "Starter", PREMIUM: "Premium", AGENCY: "Agency" };
export const PLAN_GUEST_LIMIT: Record<Plan, number> = { TRIAL: 25, STARTER: 150, PREMIUM: 500, AGENCY: 1000 };
export const PLANS = Object.keys(PLAN_LABEL) as Plan[];
export const ACCOUNT_LABEL: Record<AccountType, string> = { COUPLE: "Couple", PLANNER: "Planner / agency" };

/** Days a wedding stays editable after the wedding date. */
export const GRACE_DAYS = 30;
export const defaultExpiry = (weddingDate: Date) => new Date(weddingDate.getTime() + GRACE_DAYS * 86_400_000);

export const isExpired = (w: { expiresAt: Date | null }, now = Date.now()) => !!w.expiresAt && w.expiresAt.getTime() < now;

// ── Prices & billing ────────────────────────────────────────────────────────
/** Prices in paise (₹1 = 100 paise). Starter/Premium are one-time per wedding; Agency is monthly. */
export const PLAN_PRICE: Record<Exclude<Plan, "TRIAL">, number> = { STARTER: 1_999_00, PREMIUM: 4_999_00, AGENCY: 14_999_00 };
/** ₹4,999 (or ₹4,999.00 with `exact`, for invoices). */
export const formatInr = (paise: number, exact = false) =>
  `₹${(paise / 100).toLocaleString("en-IN", exact ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 2 })}`;

/** Days of grace after a paid Agency month ends before Agency weddings turn read-only. */
export const AGENCY_GRACE_DAYS = 3;
export const AGENCY_WEDDING_LIMIT = 10;

const RANK: Record<Plan, number> = { TRIAL: 0, STARTER: 1, PREMIUM: 2, AGENCY: 3 };

/** What a one-time upgrade of one wedding costs. Starter → Premium pays only the difference. */
export function upgradeQuote(from: Plan, to: Plan): { ok: true; amount: number } | { ok: false; error: string } {
  if (to !== "STARTER" && to !== "PREMIUM") return { ok: false, error: "This plan can’t be bought per wedding." };
  if (from === "AGENCY") return { ok: false, error: "This wedding is already on the Agency plan." };
  if (RANK[to] <= RANK[from]) return { ok: false, error: `This wedding is already on the ${PLAN_LABEL[from]} plan.` };
  const credit = from === "STARTER" ? PLAN_PRICE.STARTER : 0;
  return { ok: true, amount: PLAN_PRICE[to] - credit };
}

/** Is the owner's Agency subscription paid (with grace) at `now`? Null = not subscription-billed. */
export const agencyPaid = (agencyUntil: Date | null, now = Date.now()) =>
  agencyUntil === null ? null : agencyUntil.getTime() + AGENCY_GRACE_DAYS * 86_400_000 > now;

/** Why a wedding is read-only, or null when it can be edited. */
export function lockReason(w: { plan: Plan; expiresAt: Date | null }, owner: { agencyUntil: Date | null }, now = Date.now()): "ended" | "agency-lapsed" | null {
  if (isExpired(w, now)) return "ended";
  if (w.plan === "AGENCY" && agencyPaid(owner.agencyUntil, now) === false) return "agency-lapsed";
  return null;
}

export const LOCK_MESSAGE = {
  ended: "This wedding has ended and is now read-only. Contact your account manager to extend it.",
  "agency-lapsed": "Your Agency subscription has ended, so this wedding is read-only. Renew it from the Billing page to edit again.",
} as const;

/** Pure check used by the guest APIs. `adding` is how many guests are about to be created. */
export function checkGuestCapacity(current: number, limit: number, adding = 1): { ok: true } | { ok: false; error: string } {
  if (current + adding <= limit) return { ok: true };
  const left = Math.max(0, limit - current);
  return {
    ok: false,
    error: adding === 1
      ? `Guest limit reached (${limit}). Upgrade your plan from the Billing page.`
      : `This import would exceed your plan’s limit of ${limit} guests (you can add ${left} more).`,
  };
}

/** Readable temporary password (no look-alike characters). */
export function generatePassword(len = 12) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(len));
  return Array.from(bytes, (b) => chars[b % chars.length]).join("");
}

/** List prices shown on the landing page. Change amounts in PLAN_PRICE above. */
export const PRICING = [
  { plan: "STARTER" as Plan, price: formatInr(PLAN_PRICE.STARTER), unit: "per wedding", guests: PLAN_GUEST_LIMIT.STARTER, audience: "Small, intimate weddings", features: ["Digital invitation + QR", "RSVP & food preference", "CSV import / export", "Live response dashboard"] },
  { plan: "PREMIUM" as Plan, price: formatInr(PLAN_PRICE.PREMIUM), unit: "per wedding", guests: PLAN_GUEST_LIMIT.PREMIUM, audience: "Most Indian weddings", highlight: true, features: ["Everything in Starter", "Multiple events (Mehendi, Sangeet…)", "WhatsApp-ready reminders", "Family-wise grouping", "Priority support"] },
  { plan: "AGENCY" as Plan, price: formatInr(PLAN_PRICE.AGENCY), unit: "per month", guests: PLAN_GUEST_LIMIT.AGENCY, audience: "Planners & agencies", features: [`Up to ${AGENCY_WEDDING_LIMIT} weddings at once`, "One dashboard, many clients", "Your logo & name on guest invitations", "Your account manager"] },
];
