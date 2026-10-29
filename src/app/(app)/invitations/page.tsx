import { InvitationsManager } from "./invitations-manager";
import { PageHeader } from "@/components/ui";
import { requireWedding } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { fmtDate } from "@/lib/format";
import { toGuestDTO } from "@/lib/types";

export const metadata = { title: "Invitations" };

export default async function InvitationsPage() {
  const { wedding } = await requireWedding();
  const guests = await prisma.guest.findMany({ where: { weddingId: wedding.id }, orderBy: { name: "asc" } });
  return (
    <>
      <PageHeader eyebrow="Digital invitations" title="Invitations" subtitle="Every guest has a private link and QR code. Share it on WhatsApp, SMS or print it on your physical card." />
      <InvitationsManager
        guests={guests.map(toGuestDTO)}
        couple={`${wedding.partnerOne} & ${wedding.partnerTwo}`}
        dateLabel={fmtDate(wedding.weddingDate)}
        venue={wedding.venue}
      />
    </>
  );
}
