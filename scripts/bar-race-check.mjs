// Random taps against the reader's native title bar with Android's kit stood in (bench/nbarrace.html): after every
// burst the bar must end where the last tap put it, and each tap must start its slide quickly.
// node scripts/bar-race-check.mjs [rounds=60] [cost=300] [cpu=6]   (dev server on 5199)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [rounds = 60, cost = 300, cpu = 6, font = 0] = process.argv.slice(2).map(Number);
const b = await chromium.launch();
const p = await b.newPage();
p.on('pageerror', (e) => console.log('pageerror', e.message));
const cdp = await p.context().newCDPSession(p);
await p.goto(`http://127.0.0.1:5199/bench/nbarrace.html?cost=${cost}&font=${font}`);
await p.waitForFunction(() => globalThis.__ready, null, { timeout: 60000 });
await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu });
const res = await p.evaluate(async ({ rounds }) => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const bar = globalThis.__make();
  let lines = 0, want = false, bad = 0, slow = [], lag = [], apart = [], waits = [];
  const out = [];
  const model = () => ({ n: 1, lines });
  bar.set(null);
  bar.warm?.(model());
  if (!globalThis.__cold) await sleep(1500);
  for (let r = 0; r < rounds; r++) {
    const taps = 1 + Math.floor(Math.random() * 4);
    for (let i = 0; i < taps; i++) {
      want = !want;
      const before = globalThis.__sim.calls.length, t0 = performance.now();
      if (want) { const tap = performance.now(); bar.set(model(), () => { const at = performance.now(); setTimeout(() => { const g = globalThis.__sim.inAt - at; if (g < -5 || g > 60) apart.push(Math.round(g)); waits.push(at - tap); }, 50); }); } else bar.set(null);
      requestAnimationFrame(() => setTimeout(() => dispatchEvent(new Event('bars-moved')), 0)); // mushaf.ts movedBars()
      if (!want && Math.random() < 0.5) bar.warm?.(model());
      // the Today lines arriving a while after a show
      if (want && Math.random() < 0.5) { const l = 1 + Math.floor(Math.random() * 3); setTimeout(() => { lines = l; if (want) bar.set(model()); else bar.warm?.(model()); }, Math.random() * 600); }
      void (async () => { while (globalThis.__sim.calls.slice(before).indexOf('move') < 0 && performance.now() - t0 < 3000) await sleep(5); slow.push(performance.now() - t0); })();
      await sleep(30 + Math.random() * (Math.random() < 0.5 ? 120 : 500));
    }
    await sleep(1400);
    lag.push(globalThis.__sim.busyTill - performance.now());
    const vis = globalThis.__visible();
    if (vis !== want) { bad++; out.push(`round ${r}: want ${want} shown ${vis}`); }
  }
  slow.sort((a, b) => a - b);
  waits.sort((a, b) => a - b);
  return { apart: apart.slice(0, 8), tabsWaitMax: Math.round(waits[waits.length - 1] ?? 0), lagMax: Math.round(Math.max(...lag)), bad, out: out.slice(0, 8), failed: globalThis.__failed ?? '', p50: Math.round(slow[slow.length >> 1]), p95: Math.round(slow[Math.floor(slow.length * 0.95)]), calls: globalThis.__sim.calls.reduce((m, c) => ((m[c] = (m[c] ?? 0) + 1), m), {}) };
}, { rounds });
console.log(JSON.stringify(res));
await b.close();
