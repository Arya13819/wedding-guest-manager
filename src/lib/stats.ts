import type { GuestCategory } from "@prisma/client";
import { prisma } from "./db";

const DAY = 86_400_000;

export async function getStats(weddingId: string) {
  const guests = await prisma.guest.findMany({
    where: { weddingId },
    select: {
      id: true, category: true, invitedCount: true, rsvpStatus: true, attendees: true, foodPreference: true,
      dietaryNotes: true, name: true, invitationStatus: true, isDemo: true, plusOneAllowed: true,
    },
  });

  const confirmed = guests.filter((g) => g.rsvpStatus === "CONFIRMED");
  const declined = guests.filter((g) => g.rsvpStatus === "DECLINED");
  const pending = guests.filter((g) => g.rsvpStatus === "PENDING");
  const sum = (xs: { invitedCount: number }[]) => xs.reduce((a, g) => a + g.invitedCount, 0);

  const totals = {
    invitations: guests.length,
    invitedSeats: sum(guests),
    confirmedInvitations: confirmed.length,
    confirmedAttendees: confirmed.reduce((a, g) => a + g.attendees, 0),
    pendingInvitations: pending.length,
    pendingSeats: sum(pending),
    declinedInvitations: declined.length,
    declinedSeats: sum(declined),
    responseRate: guests.length ? Math.round(((confirmed.length + declined.length) / guests.length) * 100) : 0,
    invitationsSent: guests.filter((g) => g.invitationStatus !== "NOT_SENT").length,
    plusOnes: confirmed.filter((g) => g.plusOneAllowed).reduce((a, g) => a + Math.max(0, g.attendees - g.invitedCount), 0),
    hasDemo: guests.some((g) => g.isDemo),
  };

  const categories = (["FAMILY", "FRIENDS", "COLLEAGUES", "OTHER"] as GuestCategory[]).map((c) => {
    const inCat = guests.filter((g) => g.category === c);
    return {
      category: c,
      total: inCat.length,
      confirmed: inCat.filter((g) => g.rsvpStatus === "CONFIRMED").length,
      declined: inCat.filter((g) => g.rsvpStatus === "DECLINED").length,
      pending: inCat.filter((g) => g.rsvpStatus === "PENDING").length,
      attendees: inCat.reduce((a, g) => a + (g.rsvpStatus === "CONFIRMED" ? g.attendees : 0), 0),
    };
  });

  const food = {
    vegetarian: confirmed.filter((g) => g.foodPreference === "VEGETARIAN").reduce((a, g) => a + g.attendees, 0),
    nonVegetarian: confirmed.filter((g) => g.foodPreference === "NON_VEGETARIAN").reduce((a, g) => a + g.attendees, 0),
    unspecified: confirmed.filter((g) => !g.foodPreference).reduce((a, g) => a + g.attendees, 0),
    notes: confirmed.filter((g) => g.dietaryNotes.trim()).map((g) => ({ id: g.id, name: g.name, attendees: g.attendees, note: g.dietaryNotes })),
  };

  // 14-day response trend from the activity log.
  const since = new Date(Date.now() - 13 * DAY);
  since.setHours(0, 0, 0, 0);
  const [recent, before] = await Promise.all([
    prisma.rsvpActivity.findMany({
      where: { guest: { weddingId }, createdAt: { gte: since } },
      orderBy: { createdAt: "asc" },
      select: { status: true, createdAt: true },
    }),
    prisma.rsvpActivity.count({ where: { guest: { weddingId }, createdAt: { lt: since } } }),
  ]);
  const dayKey = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(d);
  const trend: { date: string; label: string; confirmed: number; declined: number; total: number }[] = [];
  let running = before;
  for (let i = 0; i < 14; i++) {
    const day = new Date(since.getTime() + i * DAY);
    const key = dayKey(day);
    const rows = recent.filter((r) => dayKey(r.createdAt) === key);
    const c = rows.filter((r) => r.status === "CONFIRMED").length;
    const d = rows.filter((r) => r.status === "DECLINED").length;
    running += c + d;
    trend.push({
      date: key,
      label: new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" }).format(day),
      confirmed: c, declined: d, total: running,
    });
  }

  const activity = await prisma.rsvpActivity.findMany({
    where: { guest: { weddingId } },
    orderBy: { createdAt: "desc" },
    take: 8,
    include: { guest: { select: { name: true, familyName: true, category: true } } },
  });

  return {
    totals, categories, food, trend,
    activity: activity.map((a) => ({
      id: a.id, name: a.guest.name, familyName: a.guest.familyName, status: a.status,
      attendees: a.attendees, source: a.source, createdAt: a.createdAt.toISOString(),
    })),
  };
}

export type Stats = Awaited<ReturnType<typeof getStats>>;
