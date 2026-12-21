import type { Plan } from "@prisma/client";
import { agencyPaid } from "./plans";

export const MAX_LOGO_BYTES = 300 * 1024;
export type LogoType = "image/png" | "image/jpeg" | "image/webp";

/** Works out the image type from the file's first bytes (never trusts the file name or browser). SVG is not allowed. */
export function detectImageType(b: Uint8Array): LogoType | null {
  if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 && b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a) return "image/png";
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length >= 12 && String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP") return "image/webp";
  return null;
}

/**
 * Turns what a planner types into a safe http(s) link: "mehtaevents.in" → https://mehtaevents.in/,
 * "@mehtaevents" → their Instagram. Returns "" for blank and null when it isn't a usable link.
 */
export function normalizeWebsite(input: string): string | null {
  const v = input.trim();
  if (!v) return "";
  if (/^@[A-Za-z0-9._]{1,30}$/.test(v)) return `https://instagram.com/${v.slice(1)}`;
  let url: URL;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(v) ? v : `https://${v}`);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (!url.hostname.includes(".") || url.username || url.password) return null;
  return url.href;
}

/** A short label for a link: "https://www.mehtaevents.in/" → "mehtaevents.in". */
export const websiteLabel = (href: string) => {
  try {
    const u = new URL(href);
    const host = u.hostname.replace(/^www\./, "");
    return host === "instagram.com" ? `@${u.pathname.replace(/\//g, "")}` : host + (u.pathname === "/" ? "" : u.pathname.replace(/\/$/, ""));
  } catch {
    return href;
  }
};

/** Branding is an Agency feature: shown only on Agency weddings whose owner is paid up and has set a name. */
export function brandingVisible(w: { plan: Plan; showBranding: boolean }, owner: { agencyUntil: Date | null; brandName: string }, now = Date.now()) {
  return w.plan === "AGENCY" && w.showBranding && agencyPaid(owner.agencyUntil, now) !== false && owner.brandName.trim() !== "";
}

/** Who sees the Branding page: planners, and anyone with an Agency wedding. */
export const showsBrandingPage = (accountType: string, plans: Plan[]) => accountType === "PLANNER" || plans.includes("AGENCY");

export const logoUrl = (userId: string, at: Date | null) => (at ? `/api/branding/logo/${userId}?v=${at.getTime()}` : null);
