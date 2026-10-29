import { apiWedding } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { toCsv } from "@/lib/csv";
import { getStats } from "@/lib/stats";
import { CATEGORY_LABEL, FOOD_LABEL, INVITE_LABEL, RSVP_LABEL } from "@/lib/labels";

export async function GET(req: Request) {
  const ctx = await apiWedding();
  if ("error" in ctx) return ctx.error;
  const type = new URL(req.url).searchParams.get("type") === "summary" ? "summary" : "guests";
  const stamp = new Date().toISOString().slice(0, 10);

  let body: string;
  if (type === "guests") {
    const guests = await prisma.guest.findMany({ where: { weddingId: ctx.wedding.id }, orderBy: [{ familyName: "asc" }, { name: "asc" }] });
    body = toCsv([
      ["Name", "Family", "Category", "Phone", "Email", "Seats invited", "Plus one allowed", "Invitation", "RSVP", "Attending", "Food", "Dietary notes", "Responded at"],
      ...guests.map((g) => [
        g.name, g.familyName, CATEGORY_LABEL[g.category], g.phone, g.email, g.invitedCount, g.plusOneAllowed ? "Yes" : "No",
        INVITE_LABEL[g.invitationStatus], RSVP_LABEL[g.rsvpStatus], g.attendees, g.foodPreference ? FOOD_LABEL[g.foodPreference] : "",
        g.dietaryNotes, g.respondedAt?.toISOString() ?? "",
      ]),
    ]);
  } else {
    const s = await getStats(ctx.wedding.id);
    body = toCsv([
      ["Metric", "Value"],
      ["Invitations", s.totals.invitations],
      ["Seats invited", s.totals.invitedSeats],
      ["Confirmed invitations", s.totals.confirmedInvitations],
      ["Confirmed attendees", s.totals.confirmedAttendees],
      ["Pending invitations", s.totals.pendingInvitations],
      ["Declined invitations", s.totals.declinedInvitations],
      ["Response rate %", s.totals.responseRate],
      ["Vegetarian meals", s.food.vegetarian],
      ["Non-vegetarian meals", s.food.nonVegetarian],
      ["Food preference not given", s.food.unspecified],
      [],
      ["Category", "Invitations", "Confirmed", "Declined", "Pending", "Attendees"],
      ...s.categories.map((c) => [CATEGORY_LABEL[c.category], c.total, c.confirmed, c.declined, c.pending, c.attendees]),
    ]);
  }
  return new Response("﻿" + body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="wedding-${type}-${stamp}.csv"`,
    },
  });
}
