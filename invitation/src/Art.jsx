import React, { useEffect, useRef } from 'react';

/* Shared gradients — rendered once (0×0, NOT display:none, so gradients resolve everywhere) */
export function SvgDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="gRose" cx="45%" cy="40%" r="65%">
          <stop offset="0" stopColor="#F6C9D4" /><stop offset=".6" stopColor="#E7A3B5" /><stop offset="1" stopColor="#C98A9B" />
        </radialGradient>
        <radialGradient id="gRoseDeep" cx="50%" cy="50%" r="60%">
          <stop offset="0" stopColor="#B85D7B" /><stop offset="1" stopColor="#D9899F" />
        </radialGradient>
        <linearGradient id="gGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E3C791" /><stop offset=".5" stopColor="#B88F55" /><stop offset="1" stopColor="#E9D3A4" />
        </linearGradient>
        <linearGradient id="gLeaf" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#B8C7A6" /><stop offset="1" stopColor="#8DA383" />
        </linearGradient>
        <linearGradient id="gMaroon" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8E3254" /><stop offset="1" stopColor="#5B1F36" />
        </linearGradient>
        <radialGradient id="gLily" cx="50%" cy="85%" r="95%">
          <stop offset="0" stopColor="#F4C7B8" /><stop offset=".55" stopColor="#E7A596" /><stop offset="1" stopColor="#D9867A" />
        </radialGradient>
        <linearGradient id="gFlame" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#D8432B" /><stop offset=".55" stopColor="#F08A2C" /><stop offset="1" stopColor="#F9C74F" />
        </linearGradient>
        <linearGradient id="gHenna" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#B4532A" /><stop offset="1" stopColor="#7A2E12" />
        </linearGradient>
        <linearGradient id="gLilyPetal" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#FCEBDD" /><stop offset=".45" stopColor="#F3B5A2" /><stop offset="1" stopColor="#DE8676" />
        </linearGradient>
        <linearGradient id="gLilyBack" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#F4CDBE" /><stop offset="1" stopColor="#C9695B" />
        </linearGradient>
        <linearGradient id="gLeaf2" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#6F7F4E" /><stop offset="1" stopColor="#A9B585" />
        </linearGradient>
        <linearGradient id="gHole" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7E7870" /><stop offset=".35" stopColor="#99938A" /><stop offset="1" stopColor="#A9A399" />
        </linearGradient>
        <filter id="fWater" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="3" />
          <feGaussianBlur stdDeviation=".5" />
        </filter>
      </defs>
    </svg>
  );
}

export function Rose({ x = 0, y = 0, r = 30, rot = 0, deep = false }) {
  const fill = deep ? 'url(#gRoseDeep)' : 'url(#gRose)';
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} filter="url(#fWater)">
      <circle r={r} fill={fill} opacity=".55" />
      {[0, 1, 2, 3, 4].map(i => (
        <ellipse key={i} cx="0" cy={-r * 0.5} rx={r * 0.52} ry={r * 0.56} transform={`rotate(${i * 72})`}
          fill={fill} opacity=".78" stroke="#B3647D" strokeOpacity=".35" strokeWidth=".8" />
      ))}
      {[0, 1, 2, 3, 4].map(i => (
        <ellipse key={'b' + i} cx="0" cy={-r * 0.26} rx={r * 0.3} ry={r * 0.34} transform={`rotate(${i * 72 + 36})`}
          fill="#E2A0B3" opacity=".85" stroke="#A8506C" strokeOpacity=".4" strokeWidth=".7" />
      ))}
      <circle r={r * 0.2} fill="#B0526F" opacity=".9" />
      <path d={`M0 0 m${-r * 0.12} 0 a${r * 0.12} ${r * 0.12} 0 1 1 ${r * 0.24} 0 a${r * 0.2} ${r * 0.2} 0 1 1 ${-r * 0.4} 0`} fill="none" stroke="#7A2F4B" strokeOpacity=".6" strokeWidth=".9" />
    </g>
  );
}

function Leaf({ x, y, rot, s = 1 }) {
  return (
    <path d="M0 0 C 8 -10 22 -10 34 0 C 22 10 8 10 0 0Z" transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}
      fill="url(#gLeaf)" opacity=".85" stroke="#7D9473" strokeOpacity=".5" strokeWidth=".6" />
  );
}

export function FloralCorner({ className = '', size = 190 }) {
  return (
    <svg className={`corner ${className}`} viewBox="0 0 240 240" width={size} height={size} aria-hidden="true">
      <path d="M-5 120 C 50 110 100 90 150 40 M120 -5 C 110 50 90 100 40 150" fill="none" stroke="#8DA383" strokeOpacity=".6" strokeWidth="2" />
      {[[40,60,20],[70,40,35],[100,20,50],[20,100,-20],[40,140,-35],[60,80,0],[80,60,-60],[30,30,45],[120,50,-25],[55,115,70]].map(([x, y, a], i) => <Leaf key={i} x={x} y={y} rot={a} s={0.9} />)}
      <Rose x="52" y="52" r="40" rot="10" />
      <Rose x="122" y="26" r="24" rot="-20" deep />
      <Rose x="26" y="124" r="24" rot="30" deep />
      <Rose x="96" y="96" r="17" rot="50" />
      {[[150,10],[10,150],[140,70],[70,140]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3" fill="#E7A3B5" opacity=".8" />)}
    </svg>
  );
}

export function Ganesh({ size = 56, color = '#C4A16A' }) {
  return (
    <svg viewBox="0 0 80 80" width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <circle cx="40" cy="40" r="36" strokeWidth="1" opacity=".7" />
      <path d="M40 14 C 33 14 30 20 31 26 C 22 22 16 28 18 38 C 20 46 28 48 31 44 M40 14 C 47 14 50 20 49 26 C 58 22 64 28 62 38 C 60 46 52 48 49 44" />
      <path d="M40 26 C 34 28 34 40 38 48 C 41 54 36 60 31 58 M40 26 C 46 28 46 40 42 48" />
      <circle cx="35" cy="33" r="1.2" fill={color} /><circle cx="45" cy="33" r="1.2" fill={color} />
      <path d="M33 64 C 38 68 42 68 47 64" /><path d="M40 8 v4" />
    </svg>
  );
}

export function Divider({ className = '' }) {
  return (
    <svg className={`divider ${className}`} viewBox="0 0 240 24" aria-hidden="true">
      <path d="M4 12 H100 M140 12 H236" stroke="url(#gGold)" strokeWidth="1" />
      <path d="M120 3 C 126 8 126 16 120 21 C 114 16 114 8 120 3Z M104 12 C 110 8 112 8 116 12 C 112 16 110 16 104 12Z M136 12 C 130 8 128 8 124 12 C 128 16 130 16 136 12Z" fill="none" stroke="#C4A16A" strokeWidth="1.1" />
      <circle cx="100" cy="12" r="2" fill="#C4A16A" /><circle cx="140" cy="12" r="2" fill="#C4A16A" />
    </svg>
  );
}

/* Event icons: illustrated set lives in Icons.jsx */
export { EventIcon as EventArt } from './Icons.jsx';

/* Falling petals — canvas, pointer-events:none, paused when tab hidden / reduced motion */
export function Petals({ enabled = true }) {
  const ref = useRef(null);
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!enabled || reduce) return;
    const c = ref.current, ctx = c.getContext('2d');
    let w = 0, h = 0, raf, last = performance.now();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => { w = innerWidth; h = innerHeight; c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    resize(); addEventListener('resize', resize);
    const cols = ['#F2B8C6', '#E8A0B4', '#F8D3DC', '#DE8FA6', '#F5C6D0'];
    const N = innerWidth < 600 ? 16 : 26;
    const mk = (init) => ({ x: Math.random() * w, y: init ? Math.random() * h : -20, s: 6 + Math.random() * 12, vy: 18 + Math.random() * 38,
      sw: 14 + Math.random() * 30, ph: Math.random() * 6.28, rot: Math.random() * 6.28, vr: (Math.random() - .5) * 1.6, col: cols[(Math.random() * cols.length) | 0], a: .5 + Math.random() * .4 });
    const ps = Array.from({ length: N }, () => mk(true));
    const draw = (t) => {
      const dt = Math.min((t - last) / 1000, .05); last = t;
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        p.y += p.vy * dt; p.rot += p.vr * dt; p.ph += dt * 1.2;
        const x = p.x + Math.sin(p.ph) * p.sw;
        if (p.y > h + 20) Object.assign(p, mk(false));
        ctx.save(); ctx.translate(x, p.y); ctx.rotate(p.rot); ctx.scale(1, .6 + .4 * Math.cos(p.ph * 1.7));
        ctx.globalAlpha = p.a; ctx.fillStyle = p.col;
        ctx.beginPath(); ctx.moveTo(0, -p.s); ctx.bezierCurveTo(p.s * .9, -p.s * .5, p.s * .7, p.s * .8, 0, p.s); ctx.bezierCurveTo(-p.s * .7, p.s * .8, -p.s * .9, -p.s * .5, 0, -p.s); ctx.fill();
        ctx.restore();
      }
      raf = requestAnimationFrame(draw);
    };
    const vis = () => { cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(draw); } };
    document.addEventListener('visibilitychange', vis); raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', resize); document.removeEventListener('visibilitychange', vis); };
  }, [enabled]);
  return <canvas ref={ref} className="petals" aria-hidden="true" />;
}
