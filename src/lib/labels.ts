import type { FoodPreference, GuestCategory, InvitationStatus, ReminderChannel, RsvpStatus } from "@prisma/client";

export const CATEGORY_LABEL: Record<GuestCategory, string> = {
  FAMILY: "Family",
  FRIENDS: "Friends",
  COLLEAGUES: "Colleagues",
  OTHER: "Other",
};
export const RSVP_LABEL: Record<RsvpStatus, string> = { PENDING: "Pending", CONFIRMED: "Confirmed", DECLINED: "Declined" };
export const INVITE_LABEL: Record<InvitationStatus, string> = { NOT_SENT: "Not sent", SENT: "Sent", VIEWED: "Viewed" };
export const FOOD_LABEL: Record<FoodPreference, string> = { VEGETARIAN: "Vegetarian", NON_VEGETARIAN: "Non-vegetarian" };
export const CHANNEL_LABEL: Record<ReminderChannel, string> = { WHATSAPP: "WhatsApp", SMS: "SMS", EMAIL: "Email" };

export const CATEGORIES = Object.keys(CATEGORY_LABEL) as GuestCategory[];

export function targetLabel(target: string) {
  if (target === "ALL") return "All guests";
  if (target === "PENDING") return "Pending responses";
  if (target === "CONFIRMED") return "Confirmed guests";
  return CATEGORY_LABEL[target as GuestCategory] ?? target;
}
export const REMINDER_TARGETS = ["ALL", "PENDING", "CONFIRMED", ...CATEGORIES] as const;
