"use client";
import { Check, Copy, Eye, MessageCircle, QrCode, Search, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { InviteBadge, RsvpBadge } from "@/components/status-badges";
import { useToast } from "@/components/toast";
import { Button, EmptyState, Modal } from "@/components/ui";
import { useOrigin } from "@/components/use-origin";
import { QR } from "@/components/qr";
import { api, copyText } from "@/lib/client";
import { waLink } from "@/lib/phone";
import { timeAgo } from "@/lib/format";
import type { GuestDTO } from "@/lib/types";

export function InvitationsManager({ guests, couple, dateLabel, venue }: { guests: GuestDTO[]; couple: string; dateLabel: string; venue: string }) {
  const router = useRouter();
  const toast = useToast();
  const origin = useOrigin();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [qr, setQr] = useState<GuestDTO | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const rows = useMemo(() => guests.filter((g) => {
    const n = q.trim().toLowerCase();
    return (!n || g.name.toLowerCase().includes(n) || g.familyName.toLowerCase().includes(n)) && (!status || g.invitationStatus === status);
  }), [guests, q, status]);

  const link = (g: GuestDTO) => `${origin}/i/${g.token}`;
  const message = (g: GuestDTO) =>
    `Namaste ${g.name}! 🙏\n${couple} joyfully invite you to their wedding on ${dateLabel} at ${venue}.\n\nView your invitation and RSVP here:\n${link(g)}`;

  async function copy(g: GuestDTO) {
    (await copyText(link(g))) ? toast.success("Link copied") : toast.error("Could not copy the link");
  }
  async function markSent(g: GuestDTO, next: "SENT" | "NOT_SENT") {
    setBusy(g.id);
    const res = await api(`/api/guests/${g.id}`, "PATCH", { invitationStatus: next });
    setBusy(null);
    if (!res.ok) return toast.error(res.error);
    toast.success(next === "SENT" ? `Marked as sent to ${g.name}` : "Marked as not sent");
    router.refresh();
  }

  const sentCount = guests.filter((g) => g.invitationStatus !== "NOT_SENT").length;
  const viewed = guests.filter((g) => g.invitationStatus === "VIEWED").length;

  return (
    <>
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <Mini label="Invitations" value={guests.length} />
        <Mini label="Shared" value={`${sentCount}`} sub={`${guests.length - sentCount} not yet shared`} />
        <Mini label="Opened by guest" value={viewed} sub={sentCount ? `${Math.round((viewed / sentCount) * 100)}% of shared` : undefined} />
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute" />
          <input type="search" aria-label="Search invitations" className="input !pl-10" placeholder="Search guests…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select aria-label="Filter by invitation status" className="input sm:!w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All invitations</option><option value="NOT_SENT">Not sent</option><option value="SENT">Sent</option><option value="VIEWED">Viewed</option>
        </select>
      </div>

      <div className="card divide-y divide-line overflow-hidden">
        {rows.length === 0 && <EmptyState icon={<Send className="h-5 w-5" />} title="No invitations to show" body={guests.length ? "No guests match this filter." : "Add guests first — each one gets a private invitation link."} />}
        {rows.map((g) => (
          <div key={g.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-5">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2"><span className="font-medium">{g.name}</span><InviteBadge status={g.invitationStatus} /><RsvpBadge status={g.rsvpStatus} /></div>
              <div className="mt-1 truncate text-xs text-ink-mute">
                {origin ? link(g).replace(/^https?:\/\//, "") : "…"}
                {g.viewedAt && <> · opened {timeAgo(g.viewedAt)}</>}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <Button size="sm" variant="secondary" onClick={() => copy(g)}><Copy className="h-3.5 w-3.5" />Copy link</Button>
              <Button size="sm" variant="secondary" onClick={() => setQr(g)}><QrCode className="h-3.5 w-3.5" />QR</Button>
              {g.phone && (
                <a href={waLink(g.phone, message(g))} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-white px-3.5 py-1.5 text-[13px] font-medium transition-all hover:border-emerald-700 hover:text-emerald-800">
                  <MessageCircle className="h-3.5 w-3.5" />WhatsApp
                </a>
              )}
              <a href={`${link(g)}?preview=1`} target="_blank" rel="noopener noreferrer" aria-label={`Preview invitation for ${g.name}`}
                className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[13px] font-medium text-ink-soft transition hover:bg-ivory-deep"><Eye className="h-3.5 w-3.5" />Preview</a>
              {g.invitationStatus === "NOT_SENT"
                ? <Button size="sm" variant="ghost" loading={busy === g.id} onClick={() => markSent(g, "SENT")}><Check className="h-3.5 w-3.5" />Mark sent</Button>
                : <Button size="sm" variant="ghost" loading={busy === g.id} onClick={() => markSent(g, "NOT_SENT")}>Undo sent</Button>}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-ink-mute">WhatsApp opens a pre-filled chat on your device — send it yourself, then tap “Mark sent”. Automatic sending needs a messaging integration, which isn’t connected.</p>

      <Modal open={!!qr} onClose={() => setQr(null)} title={qr ? `Invitation for ${qr.name}` : ""}>
        {qr && (
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="rounded-2xl border border-gold/40 bg-white p-4"><QR value={link(qr)} size={220} /></div>
            <p className="break-all text-xs text-ink-mute">{link(qr)}</p>
            <div className="flex gap-2"><Button variant="secondary" onClick={() => copy(qr)}><Copy className="h-4 w-4" />Copy link</Button><Button variant="primary" onClick={() => window.print()}>Print</Button></div>
          </div>
        )}
      </Modal>
    </>
  );
}

const Mini = ({ label, value, sub }: { label: string; value: React.ReactNode; sub?: string }) => (
  <div className="card px-5 py-4"><div className="text-[13px] text-ink-mute">{label}</div><div className="font-serif text-3xl">{value}</div>{sub && <div className="text-xs text-ink-mute">{sub}</div>}</div>
);
