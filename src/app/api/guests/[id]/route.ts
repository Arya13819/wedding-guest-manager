import { NextResponse } from "next/server";
import { apiWedding } from "@/lib/auth";
import { parseBody, serverError } from "@/lib/api";
import { prisma } from "@/lib/db";
import { maxAttendees } from "@/lib/rsvp";
import { guestPatch } from "@/lib/validators";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  const ctx = await apiWedding({ write: true });
  if ("error" in ctx) return ctx.error;
  const { id } = await params;
  const existing = await prisma.guest.findFirst({ where: { id, weddingId: ctx.wedding.id } });
  if (!existing) return NextResponse.json({ error: "Guest not found." }, { status: 404 });

  const parsed = await parseBody(req, guestPatch);
  if ("error" in parsed) return parsed.error;
  const d = parsed.data;

  const next = { ...existing, ...d };
  const data: Record<string, unknown> = { ...d };

  if (d.rsvpStatus || d.attendees !== undefined) {
    const status = d.rsvpStatus ?? existing.rsvpStatus;
    if (status === "CONFIRMED") {
      const max = maxAttendees(next);
      const n = d.attendees ?? (existing.attendees || 1);
      if (n < 1 || n > max) return NextResponse.json({ error: `Attendees must be between 1 and ${max}.` }, { status: 422 });
      data.attendees = n;
    } else {
      data.attendees = 0;
      data.foodPreference = null;
      data.dietaryNotes = "";
    }
    if (d.rsvpStatus && d.rsvpStatus !== "PENDING") data.respondedAt = new Date();
    if (d.rsvpStatus === "PENDING") data.respondedAt = null;
  }
  if (d.invitationStatus === "SENT") data.invitedAt = existing.invitedAt ?? new Date();
  if (d.invitationStatus === "NOT_SENT") { data.invitedAt = null; data.viewedAt = null; }
  if (d.invitedCount !== undefined && existing.rsvpStatus === "CONFIRMED" && existing.attendees > maxAttendees(next)) {
    data.attendees = maxAttendees(next);
  }

  try {
    const guest = await prisma.$transaction(async (tx) => {
      const g = await tx.guest.update({ where: { id }, data });
      if (g.rsvpStatus !== existing.rsvpStatus || g.attendees !== existing.attendees) {
        if (g.rsvpStatus !== "PENDING") {
          await tx.rsvpActivity.create({ data: { guestId: id, status: g.rsvpStatus, attendees: g.attendees, source: "organizer" } });
        }
      }
      return g;
    });
    return NextResponse.json({ guest });
  } catch (e) {
    return serverError(e);
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const ctx = await apiWedding({ write: true });
  if ("error" in ctx) return ctx.error;
  const { id } = await params;
  const { count } = await prisma.guest.deleteMany({ where: { id, weddingId: ctx.wedding.id } });
  if (!count) return NextResponse.json({ error: "Guest not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
