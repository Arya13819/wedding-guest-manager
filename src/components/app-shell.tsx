"use client";
import { Activity, BellRing, CreditCard, LayoutDashboard, Palette, LogOut, Mail, Menu, Settings, UtensilsCrossed, Users, X, ClipboardCheck } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import { Logo } from "./ornament";
import { WeddingSwitcher, type SwitcherProps } from "./wedding-switcher";
import { cn } from "./ui";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/guests", label: "Guests", icon: Users },
  { href: "/invitations", label: "Invitations", icon: Mail },
  { href: "/rsvps", label: "RSVPs", icon: ClipboardCheck },
  { href: "/food", label: "Food Preferences", icon: UtensilsCrossed },
  { href: "/reminders", label: "Reminders", icon: BellRing },
  { href: "/live", label: "Live Updates", icon: Activity },
  { href: "/settings", label: "Wedding Details", icon: Settings },
  { href: "/branding", label: "Branding", icon: Palette },
  { href: "/billing", label: "Billing", icon: CreditCard },
];

export function AppShell({ couple, dateLabel, userName, switcher, banner, showBranding, children }: { couple: string; dateLabel: string; userName: string; switcher: SwitcherProps; banner?: React.ReactNode; showBranding?: boolean; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  async function logout() {
    await api("/api/auth/logout", "POST");
    router.replace("/login");
    router.refresh();
  }

  const nav = (
    <nav className="flex flex-1 flex-col gap-0.5" aria-label="Main">
      {NAV.filter((n) => showBranding || n.href !== "/branding").map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(href + "/");
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined}
            className={cn("group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors", active ? "bg-ink text-ivory" : "text-ink-soft hover:bg-ivory-deep hover:text-ink")}>
            <Icon className={cn("h-[18px] w-[18px]", active ? "text-gold" : "text-ink-mute group-hover:text-ink")} strokeWidth={1.6} />
            {label}
          </Link>
        );
      })}
    </nav>
  );

  const footer = (
    <div className="mt-6 border-t border-line pt-4">
      <div className="mb-3 flex items-center gap-2.5 px-1">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gold-soft font-serif text-lg text-gold-dark">{userName[0]}</div>
        <div className="min-w-0 text-sm"><div className="truncate font-medium">{userName}</div><div className="text-xs text-ink-mute">Organizer</div></div>
      </div>
      <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-ink-soft hover:bg-ivory-deep"><LogOut className="h-[18px] w-[18px]" strokeWidth={1.6} />Sign out</button>
    </div>
  );

  const card = <WeddingSwitcher couple={couple} dateLabel={dateLabel} {...switcher} />;

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[17rem_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col overflow-y-auto border-r border-line bg-white/60 p-5 lg:flex">
        <Link href="/dashboard" className="mb-7 px-1"><Logo /></Link>
        {card}{nav}{footer}
      </aside>

      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-ivory/90 px-4 py-3 backdrop-blur lg:hidden">
        <Logo className="[&_span:last-child]:text-lg" />
        <button aria-label="Open menu" onClick={() => setOpen(true)} className="rounded-full p-2 hover:bg-ivory-deep"><Menu className="h-5 w-5" /></button>
      </header>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} />
          <div className="animate-fade-up absolute inset-y-0 right-0 flex w-72 max-w-[85vw] flex-col bg-ivory p-5 shadow-2xl">
            <button aria-label="Close menu" onClick={() => setOpen(false)} className="mb-4 self-end rounded-full p-2 hover:bg-ivory-deep"><X className="h-5 w-5" /></button>
            {card}{nav}{footer}
          </div>
        </div>
      )}

      <main className="min-w-0 px-4 py-6 sm:px-8 sm:py-10 lg:px-12">
        <div className="mx-auto max-w-6xl">{banner}<div className="animate-fade-up">{children}</div></div>
      </main>
    </div>
  );
}
