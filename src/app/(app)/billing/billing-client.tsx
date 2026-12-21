"use client";
import { Check, CreditCard, FileText, Info, Repeat } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/components/toast";
import { Badge, Button, ConfirmModal, cn } from "@/components/ui";
import { api } from "@/lib/client";
import { fmtDate, fmtDateTime } from "@/lib/format";
import { AGENCY_GRACE_DAYS, AGENCY_WEDDING_LIMIT, formatInr, PLAN_GUEST_LIMIT, PLAN_LABEL, PLAN_PRICE } from "@/lib/plans";

type Plan = keyof typeof PLAN_LABEL;
type SubStatus = "CREATED" | "AUTHENTICATED" | "ACTIVE" | "PENDING" | "HALTED" | "PAUSED" | "CANCELLED" | "COMPLETED" | "EXPIRED";
type Props = {
  online: boolean;
  agencyOnline: boolean;
  viewingAs: boolean;
  unverified: boolean;
  highlight: "STARTER" | "PREMIUM" | "AGENCY" | null;
  wedding: { label: string; plan: Plan; used: number; limit: number; ended: boolean };
  quotes: { STARTER: number | null; PREMIUM: number | null };
  agency: { paidUntil: string | null; paidNow: boolean; sub: { status: SubStatus; currentEnd: string | null; cancelAtCycleEnd: boolean } | null };
  payments: { id: string; at: string; what: string; amount: number; status: "CREATED" | "PAID" | "FAILED"; ref: string; invoice: { id: string; number: string } | null }[];
};

// ── Razorpay Checkout (loaded on first use) ─────────────────────────────────
type RzpSuccess = { razorpay_payment_id: string; razorpay_order_id?: string; razorpay_subscription_id?: string; razorpay_signature: string };
type RzpInstance = { open: () => void; on: (evt: "payment.failed", cb: (r: { error?: { description?: string } }) => void) => void };
declare global { interface Window { Razorpay?: new (opts: Record<string, unknown>) => RzpInstance } }

let checkoutScript: Promise<void> | null = null;
function loadCheckout() {
  if (window.Razorpay) return Promise.resolve();
  checkoutScript ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve();
    s.onerror = () => { checkoutScript = null; reject(new Error("load")); };
    document.body.appendChild(s);
  });
  return checkoutScript;
}

type Prefill = { name: string; email: string; contact: string };

function openCheckout(opts: Record<string, unknown>, onSuccess: (r: RzpSuccess) => void, onClose: () => void, onFail: (msg: string) => void) {
  const rzp = new window.Razorpay!({
    name: "Wedding Guest Manager",
    theme: { color: "#B39555" },
    ...opts,
    handler: onSuccess,
    modal: { ondismiss: onClose },
  });
  rzp.on("payment.failed", (r) => onFail(r.error?.description ?? "Payment failed."));
  rzp.open();
}

export function BillingClient({ online, agencyOnline, viewingAs, unverified, highlight, wedding, quotes, agency, payments }: Props) {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState<null | "STARTER" | "PREMIUM" | "AGENCY" | "cancel">(null);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const canPay = online && !viewingAs && !unverified;

  async function ensureCheckout() {
    try {
      await loadCheckout();
      return true;
    } catch {
      toast.error("Couldn’t load the payment window. Check your internet connection and try again.");
      return false;
    }
  }

  async function upgrade(plan: "STARTER" | "PREMIUM") {
    setBusy(plan);
    if (!(await ensureCheckout())) return setBusy(null);
    const res = await api<{ keyId: string; orderId: string; amount: number; currency: string; description: string; prefill: Prefill }>("/api/billing/order", "POST", { plan });
    if (!res.ok) { setBusy(null); return toast.error(res.error); }
    const o = res.data;
    openCheckout(
      { key: o.keyId, order_id: o.orderId, amount: o.amount, currency: o.currency, description: o.description, prefill: o.prefill },
      async (r) => {
        const v = await api("/api/billing/verify", "POST", { orderId: r.razorpay_order_id, paymentId: r.razorpay_payment_id, signature: r.razorpay_signature });
        setBusy(null);
        if (!v.ok) return toast.error(v.error);
        toast.success(`Payment received. This wedding is now on ${PLAN_LABEL[plan]}.`);
        router.replace("/billing");
        router.refresh();
      },
      () => setBusy(null),
      (msg) => toast.error(msg),
    );
  }

  async function subscribe() {
    setBusy("AGENCY");
    if (!(await ensureCheckout())) return setBusy(null);
    const res = await api<{ keyId: string; subscriptionId: string; description: string; prefill: Prefill }>("/api/billing/subscription", "POST");
    if (!res.ok) { setBusy(null); return toast.error(res.error); }
    const o = res.data;
    openCheckout(
      { key: o.keyId, subscription_id: o.subscriptionId, description: o.description, prefill: o.prefill },
      async (r) => {
        const v = await api<{ active: boolean }>("/api/billing/subscription/verify", "POST", { subscriptionId: r.razorpay_subscription_id, paymentId: r.razorpay_payment_id, signature: r.razorpay_signature });
        setBusy(null);
        if (!v.ok) return toast.error(v.error);
        toast.success(v.data.active ? "Agency plan is active. Welcome aboard!" : "Payment received. Your Agency plan will switch on within a few minutes.");
        router.replace("/billing");
        router.refresh();
      },
      () => setBusy(null),
      (msg) => toast.error(msg),
    );
  }

  async function cancel() {
    setBusy("cancel");
    const res = await api<{ atCycleEnd: boolean }>("/api/billing/subscription/cancel", "POST");
    setBusy(null);
    setConfirmCancel(false);
    if (!res.ok) return toast.error(res.error);
    toast.success(res.data.atCycleEnd ? "Cancelled. Agency stays on until the end of the month you’ve paid for." : "Subscription cancelled.");
    router.refresh();
  }

  const pct = Math.min(100, Math.round((wedding.used / wedding.limit) * 100));
  const sub = agency.sub;

  return (
    <div className="space-y-10">
      {!online && (
        <Notice>Online payment isn’t switched on yet. To upgrade now, contact us and we’ll upgrade your plan for you.</Notice>
      )}
      {viewingAs && <Notice>You’re viewing as this client, so payment buttons are turned off.</Notice>}
      {unverified && !viewingAs && <Notice>Confirm your email to upgrade. Use the link we emailed you, or “Resend email” at the top of the page.</Notice>}

      {/* ── This wedding ─────────────────────────────────────────── */}
      <section>
        <h2 className="mb-1 text-2xl">This wedding</h2>
        <p className="mb-4 text-sm text-ink-mute">{wedding.label}</p>
        <div className="card mb-4 flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="text-sm text-ink-soft">Current plan</span>
            <Badge tone="gold">{PLAN_LABEL[wedding.plan]}</Badge>
          </div>
          <div className="w-full sm:w-64">
            <div className="mb-1 flex justify-between text-xs text-ink-mute"><span>Guests</span><span>{wedding.used} / {wedding.limit}</span></div>
            <div className="h-1.5 overflow-hidden rounded-full bg-ivory-deep"><div className={cn("h-full rounded-full", pct >= 90 ? "bg-red-600" : "bg-gold")} style={{ width: `${pct}%` }} /></div>
          </div>
        </div>

        {wedding.plan === "AGENCY" ? (
          <p className="text-sm text-ink-soft">This wedding is covered by the Agency plan ({PLAN_GUEST_LIMIT.AGENCY} guests).</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {(["STARTER", "PREMIUM"] as const).map((p) => {
              const amount = quotes[p];
              const current = wedding.plan === p;
              const included = amount === null && !current;
              return (
                <div key={p} className={cn("card flex flex-col p-5", highlight === p && amount !== null && "border-gold ring-1 ring-gold")}>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-serif text-2xl">{PLAN_LABEL[p]}</h3>
                    {current && <Badge tone="green"><Check className="h-3 w-3" />Current</Badge>}
                  </div>
                  <p className="text-sm text-ink-mute">Up to {PLAN_GUEST_LIMIT[p]} guests · one-time, for this wedding</p>
                  {amount !== null && (
                    <p className="mt-3">
                      <span className="font-serif text-3xl">{formatInr(amount)}</span>
                      {amount !== PLAN_PRICE[p] && <span className="ml-2 text-xs text-ink-mute">you pay only the difference from {PLAN_LABEL[wedding.plan]}</span>}
                    </p>
                  )}
                  <div className="mt-4 flex-1" />
                  {amount !== null ? (
                    <Button variant={p === "PREMIUM" ? "gold" : "primary"} disabled={!canPay || wedding.ended || (busy !== null && busy !== p)} loading={busy === p} onClick={() => upgrade(p)}>
                      <CreditCard className="h-4 w-4" />Upgrade for {formatInr(amount)}
                    </Button>
                  ) : (
                    <p className="text-sm text-ink-mute">{included ? "Your current plan already includes this." : "You’re on this plan."}</p>
                  )}
                </div>
              );
            })}
          </div>
        )}
        {wedding.ended && wedding.plan !== "AGENCY" && <p className="mt-3 text-sm text-red-700">This wedding has ended, so it can’t be upgraded.</p>}
      </section>

      {/* ── Agency ───────────────────────────────────────────────── */}
      <section>
        <h2 className="mb-1 text-2xl">Agency plan <span className="text-base text-ink-mute">for planners</span></h2>
        <p className="mb-4 text-sm text-ink-mute">
          {formatInr(PLAN_PRICE.AGENCY)} a month, charged automatically by UPI Autopay or card. Up to {AGENCY_WEDDING_LIMIT} weddings with {PLAN_GUEST_LIMIT.AGENCY} guests each. Cancel any time.
        </p>
        <div className={cn("card p-5", highlight === "AGENCY" && !agency.paidNow && "border-gold ring-1 ring-gold")}>
          <AgencyStatus agency={agency} />
          <div className="mt-4 flex flex-wrap gap-2">
            {!sub && (
              <Button variant="gold" disabled={!canPay || !agencyOnline || (busy !== null && busy !== "AGENCY")} loading={busy === "AGENCY"} onClick={subscribe}>
                <Repeat className="h-4 w-4" />{agency.paidUntil ? "Subscribe again" : "Subscribe"} · {formatInr(PLAN_PRICE.AGENCY)}/month
              </Button>
            )}
            {sub && !sub.cancelAtCycleEnd && (
              <Button variant="secondary" disabled={viewingAs || !online} loading={busy === "cancel"} onClick={() => setConfirmCancel(true)}>Cancel subscription</Button>
            )}
          </div>
          {online && !agencyOnline && !sub && <p className="mt-3 text-xs text-ink-mute">The Agency plan isn’t available online yet. Contact us to start it.</p>}
        </div>
      </section>

      {/* ── History ──────────────────────────────────────────────── */}
      <section>
        <h2 className="mb-3 text-2xl">Payments</h2>
        <div className="card overflow-hidden">
          {payments.length === 0 ? (
            <p className="p-6 text-center text-sm text-ink-mute">No payments yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[36rem] text-left text-sm">
                <thead className="bg-ivory/70 text-xs uppercase tracking-wider text-ink-mute"><tr>
                  <th scope="col" className="px-4 py-3 font-medium">Date</th><th scope="col" className="px-4 py-3 font-medium">For</th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">Amount</th><th scope="col" className="px-4 py-3 font-medium">Status</th>
                  <th scope="col" className="hidden px-4 py-3 font-medium sm:table-cell">Invoice</th>
                </tr></thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p.id} className="border-t border-line">
                      <td className="px-4 py-3 text-ink-soft">{fmtDateTime(p.at)}</td>
                      <td className="px-4 py-3">{p.what}{p.ref && <div className="text-xs text-ink-mute">{p.ref}</div>}
                        {p.invoice && <div className="mt-1 text-xs sm:hidden"><a href={`/invoice/${p.invoice.id}`} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-gold-dark underline-offset-4 hover:underline"><FileText className="h-3.5 w-3.5" />{p.invoice.number}</a></div>}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{formatInr(p.amount)}</td>
                      <td className="px-4 py-3">{p.status === "PAID" ? <Badge tone="green">Paid</Badge> : <Badge tone="red">Failed</Badge>}</td>
                      <td className="hidden px-4 py-3 sm:table-cell">{p.invoice
                        ? <a href={`/invoice/${p.invoice.id}`} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-gold-dark underline-offset-4 hover:underline"><FileText className="h-3.5 w-3.5" />{p.invoice.number}</a>
                        : p.status === "PAID" ? <span className="text-xs text-ink-mute">Being prepared</span> : null}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <p className="mt-2 text-xs text-ink-mute">Open an invoice to print it or save it as a PDF. Need a refund? Contact us with the payment reference shown above.</p>
      </section>

      <ConfirmModal open={confirmCancel} loading={busy === "cancel"} title="Cancel Agency subscription?"
        body={sub?.status === "ACTIVE" && sub.currentEnd
          ? `You won’t be charged again. Agency stays on until ${fmtDate(sub.currentEnd)}. ${AGENCY_GRACE_DAYS} days after that, your Agency weddings become read-only (you can still view and export them).`
          : "The subscription will be cancelled now and you won’t be charged."}
        confirmLabel="Cancel subscription" onConfirm={cancel} onClose={() => setConfirmCancel(false)} />
    </div>
  );
}

function AgencyStatus({ agency }: { agency: Props["agency"] }) {
  const { sub, paidUntil, paidNow } = agency;
  if (sub?.status === "ACTIVE") {
    return (
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <Badge tone="green">Active</Badge>
        {sub.currentEnd && (sub.cancelAtCycleEnd
          ? <span className="text-ink-soft">Cancelled. Stays on until {fmtDate(sub.currentEnd)}; you won’t be charged again.</span>
          : <span className="text-ink-soft">Next charge on {fmtDate(sub.currentEnd)}.</span>)}
      </div>
    );
  }
  if (sub?.status === "AUTHENTICATED") {
    return <div className="flex flex-wrap items-center gap-2 text-sm"><Badge tone="blue">Starting</Badge><span className="text-ink-soft">Your mandate is set up. The first payment is being processed; this page updates once it goes through.</span></div>;
  }
  if (sub?.status === "PENDING") {
    return <div className="flex flex-wrap items-center gap-2 text-sm"><Badge tone="amber">Payment due</Badge><span className="text-ink-soft">The last charge didn’t go through. Razorpay will retry automatically; keep enough balance on your UPI or card.</span></div>;
  }
  if (paidUntil && !paidNow) {
    return <div className="flex flex-wrap items-center gap-2 text-sm"><Badge tone="red">Ended</Badge><span className="text-ink-soft">Your Agency plan ended on {fmtDate(paidUntil)}. Agency weddings are read-only until you subscribe again.</span></div>;
  }
  if (paidUntil && paidNow) {
    return <div className="flex flex-wrap items-center gap-2 text-sm"><Badge tone="amber">Not renewing</Badge><span className="text-ink-soft">Paid until {fmtDate(paidUntil)}. Subscribe again to keep your Agency weddings editable after that.</span></div>;
  }
  return <p className="text-sm text-ink-soft">You’re not on the Agency plan.</p>;
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div role="status" className="flex items-start gap-2.5 rounded-2xl border border-gold/40 bg-gold-wash px-4 py-3 text-sm text-gold-dark">
      <Info className="mt-0.5 h-4 w-4 shrink-0" />{children}
    </div>
  );
}
