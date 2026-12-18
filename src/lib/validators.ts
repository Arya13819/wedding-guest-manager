import { z } from "zod";
import { gstinError, GST_STATES } from "./gst";
import { normalizePhone } from "./phone";

const toPhone = (v: string, ctx: z.RefinementCtx) => {
  const n = normalizePhone(v);
  if (n === null) {
    ctx.addIssue({ code: "custom", message: "Enter a valid phone number, e.g. 98765 43210" });
    return z.NEVER;
  }
  return n;
};
const phoneField = z.string().max(32).default("").transform(toPhone);
/** Same check without a default, for partial updates (a missing field must stay missing). */
const phoneUpdate = z.string().max(32).transform(toPhone);

const emailUpdate = z.union([z.literal(""), z.string().trim().toLowerCase().email("Enter a valid email address")]);
const emailField = emailUpdate.default("");

export const categoryEnum = z.enum(["FAMILY", "FRIENDS", "COLLEAGUES", "OTHER"]);
export const foodEnum = z.enum(["VEGETARIAN", "NON_VEGETARIAN"]);

export const guestInput = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  familyName: z.string().trim().max(80).default(""),
  category: categoryEnum.default("FAMILY"),
  phone: phoneField,
  email: emailField,
  invitedCount: z.coerce.number().int().min(1, "At least 1 seat").max(20, "Maximum 20 seats").default(1),
  plusOneAllowed: z.coerce.boolean().default(false),
});

/**
 * Organizer edit: guest fields plus optional manual RSVP overrides.
 * Built without defaults: with guestInput.partial(), zod would still fill a default for every
 * missing field, so "Mark sent" (which sends only invitationStatus) wiped phone, email, seats etc.
 */
export const guestPatch = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  familyName: z.string().trim().max(80),
  category: categoryEnum,
  phone: phoneUpdate,
  email: emailUpdate,
  invitedCount: z.coerce.number().int().min(1, "At least 1 seat").max(20, "Maximum 20 seats"),
  plusOneAllowed: z.coerce.boolean(),
}).partial().extend({
  rsvpStatus: z.enum(["PENDING", "CONFIRMED", "DECLINED"]).optional(),
  attendees: z.coerce.number().int().min(0).max(20).optional(),
  foodPreference: foodEnum.nullable().optional(),
  dietaryNotes: z.string().trim().max(300).optional(),
  invitationStatus: z.enum(["NOT_SENT", "SENT", "VIEWED"]).optional(),
});

export const rsvpInput = z.object({
  attending: z.boolean(),
  attendees: z.coerce.number().int().min(0).max(20).default(0),
  name: z.string().trim().min(2, "Please enter your name").max(80),
  phone: phoneField,
  email: emailField,
  foodPreference: foodEnum.nullable().optional(),
  dietaryNotes: z.string().trim().max(300).default(""),
});

export const reminderInput = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(100),
  message: z.string().trim().max(600).default(""),
  channel: z.enum(["WHATSAPP", "SMS", "EMAIL"]).default("WHATSAPP"),
  scheduledAt: z.coerce.date(),
  target: z.string().refine((v) => ["ALL", "PENDING", "CONFIRMED", "FAMILY", "FRIENDS", "COLLEAGUES", "OTHER"].includes(v), "Pick a target group"),
  status: z.enum(["SCHEDULED", "CANCELLED"]).default("SCHEDULED"),
});

export const weddingInput = z.object({
  partnerOne: z.string().trim().min(1, "Required").max(60),
  partnerTwo: z.string().trim().min(1, "Required").max(60),
  weddingDate: z.coerce.date(),
  venue: z.string().trim().min(2, "Required").max(120),
  city: z.string().trim().max(80).default(""),
  blessing: z.string().trim().max(120).default(""),
  message: z.string().trim().max(1000).default(""),
  rsvpDeadline: z.coerce.date().nullable().optional(),
});

export const eventInput = z.object({
  title: z.string().trim().min(2, "Required").max(80),
  startsAt: z.coerce.date(),
  venue: z.string().trim().min(2, "Required").max(120),
  description: z.string().trim().max(300).default(""),
  dressCode: z.string().trim().max(80).default(""),
});

export function zodMessage(err: z.ZodError) {
  const fields: Record<string, string> = {};
  for (const issue of err.issues) {
    const k = issue.path.join(".") || "_";
    if (!fields[k]) fields[k] = issue.message;
  }
  return { error: Object.values(fields)[0] ?? "Invalid input", fields };
}

// ── Admin / account management ──────────────────────────────────────────────
const planEnum = z.enum(["TRIAL", "STARTER", "PREMIUM", "AGENCY"]);
const passwordField = z.string().min(8, "Password must be at least 8 characters").max(100);

export const newWeddingInput = z.object({
  partnerOne: z.string().trim().min(1, "Required").max(60),
  partnerTwo: z.string().trim().min(1, "Required").max(60),
  weddingDate: z.coerce.date(),
  venue: z.string().trim().min(2, "Required").max(120),
  city: z.string().trim().max(80).default(""),
});

export const clientInput = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  accountType: z.enum(["COUPLE", "PLANNER"]).default("COUPLE"),
  company: z.string().trim().max(100).default(""),
  phone: phoneField,
  notes: z.string().trim().max(1000).default(""),
  weddingLimit: z.coerce.number().int().min(1, "At least 1").max(500).optional(),
  password: z.union([z.literal(""), passwordField]).optional(),
  wedding: newWeddingInput.extend({ plan: planEnum.default("TRIAL"), guestLimit: z.coerce.number().int().min(1).max(5000).optional() }).optional(),
});

// Built without defaults: with .partial(), zod would still fill a default for every missing field
// (e.g. "Suspend", which sends only `active`, would reset accountType/company/phone/notes).
export const clientPatch = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  accountType: z.enum(["COUPLE", "PLANNER"]),
  company: z.string().trim().max(100),
  phone: phoneUpdate,
  notes: z.string().trim().max(1000),
  weddingLimit: z.coerce.number().int().min(1, "At least 1").max(500),
}).partial().extend({
  active: z.boolean().optional(),
  /** Admin can extend or clear subscription-billed Agency access (null = billed manually, never locks). */
  agencyUntil: z.coerce.date().nullable().optional(),
});

export const adminWeddingPatch = z.object({
  plan: planEnum.optional(),
  guestLimit: z.coerce.number().int().min(1, "At least 1").max(5000).optional(),
  expiresAt: z.coerce.date().nullable().optional(),
});

/** Public self sign-up: an account plus its first wedding (starts on Trial). */
export const signupInput = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: passwordField,
  phone: phoneField.refine((v) => v !== "", "Phone number is required"),
  accountType: z.enum(["COUPLE", "PLANNER"]).default("COUPLE"),
  company: z.string().trim().max(100).default(""),
  wedding: newWeddingInput,
  /** Plan picked on the pricing section; the client goes to Billing after sign-up. */
  plan: z.enum(["STARTER", "PREMIUM", "AGENCY"]).optional(),
  /** Honeypot: real users never fill this in. */
  website: z.string().max(200).optional(),
});

/** Planner branding (white-label). The website is checked and normalised in the route. */
export const brandingInput = z.object({
  brandName: z.string().trim().max(60, "Keep it under 60 characters"),
  brandTagline: z.string().trim().max(80, "Keep it under 80 characters"),
  brandPhone: phoneUpdate,
  brandWebsite: z.string().trim().max(200),
  showBranding: z.boolean(),
}).partial();

export const passwordChange = z.object({ current: z.string().min(1, "Enter your current password"), next: passwordField });

export const leadInput = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  phone: phoneField.refine((v) => v !== "", "Phone number is required"),
  email: emailField,
  kind: z.enum(["COUPLE", "PLANNER"]).default("COUPLE"),
  city: z.string().trim().max(60).default(""),
  volume: z.string().trim().max(40).default(""),
  message: z.string().trim().max(500).default(""),
  /** Honeypot: real users never fill this in. */
  website: z.string().max(200).optional(),
});

export const leadPatch = z.object({
  status: z.enum(["NEW", "CONTACTED", "DEMO_DONE", "WON", "LOST"]).optional(),
  notes: z.string().trim().max(1000).optional(),
});

// ── Invoices ─────────────────────────────────────────────────────────────
const gstinField = z.string().trim().toUpperCase().max(15)
  .refine((v) => v === "" || gstinError(v) === null, { error: (iss) => gstinError(String(iss.input)) ?? "Invalid GSTIN" });
const stateField = z.string().trim().refine((v) => v === "" || v in GST_STATES, "Choose a state from the list");

/** Seller details for invoices (admin). Every field is required in the form, so no partial. */
export const invoiceSettingsInput = z.object({
  legalName: z.string().trim().max(120),
  address: z.string().trim().max(400),
  stateCode: stateField,
  gstin: gstinField,
  email: emailUpdate,
  phone: z.string().trim().max(32),
  prefix: z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{1,10}$/, "Use 1–10 letters, digits or dashes"),
  sac: z.string().trim().regex(/^\d{6}$/, "SAC is 6 digits"),
  gstRate: z.number().int().min(0).max(28),
}).refine((s) => !s.gstin || s.gstin.slice(0, 2) === s.stateCode, { path: ["stateCode"], message: "State must match the first two digits of the GSTIN" });

/** The customer's own details printed on their invoices. */
export const billingDetailsInput = z.object({
  billingName: z.string().trim().max(120),
  billingAddress: z.string().trim().max(400),
  billingState: stateField,
  billingGstin: gstinField,
}).refine((s) => !s.billingGstin || s.billingGstin.slice(0, 2) === s.billingState, { path: ["billingState"], message: "State must match the first two digits of the GSTIN" });
