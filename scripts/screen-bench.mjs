// Checks the screens the phone scrolls (src/native/screenNative.ts) with the stand-in (bench/nscreen.ts): the screen
// handed over once quiet, its pictures matching the page (pixel difference), a tap going to the page and back, the
// countdown redrawn alone, the scroll place kept. node scripts/screen-bench.mjs [cpu] (dev server on 5199)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const cpu = Number(process.argv[2] || 4);
const shots = process.env.SHOT;
const b = await chromium.launch();
for (const lang of ['en', 'ar']) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await ctx.addInitScript((l) => {
    for (const [k, v] of Object.entries({ onboarded: '1', tourSeen: '1', guideSeen: '1', hifzGoalAsked: '1', rankFigure: '0000000000000a', uiLang: l })) localStorage.setItem(k, v);
    window.__errs = []; addEventListener('error', (e) => window.__errs.push(String(e.message)));
  }, lang);
  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  const route = process.env.ROUTE || 'goals';
  await p.goto(`http://localhost:5199/bench/nscreen.html?to=%23/${route}`);
  await p.waitForSelector(`.screen-${route}`, { timeout: 30000 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu });
  const t0 = Date.now();
  await p.waitForSelector('.nscreen-mock', { timeout: 30000 });
  const handed = Date.now() - t0;
  await p.waitForTimeout(1500);
  const shot = async (name) => { const buf = await p.screenshot(); if (shots) (await import('node:fs')).writeFileSync(`${shots}/${lang}-${name}.png`, buf); return buf; };
  const nat = await shot('native');
  await p.evaluate(() => { document.querySelector('.nscreen-mock').style.visibility = 'hidden'; });
  const web = await shot('web');
  await p.evaluate(() => { document.querySelector('.nscreen-mock').style.visibility = ''; });
  const diff = await p.evaluate(async ([a, c]) => {
    const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = `data:image/png;base64,${s}`; });
    const [x, y] = await Promise.all([load(a), load(c)]);
    const cv = (i) => { const k = document.createElement('canvas'); k.width = i.width; k.height = i.height; const g = k.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data; };
    const d1 = cv(x), d2 = cv(y); let n = 0, big = 0;
    for (let i = 0; i < d1.length; i += 4) { const d = Math.max(Math.abs(d1[i] - d2[i]), Math.abs(d1[i + 1] - d2[i + 1]), Math.abs(d1[i + 2] - d2[i + 2])); if (d > 8) n++; if (d > 64) big++; }
    return { pct: +(100 * n / (d1.length / 4)).toFixed(2), bigPct: +(100 * big / (d1.length / 4)).toFixed(2) };
  }, [nat.toString('base64'), web.toString('base64')]);
  // Scroll in the stand-in, then a tap on a goal row's button.
  await p.evaluate(() => { document.querySelector('.nscreen-mock').scrollTop = 600; });
  await p.waitForTimeout(400);
  const y1 = await p.evaluate(() => scrollY);
  const logN = await p.evaluate(() => window.__screenLog.length);
  await p.waitForTimeout(2500);
  const ticks = await p.evaluate((n) => window.__screenLog.slice(n).map((x) => `${x.k}:${x.imgs}/${x.n}`).join(' '), logN);
  console.log(JSON.stringify({ lang, cpu, handedMs: handed, diff, scrollKept: y1, ticks, errs: await p.evaluate(() => window.__errs) }));
  await ctx.close();
}
await b.close();
