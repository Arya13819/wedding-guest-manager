"use client";
import { MailWarning } from "lucide-react";
import { useState } from "react";
import { api } from "@/lib/client";
import { useToast } from "./toast";
import { Button } from "./ui";

/** Shown to self-signed-up users until they confirm their email. */
export function VerifyBanner({ email, disabled }: { email: string; disabled?: boolean }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function resend() {
    setBusy(true);
    const res = await api("/api/auth/verify-email/resend", "POST");
    setBusy(false);
    if (!res.ok) return toast.error(res.error);
    setSent(true);
    toast.success(`A new link is on its way to ${email}.`);
  }

  return (
    <div role="status" className="mb-6 flex flex-col gap-3 rounded-2xl border border-gold/40 bg-gold-wash px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
      <p className="flex items-start gap-2 text-gold-dark">
        <MailWarning className="mt-0.5 h-4 w-4 shrink-0" />
        <span><strong className="font-semibold">Please confirm your email.</strong> We sent a link to {email}. You need it to upgrade your plan and get receipts.</span>
      </p>
      <Button size="sm" variant="secondary" className="shrink-0 whitespace-nowrap" loading={busy} disabled={disabled || sent} onClick={resend}>{sent ? "Sent" : "Resend email"}</Button>
    </div>
  );
}
