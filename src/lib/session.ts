import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "wgm_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

function key() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) throw new Error("AUTH_SECRET must be set (16+ characters)");
  return new TextEncoder().encode(secret);
}

/** `adminId` is set while a super admin is viewing as a client (impersonation). */
export async function signSession(userId: string, adminId?: string, ttlSeconds = MAX_AGE_SECONDS) {
  return new SignJWT(adminId ? { uid: userId, adm: adminId } : { uid: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${ttlSeconds}s`)
    .sign(key());
}

export async function readSession(token: string | undefined): Promise<{ uid: string; adm?: string } | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    if (typeof payload.uid !== "string") return null;
    return { uid: payload.uid, adm: typeof payload.adm === "string" ? payload.adm : undefined };
  } catch {
    return null;
  }
}

export async function verifySession(token: string | undefined): Promise<string | null> {
  return (await readSession(token))?.uid ?? null;
}

export const WEDDING_COOKIE = "wgm_wedding";

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: MAX_AGE_SECONDS,
};
