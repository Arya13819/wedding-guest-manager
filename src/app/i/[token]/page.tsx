import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { brandingVisible, logoUrl, websiteLabel } from "@/lib/branding";
import { prisma } from "@/lib/db";
import { fmtDate, fmtTime, fmtWeekday } from "@/lib/format";
import { Invitation } from "./invitation";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "You're invited", robots: { index: false, follow: false } };

export default async function InvitePage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ preview?: string }> }) {
  const { token } = await params;
  const { preview } = await searchParams;
  const guest = await prisma.guest.findUnique({
    where: { token },
    include: {
      wedding: {
        include: {
          events: { orderBy: { startsAt: "asc" } },
          owner: { select: { id: true, agencyUntil: true, brandName: true, brandTagline: true, brandPhone: true, brandWebsite: true, brandLogoAt: true } },
        },
      },
    },
  });
  if (!guest) notFound();

  // Record the first time a real guest opens their link (not organizer previews).
  const isOrganizer = preview === "1" || !!(await getCurrentUser());
  if (!isOrganizer && guest.invitationStatus !== "VIEWED") {
    await prisma.guest.update({ where: { id: guest.id }, data: { invitationStatus: "VIEWED", viewedAt: new Date(), invitedAt: guest.invitedAt ?? new Date() } });
  }

  const w = guest.wedding;
  const o = w.owner;
  const brand = brandingVisible(w, o)
    ? { name: o.brandName, tagline: o.brandTagline, phone: o.brandPhone, website: o.brandWebsite, websiteLabel: o.brandWebsite ? websiteLabel(o.brandWebsite) : "", logo: logoUrl(o.id, o.brandLogoAt) }
    : null;
  return (
    <Invitation
      brand={brand}
      token={token}
      readOnly={isOrganizer}
      guest={{
        name: guest.name, phone: guest.phone, email: guest.email, invitedCount: guest.invitedCount, plusOneAllowed: guest.plusOneAllowed,
        rsvpStatus: guest.rsvpStatus, attendees: guest.attendees, foodPreference: guest.foodPreference, dietaryNotes: guest.dietaryNotes,
      }}
      wedding={{
        partnerOne: w.partnerOne, partnerTwo: w.partnerTwo, weekday: fmtWeekday(w.weddingDate), date: fmtDate(w.weddingDate), time: fmtTime(w.weddingDate),
        venue: w.venue, city: w.city, blessing: w.blessing, message: w.message, deadline: w.rsvpDeadline ? fmtDate(w.rsvpDeadline) : null,
        deadlinePassed: !!w.rsvpDeadline && w.rsvpDeadline.getTime() < Date.now(),
      }}
      events={w.events.map((e) => ({ id: e.id, title: e.title, weekday: fmtWeekday(e.startsAt), date: fmtDate(e.startsAt), time: fmtTime(e.startsAt), venue: e.venue, description: e.description, dressCode: e.dressCode }))}
    />
  );
}
