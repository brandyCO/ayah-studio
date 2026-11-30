import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
const SB = 'https://jposubjybzstfmnngews.supabase.co';
const uid = '11111111-1111-4111-8111-111111111111';
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const jwt = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: uid, role: 'authenticated', exp: 4102444800, aud: 'authenticated' })}.x`;
const user = { id: uid, aud: 'authenticated', role: 'authenticated', email: 't@example.com', app_metadata: { provider: 'google' }, user_metadata: { full_name: 'Test' }, created_at: '2026-11-01T00:00:00Z' };
const session = { access_token: jwt, refresh_token: 'r', expires_at: 4102444800, expires_in: 99999999, token_type: 'bearer', user };
const me = { name: 'Test', score: 120, me: true, pid: 'p1', xp: 900, tier: 0, avatar: 1, frame: 0 };
const rows = [{ name: 'A', score: 300, me: false, pid: 'p2', xp: 2000, tier: 0, avatar: 3 }, { name: 'B', score: 200, me: false, pid: 'p3', xp: 1500, tier: 0, avatar: 4 }, me];
const status = { name: 'Test', tier: 0, avatar: 1, frame: 0, figure: null, bestTier: 0, bestPlace: null, wins: 0, prizes: 0, private: false, total: 900, week: 120, weekPlace: 3, weekPlayers: 3, allPlace: 50, allPlayers: 100, quest: { kind: 'pages', target: 50, done: 5, bonus: 50, complete: null }, rival: null, last: null, weekStart: '2026-11-28' };
const DELAY = Number(process.env.DELAY || 2500);
const log = [];
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.addInitScript(([k, v]) => { if (!localStorage.getItem('fakeInit')) { localStorage.setItem(k, v); localStorage.setItem('fakeInit', '1'); localStorage.setItem('liteMode', 'off'); localStorage.setItem('tourSeen', '1'); localStorage.setItem('welcomeSeen', '1'); localStorage.setItem('obDone', '1'); localStorage.setItem('seasonTeaser', '1'); } }, ['sb-jposubjybzstfmnngews-auth-token', JSON.stringify(session)]);
await ctx.route(SB + '/**', async (route) => {
  const u = new URL(route.request().url()); const p = u.pathname; log.push(p);
  const j = (o, d = 0) => new Promise((r) => setTimeout(r, d)).then(() => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(o) }));
  if (p.endsWith('/auth/v1/user')) return j(user);
  if (p.includes('/rpc/rank_league')) return j({ tier: 0, players: rows }, DELAY);
  if (p.includes('/rpc/rank_status')) return j(status, DELAY);
  if (p.includes('/rpc/rank_profile')) return j({ ...me, followers: 0, following: 0, show: 255 });
  if (p.includes('/rpc/')) return j(null);
  return j([]);
});
const page = await ctx.newPage();
page.on('pageerror', (e) => console.log('ERR', e.message));
await page.goto('http://localhost:5199/#/me');
const snap = async (t) => console.log(t, await page.evaluate(() => {
  const s = [...document.querySelectorAll('#app > .screen')].find((e) => !e.classList.contains('screen-kept') && !e.classList.contains('screen-warm'));
  return JSON.stringify({ hero: !!s?.querySelector('.me-prof .me-hero'), wait: !!s?.querySelector('.me-prof-wait'), prof: !!s?.querySelector('.fr-inline'), welcome: !!document.querySelector('.rw-em'), cls: s?.className });
}));
for (const t of [300, 800, 1500, 2500, 4000]) { await page.waitForTimeout(t === 300 ? 300 : 500 + (t > 1500 ? 700 : 0)); await snap('me@' + t); }
await page.screenshot({ path: process.env.SHOT_ME || '/tmp/me.png' });
const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: Number(process.env.CPU || 1) });
await page.evaluate(() => { window.__f = []; const f = (t) => { window.__f.push(t); requestAnimationFrame(f); }; requestAnimationFrame(f); location.hash = '#/ranks'; });
await page.waitForTimeout(3000);
console.log('frames', await page.evaluate(() => { const f = window.__f; const g = f.slice(1).map((x, i) => x - f[i]); g.sort((a, b) => a - b); return JSON.stringify({ n: f.length, fps: Math.round(1000 * (f.length - 1) / (f[f.length - 1] - f[0])), p95: Math.round(g[Math.floor(g.length * .95)]), max: Math.round(g[g.length - 1]), over34: g.filter((x) => x > 34).length }); }));
for (const t of [200, 600, 1500]) { await page.waitForTimeout(t); await snap('ranks+' + t); }
await page.screenshot({ path: process.env.SHOT_RK || '/tmp/rk.png' });
await b.close();
