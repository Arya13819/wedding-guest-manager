import { SettingsClient } from "./settings-client";
import { PasswordForm } from "./password-form";
import { PageHeader } from "@/components/ui";
import { requireWedding } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { toEventDTO } from "@/lib/types";

export const metadata = { title: "Wedding Details" };

export default async function SettingsPage() {
  const { wedding, user } = await requireWedding();
  const events = await prisma.event.findMany({ where: { weddingId: wedding.id }, orderBy: { startsAt: "asc" } });
  return (
    <>
      <PageHeader eyebrow="Your celebration" title="Wedding details" subtitle="This is what guests see on their invitation." />
      <SettingsClient
        wedding={{ ...wedding, weddingDate: wedding.weddingDate.toISOString(), rsvpDeadline: wedding.rsvpDeadline?.toISOString() ?? null }}
        events={events.map(toEventDTO)}
      />
      <section id="account" className="mt-12 max-w-xl">
        <h2 className="mb-1 text-2xl">Account</h2>
        <p className="mb-4 text-sm text-ink-mute">Signed in as {user.email}. Change your password regularly, and always after first sign-in.</p>
        <PasswordForm disabled={!!user.impersonator} />
      </section>
    </>
  );
}
