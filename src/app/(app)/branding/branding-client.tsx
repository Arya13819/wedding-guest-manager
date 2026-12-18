"use client";
import { ExternalLink, ImagePlus, Info, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { BrandCredit } from "@/components/brand-credit";
import { useToast } from "@/components/toast";
import { Badge, Button, Field } from "@/components/ui";
import { api } from "@/lib/client";
import { MAX_LOGO_BYTES, normalizeWebsite, websiteLabel } from "@/lib/branding";
import { formatPhone, normalizePhone } from "@/lib/phone";

type Initial = { brandName: string; brandTagline: string; brandPhone: string; brandWebsite: string; logo: string | null };

export function BrandingClient({ initial, wedding, blocked, previewUrl }: {
  initial: Initial;
  wedding: { label: string; showBranding: boolean; visible: boolean };
  blocked: string | null;
  previewUrl: string | null;
}) {
  const router = useRouter();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [f, setF] = useState({ brandName: initial.brandName, brandTagline: initial.brandTagline, brandPhone: initial.brandPhone ? formatPhone(initial.brandPhone) : "", brandWebsite: initial.brandWebsite });
  const [logo, setLogo] = useState(initial.logo);
  const [show, setShow] = useState(wedding.showBranding);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<null | "save" | "logo" | "toggle">(null);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF((x) => ({ ...x, [k]: e.target.value }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy("save"); setErrors({});
    const res = await api<{ brandWebsite?: string }>("/api/branding", "PATCH", f);
    setBusy(null);
    if (!res.ok) { setErrors(res.fields); if (!Object.keys(res.fields).length) toast.error(res.error); return; }
    if (res.data.brandWebsite !== undefined) setF((x) => ({ ...x, brandWebsite: res.data.brandWebsite! }));
    toast.success("Branding saved");
    router.refresh();
  }

  async function upload(file: File) {
    if (file.size > MAX_LOGO_BYTES) return toast.error(`The logo must be under ${MAX_LOGO_BYTES / 1024} KB.`);
    setBusy("logo");
    const body = new FormData();
    body.append("logo", file);
    try {
      const res = await fetch("/api/branding/logo", { method: "POST", body });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) return toast.error(json.error ?? "Upload failed.");
      setLogo(json.url);
      toast.success("Logo uploaded");
      router.refresh();
    } catch {
      toast.error("Network error — check your connection and try again.");
    } finally {
      setBusy(null);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function removeLogo() {
    setBusy("logo");
    const res = await api("/api/branding/logo", "DELETE");
    setBusy(null);
    if (!res.ok) return toast.error(res.error);
    setLogo(null);
    router.refresh();
  }

  async function toggle(next: boolean) {
    setShow(next);
    setBusy("toggle");
    const res = await api("/api/branding", "PATCH", { showBranding: next });
    setBusy(null);
    if (!res.ok) { setShow(!next); return toast.error(res.error); }
    router.refresh();
  }

  const website = normalizeWebsite(f.brandWebsite);
  const phone = normalizePhone(f.brandPhone);
  const preview = {
    name: f.brandName.trim() || "Your company name",
    tagline: f.brandTagline.trim(),
    phone: phone ?? "",
    website: website ?? "",
    websiteLabel: website ? websiteLabel(website) : "",
    logo,
  };

  return (
    <div className="grid gap-8 lg:grid-cols-5">
      <div className="space-y-6 lg:col-span-3">
        {blocked && (
          <div role="status" className="flex items-start gap-2.5 rounded-2xl border border-gold/40 bg-gold-wash px-4 py-3 text-sm text-gold-dark">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{blocked} <Link href="/billing" className="font-medium underline underline-offset-2">Go to Billing</Link></span>
          </div>
        )}

        <section className="card p-6">
          <h2 className="text-2xl">Logo</h2>
          <p className="mb-4 mt-1 text-sm text-ink-mute">PNG, JPG or WebP, up to {MAX_LOGO_BYTES / 1024} KB. A wide logo on a transparent background looks best.</p>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex h-20 w-40 items-center justify-center rounded-xl border border-dashed border-line-strong bg-ivory p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {logo ? <img src={logo} alt="Your logo" className="max-h-full max-w-full object-contain" /> : <span className="text-xs text-ink-mute">No logo yet</span>}
            </div>
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
            <Button type="button" variant="secondary" loading={busy === "logo"} onClick={() => fileRef.current?.click()}><ImagePlus className="h-4 w-4" />{logo ? "Change logo" : "Upload logo"}</Button>
            {logo && <Button type="button" variant="ghost" disabled={busy !== null} onClick={removeLogo}><Trash2 className="h-4 w-4" />Remove</Button>}
          </div>
        </section>

        <form onSubmit={save} className="card space-y-4 p-6" noValidate>
          <h2 className="text-2xl">Details</h2>
          <Field label="Company name" error={errors.brandName} hint="Shown on invitations. Leave blank to hide your branding everywhere.">
            {(id, bad) => <input id={id} className={`input ${bad ? "input-error" : ""}`} value={f.brandName} onChange={set("brandName")} maxLength={60} placeholder="Mehta Events" />}
          </Field>
          <Field label="Tagline (optional)" error={errors.brandTagline}>
            {(id, bad) => <input id={id} className={`input ${bad ? "input-error" : ""}`} value={f.brandTagline} onChange={set("brandTagline")} maxLength={80} placeholder="Destination weddings in Rajasthan" />}
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Phone (optional)" error={errors.brandPhone}>
              {(id, bad) => <input id={id} type="tel" inputMode="tel" className={`input ${bad ? "input-error" : ""}`} value={f.brandPhone} onChange={set("brandPhone")} placeholder="98765 43210" />}
            </Field>
            <Field label="Website or Instagram (optional)" error={errors.brandWebsite ?? (f.brandWebsite && website === null ? "Not a valid website" : undefined)}>
              {(id, bad) => <input id={id} className={`input ${bad ? "input-error" : ""}`} value={f.brandWebsite} onChange={set("brandWebsite")} placeholder="mehtaevents.in or @mehtaevents" />}
            </Field>
          </div>
          <div className="flex justify-end"><Button type="submit" loading={busy === "save"}>Save branding</Button></div>
        </form>

        <section className="card p-6">
          <h2 className="text-2xl">This wedding</h2>
          <label className="mt-3 flex cursor-pointer items-start gap-3 text-sm">
            <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[#B39555]" checked={show} disabled={busy === "toggle"} onChange={(e) => toggle(e.target.checked)} />
            <span>Show my branding on <strong className="font-medium">{wedding.label}</strong>’s invitations<span className="block text-xs text-ink-mute">Turn it off for clients who prefer their invitations without a planner credit.</span></span>
          </label>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
            {wedding.visible ? <Badge tone="green">Guests see your branding</Badge> : <Badge>Not shown to guests</Badge>}
            {previewUrl && <a href={previewUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-gold-dark underline-offset-4 hover:underline"><ExternalLink className="h-3.5 w-3.5" />Preview an invitation</a>}
          </div>
        </section>
      </div>

      <aside className="lg:col-span-2">
        <div className="sticky top-6">
          <p className="eyebrow mb-2">Preview</p>
          <div className="rounded-[2rem] border border-gold/50 bg-white/70 p-1.5 shadow-card">
            <div className="rounded-[1.65rem] border border-gold/30 px-6 py-10">
              <p className="text-center font-serif text-3xl leading-tight">{wedding.label}</p>
              <div className="mx-auto my-6 h-px w-24 bg-gold/40" />
              <BrandCredit brand={preview} />
            </div>
          </div>
          <p className="mt-2 text-xs text-ink-mute">This credit appears at the bottom of the invitation and the thank-you screen; a smaller one sits under the cover.</p>
        </div>
      </aside>
    </div>
  );
}
