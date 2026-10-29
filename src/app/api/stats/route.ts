import { NextResponse } from "next/server";
import { apiWedding } from "@/lib/auth";
import { getStats } from "@/lib/stats";

export const dynamic = "force-dynamic";

export async function GET() {
  const ctx = await apiWedding();
  if ("error" in ctx) return ctx.error;
  return NextResponse.json(await getStats(ctx.wedding.id));
}
