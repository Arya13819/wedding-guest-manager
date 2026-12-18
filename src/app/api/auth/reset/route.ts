import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { parseBody, serverError } from "@/lib/api";
import { audit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { SESSION_COOKIE, sessionCookieOptions, signSession } from "@/lib/session";
import { consumeToken } from "@/lib/tokens";

const schema = z.object({
  token: z.string().min(1, "This link is incomplete.").max(200),
  password: z.string().min(8, "Password must be at least 8 characters").max(100),
});

const REASON = {
  invalid: "This reset link isn’t valid. Please ask for a new one.",
  expired: "This reset link has expired. Please ask for a new one.",
  used: "This reset link has already been used. Please ask for a new one.",
} as const;

/** Sets a new password from an emailed link, signs the user out elsewhere and in here. */
export async function POST(req: Request) {
  const parsed = await parseBody(req, schema);
  if ("error" in parsed) return parsed.error;

  const used = await consumeToken(parsed.data.token, "RESET_PASSWORD");
  if (!used.ok) return NextResponse.json({ error: REASON[used.reason] }, { status: 400 });

  try {
    const user = await prisma.user.findUniqueOrThrow({ where: { id: used.userId } });
    if (!user.active) return NextResponse.json({ error: "This account has been suspended. Please contact your account manager." }, { status: 403 });
    const now = new Date();
    await prisma.user.update({
      where: { id: user.id },
      // Getting the email proves the address belongs to them.
      data: { passwordHash: await bcrypt.hash(parsed.data.password, 11), passwordChangedAt: now, emailVerifiedAt: user.emailVerifiedAt ?? now, lastLoginAt: now },
    });
    await audit({ id: user.id, name: user.name }, "account.password_reset", user.id, "by email link");

    const res = NextResponse.json({ ok: true, role: user.role });
    res.cookies.set(SESSION_COOKIE, await signSession(user.id), sessionCookieOptions);
    return res;
  } catch (e) {
    return serverError(e);
  }
}
