import { NextResponse } from "next/server";
import { apiWedding } from "@/lib/auth";
import { parseBody } from "@/lib/api";
import { prisma } from "@/lib/db";
import { eventInput } from "@/lib/validators";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  const ctx = await apiWedding({ write: true });
  if ("error" in ctx) return ctx.error;
  const { id } = await params;
  const parsed = await parseBody(req, eventInput);
  if ("error" in parsed) return parsed.error;
  const { count } = await prisma.event.updateMany({ where: { id, weddingId: ctx.wedding.id }, data: parsed.data });
  if (!count) return NextResponse.json({ error: "Event not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const ctx = await apiWedding({ write: true });
  if ("error" in ctx) return ctx.error;
  const { id } = await params;
  const { count } = await prisma.event.deleteMany({ where: { id, weddingId: ctx.wedding.id } });
  if (!count) return NextResponse.json({ error: "Event not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
