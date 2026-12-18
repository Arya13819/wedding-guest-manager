"use client";
import { ArrowLeft, Check, Drumstick, Leaf, MapPin, Shirt } from "lucide-react";
import { useEffect, useState } from "react";
import { BrandCredit, type Brand } from "@/components/brand-credit";
import { Divider, Mandala } from "@/components/ornament";
import { Stepper } from "@/components/stepper";
import { Button, Field, cn } from "@/components/ui";
import { api } from "@/lib/client";
import { normalizePhone } from "@/lib/phone";

type Food = "VEGETARIAN" | "NON_VEGETARIAN" | null;
type Guest = { name: string; phone: string; email: string; invitedCount: number; plusOneAllowed: boolean; rsvpStatus: "PENDING" | "CONFIRMED" | "DECLINED"; attendees: number; foodPreference: Food; dietaryNotes: string };
type Wedding = { partnerOne: string; partnerTwo: string; weekday: string; date: string; time: string; venue: string; city: string; blessing: string; message: string; deadline: string | null; deadlinePassed: boolean };
type Ev = { id: string; title: string; weekday: string; date: string; time: string; venue: string; description: string; dressCode: string };
type Step = "cover" | "invitation" | "rsvp" | "food" | "done";

export function Invitation({ token, guest, wedding, events, readOnly, brand }: { token: string; guest: Guest; wedding: Wedding; events: Ev[]; readOnly: boolean; brand: Brand | null }) {
  const responded = guest.rsvpStatus !== "PENDING";
  const [step, setStep] = useState<Step>("cover");
  const [saved, setSaved] = useState(guest);
  const [attending, setAttending] = useState<boolean | null>(responded ? guest.rsvpStatus === "CONFIRMED" : null);
  const [count, setCount] = useState(Math.max(1, Math.min(guest.attendees || guest.invitedCount, guest.invitedCount + (guest.plusOneAllowed ? 1 : 0))));
  const [name, setName] = useState(guest.name);
  const [phone, setPhone] = useState(guest.phone);
  const [email, setEmail] = useState(guest.email);
  const [food, setFood] = useState<Food>(guest.foodPreference);
  const [notes, setNotes] = useState(guest.dietaryNotes);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState("");

  const max = guest.invitedCount + (guest.plusOneAllowed ? 1 : 0);
  const couple = `${wedding.partnerOne} & ${wedding.partnerTwo}`;
  const go = (s: Step) => { setStep(s); window.scrollTo({ top: 0, behavior: "smooth" }); };
  useEffect(() => { document.title = `${couple} — Wedding Invitation`; }, [couple]);

  function validateDetails() {
    const e: Record<string, string> = {};
    if (name.trim().length < 2) e.name = "Please enter your name";
    if (normalizePhone(phone) === null) e.phone = "Enter a valid phone number, e.g. 98765 43210";
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) e.email = "Enter a valid email address";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function submit(food_: Food) {
    setBusy(true); setServerError("");
    const res = await api(`/api/rsvp/${token}`, "POST", { attending, attendees: attending ? count : 0, name, phone, email, foodPreference: attending ? food_ : null, dietaryNotes: attending ? notes : "" });
    setBusy(false);
    if (!res.ok) { setErrors(res.fields); return setServerError(res.error); }
    setSaved({ ...guest, name, phone, email, rsvpStatus: attending ? "CONFIRMED" : "DECLINED", attendees: attending ? count : 0, foodPreference: attending ? food_ : null, dietaryNotes: attending ? notes : "" });
    go("done");
  }

  function next() {
    if (readOnly) return setServerError("Preview mode — responses can only be submitted by the invited guest.");
    if (attending === null) return setServerError("Please choose whether you can attend.");
    if (!validateDetails()) return;
    setServerError("");
    attending ? go("food") : submit(null);
  }

  return (
    <div className="relative min-h-dvh overflow-x-clip bg-ivory">
      <Mandala className="pointer-events-none absolute -right-40 -top-40 h-[40rem] w-[40rem] text-gold/[0.12]" />
      <Mandala className="pointer-events-none absolute -bottom-52 -left-40 h-[36rem] w-[36rem] text-gold/[0.10]" />
      {readOnly && <div className="relative z-10 bg-ink px-4 py-2 text-center text-xs text-ivory">Organizer preview — this is what {guest.name.split(" ")[0]} sees. Views are not recorded.</div>}

      <main className="relative mx-auto flex min-h-dvh max-w-xl flex-col px-5 py-10 sm:py-16">
        <div key={step} className="animate-fade-up flex flex-1 flex-col">
          {step === "cover" && (
            <section className="flex flex-1 flex-col items-center justify-center text-center">
              <div className="w-full rounded-[2rem] border border-gold/50 bg-white/70 p-1.5 shadow-card">
                <div className="rounded-[1.65rem] border border-gold/30 px-6 py-12 sm:px-10 sm:py-16">
                  {wedding.blessing && <p className="mb-6 text-sm tracking-wide text-gold-dark">{wedding.blessing}</p>}
                  <Mandala className="mx-auto mb-6 h-20 w-20 text-gold" />
                  <p className="eyebrow">Together with their families</p>
                  <h1 className="mt-5 font-serif text-[3.2rem] font-medium leading-[1.02] sm:text-7xl">{wedding.partnerOne}<span className="my-1 block font-serif text-3xl italic text-gold">&</span>{wedding.partnerTwo}</h1>
                  <Divider className="my-7" />
                  <p className="font-serif text-xl">{wedding.date}</p>
                  <p className="mt-1 text-sm text-ink-mute">{wedding.venue}{wedding.city && `, ${wedding.city}`}</p>
                  <p className="mt-9 text-sm text-ink-soft">Dear <strong className="font-medium text-ink">{guest.name}</strong>,<br />you are warmly invited.</p>
                  <Button variant="gold" className="mt-6 !px-9 !py-3.5 text-base" onClick={() => go(responded ? "done" : "invitation")}>View Invitation</Button>
                </div>
              </div>
              {brand && <BrandCredit brand={brand} compact className="mt-8" />}
            </section>
          )}

          {step === "invitation" && (
            <section>
              <div className="rounded-[2rem] border border-gold/50 bg-white/80 p-1.5 shadow-card">
                <div className="rounded-[1.65rem] border border-gold/30 px-6 py-10 text-center sm:px-10">
                  {wedding.blessing && <p className="mb-5 text-sm text-gold-dark">{wedding.blessing}</p>}
                  <p className="eyebrow">You are invited to the wedding of</p>
                  <h2 className="mt-3 font-serif text-5xl leading-tight">{couple}</h2>
                  <Divider className="my-6" />
                  {wedding.message && <p className="mx-auto max-w-md font-serif text-lg italic leading-relaxed text-ink-soft">“{wedding.message}”</p>}
                  <div className="mt-8 rounded-2xl bg-gold-wash px-5 py-5">
                    <p className="eyebrow">{wedding.weekday}</p>
                    <p className="mt-1 font-serif text-3xl">{wedding.date}</p>
                    <p className="mt-1 text-sm text-ink-soft">{wedding.time} onwards</p>
                    <p className="mt-3 flex items-center justify-center gap-1.5 text-sm"><MapPin className="h-4 w-4 text-gold-dark" />{wedding.venue}{wedding.city && `, ${wedding.city}`}</p>
                    <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${wedding.venue} ${wedding.city}`)}`} target="_blank" rel="noopener noreferrer" className="mt-1.5 inline-block text-xs text-gold-dark underline underline-offset-4">Open in Maps</a>
                  </div>

                  {events.length > 0 && (<>
                    <h3 className="mb-4 mt-10 font-serif text-2xl">Celebrations</h3>
                    <ol className="space-y-0 text-left">
                      {events.map((ev, i) => (
                        <li key={ev.id} className="relative flex gap-4 pb-6 last:pb-0">
                          {i < events.length - 1 && <span className="absolute left-[0.55rem] top-5 h-full w-px bg-gold/40" aria-hidden />}
                          <span className="relative z-10 mt-1.5 h-[1.1rem] w-[1.1rem] shrink-0 rounded-full border-2 border-gold bg-ivory" />
                          <div>
                            <div className="font-serif text-xl leading-tight">{ev.title}</div>
                            <div className="text-sm text-ink-soft">{ev.weekday}, {ev.date} · {ev.time}</div>
                            <div className="text-sm text-ink-mute">{ev.venue}</div>
                            {ev.description && <div className="mt-0.5 text-sm text-ink-mute">{ev.description}</div>}
                            {ev.dressCode && <div className="mt-1 inline-flex items-center gap-1.5 text-xs text-gold-dark"><Shirt className="h-3.5 w-3.5" />{ev.dressCode}</div>}
                          </div>
                        </li>
                      ))}
                    </ol>
                  </>)}

                  <p className="mt-10 text-sm text-ink-mute">{wedding.deadline ? `Kindly respond by ${wedding.deadline}` : "Kindly let us know if you can join us"}</p>
                  <Button variant="gold" className="mt-4 !px-9 !py-3.5" onClick={() => go("rsvp")}>RSVP now</Button>
                </div>
              </div>
              {brand && <BrandCredit brand={brand} className="mt-10" />}
            </section>
          )}

          {step === "rsvp" && (
            <section>
              <Back onClick={() => go(responded ? "done" : "invitation")} />
              <h2 className="text-center font-serif text-[2.6rem] font-semibold uppercase leading-none tracking-[0.06em] sm:text-5xl">Will you attend?</h2>
              <p className="mt-3 text-center text-sm text-ink-mute">{wedding.deadlinePassed ? "The RSVP date has passed, but the couple would still love to hear from you." : wedding.deadline ? `Please reply by ${wedding.deadline}.` : "Please let us know."}</p>

              <div className="mt-8 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Will you attend?">
                <Choice active={attending === true} onClick={() => setAttending(true)} title="Yes, I'll attend" sub="Joyfully accepts" />
                <Choice active={attending === false} onClick={() => setAttending(false)} title="No, I can't attend" sub="Regretfully declines" />
              </div>

              {attending && (
                <div className="animate-fade-up mt-6 flex items-center justify-between rounded-2xl border border-line bg-white p-5">
                  <div><div className="font-medium">Number of attendees</div><div className="text-xs text-ink-mute">{guest.invitedCount} seat{guest.invitedCount > 1 ? "s" : ""} reserved{guest.plusOneAllowed ? " + 1 guest" : ""}</div></div>
                  <Stepper label="attendees" size="lg" value={count} min={1} max={max} onChange={setCount} />
                </div>
              )}

              {attending !== null && (
                <div className="animate-fade-up mt-6 space-y-4 rounded-2xl border border-line bg-white p-5">
                  <Field label="Your name" error={errors.name}>{(id, bad) => <input id={id} className={`input ${bad ? "input-error" : ""}`} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />}</Field>
                  <Field label="Phone / WhatsApp" error={errors.phone}>{(id, bad) => <input id={id} type="tel" inputMode="tel" className={`input ${bad ? "input-error" : ""}`} value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" placeholder="98765 43210" />}</Field>
                  <Field label="Email (optional)" error={errors.email}>{(id, bad) => <input id={id} type="email" className={`input ${bad ? "input-error" : ""}`} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />}</Field>
                </div>
              )}
              {serverError && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{serverError}</p>}
              <Button className="mt-6 w-full !py-3.5" variant="gold" loading={busy && attending === false} disabled={attending === null} onClick={next}>{attending === false ? "Send my response" : "Continue"}</Button>
            </section>
          )}

          {step === "food" && (
            <section>
              <Back onClick={() => go("rsvp")} />
              <p className="eyebrow text-center">Almost done</p>
              <h2 className="mt-2 text-center text-4xl sm:text-5xl">What would you like to eat?</h2>
              <p className="mt-3 text-center text-sm text-ink-mute">Applies to your party of {count}. This helps the family plan the feast.</p>
              <div className="mt-8 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Food preference">
                <FoodCard active={food === "VEGETARIAN"} onClick={() => setFood("VEGETARIAN")} icon={<Leaf className="h-7 w-7 text-emerald-700" strokeWidth={1.4} />} title="Vegetarian" sub="Pure vegetarian menu" />
                <FoodCard active={food === "NON_VEGETARIAN"} onClick={() => setFood("NON_VEGETARIAN")} icon={<Drumstick className="h-7 w-7 text-red-700" strokeWidth={1.4} />} title="Non-vegetarian" sub="Includes chicken & mutton" />
              </div>
              <Field className="mt-6" label="Dietary restrictions or allergies (optional)" error={errors.dietaryNotes}>{(id) => <textarea id={id} rows={3} maxLength={300} className="input" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Jain (no onion/garlic), peanut allergy" />}</Field>
              {serverError && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{serverError}</p>}
              <Button className="mt-6 w-full !py-3.5" variant="gold" disabled={!food} loading={busy} onClick={() => submit(food)}>Confirm my RSVP</Button>
            </section>
          )}

          {step === "done" && (
            <section className="text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-gold/50 bg-gold-wash text-gold-dark"><Check className="h-7 w-7" /></div>
              <h2 className="text-4xl sm:text-5xl">{saved.rsvpStatus === "CONFIRMED" ? "We can’t wait to celebrate with you" : "Thank you for letting us know"}</h2>
              <p className="mx-auto mt-3 max-w-sm text-sm text-ink-mute">{saved.rsvpStatus === "CONFIRMED" ? "Your RSVP has been received. Save the date!" : "We’ll miss you, and are grateful for your blessings."}</p>
              <div className="mx-auto mt-8 max-w-sm rounded-2xl border border-line bg-white p-5 text-left text-sm">
                <Row k="Name" v={saved.name} />
                <Row k="Response" v={saved.rsvpStatus === "CONFIRMED" ? "Attending" : "Not attending"} />
                {saved.rsvpStatus === "CONFIRMED" && (<>
                  <Row k="Attendees" v={String(saved.attendees)} />
                  <Row k="Food" v={saved.foodPreference === "VEGETARIAN" ? "Vegetarian" : saved.foodPreference === "NON_VEGETARIAN" ? "Non-vegetarian" : "—"} />
                  {saved.dietaryNotes && <Row k="Dietary notes" v={saved.dietaryNotes} />}
                </>)}
                <Row k="Date" v={`${wedding.date}, ${wedding.time}`} last />
              </div>
              <div className="mt-6 flex flex-col items-center gap-2">
                <Button variant="secondary" onClick={() => { setAttending(saved.rsvpStatus === "CONFIRMED"); setCount(Math.max(1, saved.attendees || 1)); setFood(saved.foodPreference); setNotes(saved.dietaryNotes); setServerError(""); go("rsvp"); }}>Change my response</Button>
                <button className="text-xs text-ink-mute underline underline-offset-4" onClick={() => go("invitation")}>View invitation again</button>
              </div>
              {brand && <BrandCredit brand={brand} className="mt-12" />}
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

const Back = ({ onClick }: { onClick: () => void }) => (
  <button onClick={onClick} className="mb-6 inline-flex items-center gap-1.5 text-sm text-ink-mute hover:text-ink"><ArrowLeft className="h-4 w-4" />Back</button>
);

const Row = ({ k, v, last }: { k: string; v: string; last?: boolean }) => (
  <div className={cn("flex justify-between gap-4 py-2", !last && "border-b border-line")}><span className="text-ink-mute">{k}</span><span className="text-right font-medium">{v}</span></div>
);

function Choice({ active, onClick, title, sub }: { active: boolean; onClick: () => void; title: string; sub: string }) {
  return (
    <button role="radio" aria-checked={active} onClick={onClick} className={cn("rounded-2xl border p-5 text-left transition-all", active ? "border-gold bg-gold-wash shadow-card ring-1 ring-gold" : "border-line-strong bg-white hover:border-ink")}>
      <span className={cn("mb-3 flex h-6 w-6 items-center justify-center rounded-full border", active ? "border-gold bg-gold text-white" : "border-line-strong")}>{active && <Check className="h-3.5 w-3.5" />}</span>
      <span className="block font-serif text-2xl leading-tight">{title}</span><span className="text-sm text-ink-mute">{sub}</span>
    </button>
  );
}

function FoodCard({ active, onClick, icon, title, sub }: { active: boolean; onClick: () => void; icon: React.ReactNode; title: string; sub: string }) {
  return (
    <button role="radio" aria-checked={active} onClick={onClick} className={cn("flex flex-col items-center rounded-2xl border px-4 py-8 text-center transition-all", active ? "border-gold bg-gold-wash shadow-card ring-1 ring-gold" : "border-line-strong bg-white hover:border-ink")}>
      <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-full border border-line bg-ivory">{icon}</span>
      <span className="font-serif text-2xl">{title}</span><span className="mt-0.5 text-sm text-ink-mute">{sub}</span>
    </button>
  );
}

