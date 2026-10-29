import type { Guest, Reminder, Event } from "@prisma/client";

export type GuestDTO = Omit<Guest, "invitedAt" | "viewedAt" | "respondedAt" | "createdAt" | "updatedAt"> & {
  invitedAt: string | null;
  viewedAt: string | null;
  respondedAt: string | null;
  createdAt: string;
  updatedAt: string;
};
export const toGuestDTO = (g: Guest): GuestDTO => JSON.parse(JSON.stringify(g));

export type ReminderDTO = Omit<Reminder, "scheduledAt" | "createdAt"> & { scheduledAt: string; createdAt: string };
export const toReminderDTO = (r: Reminder): ReminderDTO => JSON.parse(JSON.stringify(r));

export type EventDTO = Omit<Event, "startsAt"> & { startsAt: string };
export const toEventDTO = (e: Event): EventDTO => JSON.parse(JSON.stringify(e));
