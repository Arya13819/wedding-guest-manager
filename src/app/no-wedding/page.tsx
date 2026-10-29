import { redirect } from "next/navigation";
import { Mandala } from "@/components/ornament";
import { getCurrentUser } from "@/lib/auth";
import { LogoutButton } from "@/components/logout-button";

export const metadata = { title: "No wedding yet" };

export default async function NoWeddingPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <Mandala className="mb-5 h-14 w-14 text-gold" />
      <h1 className="text-4xl">Your wedding isn’t set up yet</h1>
      <p className="mt-3 max-w-sm text-sm text-ink-mute">Your account is active, but no wedding has been added to it. Please contact your account manager and they’ll set it up.</p>
      <div className="mt-6"><LogoutButton /></div>
    </main>
  );
}
