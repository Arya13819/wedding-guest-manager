import type { AccountType, Plan } from "@prisma/client";

export const PLAN_LABEL: Record<Plan, string> = { TRIAL: "Trial", STARTER: "Starter", PREMIUM: "Premium", AGENCY: "Agency" };
export const PLAN_GUEST_LIMIT: Record<Plan, number> = { TRIAL: 25, STARTER: 150, PREMIUM: 500, AGENCY: 1000 };
export const PLANS = Object.keys(PLAN_LABEL) as Plan[];
export const ACCOUNT_LABEL: Record<AccountType, string> = { COUPLE: "Couple", PLANNER: "Planner / agency" };

/** Days a wedding stays editable after the wedding date. */
export const GRACE_DAYS = 30;
export const defaultExpiry = (weddingDate: Date) => new Date(weddingDate.getTime() + GRACE_DAYS * 86_400_000);

export const isExpired = (w: { expiresAt: Date | null }, now = Date.now()) => !!w.expiresAt && w.expiresAt.getTime() < now;

/** Pure check used by the guest APIs. `adding` is how many guests are about to be created. */
export function checkGuestCapacity(current: number, limit: number, adding = 1): { ok: true } | { ok: false; error: string } {
  if (current + adding <= limit) return { ok: true };
  const left = Math.max(0, limit - current);
  return {
    ok: false,
    error: adding === 1
      ? `Guest limit reached (${limit}). Ask your account manager to upgrade your plan.`
      : `This import would exceed your plan’s limit of ${limit} guests (you can add ${left} more).`,
  };
}

/** Readable temporary password (no look-alike characters). */
export function generatePassword(len = 12) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(len));
  return Array.from(bytes, (b) => chars[b % chars.length]).join("");
}

/** List prices shown on the landing page (INR, one-time per wedding unless noted). Edit freely. */
export const PRICING = [
  { plan: "STARTER" as Plan, price: "₹1,999", unit: "per wedding", guests: PLAN_GUEST_LIMIT.STARTER, audience: "Small, intimate weddings", features: ["Digital invitation + QR", "RSVP & food preference", "CSV import / export", "Live response dashboard"] },
  { plan: "PREMIUM" as Plan, price: "₹4,999", unit: "per wedding", guests: PLAN_GUEST_LIMIT.PREMIUM, audience: "Most Indian weddings", highlight: true, features: ["Everything in Starter", "Multiple events (Mehendi, Sangeet…)", "WhatsApp-ready reminders", "Family-wise grouping", "Priority support"] },
  { plan: "AGENCY" as Plan, price: "₹14,999", unit: "per month", guests: PLAN_GUEST_LIMIT.AGENCY, audience: "Planners & agencies", features: ["Up to 10 weddings at once", "One dashboard, many clients", "Your account manager"] },
];
