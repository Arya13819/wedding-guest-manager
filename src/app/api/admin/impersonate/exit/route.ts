import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE, WEDDING_COOKIE, readSession, sessionCookieOptions, signSession } from "@/lib/session";

export async function POST() {
  const store = await cookies();
  const session = await readSession(store.get(SESSION_COOKIE)?.value);
  if (!session?.adm) return NextResponse.json({ error: "Not impersonating." }, { status: 400 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, await signSession(session.adm), sessionCookieOptions);
  res.cookies.set(WEDDING_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}
