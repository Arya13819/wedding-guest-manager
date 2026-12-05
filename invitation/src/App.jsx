import React, { useEffect, useRef, useState } from 'react';
import { CONFIG as C } from './config.js';
import { LilyStrip, LilyCorner, CoupleHeart, Bow } from './Blossom.jsx';
import { ArchFrame, MandalaLine, LilyLine } from './Icons.jsx';
import { SvgDefs, FloralCorner, Ganesh, Divider, EventArt, Petals } from './Art.jsx';

const mapsUrl = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
const pad = (n) => String(n).padStart(2, '0');

/* ───────── reveal-on-scroll wrapper ───────── */
function Reveal({ children, className = '', as: Tag = 'div', delay = 0 }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!('IntersectionObserver' in window)) { setOn(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return <Tag ref={ref} className={`reveal ${on ? 'in' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</Tag>;
}

/* ───────── opening book ───────── */
function Book({ phase, onOpen, onSkip }) {
  return (
    <div className={`gate ${phase}`} role="dialog" aria-label="Nimantran">
      <FloralCorner className="c tl" /><FloralCorner className="c br" />
      <div className="book-wrap">
        <button className="book" onClick={onOpen} aria-label="Nimantran kholein">
          <span className="book-inner">
            <span className="inner-page"><Ganesh size={46} /><span className="hi">॥ Shri Ganeshay Namah ॥</span><span className="hi small">Saparivaar Saadar Aamantran</span></span>
          </span>
          <span className="cover">
            <span className="frame f1" /><span className="frame f2" />
            <span className="cover-strip" aria-hidden="true"><LilyStrip /></span>
            <i className="orn o1" /><i className="orn o2" /><i className="orn o3" /><i className="orn o4" />
            <span className="cover-body">
              <Ganesh size={54} />
              <span className="hi gold big">Shubh Vivah</span>
              <span className="rule" />
              <span className="en gold names">SANJU &amp; GUDDU</span>
              <span className="en gold date">11 DECEMBER 2026</span>
            </span>
          </span>
        </button>
        <p className="hint hi">Nimantran kholne ke liye touch karein</p>
      </div>
      <button className="skip" onClick={onSkip}>Skip</button>
    </div>
  );
}

/* ───────── hero ───────── */
/* Reference-style card (blossom theme): Ganesh vandana → groom & parents → bride & parents → couple */
function BlossomCard() {
  return (
    <section className="hero bl-hero" aria-label="Swagat">
      <div className="arch">
        <div className="strip" aria-hidden="true"><LilyStrip /></div>
        <div className="arch-in">
          <Bow /><LilyCorner className="l" /><LilyCorner className="r" /><CoupleHeart />
          <p className="hi bl-quote rise" style={{ '--d': '.1s' }}>Vakratunda Mahakaya Suryakoti Samaprabha,<br />Nirvighnam Kuru Me Deva Sarvakaryeshu Sarvada.</p>
          <p className="hi bl-ref rise" style={{ '--d': '.2s' }}>Shri Ganesh Vandana</p>
          <div className="bl-fam rise" style={{ '--d': '.4s' }}>
            <p className="hi bl-lab">{C.groom.label}</p>
            <p className="hi bl-person">{C.groom.name}</p>
            <p className="hi bl-addr">{C.groom.parents}</p>
          </div>
          <p className="hi bl-sang rise" style={{ '--d': '.55s' }}>sang</p>
          <div className="bl-fam rise" style={{ '--d': '.7s' }}>
            <p className="hi bl-lab">{C.bride.label}</p>
            <p className="hi bl-person">{C.bride.name}</p>
            <p className="hi bl-addr">{C.bride.parents}</p>
          </div>
        </div>
      </div>
      <div className="scrollcue" aria-hidden="true"><span /></div>
    </section>
  );
}

function Hero() {
  if (document.documentElement.dataset.theme === 'blossom') return <BlossomCard />;
  return (
    <section className="hero" aria-label="Swagat">
      <FloralCorner className="c tl" /><FloralCorner className="c tr" />
      <div className="arch">
        <div className="arch-in">
          <Ganesh size={44} />
          <p className="hi tiny gold-t rise" style={{ '--d': '.1s' }}>॥ Shri Ganeshay Namah ॥</p>
          <p className="hi sub rise" style={{ '--d': '.3s' }}>Saparivaar Saadar Aamantran</p>
          <h1 className="names">
            <span className="hi big rise" style={{ '--d': '.5s' }}>{C.groomHi}</span>
            <span className="hi sang rise" style={{ '--d': '.8s' }}>sang</span>
            <span className="hi big rise" style={{ '--d': '1.1s' }}>{C.brideHi}</span>
          </h1>
          <p className="en eng rise" style={{ '--d': '1.4s' }}>Sanju &amp; Guddu (Komal)</p>
          <Divider className="rise" />
          <p className="hi date rise" style={{ '--d': '1.6s' }}>{C.weddingDateHi}</p>
          <p className="hi msg rise" style={{ '--d': '1.8s' }}>
            Mangal parinay ki madhur bela par aapko saadar aamantrit karte hain.<br />
            Kripya padharkar var-vadhu ko aashirwad pradaan kar anugrahit karein.
          </p>
        </div>
      </div>
      <div className="scrollcue" aria-hidden="true"><span /></div>
    </section>
  );
}

/* ───────── countdown ───────── */
function useCountdown() {
  const target = new Date(C.countdownTarget).getTime();
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const diff = target - now;
  if (diff <= 0) return null;
  const s = Math.floor(diff / 1000);
  return { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
}

/* ───────── save-the-date card ───────── */
function SaveDate() {
  return (
    <div className="scroll-wrap">
      <Reveal><p className="eyebrow en">SAVE THE DATE</p><h2 className="hi sec-title">Shubh Tithi</h2></Reveal>
      <Reveal className="sd-card">
        <MandalaLine className="bg-mandala tl" /><MandalaLine className="bg-mandala br" />
        <LilyLine className="bg-lily tr" /><LilyLine className="bg-lily bl" />
        <Ganesh size={40} />
        <div className="sd-row">
          <div className="sd-side"><span className="hi">Shukravaar</span><small className="en">FRIDAY</small></div>
          <div className="sd-day"><b className="en">11</b></div>
          <div className="sd-side"><span className="hi">December</span><small className="en">2026</small></div>
        </div>
        <Divider />
        <p className="hi sd-what">Panigrahan Sanskar · Raat, shubh lagn anusaar</p>
        <p className="hi sd-venue">Rama Marriage Garden, Manoharpur</p>
        <a className="btn ghost sd-btn" href={mapsUrl(C.venues.wedding.mapQuery)} target="_blank" rel="noopener noreferrer">Rasta Dekhein · Directions</a>
      </Reveal>
      <Countdown />
    </div>
  );
}

function Countdown() {
  const t = useCountdown();
  return (
    <div className="count">
      <p className="hi small">Vivah divas (11 December 2026) mein shesh samay</p>
      {t ? (
        <div className="cells" role="timer" aria-label={`${t.d} din ${t.h} ghante ${t.m} minute ${t.s} second shesh`}>
          {[['Din', 'DAYS', t.d], ['Ghante', 'HRS', t.h], ['Minute', 'MIN', t.m], ['Second', 'SEC', t.s]].map(([hi, en, v]) => (
            <div key={en} className="cell"><b className="en">{pad(v)}</b><span className="hi">{hi}</span></div>
          ))}
        </div>
      ) : (
        <p className="hi celebrate">Shubh vivah ki haardik shubhkaamnayein — aaj ka din mangalmay ho!</p>
      )}
      <p className="note hi">Samay ki ganana vivah-tithi ke praarambh (Bharatiya samay) se hai; Panigrahan Sanskar raat mein shubh lagn anusaar hoga.</p>
    </div>
  );
}

/* ───────── events carousel ───────── */
const CARD_MS = 3000;   // each event card stays this long during the auto slideshow
function Events({ auto }) {
  const ref = useRef(null);
  const [idx, setIdx] = useState(0);
  const idxRef = useRef(0);
  const [inView, setInView] = useState(false);
  const onScroll = () => {
    const el = ref.current; const card = el.children[0]; if (!card) return;
    const step = card.offsetWidth + parseFloat(getComputedStyle(el).columnGap || 16);
    const i = Math.min(C.events.length - 1, Math.round(el.scrollLeft / step));
    idxRef.current = i; setIdx(i);
  };
  useEffect(() => {
    const el = ref.current; if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: .6 });
    io.observe(el); return () => io.disconnect();
  }, []);
  // auto-advance one card every CARD_MS while the carousel is on screen; the vertical slideshow
  // waits (data-busy) until the last card has been shown. A touch pauses it for 8 s.
  useEffect(() => {
    const el = ref.current;
    if (!auto || !inView) { el.dataset.busy = '0'; return; }
    const last = C.events.length - 1;
    let t = 0, pausedUntil = 0;
    el.dataset.busy = idxRef.current < last ? '1' : '0';
    const tick = () => {
      if (Date.now() < pausedUntil || document.hidden) { t = setTimeout(tick, 500); return; }
      if (idxRef.current >= last) { el.dataset.busy = '0'; return; }
      goTo(idxRef.current + 1);
      t = setTimeout(tick, CARD_MS);
    };
    const touch = () => { pausedUntil = Date.now() + 8000; };
    el.addEventListener('touchstart', touch, { passive: true }); el.addEventListener('pointerdown', touch);
    t = setTimeout(tick, CARD_MS);
    return () => { clearTimeout(t); el.dataset.busy = '0'; el.removeEventListener('touchstart', touch); el.removeEventListener('pointerdown', touch); };
  }, [auto, inView]);
  const go = (dir) => { const el = ref.current; const card = el.children[0]; el.scrollBy({ left: dir * (card.offsetWidth + 16), behavior: 'smooth' }); };
  const goTo = (i) => { const el = ref.current; const card = el.children[0]; el.scrollTo({ left: i * (card.offsetWidth + 16), behavior: 'smooth' }); };
  return (
    <section className="events" aria-label="Vaivahik Karyakram">
      <Reveal><p className="eyebrow en">Swipe through the celebrations</p>
        <h2 className="hi sec-title">Vaivahik Karyakram</h2></Reveal>
      <div className="car-wrap">
        <button className="nav prev" onClick={() => go(-1)} aria-label="Pichhla karyakram" disabled={idx === 0}>‹</button>
        <div className="car" ref={ref} onScroll={onScroll} tabIndex={0} role="region" aria-label="Karyakram cards, left-right swipe karein">
          {C.events.map((e, i) => (
            <article className="ev" key={e.id} aria-label={`${i + 1} / ${C.events.length}`}>
              <div className="ev-top"><MandalaLine className="bg-mandala" /><LilyLine className="bg-lily l" /><LilyLine className="bg-lily r" /><EventArt type={e.art} /></div>
              <div className="ev-body">
                <h3 className="hi">{e.name}</h3>
                <Divider />
                <p className="hi d">{e.date}</p>
                <p className="hi t">{e.time}</p>
                {e.place && <p className="hi pl">{e.place}</p>}
                {e.placeLines && <p className="hi pl2">{e.placeLines.map((l, k) => <span key={k}>{l}<br /></span>)}</p>}
              </div>
            </article>
          ))}
        </div>
        <button className="nav next" onClick={() => go(1)} aria-label="Agla karyakram" disabled={idx === C.events.length - 1}>›</button>
      </div>
      <div className="dots" role="tablist" aria-label="Karyakram">
        {C.events.map((e, i) => <button key={e.id} role="tab" aria-selected={i === idx} aria-label={e.name} className={i === idx ? 'on' : ''} onClick={() => goTo(i)} />)}
      </div>
    </section>
  );
}

/* ───────── moments (illustrations; real photos if supplied) ───────── */
function Moments() {
  const photos = C.photos;
  return (
    <section className="moments" aria-label="Shubh Vivah">
      <Reveal><p className="eyebrow en">Moments</p><h2 className="hi sec-title">Shubh Vivah</h2></Reveal>
      <Reveal className="arches">
        {photos.length >= 2 ? (
          <>
            <div className="arch-card a1"><img src={photos[0]} alt="Sanju aur Guddu" loading="lazy" /></div>
            <div className="arch-card a2"><img src={photos[1]} alt="Sanju aur Guddu" loading="lazy" /></div>
          </>
        ) : (
          <>
            <div className="arch-card a1 art"><ArchFrame /><LilyCorner className="l" /><LilyCorner className="r" />
              <EventArt type="fire" /><span className="hi">Mangal Parinay</span><small className="hi">Panigrahan Sanskar</small></div>
            <div className="arch-card a2 art"><ArchFrame /><LilyCorner className="l" /><LilyCorner className="r" />
              <EventArt type="rings" /><span className="hi">Shubh Vivah</span><small className="hi">11 December 2026</small></div>
          </>
        )}
      </Reveal>
    </section>
  );
}

/* ───────── venues / baraat ───────── */
function Venue({ v }) {
  return (
    <Reveal className="venue">
      <MandalaLine className="bg-mandala tl" /><MandalaLine className="bg-mandala br" />
      <LilyLine className="bg-lily tr" /><LilyLine className="bg-lily bl" />
      <p className="eyebrow en tiny-sp">{v.title}</p>
      <h3 className="hi">{v.name}</h3>
      {v.lines.map((l, i) => <p key={i} className="hi small">{l}</p>)}
      <p className="hi when">{v.when}</p>
      <a className="btn" href={mapsUrl(v.mapQuery)} target="_blank" rel="noopener noreferrer">Rasta Dekhein · Get Directions</a>
    </Reveal>
  );
}
function Venues() {
  return (
    <section className="venues" aria-label="Sthaan">
      <Reveal><p className="eyebrow en">Location</p><h2 className="hi sec-title">Kaise Pahunchein</h2></Reveal>
      <Venue v={{ ...C.venues.wedding, title: 'Vivah · Wedding' }} />
      <Venue v={{ ...C.venues.reception, title: 'Aashirwad Samaroh · Reception' }} />
      <Reveal className="baraat">
        <Divider />
        <h3 className="hi">Baraat Prasthaan</h3>
        <p className="hi note-b">{C.baraat.note}</p>
        <div className="times">
          <div><b className="hi">Nikasi</b><span className="en">3:15 PM</span></div>
          <div><b className="hi">Bus Prasthaan</b><span className="en">4:30 PM</span></div>
        </div>
        <p className="hi small lab">Niwas Sthaan</p>
        {C.baraat.residence.map((l, i) => <p key={i} className="hi small">{l}</p>)}
      </Reveal>
    </section>
  );
}

/* ───────── contact + share ───────── */
function Contact() {
  const [copied, setCopied] = useState(false);
  const url = typeof location !== 'undefined' ? location.href.split('#')[0] : '';
  const preview = /^(localhost|127\.|192\.168\.|10\.|0\.0\.0\.0)/.test(location.hostname) || location.protocol === 'file:' || /claudeusercontent|\.local$/.test(location.hostname);
  const msg = `Sanju sang Guddu (Komal) ke shubh vivah ka nimantran — 11 December 2026\n${url}`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); }
    catch { const t = document.createElement('textarea'); t.value = url; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }
    setCopied(true); setTimeout(() => setCopied(false), 2200);
  };
  return (
    <section className="contact" aria-label="Sampark">
      <Reveal><p className="eyebrow en">Contact</p><h2 className="hi sec-title">Sampark</h2>
        <p className="hi pname2">{C.contact.name}</p></Reveal>
      <Reveal className="phones">
        {C.contact.phones.map(p => <a key={p} className="btn phone" href={`tel:+91${p}`}><span aria-hidden="true">✆</span> <span className="en">{p}</span></a>)}
      </Reveal>
      <Reveal className="share">
        <a className="btn wa" href={`https://wa.me/?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener noreferrer">WhatsApp par share karein</a>
        <button className="btn ghost" onClick={copy}>{copied ? 'Link copy ho gaya ✓' : 'Link copy karein · Copy link'}</button>
        {preview && <p className="note hi">Yeh abhi preview address par chal raha hai; share karne se pehle ise website par publish karein taaki link sabke liye khule.</p>}
      </Reveal>
      <Reveal className="closing"><Divider />
        <p className="hi cl1">{C.closing[0]}</p><p className="hi cl2">{C.closing[1]}</p></Reveal>
    </section>
  );
}

/* ───────── music ───────── */
function Music({ audioRef, playing, setPlaying }) {
  if (!C.audioSrc) return null;
  return (
    <button className="music" aria-label={playing ? 'Music band karein' : 'Music chalayein'} aria-pressed={playing}
      onClick={() => { const a = audioRef.current; if (a.paused) { a.play(); setPlaying(true); } else { a.pause(); setPlaying(false); } }}>
      {playing ? '♪' : '♪̸'}
    </button>
  );
}

/* ───────── auto slideshow: one "slide" at a time, video-style transition between slides ─────────
   A slide = the run of consecutive blocks (headings, cards, the baraat box, …) that fits on the screen
   together. Only that slide's blocks are shown (the rest of the page is hidden), so nothing ever
   appears cut at the screen edge. A block taller than the screen gets its own slide(s) and is shown
   top first, then the rest of it. */
const HOLD_MS = 6000;        // time each slide stays still (5–7 s)
const RESUME_MS = 8000;      // after the guest touches/scrolls, wait this long before continuing
const FX = ['dip', 'wipe', 'iris'];
function useAutoScroll(active) {
  useEffect(() => {
    if (!active) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let timer = 0, dead = false, fxN = 0, cur = null, busy = false;
    const anims = [];
    const jump = (y) => window.scrollTo({ top: y, behavior: 'instant' });
    const veil = document.createElement('div');
    veil.className = 'ss-veil'; veil.setAttribute('aria-hidden', 'true');
    document.body.appendChild(veil);

    const blocksNow = () => {
      const out = [];
      document.querySelectorAll('main.page > *').forEach((sec, si) => {
        const kids = sec.tagName === 'SECTION' && sec.children.length ? [...sec.children] : [sec];
        kids.forEach((el) => {
          const r = el.getBoundingClientRect(); if (r.height < 1) return;
          const a = r.top + window.scrollY, b = a + (el.offsetHeight || r.height); // layout size (ignores our own scale)
          const last = out[out.length - 1];
          if (last && (r.height <= 48 || sec.tagName === 'FOOTER')) { last.b = Math.max(last.b, b); last.els.push(el); } // tiny bits (dots, hints) and the footer ride along
          else out.push({ a, b, els: [el], si });
        });
      });
      return out.sort((p, q) => p.a - q.a);
    };
    const slides = () => {
      const vh = window.innerHeight, max = Math.max(0, document.documentElement.scrollHeight - vh);
      const m = Math.min(14, vh * .02), room = vh - 2 * m, out = [];
      const bl = blocksNow();
      const clampY = (y) => Math.min(max, Math.max(0, Math.round(y)));
      for (let i = 0; i < bl.length;) {
        const g = [bl[i]]; let j = i + 1;
        while (j < bl.length && bl[j].si === g[0].si && bl[j].b - g[0].a <= room) g.push(bl[j++]); // never mix two sections on one slide
        const a = g[0].a, b = Math.max(...g.map((x) => x.b)), els = g.flatMap((x) => x.els);
        const main = els[0], h = main.offsetHeight || (b - a), k = room / h;
        if (b - a <= vh) {
          const y = clampY((a + b) / 2 - vh / 2), prev = out[out.length - 1];
          if (prev && prev.y === y && prev.si === g[0].si && !prev.part && !prev.scale) prev.els.push(...els); // both end up on the same final screen
          else out.push({ key: `${i}`, y, els, si: g[0].si });
        }
        else if (k >= .7) out.push({ key: `${i}`, y: clampY(a - m), els: [main], scale: k }); // a bit taller than the screen: shrink it to fit, whole
        else for (let y = a - m, p = 0; ; y += vh * .8, p++) {       // much taller: walk through it
          const yy = clampY(Math.min(y, b + m - vh));
          out.push({ key: `${i}.${p}`, y: yy, els, part: true });
          if (yy >= b + m - vh - 1 || yy >= max) break;
        }
        i = j;
      }
      return out;
    };
    const scaled = new Set();
    const unscale = () => { scaled.forEach((el) => { el.style.transform = ''; el.style.transformOrigin = ''; }); scaled.clear(); };
    const showOnly = ({ els, scale }) => {
      unscale();
      if (scale) { els[0].style.transformOrigin = '50% 0'; els[0].style.transform = `scale(${scale.toFixed(4)})`; scaled.add(els[0]); }
      const keep = new Set(els);
      blocksNow().forEach((x) => x.els.forEach((el) => { if (keep.has(el)) delete el.dataset.ss; else el.dataset.ss = 'off'; })); // (data attr: React re-renders className)
      els.forEach((el) => { if (el.classList.contains('reveal')) el.classList.add('in'); });
    };
    const showAll = () => { unscale(); document.querySelectorAll('[data-ss]').forEach((el) => { delete el.dataset.ss; }); };
    const schedule = (ms = HOLD_MS) => { clearTimeout(timer); timer = setTimeout(next, ms); };
    const play = (el, kf, o) => { const an = el.animate(kf, o); anims.push(an); return an.finished.catch(() => {}); };

    const enter = ({ els, scale = 1 }) => els.forEach((el, k) => play(el, [
      { opacity: 0, transform: `translateY(34px) scale(${(scale * .965).toFixed(4)})`, filter: 'blur(6px)' },
      { opacity: 1, transform: scale === 1 ? 'none' : `scale(${scale.toFixed(4)})`, filter: 'blur(0)' },
    ], { duration: 950, delay: 140 + k * 130, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }));

    async function go(s) {
      if (reduce) { jump(s.y); showOnly(s); cur = s; schedule(); return; }
      busy = true;
      if (cur && s.part && cur.els[0] === s.els[0]) {               // same tall card: glide on to its next part
        const from = window.scrollY, d = s.y - from, dur = 1800, t0 = performance.now();
        await new Promise((res) => { const st = (t) => { if (dead) return res(); const k = Math.min(1, (t - t0) / dur);
          jump(from + d * (k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2)); k < 1 ? requestAnimationFrame(st) : res(); }; requestAnimationFrame(st); });
      } else {
        const fx = FX[fxN++ % FX.length];
        veil.getAnimations().forEach((an) => an.cancel());
        veil.dataset.fx = fx;
        const IN = { duration: 520, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' };
        const OUT = { duration: 700, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' };
        if (fx === 'dip') await play(veil, [{ opacity: 0 }, { opacity: 1 }], IN);
        if (fx === 'wipe') await play(veil, [{ opacity: 1, transform: 'translateY(105%)' }, { opacity: 1, transform: 'translateY(0)' }], IN);
        if (fx === 'iris') await play(veil, [{ opacity: 1, clipPath: 'circle(0% at 50% 50%)' }, { opacity: 1, clipPath: 'circle(75% at 50% 50%)' }], IN);
        if (dead) return;
        jump(s.y); showOnly(s); enter(s);
        const out = fx === 'wipe'
          ? play(veil, [{ opacity: 1, transform: 'translateY(0)' }, { opacity: 1, transform: 'translateY(-105%)' }], OUT)
          : play(veil, [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: fx === 'iris' ? 'scale(1.15)' : 'scale(1)' }], OUT);
        out.then(() => { if (veil.dataset.fx === fx) veil.getAnimations().forEach((an) => an.cancel()); }); // back to the hidden resting state
      }
      cur = s; busy = false;
      if (!dead) schedule();
    }
    function next() {
      if (document.hidden || dead || busy) return;
      if (document.querySelector('.car[data-busy="1"]')) { schedule(1000); return; } // event cards still sliding
      const all = slides();
      let i = cur ? all.findIndex((s) => s.key === cur.key) : -1;
      if (i < 0) i = all.findIndex((s) => s.y >= window.scrollY - 8) - 1;        // after a manual scroll
      const s = all[Math.max(0, i + 1)];
      if (!s || (cur && s === all[i])) return;                                     // end of the page: stay there
      go(s);
    }
    // start: show the first slide cleanly (no transition), then carry on
    const first = slides().find((s) => s.y >= window.scrollY - 8) || slides()[0];
    if (first) { jump(first.y); showOnly(first); cur = first; }
    const interrupt = () => { if (busy) return; showAll(); cur = null; schedule(RESUME_MS); };
    const onVis = () => { if (document.hidden) clearTimeout(timer); else schedule(); };
    const evs = ['wheel', 'touchstart', 'keydown'];
    evs.forEach((ev) => window.addEventListener(ev, interrupt, { passive: true }));
    document.addEventListener('visibilitychange', onVis);
    schedule();
    return () => {
      dead = true; clearTimeout(timer); anims.forEach((an) => an.cancel());
      showAll(); veil.remove(); // (showAll also undoes any fit-to-screen scale)
      evs.forEach((ev) => window.removeEventListener(ev, interrupt));
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [active]);
}

/* ───────── app ───────── */
export default function App() {
  const [phase, setPhase] = useState(location.hash === '#open' ? 'open' : 'closed'); // (#open skips the book) closed → opening → open
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [auto, setAuto] = useState(true);
  useAutoScroll(phase === 'open' && auto);
  const startMusic = () => { const el = audioRef.current; if (C.audioSrc && el) { el.volume = 0.7; el.play().then(() => setPlaying(true)).catch(() => {}); } };
  const open = () => {
    if (phase !== 'closed') return;
    startMusic();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setPhase('open'); return; }
    setPhase('opening'); setTimeout(() => setPhase('open'), 2300);
  };
  const skip = () => { startMusic(); setPhase('open'); };
  useEffect(() => { document.body.style.overflow = phase === 'open' ? '' : 'hidden'; }, [phase]);
  // Music only while the page is on screen: pause when the guest switches app/tab, locks the phone
  // or leaves; resume on return only if it was playing (a manual pause stays paused).
  useEffect(() => {
    const el = audioRef.current; if (!el) return;
    let resume = false;
    const hide = () => { if (!el.paused) { resume = true; el.pause(); } };
    const onVis = () => {
      if (document.hidden) hide();
      else if (resume) { resume = false; el.play().catch(() => setPlaying(false)); }
    };
    const onPageHide = () => { hide(); };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('pagehide', onPageHide);
    return () => { document.removeEventListener('visibilitychange', onVis); window.removeEventListener('pagehide', onPageHide); };
  }, []);
  return (
    <>
      <SvgDefs />
      <div className="bg" aria-hidden="true" />
      <Petals enabled={phase !== 'closed' || true} />
      {C.audioSrc && <audio ref={audioRef} src={C.audioSrc} loop preload="none" />}
      {phase !== 'open' && <Book phase={phase} onOpen={open} onSkip={skip} />}
      {phase === 'open' && (
        <main className="page" id="top">
          <Hero />
          <SaveDate />
          <Events auto={auto} />
          <Moments />
          <Venues />
          <Contact />
          <footer className="foot hi">॥ Shubh Vivah ॥</footer>
        </main>
      )}
      <Music audioRef={audioRef} playing={playing} setPlaying={setPlaying} />
      {phase === 'open' && (
        <button className="auto-btn" onClick={() => setAuto(v => !v)} aria-pressed={auto}
          aria-label={auto ? 'Auto scroll band karein' : 'Auto scroll chalu karein'}>
          <span aria-hidden="true">{auto ? '❚❚' : '▶'}</span> Auto
        </button>
      )}
    </>
  );
}
