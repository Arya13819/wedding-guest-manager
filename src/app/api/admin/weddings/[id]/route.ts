import { NextResponse } from "next/server";
import { apiAdmin } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { parseBody } from "@/lib/api";
import { prisma } from "@/lib/db";
import { PLAN_GUEST_LIMIT } from "@/lib/plans";
import { adminWeddingPatch } from "@/lib/validators";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  const ctx = await apiAdmin();
  if ("error" in ctx) return ctx.error;
  const { id } = await params;
  const wedding = await prisma.wedding.findUnique({ where: { id } });
  if (!wedding) return NextResponse.json({ error: "Wedding not found." }, { status: 404 });
  const parsed = await parseBody(req, adminWeddingPatch);
  if ("error" in parsed) return parsed.error;
  const d = { ...parsed.data };
  // Changing the plan without an explicit limit applies that plan's default limit.
  if (d.plan && d.plan !== wedding.plan && d.guestLimit === undefined) d.guestLimit = PLAN_GUEST_LIMIT[d.plan];
  if (d.guestLimit !== undefined) {
    const used = await prisma.guest.count({ where: { weddingId: id, isDemo: false } });
    if (d.guestLimit < used) return NextResponse.json({ error: `This wedding already has ${used} guests; the limit can’t be lower.`, fields: { guestLimit: "Below current usage" } }, { status: 422 });
  }
  await prisma.wedding.update({ where: { id }, data: d });
  await audit(ctx.user, "wedding.update", wedding.ownerId, `${wedding.partnerOne} & ${wedding.partnerTwo}: ${JSON.stringify(d)}`);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const ctx = await apiAdmin();
  if ("error" in ctx) return ctx.error;
  const { id } = await params;
  const wedding = await prisma.wedding.findUnique({ where: { id } });
  if (!wedding) return NextResponse.json({ error: "Wedding not found." }, { status: 404 });
  await audit(ctx.user, "wedding.delete", wedding.ownerId, `${wedding.partnerOne} & ${wedding.partnerTwo}`);
  await prisma.wedding.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
