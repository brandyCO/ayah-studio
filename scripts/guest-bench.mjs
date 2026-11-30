// Guest + first-open bench (owner 2026-11-30: "the profile before connecting shows a streak card", "the loading
// animation of Ranks lags", "laggy opening animation"). Serves the built app (dist/, or DIST=), phone size, CPU slowed
// (argv[2], default 6), Supabase answered by a fake (DELAY ms for the league / status), and plays:
//   first open    a new install: the first screen (character springs up, name and buttons follow)
//   guest me      a guest (no account) opens Me          → SHOTDIR/guest-me.png
//   guest ranks   a guest opens Ranks                    → SHOTDIR/guest-ranks.png
//   ranks welcome signed in, Ranks never opened: "Welcome to your league" while the league loads, then Continue
//   ranks return  signed in, Ranks opened before (kept answers), opened again
// For each: frames over budget (> 20 ms), dropped (> 34 ms), the slowest frame, main thread blocked.
//   profile open  signed in: the character on the streak card (Goals) tapped → your profile; back → gone
// Usage: npm run build && node scripts/guest-bench.mjs [cpu=6]   (ONLY=regex, SHOTDIR=dir, DELAY=ms, RUNS=n, DIST=dir;
// LT=1 long tasks, ANIMS=1 running animations, PROF=1 [PROFWIN=a-b ms] CPU profile, TRACE=1 style/layout/paint totals)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { tmpdir } from 'node:os';
const TMP = process.env.TMPDIR || tmpdir();
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = process.env.DIST?.startsWith('/') ? `${process.env.DIST}/` : new URL(`../${process.env.DIST || 'dist'}/`, import.meta.url).pathname;
const CPU = Number(process.argv[2]) || 6;
const RUNS = Number(process.env.RUNS) || 3;
const DELAY = Number(process.env.DELAY ?? 2500);
const SHOT = process.env.SHOTDIR;
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  try {
    const file = path.endsWith('/') ? `${path}index.html` : path;
    const body = await readFile(join(root, file));
    res.writeHead(200, { 'content-type': T[extname(file)] ?? 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
}).listen(0);
const base = `http://localhost:${server.address().port}/`;

const SB = 'https://jposubjybzstfmnngews.supabase.co';
const uid = '11111111-1111-4111-8111-111111111111';
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const jwt = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: uid, role: 'authenticated', exp: 4102444800, aud: 'authenticated' })}.x`;
const user = { id: uid, aud: 'authenticated', role: 'authenticated', email: 't@example.com', app_metadata: { provider: 'google' }, user_metadata: { full_name: 'Test' }, created_at: '2026-11-01T00:00:00Z' };
const session = { access_token: jwt, refresh_token: 'r', expires_at: 4102444800, expires_in: 99999999, token_type: 'bearer', user };
const FIG = '02010110000100';
const me = { name: 'Test', score: 120, me: true, pid: 'p1', xp: 900, tier: 0, avatar: 1, frame: 0, figure: FIG };
const rows = [me, ...Array.from({ length: 14 }, (_, i) => ({ name: `Player ${i + 1}`, score: 300 - i * 15, me: false, pid: `p${i + 2}`, xp: 2000 - i * 90, tier: 0, avatar: (i % 20) + 1 }))]
  .sort((a, b) => b.score - a.score);
const status = { name: 'Test', tier: 0, avatar: 1, frame: 0, figure: FIG, bestTier: 0, bestPlace: null, wins: 0, prizes: 0, private: false, total: 900, week: 120, weekPlace: 9, weekPlayers: 15, allPlace: 50, allPlayers: 100, quest: { kind: 'pages', target: 50, done: 5, bonus: 50, complete: null }, rival: null, last: null, weekStart: '2026-11-28' };

const PROBE = ([signed, sess, fig, fresh]) => {
  try { Object.defineProperty(navigator.serviceWorker, 'controller', { get: () => ({}) }); } catch { /* */ }
  window.__lt = []; window.__fr = [];
  const tick = (t) => { window.__fr.push(t); if (window.__fr.length > 6000) window.__fr.splice(0, 3000); requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
  new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push([e.startTime, e.duration]); }).observe({ type: 'longtask', buffered: true });
  try {
    if (sessionStorage.getItem('__b')) return;
    sessionStorage.setItem('__b', '1');
    if (fresh) return; // a new install: nothing kept
    for (const k of ['tourSeen', 'mushafHint', 'mushafAsked', 'mushafKept', 'onboarded', 'welcomeSeen', 'obDone', 'seasonTeaser', 'reciterAsked']) localStorage.setItem(k, '1');
    localStorage.setItem('liteMode', 'off');
    localStorage.setItem('rankFigure', fig);
    localStorage.setItem('revealSeen', JSON.stringify(['shop', 'room', 'wardrobe']));
    if (signed) localStorage.setItem('sb-jposubjybzstfmnngews-auth-token', sess);
  } catch { /* */ }
};

const browser = await chromium.launch();
async function scenario(name, { signed = false, fresh = false, prep, act, settle = 3000, fromMark }) {
  if (process.env.ONLY && !new RegExp(process.env.ONLY).test(name)) return;
  const all = [];
  for (let run = 0; run < RUNS; run++) {
    const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2.6, serviceWorkers: 'block', isMobile: true, hasTouch: true, locale: 'en-US' });
    await ctx.route((u) => !u.href.startsWith(base) && !u.href.startsWith(SB), async (r) => { await new Promise((ok) => setTimeout(ok, 600)); await r.abort().catch(() => {}); });
    await ctx.route(SB + '/**', async (route) => {
      const p = new URL(route.request().url()).pathname;
      const j = (o, d = 0) => new Promise((r) => setTimeout(r, d)).then(() => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(o) })).catch(() => {});
      if (p.endsWith('/auth/v1/user')) return j(user);
      if (p.includes('/rpc/rank_league')) return j({ tier: 0, players: rows }, DELAY);
      if (p.includes('/rpc/rank_status')) return j(status, DELAY);
      if (p.includes('/rpc/rank_profile')) return j({ ...me, relation: 'me', show: 39, bestTier: 0, follow: { on: false, back: false, followers: 3, following: 5 } });
      if (p.includes('/rpc/')) return j(null);
      return j([]);
    });
    await ctx.addInitScript(PROBE, [signed, JSON.stringify(session), FIG, fresh]);
    const page = await ctx.newPage();
    page.on('pageerror', (e) => console.log('  page error:', e.message));
    const cdp = await ctx.newCDPSession(page);
    if (prep) await prep(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
    let t0 = await page.evaluate(() => performance.now()).catch(() => 0);
    const prof = process.env.PROF && run === 0;
    const tr = process.env.TRACE && run === 0;
    if (tr) await browser.startTracing(page, { path: `${TMP}/guest-trace.json`, categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'blink', 'cc'] });
    if (prof) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start'); }
    await act(page);
    await page.waitForTimeout(settle);
    // Counted from a moment the scenario marks (e.g. the first screen showing), not from the start.
    const tAll = t0;
    if (fromMark) t0 = await page.evaluate((m) => (window.__marks || []).find(([n]) => n === m)?.[1] ?? 0, fromMark);
    if (tr) {
      await browser.stopTracing();
      const ev = JSON.parse(await readFile(`${TMP}/guest-trace.json`, 'utf8')).traceEvents;
      const main = ev.find((e) => e.name === 'thread_name' && e.args?.name === 'CrRendererMain' && ev.some((x) => x.pid === e.pid && x.name === 'RunTask'));
      const tot = new Map();
      for (const e of ev) if (e.ph === 'X' && main && e.pid === main.pid && e.tid === main.tid && ['UpdateLayoutTree', 'Layout', 'Paint', 'PrePaint', 'Layerize', 'Commit', 'FunctionCall', 'EvaluateScript', 'v8.compile', 'ParseHTML', 'HitTest', 'UpdateLayer', 'RecalculateStyles', 'ScheduleStyleRecalculation', 'TimerFire', 'FireAnimationFrame', 'v8.parseOnBackground', 'CompositeLayers', 'IntersectionObserverController::computeIntersections', 'PaintImage', 'Decode Image', 'ImageDecodeTask'].includes(e.name)) tot.set(e.name, (tot.get(e.name) || 0) + e.dur / 1000);
      console.log('  trace:', [...tot].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${Math.round(v)}`).join(' · '));
      const big = ev.filter((e) => e.ph === 'X' && main && e.pid === main.pid && e.tid === main.tid && ['UpdateLayoutTree', 'Layout', 'Paint', 'PrePaint'].includes(e.name) && e.dur > 40000).map((e) => `${e.name} ${Math.round(e.dur / 1000)}${e.args?.elementCount ? ' els=' + e.args.elementCount : ''}${e.args?.beginData?.dirtyObjects ? ' dirty=' + e.args.beginData.dirtyObjects + '/' + e.args.beginData.totalObjects : ''}`);
      console.log('  big:', big.slice(0, 30).join(' | '));
    }
    if (prof) {
      const pr = (await cdp.send('Profiler.stop')).profile;
      const byId = new Map(pr.nodes.map((n) => [n.id, n])); const self = new Map();
      const parent = new Map(); for (const n of pr.nodes) for (const c of n.children ?? []) parent.set(c, n.id);
      const [w0, w1] = (process.env.PROFWIN || '0-1e9').split('-').map(Number); let at = 0;
      const stack = (id) => { const out = []; for (let x = id; x != null && out.length < 6; x = parent.get(x)) { const f = byId.get(x).callFrame; if (f.url) out.push(`${f.functionName || '?'}:${f.url.split('/').pop().replace(/-[\w]{8}\.js/, '')}:${f.lineNumber + 1}`); } return out.join(' < '); };
      const stacks = new Map();
      pr.samples.forEach((id, i) => { at += pr.timeDeltas[i] || 0; if (process.env.PROFWIN && (at / 1000 < w0 || at / 1000 > w1)) return; const st = stack(id); if (st) stacks.set(st, (stacks.get(st) || 0) + (pr.timeDeltas[i] || 0)); });
      if (process.env.PROFWIN) for (const [k, v] of [...stacks].sort((a, b) => b[1] - a[1]).slice(0, 25)) console.log(`   ${String(Math.round(v / 1000)).padStart(5)} ms  ${k}`);
      pr.samples.forEach((id, i) => { const n = byId.get(id); const k = `${n.callFrame.functionName || '(anon)'} ${n.callFrame.url.split('/').pop()}:${n.callFrame.lineNumber + 1}`; self.set(k, (self.get(k) || 0) + (pr.timeDeltas[i] || 0)); });
      for (const [k, v] of [...self].sort((a, b) => b[1] - a[1]).slice(0, Number(process.env.TOP) || 30)) console.log(`   ${String(Math.round(v / 1000)).padStart(5)} ms  ${k}`);
    }
    const r = await page.evaluate((a) => {
      const fr = window.__fr.filter((x) => x >= a);
      const g = fr.slice(1).map((x, i) => x - fr[i]);
      return { over: g.filter((x) => x > 20).length, dropped: g.filter((x) => x > 34).length, worst: Math.round(Math.max(0, ...g)), frames: g.length,
        blocked: Math.round(window.__lt.filter(([s]) => s >= a).reduce((x, [, d]) => x + Math.max(0, d - 50), 0)) };
    }, t0);
    all.push(r);
    if (process.env.LT && run === 0) console.log('  long tasks:', await page.evaluate((a) => window.__lt.filter(([s]) => s >= a).map(([s, d]) => `@${Math.round(s - a)}+${Math.round(d)}`).join(' '), t0),
      '| marks:', await page.evaluate((a) => (window.__marks || []).map(([n, s]) => `${n}@${Math.round(s - a)}`).join(' '), tAll));
    if (process.env.ANIMS && run === 0) console.log('  animations:', await page.evaluate(() => {
      const c = {};
      for (const an of document.getAnimations()) {
        if (an.playState !== 'running') continue;
        const t = an.effect?.target; const kf = an.effect?.getKeyframes?.() ?? [];
        const props = [...new Set(kf.flatMap((k) => Object.keys(k).filter((x) => !['offset', 'easing', 'composite', 'computedOffset'].includes(x))))].join(',');
        const k = `${an.animationName || an.transitionProperty || 'waapi'}[${props}] ${(t?.getAttribute?.('class') || t?.tagName || '').split(' ')[0]}`;
        c[k] = (c[k] || 0) + 1;
      }
      return Object.entries(c).map(([k, v]) => `${v}× ${k}`).join(' | ');
    }));
    if (SHOT && run === 0) { await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 }); await page.screenshot({ path: `${SHOT}/${name.replace(/\W+/g, '-')}.png` }); }
    await ctx.close();
  }
  const med = (k) => all.map((x) => x[k]).sort((a, b) => a - b)[Math.floor(all.length / 2)];
  console.log(`${name.padEnd(16)} ${CPU}x  worst ${String(med('worst')).padStart(4)} ms · dropped ${String(med('dropped')).padStart(3)} · over budget ${String(med('over')).padStart(3)}/${med('frames')} · blocked ${String(med('blocked')).padStart(4)} ms   (median of ${all.length}; runs: ${all.map((x) => x.dropped).join(', ')} dropped)`);
}

const reader = (page) => page.waitForSelector('.mushaf-page:not(.loading), #prepaint', { timeout: 60000 });
const tab = (hash) => async (page) => {
  await page.goto(base + '#/s/1');
  await reader(page);
  await page.waitForTimeout(2500);
  await page.evaluate((h) => { location.hash = h; }, hash);
};

await scenario('first open', { fresh: true, act: async (page) => { await page.goto(base); await page.waitForSelector('dialog.fs1', { timeout: 60000 }).then(() => page.evaluate(() => { (window.__marks ||= []).push(['fs1', performance.now()]); })).catch(async (e) => { console.log(await page.evaluate(() => [location.hash, document.body.className, [...document.querySelectorAll('dialog')].map((d) => d.className + d.open)])); await page.screenshot({ path: `${TMP}/guest-fail.png` }); throw e; }); }, settle: 3000, fromMark: 'fs1' });
await scenario('guest me', { prep: (p) => p.goto(base + '#/s/1').then(() => reader(p)).then(() => p.waitForTimeout(2500)), act: (p) => p.evaluate(() => { location.hash = '#/me'; }) });
await scenario('guest ranks', { prep: (p) => p.goto(base + '#/s/1').then(() => reader(p)).then(() => p.waitForTimeout(2500)), act: (p) => p.evaluate(() => { location.hash = '#/ranks'; }) });
await scenario('ranks welcome', { signed: true, prep: (p) => p.goto(base + '#/s/1').then(() => reader(p)).then(() => p.waitForTimeout(3000)), act: async (p) => {
  await p.evaluate(() => { location.hash = '#/ranks'; });
  await p.waitForSelector('.rw', { timeout: 30000 }).catch(() => {});
  await p.evaluate(() => { (window.__marks ||= []).push(['welcome', performance.now()]); });
  await p.waitForSelector('.rw.ready .rw-btn', { timeout: 30000 }).catch(() => {});
  await p.evaluate(() => { (window.__marks ||= []).push(['ready', performance.now()]); });
  await p.waitForTimeout(300);
  await p.evaluate(() => { (window.__marks ||= []).push(['tap', performance.now()]); });
  await p.evaluate(() => document.querySelector('.rw-btn')?.click());
}, settle: 1500, fromMark: 'welcome' });
await scenario('ranks return', { signed: true, prep: async (p) => {
  await p.goto(base + '#/ranks'); await p.waitForSelector('.rw.ready .rw-btn', { timeout: 30000 }).catch(() => {}); await p.evaluate(() => document.querySelector('.rw-btn')?.click());
  await p.waitForTimeout(1500); await p.evaluate(() => { location.hash = '#/s/1'; }); await reader(p); await p.waitForTimeout(2000);
  await p.reload(); await reader(p); await p.waitForTimeout(3000);
}, act: (p) => p.evaluate(() => { location.hash = '#/ranks'; }) });
// The profile from the streak card's character (Goals tab): tap → the page has slid in; back → it is gone.
await scenario('profile open', { signed: true, prep: async (p) => {
  await p.goto(base + '#/ranks'); await p.waitForSelector('.rw.ready .rw-btn', { timeout: 30000 }).catch(() => {}); await p.evaluate(() => document.querySelector('.rw-btn')?.click());
  await p.waitForTimeout(1500); await p.evaluate(() => { location.hash = '#/goals'; });
  await p.waitForSelector('.me-hero .me-actor', { timeout: 30000 }); await p.waitForTimeout(2500); await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close())); await p.waitForTimeout(7000);
}, act: async (p) => {
  const t = await p.evaluate(() => new Promise((ok) => {
    window.__pre = !!document.querySelector('dialog.fr-page:not([open])') + ' open:' + [...document.querySelectorAll('dialog[open], .cel, .ul, .rw')].map((x) => x.className).join('/');
    const t0 = performance.now(); window.__t0 = t0;
    document.querySelector('.me-hero .me-actor').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    let shown = 0;
    const look = () => { const d = document.querySelector('dialog.fr-page[open]'); if (d && !shown) shown = Math.round(performance.now() - t0); if (d && !d.getAnimations().some((a) => a.playState === 'running' && a.animationName === 'fr-push')) ok(`${shown} ms to show, ${Math.round(performance.now() - t0)}`); else requestAnimationFrame(look); };
    requestAnimationFrame(look);
  }));
  await p.waitForTimeout(1200);
  if (SHOT && process.env.SWITCHES) {
    // Your own "What others see" switches, one turned off (the page shows it dimmed).
    await p.evaluate(() => { const b = document.querySelector('dialog.fr-page[open] .fr-mine .fr-show.on:nth-of-type(2)') ?? document.querySelector('dialog.fr-page[open] .fr-mine .chips:last-child .chip:nth-of-type(2)'); b?.click(); b?.scrollIntoView({ block: 'center' }); });
    await p.waitForTimeout(500);
    await p.screenshot({ path: `${SHOT}/profile-switches.png` });
  }
  const c = await p.evaluate(() => new Promise((ok) => {
    const t0 = performance.now();
    history.back();
    const look = () => { if (!document.querySelector('dialog.fr-page[open]')) ok(Math.round(performance.now() - t0)); else requestAnimationFrame(look); };
    requestAnimationFrame(look);
  }));
  console.log(`  profile: tap → in place ${t} ms · back → gone ${c} ms`);
  console.log('  built ahead:', await p.evaluate(() => window.__pre));
  if (process.env.LT) console.log('  long tasks from tap:', await p.evaluate(() => window.__lt.filter(([s]) => s >= window.__t0).map(([s, d]) => `@${Math.round(s - window.__t0)}+${Math.round(d)}`).join(' ')));
}, settle: 800 });
await browser.close();
server.close();
