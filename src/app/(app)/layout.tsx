import { AppShell } from "@/components/app-shell";
import { ImpersonationBanner } from "@/components/impersonation-banner";
import { requireWedding } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { fmtDate } from "@/lib/format";
import { PLAN_LABEL } from "@/lib/plans";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, wedding, weddings, expired } = await requireWedding();
  const used = await prisma.guest.count({ where: { weddingId: wedding.id, isDemo: false } });
  return (
    <AppShell
      couple={`${wedding.partnerOne} & ${wedding.partnerTwo}`}
      dateLabel={fmtDate(wedding.weddingDate)}
      userName={user.name}
      switcher={{
        weddings: weddings.map((w) => ({ id: w.id, label: `${w.partnerOne} & ${w.partnerTwo}` })),
        currentId: wedding.id,
        canAdd: weddings.length < user.weddingLimit,
        planLabel: PLAN_LABEL[wedding.plan],
        used,
        limit: wedding.guestLimit,
        expired,
      }}
      banner={
        <>
          {user.impersonator && <ImpersonationBanner client={user.name} />}
          {expired && (
            <div role="status" className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              This wedding ended on {fmtDate(wedding.expiresAt!)} and is now read-only. You can still view and export everything. Contact your account manager to extend it.
            </div>
          )}
        </>
      }
    >
      {children}
    </AppShell>
  );
}
