import Link from "next/link";
import { PageHeader } from "@/components/ui";
import { prisma } from "@/lib/db";
import { financialYear } from "@/lib/gst";
import { getInvoiceSettings } from "@/lib/invoices";
import { InvoiceSettingsForm } from "./settings-form";

export const metadata = { title: "Invoice settings" };

export default async function InvoiceSettingsPage() {
  const s = await getInvoiceSettings();
  const fy = financialYear(new Date());
  const counter = await prisma.invoiceCounter.findUnique({ where: { fy } });
  return (
    <>
      <Link href="/admin/invoices" className="text-sm text-ink-mute hover:text-ink">← Invoices</Link>
      <PageHeader eyebrow="Admin" title="Invoice settings" subtitle="Your company details, printed on every invoice. Changes apply to new invoices only; invoices already issued never change." />
      <InvoiceSettingsForm fy={fy} next={(counter?.last ?? 0) + 1} initial={{ legalName: s.legalName, address: s.address, stateCode: s.stateCode, gstin: s.gstin, email: s.email, phone: s.phone, prefix: s.prefix, sac: s.sac, gstRate: s.gstRate }} />
    </>
  );
}
