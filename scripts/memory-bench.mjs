// Reader screens from the phone's memory (owner 2026-12-07, "like Duolingo shows everything from the phone's memory"):
// serves dist/, opens the app once so the service worker keeps everything, then cold-starts each reader screen offline
// with the CPU slowed down and reports when its content is first on screen and how many frames showed a skeleton or
// spinner first. Usage: npx vite build && node scripts/memory-bench.mjs [cpu=6]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = new URL(`../${process.env.DIST || 'dist'}/`, import.meta.url).pathname;
const CPU = Number(process.argv[2]) || 6;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.wasm': 'application/wasm' };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  try {
    const file = path.endsWith('/') ? `${path}index.html` : path;
    const body = await readFile(join(root, file));
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-cache' });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
}).listen(0);
const base = `http://localhost:${server.address().port}/`;
const SCREENS = [
  { name: 'mushaf (Al-Kahf)', hash: '#/s/18/1', mode: 'mushaf', ready: '.mushaf-page[data-fit] .w, #prepaint .w' },
  { name: 'surah list (in app)', hash: '#/', ready: '.surah-row', inApp: '#/s/18/1' }, // at launch #/ opens the mushaf
  { name: 'mushaf from Goals', hash: '#/s/18/1', ready: '.mushaf-page[data-fit] .w', inApp: '#/goals', mode: 'mushaf' },
  { name: 'translation from Goals', hash: '#/s/2/255', ready: '.ayah .ayah-en', inApp: '#/goals', mode: 'translation' },
  { name: 'search (history)', hash: '#/search', ready: '.nav-recent, .nav-chips' },
  { name: 'translation (2:255)', hash: '#/s/2/255', mode: 'translation', ready: '.ayah .ayah-en' },
  { name: 'translation (Al-Mulk)', hash: '#/s/67/1', mode: 'translation', ready: '.ayah .ayah-en' },
];
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, serviceWorkers: 'block' });
await ctx.addInitScript(() => {
  for (const [k, v] of Object.entries({ onboarded: '1', tourSeen: '1', guideSeen: '1', hifzGoalAsked: '1', mushafHint: '1', obDone: '1', whyHere: '[]',
    searchHistory: JSON.stringify(['baqara 255', 'mulk']), recentPages: JSON.stringify([{ p: 562, at: Date.now() - 3e5 }]) })) if (localStorage.getItem(k) == null) localStorage.setItem(k, v);
  const want = sessionStorage.getItem('benchReady');
  if (!want) return;
  const t = { skel: 0, ready: 0 };
  window.__mem = t;
  const tick = () => {
    const busy = document.querySelector('.route-skel, .spinner:not([hidden]), [aria-busy="true"]');
    const vis = busy && busy.getClientRects().length;
    if (!t.ready && document.querySelector(want)?.getClientRects().length) t.ready = performance.now();
    else if (!t.ready && vis) t.skel++;
    if (!t.ready) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
});
const p = await ctx.newPage();
const errs = [];
p.on('pageerror', (e) => errs.push(String(e.message)));
await p.goto(`${base}#/s/1/1`);

await p.reload();
await p.waitForTimeout(12000); // the warm-up: data, fonts, code
// Visit each once online (pages the reader has been to are kept), then go offline.
for (const s of SCREENS) { await p.evaluate((m) => m && localStorage.setItem('readerMode', m), s.mode); await p.goto(`${base}${s.hash}`); await p.waitForTimeout(2500); }
// Offline like the app: its own files stay on the phone (served here, as Capacitor does), everything outside fails.
await ctx.route(/^https?:\/\/(?!localhost)/, (r) => r.abort('internetdisconnected'));
const cdp = await ctx.newCDPSession(p);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
for (const s of SCREENS) {
  if (s.inApp) { // opened from inside the app (from the mushaf's bar): timed from the address change
    await p.evaluate(([f, m]) => { sessionStorage.removeItem('benchReady'); if (m) localStorage.setItem('readerMode', m); location.hash = f; }, [s.inApp, s.mode]);
    await p.reload(); await p.waitForTimeout(3000);
    const r = await p.evaluate(([want, to]) => new Promise((res) => {
      const t0 = performance.now(); let skel = 0, ready = 0, blank = 0;
      // Once the content showed, frames where it is gone again (a blank between the page left and the new one).
      const seen = () => [...document.querySelectorAll(want)].some((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden');
      const tick = () => {
        if (ready) { if (!seen()) blank++; if (performance.now() - t0 > ready + 1500) return res({ ready, skel, blank }); requestAnimationFrame(tick); return; }
        if (seen()) ready = performance.now() - t0;
        if (document.querySelector('.route-skel, .spinner:not([hidden]), [aria-busy="true"]')?.getClientRects().length) skel++;
        if (performance.now() - t0 > 15000) return res({ ready: 0, skel, blank });
        requestAnimationFrame(tick);
      };
      location.hash = to; requestAnimationFrame(tick);
    }), [s.ready, s.hash]);
    console.log(`${s.name.padEnd(24)} content ${r.ready ? Math.round(r.ready) + ' ms' : 'NEVER'}  frames with skeleton/spinner before: ${r.skel}, blank after: ${r.blank}`);
    continue;
  }
  await p.evaluate(([m, r]) => { if (m) localStorage.setItem('readerMode', m); sessionStorage.setItem('benchReady', r); }, [s.mode, s.ready]);
  await p.evaluate((h) => { location.hash = h; }, s.hash);
  await p.reload().catch((e) => console.log('  reload failed', String(e).split('\n')[0]));
  try { await p.waitForFunction(() => window.__mem?.ready, null, { timeout: 20000 }); } catch { /* reported as never */ }
  const r = await p.evaluate(() => ({ ...window.__mem, nav: performance.getEntriesByType('navigation')[0]?.responseEnd }));
  console.log(`${s.name.padEnd(24)} content ${r.ready ? Math.round(r.ready) + ' ms' : 'NEVER'}  frames with skeleton/spinner before: ${r.skel}`);
  if (!r.ready) console.log('  on screen:', await p.evaluate(() => `${location.hash} ${[...document.querySelectorAll('#app > *')].map((e) => e.className).join(' | ')}`.slice(0, 300)));
}
if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 5));
await b.close();
server.close();
