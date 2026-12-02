// Reward moments on a slow phone (Marwan 2026-11-30: "the seven days of gifts, chests and every celebration lag on
// x12 phones"): plays the seven-days sheet opening, Claim → chest drop → taps → burst → prizes → the sheet coming back
// with its stamp, plus a plain goal chest, at CPU ×N, and reports per step: the frames the compositor made, how many
// it dropped, how many went out without the main thread's part (partial), the longest stretch with no new frame
// on screen, and main-thread long-task time. Frames come from the compositor's trace (PipelineReporter), never from a
// requestAnimationFrame loop, which would itself make every frame cost more.
// Usage: BENCH_PAGES=1 npx vite build && DIST=dist-bench node scripts/reward-bench.mjs [cpu=12] [runs=2]
//   (or the dev server: npx vite --port 5199). LITE=1 old-phone mode, LIGHT=1 a phone whose moments already play light,
//   FIG=none without a character, BENDY=off|page|worker, ONLY=regex, TRACEALL=1 a trace per run, PROF=regex (functions), TRACE=regex (full trace in TRACEDIR), JSON=out.json
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
let tapsDone = 0;
const CPU = Number(process.argv[2]) || 12, RUNS = Number(process.argv[3]) || 2;
// DIST=dist-bench: the production build (BENCH_PAGES=1 npx vite build) served here; else the dev server on 5199.
let BASE = process.env.BASE || 'http://localhost:5199/';
if (process.env.DIST) {
  const { createServer } = await import('node:http');
  const { readFile } = await import('node:fs/promises');
  const { extname, join, normalize } = await import('node:path');
  const root = new URL(`../${process.env.DIST}/`, import.meta.url).pathname;
  const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
  const srv = createServer(async (req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
    try { const f = path.endsWith('/') ? `${path}index.html` : path; const body = await readFile(join(root, f)); res.writeHead(200, { 'content-type': T[extname(f)] ?? 'application/octet-stream' }); res.end(body); }
    catch { res.writeHead(404); res.end(); }
  }).listen(0);
  BASE = `http://localhost:${srv.address().port}/`;
  process.on('exit', () => srv.close());
}
const browser = await chromium.launch();
const all = {};
for (let run = 0; run < RUNS; run++) {
  const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2.6, isMobile: true, hasTouch: true, locale: 'en-US' });
  await ctx.route((u) => !u.href.startsWith(BASE), (r) => r.abort());
  await ctx.addInitScript(([lite, light, full, bendy]) => {
    // No requestAnimationFrame probe: one would ask for a main-thread frame on every vsync and re-style every moving
    // part of the moment (the app itself avoids that), so frames are read from the compositor's own trace instead.
    window.__lt = [];
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push([e.startTime, e.duration]); }).observe({ type: 'longtask', buffered: true });
    try {
      if (lite) localStorage.setItem('liteMode', 'on'); else localStorage.removeItem('liteMode');
      if (light) localStorage.setItem('momentLight', '1');
      // FULL=1: moments never switch to light during the run (the before picture on any phone).
      if (full) { const set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k !== 'momentLight') set.call(this, k, v); }; }
      localStorage.setItem('onboarded', '1');
      // BENDY=off the drawn character, page / worker where the bendy player runs (stageHost.ts).
      if (bendy) localStorage.setItem('bendy', bendy);
    } catch { /* */ }
  }, [!!process.env.LITE, !!process.env.LIGHT, !!process.env.FULL, process.env.BENDY || '']);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message));
  // Warm the dev server's module graph at full speed, then slow down.
  await page.goto(`${BASE}bench/unlock.html?wg=1${process.env.FIG ? '&fig=' + process.env.FIG : ''}`); await page.waitForSelector('dialog.gw[open]'); await page.waitForTimeout(1500);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  const now = () => page.evaluate(() => performance.now());
  const step = async (name, act, settle, nav = false) => {
    const prof = run === 0 && process.env.PROF && new RegExp(process.env.PROF).test(name);
    const full = (run === 0 || process.env.TRACEALL) && process.env.TRACE && new RegExp(process.env.TRACE).test(name);
    const file = `${process.env.TRACEDIR || '/tmp'}/rb-${name.replace(/\W+/g, '-')}${process.env.TRACEALL ? `-${run}` : ''}.json`;
    if (prof) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 300 }); await cdp.send('Profiler.start'); }
    await browser.startTracing(page, { path: file, categories: full ? ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'disabled-by-default-devtools.timeline.frame', 'benchmark', 'cc', 'blink', 'blink.animations', 'devtools.timeline.async'] : ['benchmark', 'cc', 'disabled-by-default-devtools.timeline.frame', 'toplevel'] });
    tapsDone = 0;
    const t0 = nav ? 0 : await now();
    await act();
    await page.waitForTimeout(settle);
    const t1 = await now();
    const buf = await browser.stopTracing();
    if (prof) {
      const { profile: pr } = await cdp.send('Profiler.stop');
      const byId = new Map(pr.nodes.map((n) => [n.id, n])); const self = new Map();
      pr.samples.forEach((id, i) => { const n = byId.get(id); const k = `${n.callFrame.functionName || '(anon)'} ${n.callFrame.url.split('/').pop().split('?')[0]}:${n.callFrame.lineNumber + 1}`; self.set(k, (self.get(k) || 0) + (pr.timeDeltas[i] || 0)); });
      console.log(`-- ${name}`); for (const [k, v] of [...self].sort((a, b) => b[1] - a[1]).slice(0, 22)) console.log(String(Math.round(v / 1000)).padStart(6), k);
    }
    // The page's frames, as the compositor reports them (PipelineReporter: presented, partly presented, dropped).
    const ev = JSON.parse(buf.toString()).traceEvents;
    const main = ev.find((e) => e.name === 'thread_name' && e.args?.name === 'CrRendererMain')?.pid;
    const rep = ev.filter((e) => e.name === 'PipelineReporter' && e.ph === 'b' && e.pid === main && e.args?.frame_reporter);
    const st = (k) => rep.filter((e) => e.args.frame_reporter.state === k).length;
    const shown = rep.filter((e) => e.args.frame_reporter.state !== 'STATE_DROPPED').map((e) => e.ts).sort((a, b) => a - b);
    let gap = 0; for (let i = 1; i < shown.length; i++) gap = Math.max(gap, (shown[i] - shown[i - 1]) / 1000);
    // All the main thread's work in the step (every task, not only the long ones).
    const mt = ev.find((e) => e.name === 'thread_name' && e.args?.name === 'CrRendererMain');
    const busy = ev.filter((e) => e.pid === mt?.pid && e.tid === mt?.tid && e.ph === 'X' && (e.name === 'ThreadControllerImpl::RunTask' || e.name === 'RunTask')).reduce((a, e) => a + (e.dur || 0), 0) / 1000;
    const lt = await page.evaluate(([a, b]) => window.__lt.filter(([x]) => x >= a && x <= b).reduce((x, [, d]) => x + d, 0), [t0, t1]);
    const r = { busy: Math.round(busy), frames: rep.length, dropped: st('STATE_DROPPED'), partial: st('STATE_PRESENTED_PARTIAL'), gap: Math.round(gap), lt: Math.round(lt) };
    if (tapsDone) r.perTap = Math.round(busy / tapsDone);
    r.pct = rep.length ? Math.round((100 * r.dropped) / rep.length) : 0;
    if (!process.env.ONLY || new RegExp(process.env.ONLY).test(name)) (all[name] ??= []).push(r);
  };
  await step('calendar opens', async () => { await page.goto(`${BASE}bench/unlock.html?wg=1${process.env.FIG ? '&fig=' + process.env.FIG : ''}`); await page.waitForSelector('dialog.gw[open]'); }, 2500, true);
  await step('claim → chest drops in', () => page.click('.gw-tile.s-today'), 2500);
  await step('chest taps → burst', async () => {
    for (let i = 0; i < 9 && !(await page.$('.cel.opened')); i++) { tapsDone++; await page.click('.cel-chest-hit', { timeout: 3000 }).catch(() => {}); await page.waitForTimeout(450); }
  }, 2500);
  await step('prizes → calendar + stamp', async () => {
    for (let i = 0; i < 4 && (await page.$('.cel')); i++) { await page.mouse.click(196, 760); await page.waitForTimeout(900); }
    await page.waitForSelector('dialog.gw[open]', { timeout: 8000 });
  }, 2500);
  await step('goal chest (100 Light)', async () => { await page.goto(`${BASE}bench/unlock.html?chest=1&light=100${process.env.FIG ? '&fig=' + process.env.FIG : ''}`); await page.waitForSelector('.cel-chest-hit'); }, 2500, true);
  await step('goal chest taps → burst', async () => {
    for (let i = 0; i < 10 && !(await page.$('.cel.opened')); i++) { tapsDone++; await page.click('.cel-chest-hit', { timeout: 3000 }).catch(() => {}); await page.waitForTimeout(450); }
  }, 3000);
  await ctx.close();
}
await browser.close();
process.env.DIST && setTimeout(() => process.exit(0), 50);
console.log(`CPU ×${CPU}${process.env.LITE ? ' old-phone mode' : ''}${process.env.LIGHT ? ' light moments' : ''}, ${RUNS} runs (median)`);
console.log('step'.padEnd(28), 'main-ms frames dropped  drop%  partial  longest-gap-ms  longtask-ms  per-tap-ms');
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
for (const [k, rs] of Object.entries(all)) {
  const m = (f) => med(rs.map((r) => r[f]));
  console.log(k.padEnd(28), String(m('busy')).padStart(7), String(m('frames')).padStart(6), String(m('dropped')).padStart(7), String(m('pct')).padStart(6), String(m('partial')).padStart(8), String(m('gap')).padStart(15), String(m('lt')).padStart(12), rs[0].perTap != null ? String(m('perTap')).padStart(11) : '');
}
if (process.env.JSON) (await import('node:fs')).writeFileSync(process.env.JSON, JSON.stringify(all));
