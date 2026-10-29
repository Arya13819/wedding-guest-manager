import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { parseBody } from "@/lib/api";
import { prisma } from "@/lib/db";
import { WEDDING_COOKIE } from "@/lib/session";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  const parsed = await parseBody(req, z.object({ id: z.string().min(1) }));
  if ("error" in parsed) return parsed.error;
  const owned = await prisma.wedding.findFirst({ where: { id: parsed.data.id, ownerId: user.id }, select: { id: true } });
  if (!owned) return NextResponse.json({ error: "Wedding not found." }, { status: 404 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(WEDDING_COOKIE, owned.id, { path: "/", httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 365 });
  return res;
}
