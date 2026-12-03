// Generates a soft, copyright-free wedding instrumental: Pachelbel's Canon in D (public-domain
// composition, c. 1700) arranged for plucked harp/santoor, cello bass and a string pad, with reverb.
// Usage: node scripts/make-music.mjs out.wav   (then: ffmpeg -i out.wav -b:a 128k public/music.mp3)
import { writeFileSync } from 'node:fs';

const SR = 44100, BPM = 66, BEAT = 60 / BPM, CHORD = 2 * BEAT, CYCLE = 8 * CHORD;
const midi = (n) => 440 * 2 ** ((n - 69) / 12);
const P = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
const m = (s) => { const [, n, o] = s.match(/^([A-G]#?)(\d)$/); return 12 * (+o + 1) + P[n]; };

// Chords: D A Bm F#m G D G A (2 beats each)
const chords = [['D3', 'A3', 'D4', 'F#4'], ['A2', 'E3', 'A3', 'C#4'], ['B2', 'F#3', 'B3', 'D4'], ['F#2', 'C#3', 'F#3', 'A3'],
  ['G2', 'D3', 'G3', 'B3'], ['D3', 'A3', 'D4', 'F#4'], ['G2', 'D3', 'G3', 'B3'], ['A2', 'E3', 'A3', 'C#4']];
const bassLine = ['D2', 'A1', 'B1', 'F#1', 'G1', 'D2', 'G1', 'A1'];

// Melody variations: [note, beats]
const half = (ns) => ns.map((n) => [n, 2]);
const q = (ns) => ns.map((n) => [n, 1]);
const e = (ns) => ns.map((n) => [n, .5]);
const V = {
  intro: [],
  a: half(['F#5', 'E5', 'D5', 'C#5', 'B4', 'A4', 'B4', 'C#5']),
  b: q(['D5', 'F#5', 'A5', 'G5', 'F#5', 'D5', 'F#5', 'E5', 'D5', 'B4', 'D5', 'A4', 'G4', 'B4', 'A4', 'G4']),
  c: e(['D5', 'C#5', 'D5', 'D4', 'C#4', 'A4', 'E4', 'F#4', 'D4', 'D5', 'C#5', 'B4', 'C#5', 'F#5', 'A5', 'B5',
    'G5', 'F#5', 'E5', 'G5', 'F#5', 'E5', 'D5', 'C#5', 'B4', 'A4', 'G4', 'F#4', 'E4', 'G4', 'F#4', 'E4']),
};
const form = ['intro', 'a', 'b', 'a', 'c', 'b', 'a'];
const END = 3 * BEAT;                                       // final D chord ring-out
const total = form.length * CYCLE + END + 3;
const len = Math.ceil(total * SR);
const L = new Float32Array(len), R = new Float32Array(len);
let seed = 11; const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) * 2 - 1;

// Karplus–Strong plucked string (harp / santoor)
function pluck(t, note, amp, pan = 0, bright = .5, decay = .9965) {
  const f = midi(note), n = Math.max(2, Math.round(SR / f)), buf = new Float32Array(n);
  let prev = 0; for (let i = 0; i < n; i++) { const x = rnd(); prev = prev + bright * (x - prev); buf[i] = prev; }
  const i0 = Math.floor(t * SR), dur = Math.floor(Math.min(4.5, 1.6 + 600 / f) * SR);
  const gl = amp * Math.cos((pan + 1) * Math.PI / 4), gr = amp * Math.sin((pan + 1) * Math.PI / 4);
  let idx = 0;
  for (let j = 0; j < dur && i0 + j < len; j++) {
    const nx = (idx + 1) % n, v = buf[idx]; buf[idx] = decay * .5 * (buf[idx] + buf[nx]); idx = nx;
    const fadeOut = j > dur - 2000 ? (dur - j) / 2000 : 1;
    L[i0 + j] += gl * v * fadeOut; R[i0 + j] += gr * v * fadeOut;
  }
}
// soft sustained tone (cello / strings pad): few harmonics, slow attack, gentle vibrato
function bow(t, d, note, amp, pan = 0, harms = [1, .45, .25, .12]) {
  const f = midi(note), i0 = Math.floor(t * SR), n = Math.floor((d + .5) * SR);
  const gl = amp * Math.cos((pan + 1) * Math.PI / 4), gr = amp * Math.sin((pan + 1) * Math.PI / 4);
  for (let j = 0; j < n && i0 + j < len; j++) {
    const s = j / SR, env = Math.min(1, s / .35) * (s > d ? Math.max(0, 1 - (s - d) / .5) : 1);
    const ph = 2 * Math.PI * f * s + .004 * f / 5 * Math.sin(2 * Math.PI * 5 * s) * Math.min(1, s);
    let v = 0; for (let h = 0; h < harms.length; h++) v += harms[h] * Math.sin((h + 1) * ph);
    L[i0 + j] += gl * env * v; R[i0 + j] += gr * env * v;
  }
}

form.forEach((name, c) => {
  const c0 = c * CYCLE;
  // bass (cello) + string pad + harp arpeggio on every chord
  bassLine.forEach((b, k) => {
    const t = c0 + k * CHORD;
    bow(t, CHORD * .95, m(b), c === 0 ? .035 : .045, 0, [1, .6, .4, .2, .1]);
    if (c > 0) chords[k].slice(1).forEach((n, i) => bow(t, CHORD * .98, m(n), .011, (i - 1) * .5, [1, .3, .12]));
    const arp = [chords[k][0], chords[k][1], chords[k][2], chords[k][3]].map(m);
    [0, 1, 2, 3].forEach((i) => pluck(t + i * BEAT / 2, arp[i] + 12, .3, (i - 1.5) * .3, .4, .9955));
  });
  // melody: plucked lead, doubled softly an octave lower on the half-note variation
  let t = c0;
  for (const [n, d] of V[name]) {
    pluck(t, m(n) + 12, .85, .1, .6, .9972);
    if (name === 'a') pluck(t, m(n), .32, -.2, .45, .997);
    t += d * BEAT;
  }
});
// ending: rolled D major chord
const tEnd = form.length * CYCLE;
bow(tEnd, END + 1, m('D2'), .045, 0, [1, .6, .4, .2]);
['D3', 'A3', 'D4', 'F#4', 'A4', 'D5', 'F#5', 'A5', 'D6'].forEach((n, i) => pluck(tEnd + i * .09, m(n), .5, (i / 8 - .5) * .8, .5, .9975));

// reverb: Freeverb-style parallel combs + allpasses, different per channel
function reverb(x, combs, aps, fb = .84, damp = .25) {
  const y = new Float32Array(x.length);
  for (const d of combs) {
    const b = new Float32Array(d); let i = 0, lp = 0;
    for (let k = 0; k < x.length; k++) { const o = b[i]; lp = o * (1 - damp) + lp * damp; b[i] = x[k] + lp * fb; y[k] += o; i = (i + 1) % d; }
  }
  for (const d of aps) {
    const b = new Float32Array(d); let i = 0;
    for (let k = 0; k < y.length; k++) { const bo = b[i], o = -y[k] + bo; b[i] = y[k] + bo * .5; y[k] = o; i = (i + 1) % d; }
  }
  return y;
}
const wetL = reverb(L, [1557, 1617, 1491, 1422, 1277, 1356, 1188, 1116], [225, 556, 441, 341]);
const wetR = reverb(R, [1580, 1640, 1514, 1445, 1300, 1379, 1211, 1139], [248, 579, 464, 364]);

const out = new Float32Array(len * 2); let peak = 0;
for (let i = 0; i < len; i++) {
  const l = Math.tanh(L[i] * .9 + wetL[i] * .045), r = Math.tanh(R[i] * .9 + wetR[i] * .045);
  out[2 * i] = l; out[2 * i + 1] = r; peak = Math.max(peak, Math.abs(l), Math.abs(r));
}
const fi = SR * .5, fo = SR * 3;
for (let i = 0; i < fi; i++) { out[2 * i] *= i / fi; out[2 * i + 1] *= i / fi; }
for (let i = 0; i < fo; i++) { const k = len - 1 - i; out[2 * k] *= i / fo; out[2 * k + 1] *= i / fo; }
const bytes = Buffer.alloc(44 + out.length * 2);
bytes.write('RIFF', 0); bytes.writeUInt32LE(36 + out.length * 2, 4); bytes.write('WAVEfmt ', 8); bytes.writeUInt32LE(16, 16);
bytes.writeUInt16LE(1, 20); bytes.writeUInt16LE(2, 22); bytes.writeUInt32LE(SR, 24); bytes.writeUInt32LE(SR * 4, 28); bytes.writeUInt16LE(4, 32); bytes.writeUInt16LE(16, 34);
bytes.write('data', 36); bytes.writeUInt32LE(out.length * 2, 40);
for (let i = 0; i < out.length; i++) bytes.writeInt16LE(Math.round(Math.max(-1, Math.min(1, out[i] / peak * .9)) * 32767), 44 + i * 2);
writeFileSync(process.argv[2] || 'music.wav', bytes);
console.log(`wrote ${(len / SR).toFixed(1)} s stereo`);
