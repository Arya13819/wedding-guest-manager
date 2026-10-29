import type { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { apiWedding } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { mapCategory, parseCsv } from "@/lib/csv";
import { checkGuestCapacity } from "@/lib/plans";
import { normalizePhone } from "@/lib/phone";

const MAX_ROWS = 1000;

const HEADERS: Record<string, string> = {
  name: "name", guest: "name", "guest name": "name", "full name": "name",
  family: "family", "family name": "family", group: "family", household: "family",
  category: "category", type: "category",
  phone: "phone", mobile: "phone", whatsapp: "phone", "phone number": "phone",
  email: "email", "e-mail": "email",
  seats: "seats", guests: "seats", count: "seats", "no of guests": "seats", invited: "seats",
  plus_one: "plus", "plus one": "plus", plusone: "plus",
};

export async function POST(req: Request) {
  const ctx = await apiWedding({ write: true });
  if ("error" in ctx) return ctx.error;

  const { csv } = (await req.json().catch(() => ({}))) as { csv?: string };
  if (!csv || typeof csv !== "string") return NextResponse.json({ error: "Upload a CSV file." }, { status: 400 });
  if (csv.length > 1_000_000) return NextResponse.json({ error: "File too large (max 1 MB)." }, { status: 413 });

  const rows = parseCsv(csv);
  if (rows.length < 2) return NextResponse.json({ error: "The file has no guest rows." }, { status: 422 });
  if (rows.length - 1 > MAX_ROWS) return NextResponse.json({ error: `Maximum ${MAX_ROWS} guests per import.` }, { status: 422 });

  const cols = rows[0].map((h) => HEADERS[h.trim().toLowerCase()]);
  if (!cols.includes("name")) return NextResponse.json({ error: 'Missing a "name" column. Download the template for the expected format.' }, { status: 422 });

  const existing = await prisma.guest.findMany({ where: { weddingId: ctx.wedding.id }, select: { name: true, phone: true } });
  const seen = new Set(existing.map((g) => `${g.name.toLowerCase()}|${g.phone}`));

  const toCreate: Prisma.GuestCreateManyInput[] = [];
  const problems: { row: number; reason: string }[] = [];
  let duplicates = 0;

  rows.slice(1).forEach((r, i) => {
    const get = (k: string) => (r[cols.indexOf(k)] ?? "").trim();
    const rowNo = i + 2;
    const name = get("name");
    if (name.length < 2) return problems.push({ row: rowNo, reason: "Name is missing or too short" });
    const phone = normalizePhone(get("phone"));
    if (phone === null) return problems.push({ row: rowNo, reason: `Invalid phone "${get("phone")}"` });
    const email = get("email").toLowerCase();
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return problems.push({ row: rowNo, reason: `Invalid email "${email}"` });
    const seatsRaw = get("seats");
    const seats = seatsRaw ? Number(seatsRaw) : 1;
    if (!Number.isInteger(seats) || seats < 1 || seats > 20) return problems.push({ row: rowNo, reason: "Seats must be a number from 1 to 20" });
    const key = `${name.toLowerCase()}|${phone}`;
    if (seen.has(key)) { duplicates++; return; }
    seen.add(key);
    toCreate.push({
      weddingId: ctx.wedding.id, name, familyName: get("family"), category: mapCategory(get("category")),
      phone, email, invitedCount: seats, plusOneAllowed: /^(y|yes|true|1)$/i.test(get("plus")),
    });
  });

  const used = await prisma.guest.count({ where: { weddingId: ctx.wedding.id, isDemo: false } });
  const cap = checkGuestCapacity(used, ctx.wedding.guestLimit, toCreate.length);
  if (!cap.ok) return NextResponse.json({ error: cap.error }, { status: 403 });

  if (toCreate.length) await prisma.guest.createMany({ data: toCreate });
  return NextResponse.json({ imported: toCreate.length, duplicates, problems: problems.slice(0, 20), problemCount: problems.length });
}
