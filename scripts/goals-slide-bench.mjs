// The slide into Goals from the mushaf (as the tour's Goals tap after onboarding), with and without the tab built
// ahead: frames over the 1.2 s after the tap, longest gap, long tasks, native moves (bench/nshell.ts stand-in).
// node scripts/goals-slide-bench.mjs [cpu] (dev server on 5199)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const cpu = Number(process.argv[2] || 6);
const lite = process.env.LITE === '1';
const b = await chromium.launch();
async function run(ahead, web) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await ctx.addInitScript((lite) => {
    localStorage.setItem('onboarded', '1'); localStorage.setItem('tourSeen', '1'); localStorage.setItem('guideSeen', '1');
    if (lite) localStorage.setItem('lite', 'on');
  }, lite);
  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  await p.goto(`http://localhost:5199/bench/napp.html?to=%23/s/2${web ? '&web=1' : ''}`);
  await p.waitForSelector('.mushaf-page', { timeout: 30000 });
  await p.waitForTimeout(6000);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu });
  if (ahead) { await p.evaluate(() => dispatchEvent(new CustomEvent('prebuild-tab', { detail: 'goals' }))); await p.waitForTimeout(4000); }
  const r = await p.evaluate(async () => {
    window.__shellLog && (window.__shellLog.length = 0);
    const long = []; const po = new PerformanceObserver((l) => { for (const e of l.getEntries()) long.push(Math.round(e.duration)); });
    po.observe({ type: 'longtask', buffered: false });
    const t0 = performance.now(); const gaps = []; let last = t0; let n = 0;
    const loop = (t) => { gaps.push(t - last); last = t; n++; if (t - t0 < 1200) requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
    location.hash = '#/goals';
    await new Promise((r) => setTimeout(r, 1500));
    po.disconnect();
    return { frames: n, worst: Math.round(Math.max(...gaps)), over50: gaps.filter((g) => g > 50).length, long: long.join(','), hgf: !!document.querySelector('dialog.hgf'),
      log: (window.__shellLog || []).map((x) => `${x.k}${x.o?.kind ? ':' + x.o.kind : ''}@${Math.round(x.t - t0)}`).join(' ') };
  });
  await ctx.close();
  return r;
}
for (const web of [false, true]) for (const ahead of [true, false])
  console.log(`CPU ×${cpu}${lite ? ' lite' : ''} ${web ? 'web' : 'native'} ${ahead ? 'built ahead' : 'cold'}:`, JSON.stringify(await run(ahead, web)));
await b.close();
