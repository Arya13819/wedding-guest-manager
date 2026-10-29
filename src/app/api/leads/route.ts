import { NextResponse } from "next/server";
import { parseBody, serverError } from "@/lib/api";
import { prisma } from "@/lib/db";
import { leadInput } from "@/lib/validators";

// Light per-IP throttle for the public form (resets on restart; fine for a single instance).
const hits = new Map<string, number[]>();
const WINDOW = 10 * 60_000;
const MAX = 5;

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
    const now = Date.now();
    const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
    if (recent.length >= MAX) return NextResponse.json({ error: "Too many requests. Please try again in a few minutes." }, { status: 429 });
    hits.set(ip, [...recent, now]);

    const parsed = await parseBody(req, leadInput);
    if ("error" in parsed) return parsed.error;
    const { website, ...data } = parsed.data;
    if (website) return NextResponse.json({ ok: true }); // bot: pretend success, store nothing
    await prisma.lead.create({ data });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (e) {
    return serverError(e);
  }
}
