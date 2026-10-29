import type { Guest } from "@prisma/client";
import { prisma } from "./db";

export const maxAttendees = (g: Pick<Guest, "invitedCount" | "plusOneAllowed">) => g.invitedCount + (g.plusOneAllowed ? 1 : 0);

export class RsvpError extends Error {}

type RsvpPayload = {
  attending: boolean;
  attendees: number;
  name: string;
  phone: string;
  email: string;
  foodPreference?: "VEGETARIAN" | "NON_VEGETARIAN" | null;
  dietaryNotes: string;
};

/**
 * Records a guest's response. One guest = one record (unique token), so a repeat
 * submission updates in place instead of creating a duplicate. Activity is only logged
 * when the response actually changes.
 */
export async function submitRsvp(token: string, input: RsvpPayload, source: "guest" | "organizer" = "guest") {
  const guest = await prisma.guest.findUnique({ where: { token } });
  if (!guest) throw new RsvpError("This invitation link is not valid.");

  const max = maxAttendees(guest);
  if (input.attending && (input.attendees < 1 || input.attendees > max)) {
    throw new RsvpError(`Number of attendees must be between 1 and ${max}.`);
  }
  if (input.attending && !input.foodPreference) {
    throw new RsvpError("Please choose a food preference for your party.");
  }

  const status = input.attending ? "CONFIRMED" : "DECLINED";
  const attendees = input.attending ? input.attendees : 0;
  const food = input.attending ? input.foodPreference ?? null : null;
  const notes = input.attending ? input.dietaryNotes : "";
  const changed = guest.rsvpStatus !== status || guest.attendees !== attendees;

  return prisma.$transaction(async (tx) => {
    const updated = await tx.guest.update({
      where: { id: guest.id },
      data: {
        name: input.name,
        phone: input.phone || guest.phone,
        email: input.email || guest.email,
        rsvpStatus: status,
        attendees,
        foodPreference: food,
        dietaryNotes: notes,
        respondedAt: changed || !guest.respondedAt ? new Date() : guest.respondedAt,
        isDemo: false,
      },
    });
    if (changed) await tx.rsvpActivity.create({ data: { guestId: guest.id, status, attendees, source } });
    return updated;
  });
}
