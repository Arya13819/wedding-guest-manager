import { ClearDemo } from "@/components/clear-demo";
import { GuestManager } from "@/components/guests/guest-manager";
import { PageHeader } from "@/components/ui";
import { requireWedding } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { toGuestDTO } from "@/lib/types";

export const metadata = { title: "Guests" };

export default async function GuestsPage() {
  const { wedding } = await requireWedding();
  const guests = await prisma.guest.findMany({ where: { weddingId: wedding.id }, orderBy: { name: "asc" } });
  return (
    <>
      <PageHeader eyebrow="Guests & families" title="Guest list" subtitle="Organise guests by family, friends and colleagues. Import from CSV, export for the caterer, and track plus-ones." />
      {guests.some((g) => g.isDemo) && <ClearDemo />}
      <GuestManager guests={guests.map(toGuestDTO)} tools />
    </>
  );
}
