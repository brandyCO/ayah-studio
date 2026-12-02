// Checks the native frame moves (src/native/shellMove.ts) on the dev server with the phone's stand-in (bench/nshell.ts):
// which move each change of address gets, how long the screen waits before it moves, that the page ends where the
// router put it, that a bottom sheet rises, RTL, and that the website (no stand-in) routes as before.
// node scripts/shell-bench.mjs [cpu] (dev server on 5199: npx vite --port 5199)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const cpu = Number(process.argv[2] || 6);
const base = 'http://localhost:5199/bench/napp.html';
const b = await chromium.launch();
async function run(lang, web) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await ctx.addInitScript((l) => {
    localStorage.setItem('onboarded', '1'); localStorage.setItem('tourSeen', '1'); localStorage.setItem('guideSeen', '1');
    localStorage.setItem('uiLang', l);
    window.__errs = []; addEventListener('error', (e) => window.__errs.push(String(e.message)));
  }, lang);
  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  await p.goto(`${base}?to=%23/me${web ? '&web=1' : ''}`);
  await p.waitForSelector('.screen-me', { timeout: 30000 });
  await p.waitForTimeout(5000); // later() parts loaded
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu });
  const out = [];
  const step = async (label, hash) => {
    const t0 = await p.evaluate((h) => { window.__shellLog && (window.__shellLog.length = 0); location.hash = h; return performance.now(); }, hash);
    await p.waitForTimeout(1500);
    const r = await p.evaluate(() => ({ log: (window.__shellLog || []).map((x) => ({ k: x.k, kind: x.o?.kind, t: Math.round(x.t) })), view: document.body.dataset.view, hash: location.hash, frozen: !!document.querySelector('body > div[style*="2147483600"]') }));
    out.push({ label, ...r, log: r.log.map((x) => `${x.k}${x.kind ? ':' + x.kind : ''}@${x.t - Math.round(t0)}ms`).join(' ') });
  };
  await step('Me → Settings', '#/me/settings');
  await step('back → Me', '#/me');
  await step('Me → News', '#/news');
  await step('News → Ranks (tab)', '#/ranks');
  await step('Ranks → Goals (tab)', '#/goals');
  // A bottom sheet.
  const s = await p.evaluate(async () => {
    window.__shellLog && (window.__shellLog.length = 0);
    const d = document.createElement('dialog'); d.className = 'sheet bottom'; d.innerHTML = '<div class="sheet-head"><h2>Test</h2></div><p>Body</p><p>More</p>';
    document.body.append(d); const t0 = performance.now(); d.showModal();
    await new Promise((r) => setTimeout(r, 900));
    const openNow = d.open; const t1 = performance.now(); d.close();
    const closedAtOnce = !d.open;
    await new Promise((r) => setTimeout(r, 900));
    return { openNow, closedAtOnce, closedLater: !d.open, closeLog: (window.__shellLog || []).filter((x) => x.t >= t1).map((x) => `${x.k}${x.o?.kind ? ':' + x.o.kind : ''}@${Math.round(x.t - t1)}ms`).join(' '), open: d.open, cls: d.className, log: (window.__shellLog || []).map((x) => `${x.k}${x.o?.kind ? ':' + x.o.kind : ''}@${Math.round(x.t - t0)}ms${x.o?.top ? ' top ' + Math.round(x.o.top) : ''}${x.o?.dim ? ' dim ' + x.o.dim : ''}`).join(' ') };
  });
  out.push({ label: 'bottom sheet', ...s });
  // A full page (the shop): slides in like a screen and back out.
  const sp = await p.evaluate(async () => {
    window.__shellLog && (window.__shellLog.length = 0);
    const t0 = performance.now();
    const m = await import('/src/ui/shop.ts');
    void m.openShop({});
    await new Promise((r) => setTimeout(r, 1200));
    const d = document.querySelector('dialog.sh-page');
    const openNow = !!d?.open; const t1 = performance.now();
    d?.close();
    await new Promise((r) => setTimeout(r, 900));
    return { openNow, closed: !document.querySelector('dialog.sh-page'), log: (window.__shellLog || []).map((x) => `${x.k}${x.o?.kind ? ':' + x.o.kind : ''}@${Math.round(x.t - (x.t >= t1 ? t1 : t0))}ms`).join(' ') };
  });
  out.push({ label: 'shop page', ...sp });
  out.push({ label: 'errors', errs: await p.evaluate(() => window.__errs) });
  await ctx.close();
  return out;
}
for (const [lang, web] of [['en', false], ['ar', false], ['en', true]]) {
  console.log(`\n== ${lang}${web ? ' website (no stand-in)' : ''}, CPU ×${cpu}`);
  for (const r of await run(lang, web)) console.log(JSON.stringify(r));
}
await b.close();
