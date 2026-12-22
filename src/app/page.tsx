import { Check, MessageCircle, QrCode, Users, BarChart3, FileSpreadsheet, Utensils } from "lucide-react";
import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Divider, Logo, Mandala } from "@/components/ornament";
import { PRICING, PLAN_LABEL } from "@/lib/plans";
import { SESSION_COOKIE, verifySession } from "@/lib/session";
import { LeadForm } from "./lead-form";

export const metadata = {
  title: "Wedding Guest Manager — RSVPs, food preferences & guest lists for Indian weddings",
  description: "Send one digital invitation link, get RSVPs and food preferences in one live dashboard. Built for Indian weddings and wedding planners.",
};

const FEATURES = [
  { icon: QrCode, title: "One link per guest", body: "Every guest gets a personal invitation link and QR. No app, no login." },
  { icon: Users, title: "Family-wise RSVP", body: "“How many are attending?” with a simple stepper. Plus-ones handled." },
  { icon: Utensils, title: "Veg / Non-veg count", body: "Know your catering numbers days before the wedding, not on the day." },
  { icon: MessageCircle, title: "WhatsApp-ready reminders", body: "Pre-filled messages for pending guests. You tap send, guests reply." },
  { icon: BarChart3, title: "Live dashboard", body: "Confirmed, declined, pending and head-count, updating as guests respond." },
  { icon: FileSpreadsheet, title: "Excel in, Excel out", body: "Import your existing guest list, export final numbers for caterer and venue." },
];

export default async function Landing() {
  if (await verifySession((await cookies()).get(SESSION_COOKIE)?.value)) redirect("/dashboard");
  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-8">
        <Logo className="min-w-0 [&_span:last-child]:text-base sm:[&_span:last-child]:text-xl" />
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <Link href="/login" className="whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium hover:bg-ivory-deep sm:px-4">Sign in</Link>
          <Link href="/signup" className="whitespace-nowrap rounded-full bg-ink px-3 py-2 text-sm font-medium text-ivory hover:bg-black sm:px-4">Start free</Link>
        </div>
      </header>

      <section className="mx-auto max-w-4xl px-4 pb-14 pt-10 text-center sm:px-8 sm:pt-16">
        <Mandala className="mx-auto h-14 w-14 text-gold" />
        <p className="mt-5 text-xs font-medium uppercase tracking-[.2em] text-gold-dark">For Indian weddings &amp; wedding planners</p>
        <h1 className="mt-3 text-4xl leading-tight sm:text-6xl">Stop chasing guests on WhatsApp. <span className="text-gold-dark">Get your final count.</span></h1>
        <p className="mx-auto mt-5 max-w-2xl text-base text-ink-soft sm:text-lg">Send each guest a beautiful digital invitation. They RSVP and choose veg / non-veg in 30 seconds. You see everything live — in one dashboard.</p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/signup" className="rounded-full bg-ink px-6 py-3 text-sm font-medium text-ivory hover:bg-black">Start free: 25 guests</Link>
          <a href="#demo" className="rounded-full border border-line-strong bg-white px-6 py-3 text-sm font-medium hover:border-ink">Get a free demo</a>
          <a href="#pricing" className="rounded-full border border-line-strong bg-white px-6 py-3 text-sm font-medium hover:border-ink">See pricing</a>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-8">
        <Divider className="mb-10" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, body }) => (
            <div key={title} className="card p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold-wash text-gold-dark"><Icon className="h-5 w-5" /></span>
              <h3 className="mt-4 font-serif text-xl">{title}</h3>
              <p className="mt-1.5 text-sm text-ink-soft">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="pricing" className="mx-auto max-w-6xl scroll-mt-6 px-4 pb-16 sm:px-8">
        <h2 className="text-center text-3xl sm:text-4xl">Simple pricing</h2>
        <p className="mt-2 text-center text-sm text-ink-mute">One-time per wedding for couples. Monthly for planners. Pay by UPI, card or netbanking. Start free with 25 guests.</p>
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {PRICING.map((p) => (
            <div key={p.plan} className={`card flex flex-col p-6 ${p.highlight ? "border-gold ring-1 ring-gold" : ""}`}>
              {p.highlight && <span className="mb-2 w-fit rounded-full bg-gold px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-white">Most popular</span>}
              <h3 className="font-serif text-2xl">{PLAN_LABEL[p.plan]}</h3>
              <p className="text-sm text-ink-mute">{p.audience}</p>
              <p className="mt-4"><span className="font-serif text-4xl">{p.price}</span> <span className="text-sm text-ink-mute">{p.unit}</span></p>
              <p className="mt-1 text-sm font-medium text-gold-dark">Up to {p.guests} guests</p>
              <ul className="mt-5 flex-1 space-y-2 text-sm">
                {p.features.map((f) => <li key={f} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />{f}</li>)}
              </ul>
              <Link href={`/signup?plan=${p.plan}`} className={`mt-6 rounded-full px-5 py-2.5 text-center text-sm font-medium ${p.highlight ? "bg-gold text-white hover:bg-gold-dark" : "border border-line-strong hover:border-ink"}`}>Get started</Link>
            </div>
          ))}
        </div>
      </section>

      <section id="demo" className="mx-auto max-w-xl scroll-mt-6 px-4 pb-20 sm:px-8">
        <div className="card p-6 sm:p-8">
          <h2 className="text-center text-3xl">Get a free demo</h2>
          <p className="mb-6 mt-1 text-center text-sm text-ink-mute">Leave your number. We’ll set up a sample wedding and call you back.</p>
          <LeadForm />
        </div>
      </section>

      <footer className="border-t border-line py-8 text-center text-xs text-ink-mute">© {new Date().getFullYear()} Wedding Guest Manager</footer>
    </div>
  );
}
