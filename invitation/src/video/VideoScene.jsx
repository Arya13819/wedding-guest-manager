import React, { useEffect, useRef } from 'react';
import { CONFIG as C } from '../config.js';
import { SvgDefs, Ganesh, Divider } from '../Art.jsx';
import { LilyStrip, LilyCorner, CoupleHeart, Bow } from '../Blossom.jsx';
import { EventIcon, MandalaLine, LilyLine } from '../Icons.jsx';

/* ─────────────────────────────────────────────────────────────
   3D invitation video scene (1080×1920 CSS px, rendered at 2× = 4K).
   Everything is driven by one function of time, setTime(t), so a
   renderer can step frame by frame (window.__setTime) with no jitter.
   ───────────────────────────────────────────────────────────── */

const W = 1080, H = 1920;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eInOut = (x) => (x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const eOut = (x) => 1 - (1 - x) ** 3;
const eIn = (x) => x * x * x;

/* ── timeline (seconds) ── */
const EV_START = 23.5, EV_LEN = 4.6;
const T = {
  book: [0, 17.5],
  date: [17.2, 23.8],
  events: C.events.map((_, i) => [EV_START + i * EV_LEN - .3, EV_START + (i + 1) * EV_LEN]),
};
const evEnd = EV_START + C.events.length * EV_LEN;
T.venue1 = [evEnd - .3, evEnd + 5.5];
T.venue2 = [T.venue1[1] - .3, T.venue1[1] + 5.5];
T.baraat = [T.venue2[1] - .3, T.venue2[1] + 6];
T.contact = [T.baraat[1] - .3, T.baraat[1] + 9];
export const DURATION = T.contact[1] + .5;

const HUD = [
  { from: T.date[0] + .4, to: T.date[1] - .6, title: 'Save the Date' },
  { from: EV_START, to: evEnd - .4, title: 'Vaivahik Karyakram', counter: true },
  { from: T.venue1[0] + .4, to: T.venue2[1] - .6, title: 'Kaise Pahunchein' },
  { from: T.baraat[0] + .4, to: T.baraat[1] - .6, title: 'Baraat' },
  { from: T.contact[0] + .4, to: T.contact[1] - 4.2, title: 'Sampark' },
];

/* deterministic random */
function rng(seed) { return () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff); }
const R = rng(42);
const PETALS = Array.from({ length: 34 }, (_, i) => ({
  x: R() * W, y: R() * 2200, v: 70 + R() * 90, s: 22 + R() * 26, amp: 30 + R() * 60, w: .4 + R() * .8, ph: R() * 6.28,
  rx: 40 + R() * 120, ry: 30 + R() * 100, kind: i % 5 === 0 ? 'marigold' : i % 3 === 0 ? 'cream' : 'rose',
}));
const BOKEH = Array.from({ length: 22 }, () => ({ x: R() * W, y: R() * H, r: 40 + R() * 120, a: .12 + R() * .25, w: .2 + R() * .5, ph: R() * 6.28, dx: (R() - .5) * 14 }));

/* ── a real-looking card: front + back + 4 edge faces ── */
function Card3D({ id, w, h, children, back = 'lily', extra = null }) {
  const D = 10;
  return (
    <div className="c3d" data-card={id} style={{ width: w, height: h, left: (W - w) / 2, top: (H - h) / 2 + 70 }}>
      <div className="face front">{children}<div className="shade" /><div className="glare" /></div>
      <div className="face back">{back === 'lily' && <LilyStrip />}<div className="back-frame" /></div>
      <div className="edge" style={{ width: D, height: h, left: (w - D) / 2, transform: `rotateY(-90deg) translateZ(${w / 2}px)` }} />
      <div className="edge" style={{ width: D, height: h, left: (w - D) / 2, transform: `rotateY(90deg) translateZ(${w / 2}px)` }} />
      <div className="edge" style={{ width: w, height: D, top: (h - D) / 2, transform: `rotateX(90deg) translateZ(${h / 2}px)` }} />
      <div className="edge" style={{ width: w, height: D, top: (h - D) / 2, transform: `rotateX(-90deg) translateZ(${h / 2}px)` }} />
      {extra}
    </div>
  );
}

function Corners() {
  return (<>
    <MandalaLine className="cm tl" /><MandalaLine className="cm br" />
    <LilyLine className="cl tr" /><LilyLine className="cl bl" />
  </>);
}

function MainCard() {
  return (
    <div className="mc">
      <div className="mc-strip"><LilyStrip /></div>
      <div className="mc-in">
        <div className="mc-bow"><Bow /></div>
        <div className="lc l"><LilyCorner /></div><div className="lc r"><LilyCorner /></div>
        <div className="mc-couple"><CoupleHeart /></div>
        <p className="mc-quote">Vakratunda Mahakaya Suryakoti Samaprabha,<br />Nirvighnam Kuru Me Deva Sarvakaryeshu Sarvada.</p>
        <p className="mc-ref">Shri Ganesh Vandana</p>
        <p className="mc-lab">{C.groom.label}</p>
        <p className="mc-name">{C.groom.name}</p>
        <p className="mc-par">{C.groom.parents}</p>
        <p className="mc-sang">sang</p>
        <p className="mc-lab">{C.bride.label}</p>
        <p className="mc-name">{C.bride.name}</p>
        <p className="mc-par">{C.bride.parents}</p>
      </div>
    </div>
  );
}

function CoverFront() {
  return (
    <div className="mc cover-f">
      <div className="mc-strip"><LilyStrip /></div>
      <div className="cv-in">
        <Ganesh size={120} color="#B98A52" />
        <p className="cv-title">Shubh Vivah</p>
        <span className="cv-rule" />
        <p className="cv-names">SANJU &amp; GUDDU</p>
        <p className="cv-date">11 DECEMBER 2026</p>
      </div>
    </div>
  );
}
function CoverBack() {
  return (
    <div className="cover-b">
      <Ganesh size={130} color="#B98A52" />
      <p className="cb-1">॥ Shri Ganeshay Namah ॥</p>
      <p className="cb-2">Saparivaar Saadar Aamantran</p>
    </div>
  );
}

function DateCard() {
  return (
    <div className="pc dc"><Corners />
      <Ganesh size={96} color="#B98A52" />
      <p className="pc-title">Shubh Tithi</p>
      <div className="dc-row">
        <div className="dc-side"><span>Shukravaar</span><small>FRIDAY</small></div>
        <div className="dc-day"><b>11</b></div>
        <div className="dc-side"><span>December</span><small>2026</small></div>
      </div>
      <div className="pc-div"><Divider /></div>
      <p className="dc-what">Panigrahan Sanskar · Raat, shubh lagn anusaar</p>
      <p className="dc-venue">{C.venues.wedding.name}</p>
    </div>
  );
}

function EventCard({ e, i }) {
  return (
    <div className="pc ec">
      <div className="ec-top">
        <MandalaLine className="ec-mandala" /><LilyLine className="ec-lily l" /><LilyLine className="ec-lily r" />
        <div className="ec-icon"><EventIcon type={e.art} /></div>
      </div>
      <div className="ec-body">
        <p className="ec-no">{i + 1} / {C.events.length}</p>
        <p className="ec-name">{e.name}</p>
        <div className="pc-div"><Divider /></div>
        <p className="ec-date">{e.date}</p>
        <p className="ec-time">{e.time}</p>
        {e.place && <p className="ec-place">{e.place}</p>}
        {e.placeLines && e.placeLines.map((l, k) => <p key={k} className="ec-pl">{l}</p>)}
      </div>
    </div>
  );
}

function Pin() {
  return (
    <svg className="pin" viewBox="0 0 40 52" aria-hidden="true">
      <path d="M20 2 C 9 2, 2 10, 2 20 C 2 33, 20 50, 20 50 C 20 50, 38 33, 38 20 C 38 10, 31 2, 20 2Z" fill="url(#gMaroon)" />
      <circle cx="20" cy="20" r="7" fill="#F6E6D6" />
    </svg>
  );
}
function VenueCard({ v, label }) {
  return (
    <div className="pc vc"><Corners />
      <Pin />
      <p className="pc-eyebrow">{label}</p>
      <p className="vc-name">{v.name}</p>
      {v.lines.map((l, i) => <p key={i} className="vc-line">{l}</p>)}
      <div className="pc-div"><Divider /></div>
      <p className="vc-when">{v.when}</p>
    </div>
  );
}

function BaraatCard() {
  return (
    <div className="pc bc"><Corners />
      <div className="bc-icon"><EventIcon type="horn" /></div>
      <p className="pc-title">Baraat Prasthaan</p>
      <p className="bc-note">{C.baraat.note}</p>
      <div className="bc-times">
        <div><b>Nikasi</b><span>3:15 PM</span></div>
        <div><b>Bus Prasthaan</b><span>4:30 PM</span></div>
      </div>
      <p className="bc-lab">Niwas Sthaan</p>
      {C.baraat.residence.map((l, i) => <p key={i} className="bc-res">{l}</p>)}
    </div>
  );
}

function ContactCard() {
  return (
    <div className="pc cc"><Corners />
      <Ganesh size={90} color="#B98A52" />
      <p className="pc-title">Sampark</p>
      <p className="cc-name">{C.contact.name}</p>
      <div className="cc-phones">{C.contact.phones.map((p) => <p key={p}><span>✆</span> {p}</p>)}</div>
      <div className="pc-div"><Divider /></div>
      <p className="cc-cl1">{C.closing[0]}</p>
      <p className="cc-cl2">{C.closing[1]}</p>
    </div>
  );
}

/* ── motion ── */
function pose(t, [tin, tout], { enter = true, exit = true, dir = 1 } = {}) {
  if (t < tin || t > tout) return null;
  const h = t - tin;
  const en = enter ? eOut(seg(t, tin, tin + 1.4)) : 1;
  const ex = exit ? eIn(seg(t, tout - 1.1, tout)) : 0;
  let x = 0, y = 0, z = 0;
  let rx = 3 * Math.sin(h * .6 + .8), ry = 6 * Math.sin(h * .75), rz = .8 * Math.sin(h * .5);
  // enter: rise out of the depth, turning to face the camera
  x += dir * 520 * (1 - en); y += 160 * (1 - en); z += -1700 * (1 - en);
  ry += dir * -60 * (1 - en); rx += 18 * (1 - en); rz += dir * 6 * (1 - en);
  // exit: swing away to the left, showing the back of the card
  x += -1250 * ex; z += -350 * ex; ry += 75 * ex; rz += -7 * ex;
  const o = Math.min(1, en * 1.6) * (1 - .5 * ex * ex);
  const s = 1 + .035 * seg(t, tin, tout);
  return { x, y, z, rx, ry, rz, s, o, h, tin, tout };
}
const tf = (p) => `translate3d(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px,${p.z.toFixed(2)}px) rotateX(${p.rx.toFixed(3)}deg) rotateY(${p.ry.toFixed(3)}deg) rotateZ(${p.rz.toFixed(3)}deg) scale(${p.s.toFixed(4)})`;

export default function VideoScene() {
  const root = useRef(null);

  useEffect(() => {
    const $ = (sel) => root.current.querySelector(sel);
    const $$ = (sel) => [...root.current.querySelectorAll(sel)];
    const cards = {
      book: $('[data-card="book"]'), date: $('[data-card="date"]'),
      venue1: $('[data-card="venue1"]'), venue2: $('[data-card="venue2"]'), baraat: $('[data-card="baraat"]'), contact: $('[data-card="contact"]'),
    };
    const evCards = $$('[data-card^="ev"]');
    const cover = $('.cover'), shadow = $('.ground'), hud = $('.hud'), hudT = $('.hud-title'), hudC = $('.hud-count');
    const petals = $$('.petal'), bokeh = $$('.bokeh i'), sheen = $('.sheen'), endT = $('.end'), flash = $('.flash');

    const place = (el, p) => {
      if (!p) { el.style.visibility = 'hidden'; return; }
      el.style.visibility = 'visible'; el.style.opacity = p.o.toFixed(3); el.style.transform = tf(p);
      // light: glare sweeps across once after the card lands; turning away darkens the face
      const g = seg(p.h, 1.3, 3.1);
      el.querySelector('.front > .glare').style.backgroundPosition = `${(130 - 170 * g).toFixed(1)}% 0`;
      el.querySelector('.front > .shade').style.opacity = clamp(Math.abs(p.ry) / 110, 0, .45).toFixed(3);
    };

    function setTime(t) {
      // background: silk sheen drifting, bokeh twinkling
      sheen.style.transform = `translateX(${(-300 + ((t * 40) % 900)).toFixed(1)}px) rotate(18deg)`;
      bokeh.forEach((b, i) => { const d = BOKEH[i];
        b.style.transform = `translate(${(d.x + d.dx * t).toFixed(1)}px,${(d.y - 6 * t).toFixed(1)}px)`;
        b.style.opacity = (d.a * (.6 + .4 * Math.sin(t * d.w + d.ph))).toFixed(3); });

      // book: tilted closed invitation turns to camera, cover opens, inner card holds, then exits
      const bk = pose(t, T.book, { enter: false });
      if (bk) {
        const p0 = eInOut(seg(t, 0, 5.2));
        bk.rx += 30 * (1 - p0); bk.ry += -40 * (1 - p0); bk.rz += 7 * (1 - p0);
        bk.z += -900 * (1 - p0); bk.y += 120 * (1 - p0); bk.o = Math.min(1, t / .8) * bk.o;
        bk.h = t - 9.2;  // glare after the cover opens
      }
      place(cards.book, bk);
      const c = eInOut(seg(t, 5.6, 8.6));
      cover.style.transform = `translateZ(6px) rotateY(${(-178 * c).toFixed(2)}deg)`;
      cover.style.opacity = (1 - seg(t, 8.0, 8.9)).toFixed(3);
      cover.style.visibility = t < 8.9 ? 'visible' : 'hidden';

      place(cards.date, pose(t, T.date));
      evCards.forEach((el, i) => place(el, pose(t, T.events[i], { dir: i % 2 ? -1 : 1 })));
      place(cards.venue1, pose(t, T.venue1));
      place(cards.venue2, pose(t, T.venue2, { dir: -1 }));
      place(cards.baraat, pose(t, T.baraat));
      const ct = pose(t, T.contact, { exit: false });
      if (ct) { const z = eInOut(seg(t, T.contact[1] - 4.2, T.contact[1] - 2.6)); ct.z -= 900 * z; ct.y -= 220 * z; ct.o *= 1 - z; }
      place(cards.contact, ct);

      // soft ground shadow follows whichever card is active
      const all = [bk, pose(t, T.date), ...T.events.map((r) => pose(t, r)), pose(t, T.venue1), pose(t, T.venue2), pose(t, T.baraat), ct].filter(Boolean);
      const lead = all[all.length - 1];
      if (lead) {
        const k = clamp(1 + lead.z / 1700, .15, 1);
        shadow.style.opacity = (.55 * k * lead.o).toFixed(3);
        shadow.style.transform = `translate(${(lead.x * .6).toFixed(1)}px,0) scale(${(.55 + .45 * k).toFixed(3)},1)`;
      } else shadow.style.opacity = 0;

      // section title
      const hu = HUD.find((x) => t >= x.from && t <= x.to);
      if (hu) {
        const o = Math.min(seg(t, hu.from, hu.from + .6), 1 - seg(t, hu.to - .5, hu.to));
        hud.style.opacity = o.toFixed(3); hud.style.transform = `translateY(${(-20 * (1 - o)).toFixed(1)}px)`;
        if (hudT.textContent !== hu.title) hudT.textContent = hu.title;
        hudC.textContent = hu.counter ? `${Math.min(C.events.length, Math.floor((t - EV_START) / EV_LEN) + 1)} / ${C.events.length}` : '';
      } else hud.style.opacity = 0;

      // ending title
      const e = seg(t, T.contact[1] - 2.8, T.contact[1] - 1.4);
      endT.style.opacity = eOut(e).toFixed(3); endT.style.transform = `translateY(${(40 * (1 - eOut(e))).toFixed(1)}px) scale(${(.96 + .04 * e).toFixed(3)})`;
      flash.style.opacity = (Math.max(0, 1 - t / 1.2) + seg(t, DURATION - .6, DURATION)).toFixed(3);

      // falling petals (rose, cream, marigold), each tumbling in 3D
      petals.forEach((el, i) => { const p = PETALS[i];
        const y = ((p.y + p.v * t) % 2200) - 140, x = p.x + p.amp * Math.sin(t * p.w + p.ph);
        el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotateX(${(t * p.rx + p.ph * 50).toFixed(1)}deg) rotateY(${(t * p.ry).toFixed(1)}deg) rotateZ(${(p.ph * 57).toFixed(1)}deg)`; });
    }

    window.__DURATION = DURATION;
    window.__setTime = (t) => { setTime(t); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))); };
    setTime(0);
    // preview in a normal browser: play in real time unless a renderer drives it (?render)
    let raf = 0;
    if (!/[?&]render\b/.test(location.search)) { const t0 = performance.now(); const loop = () => { setTime(((performance.now() - t0) / 1000) % DURATION); raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop); }
    document.fonts.ready.then(() => { window.__ready = true; });
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="stage" ref={root}>
      <SvgDefs />
      <div className="silk" /><div className="sheen" />
      <div className="bokeh">{BOKEH.map((b, i) => <i key={i} style={{ width: b.r * 2, height: b.r * 2, marginLeft: -b.r, marginTop: -b.r }} />)}</div>
      <div className="ground" />
      <div className="world">
        <Card3D id="book" w={880} h={1500}
          extra={<div className="cover"><div className="cv-face cv-front"><CoverFront /></div><div className="cv-face cv-back"><CoverBack /></div></div>}>
          <MainCard />
        </Card3D>
        <Card3D id="date" w={880} h={1180}><DateCard /></Card3D>
        {C.events.map((e, i) => <Card3D key={e.id} id={`ev${i}`} w={860} h={1260}><EventCard e={e} i={i} /></Card3D>)}
        <Card3D id="venue1" w={880} h={900}><VenueCard v={C.venues.wedding} label="Vivah · Wedding" /></Card3D>
        <Card3D id="venue2" w={880} h={1000}><VenueCard v={C.venues.reception} label="Aashirwad Samaroh · Reception" /></Card3D>
        <Card3D id="baraat" w={880} h={1340}><BaraatCard /></Card3D>
        <Card3D id="contact" w={880} h={1320}><ContactCard /></Card3D>
      </div>
      <div className="hud"><p className="hud-title" /><p className="hud-count" /></div>
      <div className="petals">{PETALS.map((p, i) => <i key={i} className={`petal ${p.kind}`} style={{ width: p.s, height: p.s * 1.25 }} />)}</div>
      <div className="end">
        <p className="end-1">॥ Shubh Vivah ॥</p>
        <p className="end-2">Sanju <span>❤</span> Guddu</p>
        <p className="end-3">Shukravaar, 11 December 2026</p>
        <p className="end-4">Aapke aagman ki prateeksha rahegi</p>
      </div>
      <div className="vignette" /><div className="flash" />
    </div>
  );
}
