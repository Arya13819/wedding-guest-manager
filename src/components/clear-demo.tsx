"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client";
import { ConfirmModal, DemoBanner } from "./ui";
import { useToast } from "./toast";

export function ClearDemo() {
  const router = useRouter();
  const toast = useToast();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  async function clear() {
    setBusy(true);
    const res = await api<{ removed: number }>("/api/demo", "DELETE");
    setBusy(false);
    if (!res.ok) return toast.error(res.error);
    toast.success(`Removed ${res.data.removed} sample guests`);
    setConfirm(false);
    router.refresh();
  }
  return (
    <>
      <DemoBanner onClear={() => setConfirm(true)} />
      <ConfirmModal open={confirm} loading={busy} title="Clear sample data?" body="All sample guests and their sample RSVPs will be removed. Guests you added yourself are not affected." confirmLabel="Clear sample data" onConfirm={clear} onClose={() => setConfirm(false)} />
    </>
  );
}
