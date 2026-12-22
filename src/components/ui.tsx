"use client";
import clsx from "clsx";
import { Loader2, X } from "lucide-react";
import { createPortal } from "react-dom";
import { useEffect, useId, useRef } from "react";

export const cn = clsx;

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "gold" | "danger";
  size?: "sm" | "md";
  loading?: boolean;
};
export function Button({ variant = "primary", size = "md", loading, className, children, disabled, ...rest }: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50",
        size === "sm" ? "px-3.5 py-1.5 text-[13px]" : "px-5 py-2.5 text-sm",
        variant === "primary" && "bg-ink text-ivory hover:bg-black active:scale-[.98]",
        variant === "gold" && "bg-gold text-white hover:bg-gold-dark active:scale-[.98]",
        variant === "secondary" && "border border-line-strong bg-white text-ink hover:border-ink hover:bg-ivory",
        variant === "ghost" && "text-ink-soft hover:bg-ivory-deep hover:text-ink",
        variant === "danger" && "border border-red-200 bg-white text-red-700 hover:bg-red-50",
        className,
      )}
      {...rest}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

export function Field({ label, error, hint, children, className }: { label: string; error?: string; hint?: string; children: (id: string, invalid: boolean) => React.ReactNode; className?: string }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-medium text-ink-soft">{label}</label>
      {children(id, !!error)}
      {error ? <p role="alert" className="mt-1 text-xs text-red-600">{error}</p> : hint ? <p className="mt-1 text-xs text-ink-mute">{hint}</p> : null}
    </div>
  );
}

export function Badge({ tone = "neutral", children }: { tone?: "neutral" | "green" | "red" | "gold" | "blue" | "amber"; children: React.ReactNode }) {
  const tones = {
    neutral: "bg-ivory-deep text-ink-soft border-line",
    green: "bg-emerald-50 text-emerald-800 border-emerald-200",
    red: "bg-red-50 text-red-800 border-red-200",
    gold: "bg-gold-wash text-gold-dark border-gold/30",
    blue: "bg-sky-50 text-sky-800 border-sky-200",
    amber: "bg-amber-50 text-amber-800 border-amber-200",
  };
  return <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium", tones[tone])}>{children}</span>;
}

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    ref.current?.querySelector<HTMLElement>("input,select,textarea,button:not([aria-label=Close])")?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      prev?.focus?.();
    };
  }, [open, onClose]);
  if (!open || typeof document === "undefined") return null;
  // Rendered into <body>: an animated (transformed) parent would otherwise trap the "fixed" overlay inside it,
  // so the sticky header showed on top and the modal's top was hidden on short screens.
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" onClick={onClose} />
      <div ref={ref} className={cn("animate-fade-up relative max-h-[92dvh] w-full overflow-y-auto rounded-t-2xl bg-ivory p-5 shadow-2xl sm:rounded-2xl sm:p-7", wide ? "sm:max-w-2xl" : "sm:max-w-lg")}>
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 className="text-2xl">{title}</h2>
          <button aria-label="Close" onClick={onClose} className="rounded-full p-1.5 text-ink-mute hover:bg-ivory-deep hover:text-ink"><X className="h-5 w-5" /></button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}

export function ConfirmModal({ open, title, body, confirmLabel = "Delete", loading, onConfirm, onClose }: { open: boolean; title: string; body: string; confirmLabel?: string; loading?: boolean; onConfirm: () => void; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <p className="text-sm text-ink-soft">{body}</p>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button variant="primary" className="!bg-red-700 hover:!bg-red-800" loading={loading} onClick={onConfirm}>{confirmLabel}</Button>
      </div>
    </Modal>
  );
}

export function EmptyState({ icon, title, body, action }: { icon: React.ReactNode; title: string; body: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-gold/30 bg-gold-wash text-gold-dark">{icon}</div>
      <h3 className="text-xl">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-ink-mute">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function PageHeader({ eyebrow, title, subtitle, actions }: { eyebrow?: string; title: string; subtitle?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="eyebrow mb-1.5">{eyebrow}</p>}
        <h1 className="text-[2rem] leading-tight sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-1.5 max-w-xl text-sm text-ink-mute">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({ label, value, sub, tone }: { label: string; value: React.ReactNode; sub?: string; tone?: "gold" | "green" | "red" | "amber" }) {
  const dot = { gold: "bg-gold", green: "bg-emerald-600", red: "bg-red-600", amber: "bg-amber-500" }[tone ?? "gold"];
  return (
    <div className="card p-5 transition-shadow hover:shadow-md">
      <div className="flex items-center gap-2 text-[13px] text-ink-mute"><span className={cn("h-1.5 w-1.5 rounded-full", dot)} />{label}</div>
      <div className="mt-2 font-serif text-[2.6rem] leading-none tracking-tight">{value}</div>
      {sub && <div className="mt-2 text-xs text-ink-mute">{sub}</div>}
    </div>
  );
}

export function DemoBanner({ onClear, clearing }: { onClear?: () => void; clearing?: boolean }) {
  return (
    <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-gold/40 bg-gold-wash px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
      <p className="text-gold-dark"><strong className="font-semibold">Demonstration data.</strong> The guests and figures below are samples so you can explore the product. Clear them to start with your real list.</p>
      {onClear && <Button size="sm" variant="secondary" loading={clearing} onClick={onClear}>Clear sample data</Button>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton", className)} />;
}
