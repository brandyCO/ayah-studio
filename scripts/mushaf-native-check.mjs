// Native mushaf page turning, checked in Chromium (src/native/mushafNative.ts + bench/nmushaf.ts, the browser copy of
// MushafView.java / MushafView.swift). Dev server on 5199 (`npx vite --port 5199`).
//   node scripts/mushaf-native-check.mjs [pages=1,2,3,50,77,300] [dark=0] [dpr=2.75] [cpu=1]
// 1. Pixel check: each page as the page draws it (a screenshot of the pages' window) against the phone's picture of it
//    (paper + ink composited as the phone does); prints the share of pixels that differ by more than 8/255 and the
//    largest difference. OUT=dir writes both pictures and the difference.
// 2. Swipes: forward, back, a short one that springs back, a quick fling, a vertical one (left to the page), a long
//    press (left to the page: selection), two chained flips; checks the page landed on, the hand-over to the page and
//    that the page's own strip never moved while the phone moved the sheets.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { PNG } from 'pngjs';
import fs from 'node:fs';

const arg = Object.fromEntries(process.argv.slice(2).map((a) => a.split('=')));
const pages = (arg.pages ?? '1,2,3,50,77,300').split(',').map(Number);
const dark = arg.dark === '1';
const dpr = Number(arg.dpr ?? 2.75);
const cpu = Number(arg.cpu ?? 1);
const OUT = process.env.OUT;
if (OUT) fs.mkdirSync(OUT, { recursive: true });

const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 393, height: 851 }, deviceScaleFactor: dpr, colorScheme: dark ? 'dark' : 'light', hasTouch: false });
await ctx.addInitScript(() => {
  try {
    for (const k of ['onboarded', 'tourSeen', 'guideSeen', 'mushafHint', 'mushafAsked', 'welcomed']) localStorage.setItem(k, '1');
    localStorage.setItem('timeTint', 'off');
  } catch { /* */ }
});
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
if (cpu > 1) { const s = await ctx.newCDPSession(page); await s.send('Emulation.setCPUThrottlingRate', { rate: cpu }); }

const state = () => page.evaluate(() => globalThis.__mushafState?.() ?? { pics: [] });
async function waitFor(f, ms = 20000) {
  const t0 = Date.now();
  for (;;) { const s = await state(); if (f(s)) return s; if (Date.now() - t0 > ms) return s; await page.waitForTimeout(100); }
}
const decode = (buf) => PNG.sync.read(buf);
function diff(a, c, name) {
  const w = Math.min(a.width, c.width), h = Math.min(a.height, c.height);
  let bad = 0, max = 0, sum = 0;
  const d = new PNG({ width: w, height: h });
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * a.width + x) * 4, j = (y * c.width + x) * 4, k = (y * w + x) * 4;
    let m = 0;
    for (let ch = 0; ch < 3; ch++) m = Math.max(m, Math.abs(a.data[i + ch] - c.data[j + ch]));
    sum += m; if (m > max) max = m; if (m > 8) bad++;
    d.data[k] = d.data[k + 1] = d.data[k + 2] = 255 - Math.min(255, m * 8); d.data[k + 3] = 255;
  }
  if (OUT) fs.writeFileSync(`${OUT}/${name}-diff.png`, PNG.sync.write(d));
  return { size: `${a.width}x${a.height} / ${c.width}x${c.height}`, over8: `${((100 * bad) / (w * h)).toFixed(3)}%`, mean: (sum / (w * h)).toFixed(3), max };
}

const results = [];
for (const p of pages) {
  await page.goto(`http://localhost:5199/bench/nmushaf.html?to=${encodeURIComponent(`#/p/${p}`)}`);
  // The page number route: fall back to the first ayah of the page if #/p/ is not a route.
  let s = await waitFor((x) => x.pics.includes(x.page) && x.paper, 25000);
  if (s.page !== p) {
    const ref = await page.evaluate(async (pg) => { const m = await import('/src/data/mushaf.ts'); const d = await m.loadMushaf(); const l = d.pages[pg - 1].lines.find((x) => Array.isArray(x[0])); return l ? `${l[0][0]}/${l[0][1]}` : null; }, p).catch(() => null);
    if (ref) { await page.goto(`http://localhost:5199/bench/nmushaf.html?to=${encodeURIComponent(`#/s/${ref}`)}`); s = await waitFor((x) => x.pics.includes(x.page) && x.paper, 25000); }
  }
  await page.waitForTimeout(600);
  s = await state();
  const rest = await page.evaluate(() => globalThis.__mushafRest());
  const phoneShot = rest ? await page.locator('.mushaf-view').screenshot({ animations: 'disabled' }) : null;
  if (OUT && phoneShot) fs.writeFileSync(`${OUT}/${s.page}-rest.png`, phoneShot);
  // The page's own paper: while the phone draws the pages it leaves their grain and shadows to the phone (`.np`).
  await page.evaluate(() => { globalThis.__mushafMockVis(false); document.querySelector('.mushaf')?.classList.remove('np'); });
  const shot = await page.locator('.mushaf-view').screenshot({ animations: 'disabled' });
  await page.evaluate(() => { document.querySelector('.mushaf')?.classList.add('np'); globalThis.__mushafMockVis(true); });
  const pix = await page.evaluate((q) => globalThis.__mushafPix(q), s.page);
  if (!pix) { results.push({ page: s.page, error: 'no picture', state: s }); continue; }
  const mine = Buffer.from(pix.split(',')[1], 'base64');
  if (OUT) { fs.writeFileSync(`${OUT}/${s.page}-web.png`, shot); fs.writeFileSync(`${OUT}/${s.page}-phone.png`, mine); }
  // At rest the phone draws the page itself (step 3): what the screen shows then, against the page's own.
  results.push({ page: s.page, armed: s.on, rest, ...diff(decode(shot), decode(mine), String(s.page)), atRest: phoneShot ? diff(decode(shot), decode(phoneShot), `${s.page}-rest`) : null });
}
console.log(JSON.stringify({ dark, dpr, results }, null, 1));

// ---------- swipes
await page.goto(`http://localhost:5199/bench/nmushaf.html?to=${encodeURIComponent('#/s/2/6')}`);
let s = await waitFor((x) => x.on && x.pics.includes(x.page) && x.pics.includes(x.page + 1) && x.pics.includes(x.page - 1), 25000);
const v = await page.locator('.mushaf-view').boundingBox();
const cy = v.y + v.height / 2;
const stripMoves = () => page.evaluate(() => document.querySelector('.mushaf-strip').style.transform);
async function swipe(dx, { steps = 12, ms = 16, dy = 0, hold = 0, x0 = v.x + v.width / 2 } = {}) {
  await page.mouse.move(x0, cy);
  await page.mouse.down();
  if (hold) await page.waitForTimeout(hold);
  let seen = '';
  for (let i = 1; i <= steps; i++) { await page.mouse.move(x0 + (dx * i) / steps, cy + (dy * i) / steps); await page.waitForTimeout(ms); seen ||= await stripMoves(); }
  await page.mouse.up();
  return seen;
}
const checks = [];
async function step(name, f, want) {
  const before = (await state()).page;
  const strip = await f();
  const after = await waitFor((x) => x.mode === 'idle' && x.ready, 6000);
  const ok = want(before, after.page) && after.mode === 'idle';
  // Landed and at rest, the phone keeps the page (no hand-over) once it holds its picture.
  let rest = false;
  for (let i = 0; i < 30 && !rest; i++) { rest = await page.evaluate(() => globalThis.__mushafRest()); if (!rest) await page.waitForTimeout(100); }
  checks.push({ name: `${name}${rest ? ' · phone at rest' : ' · NOT at rest'}`, before, after: after.page, mode: after.mode, stripMovedByPage: !!strip, ok: ok && (rest || name.startsWith('long press')) });
}
await step('forward (finger right → next page)', () => swipe(220), (a, b) => b === a + 1);
await page.waitForTimeout(400);
await step('back', () => swipe(-220), (a, b) => b === a - 1);
await page.waitForTimeout(400);
await step('short: springs back', () => swipe(40, { steps: 6 }), (a, b) => b === a);
await page.waitForTimeout(400);
await step('fling', () => swipe(70, { steps: 3, ms: 8 }), (a, b) => b === a + 1);
await page.waitForTimeout(400);
await step('vertical: left to the page', () => swipe(4, { dy: 120 }), (a, b) => b === a);
await page.waitForTimeout(400);
await step('long press then drag: selection, not a turn', () => swipe(120, { hold: 600 }), (a, b) => b === a);
const selected = await page.evaluate(() => document.querySelectorAll('.w.sel').length);
checks.push({ name: 'long press selected words', ok: selected > 0, selected });
await page.mouse.click(v.x + 5, v.y + 5); await page.waitForTimeout(300);
await page.evaluate(() => document.querySelector('.selbar .x, .selbar [aria-label]')?.dispatchEvent(new Event('noop')));
await page.keyboard.press('Escape'); await page.waitForTimeout(400);
await step('two chained flips', async () => { await swipe(200, { steps: 6 }); await page.waitForTimeout(60); return swipe(200, { steps: 6 }); }, (a, b) => b === a + 2);
const hash = await page.evaluate(() => location.hash);
const frames = await page.evaluate(() => { const f = globalThis.__mushafFrames; return { n: f.length, slow: f.filter((x) => x > 20).length, worst: Math.max(0, ...f) }; });
const cost = await page.evaluate(() => (globalThis.__mushafCost ?? []).map((x) => Math.round(x)));
console.log(JSON.stringify({ cpu, checks: checks.map((c) => `${c.ok ? 'ok  ' : 'FAIL'} ${c.name} ${c.before ?? ''}→${c.after ?? ''}`), hash, inkPictureMs: cost, mirrorFrames: frames, errors }, null, 1));
await b.close();
