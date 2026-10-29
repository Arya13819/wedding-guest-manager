import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { apiAdmin } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { parseBody, serverError } from "@/lib/api";
import { prisma } from "@/lib/db";
import { defaultExpiry, generatePassword, PLAN_GUEST_LIMIT } from "@/lib/plans";
import { clientInput } from "@/lib/validators";

export async function POST(req: Request) {
  const ctx = await apiAdmin();
  if ("error" in ctx) return ctx.error;
  const parsed = await parseBody(req, clientInput);
  if ("error" in parsed) return parsed.error;
  const { wedding, password: given, weddingLimit, ...profile } = parsed.data;

  if (await prisma.user.findUnique({ where: { email: profile.email } })) {
    return NextResponse.json({ error: "A client with this email already exists.", fields: { email: "Email already in use" } }, { status: 409 });
  }
  const password = given || generatePassword();
  try {
    const client = await prisma.user.create({
      data: {
        ...profile,
        passwordHash: await bcrypt.hash(password, 11),
        weddingLimit: weddingLimit ?? (profile.accountType === "PLANNER" ? 10 : 1),
        ...(wedding && {
          weddings: { create: { ...wedding, guestLimit: wedding.guestLimit ?? PLAN_GUEST_LIMIT[wedding.plan], expiresAt: defaultExpiry(wedding.weddingDate) } },
        }),
      },
    });
    await audit(ctx.user, "client.create", client.id, `${client.accountType}${wedding ? `, plan ${wedding.plan}` : ""}`);
    // The temporary password is returned once and never stored in plain text.
    return NextResponse.json({ client: { id: client.id, email: client.email }, password }, { status: 201 });
  } catch (e) {
    return serverError(e);
  }
}
