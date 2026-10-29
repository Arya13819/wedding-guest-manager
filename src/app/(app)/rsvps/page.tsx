import { RsvpManager } from "./rsvp-manager";
import { PageHeader } from "@/components/ui";
import { requireWedding } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { fmtDate } from "@/lib/format";
import { toGuestDTO } from "@/lib/types";

export const metadata = { title: "RSVPs" };

export default async function RsvpsPage() {
  const { wedding } = await requireWedding();
  const guests = await prisma.guest.findMany({ where: { weddingId: wedding.id }, orderBy: [{ respondedAt: { sort: "desc", nulls: "last" } }, { name: "asc" }] });
  return (
    <>
      <PageHeader eyebrow="Responses" title="RSVPs"
        subtitle={wedding.rsvpDeadline ? `Guests are asked to respond by ${fmtDate(wedding.rsvpDeadline)}.` : "Track who is coming. You can also update a response on a guest’s behalf."} />
      <RsvpManager guests={guests.map(toGuestDTO)} />
    </>
  );
}
