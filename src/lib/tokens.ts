import type { TokenKind } from "@prisma/client";
import { createHash, randomBytes } from "node:crypto";
import { prisma } from "./db";

/** How long each kind of email link works. */
export const TOKEN_TTL_MS: Record<TokenKind, number> = { VERIFY_EMAIL: 48 * 3600_000, RESET_PASSWORD: 3600_000 };
/** At most this many links of one kind per user per hour (stops email bombing). */
export const TOKENS_PER_HOUR = 3;

export const hashToken = (raw: string) => createHash("sha256").update(raw).digest("hex");

export type TokenCheck = "ok" | "invalid" | "expired" | "used";
export function checkToken(row: { kind: TokenKind; expiresAt: Date; usedAt: Date | null } | null, kind: TokenKind, now = Date.now()): TokenCheck {
  if (!row || row.kind !== kind) return "invalid";
  if (row.usedAt) return "used";
  if (row.expiresAt.getTime() <= now) return "expired";
  return "ok";
}

/** Too many links of this kind sent to this user in the last hour? */
export async function tokenRateLimited(userId: string, kind: TokenKind) {
  const recent = await prisma.authToken.count({ where: { userId, kind, createdAt: { gt: new Date(Date.now() - 3600_000) } } });
  return recent >= TOKENS_PER_HOUR;
}

/** Creates a new link token and returns the raw value (only its hash is stored). Older unused ones of the same kind stop working. */
export async function issueToken(userId: string, kind: TokenKind) {
  const raw = randomBytes(32).toString("base64url");
  const now = new Date();
  await prisma.$transaction([
    prisma.authToken.updateMany({ where: { userId, kind, usedAt: null }, data: { usedAt: now } }),
    prisma.authToken.create({ data: { userId, kind, tokenHash: hashToken(raw), expiresAt: new Date(now.getTime() + TOKEN_TTL_MS[kind]) } }),
  ]);
  return raw;
}

/** Looks a token up without using it (to show "link expired" before the form is filled in). */
export async function peekToken(raw: string, kind: TokenKind) {
  const row = raw ? await prisma.authToken.findUnique({ where: { tokenHash: hashToken(raw) } }) : null;
  return { check: checkToken(row, kind), userId: row?.userId ?? null };
}

/** Uses a token exactly once. Returns the user id, or why it can't be used. */
export async function consumeToken(raw: string, kind: TokenKind): Promise<{ ok: true; userId: string } | { ok: false; reason: Exclude<TokenCheck, "ok"> }> {
  if (!raw) return { ok: false, reason: "invalid" };
  const row = await prisma.authToken.findUnique({ where: { tokenHash: hashToken(raw) } });
  const check = checkToken(row, kind);
  if (check !== "ok") return { ok: false, reason: check };
  // Claim it atomically so two clicks can't both use it.
  const claimed = await prisma.authToken.updateMany({ where: { id: row!.id, usedAt: null }, data: { usedAt: new Date() } });
  if (claimed.count !== 1) return { ok: false, reason: "used" };
  return { ok: true, userId: row!.userId };
}
