import React from 'react';

/* Illustrated event icons — filled, layered, using the shared gradients from <SvgDefs/>.
   viewBox 0 0 120 90 so they drop into the existing .event-art slots. */

const G = 'url(#gGold)', M = 'url(#gMaroon)', L = 'url(#gLeaf)';
const ink = '#5A1F12';

function MangoLeaf({ x, y, rot, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M0 0 C 6 -6, 7 -18, 0 -30 C -7 -18, -6 -6, 0 0Z" fill={L} stroke="#566442" strokeWidth=".7" />
      <path d="M0 -2 L0 -27" stroke="#EEF2DC" strokeOpacity=".7" strokeWidth=".8" />
    </g>
  );
}
function Note({ x, y, s = 1, fill = G }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill}>
      <ellipse cx="0" cy="0" rx="3.4" ry="2.6" transform="rotate(-20)" /><rect x="2.6" y="-14" width="1.4" height="14" /><path d="M4 -14 C 8 -12, 10 -9, 9 -5 C 8 -8, 6 -9, 4 -9Z" />
    </g>
  );
}
function Spark({ x, y, r = 3 }) {
  return <path transform={`translate(${x} ${y})`} d={`M0 ${-r} Q ${r * .22} ${-r * .22} ${r} 0 Q ${r * .22} ${r * .22} 0 ${r} Q ${-r * .22} ${r * .22} ${-r} 0 Q ${-r * .22} ${-r * .22} 0 ${-r}Z`} fill="#E9C77E" />;
}

function Kalash() {
  return (
    <g>
      <ellipse cx="60" cy="84" rx="26" ry="3.5" fill="#5A1F12" opacity=".15" />
      {/* mango leaves behind coconut */}
      <MangoLeaf x={60} y={36} rot={-62} s={.9} /><MangoLeaf x={60} y={36} rot={-30} s={1} /><MangoLeaf x={60} y={36} rot={30} s={1} /><MangoLeaf x={60} y={36} rot={62} s={.9} />
      {/* coconut */}
      <ellipse cx="60" cy="27" rx="9.5" ry="12" fill="#8A5A2B" stroke={ink} strokeWidth=".8" />
      <path d="M53 22 C 56 26, 64 26, 67 22" stroke="#B98A5A" strokeWidth="1" fill="none" />
      <path d="M60 15 C 57 10, 58 6, 60 3 C 62 6, 63 10, 60 15Z" fill="#6F7F4E" />
      {/* cloth on coconut */}
      <path d="M50.5 32 C 55 36, 65 36, 69.5 32 L 72 39 L 48 39Z" fill="#C0392B" stroke={ink} strokeWidth=".6" />
      {/* pot */}
      <path d="M48 40 H72 L70 47 C 86 53, 88 76, 60 81 C 32 76, 34 53, 50 47Z" fill={G} stroke={ink} strokeWidth="1" />
      <ellipse cx="60" cy="40" rx="13" ry="3.2" fill="#E9CF96" stroke={ink} strokeWidth=".8" />
      {/* mauli thread */}
      <path d="M50 47 C 56 49.5, 64 49.5, 70 47 L 71 50.5 C 64 53, 56 53, 49 50.5Z" fill="#C0392B" />
      <path d="M50 49 C 56 51.5, 64 51.5, 70 49" stroke="#F2C94C" strokeWidth=".9" strokeDasharray="2 2" fill="none" />
      {/* band + kumkum dots */}
      <path d="M39 64 C 50 68, 70 68, 81 64" stroke={M} strokeWidth="3" fill="none" />
      <circle cx="60" cy="58" r="2.6" fill="#B23A48" /><circle cx="54" cy="58" r="1.2" fill="#B23A48" /><circle cx="66" cy="58" r="1.2" fill="#B23A48" />
      <path d="M44 56 C 46 54, 48 54, 50 56" stroke="#FFF5E1" strokeOpacity=".7" strokeWidth="1.6" fill="none" />
    </g>
  );
}

function Mandala() {
  const c = [60, 46];
  return (
    <g>
      {Array.from({ length: 24 }).map((_, i) => <circle key={'d' + i} cx={c[0]} cy={c[1] - 41} r="1.3" fill={M} transform={`rotate(${i * 15} ${c[0]} ${c[1]})`} />)}
      {Array.from({ length: 16 }).map((_, i) => <path key={'o' + i} d="M60 24 C 64.5 20, 64.5 14, 60 7 C 55.5 14, 55.5 20, 60 24Z" transform={`rotate(${i * 22.5} 60 46)`} fill={G} stroke={ink} strokeWidth=".5" />)}
      <circle cx="60" cy="46" r="23" fill="#FBEFE6" stroke={G} strokeWidth="1.4" />
      {Array.from({ length: 8 }).map((_, i) => <path key={'m' + i} d="M60 40 C 67 36, 67 28, 60 24 C 53 28, 53 36, 60 40Z" transform={`rotate(${i * 45} 60 46)`} fill={M} />)}
      {Array.from({ length: 8 }).map((_, i) => <path key={'g' + i} d="M60 37 C 63 34, 63 30, 60 26.5 C 57 30, 57 34, 60 37Z" transform={`rotate(${i * 45 + 22.5} 60 46)`} fill={G} />)}
      <circle cx="60" cy="46" r="7" fill={G} stroke={ink} strokeWidth=".7" />
      <circle cx="60" cy="46" r="3" fill="#B23A48" />
    </g>
  );
}

function MehndiHand() {
  const hand = 'M49 86 L47 68 C 41 62, 35 53, 32 45 C 30.5 40.5, 35.5 38, 38.5 42 L 44.5 52 L 44.5 22 C 44.5 17.5, 50.5 17.5, 50.5 22 L 51 45 L 52 15 C 52 10.5, 58.5 10.5, 58.5 15 L 59 45 L 60.5 17 C 60.5 12.5, 67 12.5, 67 17 L 67 47 L 68.5 25 C 68.5 20.5, 74.5 20.5, 74.5 25 L 75 58 C 75 68, 71 75, 71 86Z';
  return (
    <g>
      <path d={hand} fill="#F6D2B8" stroke="#B4643A" strokeWidth="1" />
      <g stroke="url(#gHenna)" fill="none" strokeWidth="1.3" strokeLinecap="round">
        <circle cx="60" cy="66" r="6.5" />
        {Array.from({ length: 8 }).map((_, i) => <path key={i} d="M60 59.5 C 62 57, 62 55, 60 53 C 58 55, 58 57, 60 59.5Z" transform={`rotate(${i * 45} 60 66)`} />)}
        <circle cx="60" cy="66" r="2" fill="url(#gHenna)" />
        {[[47.5, 24], [55.2, 17], [63.7, 19], [71.5, 27]].map(([x, y], i) => (
          <g key={i}><path d={`M${x - 2.5} ${y} h5`} /><circle cx={x} cy={y + 6} r="1.4" fill="url(#gHenna)" /><path d={`M${x - 2.5} ${y + 11} h5 M${x - 2.5} ${y + 13.5} h5`} /></g>))}
        <path d="M37 44 l4 4 M50 80 C 56 83, 64 83, 70 80 M51 76 C 56 78, 64 78, 69 76" />
        {[52, 56, 60, 64, 68].map((x) => <circle key={x} cx={x} cy="84" r=".9" fill="url(#gHenna)" />)}
      </g>
      <Spark x={26} y={22} r={3.5} /><Spark x={92} y={34} r={3} /><Spark x={88} y={16} r={2} />
    </g>
  );
}

function Dholak() {
  return (
    <g>
      <ellipse cx="60" cy="80" rx="34" ry="3.5" fill="#5A1F12" opacity=".15" />
      <path d="M26 40 C 40 33, 80 33, 94 40 L 94 68 C 80 75, 40 75, 26 68Z" fill={M} stroke={ink} strokeWidth="1" />
      <path d="M30 42 L 40 70 L 50 42 L 60 70 L 70 42 L 80 70 L 90 42" stroke="#F6E6C8" strokeWidth="1.2" fill="none" />
      <path d="M26 46 C 40 40, 80 40, 94 46 M26 62 C 40 68, 80 68, 94 62" stroke={G} strokeWidth="2.4" fill="none" />
      {[40, 50, 60, 70, 80].map((x) => <circle key={x} cx={x} cy={x % 20 ? 42 : 70} r="1.6" fill={G} />)}
      <ellipse cx="26" cy="54" rx="6" ry="14" fill="#F3E2C6" stroke={G} strokeWidth="2" />
      <ellipse cx="94" cy="54" rx="6" ry="14" fill="#F3E2C6" stroke={G} strokeWidth="2" />
      <ellipse cx="26" cy="54" rx="2.4" ry="5.5" fill="#B98A5A" opacity=".6" />
      <Note x={40} y={24} s={.9} /><Note x={78} y={20} s={1.1} fill={M} /><Spark x={60} y={16} r={3} />
    </g>
  );
}

function Shehnai() {
  return (
    <g>
      <g transform="translate(58 48) rotate(-24)">
        <rect x="-44" y="-1.6" width="9" height="3.2" rx="1.4" fill="#8A5A2B" />
        <path d="M-36 -3.4 L 22 -6.5 C 28 -8, 34 -16, 42 -17.5 L 42 17.5 C 34 16, 28 8, 22 6.5 L -36 3.4Z" fill={G} stroke={ink} strokeWidth="1" />
        <ellipse cx="42" cy="0" rx="3.2" ry="17.5" fill={M} stroke={ink} strokeWidth=".8" />
        <ellipse cx="42" cy="0" rx="1.6" ry="11" fill="#2E120A" opacity=".55" />
        {[-26, -6, 14].map((x) => <rect key={x} x={x} y="-5.6" width="3" height="11.2" rx="1" fill={M} />)}
        {[-30, -20, -14, -1, 6].map((x) => <circle key={x} cx={x} cy="0" r="1.3" fill={ink} />)}
        <path d="M-34 -1.6 L 20 -4.2" stroke="#FFF5E1" strokeOpacity=".6" strokeWidth="1.2" />
        {/* tassel */}
        <path d="M2 4.6 C 3 12, 0 16, -2 20" stroke="#C0392B" strokeWidth="1.2" fill="none" />
        <path d="M-5 20 L 1 20 L 2 28 L -6 28Z" fill="#C0392B" />
      </g>
      <Note x={86} y={70} s={1} fill={M} /><Note x={100} y={52} s={.8} /><Spark x={22} y={30} r={3} /><Spark x={30} y={70} r={2.2} />
    </g>
  );
}

function HavanKund() {
  return (
    <g>
      <ellipse cx="60" cy="84" rx="34" ry="3" fill="#5A1F12" opacity=".15" />
      {/* flames */}
      <path d="M60 62 C 38 58, 40 36, 52 24 C 51 34, 57 36, 58 30 C 58 20, 64 14, 66 6 C 70 18, 80 26, 80 40 C 82 52, 74 60, 60 62Z" fill="url(#gFlame)" />
      <path d="M60 62 C 48 58, 50 44, 58 36 C 58 44, 64 44, 64 38 C 70 44, 72 56, 60 62Z" fill="#FFE08A" />
      <path d="M60 62 C 55 58, 56 52, 60 48 C 62 52, 65 56, 60 62Z" fill="#FFF6D6" />
      <Spark x={40} y={20} r={2.4} /><Spark x={84} y={16} r={2.8} /><Spark x={90} y={34} r={2} />
      {/* stepped kund */}
      <path d="M40 58 H80 L 77 64 H43Z" fill={G} stroke={ink} strokeWidth=".9" />
      <path d="M36 64 H84 L 81 71 H39Z" fill={M} stroke={ink} strokeWidth=".9" />
      <path d="M32 71 H88 L 85 80 H35Z" fill={G} stroke={ink} strokeWidth=".9" />
      {[44, 52, 60, 68, 76].map((x) => <circle key={x} cx={x} cy="75.5" r="1.4" fill={M} />)}
      {/* diyas */}
      {[[18, 78], [102, 78]].map(([x, y]) => (
        <g key={x}><path d={`M${x - 8} ${y - 4} C ${x - 6} ${y + 3}, ${x + 6} ${y + 3}, ${x + 8} ${y - 4}Z`} fill={G} stroke={ink} strokeWidth=".7" />
          <path d={`M${x} ${y - 5} C ${x - 3} ${y - 9}, ${x} ${y - 14}, ${x} ${y - 16} C ${x + 1} ${y - 13}, ${x + 3} ${y - 9}, ${x} ${y - 5}Z`} fill="url(#gFlame)" /></g>))}
    </g>
  );
}

function Rings() {
  return (
    <g>
      <ellipse cx="60" cy="84" rx="28" ry="3" fill="#5A1F12" opacity=".12" />
      <circle cx="48" cy="56" r="19" fill="none" stroke={G} strokeWidth="6" />
      <circle cx="48" cy="56" r="19" fill="none" stroke="#FFF5E1" strokeOpacity=".55" strokeWidth="1.2" strokeDasharray="22 90" strokeDashoffset="-60" />
      <circle cx="72" cy="56" r="19" fill="none" stroke={G} strokeWidth="6" />
      <circle cx="72" cy="56" r="19" fill="none" stroke="#FFF5E1" strokeOpacity=".55" strokeWidth="1.2" strokeDasharray="22 90" strokeDashoffset="-60" />
      {/* re-draw the overlap so the rings interlock */}
      <path d="M60.2 41 A 19 19 0 0 1 66.5 37.8" fill="none" stroke={G} strokeWidth="6" />
      <circle cx="48" cy="56" r="22" fill="none" stroke={ink} strokeOpacity=".25" strokeWidth=".7" />
      <circle cx="72" cy="56" r="22" fill="none" stroke={ink} strokeOpacity=".25" strokeWidth=".7" />
      {/* diamond */}
      <path d="M48 36.5 L 40 30 L 44 24 H52 L 56 30Z" fill="#EAF4F8" stroke="#7F98A3" strokeWidth=".9" />
      <path d="M40 30 H56 M44 24 L 48 36.5 L 52 24 M46 30 L 48 24 L 50 30" stroke="#9BB4BF" strokeWidth=".6" fill="none" />
      <Spark x={34} y={20} r={3.4} /><Spark x={62} y={18} r={2.4} /><Spark x={92} y={30} r={3} />
      {/* tiny blossoms */}
      {[[86, 76], [96, 70]].map(([x, y], k) => (
        <g key={k} transform={`translate(${x} ${y}) scale(${k ? .7 : 1})`}>
          {[0, 72, 144, 216, 288].map(a => <ellipse key={a} cx="0" cy="-4" rx="2.6" ry="4" fill="url(#gLily)" transform={`rotate(${a})`} />)}
          <circle r="1.6" fill="#E9C77E" /></g>))}
    </g>
  );
}

export function EventIcon({ type }) {
  const body = { kalash: <Kalash />, mandala: <Mandala />, mehndi: <MehndiHand />, drum: <Dholak />, horn: <Shehnai />, fire: <HavanKund /> }[type] || <Rings />;
  return <svg viewBox="0 0 120 90" className="event-art" aria-hidden="true" focusable="false">{body}</svg>;
}

/** Jharokha (Mughal / Rajasthani multifoil arch) frame for the Moments cards. */
export function ArchFrame() {
  return (
    <svg className="arch-frame" viewBox="0 0 200 287" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <g fill="none" stroke="url(#gGold)">
        <path d="M14 277 L14 100 C14 44, 56 12, 100 12 C 144 12, 186 44, 186 100 L186 277" strokeWidth="1.6" />
        <path d="M26 265 L26 112 c0 -10 6 -14 10 -22 c-2 -12 8 -24 18 -26 c4 -14 20 -22 32 -18 c4 -8 10 -12 14 -14 c4 2 10 6 14 14 c12 -4 28 4 32 18 c10 2 20 14 18 26 c4 8 10 12 10 22 L174 265 Z" strokeWidth="1.2" />
        <path d="M32 259 L32 114 c0 -8 6 -12 9 -19 M168 259 L168 114 c0 -8 -6 -12 -9 -19 M32 259 H168" strokeWidth=".7" strokeDasharray="1.5 3" />
      </g>
      {/* hanging bell */}
      <circle cx="100" cy="34" r="1.6" fill="url(#gGold)" />
      <path d="M95 44 C 95 38, 97 36, 100 36 C 103 36, 105 38, 105 44 Z" fill="url(#gGold)" stroke="#8A5A2B" strokeWidth=".6" />
      <circle cx="100" cy="45.5" r="1.4" fill="#8A5A2B" />
    </svg>
  );
}

/* ───────── light line-art backgrounds (watermark style) ───────── */
export function MandalaLine({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      <g fill="none" stroke="url(#gGold)" strokeWidth=".9">
        <circle cx="100" cy="100" r="96" strokeDasharray="1 4" strokeLinecap="round" strokeWidth="1.4" />
        <circle cx="100" cy="100" r="88" />
        {Array.from({ length: 24 }).map((_, i) => <path key={'a' + i} d="M100 14 C 106 20, 106 28, 100 34 C 94 28, 94 20, 100 14Z" transform={`rotate(${i * 15} 100 100)`} />)}
        <circle cx="100" cy="100" r="64" />
        {Array.from({ length: 12 }).map((_, i) => <path key={'b' + i} d="M100 38 C 114 50, 114 66, 100 78 C 86 66, 86 50, 100 38Z M100 46 C 106 54, 106 62, 100 70 C 94 62, 94 54, 100 46Z" transform={`rotate(${i * 30} 100 100)`} />)}
        <circle cx="100" cy="100" r="22" />
        {Array.from({ length: 8 }).map((_, i) => <path key={'c' + i} d="M100 80 C 104 86, 104 92, 100 96 C 96 92, 96 86, 100 80Z" transform={`rotate(${i * 45} 100 100)`} />)}
        <circle cx="100" cy="100" r="4" />
      </g>
      {Array.from({ length: 12 }).map((_, i) => <circle key={'d' + i} cx="100" cy="30" r="1.6" fill="url(#gGold)" transform={`rotate(${i * 30 + 15} 100 100)`} />)}
    </svg>
  );
}

export function LilyLine({ className = '' }) {
  const petal = 'M0 0 C 9 -6, 12 -20, 7 -32 C 5 -37, 2 -40, 0 -42 C -2 -38, -6 -35, -8 -30 C -12 -20, -8 -6, 0 0Z';
  return (
    <svg className={className} viewBox="0 0 120 140" aria-hidden="true" focusable="false">
      <g fill="none" stroke="url(#gGold)" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 138 C 30 110, 42 92, 58 70 M40 104 C 26 96, 18 84, 16 70 C 30 76, 38 88, 40 104Z M50 88 C 62 84, 72 86, 82 94 C 70 98, 58 96, 50 88Z" />
        <path d="M70 52 C 82 40, 92 34, 104 32 M98 33 C 102 26, 101 18, 96 12 C 92 18, 92 26, 98 33Z" />
        <g transform="translate(58 66) rotate(-10)">
          {[0, 60, 120, 180, 240, 300].map(a => <path key={a} d={petal} transform={`rotate(${a})`} />)}
          {[20, 80, 140, 200, 260, 320].map(a => <path key={'s' + a} d="M0 0 L0 -15" transform={`rotate(${a})`} />)}
          <circle r="2.5" />
        </g>
      </g>
      {[[12, 50], [100, 70], [34, 26], [90, 120]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.5" fill="url(#gGold)" />)}
    </svg>
  );
}
