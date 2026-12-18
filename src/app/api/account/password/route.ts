import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { parseBody } from "@/lib/api";
import { prisma } from "@/lib/db";
import { SESSION_COOKIE, sessionCookieOptions, signSession } from "@/lib/session";
import { passwordChange } from "@/lib/validators";

export async function POST(req: Request) {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  if (me.impersonator) return NextResponse.json({ error: "You can’t change a client’s password while viewing as them." }, { status: 403 });
  const parsed = await parseBody(req, passwordChange);
  if ("error" in parsed) return parsed.error;
  const user = await prisma.user.findUniqueOrThrow({ where: { id: me.id } });
  if (!(await bcrypt.compare(parsed.data.current, user.passwordHash))) {
    return NextResponse.json({ error: "Your current password is incorrect.", fields: { current: "Incorrect password" } }, { status: 422 });
  }
  await prisma.user.update({ where: { id: me.id }, data: { passwordHash: await bcrypt.hash(parsed.data.next, 11), passwordChangedAt: new Date() } });
  // Other devices are signed out; this browser gets a fresh session.
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, await signSession(me.id), sessionCookieOptions);
  return res;
}
