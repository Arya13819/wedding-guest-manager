import Link from "next/link";
import { redirect } from "next/navigation";
import { Mandala } from "@/components/ornament";
import { getCurrentUser } from "@/lib/auth";
import { formatInr, PLAN_LABEL, PLAN_PRICE } from "@/lib/plans";
import { SignupForm } from "./signup-form";

export const metadata = { title: "Create your account" };

const PAID = ["STARTER", "PREMIUM", "AGENCY"] as const;
type PaidPlan = (typeof PAID)[number];

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const sp = await searchParams;
  const me = await getCurrentUser();
  if (me) redirect(me.role === "SUPER_ADMIN" && !me.impersonator ? "/admin" : "/dashboard");
  const plan = PAID.includes(sp.plan as PaidPlan) ? (sp.plan as PaidPlan) : undefined;

  return (
    <main className="relative grid min-h-dvh lg:grid-cols-2">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-ink p-12 text-ivory lg:flex">
        <Mandala className="pointer-events-none absolute -right-32 -top-32 h-[34rem] w-[34rem] text-gold/20" />
        <Mandala className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 text-gold/10" />
        <p className="eyebrow !text-gold">Wedding Guest Manager</p>
        <div className="relative">
          <h1 className="font-serif text-6xl leading-[1.05]">Start free.<br /><em className="text-gold">Upgrade</em> when you’re ready.</h1>
          <p className="mt-6 max-w-md text-ivory/70">Your account starts on the free Trial with 25 guests. Upgrade any time from Billing: pay by UPI, card or netbanking.</p>
        </div>
        <p className="text-xs text-ivory/40">No card needed to start.</p>
      </section>
      <section className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-md animate-fade-up">
          <Mandala className="mb-6 h-12 w-12 text-gold" />
          <h2 className="text-4xl">Create your account</h2>
          <p className="mb-8 mt-2 text-sm text-ink-mute">
            {plan
              ? <>You picked <strong className="text-ink">{PLAN_LABEL[plan]}</strong> ({formatInr(PLAN_PRICE[plan])}{plan === "AGENCY" ? " a month" : " per wedding"}). You’ll pay on the next screen; you can also start on the free Trial.</>
              : "Free Trial with 25 guests. Upgrade any time."}
          </p>
          <SignupForm plan={plan} />
          <p className="mt-6 text-center text-sm text-ink-mute">Already have an account? <Link href="/login" className="font-medium text-ink underline-offset-4 hover:underline">Sign in</Link></p>
        </div>
      </section>
    </main>
  );
}
