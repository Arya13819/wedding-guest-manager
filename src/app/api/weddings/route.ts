import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { parseBody } from "@/lib/api";
import { prisma } from "@/lib/db";
import { planForNewWedding } from "@/lib/billing";
import { defaultExpiry, PLAN_GUEST_LIMIT } from "@/lib/plans";
import { WEDDING_COOKIE } from "@/lib/session";
import { newWeddingInput } from "@/lib/validators";

/** A client adds another wedding to their account, up to the limit the admin set. */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  const parsed = await parseBody(req, newWeddingInput);
  if ("error" in parsed) return parsed.error;

  const owned = await prisma.wedding.count({ where: { ownerId: user.id } });
  if (owned >= user.weddingLimit) {
    return NextResponse.json({ error: `Your account includes ${user.weddingLimit} wedding${user.weddingLimit === 1 ? "" : "s"}. Contact your account manager to add more.` }, { status: 403 });
  }
  const plan = planForNewWedding(user.agencyUntil);
  const wedding = await prisma.wedding.create({
    data: { ...parsed.data, ownerId: user.id, plan, guestLimit: PLAN_GUEST_LIMIT[plan], expiresAt: defaultExpiry(parsed.data.weddingDate) },
  });
  const res = NextResponse.json({ wedding }, { status: 201 });
  res.cookies.set(WEDDING_COOKIE, wedding.id, { path: "/", httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 365 });
  return res;
}
