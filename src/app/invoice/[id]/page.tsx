import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { amountInWords, stateLabel } from "@/lib/gst";
import type { Party } from "@/lib/invoices";
import { formatInr } from "@/lib/plans";
import { PrintButton } from "./print-button";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

async function load(id: string) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const invoice = await prisma.invoice.findUnique({ where: { id } });
  // The customer (or support viewing as them) and the super admin can open it; anyone else gets a 404.
  const admin = user.role === "SUPER_ADMIN" && !user.impersonator;
  if (!invoice || (!admin && invoice.userId !== user.id)) notFound();
  return { invoice, admin };
}

export async function generateMetadata({ params }: Props) {
  const invoice = await prisma.invoice.findUnique({ where: { id: (await params).id }, select: { number: true } });
  return { title: invoice ? `Invoice ${invoice.number}` : "Invoice", robots: { index: false } };
}

export default async function InvoicePage({ params }: Props) {
  const { invoice: i, admin } = await load((await params).id);
  const seller = i.seller as Party;
  const buyer = i.buyer as Party;
  const tax = i.kind === "TAX_INVOICE";
  const half = i.gstRate / 2;
  const date = i.issuedAt.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

  return (
    <div className="min-h-dvh bg-ivory-deep/60 px-4 py-8 print:min-h-0 print:bg-white print:p-0">
      {/* A4 with margins, so nothing touches or runs off the paper edge. */}
      <style>{`@media print { @page { size: A4 portrait; margin: 14mm 14mm 16mm; } html, body { background: #fff !important; } }`}</style>
      <div className="mx-auto mb-4 flex max-w-3xl items-center justify-between gap-3 print:hidden">
        <Link href={admin ? "/admin/invoices" : "/billing"} className="text-sm text-ink-mute hover:text-ink">← {admin ? "Invoices" : "Billing"}</Link>
        <PrintButton />
      </div>

      <article className="mx-auto max-w-3xl bg-white p-8 text-[13px] leading-relaxed text-ink shadow-card sm:p-12 print:w-full print:max-w-none print:p-0 print:text-[12px] print:shadow-none">
        <header className="flex flex-wrap items-start justify-between gap-6 border-b border-line pb-6">
          <div className="max-w-sm">
            <p className="font-serif text-2xl leading-tight">{seller.name}</p>
            <p className="mt-1 whitespace-pre-line text-ink-soft">{seller.address}</p>
            {seller.state && <p className="text-ink-soft">{stateLabel(seller.stateCode)}</p>}
            {seller.gstin && <p className="mt-1"><span className="text-ink-mute">GSTIN</span> <span className="font-medium tracking-wide">{seller.gstin}</span></p>}
            {(seller.email || seller.phone) && <p className="text-ink-soft">{[seller.email, seller.phone].filter(Boolean).join(" · ")}</p>}
          </div>
          <div className="text-right">
            <h1 className="text-xl font-semibold uppercase tracking-[0.2em]">{tax ? "Tax invoice" : "Invoice"}</h1>
            <dl className="mt-3 grid grid-cols-[auto_auto] justify-end gap-x-4 gap-y-0.5 text-left">
              <dt className="text-ink-mute">Invoice no.</dt><dd className="font-medium tabular-nums">{i.number}</dd>
              <dt className="text-ink-mute">Date</dt><dd>{date}</dd>
              {i.placeOfSupply && <><dt className="text-ink-mute">Place of supply</dt><dd>{stateLabel(i.placeOfSupply)}</dd></>}
            </dl>
          </div>
        </header>

        <section className="border-b border-line py-6">
          <p className="text-xs uppercase tracking-wider text-ink-mute">Bill to</p>
          <p className="mt-1 text-base font-medium">{buyer.name}</p>
          {buyer.address && <p className="whitespace-pre-line text-ink-soft">{buyer.address}</p>}
          {buyer.state && <p className="text-ink-soft">{stateLabel(buyer.stateCode)}</p>}
          {buyer.gstin && <p className="mt-1"><span className="text-ink-mute">GSTIN</span> <span className="font-medium tracking-wide">{buyer.gstin}</span></p>}
          <p className="text-ink-soft">{[buyer.email, buyer.phone].filter(Boolean).join(" · ")}</p>
        </section>

        <table className="mt-6 w-full text-left">
          <thead className="border-b border-ink text-xs uppercase tracking-wider text-ink-mute"><tr>
            <th scope="col" className="py-2 pr-2 font-medium">#</th>
            <th scope="col" className="py-2 pr-2 font-medium">Description</th>
            <th scope="col" className="py-2 pr-2 font-medium">SAC</th>
            <th scope="col" className="py-2 text-right font-medium">{tax ? "Taxable value" : "Amount"}</th>
          </tr></thead>
          <tbody>
            <tr className="border-b border-line align-top">
              <td className="py-3 pr-2">1</td>
              <td className="py-3 pr-2">{i.description}<div className="text-xs text-ink-mute">Online service (wedding RSVP software), 1 unit</div></td>
              <td className="py-3 pr-2 tabular-nums">{i.sac}</td>
              <td className="py-3 text-right tabular-nums">{formatInr(i.taxable, true)}</td>
            </tr>
          </tbody>
        </table>

        <div className="mt-4 flex justify-end">
          <dl className="grid w-full max-w-xs grid-cols-[1fr_auto] gap-y-1 [&>dd]:pl-6">
            {tax && <>
              <dt className="text-ink-soft">Taxable value</dt><dd className="text-right tabular-nums">{formatInr(i.taxable, true)}</dd>
              {i.igst > 0
                ? <><dt className="text-ink-soft">IGST @ {i.gstRate}%</dt><dd className="text-right tabular-nums">{formatInr(i.igst, true)}</dd></>
                : <>
                  <dt className="text-ink-soft">CGST @ {half}%</dt><dd className="text-right tabular-nums">{formatInr(i.cgst, true)}</dd>
                  <dt className="text-ink-soft">SGST @ {half}%</dt><dd className="text-right tabular-nums">{formatInr(i.sgst, true)}</dd>
                </>}
            </>}
            <dt className="border-t border-ink pt-2 font-semibold">Total</dt><dd className="border-t border-ink pt-2 text-right font-semibold tabular-nums">{formatInr(i.total, true)}</dd>
          </dl>
        </div>
        <p className="mt-3 text-right text-ink-soft">{amountInWords(i.total)}</p>

        <footer className="mt-8 space-y-1 border-t border-line pt-4 text-xs text-ink-mute">
          <p>Paid online via Razorpay{i.razorpayPaymentId && <> · Payment reference {i.razorpayPaymentId}</>}.</p>
          {tax
            ? <p>Prices include GST. Tax payable on reverse charge: No.</p>
            : <p>Supplier not registered under GST; no GST has been charged on this invoice.</p>}
          <p>This is a computer-generated invoice and needs no signature.</p>
        </footer>
      </article>
    </div>
  );
}
