import Link from "next/link";
import { Logo } from "@/components/ornament";
import { LogoutButton } from "@/components/logout-button";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const newLeads = await prisma.lead.count({ where: { status: "NEW" } });
  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 border-b border-line bg-ivory/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <Link href="/admin" className="flex items-center gap-3"><Logo className="[&_span:last-child]:text-lg" /><span className="rounded-full bg-ink px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-gold">Admin</span></Link>
          <nav className="flex items-center gap-1 text-sm"><Link href="/admin" className="rounded-full px-3 py-1.5 hover:bg-ivory-deep">Clients</Link><Link href="/admin/leads" className="rounded-full px-3 py-1.5 hover:bg-ivory-deep">Leads{newLeads > 0 && <span className="ml-1.5 rounded-full bg-gold px-1.5 py-0.5 text-[11px] text-white">{newLeads}</span>}</Link><Link href="/admin/invoices" className="rounded-full px-3 py-1.5 hover:bg-ivory-deep">Invoices</Link></nav>
          <div className="flex items-center gap-3"><span className="hidden text-sm text-ink-mute sm:inline">{admin.name}</span><LogoutButton /></div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl animate-fade-up px-4 py-8 sm:px-8 sm:py-12">{children}</main>
    </div>
  );
}
