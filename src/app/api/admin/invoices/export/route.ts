import { apiAdmin } from "@/lib/auth";
import { toCsv } from "@/lib/csv";
import { prisma } from "@/lib/db";
import { GST_STATES } from "@/lib/gst";
import type { Party } from "@/lib/invoices";

const rs = (paise: number) => (paise / 100).toFixed(2);

/** All invoices (optionally one financial year) as CSV, for the accountant / GST return. */
export async function GET(req: Request) {
  const ctx = await apiAdmin();
  if ("error" in ctx) return ctx.error;
  const fy = new URL(req.url).searchParams.get("fy") ?? "";
  const invoices = await prisma.invoice.findMany({ where: fy ? { fy } : {}, orderBy: [{ issuedAt: "asc" }, { number: "asc" }] });
  const body = toCsv([
    ["Invoice number", "Date", "Type", "Customer", "Customer GSTIN", "Customer state", "Place of supply", "Description", "SAC",
      "Taxable value (₹)", "GST rate %", "CGST (₹)", "SGST (₹)", "IGST (₹)", "Total (₹)", "Razorpay payment"],
    ...invoices.map((i) => {
      const b = i.buyer as Party;
      return [
        i.number, i.issuedAt.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }), i.kind === "TAX_INVOICE" ? "Tax invoice" : "Invoice (no GST)",
        b.name, b.gstin, b.state, GST_STATES[i.placeOfSupply] ?? "", i.description, i.sac,
        rs(i.taxable), i.gstRate, rs(i.cgst), rs(i.sgst), rs(i.igst), rs(i.total), i.razorpayPaymentId,
      ];
    }),
  ]);
  return new Response("﻿" + body, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="invoices${fy ? `-${fy}` : ""}.csv"` },
  });
}
