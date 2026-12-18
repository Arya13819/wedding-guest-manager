import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { parseBody, serverError } from "@/lib/api";
import { audit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { billingDetailsInput } from "@/lib/validators";

/** The customer's name, address, state and GSTIN for future invoices. Invoices already issued don't change. */
export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  const parsed = await parseBody(req, billingDetailsInput);
  if ("error" in parsed) return parsed.error;
  try {
    await prisma.user.update({ where: { id: user.id }, data: parsed.data });
    await audit(user.impersonator ?? user, "billing.details", user.id, parsed.data.billingGstin ? `GSTIN ${parsed.data.billingGstin}` : "no GSTIN");
    return NextResponse.json({ ok: true });
  } catch (e) {
    return serverError(e);
  }
}
