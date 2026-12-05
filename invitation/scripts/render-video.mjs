// Renders the 3D invitation scene (video-build/video.html) frame by frame to an MP4.
// Usage: node scripts/render-video.mjs <out.mp4> [audio.mp3] [--scale 2] [--fps 30] [--from 0 --to <sec>] [--frames t1,t2,...]
//   --frames writes still JPEGs (out = folder) for quick checks instead of a video.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const pos = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
const [out, audio] = pos;
const DBG = opt('port', '9444');
const SCALE = +opt('scale', 2), FPS = +opt('fps', 30), stills = opt('frames');
const root = resolve('video-build');
if (!existsSync(join(root, 'video.html'))) { console.error('run: npx vite build --config vite.video.config.js'); process.exit(1); }

// tiny static server
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff' };
const server = createServer((req, res) => {
  const f = join(root, decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'video.html');
  if (!f.startsWith(root) || !existsSync(f)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': types[extname(f)] || 'application/octet-stream' }); res.end(readFileSync(f));
}).listen(0);
const port = server.address().port;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const prof = `/tmp/render-video-${process.pid}`;
const chrome = spawn('google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--remote-debugging-port=' + DBG,
  `--user-data-dir=${prof}`, `--window-size=1080,1920`, `--force-device-scale-factor=${SCALE}`, 'about:blank'], { stdio: 'ignore' });
let tabs; for (let i = 0; i < 60; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${DBG}/json/list`)).json(); if (tabs.some((t) => t.type === 'page')) break; } catch {} await sleep(250); }
const ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl);
let id = 0; const pend = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
await new Promise((r) => (ws.onopen = r));
const send = (method, params = {}) => new Promise((r) => { pend.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const evalJS = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.result?.value;

await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1080, height: 1920, deviceScaleFactor: SCALE, mobile: false });
await send('Page.navigate', { url: `http://127.0.0.1:${port}/video.html?render` });
for (let i = 0; i < 80 && !(await evalJS('window.__ready === true')); i++) await sleep(250);
await sleep(500);
const DUR = await evalJS('window.__DURATION');
const shot = async (t) => { await evalJS(`window.__setTime(${t})`); return Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality: 93 })).result.data, 'base64'); };

if (stills) {
  mkdirSync(out, { recursive: true });
  for (const t of stills.split(',').map(Number)) writeFileSync(join(out, `t${String(t).padStart(5, '0')}.jpg`), await shot(t));
  console.log(`stills written to ${out} (duration ${DUR}s)`);
} else {
  const from = +opt('from', 0), to = +opt('to', DUR), n = Math.round((to - from) * FPS);
  const ff = ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-'];
  if (audio) ff.push('-i', audio, '-af', `atrim=${from}:${to},asetpts=PTS-STARTPTS,afade=t=in:d=0.6,afade=t=out:st=${(to - from - 3).toFixed(2)}:d=3`, '-c:a', 'aac', '-b:a', '192k');
  ff.push('-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-level', '5.2', '-movflags', '+faststart', '-t', (to - from).toFixed(3), out);
  const enc = spawn('ffmpeg', ff, { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = 0; f < n; f++) {
    const buf = await shot(from + f / FPS);
    if (!enc.stdin.write(buf)) await new Promise((r) => enc.stdin.once('drain', r));
    if (f % 150 === 0) console.log(`frame ${f}/${n}  ${((Date.now() - t0) / 1000).toFixed(0)}s elapsed`);
  }
  enc.stdin.end(); await new Promise((r) => enc.on('close', r));
  console.log(`video written: ${out} (${(to - from).toFixed(1)}s, ${n} frames, ${((Date.now() - t0) / 1000).toFixed(0)}s to render)`);
}
ws.close(); chrome.kill(); server.close(); process.exit(0);
