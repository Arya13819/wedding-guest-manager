/** Small decorative motifs used across the product (line-art, gold). */
export function Mandala({ className = "h-16 w-16" }: { className?: string }) {
  const petals = Array.from({ length: 12 }, (_, i) => i * 30);
  return (
    <svg viewBox="-50 -50 100 100" className={className} fill="none" stroke="currentColor" strokeWidth="0.6" aria-hidden>
      {petals.map((r) => (
        <path key={r} transform={`rotate(${r})`} d="M0 -8 C 6 -18, 6 -30, 0 -42 C -6 -30, -6 -18, 0 -8 Z" />
      ))}
      {petals.map((r) => (
        <circle key={`c${r}`} transform={`rotate(${r + 15}) translate(0 -46)`} r="1.4" fill="currentColor" stroke="none" />
      ))}
      <circle r="6" />
      <circle r="2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Divider({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 text-gold ${className}`} aria-hidden>
      <span className="h-px w-16 bg-gradient-to-r from-transparent to-gold/70" />
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor"><path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" /></svg>
      <span className="h-px w-16 bg-gradient-to-l from-transparent to-gold/70" />
    </div>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span className="flex h-8 w-8 items-center justify-center rounded-full border border-gold/50 bg-gold-wash text-gold-dark"><Mandala className="h-6 w-6" /></span>
      <span className="font-serif text-xl font-semibold leading-none tracking-tight">Wedding Guest Manager</span>
    </span>
  );
}
