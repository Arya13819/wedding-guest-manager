import { NextResponse } from "next/server";
import { apiWedding } from "@/lib/auth";
import { parseBody } from "@/lib/api";
import { prisma } from "@/lib/db";
import { eventInput } from "@/lib/validators";

export async function POST(req: Request) {
  const ctx = await apiWedding({ write: true });
  if ("error" in ctx) return ctx.error;
  const parsed = await parseBody(req, eventInput);
  if ("error" in parsed) return parsed.error;
  const event = await prisma.event.create({ data: { ...parsed.data, weddingId: ctx.wedding.id } });
  return NextResponse.json({ event }, { status: 201 });
}
