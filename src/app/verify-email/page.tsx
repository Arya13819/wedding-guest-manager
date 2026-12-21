import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { AuthCard } from "@/components/auth-card";
import { audit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { consumeToken, peekToken } from "@/lib/tokens";

export const metadata = { title: "Confirm your email" };
export const dynamic = "force-dynamic";

export default async function VerifyEmailPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const token = (await searchParams).token ?? "";
  const used = await consumeToken(token, "VERIFY_EMAIL");

  let verified = false;
  if (used.ok) {
    const user = await prisma.user.findUnique({ where: { id: used.userId } });
    if (user && !user.emailVerifiedAt) {
      await prisma.user.update({ where: { id: user.id }, data: { emailVerifiedAt: new Date() } });
      await audit({ id: user.id, name: user.name }, "account.email_verified", user.id, user.email);
    }
    verified = !!user;
  } else {
    // A link clicked twice (or opened by a mail scanner first) is fine if the email is already confirmed.
    const { userId } = await peekToken(token, "VERIFY_EMAIL");
    const user = userId ? await prisma.user.findUnique({ where: { id: userId }, select: { emailVerifiedAt: true } }) : null;
    verified = !!user?.emailVerifiedAt;
  }

  if (verified) {
    return (
      <AuthCard title="Email confirmed">
        <p className="flex items-start gap-2 text-sm text-ink-soft"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />Thank you! Your email is confirmed. You can now upgrade your plan, and receipts will come to this address.</p>
        <Link href="/dashboard" className="mt-6 inline-flex rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-ivory hover:bg-black">Go to my dashboard</Link>
      </AuthCard>
    );
  }
  return (
    <AuthCard title="This link doesn’t work">
      <p className="text-sm text-ink-soft">
        {!used.ok && used.reason === "expired" ? "This confirmation link has expired." : "This confirmation link isn’t valid any more (a newer one may have been sent)."}
        {" "}Sign in and use <strong>Resend email</strong> at the top of the page to get a new link.
      </p>
      <Link href="/login" className="mt-6 inline-flex rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-ivory hover:bg-black">Sign in</Link>
    </AuthCard>
  );
}
