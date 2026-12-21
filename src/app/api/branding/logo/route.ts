import { NextResponse } from "next/server";
import { apiWedding } from "@/lib/auth";
import { serverError } from "@/lib/api";
import { detectImageType, logoUrl, MAX_LOGO_BYTES, showsBrandingPage } from "@/lib/branding";
import { prisma } from "@/lib/db";

async function allowed() {
  const ctx = await apiWedding();
  if (ctx.error) return { error: ctx.error } as const;
  const plans = (await prisma.wedding.findMany({ where: { ownerId: ctx.user.id }, select: { plan: true } })).map((w) => w.plan);
  if (!showsBrandingPage(ctx.user.accountType, plans)) return { error: NextResponse.json({ error: "Branding is available on the Agency plan." }, { status: 403 }) } as const;
  return { user: ctx.user } as const;
}

/** Uploads the logo (multipart field "logo"). The type is read from the file's bytes. */
export async function POST(req: Request) {
  const ctx = await allowed();
  if (ctx.error) return ctx.error;
  let file: FormDataEntryValue | null;
  try {
    file = (await req.formData()).get("logo");
  } catch {
    return NextResponse.json({ error: "Please choose an image file." }, { status: 400 });
  }
  if (!(file instanceof Blob) || file.size === 0) return NextResponse.json({ error: "Please choose an image file." }, { status: 400 });
  if (file.size > MAX_LOGO_BYTES) return NextResponse.json({ error: `The logo must be under ${MAX_LOGO_BYTES / 1024} KB. Try a smaller or compressed image.` }, { status: 413 });

  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = detectImageType(bytes);
  if (!type) return NextResponse.json({ error: "Use a PNG, JPG or WebP image." }, { status: 415 });
  try {
    const at = new Date();
    await prisma.user.update({ where: { id: ctx.user.id }, data: { brandLogo: bytes, brandLogoType: type, brandLogoAt: at } });
    return NextResponse.json({ ok: true, url: logoUrl(ctx.user.id, at) });
  } catch (e) {
    return serverError(e);
  }
}

export async function DELETE() {
  const ctx = await allowed();
  if (ctx.error) return ctx.error;
  await prisma.user.update({ where: { id: ctx.user.id }, data: { brandLogo: null, brandLogoType: "", brandLogoAt: null } });
  return NextResponse.json({ ok: true });
}
