import type { Invoice, InvoiceSettings } from "@prisma/client";
import { prisma } from "./db";
import { financialYear, GST_STATES, invoiceNumber, splitInclusive } from "./gst";
import { PLAN_LABEL } from "./plans";

export type Party = { name: string; address: string; stateCode: string; state: string; gstin: string; email: string; phone: string };

export async function getInvoiceSettings(): Promise<InvoiceSettings> {
  return prisma.invoiceSettings.upsert({ where: { id: "default" }, update: {}, create: { id: "default" } });
}

/** Invoices can only be issued once the seller's name, address and state are filled in. */
export const settingsReady = (s: Pick<InvoiceSettings, "legalName" | "address" | "stateCode">) => !!(s.legalName.trim() && s.address.trim() && GST_STATES[s.stateCode]);

/**
 * Issues the invoice for a paid payment, exactly once, with the next gap-free number of its financial year.
 * Returns the invoice, or null when the payment isn't paid or invoice settings aren't filled in yet
 * (it is issued later by `issuePendingInvoices`).
 */
export async function issueInvoice(paymentId: string): Promise<Invoice | null> {
  const settings = await getInvoiceSettings();
  if (!settingsReady(settings)) return null;

  return prisma.$transaction(async (tx) => {
    // Lock the payment so two callers (checkout callback and webhook) can't both issue.
    await tx.$queryRaw`SELECT id FROM "Payment" WHERE id = ${paymentId} FOR UPDATE`;
    const existing = await tx.invoice.findUnique({ where: { paymentId } });
    if (existing) return existing;
    const p = await tx.payment.findUnique({
      where: { id: paymentId },
      include: { user: true, wedding: { select: { partnerOne: true, partnerTwo: true } }},
    });
    if (!p || p.status !== "PAID") return null;

    const issuedAt = p.paidAt ?? new Date();
    const fy = financialYear(issuedAt);
    const counter = await tx.invoiceCounter.upsert({ where: { fy }, update: { last: { increment: 1 } }, create: { fy, last: 1 } });

    const u = p.user;
    const buyerState = GST_STATES[u.billingState] ? u.billingState : "";
    const split = splitInclusive(p.amount, { registered: !!settings.gstin, gstRate: settings.gstRate, sellerState: settings.stateCode, buyerState });
    const seller: Party = {
      name: settings.legalName, address: settings.address, stateCode: settings.stateCode, state: GST_STATES[settings.stateCode] ?? "",
      gstin: settings.gstin, email: settings.email, phone: settings.phone,
    };
    const buyer: Party = {
      name: u.billingName || u.company || u.name, address: u.billingAddress, stateCode: buyerState, state: GST_STATES[buyerState] ?? "",
      gstin: u.billingGstin, email: u.email, phone: u.phone,
    };
    const day = (d: Date | null | undefined) => d?.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
    const description = p.kind === "SUBSCRIPTION"
      ? `Agency plan, monthly subscription${p.periodStart && p.periodEnd ? ` (${day(p.periodStart)} – ${day(p.periodEnd)})` : ""}`
      : `${PLAN_LABEL[p.plan]} plan${p.fromPlan && p.fromPlan !== "TRIAL" ? ` (upgrade from ${PLAN_LABEL[p.fromPlan]})` : ""}${p.wedding ? ` for the wedding of ${p.wedding.partnerOne} & ${p.wedding.partnerTwo}` : ""}`;

    return tx.invoice.create({
      data: {
        number: invoiceNumber(settings.prefix, fy, counter.last), fy, kind: split.kind, issuedAt,
        userId: p.userId, paymentId: p.id, razorpayPaymentId: p.razorpayPaymentId ?? "",
        seller, buyer, description, sac: settings.sac, placeOfSupply: split.placeOfSupply, gstRate: split.gstRate,
        total: split.total, taxable: split.taxable, cgst: split.cgst, sgst: split.sgst, igst: split.igst,
      },
    });
  });
}

/** Issues invoices for paid payments that don't have one yet (e.g. paid before settings were filled in). */
export async function issuePendingInvoices(userId?: string) {
  if (!settingsReady(await getInvoiceSettings())) return 0;
  const pending = await prisma.payment.findMany({ where: { status: "PAID", invoice: null, ...(userId && { userId }) }, orderBy: { paidAt: "asc" }, select: { id: true } });
  let n = 0;
  for (const p of pending) if (await issueInvoice(p.id)) n++;
  return n;
}

/** Best-effort: a failed invoice must never undo or block a payment. */
export async function tryIssueInvoice(paymentId: string) {
  try {
    return await issueInvoice(paymentId);
  } catch (e) {
    console.error("[invoice] could not issue for payment", paymentId, e);
    return null;
  }
}
