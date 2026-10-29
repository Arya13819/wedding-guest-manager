import { NextResponse } from "next/server";
import { apiWedding } from "@/lib/auth";
import { prisma } from "@/lib/db";

/** Removes all sample guests (and their activity) so the dashboard only shows real data. */
export async function DELETE() {
  const ctx = await apiWedding({ write: true });
  if ("error" in ctx) return ctx.error;
  const { count } = await prisma.guest.deleteMany({ where: { weddingId: ctx.wedding.id, isDemo: true } });
  return NextResponse.json({ removed: count });
}
