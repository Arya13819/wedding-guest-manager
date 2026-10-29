import { NextResponse } from "next/server";
import { z } from "zod";
import { apiAdmin } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { parseBody } from "@/lib/api";
import { prisma } from "@/lib/db";
import { SESSION_COOKIE, WEDDING_COOKIE, sessionCookieOptions, signSession } from "@/lib/session";

/** Lets a super admin view the app exactly as a client sees it (2-hour session, audited). */
export async function POST(req: Request) {
  const ctx = await apiAdmin();
  if ("error" in ctx) return ctx.error;
  const parsed = await parseBody(req, z.object({ userId: z.string().min(1), weddingId: z.string().optional() }));
  if ("error" in parsed) return parsed.error;
  const target = await prisma.user.findUnique({ where: { id: parsed.data.userId } });
  if (!target || target.role === "SUPER_ADMIN") return NextResponse.json({ error: "Client not found." }, { status: 404 });
  if (!target.active) return NextResponse.json({ error: "This account is suspended. Reactivate it first." }, { status: 422 });

  await audit(ctx.user, "client.impersonate", target.id);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, await signSession(target.id, ctx.user.id, 2 * 60 * 60), { ...sessionCookieOptions, maxAge: 2 * 60 * 60 });
  if (parsed.data.weddingId) res.cookies.set(WEDDING_COOKIE, parsed.data.weddingId, { path: "/", httpOnly: true, sameSite: "lax" });
  else res.cookies.set(WEDDING_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}
