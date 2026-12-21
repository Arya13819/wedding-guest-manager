import Link from "next/link";
import { Logo, Mandala } from "./ornament";

/** Centered single-card layout for the small account pages (verify email, forgot/reset password). */
export function AuthCard({ title, subtitle, children }: { title: string; subtitle?: React.ReactNode; children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col items-center px-5 py-10">
      <Link href="/" className="mb-10"><Logo /></Link>
      <div className="card w-full max-w-md animate-fade-up p-6 sm:p-8">
        <Mandala className="mb-5 h-11 w-11 text-gold" />
        <h1 className="text-3xl sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 text-sm text-ink-mute">{subtitle}</p>}
        <div className="mt-6">{children}</div>
      </div>
    </main>
  );
}
