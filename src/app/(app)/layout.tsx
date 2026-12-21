import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { ImpersonationBanner } from "@/components/impersonation-banner";
import { VerifyBanner } from "@/components/verify-banner";
import { requireWedding } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { fmtDate } from "@/lib/format";
import { showsBrandingPage } from "@/lib/branding";
import { PLAN_LABEL } from "@/lib/plans";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, wedding, weddings, lock, expired } = await requireWedding();
  const used = await prisma.guest.count({ where: { weddingId: wedding.id, isDemo: false } });
  return (
    <AppShell
      couple={`${wedding.partnerOne} & ${wedding.partnerTwo}`}
      dateLabel={fmtDate(wedding.weddingDate)}
      userName={user.name}
      showBranding={showsBrandingPage(user.accountType, weddings.map((w) => w.plan))}
      switcher={{
        weddings: weddings.map((w) => ({ id: w.id, label: `${w.partnerOne} & ${w.partnerTwo}` })),
        currentId: wedding.id,
        canAdd: weddings.length < user.weddingLimit,
        planLabel: PLAN_LABEL[wedding.plan],
        used,
        limit: wedding.guestLimit,
        expired,
        lockLabel: lock === "agency-lapsed" ? "Subscription ended · read-only" : "Ended · read-only",
      }}
      banner={
        <>
          {user.impersonator && <ImpersonationBanner client={user.name} />}
          {user.needsVerification && <VerifyBanner email={user.email} disabled={!!user.impersonator} />}
          {lock === "ended" && (
            <div role="status" className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              This wedding ended on {fmtDate(wedding.expiresAt!)} and is now read-only. You can still view and export everything. Contact your account manager to extend it.
            </div>
          )}
          {lock === "agency-lapsed" && (
            <div role="status" className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              Your Agency subscription has ended, so this wedding is read-only. You can still view and export everything.{" "}
              <Link href="/billing" className="font-medium underline underline-offset-2">Renew from Billing</Link>
            </div>
          )}
        </>
      }
    >
      {children}
    </AppShell>
  );
}
