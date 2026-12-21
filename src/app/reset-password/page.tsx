import Link from "next/link";
import { AuthCard } from "@/components/auth-card";
import { peekToken } from "@/lib/tokens";
import { ResetForm } from "./reset-form";

export const metadata = { title: "Choose a new password" };
export const dynamic = "force-dynamic";

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const token = (await searchParams).token ?? "";
  // Only looked at here; the link is used up when the form is submitted.
  const { check } = await peekToken(token, "RESET_PASSWORD");
  if (check !== "ok") {
    return (
      <AuthCard title="This link doesn’t work">
        <p className="text-sm text-ink-soft">{check === "expired" ? "This reset link has expired (links work for 1 hour)." : check === "used" ? "This reset link has already been used, or a newer one was sent." : "This reset link isn’t valid."} Please ask for a new one.</p>
        <Link href="/forgot-password" className="mt-6 inline-flex rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-ivory hover:bg-black">Get a new link</Link>
      </AuthCard>
    );
  }
  return (
    <AuthCard title="Choose a new password" subtitle="You’ll be signed out on your other devices.">
      <ResetForm token={token} />
    </AuthCard>
  );
}
