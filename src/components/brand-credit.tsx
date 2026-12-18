import { Globe, Phone } from "lucide-react";
import { formatPhone } from "@/lib/phone";
import { cn } from "./ui";

export type Brand = { name: string; tagline: string; phone: string; website: string; websiteLabel: string; logo: string | null };

/** "Celebration planned by …" — the planner's credit on guest invitations. */
export function BrandCredit({ brand, compact, className }: { brand: Brand; compact?: boolean; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center text-center", className)}>
      <p className="text-[11px] uppercase tracking-[0.2em] text-ink-mute">Celebration planned by</p>
      {brand.logo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={brand.logo} alt={`${brand.name} logo`} className={cn("mt-3 w-auto max-w-[12rem] object-contain", compact ? "max-h-10" : "max-h-14")} />
      )}
      <p className={cn("font-serif leading-tight", brand.logo ? "mt-2 text-lg" : "mt-1.5 text-xl")}>{brand.name}</p>
      {brand.tagline && <p className="mt-0.5 text-xs text-ink-mute">{brand.tagline}</p>}
      {!compact && (brand.phone || brand.website) && (
        <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-gold-dark">
          {brand.phone && <a href={`tel:${brand.phone}`} className="inline-flex items-center gap-1 underline-offset-4 hover:underline"><Phone className="h-3 w-3" />{formatPhone(brand.phone)}</a>}
          {brand.website && <a href={brand.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline-offset-4 hover:underline"><Globe className="h-3 w-3" />{brand.websiteLabel}</a>}
        </div>
      )}
    </div>
  );
}
