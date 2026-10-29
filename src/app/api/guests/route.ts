import { NextResponse } from "next/server";
import { apiWedding } from "@/lib/auth";
import { parseBody, serverError } from "@/lib/api";
import { prisma } from "@/lib/db";
import { checkGuestCapacity } from "@/lib/plans";
import { guestInput } from "@/lib/validators";

export async function GET() {
  const ctx = await apiWedding();
  if ("error" in ctx) return ctx.error;
  const guests = await prisma.guest.findMany({ where: { weddingId: ctx.wedding.id }, orderBy: { createdAt: "desc" } });
  return NextResponse.json({ guests });
}

export async function POST(req: Request) {
  const ctx = await apiWedding({ write: true });
  if ("error" in ctx) return ctx.error;
  const parsed = await parseBody(req, guestInput);
  if ("error" in parsed) return parsed.error;
  const used = await prisma.guest.count({ where: { weddingId: ctx.wedding.id, isDemo: false } });
  const cap = checkGuestCapacity(used, ctx.wedding.guestLimit);
  if (!cap.ok) return NextResponse.json({ error: cap.error }, { status: 403 });
  try {
    const guest = await prisma.guest.create({ data: { ...parsed.data, weddingId: ctx.wedding.id } });
    return NextResponse.json({ guest }, { status: 201 });
  } catch (e) {
    return serverError(e);
  }
}
