// Generates an ORIGINAL, copyright-free wedding tune (shehnai-like melody in raag Khamaj,
// tanpura drone, dholak in keherwa taal, manjira) and writes a 16-bit WAV.
// Usage: node scripts/make-music.mjs out.wav   (then encode to mp3 with ffmpeg)
import { writeFileSync } from 'node:fs';

const SR = 44100, BPM = 100, BEAT = 60 / BPM, CYCLE = 8 * BEAT;
const SA = 440;                                   // tonic (Sa)
const hz = (semi) => SA * 2 ** (semi / 12);
const N = { S: 0, R: 2, G: 4, M: 5, P: 7, D: 9, n: 10, N: 11, "S'": 12, "R'": 14, "G'": 16, ".P": -5, ".D": -3, ".n": -2 };

// ── composition: each line = one 8-beat cycle ("note:beats", "-" = rest)
const L = {
  i1: "S:4 P:2 M:1 G:1", i2: "R:2 G:2 S:4",
  a1: "P:1 D:.5 n:.5 S':2 n:.5 D:.5 P:1 M:1 P:1",
  a2: "G:1 M:.5 P:.5 D:1 P:1 M:.5 G:.5 R:1 S:2",
  b1: "S':1.5 R':.5 S':1 n:1 D:1 P:1 D:.5 n:.5 S':1",
  b2: "P:.5 D:.5 P:.5 M:.5 G:1 M:1 P:2 -:2",
  c: "n:1 D:1 P:.5 M:.5 G:1 R:.5 G:.5 R:.5 S:.5 S:2",
};
const form = ['i1', 'i2', 'a1', 'a2', 'a1', 'a2', 'b1', 'b2', 'b1', 'c', 'a1', 'a2', 'a1', 'c', 'b1', 'c'];
const DRUMS_FROM = 2; // dholak enters after the 2-cycle alaap
const total = form.length * CYCLE;
const len = Math.ceil(total * SR);
const out = new Float32Array(len);

// ── melody (additive "reed" tone with meend glide, vibrato, breath)
const notes = []; let t = 0;
for (const key of form) for (const tok of L[key].split(' ')) {
  const [n, d] = tok.split(':'); const dur = parseFloat(d) * BEAT;
  if (n !== '-') notes.push({ t, dur, f: hz(N[n]) });
  t += dur;
}
const harm = [1, .75, .9, .55, .45, .3, .22, .15, .1, .07];
let phase = 0, curF = notes[0].f, ni = 0, seed = 7;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) * 2 - 1;
for (let i = 0; i < len; i++) {
  const s = i / SR;
  while (ni < notes.length - 1 && s >= notes[ni + 1].t) ni++;
  const nt = notes[ni]; const into = s - nt.t;
  if (into < 0 || into > nt.dur + .12) continue;
  curF += (nt.f - curF) * 0.0025;                      // ~ 9 ms glide (meend)
  const vib = 1 + 0.006 * Math.min(1, into / .35) * Math.sin(2 * Math.PI * 5.4 * s);
  phase += 2 * Math.PI * curF * vib / SR;
  const env = Math.min(1, into / .04) * (into > nt.dur ? Math.max(0, 1 - (into - nt.dur) / .12) : 1) * (0.85 + 0.15 * Math.sin(into * 3));
  let v = 0; for (let h = 0; h < harm.length; h++) v += harm[h] * Math.sin((h + 1) * phase);
  out[i] += 0.11 * env * (v + 0.25 * rnd() * env);
}

// ── tanpura drone: Pa Sa Sa .Sa plucks, long harmonic decay
const tanpura = [hz(-5) / 2 * 2 / 2 * 2, hz(0), hz(0), hz(-12)];
for (let k = 0, tt = 0; tt < total; k++, tt += BEAT) {
  const f = tanpura[k % 4] / 2, i0 = Math.floor(tt * SR), n = Math.floor(3.2 * SR);
  for (let j = 0; j < n && i0 + j < len; j++) {
    const s = j / SR, e = Math.exp(-s * 1.1) * Math.min(1, s / .01);
    let v = 0; for (let h = 1; h <= 12; h++) v += Math.sin(2 * Math.PI * f * h * s * (1 + h * 0.0004)) / (h * .9);
    out[i0 + j] += 0.035 * e * v;
  }
}

// ── dholak (keherwa: Dha Ge Na Ti | Na Ka Dhi Na) + manjira
function bass(i0, amp) { for (let j = 0; j < .35 * SR && i0 + j < len; j++) { const s = j / SR; const f = 70 + 90 * Math.exp(-s * 30); out[i0 + j] += amp * Math.exp(-s * 9) * Math.sin(2 * Math.PI * f * s); } }
function treble(i0, amp) {
  let y1 = 0, y2 = 0; // resonant band for the slap
  for (let j = 0; j < .14 * SR && i0 + j < len; j++) {
    const s = j / SR, x = rnd() * Math.exp(-s * 45);
    const y = x + 1.85 * y1 * Math.cos(2 * Math.PI * 900 / SR) - 0.86 * y2; y2 = y1; y1 = y;
    out[i0 + j] += amp * (0.08 * y + Math.exp(-s * 28) * Math.sin(2 * Math.PI * 520 * s));
  }
}
function manjira(i0, amp) { for (let j = 0; j < 1.2 * SR && i0 + j < len; j++) { const s = j / SR; out[i0 + j] += amp * Math.exp(-s * 4) * (Math.sin(2 * Math.PI * 2093 * s) + .6 * Math.sin(2 * Math.PI * 2794 * s) + .3 * Math.sin(2 * Math.PI * 3520 * s)); } }
const bols = [['B', 'T'], ['B'], ['T'], ['t'], ['T'], ['t'], ['B', 'T'], ['T']];
for (let c = DRUMS_FROM; c < form.length; c++) {
  const c0 = c * CYCLE;
  bols.forEach((b, k) => {
    const i0 = Math.floor((c0 + k * BEAT) * SR);
    if (b.includes('B')) bass(i0, .42);
    if (b.includes('T')) treble(i0, .22);
    if (b.includes('t')) treble(i0, .13);
    if (k % 2 === 1) treble(Math.floor((c0 + (k + .5) * BEAT) * SR), .09); // off-beat fill
  });
  manjira(Math.floor(c0 * SR), .05); manjira(Math.floor((c0 + 4 * BEAT) * SR), .035);
}

// ── master: soft clip, fades, normalise, 16-bit WAV
let peak = 0; for (let i = 0; i < len; i++) { out[i] = Math.tanh(out[i] * 1.2); peak = Math.max(peak, Math.abs(out[i])); }
const fade = SR * 1.2;
for (let i = 0; i < fade; i++) { out[i] *= i / fade; out[len - 1 - i] *= i / fade; }
const pcm = Buffer.alloc(44 + len * 2);
pcm.write('RIFF', 0); pcm.writeUInt32LE(36 + len * 2, 4); pcm.write('WAVEfmt ', 8); pcm.writeUInt32LE(16, 16);
pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(1, 22); pcm.writeUInt32LE(SR, 24); pcm.writeUInt32LE(SR * 2, 28); pcm.writeUInt16LE(2, 32); pcm.writeUInt16LE(16, 34);
pcm.write('data', 36); pcm.writeUInt32LE(len * 2, 40);
for (let i = 0; i < len; i++) pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, out[i] / peak * 0.89)) * 32767), 44 + i * 2);
writeFileSync(process.argv[2] || 'music.wav', pcm);
console.log(`wrote ${(len / SR).toFixed(1)} s`);
