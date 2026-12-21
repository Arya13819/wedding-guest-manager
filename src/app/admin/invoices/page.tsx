import { Download, Settings } from "lucide-react";
import Link from "next/link";
import { Badge, PageHeader } from "@/components/ui";
import { prisma } from "@/lib/db";
import { financialYear } from "@/lib/gst";
import { getInvoiceSettings, issuePendingInvoices, settingsReady, type Party } from "@/lib/invoices";
import { formatInr } from "@/lib/plans";

export const metadata = { title: "Invoices" };

const fmtDate = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

export default async function AdminInvoicesPage({ searchParams }: { searchParams: Promise<{ fy?: string }> }) {
  const settings = await getInvoiceSettings();
  const ready = settingsReady(settings);
  if (ready) await issuePendingInvoices();

  const [years, waiting] = await Promise.all([
    prisma.invoice.findMany({ distinct: ["fy"], select: { fy: true }, orderBy: { fy: "desc" } }),
    prisma.payment.count({ where: { status: "PAID", invoice: null } }),
  ]);
  const current = financialYear(new Date());
  const fyList = [...new Set([current, ...years.map((y) => y.fy)])].sort().reverse();
  const sp = await searchParams;
  const fy = sp.fy && fyList.includes(sp.fy) ? sp.fy : current;

  const invoices = await prisma.invoice.findMany({ where: { fy }, orderBy: { number: "desc" } });
  const sum = (k: "total" | "taxable" | "cgst" | "sgst" | "igst") => invoices.reduce((a, i) => a + i[k], 0);
  const gst = sum("cgst") + sum("sgst") + sum("igst");

  return (
    <>
      <PageHeader eyebrow="Admin" title="Invoices" subtitle="Every paid payment gets an invoice automatically. Export a year as CSV for your accountant."
        actions={<>
          <Link href="/admin/invoices/settings" className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-white px-5 py-2.5 text-sm font-medium hover:border-ink hover:bg-ivory"><Settings className="h-4 w-4" />Invoice settings</Link>
          <a href={`/api/admin/invoices/export?fy=${fy}`} className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-ivory hover:bg-black"><Download className="h-4 w-4" />Export CSV</a>
        </>} />

      {!ready && (
        <div role="alert" className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Invoices aren’t being issued yet: add your company’s legal name, address and state in <Link href="/admin/invoices/settings" className="font-medium underline">Invoice settings</Link>.
          {waiting > 0 && <> {waiting} paid payment{waiting === 1 ? " is" : "s are"} waiting; their invoices are issued as soon as you save.</>}
        </div>
      )}
      {ready && !settings.gstin && (
        <p className="mb-6 text-sm text-ink-mute">Not GST-registered: invoices are issued without GST. Add your GSTIN in settings once you register.</p>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-ink-mute">Financial year</span>
        {fyList.map((y) => (
          <Link key={y} href={`/admin/invoices?fy=${y}`} className={`rounded-full px-3 py-1 ${y === fy ? "bg-ink text-ivory" : "border border-line hover:bg-ivory-deep"}`}>{y}</Link>
        ))}
      </div>

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <div className="card p-4"><p className="text-xs uppercase tracking-wider text-ink-mute">Invoices</p><p className="mt-1 text-2xl tabular-nums">{invoices.length}</p></div>
        <div className="card p-4"><p className="text-xs uppercase tracking-wider text-ink-mute">Billed (incl. GST)</p><p className="mt-1 text-2xl tabular-nums">{formatInr(sum("total"))}</p></div>
        <div className="card p-4"><p className="text-xs uppercase tracking-wider text-ink-mute">GST collected</p><p className="mt-1 text-2xl tabular-nums">{formatInr(gst)}</p></div>
      </div>

      <div className="card overflow-hidden">
        {invoices.length === 0 ? (
          <p className="p-6 text-center text-sm text-ink-mute">No invoices in {fy}.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[44rem] text-left text-sm">
              <thead className="bg-ivory/70 text-xs uppercase tracking-wider text-ink-mute"><tr>
                <th scope="col" className="px-4 py-3 font-medium">Number</th><th scope="col" className="px-4 py-3 font-medium">Date</th>
                <th scope="col" className="px-4 py-3 font-medium">Customer</th><th scope="col" className="px-4 py-3 font-medium">For</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">GST</th><th scope="col" className="px-4 py-3 text-right font-medium">Total</th>
              </tr></thead>
              <tbody>
                {invoices.map((i) => {
                  const b = i.buyer as Party;
                  return (
                    <tr key={i.id} className="border-t border-line">
                      <td className="px-4 py-3"><a href={`/invoice/${i.id}`} target="_blank" rel="noopener" className="font-medium text-gold-dark underline-offset-4 hover:underline">{i.number}</a>
                        {i.kind === "INVOICE" && <div className="mt-0.5"><Badge>No GST</Badge></div>}</td>
                      <td className="px-4 py-3 text-ink-soft">{fmtDate(i.issuedAt)}</td>
                      <td className="px-4 py-3">{i.userId ? <Link href={`/admin/clients/${i.userId}`} className="hover:underline">{b.name}</Link> : b.name}{b.gstin && <div className="text-xs text-ink-mute">{b.gstin}</div>}</td>
                      <td className="max-w-xs px-4 py-3 text-ink-soft">{i.description}</td>
                      <td className="px-4 py-3 text-right tabular-nums text-ink-soft">{formatInr(i.cgst + i.sgst + i.igst)}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{formatInr(i.total)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
