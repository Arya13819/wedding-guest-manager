import Link from "next/link";
import { AuthCard } from "@/components/auth-card";
import { ForgotForm } from "./forgot-form";

export const metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return (
    <AuthCard title="Forgot your password?" subtitle="Enter the email you sign in with. We’ll email you a link to choose a new password.">
      <ForgotForm />
      <p className="mt-6 text-center text-sm text-ink-mute"><Link href="/login" className="font-medium text-ink underline-offset-4 hover:underline">Back to sign in</Link></p>
    </AuthCard>
  );
}
