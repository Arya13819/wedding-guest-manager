import { NextResponse } from "next/server";
import { apiAdmin } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { parseBody } from "@/lib/api";
import { prisma } from "@/lib/db";
import { clientPatch } from "@/lib/validators";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  const ctx = await apiAdmin();
  if ("error" in ctx) return ctx.error;
  const { id } = await params;
  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) return NextResponse.json({ error: "Client not found." }, { status: 404 });
  if (target.role === "SUPER_ADMIN") return NextResponse.json({ error: "Admin accounts can’t be edited here." }, { status: 403 });
  const parsed = await parseBody(req, clientPatch);
  if ("error" in parsed) return parsed.error;

  const owned = await prisma.wedding.count({ where: { ownerId: id } });
  if (parsed.data.weddingLimit !== undefined && parsed.data.weddingLimit < owned) {
    return NextResponse.json({ error: `This client already has ${owned} weddings; the limit can’t be lower.` }, { status: 422 });
  }
  const updated = await prisma.user.update({ where: { id }, data: parsed.data });
  if (parsed.data.active !== undefined && parsed.data.active !== target.active) {
    await audit(ctx.user, parsed.data.active ? "client.reactivate" : "client.suspend", id);
  } else {
    await audit(ctx.user, "client.update", id, Object.keys(parsed.data).join(", "));
  }
  return NextResponse.json({ ok: true, active: updated.active });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const ctx = await apiAdmin();
  if ("error" in ctx) return ctx.error;
  const { id } = await params;
  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) return NextResponse.json({ error: "Client not found." }, { status: 404 });
  if (target.role === "SUPER_ADMIN") return NextResponse.json({ error: "Admin accounts can’t be deleted." }, { status: 403 });
  await audit(ctx.user, "client.delete", null, `${target.email} (${target.name})`);
  await prisma.user.delete({ where: { id } }); // cascades to weddings, guests, reminders
  return NextResponse.json({ ok: true });
}
