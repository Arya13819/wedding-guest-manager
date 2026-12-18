import { NextResponse } from "next/server";
import { apiAdmin } from "@/lib/auth";
import { parseBody, serverError } from "@/lib/api";
import { audit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { issuePendingInvoices, settingsReady } from "@/lib/invoices";
import { invoiceSettingsInput } from "@/lib/validators";

/** Saves the seller details printed on invoices, then issues invoices for payments still waiting for them. */
export async function PUT(req: Request) {
  const ctx = await apiAdmin();
  if ("error" in ctx) return ctx.error;
  const parsed = await parseBody(req, invoiceSettingsInput);
  if ("error" in parsed) return parsed.error;
  const data = parsed.data;
  if (!settingsReady(data)) {
    return NextResponse.json({ error: "Fill in the legal name, address and state.", fields: {
      ...(!data.legalName && { legalName: "Required" }), ...(!data.address && { address: "Required" }), ...(!data.stateCode && { stateCode: "Required" }),
    } }, { status: 422 });
  }
  try {
    await prisma.invoiceSettings.upsert({ where: { id: "default" }, update: data, create: { id: "default", ...data } });
    await audit(ctx.user, "invoice.settings", null, `${data.legalName}${data.gstin ? `, GSTIN ${data.gstin}` : ", not GST-registered"}`);
    const issued = await issuePendingInvoices();
    return NextResponse.json({ ok: true, issued });
  } catch (e) {
    return serverError(e);
  }
}
