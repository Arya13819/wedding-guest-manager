import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { parseBody } from "@/lib/api";
import { prisma } from "@/lib/db";
import { SESSION_COOKIE, sessionCookieOptions, signSession } from "@/lib/session";

const schema = z.object({ email: z.string().trim().toLowerCase().email("Enter a valid email"), password: z.string().min(1, "Enter your password") });

// Small in-memory throttle: 6 failures per 15 minutes per email+IP.
const attempts = new Map<string, { count: number; reset: number }>();
const DUMMY_HASH = "$2a$10$CwTycUXWue0Thq9StjUM0uJ8.Q5C3b7r1o9r8tYbZ1nE9cD0zQe6S";

export async function POST(req: Request) {
  const parsed = await parseBody(req, schema);
  if ("error" in parsed) return parsed.error;
  const { email, password } = parsed.data;

  const key = `${email}|${req.headers.get("x-forwarded-for") ?? "local"}`;
  const now = Date.now();
  const entry = attempts.get(key);
  if (entry && entry.reset > now && entry.count >= 6) {
    return NextResponse.json({ error: "Too many attempts. Try again in a few minutes." }, { status: 429 });
  }

  const user = await prisma.user.findUnique({ where: { email } });
  const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (user && ok && !user.active) {
    return NextResponse.json({ error: "This account has been suspended. Please contact your account manager." }, { status: 403 });
  }
  if (!user || !ok) {
    attempts.set(key, { count: (entry && entry.reset > now ? entry.count : 0) + 1, reset: entry && entry.reset > now ? entry.reset : now + 15 * 60_000 });
    return NextResponse.json({ error: "Incorrect email or password." }, { status: 401 });
  }
  attempts.delete(key);

  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  const res = NextResponse.json({ ok: true, role: user.role });
  res.cookies.set(SESSION_COOKIE, await signSession(user.id), sessionCookieOptions);
  return res;
}
