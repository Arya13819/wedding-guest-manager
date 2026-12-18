import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { parseBody, serverError } from "@/lib/api";
import { sendVerificationEmail } from "@/lib/account-mail";
import { audit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { defaultExpiry, PLAN_GUEST_LIMIT } from "@/lib/plans";
import { SESSION_COOKIE, sessionCookieOptions, signSession, WEDDING_COOKIE } from "@/lib/session";
import { signupInput } from "@/lib/validators";

// Per-IP throttle (in memory, per instance): 5 sign-ups an hour.
const hits = new Map<string, number[]>();
const WINDOW = 60 * 60_000;
const MAX = 5;

/** Public self sign-up. Creates the account and a Trial wedding, then signs the user in. */
export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  if (recent.length >= MAX) return NextResponse.json({ error: "Too many sign-ups from this network. Please try again later." }, { status: 429 });

  const parsed = await parseBody(req, signupInput);
  if ("error" in parsed) return parsed.error;
  const { website, plan, wedding, password, ...profile } = parsed.data;
  if (website) return NextResponse.json({ ok: true, next: "/" }); // bot: pretend success, store nothing
  hits.set(ip, [...recent, now]);

  if (await prisma.user.findUnique({ where: { email: profile.email } })) {
    return NextResponse.json({ error: "An account with this email already exists.", fields: { email: "Already registered. Sign in instead." } }, { status: 409 });
  }
  try {
    const user = await prisma.user.create({
      data: {
        ...profile,
        passwordHash: await bcrypt.hash(password, 11),
        weddingLimit: 1,
        source: "signup",
        lastLoginAt: new Date(),
        weddings: { create: { ...wedding, plan: "TRIAL", guestLimit: PLAN_GUEST_LIMIT.TRIAL, expiresAt: defaultExpiry(wedding.weddingDate) } },
      },
      include: { weddings: { select: { id: true } } },
    });
    await audit({ id: user.id, name: user.name }, "client.signup", user.id, `${user.accountType}${plan ? `, wants ${plan}` : ""}`);
    await sendVerificationEmail(user);

    const res = NextResponse.json({ ok: true, next: plan ? `/billing?plan=${plan}` : "/dashboard" }, { status: 201 });
    res.cookies.set(SESSION_COOKIE, await signSession(user.id), sessionCookieOptions);
    res.cookies.set(WEDDING_COOKIE, user.weddings[0].id, { path: "/", httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 365 });
    return res;
  } catch (e) {
    return serverError(e);
  }
}
