import { NextResponse } from "next/server";
import { apiWedding } from "@/lib/auth";
import { parseBody } from "@/lib/api";
import { prisma } from "@/lib/db";
import { reminderInput } from "@/lib/validators";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  const ctx = await apiWedding({ write: true });
  if ("error" in ctx) return ctx.error;
  const { id } = await params;
  const parsed = await parseBody(req, reminderInput);
  if ("error" in parsed) return parsed.error;
  const { count } = await prisma.reminder.updateMany({ where: { id, weddingId: ctx.wedding.id }, data: parsed.data });
  if (!count) return NextResponse.json({ error: "Reminder not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const ctx = await apiWedding({ write: true });
  if ("error" in ctx) return ctx.error;
  const { id } = await params;
  const { count } = await prisma.reminder.deleteMany({ where: { id, weddingId: ctx.wedding.id } });
  if (!count) return NextResponse.json({ error: "Reminder not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
