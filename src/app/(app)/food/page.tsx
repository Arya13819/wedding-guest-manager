import { FoodClient } from "./food-client";
import { PageHeader } from "@/components/ui";
import { requireWedding } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { CATEGORIES, CATEGORY_LABEL } from "@/lib/labels";
import { getStats } from "@/lib/stats";

export const metadata = { title: "Food Preferences" };

export default async function FoodPage() {
  const { wedding } = await requireWedding();
  const [s, guests] = await Promise.all([
    getStats(wedding.id),
    prisma.guest.findMany({ where: { weddingId: wedding.id, rsvpStatus: "CONFIRMED" }, select: { category: true, attendees: true, foodPreference: true } }),
  ]);
  const byCategory = CATEGORIES.map((c) => {
    const g = guests.filter((x) => x.category === c);
    const sum = (f: string | null) => g.filter((x) => x.foodPreference === f).reduce((a, x) => a + x.attendees, 0);
    return { name: CATEGORY_LABEL[c], veg: sum("VEGETARIAN"), nonveg: sum("NON_VEGETARIAN"), unspecified: sum(null) };
  });
  const pendingSeats = s.totals.pendingSeats;
  return (
    <>
      <PageHeader eyebrow="Catering" title="Food preferences" subtitle="Meals are counted per attending guest, based on the preference each party selected while responding." />
      <FoodClient food={s.food} byCategory={byCategory} pendingSeats={pendingSeats} confirmed={s.totals.confirmedAttendees} />
    </>
  );
}
