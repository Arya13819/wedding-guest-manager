import { RemindersManager } from "./reminders-manager";
import { PageHeader } from "@/components/ui";
import { requireWedding } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { toReminderDTO } from "@/lib/types";

export const metadata = { title: "Reminders" };

export default async function RemindersPage() {
  const { wedding } = await requireWedding();
  const [reminders, guests] = await Promise.all([
    prisma.reminder.findMany({ where: { weddingId: wedding.id }, orderBy: { scheduledAt: "asc" } }),
    prisma.guest.findMany({ where: { weddingId: wedding.id }, select: { category: true, rsvpStatus: true } }),
  ]);
  const audience: Record<string, number> = {
    ALL: guests.length,
    PENDING: guests.filter((g) => g.rsvpStatus === "PENDING").length,
    CONFIRMED: guests.filter((g) => g.rsvpStatus === "CONFIRMED").length,
  };
  for (const c of ["FAMILY", "FRIENDS", "COLLEAGUES", "OTHER"]) audience[c] = guests.filter((g) => g.category === c).length;
  return (
    <>
      <PageHeader eyebrow="Communication" title="Reminders" subtitle="Plan nudges for the right guests at the right time." />
      <RemindersManager reminders={reminders.map(toReminderDTO)} audience={audience} />
    </>
  );
}
