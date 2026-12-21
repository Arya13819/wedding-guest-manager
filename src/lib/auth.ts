import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { prisma } from "./db";
import { LOCK_MESSAGE, lockReason } from "./plans";
import { SESSION_COOKIE, WEDDING_COOKIE, readSession, sessionStillValid } from "./session";

export async function getCurrentUser() {
  const store = await cookies();
  const session = await readSession(store.get(SESSION_COOKIE)?.value);
  if (!session) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.uid },
    select: {
      id: true, name: true, email: true, phone: true, role: true, accountType: true, weddingLimit: true, active: true, agencyUntil: true,
      source: true, emailVerifiedAt: true, passwordChangedAt: true,
    },
  });
  if (!user || !user.active) return null;
  // A support session (adm) is tied to the admin's login, not the client's password.
  if (!session.adm && !sessionStillValid(session.iat, user.passwordChangedAt)) return null;

  let impersonator: { id: string; name: string } | null = null;
  if (session.adm) {
    // An impersonation token is only honoured while the acting user is still an active super admin.
    const admin = await prisma.user.findUnique({ where: { id: session.adm }, select: { id: true, name: true, role: true, active: true, passwordChangedAt: true } });
    if (!admin || !admin.active || admin.role !== "SUPER_ADMIN") return null;
    if (!sessionStillValid(session.iat, admin.passwordChangedAt)) return null;
    impersonator = { id: admin.id, name: admin.name };
  }
  return { ...user, impersonator, needsVerification: needsEmailVerification(user) };
}

/** Self-signed-up accounts must confirm their email before paying. Admin-created accounts don't. */
export const needsEmailVerification = (u: { source: string; emailVerifiedAt: Date | null }) => u.source === "signup" && !u.emailVerifiedAt;

/** The wedding the user is currently working on (cookie choice, validated against ownership). */
async function resolveWedding(userId: string) {
  const store = await cookies();
  const weddings = await prisma.wedding.findMany({ where: { ownerId: userId }, orderBy: { createdAt: "asc" } });
  if (!weddings.length) return { wedding: null, weddings };
  const chosen = store.get(WEDDING_COOKIE)?.value;
  return { wedding: weddings.find((w) => w.id === chosen) ?? weddings[0], weddings };
}

/** For server components/pages: redirects to login when signed out. */
export async function requireWedding() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { wedding, weddings } = await resolveWedding(user.id);
  if (!wedding) redirect(user.role === "SUPER_ADMIN" && !user.impersonator ? "/admin" : "/no-wedding");
  const lock = lockReason(wedding, user);
  return { user, wedding, weddings, lock, expired: lock !== null };
}

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user || user.role !== "SUPER_ADMIN" || user.impersonator) redirect(user ? "/dashboard" : "/login");
  return user;
}

/** For API routes: returns the wedding or an error response. Writes are blocked on read-only weddings. */
export async function apiWedding(opts: { write?: boolean } = {}) {
  const user = await getCurrentUser();
  if (!user) return { error: NextResponse.json({ error: "Please sign in." }, { status: 401 }) } as const;
  const { wedding } = await resolveWedding(user.id);
  if (!wedding) return { error: NextResponse.json({ error: "No wedding found for this account." }, { status: 404 }) } as const;
  const lock = opts.write ? lockReason(wedding, user) : null;
  if (lock) return { error: NextResponse.json({ error: LOCK_MESSAGE[lock] }, { status: 403 }) } as const;
  return { user, wedding } as const;
}

export async function apiAdmin() {
  const user = await getCurrentUser();
  if (!user) return { error: NextResponse.json({ error: "Please sign in." }, { status: 401 }) } as const;
  if (user.role !== "SUPER_ADMIN" || user.impersonator) return { error: NextResponse.json({ error: "Not allowed." }, { status: 403 }) } as const;
  return { user } as const;
}
