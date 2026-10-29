import { NextResponse } from "next/server";
import { apiAdmin } from "@/lib/auth";
import { parseBody } from "@/lib/api";
import { prisma } from "@/lib/db";
import { leadPatch } from "@/lib/validators";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  const ctx = await apiAdmin();
  if ("error" in ctx) return ctx.error;
  const { id } = await params;
  const parsed = await parseBody(req, leadPatch);
  if ("error" in parsed) return parsed.error;
  const exists = await prisma.lead.findUnique({ where: { id }, select: { id: true } });
  if (!exists) return NextResponse.json({ error: "Lead not found." }, { status: 404 });
  await prisma.lead.update({ where: { id }, data: parsed.data });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const ctx = await apiAdmin();
  if ("error" in ctx) return ctx.error;
  const { id } = await params;
  await prisma.lead.deleteMany({ where: { id } });
  return NextResponse.json({ ok: true });
}
