"use client";
import { Minus, Plus } from "lucide-react";
import { cn } from "./ui";

export function Stepper({ value, min, max, onChange, label, size = "md" }: { value: number; min: number; max: number; onChange: (n: number) => void; label: string; size?: "md" | "lg" }) {
  const btn = cn("flex items-center justify-center rounded-full border border-line-strong bg-white transition hover:border-ink disabled:cursor-not-allowed disabled:opacity-35", size === "lg" ? "h-12 w-12" : "h-9 w-9");
  return (
    <div className="inline-flex items-center gap-4" role="group" aria-label={label}>
      <button type="button" className={btn} aria-label={`Decrease ${label}`} disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))}><Minus className="h-4 w-4" /></button>
      <span aria-live="polite" className={cn("min-w-[2ch] text-center font-serif tabular-nums", size === "lg" ? "text-5xl" : "text-2xl")}>{value}</span>
      <button type="button" className={btn} aria-label={`Increase ${label}`} disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))}><Plus className="h-4 w-4" /></button>
    </div>
  );
}
