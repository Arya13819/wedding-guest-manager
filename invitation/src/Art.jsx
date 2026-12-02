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
        <filter id="fInset" x="-20%" y="-20%" width="140%" height="140%">
          <feComponentTransfer in="SourceAlpha" result="inv"><feFuncA type="table" tableValues="1 0" /></feComponentTransfer>
          <feGaussianBlur in="inv" stdDeviation="2.4" result="b" />
          <feOffset in="b" dx="1.6" dy="2.8" result="o" />
          <feFlood floodColor="#2e2019" floodOpacity=".65" result="c" />
          <feComposite in="c" in2="o" operator="in" result="s" />
          <feComposite in="s" in2="SourceAlpha" operator="in" result="si" />
          <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="si" /></feMerge>
        </filter>
        <filter id="fLift" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="1" dy="2.2" stdDeviation="1.4" floodColor="#6b2e1f" floodOpacity=".38" />
        </filter>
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

/* Small ornament for each event (stroke illustrations, gold + burgundy) */
export function EventArt({ type }) {
  const g = '#B88F55', m = '#742B46';
  const common = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round', strokeWidth: 2 };
  let body;
  switch (type) {
    case 'kalash':
      body = (<g {...common}>
        <path d="M60 78 C 40 78 36 58 46 50 L 50 44 H 70 L 74 50 C 84 58 80 78 60 78Z" stroke={m} />
        <path d="M46 56 H74 M44 64 H76" stroke={g} />
        <ellipse cx="60" cy="38" rx="9" ry="10" stroke={g} />
        <path d="M60 26 C 50 18 42 22 38 28 C 48 32 54 30 60 26 C 66 30 72 32 82 28 C 78 22 70 18 60 26Z" stroke="#7D9473" />
        <path d="M60 14 C 64 8 60 4 60 4 C 56 8 60 14 60 14Z" stroke={g} />
      </g>); break;
    case 'mandala':
      body = (<g {...common} stroke={m}>
        <circle cx="60" cy="46" r="8" /><circle cx="60" cy="46" r="30" stroke={g} />
        {Array.from({ length: 8 }).map((_, i) => <ellipse key={i} cx="60" cy="27" rx="6" ry="12" transform={`rotate(${i * 45} 60 46)`} />)}
        <circle cx="60" cy="46" r="38" stroke={g} strokeDasharray="1 5" />
      </g>); break;
    case 'mehndi':
      body = (<g {...common}>
        <path d="M60 78 C 36 64 36 36 52 28 C 62 24 70 32 62 42 C 56 50 46 46 48 40" stroke={m} />
        <path d="M60 78 C 84 64 84 36 68 28" stroke={m} />
        <path d="M60 70 V46 M52 60 L60 54 L68 60" stroke={g} />
        {[[40,40],[80,40],[60,20],[44,66],[76,66]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.4" stroke={g} />)}
      </g>); break;
    case 'drum':
      body = (<g {...common}>
        <ellipse cx="60" cy="34" rx="26" ry="8" stroke={m} />
        <path d="M34 34 C 36 66 84 66 86 34" stroke={m} />
        <path d="M40 40 L52 62 L64 40 L76 62 L84 42" stroke={g} />
        <path d="M24 16 L48 30 M96 16 L72 30" stroke={g} /><circle cx="22" cy="15" r="3" stroke={g} /><circle cx="98" cy="15" r="3" stroke={g} />
      </g>); break;
    case 'horn':
      body = (<g {...common}>
        <path d="M28 66 L88 22 C 94 20 98 26 94 32 L40 74Z" stroke={m} />
        <path d="M30 68 L22 76 M72 34 L82 44 M56 46 L66 56" stroke={g} />
        <path d="M24 28 c4 -6 8 -6 8 0 s-6 8 -2 14 M100 56 c4 -6 8 -6 8 0" stroke={g} />
      </g>); break;
    case 'fire':
      body = (<g {...common}>
        <path d="M60 62 C 40 54 46 34 58 24 C 56 36 66 38 66 30 C 78 40 80 56 60 62Z" stroke={m} />
        <path d="M60 58 C 52 54 54 46 60 40 C 62 46 68 48 66 54Z" stroke={g} />
        <path d="M32 70 H88 M38 76 H82" stroke={g} />
        <circle cx="26" cy="52" r="5" stroke={g} /><circle cx="94" cy="52" r="5" stroke={g} />
      </g>); break;
    default: // rings / reception
      body = (<g {...common}>
        <circle cx="48" cy="52" r="20" stroke={m} /><circle cx="72" cy="52" r="20" stroke={g} />
        <path d="M60 22 l5 -8 l-5 -6 l-5 6z" stroke={g} />
        <path d="M30 24 l4 4 M90 24 l-4 4 M20 40 h5 M95 40 h5" stroke={g} />
      </g>);
  }
  return <svg viewBox="0 0 120 90" className="event-art" aria-hidden="true">{body}</svg>;
}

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
