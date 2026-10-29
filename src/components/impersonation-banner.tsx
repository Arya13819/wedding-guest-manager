"use client";
import { Eye } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client";
import { Button } from "./ui";

export function ImpersonationBanner({ client }: { client: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function exit() {
    setBusy(true);
    await api("/api/admin/impersonate/exit", "POST");
    router.replace("/admin");
    router.refresh();
  }
  return (
    <div className="mb-6 flex flex-col gap-2 rounded-2xl border border-ink bg-ink px-4 py-3 text-sm text-ivory sm:flex-row sm:items-center sm:justify-between">
      <span className="flex items-center gap-2"><Eye className="h-4 w-4 text-gold" />Support mode — you are viewing the app as <strong>{client}</strong>. Changes you make are real.</span>
      <Button size="sm" variant="gold" loading={busy} onClick={exit}>Exit to admin</Button>
    </div>
  );
}
