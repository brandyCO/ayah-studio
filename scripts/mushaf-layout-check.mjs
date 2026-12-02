// The native reader's layout and ink (src/native/mushafLayout.ts, the spec MushafPage.java / MushafPage.swift follow)
// against the web reader, in Chromium. Dev server on 5199 (`npx vite --port 5199`).
//   node scripts/mushaf-layout-check.mjs [pages=1,2,3,50,77,187,300,582,604] [dark=0] [dpr=2.75] [w=393] [h=851]
// For each page: every word's box (largest difference in CSS px) and the ink drawn from the data against the web
// reader's own ink (paintInk of the laid-out page): share of pixels whose coverage differs by more than 8/255.
// OUT=dir writes both pictures and the difference.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { PNG } from 'pngjs';
import fs from 'node:fs';

const arg = Object.fromEntries(process.argv.slice(2).map((a) => a.split('=')));
const pages = (arg.pages ?? '1,2,3,50,77,187,300,582,604').split(',').map(Number);
const dpr = Number(arg.dpr ?? 2.75);
const OUT = process.env.OUT;
if (OUT) fs.mkdirSync(OUT, { recursive: true });

const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: Number(arg.w ?? 393), height: Number(arg.h ?? 851) }, deviceScaleFactor: dpr, colorScheme: arg.dark === '1' ? 'dark' : 'light' });
await ctx.addInitScript(() => {
  for (const k of ['onboarded', 'tourSeen', 'guideSeen', 'mushafHint', 'mushafAsked', 'welcomed', 'listenMoved', 'firstSeen']) localStorage.setItem(k, '1');
  localStorage.setItem('timeTint', 'off');
});
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
const MUSHAF = JSON.parse(fs.readFileSync(new URL('../public/data/mushaf.json', import.meta.url)));
const results = [];
for (const p of pages) {
  const l0 = MUSHAF.pages[p - 1].lines.find((x) => Array.isArray(x[0]));
  const ref = `${l0[0][0]}/${l0[0][1]}`;
  await page.goto(`http://localhost:5199/#/s/${ref}`);
  await page.waitForSelector(`.mushaf-page[data-page="${p}"][data-fit]`, { timeout: 30000, state: "attached" });
  await page.waitForTimeout(800);
  const r = await page.evaluate(async ({ pg, dpr }) => {
    const L = await import('/src/native/mushafLayout.ts');
    const M = await import('/src/data/mushaf.ts');
    const N = await import('/src/native/mushafNative.ts');
    const d = await M.loadMushaf();
    // st as the build writes it (vite.config.ts mushafPages)
    const count = new Map(); let st = [];
    for (let i = 0; i < pg; i++) {
      st = [];
      for (const l of d.pages[i].lines) {
        if (l[0] === 'h' || l[0] === 'b') continue;
        for (const seg of l) { const k = `${seg[0]}:${seg[1]}`; const s0 = (count.get(k) ?? 0) + 1; st.push(s0); count.set(k, s0 - 1 + seg[2].split(' ').length); }
      }
    }
    const file = { juz: 0, lines: d.pages[pg - 1].lines, st };
    const el = document.querySelector(`.mushaf-page[data-page="${pg}"]`);
    const ttf = await (await import('/src/native/qcfTtf.ts')).woff2ToTtf(await M.pageFontBytes(pg));
    const met = L.fontMetrics(ttf);
    const family = `qcf-p${pg}`;
    const mc = document.createElement('canvas').getContext('2d');
    const font = { ...met, measure: (t, px) => { mc.font = `${px}px ${family}`; return mc.measureText(t).width; } };
    const names = new Map();
    for (const l of file.lines) if (l[0] === 'h') names.set(l[1], await (await fetch(`/data/shapes/s${String(l[1]).padStart(3, '0')}.json`)).json());
    const bas = await (await fetch('/data/shapes/bismillah.json')).json();
    const probe = (e) => { const pr = document.createElement('i'); pr.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'; e.append(pr); const v = pr.getBoundingClientRect().bottom - e.getBoundingClientRect().top; pr.remove(); return v; };
    const w0 = el.querySelector('.w'), n0 = el.querySelector('.surah-name');
    const box = { page: pg, w: el.offsetWidth, h: el.offsetHeight, lh: parseFloat(getComputedStyle(el).getPropertyValue('--lh')) };
    const exact = L.layoutPage(file, font, box, (s) => names.get(s) ?? null, bas);
    const lay = L.layoutPage(file, font, { ...box, wordBase: probe(w0), nameBase: n0 ? probe(n0) : undefined }, (s) => names.get(s) ?? null, bas);
    const baseDiff = Math.max(Math.abs(exact.words[0].base - lay.words[0].base), exact.frames[0] ? Math.abs(exact.frames[0].nameBase - lay.frames[0].nameBase) : 0);
    // words against the DOM
    const at = el.getBoundingClientRect();
    const spans = [...el.querySelectorAll('.mp-line .w')];
    let worst = 0, mism = 0, worstAt = "";
    spans.forEach((s, i) => {
      const w = lay.words[i]; const q = s.getBoundingClientRect();
      if (!w || w.s !== +s.dataset.s || w.a !== +s.dataset.a || w.p !== +s.dataset.p || w.text !== s.textContent) { mism++; return; }
      const dv = Math.max(Math.abs(w.x - (q.left - at.left)), Math.abs(w.y - (q.top - at.top)), Math.abs(w.w - q.width), Math.abs(w.h - q.height));
      if (dv > worst) { worst = dv; worstAt = `#${i} ${w.s}:${w.a}:${w.p} x ${w.x.toFixed(2)}/${(q.left - at.left).toFixed(2)} w ${w.w.toFixed(2)}/${q.width.toFixed(2)} y ${w.y.toFixed(2)}/${(q.top - at.top).toFixed(2)}`; }
    });
    const css = getComputedStyle(el);
    const fr = el.querySelector('.surah-frame'); const fcs = fr ? getComputedStyle(fr) : null;
    const ink = { ink: css.color, frameLine: fcs?.borderTopColor ?? '#000', frameOutline: fcs?.outlineColor ?? '#000', frameFill: fcs?.backgroundColor ?? '#000' };
    let frameWorst = 0;
    el.querySelectorAll('.surah-frame').forEach((f, i) => { const q = f.getBoundingClientRect(), m = lay.frames[i]; frameWorst = Math.max(frameWorst, Math.abs(m.x - (q.left - at.left)), Math.abs(m.y - (q.top - at.top)), Math.abs(m.w - q.width), Math.abs(m.h - q.height)); });
    let basWorst = 0;
    el.querySelectorAll('.mp-basmala svg').forEach((f, i) => { const q = f.getBoundingClientRect(), m = lay.bas[i]; basWorst = Math.max(basWorst, Math.abs(m.x - (q.left - at.left)), Math.abs(m.y - (q.top - at.top)), Math.abs(m.w - q.width), Math.abs(m.h - q.height)); });
    const web = (await N.paintInk(el, dpr)).canvas;
    const c = document.createElement('canvas'); c.width = web.width; c.height = web.height;
    const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    L.drawPage(x, lay, family, ink, dpr, (s) => names.get(s) ?? null, bas);
    const A = web.getContext('2d').getImageData(0, 0, c.width, c.height).data, B = x.getImageData(0, 0, c.width, c.height).data;
    let bad = 0, max = 0, inked = 0;
    const dd = new Uint8ClampedArray(A.length);
    for (let i = 0; i < A.length; i += 4) {
      let m = 0; for (let k = 0; k < 4; k++) m = Math.max(m, Math.abs(A[i + k] - B[i + k]));
      if (A[i + 3] > 8 || B[i + 3] > 8) inked++;
      if (m > 8) bad++; if (m > max) max = m;
      dd[i] = dd[i + 1] = dd[i + 2] = 255 - Math.min(255, m * 4); dd[i + 3] = 255;
    }
    const dc = document.createElement('canvas'); dc.width = c.width; dc.height = c.height; dc.getContext('2d').putImageData(new ImageData(dd, c.width, c.height), 0, 0);
    return { page: pg, f: lay.f, lh: lay.lh, words: lay.words.length, spans: spans.length, mismatched: mism, wordBoxPx: +worst.toFixed(3), worstAt, frameBoxPx: +frameWorst.toFixed(3), basmalaBoxPx: +basWorst.toFixed(3), exactBaselineVsChromiumPx: +baseDiff.toFixed(3),
      inkPixelsOff: `${((100 * bad) / Math.max(1, inked)).toFixed(3)}% of inked`, maxDiff: max, pics: [web.toDataURL(), c.toDataURL(), dc.toDataURL()] };
  }, { pg: p, dpr });
  if (OUT) ['web', 'native', 'diff'].forEach((n, i) => fs.writeFileSync(`${OUT}/${p}-${n}.png`, Buffer.from(r.pics[i].split(',')[1], 'base64')));
  delete r.pics;
  results.push(r);
}
console.log(JSON.stringify({ dpr, results, errors }, null, 1));
await b.close();
