"use client";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export const COLORS = { confirmed: "#4F7A5A", declined: "#B5483F", pending: "#D9C9A0", gold: "#B39555", ink: "#141210", veg: "#5E8B5F", nonveg: "#A9473E", muted: "#CFC7B3" };

const axis = { fontSize: 12, fill: "#8A857B" };
const tip = { borderRadius: 12, border: "1px solid #E7E1D4", boxShadow: "0 8px 24px -12px rgba(0,0,0,.2)", fontSize: 13 };

export function Donut({ data, center, centerLabel }: { data: { name: string; value: number; color: string }[]; center: string | number; centerLabel: string }) {
  const total = data.reduce((a, d) => a + d.value, 0);
  return (
    <div className="relative h-56 w-full" role="img" aria-label={data.map((d) => `${d.name}: ${d.value}`).join(", ")}>
      <ResponsiveContainer>
        <PieChart>
          <Pie data={total ? data : [{ name: "None", value: 1, color: COLORS.muted }]} dataKey="value" innerRadius="66%" outerRadius="92%" paddingAngle={total ? 2 : 0} stroke="none">
            {(total ? data : [{ color: COLORS.muted }]).map((d, i) => <Cell key={i} fill={d.color} />)}
          </Pie>
          {total > 0 && <Tooltip contentStyle={tip} />}
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <div className="font-serif text-4xl leading-none">{center}</div>
        <div className="mt-1 text-xs text-ink-mute">{centerLabel}</div>
      </div>
    </div>
  );
}

export function TrendArea({ data }: { data: { label: string; total: number }[] }) {
  return (
    <div className="h-64 w-full" role="img" aria-label="Cumulative RSVP responses over the last 14 days">
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={COLORS.gold} stopOpacity={0.35} /><stop offset="100%" stopColor={COLORS.gold} stopOpacity={0} /></linearGradient></defs>
          <CartesianGrid stroke="#EFEADD" vertical={false} />
          <XAxis dataKey="label" tick={axis} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={24} />
          <YAxis tick={axis} tickLine={false} axisLine={false} allowDecimals={false} />
          <Tooltip contentStyle={tip} formatter={(v) => [v, "Total responses"]} />
          <Area type="monotone" dataKey="total" stroke={COLORS.gold} strokeWidth={2} fill="url(#g)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DailyBars({ data }: { data: { label: string; confirmed: number; declined: number }[] }) {
  return (
    <div className="h-64 w-full" role="img" aria-label="Confirmed and declined responses per day">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid stroke="#EFEADD" vertical={false} />
          <XAxis dataKey="label" tick={axis} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={24} />
          <YAxis tick={axis} tickLine={false} axisLine={false} allowDecimals={false} />
          <Tooltip contentStyle={tip} cursor={{ fill: "#F4EFE4" }} />
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="confirmed" name="Confirmed" stackId="a" fill={COLORS.confirmed} radius={[0, 0, 0, 0]} />
          <Bar dataKey="declined" name="Declined" stackId="a" fill={COLORS.declined} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StackedBars({ data, series, height = 260 }: { data: Record<string, string | number>[]; series: { key: string; name: string; color: string }[]; height?: number }) {
  return (
    <div style={{ height }} className="w-full" role="img" aria-label={`Breakdown by category: ${series.map((s) => s.name).join(", ")}`}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }} barCategoryGap="28%">
          <CartesianGrid stroke="#EFEADD" vertical={false} />
          <XAxis dataKey="name" tick={axis} tickLine={false} axisLine={false} />
          <YAxis tick={axis} tickLine={false} axisLine={false} allowDecimals={false} />
          <Tooltip contentStyle={tip} cursor={{ fill: "#F4EFE4" }} />
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
          {series.map((s, i) => <Bar key={s.key} dataKey={s.key} name={s.name} stackId="a" fill={s.color} radius={i === series.length - 1 ? [4, 4, 0, 0] : 0} />)}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
