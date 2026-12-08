// The mushaf's title bar and the tab bar always come and go together (Marwan 2026-12-07: "the top bar drops down and
// the main nav doesn't come up"): taps on the page one after another, fast taps, a tap during a page turn, a tap right
// after one, with the phone's tab bar stood in (bench/napp.html: bench/nmirror.ts + nshell.ts). After each settles, the
// title bar shown ⇔ a tab bar shown (the phone's, or the page's own when the phone's is off).
// node scripts/tabbar-tap-check.mjs [cpu=6] [rounds=40] (dev server on 5199: npx vite --port 5199)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const cpu = Number(process.argv[2] || 6), rounds = Number(process.argv[3] || 40);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
await ctx.addInitScript(() => {
  for (const [k, v] of [['onboarded', '1'], ['tourSeen', '1'], ['guideSeen', '1'], ['mushafHint', '1'], ['mushafAsked', '1'], ['uiLang', 'en'], ['obDone', '1'], ['seasonTeaser', '1']]) localStorage.setItem(k, v);
  window.__errs = []; addEventListener('error', (e) => window.__errs.push(String(e.message)));
});
const p = await ctx.newPage();
const cdp = await ctx.newCDPSession(p);
await p.goto('http://localhost:5199/bench/napp.html?to=%23/s/2/1');
await p.waitForSelector('.mushaf-page[data-fit]', { timeout: 60000 });
await p.waitForTimeout(4000);
await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu });

const state = () => p.evaluate(() => {
  const top = !!document.querySelector('.mushaf-bar.show');
  const nb = window.__nm?.bar?.();
  const phone = !!nb && nb.on && !nb.hidden;
  const nav = [...document.querySelectorAll('nav.tabbar')].find((n) => !n.closest('.screen-kept, .screen-warm, .screen-ghost, .screen-building'));
  let web = false;
  if (nav && !nav.classList.contains('nb-hide')) {
    const r = nav.getBoundingClientRect();
    web = getComputedStyle(nav).visibility !== 'hidden' && r.top < innerHeight - 20;
  }
  return { top, phone, web, tabsUp: document.body.classList.contains('tabs-up'), sel: document.body.classList.contains('has-selbar'), page: location.hash, cover: globalThis.__nbCover ?? '', dlg: [...document.querySelectorAll('dialog[open]')].map((d) => d.className).join() };
});
const mid = { x: 195, y: 420 };
const tap = async (x = mid.x, y = mid.y) => { await p.touchscreen.tap(x, y); };
const swipe = async (dx, steps = 6, tapMid = false) => {
  const s = await p.evaluate(() => 0);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 195 + s, y: 400 }] });
  for (let i = 1; i <= steps; i++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 195 + (dx * i) / steps, y: 400 }] });
    await p.waitForTimeout(12);
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  if (tapMid) { await p.waitForTimeout(60); await tap(); }
};
const bad = [], seen = [];
const check = async (label) => {
  await p.waitForTimeout(900);
  const s = await state();
  const ok = s.top === (s.phone || s.web) && !(s.top && s.phone && s.web);
  if (!ok) bad.push({ label, ...s });
  seen.push(`${s.top ? "T" : "-"}${s.phone ? "P" : "-"}${s.web ? "W" : "-"}${s.web ? "[" + s.cover + "|" + s.page + "|" + s.dlg + "]" : ""}`);
  return s;
};

const cases = [
  ['tap', async () => { await tap(); }],
  ['double tap fast', async () => { await tap(); await p.waitForTimeout(40); await tap(); }],
  ['triple tap fast', async () => { await tap(); await p.waitForTimeout(30); await tap(); await p.waitForTimeout(30); await tap(); }],
  ['tap, 150 ms, tap', async () => { await tap(); await p.waitForTimeout(150); await tap(); }],
  ['tap, 260 ms, tap', async () => { await tap(); await p.waitForTimeout(260); await tap(); }],
  ['swipe then tap mid-turn', async () => { await swipe(-160, 5, true); }],
  ['swipe back then tap mid-turn', async () => { await swipe(160, 5, true); }],
  ['tap during a slow drag', async () => { await swipe(-60, 8); await tap(); }],
  ['tap near the bottom', async () => { await tap(195, 760); }],
  ['tap near the top', async () => { await tap(195, 120); }],
];
for (let r = 0; r < rounds; r++) {
  const [label, f] = cases[r % cases.length];
  await p.evaluate(() => document.querySelectorAll('dialog.sn-tease[open]').forEach((d) => d.close())); // the season's first-day note
  await f();
  await check(`${r}: ${label}`);
}
console.log(JSON.stringify({ cpu, rounds, bad: bad.length, errs: await p.evaluate(() => window.__errs), first: bad.slice(0, 8), seen: seen.join(" ") }, null, 1));
await b.close();
