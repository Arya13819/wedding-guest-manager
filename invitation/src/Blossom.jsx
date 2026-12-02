import React from 'react';

/* Hand-drawn lily + couple + ribbon, used by the "blossom" theme (hidden in other themes via CSS). */
function Lily({ x, y, s = 1, rot = 0 }) {
  // 3 back petals (deeper tone) + 3 front petals with pale throat, midrib, spots and a curled tip
  const back = 'M0 0 C 12 -8, 16 -26, 8 -42 C 5 -47, 1 -50, -1 -52 C -3 -48, -9 -44, -12 -36 C -17 -22, -10 -7, 0 0Z';
  const front = 'M0 0 C 13 -7, 18 -24, 12 -38 C 9 -45, 4 -49, 1 -54 C -1 -50, -6 -47, -10 -41 C -18 -28, -12 -8, 0 0Z';
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {[60, 180, 300].map(a => <path key={a} d={back} fill="url(#gLilyBack)" stroke="#A9544A" strokeOpacity=".45" strokeWidth=".7" transform={`rotate(${a})`} />)}
      {[0, 120, 240].map(a => (
        <g key={a} transform={`rotate(${a})`}>
          <path d={front} fill="url(#gLilyPetal)" stroke="#B35B4F" strokeOpacity=".5" strokeWidth=".7" />
          <path d="M0 -3 C 1 -18, 2 -34, 1 -50" stroke="#FFF4EC" strokeOpacity=".85" strokeWidth="1.1" fill="none" />
          <path d="M-5 -10 C -7 -22, -6 -32, -4 -40 M5 -10 C 7 -22, 7 -32, 6 -40" stroke="#C46A5C" strokeOpacity=".35" strokeWidth=".6" fill="none" />
          {[[-2.5, -12], [2.8, -15], [-3, -19], [2.4, -21], [-1.4, -25], [3.2, -27]].map(([cx, cy], k) => <ellipse key={k} cx={cx} cy={cy} rx=".9" ry="1.4" fill="#8E3B33" opacity=".75" />)}
        </g>
      ))}
      <circle r="5" fill="#EAE3B4" opacity=".9" />
      {[15, 75, 135, 195, 255, 315].map(a => (
        <g key={a} transform={`rotate(${a})`}>
          <path d="M0 0 C 2 -8, 1 -16, 0 -22" stroke="#E5D3A1" strokeWidth=".9" fill="none" />
          <ellipse cx="0" cy="-23" rx="1.3" ry="3.6" fill="#8C4A22" transform="rotate(70 0 -23)" />
        </g>
      ))}
      <path d="M0 0 C -1 -10, 0 -20, 2 -28" stroke="#C9D39A" strokeWidth="1.2" fill="none" /><circle cx="2" cy="-29" r="1.8" fill="#9FAE6A" />
    </g>
  );
}
function Bud({ x, y, rot = 0, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M0 18 C 0 10, -1 6, 0 0" stroke="#6F7F4E" strokeWidth="1.6" fill="none" />
      <path d="M0 0 C 6 -6, 6 -20, 0 -30 C -6 -20, -6 -6, 0 0Z" fill="url(#gLilyBack)" stroke="#A9544A" strokeOpacity=".5" strokeWidth=".7" />
      <path d="M0 -2 C 2 -12, 2 -22, 0 -29" stroke="#FFF4EC" strokeOpacity=".7" strokeWidth=".8" fill="none" />
    </g>
  );
}
function Leaf({ x, y, rot, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M0 0 C 7 -12, 8 -34, 0 -52 C -8 -34, -7 -12, 0 0Z" fill="url(#gLeaf2)" stroke="#55623C" strokeOpacity=".6" strokeWidth=".6" />
      <path d="M0 -2 C 1 -18, 1 -34, 0 -49" stroke="#E4EBC9" strokeOpacity=".7" strokeWidth=".8" fill="none" />
    </g>
  );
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
      {holes.map((d, i) => <path key={i} d={d} fill="url(#gHole)" stroke="#E7BBA4" strokeWidth="1" />)}
      {[[8, 96, 20], [74, 26, -30], [4, 250, 60], [76, 190, -50], [10, 404, 10], [76, 344, -25], [42, 176, 80], [40, 338, -75], [60, 120, 30], [20, 300, -30]].map(([x, y, r], i) => <Leaf key={i} x={x} y={y} rot={r} s={.62} />)}
      {[[70, 112, 25], [10, 236, -20], [68, 286, 30], [12, 30, -25]].map(([x, y, r], i) => <Bud key={i} x={x} y={y} rot={r} s={.7} />)}
      {lilies.map(([x, y, s, r], i) => <Lily key={i} x={x} y={y} s={s} rot={r} />)}
    </svg>
  );
}

export function LilyCorner({ className = '' }) {
  return (
    <svg className={`lily-c ${className}`} viewBox="0 0 110 110" aria-hidden="true" focusable="false">
      <Leaf x={14} y={110} rot={-40} s={.8} /><Leaf x={60} y={112} rot={20} s={.75} /><Leaf x={96} y={108} rot={62} s={.7} /><Leaf x={34} y={112} rot={-8} s={.7} />
      <Bud x={92} y={62} rot={40} s={.8} />
      <Lily x={40} y={74} s={.8} rot={15} /><Lily x={84} y={90} s={.55} rot={-20} /><Lily x={16} y={98} s={.45} rot={40} />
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
