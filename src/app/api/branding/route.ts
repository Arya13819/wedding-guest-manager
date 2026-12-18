import { NextResponse } from "next/server";
import { apiWedding } from "@/lib/auth";
import { parseBody, serverError } from "@/lib/api";
import { audit } from "@/lib/audit";
import { normalizeWebsite, showsBrandingPage } from "@/lib/branding";
import { prisma } from "@/lib/db";
import { brandingInput } from "@/lib/validators";

/** Saves the planner's brand details, and whether the current wedding shows them. */
export async function PATCH(req: Request) {
  const ctx = await apiWedding();
  if (ctx.error) return ctx.error;
  const { user, wedding } = ctx;
  const plans = (await prisma.wedding.findMany({ where: { ownerId: user.id }, select: { plan: true } })).map((w) => w.plan);
  if (!showsBrandingPage(user.accountType, plans)) return NextResponse.json({ error: "Branding is available on the Agency plan." }, { status: 403 });

  const parsed = await parseBody(req, brandingInput);
  if ("error" in parsed) return parsed.error;
  const { showBranding, brandWebsite, ...brand } = parsed.data;

  const data: Record<string, string> = { ...brand };
  if (brandWebsite !== undefined) {
    const href = normalizeWebsite(brandWebsite);
    if (href === null) return NextResponse.json({ error: "Enter a website like mehtaevents.in or an Instagram handle like @mehtaevents.", fields: { brandWebsite: "Not a valid website" } }, { status: 422 });
    data.brandWebsite = href;
  }
  try {
    if (Object.keys(data).length) await prisma.user.update({ where: { id: user.id }, data });
    if (showBranding !== undefined) await prisma.wedding.update({ where: { id: wedding.id }, data: { showBranding } });
    await audit(user.impersonator ?? user, "branding.update", user.id, [...Object.keys(data), ...(showBranding !== undefined ? [`showBranding=${showBranding}`] : [])].join(", "));
    return NextResponse.json({ ok: true, brandWebsite: data.brandWebsite });
  } catch (e) {
    return serverError(e);
  }
}
