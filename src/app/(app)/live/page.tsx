import { LiveClient } from "./live-client";
import { PageHeader } from "@/components/ui";
import { requireWedding } from "@/lib/auth";
import { getStats } from "@/lib/stats";

export const metadata = { title: "Live Updates" };

export default async function LivePage() {
  const { wedding } = await requireWedding();
  const stats = await getStats(wedding.id);
  return (
    <>
      <PageHeader eyebrow="Live" title="RSVP updates" subtitle="Responses appear here as guests reply — this page refreshes itself every 15 seconds." />
      <LiveClient initial={JSON.parse(JSON.stringify(stats))} />
    </>
  );
}
