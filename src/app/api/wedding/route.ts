import { NextResponse } from "next/server";
import { apiWedding } from "@/lib/auth";
import { parseBody } from "@/lib/api";
import { prisma } from "@/lib/db";
import { weddingInput } from "@/lib/validators";

export async function PATCH(req: Request) {
  const ctx = await apiWedding({ write: true });
  if ("error" in ctx) return ctx.error;
  const parsed = await parseBody(req, weddingInput);
  if ("error" in parsed) return parsed.error;
  const wedding = await prisma.wedding.update({ where: { id: ctx.wedding.id }, data: { ...parsed.data, rsvpDeadline: parsed.data.rsvpDeadline ?? null } });
  return NextResponse.json({ wedding });
}
