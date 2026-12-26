// A costume as one small file for the phones (src/ui/rig/suit.ts, docs/costume-file.md). The dev server must run on 5199.
//   node scripts/suit.mjs make ID… [--out=DIR] [--px=2] [--fast=1.4] [--still=SECONDS]   DIR/ID.suit, and its size
//   node scripts/suit.mjs same ID [--out=DIR] [--sheet=OUT.jpg] [--at=t1,t2,…]    the file beside the costume itself, moment by moment
//   node scripts/suit.mjs points ID OUT.json [--at=…]    where every point is, to test another player with
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { inflateSync } from 'node:zlib';
const { chromium } = createRequire(import.meta.url)('playwright');
const say = process.argv.slice(2).filter((a) => !a.startsWith('--')), opt = Object.fromEntries(process.argv.filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('='))), [what, ...ids] = say, dir = resolve(opt.out ?? 'suits-out');
const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
const open = async (path) => {
  const p = await browser.newPage(); p.on('pageerror', (e) => { console.error(`${path}: ${e.message}`); process.exit(1); }); await p.route('**/suits/*.suit', (r) => r.fulfill({ body: readFileSync(join(dir, r.request().url().split('/').pop())) }));
  await p.goto(`http://127.0.0.1:5199/bench/${path}`); await p.waitForFunction('window.__ready', null, { timeout: 90000 }); return p;
};
const file = async (id, k) => open(`suit.html?f=/suits/${id}.suit&k=${k}`);
try {
  if (what === 'make') {
    mkdirSync(dir, { recursive: true });
    for (const id of ids) {
      const p = await open(`rig.html?c=${id}&k=1`), snug = await p.evaluate(() => window.__snug()), L = await p.evaluate(([px, fast]) => window.__suitPics(px, fast), [+(opt.px ?? 2), +(opt.fast ?? 1.4)]), tmp = mkdtempSync(join(tmpdir(), 'suit-')), name = (i) => join(tmp, `${L[i].quick ? 'x' : 'p'}-${i}`);
      try {
        L.forEach((q, i) => writeFileSync(`${name(i)}.png`, Buffer.from(q.png, 'base64'))); execFileSync('python3', [join(import.meta.dirname, 'suit-webp.py'), tmp]);
        const b = Buffer.from(await p.evaluate(([art, still]) => window.__suitFile(art, still), [L.map((_, i) => readFileSync(`${name(i)}.webp`).toString('base64')), +(opt.still ?? 0)]), 'base64'); writeFileSync(join(dir, `${id}.suit`), b); console.log(JSON.stringify({ ...about(id, b), snug }));
      } finally { rmSync(tmp, { recursive: true }); await p.close(); }
    }
  } else if (what === 'same') await same(ids[0]);
  else if (what === 'points') { const p = await file(ids[0], 1); writeFileSync(ids[1], JSON.stringify(await p.evaluate((L) => L.map((t) => ({ t, xy: window.__points(t) })), times(ids[0])))); }
  else throw new Error('make, same or points');
} finally { await browser.close(); }

/** What is in a file: kilobytes altogether, of numbers and of pictures, how much memory its pictures take on a phone. */
function about(id, b) {
  const u = (i) => b.readUInt32LE(i * 4), n = u(4); let w = 20 + n * 4; const raw = inflateSync(b.subarray(w, w + u(2))), head = JSON.parse(raw.subarray(4, 4 + raw.readUInt32LE(0))); w += u(2); let px = 0;
  for (let i = 0; i < n; i++) { const p = b.subarray(w, w + u(5 + i)); w += p.length; px += size(p); }
  return { id, KB: Math.round(b.length / 1024), numbersKB: Math.round(u(2) / 1024), picturesKB: Math.round((b.length - u(2)) / 1024), pictures: n, memoryMB: +((px * 4) / 1048576).toFixed(1), parts: head.parts.length, points: head.parts.reduce((a, p) => a + (p.cols + 1) * (p.rows + 1), 0), bones: head.film.bones, moments: head.film.gaps.length, seconds: +(head.open + head.loop).toFixed(1) };
}
/** Pixels of a WebP (its extended or its lossless or lossy head). */
function size(p) { const k = p.toString('latin1', 12, 16); return k === 'VP8X' ? (p.readUIntLE(24, 3) + 1) * (p.readUIntLE(27, 3) + 1) : k === 'VP8L' ? ((q) => ((q & 0x3fff) + 1) * (((q >> 14) & 0x3fff) + 1))(p.readUInt32LE(21)) : (p.readUInt16LE(26) & 0x3fff) * (p.readUInt16LE(28) & 0x3fff); }
function times(id) { if (opt.at) return opt.at.split(',').map(Number); const b = readFileSync(join(dir, `${id}.suit`)), a = about(id, b); return Array.from({ length: 48 }, (_, i) => Math.round(((i + 0.37) * a.seconds * 60) / 48) / 60); }
async function same(id) {
  const k = 1080 / 690, L = times(id), [a, b] = await Promise.all([open(`rig.html?c=${id}&k=${k}`), file(id, k)]), shot = (p) => p.evaluate((L) => L.map((t) => { window.__at(t); return document.getElementById('c').toDataURL('image/png'); }), L), [A, B] = await Promise.all([shot(a), shot(b)]);
  const r = await a.evaluate(async ([A, B, L, sheet]) => {
    const load = (s) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = s; }), out = [], n = 460, s = document.createElement('canvas'), g = s.getContext('2d'), show = [2, 9, 17, 25, 36, 45].filter((i) => i < L.length); s.width = n * show.length; s.height = n * 2;
    for (let i = 0; i < L.length; i++) {
      const [x, y] = [await load(A[i]), await load(B[i])], d = [x, y].map((im) => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(im, 0, 0); return q.getImageData(0, 0, im.width, im.height).data; });
      let sum = 0, on = 0, far = 0; for (let j = 0; j < d[0].length; j += 4) { const e = Math.max(Math.abs(d[0][j] - d[1][j]), Math.abs(d[0][j + 1] - d[1][j + 1]), Math.abs(d[0][j + 2] - d[1][j + 2])); if (Math.abs(d[0][j] - d[0][0]) + Math.abs(d[0][j + 1] - d[0][1]) + Math.abs(d[0][j + 2] - d[0][2]) > 12) { on++; sum += e; if (e > 40) far++; } }
      out.push({ t: L[i], mean: +(sum / Math.max(1, on)).toFixed(2), far: +((100 * far) / Math.max(1, on)).toFixed(2) }); const c = show.indexOf(i); if (c >= 0) { g.drawImage(x, c * n, 0, n, n); g.drawImage(y, c * n, n, n, n); }
    }
    return { out, sheet: sheet ? s.toDataURL('image/jpeg', 0.92) : null };
  }, [A, B, L, !!opt.sheet]);
  if (opt.sheet) writeFileSync(opt.sheet, Buffer.from(r.sheet.split(',')[1], 'base64'));
  const cost = await b.evaluate((L) => L.map((t) => window.__cost(t)), L), most = (k) => Math.max(...cost.map((c) => c[k])), worst = [...r.out].sort((p, q) => q.mean - p.mean).slice(0, 4);
  console.log(JSON.stringify({ id, moments: L.length, mean: +(r.out.reduce((s, q) => s + q.mean, 0) / L.length).toFixed(2), farPercent: +(r.out.reduce((s, q) => s + q.far, 0) / L.length).toFixed(2), worst, mostParts: most('parts'), mostPoints: most('points'), mostScreens: +most('cover').toFixed(2) }));
}
