import { NextResponse } from "next/server";
import { z } from "zod";
import { apiAdmin } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { parseBody } from "@/lib/api";
import { prisma } from "@/lib/db";
import { defaultExpiry, PLAN_GUEST_LIMIT } from "@/lib/plans";
import { newWeddingInput } from "@/lib/validators";

const schema = newWeddingInput.extend({ plan: z.enum(["TRIAL", "STARTER", "PREMIUM", "AGENCY"]).default("TRIAL"), guestLimit: z.coerce.number().int().min(1).max(5000).optional() });

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const ctx = await apiAdmin();
  if ("error" in ctx) return ctx.error;
  const { id } = await params;
  const owner = await prisma.user.findUnique({ where: { id }, include: { _count: { select: { weddings: true } } } });
  if (!owner || owner.role === "SUPER_ADMIN") return NextResponse.json({ error: "Client not found." }, { status: 404 });
  if (owner._count.weddings >= owner.weddingLimit) {
    return NextResponse.json({ error: `This client is at their wedding limit (${owner.weddingLimit}). Raise the limit first.` }, { status: 422 });
  }
  const parsed = await parseBody(req, schema);
  if ("error" in parsed) return parsed.error;
  const d = parsed.data;
  const wedding = await prisma.wedding.create({ data: { ...d, ownerId: id, guestLimit: d.guestLimit ?? PLAN_GUEST_LIMIT[d.plan], expiresAt: defaultExpiry(d.weddingDate) } });
  await audit(ctx.user, "wedding.create", id, `${d.partnerOne} & ${d.partnerTwo}, plan ${d.plan}`);
  return NextResponse.json({ wedding }, { status: 201 });
}
