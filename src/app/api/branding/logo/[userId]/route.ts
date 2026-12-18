import { prisma } from "@/lib/db";

/** Public: a planner's logo, as shown on guest invitations. URLs carry ?v=<time>, so they can be cached for long. */
export async function GET(_req: Request, { params }: { params: Promise<{ userId: string }> }) {
  const { userId } = await params;
  const u = await prisma.user.findUnique({ where: { id: userId }, select: { brandLogo: true, brandLogoType: true } });
  if (!u?.brandLogo || !u.brandLogoType) return new Response("Not found", { status: 404 });
  return new Response(Buffer.from(u.brandLogo), {
    headers: {
      "Content-Type": u.brandLogoType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'",
    },
  });
}
