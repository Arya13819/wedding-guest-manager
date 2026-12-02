import React from 'react';

/* Hand-drawn lily + couple + ribbon, used by the "blossom" theme (hidden in other themes via CSS). */
function Lily({ x, y, s = 1, rot = 0 }) {
  const petal = 'M0 0 C 15 -10, 17 -32, 3 -48 C 0 -44, -2 -46, -3 -47 C -17 -32, -15 -10, 0 0Z';
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {[0, 60, 120, 180, 240, 300].map(a => (
        <g key={a} transform={`rotate(${a})`}>
          <path d={petal} fill="url(#gLily)" stroke="#B9645A" strokeOpacity=".5" strokeWidth=".8" />
          <path d="M0 -4 L0 -36" stroke="#A8554B" strokeOpacity=".35" strokeWidth=".8" />
          {[[0, -26], [3, -20], [-3, -17], [1.5, -32], [-2, -11]].map(([cx, cy], k) => <circle key={k} cx={cx} cy={cy} r=".9" fill="#8E3F3A" opacity=".5" />)}
        </g>
      ))}
      {[20, 80, 140, 200, 260, 320].map(a => (
        <g key={a} transform={`rotate(${a})`}><path d="M0 0 L0 -17" stroke="#C9A25E" strokeWidth="1" /><ellipse cx="0" cy="-19" rx="1.6" ry="3.2" fill="#9A5A2A" /></g>
      ))}
      <circle r="3" fill="#E8C98A" />
    </g>
  );
}
function Leaf({ x, y, rot, s = 1 }) {
  return <path transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} d="M0 0 C 8 -10, 8 -28, 0 -40 C -8 -28, -8 -10, 0 0Z" fill="#8E9A6A" opacity=".85" />;
}

/** Tall left panel: laser-cut look (grey cut-outs) with lilies. */
export function LilyStrip() {
  const holes = ['M8 20 C 22 4, 44 10, 40 30 C 36 48, 14 46, 8 20Z', 'M44 96 C 60 80, 78 92, 72 112 C 66 128, 46 122, 44 96Z',
    'M6 168 C 18 150, 38 160, 34 180 C 30 198, 8 196, 6 168Z', 'M48 236 C 64 222, 80 236, 74 254 C 68 270, 46 262, 48 236Z',
    'M10 312 C 24 296, 42 306, 38 326 C 34 342, 12 340, 10 312Z', 'M46 382 C 62 368, 78 380, 72 398 C 66 414, 44 406, 46 382Z',
    'M58 30 C 66 24, 76 30, 72 40 C 68 48, 58 44, 58 30Z', 'M14 254 C 20 246, 30 250, 28 260 C 26 268, 16 266, 14 254Z'];
  const lilies = [[24, 46, .62, 10], [62, 70, .55, 40], [30, 124, .66, -10], [64, 160, .52, 70], [18, 206, .56, 25], [58, 226, .6, -30],
    [28, 284, .64, 50], [64, 318, .55, -25], [22, 360, .6, 15], [58, 392, .52, 60]];
  return (
    <svg viewBox="0 0 80 420" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" aria-hidden="true" focusable="false">
      <rect width="80" height="420" fill="#F0C6AF" />
      <g filter="url(#fInset)">{holes.map((d, i) => <path key={i} d={d} fill="#9C968D" />)}</g>
      {[[8, 80, 20], [70, 18, -30], [6, 240, 70], [72, 186, -50], [10, 392, 10], [72, 336, -20], [40, 168, 80], [44, 330, -70]].map(([x, y, r], i) => <Leaf key={i} x={x} y={y} rot={r} s={.9} />)}
      <g filter="url(#fLift)">{lilies.map(([x, y, s, r], i) => <Lily key={i} x={x} y={y} s={s} rot={r} />)}</g>
    </svg>
  );
}

export function LilyCorner({ className = '' }) {
  return (
    <svg className={`lily-c ${className}`} viewBox="0 0 110 110" aria-hidden="true" focusable="false" filter="url(#fLift)">
      <Leaf x={14} y={106} rot={-35} s={1.1} /><Leaf x={60} y={108} rot={25} s={1} /><Leaf x={90} y={100} rot={60} s={.9} />
      <Lily x={40} y={72} s={.9} rot={15} /><Lily x={84} y={86} s={.62} rot={-20} /><Lily x={20} y={96} s={.5} rot={40} />
    </svg>
  );
}

export function CoupleHeart({ className = '' }) {
  return (
    <svg className={`couple ${className}`} viewBox="0 0 140 118" aria-hidden="true" focusable="false">
      <g fill="none" stroke="#6E2817" strokeLinecap="round">
        <path d="M70 96 C 24 66, 8 38, 28 18 C 44 3, 64 12, 70 28 C 76 12, 96 3, 112 18 C 132 38, 116 66, 70 96Z" strokeWidth="3" />
        <path d="M22 30 C 14 44, 18 58, 30 70 M118 30 C 126 44, 122 58, 110 70" strokeWidth="1.4" />
        <path d="M30 104 C 48 96, 56 106, 70 108 C 84 106, 92 96, 110 104" strokeWidth="2.2" />
        <path d="M44 112 C 56 108, 62 112, 70 113 C 78 112, 84 108, 96 112" strokeWidth="1.4" />
      </g>
      <g fill="#6E2817">
        {[[18, 40, -60], [16, 52, -80], [20, 62, -110], [122, 40, 60], [124, 52, 80], [120, 62, 110], [26, 26, -30], [114, 26, 30]].map(([x, y, r], i) =>
          <ellipse key={i} cx={x} cy={y} rx="2.2" ry="4.6" transform={`rotate(${r} ${x} ${y})`} />)}
        <circle cx="56" cy="36" r="5.4" />
        <path d="M52 32 C 44 42, 42 64, 34 86 L 46 80 C 48 64, 50 48, 55 38Z" opacity=".55" />
        <path d="M56 42 C 51 47, 53 54, 51 60 C 50 66, 44 76, 36 92 C 46 94, 60 94, 70 92 C 66 80, 62 68, 61 60 C 60 54, 61 47, 56 42Z" />
        <circle cx="83" cy="33" r="5.4" />
        <path d="M76 41 L90 41 C 94 41, 95 45, 95 49 L 95 68 L 89 68 L 89 92 L 84.5 92 L 84.5 70 L 81.5 70 L 81.5 92 L 77 92 L 77 68 L 71 68 L 71 49 C 71 45, 72 41, 76 41Z" />
        <path d="M70 101 c-4 -4.5 -10 -1 -6.5 3.5 l6.5 6 l6.5 -6 c3.5 -4.5 -2.5 -8 -6.5 -3.5z" />
      </g>
    </svg>
  );
}

export function Bow({ className = '' }) {
  return (
    <svg className={`bow ${className}`} viewBox="0 0 140 84" aria-hidden="true" focusable="false">
      <circle cx="20" cy="10" r="5" fill="#E9E4DA" stroke="#9B958A" strokeWidth="1.5" /><circle cx="120" cy="10" r="5" fill="#E9E4DA" stroke="#9B958A" strokeWidth="1.5" />
      <path d="M20 10 C 40 30, 55 34, 70 40 M120 10 C 100 30, 85 34, 70 40" stroke="#B98A3E" strokeWidth="3" fill="none" />
      <g fill="url(#gGold)" stroke="#8A6420" strokeWidth="1">
        <path d="M70 42 C 48 14, 14 18, 24 44 C 30 58, 54 50, 70 42Z" /><path d="M70 42 C 92 14, 126 18, 116 44 C 110 58, 86 50, 70 42Z" />
        <path d="M70 44 C 64 62, 58 74, 50 84 L 60 82 C 66 72, 72 62, 74 46Z" /><path d="M70 44 C 80 58, 92 66, 104 70 L 98 78 C 88 72, 76 62, 66 46Z" />
        <ellipse cx="70" cy="43" rx="7" ry="8" />
      </g>
    </svg>
  );
}
