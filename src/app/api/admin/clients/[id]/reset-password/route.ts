import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { apiAdmin } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { generatePassword } from "@/lib/plans";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const ctx = await apiAdmin();
  if ("error" in ctx) return ctx.error;
  const { id } = await params;
  const target = await prisma.user.findUnique({ where: { id } });
  if (!target || target.role === "SUPER_ADMIN") return NextResponse.json({ error: "Client not found." }, { status: 404 });
  const password = generatePassword();
  await prisma.user.update({ where: { id }, data: { passwordHash: await bcrypt.hash(password, 11), passwordChangedAt: new Date() } }); // signs the client out everywhere
  await audit(ctx.user, "client.reset_password", id);
  return NextResponse.json({ password });
}
