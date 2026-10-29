"use client";
import { AlertTriangle, Drumstick, Leaf } from "lucide-react";
import { useState } from "react";
import { COLORS, Donut, StackedBars } from "@/components/charts";
import { Stepper } from "@/components/stepper";
import { StatCard } from "@/components/ui";
import type { Stats } from "@/lib/stats";

export function FoodClient({ food, byCategory, pendingSeats, confirmed }: { food: Stats["food"]; byCategory: { name: string; veg: number; nonveg: number; unspecified: number }[]; pendingSeats: number; confirmed: number }) {
  const [expect, setExpect] = useState(60); // % of pending seats expected to attend
  const [buffer, setBuffer] = useState(5);
  const known = food.vegetarian + food.nonVegetarian;
  const vegShare = known ? food.vegetarian / known : 0.5;
  const expectedExtra = Math.round((pendingSeats * expect) / 100);
  const plan = Math.ceil((confirmed + expectedExtra) * (1 + buffer / 100));
  const planVeg = Math.round(plan * vegShare);

  return (
    <>
      <div className="mb-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard tone="green" label="Vegetarian" value={food.vegetarian} sub={known ? `${Math.round(vegShare * 100)}% of choices` : undefined} />
        <StatCard tone="red" label="Non-vegetarian" value={food.nonVegetarian} sub={known ? `${100 - Math.round(vegShare * 100)}% of choices` : undefined} />
        <StatCard tone="amber" label="Not yet specified" value={food.unspecified} sub="Confirmed, no food choice" />
        <StatCard label="Confirmed attendees" value={confirmed} />
      </div>

      <div className="mb-8 grid gap-4 lg:grid-cols-5">
        <div className="card p-6 lg:col-span-2">
          <h2 className="mb-1 text-xl">Meal split</h2>
          <p className="mb-2 text-xs text-ink-mute">Confirmed attendees by preference</p>
          <Donut center={known + food.unspecified} centerLabel="meals" data={[
            { name: "Vegetarian", value: food.vegetarian, color: COLORS.veg },
            { name: "Non-vegetarian", value: food.nonVegetarian, color: COLORS.nonveg },
            { name: "Not specified", value: food.unspecified, color: COLORS.muted },
          ]} />
          <div className="mt-2 flex justify-center gap-5 text-xs text-ink-soft">
            <span className="flex items-center gap-1.5"><Leaf className="h-3.5 w-3.5 text-emerald-700" />Veg</span>
            <span className="flex items-center gap-1.5"><Drumstick className="h-3.5 w-3.5 text-red-700" />Non-veg</span>
          </div>
        </div>
        <div className="card p-6 lg:col-span-3">
          <h2 className="mb-1 text-xl">By guest group</h2>
          <p className="mb-2 text-xs text-ink-mute">Which side of the guest list eats what</p>
          <StackedBars data={byCategory} series={[
            { key: "veg", name: "Vegetarian", color: COLORS.veg }, { key: "nonveg", name: "Non-vegetarian", color: COLORS.nonveg }, { key: "unspecified", name: "Not specified", color: COLORS.muted },
          ]} />
        </div>
      </div>

      <div className="mb-8 rounded-2xl border border-gold/40 bg-gold-wash p-6">
        <p className="eyebrow mb-1">Catering estimate</p>
        <h2 className="mb-5 text-2xl">Plan for about <span className="text-gold-dark">{plan}</span> plates</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block text-sm"><span className="mb-1 block text-ink-soft">Of {pendingSeats} pending seats, expect <strong>{expect}%</strong> to attend</span>
            <input type="range" min={0} max={100} step={5} value={expect} onChange={(e) => setExpect(+e.target.value)} className="w-full accent-[#B39555]" /></label>
          <div className="flex items-center justify-between text-sm"><span className="text-ink-soft">Safety buffer (%)</span><Stepper label="buffer" size="md" value={buffer} min={0} max={25} onChange={setBuffer} /></div>
        </div>
        <p className="mt-5 text-sm text-ink-soft">≈ <strong>{planVeg}</strong> vegetarian · <strong>{plan - planVeg}</strong> non-vegetarian, using today’s {Math.round(vegShare * 100)}/{100 - Math.round(vegShare * 100)} split. This is an estimate to help you brief the caterer — it changes as responses arrive.</p>
      </div>

      <div className="card overflow-hidden">
        <div className="flex items-center gap-2 border-b border-line px-6 py-4"><AlertTriangle className="h-4 w-4 text-amber-600" /><h2 className="text-xl">Dietary restrictions & allergies</h2></div>
        {food.notes.length === 0 ? <p className="px-6 py-10 text-center text-sm text-ink-mute">No restrictions or allergies reported yet.</p> : (
          <ul className="divide-y divide-line">
            {food.notes.map((n) => (
              <li key={n.id} className="flex flex-col gap-1 px-6 py-3.5 sm:flex-row sm:items-center sm:justify-between"><span className="font-medium">{n.name} <span className="text-xs font-normal text-ink-mute">· party of {n.attendees}</span></span><span className="text-sm text-ink-soft">{n.note}</span></li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
