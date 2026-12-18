import { after, NextResponse } from "next/server";
import { z } from "zod";
import { sendResetEmail } from "@/lib/account-mail";
import { parseBody } from "@/lib/api";
import { prisma } from "@/lib/db";
import { tokenRateLimited } from "@/lib/tokens";

const schema = z.object({ email: z.string().trim().toLowerCase().email("Enter a valid email address") });

// Per-IP throttle (in memory, per instance).
const hits = new Map<string, number[]>();
const WINDOW = 15 * 60_000;
const MAX = 5;

/**
 * Emails a password-reset link. The answer is the same whether or not the account exists,
 * so this can't be used to find out who has an account.
 */
export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  if (recent.length >= MAX) return NextResponse.json({ error: "Too many requests. Please try again in a few minutes." }, { status: 429 });
  hits.set(ip, [...recent, now]);

  const parsed = await parseBody(req, schema);
  if ("error" in parsed) return parsed.error;

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email }, select: { id: true, name: true, email: true, active: true } });
  if (user?.active) {
    // After the response, so the reply takes the same time whether or not the account exists.
    after(async () => {
      if (!(await tokenRateLimited(user.id, "RESET_PASSWORD"))) await sendResetEmail(user);
    });
  }
  return NextResponse.json({ ok: true });
}
