"use client";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client";
import { Button } from "./ui";

export function LogoutButton() {
  const router = useRouter();
  return (
    <Button variant="secondary" onClick={async () => { await api("/api/auth/logout", "POST"); router.replace("/login"); router.refresh(); }}>
      Sign out
    </Button>
  );
}
