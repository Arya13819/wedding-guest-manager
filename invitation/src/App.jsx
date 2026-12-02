import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CONFIG as C } from './config.js';
import { LilyStrip, LilyCorner, CoupleHeart, Bow } from './Blossom.jsx';
import { SvgDefs, FloralCorner, Ganesh, Divider, EventArt, Petals } from './Art.jsx';

const mapsUrl = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
const pad = (n) => String(n).padStart(2, '0');

/* ───────── 3D tilt: follows finger / mouse, and phone tilt where allowed without a prompt ───────── */
function useTilt(max = 9, gyro = false) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0, lastPointer = 0;
    const apply = (x, y) => { // x, y in 0..1
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty('--ry', `${((x - .5) * 2 * max).toFixed(2)}deg`);
        el.style.setProperty('--rx', `${((.5 - y) * 2 * max).toFixed(2)}deg`);
        el.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`);
        el.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
      });
    };
    const move = (e) => { lastPointer = Date.now(); const r = el.getBoundingClientRect(); apply((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); };
    const leave = () => apply(.5, .5);
    const orient = (e) => {
      if (Date.now() - lastPointer < 1500 || e.gamma == null) return;
      const c = (v) => Math.min(1, Math.max(0, v));
      apply(c(.5 + e.gamma / 50), c(.5 + (e.beta - 45) / 50));
    };
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', leave); el.addEventListener('pointercancel', leave);
    // iOS asks for permission for motion; we don't prompt guests, so tilt-by-phone works where no prompt is needed (most Android).
    const useGyro = gyro && 'DeviceOrientationEvent' in window && typeof DeviceOrientationEvent.requestPermission !== 'function';
    if (useGyro) window.addEventListener('deviceorientation', orient);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); el.removeEventListener('pointercancel', leave);
      if (useGyro) window.removeEventListener('deviceorientation', orient);
    };
  }, [max, gyro]);
  return ref;
}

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
    <div className={`gate ${phase}`} role="dialog" aria-label="निमंत्रण पुस्तक">
      <FloralCorner className="c tl" /><FloralCorner className="c br" />
      <div className="book-wrap">
        <button className="book" onClick={onOpen} aria-label="निमंत्रण खोलें">
          <span className="book-inner">
            <span className="inner-page"><Ganesh size={46} /><span className="hi">॥ श्री गणेशाय नमः ॥</span><span className="hi small">सपरिवार सादर आमंत्रण</span></span>
          </span>
          <span className="cover">
            <span className="frame f1" /><span className="frame f2" />
            <span className="cover-strip" aria-hidden="true"><LilyStrip /></span>
            <i className="orn o1" /><i className="orn o2" /><i className="orn o3" /><i className="orn o4" />
            <span className="cover-body">
              <Ganesh size={54} />
              <span className="hi gold big">शुभ विवाह</span>
              <span className="rule" />
              <span className="en gold names">SANJU &amp; GUDDU</span>
              <span className="en gold date">11 DECEMBER 2026</span>
            </span>
          </span>
        </button>
        <p className="hint hi">निमंत्रण खोलने के लिए स्पर्श करें</p>
      </div>
      <button className="skip" onClick={onSkip}>Skip · छोड़ें</button>
    </div>
  );
}

/* ───────── hero ───────── */
/* Reference-style card (blossom theme): quote → two families with addresses → request line → couple */
function BlossomCard() {
  const tilt = useTilt(8, true);
  return (
    <section className="hero bl-hero" aria-label="स्वागत">
      <div className="c3-idle"><div className="c3" ref={tilt}>
      <div className="arch">
        <span className="glare" aria-hidden="true" />
        <div className="strip" aria-hidden="true"><LilyStrip /></div>
        <div className="arch-in">
          <Bow /><LilyCorner className="l" /><LilyCorner className="r" /><CoupleHeart />
          <p className="hi bl-quote rise" style={{ '--d': '.1s' }}>वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ।<br />निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥</p>
          <p className="hi bl-ref rise" style={{ '--d': '.2s' }}>श्री गणेश वंदना</p>
          <div className="bl-fam rise" style={{ '--d': '.4s' }}>
            <p className="hi bl-name">श्रीमती ममता देवी एवं श्री भानुप्रकाश जी राजोरिया</p>
            {C.baraat.residence.map((l, i) => <p key={i} className="hi bl-addr">{l}</p>)}
          </div>
          <div className="bl-fam rise" style={{ '--d': '.6s' }}>
            <p className="hi bl-name">श्रीमती सुशीला देवी एवं श्री रत्तीराम जी कुमावत</p>
            <p className="hi bl-addr">निवासी — मनोहरपुर</p>
          </div>
          <p className="hi bl-req rise" style={{ '--d': '.8s' }}>
            आपको सपरिवार सादर आमंत्रित करते हैं, हमारे सुपुत्र <b>आयु. {C.groomHi}</b> एवं सुपुत्री <b>आयु. {C.brideHi}</b> के
            शुभ विवाह के मंगल अवसर पर — <b>{C.weddingDateHi}</b>
          </p>
        </div>
      </div>
      </div></div>
      <div className="scrollcue" aria-hidden="true"><span /></div>
    </section>
  );
}

function Hero() {
  if (document.documentElement.dataset.theme === 'blossom') return <BlossomCard />;
  return (
    <section className="hero" aria-label="स्वागत">
      <FloralCorner className="c tl" /><FloralCorner className="c tr" />
      <div className="arch">
        <div className="arch-in">
          <Ganesh size={44} />
          <p className="hi tiny gold-t rise" style={{ '--d': '.1s' }}>॥ श्री गणेशाय नमः ॥</p>
          <p className="hi sub rise" style={{ '--d': '.3s' }}>सपरिवार सादर आमंत्रण</p>
          <h1 className="names">
            <span className="hi big rise" style={{ '--d': '.5s' }}>{C.groomHi}</span>
            <span className="hi sang rise" style={{ '--d': '.8s' }}>संग</span>
            <span className="hi big rise" style={{ '--d': '1.1s' }}>{C.brideHi}</span>
          </h1>
          <p className="en eng rise" style={{ '--d': '1.4s' }}>Sanju &amp; Guddu (Komal)</p>
          <Divider className="rise" />
          <p className="hi date rise" style={{ '--d': '1.6s' }}>{C.weddingDateHi}</p>
          <p className="hi msg rise" style={{ '--d': '1.8s' }}>
            मंगल परिणय की मधुर बेला पर आपको सादर आमंत्रित करते हैं।<br />
            कृपया पधारकर वर-वधू को आशीर्वाद प्रदान कर अनुगृहीत करें।
          </p>
        </div>
      </div>
      <div className="scrollcue" aria-hidden="true"><span /></div>
    </section>
  );
}

/* ───────── countdown + calendar ───────── */
function useCountdown() {
  const target = new Date(C.countdownTarget).getTime();
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const diff = target - now;
  if (diff <= 0) return null;
  const s = Math.floor(diff / 1000);
  return { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
}

function addToCalendar() {
  const desc = 'संजू संग गुड्डू (कोमल) का शुभ विवाह।\\nपाणिग्रहण संस्कार रात्रि में शुभ मुहूर्त (शुभलग्न) के अनुसार होगा।\\nThe wedding ceremony is at night, according to the auspicious muhurat.\\nनिकासी सायं 3:15 बजे · विवाह स्थल: रमा मैरिज गार्डन, मनोहरपुर';
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sanju Guddu Invitation//HI', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
    `UID:sanju-guddu-${C.calendar.start}@invitation`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
    `DTSTART;VALUE=DATE:${C.calendar.start}`, `DTEND;VALUE=DATE:${C.calendar.endExclusive}`,
    'SUMMARY:शुभ विवाह — संजू संग गुड्डू (कोमल)', `LOCATION:${C.venues.wedding.name}`, `DESCRIPTION:${desc}`,
    'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:Wedding tomorrow', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: 'sanju-guddu-wedding.ics' });
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/* ───────── pull-to-reveal scroll ───────── */
const MAXH = 318;
function DateScroll() {
  const [p, setP] = useState(0);
  const pRef = useRef(0);
  const raf = useRef(0);
  const drag = useRef(null);
  const set = (v) => { pRef.current = v; setP(v); };
  const animateTo = useCallback((to) => {
    cancelAnimationFrame(raf.current);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { set(to); return; }
    const from = pRef.current, t0 = performance.now(), dur = 900 * Math.abs(to - from) + 150;
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    const step = (t) => { const k = Math.min((t - t0) / dur, 1); set(from + (to - from) * ease(k)); if (k < 1) raf.current = requestAnimationFrame(step); };
    raf.current = requestAnimationFrame(step);
  }, []);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const down = (e) => { cancelAnimationFrame(raf.current); drag.current = { y: e.clientY, p0: pRef.current, moved: 0 }; e.currentTarget.setPointerCapture(e.pointerId); };
  const move = (e) => { const d = drag.current; if (!d) return; const dy = e.clientY - d.y; d.moved = Math.max(d.moved, Math.abs(dy)); set(Math.min(1, Math.max(0, d.p0 + dy / MAXH))); };
  const up = () => { const d = drag.current; drag.current = null; if (!d) return; if (d.moved < 6) animateTo(pRef.current > .5 ? 0 : 1); else animateTo(pRef.current > .3 ? 1 : 0); };
  const key = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); animateTo(pRef.current > .5 ? 0 : 1); } if (e.key === 'ArrowDown') animateTo(1); if (e.key === 'ArrowUp') animateTo(0); };
  const open = p > 0.98;
  return (
    <div className="scroll-wrap">
      <p className="eyebrow en">SAVE THE DATE</p>
      <h2 className="hi sec-title">{open ? 'शुभ तिथि' : 'खींचकर देखें'}</h2>
      <div className="scroll">
        <div className="roller top" aria-hidden="true" />
        <div className="paper" style={{ height: p * MAXH }} aria-hidden={!open}>
          <div className="paper-in" style={{ height: MAXH, opacity: Math.min(1, p * 1.6) }}>
            <Ganesh size={34} />
            <p className="en eyebrow tiny-sp">SAVE THE DATE</p>
            <p className="hi wk">शुक्रवार</p>
            <p className="en day">11</p>
            <p className="hi mon">दिसम्बर</p>
            <p className="en yr">2026</p>
            <Divider />
            <p className="hi vn">रमा मैरिज गार्डन, मनोहरपुर</p>
          </div>
        </div>
        <div className="pull" role="button" tabIndex={0} aria-label={open ? 'स्क्रॉल बंद करें' : 'तिथि देखने के लिए खींचें या स्पर्श करें'}
          aria-expanded={open} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key}>
          <div className="roller" />
          <div className="tassel" style={{ opacity: p > 0.95 ? .85 : 1 }}><i className="cord" /><i className="knot" /><i className="fringe" /></div>
          <span className="pull-lbl en">{open ? 'TAP TO ROLL UP' : 'PULL DOWN OR TAP'}</span>
        </div>
      </div>
      <Countdown />
    </div>
  );
}

function Countdown() {
  const t = useCountdown();
  return (
    <div className="count">
      <p className="hi small">विवाह दिवस (11 दिसम्बर 2026) में शेष समय</p>
      {t ? (
        <div className="cells" role="timer" aria-label={`${t.d} दिन ${t.h} घंटे ${t.m} मिनट ${t.s} सेकंड शेष`}>
          {[['दिन', 'DAYS', t.d], ['घंटे', 'HRS', t.h], ['मिनट', 'MIN', t.m], ['सेकंड', 'SEC', t.s]].map(([hi, en, v]) => (
            <div key={en} className="cell"><b className="en">{pad(v)}</b><span className="hi">{hi}</span></div>
          ))}
        </div>
      ) : (
        <p className="hi celebrate">शुभ विवाह की हार्दिक शुभकामनाएँ — आज का दिन मंगलमय हो!</p>
      )}
      <p className="note hi">समय की गणना विवाह-तिथि के प्रारम्भ (भारतीय समय) से है; पाणिग्रहण संस्कार रात्रि शुभलग्नानुसार होगा।</p>
      <button className="btn ghost" onClick={addToCalendar}>कैलेंडर में जोड़ें · Add to Calendar</button>
    </div>
  );
}

/* ───────── events carousel ───────── */
function Events() {
  const ref = useRef(null);
  const [idx, setIdx] = useState(0);
  const flow = () => {
    const el = ref.current; if (!el) return;
    const center = el.scrollLeft + el.clientWidth / 2;
    for (const c of el.children) {
      const off = Math.max(-1.6, Math.min(1.6, (c.offsetLeft + c.offsetWidth / 2 - center) / (c.offsetWidth + 16)));
      c.style.setProperty('--off', off.toFixed(3)); c.style.setProperty('--abs', Math.abs(off).toFixed(3));
    }
  };
  useEffect(() => { flow(); window.addEventListener('resize', flow); return () => window.removeEventListener('resize', flow); }, []);
  const onScroll = () => {
    flow();
    const el = ref.current; const card = el.children[0]; if (!card) return;
    const step = card.offsetWidth + parseFloat(getComputedStyle(el).columnGap || 16);
    setIdx(Math.min(C.events.length - 1, Math.round(el.scrollLeft / step)));
  };
  const go = (dir) => { const el = ref.current; const card = el.children[0]; el.scrollBy({ left: dir * (card.offsetWidth + 16), behavior: 'smooth' }); };
  const goTo = (i) => { const el = ref.current; const card = el.children[0]; el.scrollTo({ left: i * (card.offsetWidth + 16), behavior: 'smooth' }); };
  return (
    <section className="events" aria-label="वैवाहिक कार्यक्रम">
      <Reveal><p className="eyebrow en">Swipe through the celebrations</p>
        <h2 className="hi sec-title">वैवाहिक कार्यक्रम</h2></Reveal>
      <div className="car-wrap">
        <button className="nav prev" onClick={() => go(-1)} aria-label="पिछला कार्यक्रम" disabled={idx === 0}>‹</button>
        <div className="car" ref={ref} onScroll={onScroll} tabIndex={0} role="region" aria-label="कार्यक्रम कार्ड, बाएँ-दाएँ स्वाइप करें">
          {C.events.map((e, i) => (
            <article className="ev" key={e.id} aria-label={`${i + 1} / ${C.events.length}`}>
              <div className="ev-top"><EventArt type={e.art} /></div>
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
        <button className="nav next" onClick={() => go(1)} aria-label="अगला कार्यक्रम" disabled={idx === C.events.length - 1}>›</button>
      </div>
      <div className="dots" role="tablist" aria-label="कार्यक्रम">
        {C.events.map((e, i) => <button key={e.id} role="tab" aria-selected={i === idx} aria-label={e.name} className={i === idx ? 'on' : ''} onClick={() => goTo(i)} />)}
      </div>
    </section>
  );
}

/* ───────── moments (illustrations; real photos if supplied) ───────── */
function Moments() {
  const photos = C.photos;
  const tilt = useTilt(10);
  return (
    <section className="moments" aria-label="शुभ विवाह">
      <Reveal><p className="eyebrow en">Moments</p><h2 className="hi sec-title">शुभ विवाह</h2></Reveal>
      <Reveal className="arches-3d"><div className="arches" ref={tilt}>
        {photos.length >= 2 ? (
          <>
            <div className="arch-card a1"><img src={photos[0]} alt="संजू और गुड्डू" loading="lazy" /></div>
            <div className="arch-card a2"><img src={photos[1]} alt="संजू और गुड्डू" loading="lazy" /></div>
          </>
        ) : (
          <>
            <div className="arch-card a1 art"><EventArt type="fire" /><span className="hi">मंगल परिणय</span></div>
            <div className="arch-card a2 art"><EventArt type="rings" /><span className="hi">शुभ विवाह</span></div>
          </>
        )}
      </div></Reveal>
    </section>
  );
}

/* ───────── venues / baraat ───────── */
function Venue({ v }) {
  return (
    <Reveal className="venue">
      <p className="eyebrow en tiny-sp">{v.title}</p>
      <h3 className="hi">{v.name}</h3>
      {v.lines.map((l, i) => <p key={i} className="hi small">{l}</p>)}
      <p className="hi when">{v.when}</p>
      <a className="btn" href={mapsUrl(v.mapQuery)} target="_blank" rel="noopener noreferrer">रास्ता देखें · Get Directions</a>
    </Reveal>
  );
}
function Venues() {
  return (
    <section className="venues" aria-label="स्थान">
      <Reveal><p className="eyebrow en">Location</p><h2 className="hi sec-title">कैसे पहुँचें</h2></Reveal>
      <Venue v={{ ...C.venues.wedding, title: 'विवाह · Wedding' }} />
      <Venue v={{ ...C.venues.reception, title: 'आशीर्वाद समारोह · Reception' }} />
      <Reveal className="baraat">
        <Divider />
        <h3 className="hi">बारात प्रस्थान</h3>
        <p className="hi note-b">{C.baraat.note}</p>
        <div className="times">
          <div><b className="hi">निकासी</b><span className="en">3:15 PM</span></div>
          <div><b className="hi">बस प्रस्थान</b><span className="en">4:30 PM</span></div>
        </div>
        <p className="hi small lab">निवास स्थान</p>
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
  const msg = `संजू संग गुड्डू (कोमल) के शुभ विवाह का निमंत्रण — 11 दिसम्बर 2026\n${url}`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); }
    catch { const t = document.createElement('textarea'); t.value = url; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }
    setCopied(true); setTimeout(() => setCopied(false), 2200);
  };
  return (
    <section className="contact" aria-label="संपर्क">
      <Reveal><p className="eyebrow en">Contact</p><h2 className="hi sec-title">संपर्क</h2>
        <p className="hi pname2">{C.contact.name}</p></Reveal>
      <Reveal className="phones">
        {C.contact.phones.map(p => <a key={p} className="btn phone" href={`tel:+91${p}`}><span aria-hidden="true">✆</span> <span className="en">{p}</span></a>)}
      </Reveal>
      <Reveal className="share">
        <a className="btn wa" href={`https://wa.me/?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener noreferrer">WhatsApp पर साझा करें</a>
        <button className="btn ghost" onClick={copy}>{copied ? 'लिंक कॉपी हो गया ✓' : 'लिंक कॉपी करें · Copy link'}</button>
        {preview && <p className="note hi">यह अभी प्रीव्यू पते पर चल रहा है; साझा करने से पहले इसे वेबसाइट पर प्रकाशित करें ताकि लिंक सबके लिए खुले।</p>}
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
    <button className="music" aria-label={playing ? 'संगीत बंद करें' : 'संगीत चलाएँ'} aria-pressed={playing}
      onClick={() => { const a = audioRef.current; if (a.paused) { a.play(); setPlaying(true); } else { a.pause(); setPlaying(false); } }}>
      {playing ? '♪' : '♪̸'}
    </button>
  );
}

/* ───────── app ───────── */
export default function App() {
  const [phase, setPhase] = useState(location.hash === '#open' ? 'open' : 'closed'); // (#open skips the book) closed → opening → open
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const startMusic = () => { if (C.audioSrc && audioRef.current) audioRef.current.play().then(() => setPlaying(true)).catch(() => {}); };
  const open = () => {
    if (phase !== 'closed') return;
    startMusic();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setPhase('open'); return; }
    setPhase('opening'); setTimeout(() => setPhase('open'), 2300);
  };
  const skip = () => { startMusic(); setPhase('open'); };
  useEffect(() => { document.body.style.overflow = phase === 'open' ? '' : 'hidden'; }, [phase]);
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
          <DateScroll />
          <Events />
          <Moments />
          <Venues />
          <Contact />
          <footer className="foot hi">॥ शुभ विवाह ॥</footer>
        </main>
      )}
      <Music audioRef={audioRef} playing={playing} setPlaying={setPlaying} />
    </>
  );
}
