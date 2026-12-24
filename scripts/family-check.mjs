// Family (13 and up) on the phone's stand-in (bench/nfull.html), signed in, against a small family server kept here:
// every page opened by its own taps, screenshots, and what the app asked the server for.
//   npx vite --port 5199 &   node scripts/family-check.mjs OUT [lang=en] [dark=1] [w=390] [only=board,member,…] [ts=1.3: the phone's largest text]
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out = '/tmp/fam', ...rest] = process.argv.slice(2);
const opt = Object.fromEntries(rest.map((a) => a.split('=')));
const lang = opt.lang ?? 'en', dark = opt.dark !== '0', W = +(opt.w ?? 390), H = +(opt.h ?? 844), only = opt.only ? new Set(opt.only.split(',')) : null;
const base = opt.base ?? 'http://localhost:5199';
mkdirSync(out, { recursive: true });
const day = 864e5, iso = (d) => new Date(Date.now() + d * day).toISOString(), date = (d) => iso(d).slice(0, 10);
const NAMES = lang === 'ar' ? { fam: 'عائلة الحسن', me: 'بلال', a: 'مريم', b: 'يوسف', c: 'عمر', d: 'هدى' } : { fam: 'The Hassan family', me: 'Bilal', a: 'Maryam', b: 'Yusuf', c: 'Omar', d: 'Huda' };
export function server(fig, o = {}) {
  const S = {
    calls: [], files: new Set(), lose: '', refuse: false, in: o.in ?? true, share: o.share ?? true, org: o.org ?? true, alone: !!o.alone, push: 1, may: o.may ?? true, age: o.age ?? '18+',
    goals: o.goals ?? [{ id: 1, member: 'm1', set_by: 'm2', kind: 'surah', target: 67, ref: null, promise: lang === 'ar' ? 'نزهة في الحديقة' : 'Ice cream by the sea', due: date(5), state: 'offered', done_at: null },
      { id: 2, member: 'm3', set_by: 'm1', kind: 'days', target: 5, ref: null, promise: null, due: date(1), state: 'accepted', done_at: null }],
    cheers: o.cheers ?? [], sent: [], recs: o.recs ?? [
      { id: 11, mid: 'm3', surah: 93, from: 1, to: 11, path: 'x/1.webm', secs: 48, first: true, expires_at: null, at: iso(-0.4), fav: true, favs: 2 },
      { id: 10, mid: 'm2', surah: 1, from: 1, to: 7, path: 'x/2.webm', secs: 41, first: false, expires_at: iso(9), at: iso(-3), fav: false, favs: 0 },
      { id: 9, mid: 'm1', surah: 2, from: 255, to: 257, path: 'x/3.webm', secs: 131, first: true, expires_at: null, at: iso(-6), fav: false, favs: 1 },
      { id: 8, mid: 'm3', surah: 112, from: 1, to: 4, path: 'x/4.webm', secs: 16, first: true, expires_at: null, at: iso(-12), fav: false, favs: 0 }],
    name: NAMES.fam,
  };
  const members = () => [
    { mid: 'm1', role: S.org ? 'organiser' : 'member', share: S.share, joined_at: iso(-20), name: NAMES.me, figure: fig.me, streak: S.share ? 24 : null, me: true, days: S.share ? 0b110111 : null, today: S.share ? true : null },
    ...(S.alone ? [] : [
      { mid: 'm2', role: S.org ? 'member' : 'organiser', share: true, joined_at: iso(-19), name: NAMES.a, figure: fig.a, streak: 41, me: false, days: 0b011111, today: false },
      { mid: 'm3', role: 'member', share: true, joined_at: iso(-18), name: NAMES.b, figure: fig.b, streak: 6, me: false, days: 0b111000, today: true },
      { mid: 'm4', role: 'member', share: false, joined_at: iso(-2), name: NAMES.c, figure: o.shape ? null : fig.c, streak: null, me: false, days: null, today: null }]),
  ];
  const state = () => (!S.in ? null : { family: { id: 'fam1', name: S.name, created_at: iso(-20), code: S.org ? '482615' : null, code_until: S.org ? iso(1.4) : null, token: S.org ? 'AbCdEfGh12345678' : null, token_until: S.org ? iso(12) : null },
    me: { mid: 'm1', role: S.org ? 'organiser' : 'member', share: S.share, report_push: S.push, may_record: S.may && S.share, age_band: S.age }, members: members(), goals: S.goals, cheers: S.cheers, sent: S.sent });
  const rep = (w, days) => ({ week: date(w), at: iso(w + 7), read: w !== -12, body: { week: date(w), last: date(w + 6), hidden: 1, members: [
    { mid: 'm1', name: NAMES.me, figure: fig.me, streak: 24, days, lessons: 9, pages: 14, minutes: 52, surahs_read: 1, note: { kept: 12, new: [], juzAmma: 11 }, recording: null, goal: null, state: 'good' },
    { mid: 'm2', name: NAMES.a, figure: fig.a, streak: 41, days: 127, lessons: 6, pages: 21, minutes: 0, surahs_read: 0, note: { new: [94] }, recording: null, goal: { kind: 'pages', target: 20, state: 'done', due: date(w + 6) }, state: 'good' },
    { mid: 'm3', name: NAMES.b, figure: fig.b, streak: 6, days: 0b0101100, lessons: 3, pages: 0, minutes: 18, surahs_read: 0, note: { new: [93, 94] }, recording: { id: 11, surah: 93, from: 1, to: 11, at: iso(-1), new: true }, goal: null, state: 'good' },
    { mid: 'm5', name: NAMES.d, figure: fig.d, streak: 0, days: 0, lessons: 0, pages: 0, minutes: 0, surahs_read: 0, note: null, recording: null, goal: null, state: 'quiet' }] } });
  S.reply = (fn, a) => {
    S.calls.push([fn, a]);
    switch (fn) {
      case 'fam_state': return state();
      case 'fam_create': S.in = true; S.alone = true; S.share = false; S.org = true; S.name = a.p_name; S.goals = []; S.recs = []; return state();
      case 'fam_preview': return a.p === '000000' ? null : { name: NAMES.fam, organiser: NAMES.a, members: 3, full: a.p === '111111' };
      case 'fam_join': if (a.p === '222222') return { error: 'code' }; S.in = true; S.org = false; S.share = false; S.alone = false; return state();
      case 'fam_set_share': S.share = a.p_on; return state();
      case 'fam_set_push': S.push = a.p; return null;
      case 'fam_renew_invite': return state();
      case 'fam_rename': S.name = a.p_name; return state();
      case 'fam_remove': return state();
      case 'fam_leave': case 'fam_close': S.in = false; return null;
      case 'fam_cheer': S.sent.unshift({ id: 90 + S.sent.length, kind: a.p_kind, line: a.p_line, at: iso(0), to: a.p_to, back: false }); return 90;
      case 'fam_goal_offer': S.goals.push({ id: 50, member: a.p_to, set_by: 'm1', kind: a.p_kind, target: a.p_target, ref: null, promise: a.p_promise, due: a.p_due, state: 'offered', done_at: null }); return 50;
      case 'fam_goal_set': S.goals = S.goals.filter((g) => g.id !== a.p_id || a.p_state !== 'declined').map((g) => (g.id === a.p_id ? { ...g, state: a.p_state } : g)); return true;
      case 'fam_recordings': return S.recs;
      case 'fam_recording_add': S.recs.unshift({ id: 60, mid: 'm1', surah: a.p_surah, from: a.p_from, to: a.p_to, path: a.p_path, secs: a.p_secs, first: true, expires_at: null, at: iso(0), fav: false, favs: 0 }); return { id: 60, first: true };
      case 'fam_recordings_gone': return [];
      case 'fam_reports': return o.reports === 0 ? [] : [rep(-12, 0b1110111), rep(-19, 0b0010111)];
      default: return null;
    }
  };
  return S;
}
export async function open(b, S, { signedOut = false, hash = '#/me/family', ls = {}, slow = 0 } = {}) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, colorScheme: dark ? 'dark' : 'light', timezoneId: 'Asia/Beirut', locale: lang === 'ar' ? 'ar-LB' : 'en-GB', hasTouch: true, permissions: ['microphone'] });
  const p = await ctx.newPage();
  if (slow) await p.addInitScript((ms) => { globalThis.__nuiSlowArt = ms; }, slow);
  p.on('pageerror', (e) => console.log('  page error:', e.message, (e.stack ?? '').split('\n').slice(1, 5).map((l) => l.trim().replace(base, '')).join(' < ')));
  p.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load|ERR_/.test(m.text())) console.log('  console:', m.text().slice(0, 200)); });
  await p.route(/supabase\.co\//, async (r) => {
    const u = new URL(r.request().url()), cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
    if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 200, headers: cors });
    const fn = /\/rpc\/(\w+)/.exec(u.pathname)?.[1];
    if (S.offline) return r.abort('internetdisconnected');
    if (fn === 'fam_recording_add') { // the server's own refusals, and an answer that is lost on the way
      const a = JSON.parse(r.request().postData() || '{}'), no = (message) => r.fulfill({ status: 400, headers: cors, contentType: 'application/json', body: JSON.stringify({ code: '22023', message, details: null, hint: null }) });
      const lost = S.lose; S.lose = ''; if (lost) S.calls.push(['fam_recording_add lost', a]);
      if (lost === 'before') return r.abort('connectionreset');
      if (!S.files.has(a.p_path)) return no('no such file');
      if (S.recs.some((x) => x.path === a.p_path)) return no('duplicate key value violates unique constraint "fam_recordings_path_key"');
      if (lost === 'after') { S.reply(fn, a); return r.abort('connectionreset'); }
    }
    if (fn?.startsWith('fam_')) return r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify(S.reply(fn, JSON.parse(r.request().postData() || '{}'))) });
    if (/\/storage\//.test(u.pathname)) { S.calls.push(['storage', r.request().method() + ' ' + u.pathname]); 
      const up = /\/object\/family-recordings\/(.+)$/.exec(u.pathname)?.[1], no = (status, message) => r.fulfill({ status, headers: cors, contentType: 'application/json', body: JSON.stringify({ statusCode: String(status), error: message, message }) });
      if (up && r.request().method() === 'POST') { if (S.refuse) return no(400, 'new row violates row-level security policy'); if (S.files.has(up)) return no(400, r.request().headers()['x-upsert'] === 'true' ? 'new row violates row-level security policy (USING expression)' : 'The resource already exists'); S.files.add(up); }
      return r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({ Key: 'x', path: 'x', signedURL: '/object/sign/x' }) }); }
    if (fn) return r.abort('failed'); // the rest of the server: not this check's
    return r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: '[]' });
  });
  await p.addInitScript(([lang, signedOut, dark, ls, name]) => {
    const set = (k, v) => localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
    if (localStorage.getItem('famChk')) return;
    set('famChk', '1'); set('seasonTeaserYear', '9999'); set('flag:family', 'on'); set('uiLang', lang); set('lang', lang); set('onboarded', '1'); set('tourSeen', '1'); set('guideSeen', '1'); set('mushafHint', '1'); set('appearance', dark ? 'dark' : 'light');
    for (const [k, v] of Object.entries(ls)) set(k, v);
    if (!signedOut) set('sb-jposubjybzstfmnngews-auth-token', { access_token: 'a.b.c', token_type: 'bearer', expires_in: 360000, expires_at: Math.floor(Date.now() / 1000) + 360000, refresh_token: 'r', user: { id: 'u-1', aud: 'authenticated', email: 'reader@example.com', created_at: '2026-10-01T00:00:00Z', user_metadata: { full_name: `${name}` }, app_metadata: {} } });
  }, [lang, signedOut, dark, ls, NAMES.me]);
  await p.goto(`${base}/bench/nfull.html?to=${encodeURIComponent(hash)}`);
  return { ctx, p };
}
export const tap = (p, label) => p.evaluate((l) => globalThis.__nuiTap(l), label);

// ---------- the scenes ----------
const run = async () => {
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  const ctx0 = await b.newContext(), p0 = await ctx0.newPage();
  await p0.goto(`${base}/bench/actor.html`, { waitUntil: 'load' }).catch(() => {});
  await p0.waitForTimeout(1200); // the dev server may reload the page once
  const fig = await p0.evaluate(async () => {
    const { FOLK } = await import('/src/ui/pathFolk.ts'), { DEFAULT, encode } = await import('/src/ui/figure.ts');
    return { me: encode({ ...DEFAULT, ...{ hold: 0 } }), a: FOLK[1][0], b: FOLK[6][0], c: encode({ ...DEFAULT, skin: 4, beard: 2, headC: 3, outC: 3, hold: 0 }), d: FOLK[5][0] };
  });
  if (opt.me) fig.me = opt.me;
  await ctx0.close();
  const shot = async (p, name, full = false) => {
    await p.waitForTimeout(500);
    const miss = await p.waitForFunction(() => !globalThis.__nuiMissing().length, null, { timeout: 4000 }).then(() => []).catch(() => p.evaluate(() => globalThis.__nuiMissing()));
    if (miss.length) console.log(`  ${name}: pictures missing`, miss.slice(0, 6).join(', '));
    await p.waitForTimeout(200);
    const stand = () => p.evaluate(async () => { const { figureSvg, parse } = await import('/src/ui/figure.ts'); const n = globalThis.__nuiFigures((c) => figureSvg(parse(c), { still: true, size: 400 })); await Promise.all([...document.querySelectorAll('[data-fig]')].map((i) => i.decode().catch(() => {}))); return n; });
    // a repaint takes the stills away: again until they are still there once the picture is taken
    const figs = () => p.evaluate(() => document.querySelectorAll('[data-fig]').length);
    for (let n = 0; n < 10; n++) { const had = await stand(); await p.screenshot({ path: `${out}/${name}.png` }); if (await figs() === had && (had || n > 1)) break; await p.waitForTimeout(400); }
    if (full) { await p.evaluate(() => { const w = [...document.querySelectorAll('[data-nui]')].filter((x) => x.scrollHeight > x.clientHeight + 4).pop(); if (w) w.scrollTop = 1e5; }); await p.waitForTimeout(500); await p.screenshot({ path: `${out}/${name}-2.png` }); }
    const un = await p.evaluate(() => globalThis.__nuiUnnamed().filter((x) => /fam/.test(x)));
    if (un.length) console.log(`  ${name}: no name for`, un.join(' | '));
    console.log(name, (await p.evaluate(() => globalThis.__nuiLive())).join(' '));
  };
  const jobs = [];
  const scene = (name, S, o, f) => { if (!only || only.has(name)) jobs.push(() => play(name, S, o, f)); };
  const play = async (name, S, o, f) => {
    const { ctx, p } = await open(b, S, { ...o, ls: { rankFigure: fig.me, ...(opt.ts ? { phoneTextScale: opt.ts } : {}), ...o.ls } });
    await p.waitForTimeout(3200);
    try { await f(p, S); } catch (e) { console.log(name, 'FAILED', e.message); }
    await ctx.close();
  };
  const L = lang === 'ar' ? { cheer: 'تشجيع', dua: 'دعاء', goal: 'هدف' } : { cheer: 'Cheer', dua: "Du'a", goal: 'Goal' };
  // Opens a page by its own function (the taps are checked apart, `taps`), or presses its main button.
  const go = (p, what) => p.evaluate(async (what) => {
    const F = await import('/src/native/screens/familyFlows.ts'), R = await import('/src/native/screens/familyRecite.ts'), W = await import('/src/native/screens/familyReport.ts'), C = await import('/src/native/screens/familyCheer.ts');
    const { fyt } = await import('/src/i18n/family.ts');
    const tap = (k) => globalThis.__nuiTap(fyt(k));
    return ({ album: () => R.openAlbum(), recite: () => R.openRecite(112), report: () => W.openReport(), cheer: () => C.openCheer('m2'), dua: () => C.openCheer('m2', 'dua'), offer: () => C.openOffer(1), yes: () => tap('fy.accept'), goal: () => C.openGoal('m3'), goalsend: () => tap('fy.sendGoal'), say: () => tap('fy.send'), heart: () => tap('fy.heart'), settings: () => F.settings(), invite: () => F.invite(), create: () => F.create(), join: () => F.join(), share: () => F.shareChoice(),
      rec: () => tap('fy.recStart'), stop: () => tap('fy.recStop'), send: () => tap('fy.recSend') })[what]();
  }, what);
  scene('board', server(fig), {}, async (p) => { await shot(p, 'board', true); });
  // A slow phone, two seconds a picture: the people step in as they are drawn (never a bare shadow), and are all there once drawn.
  scene('slow', server(fig), { slow: 2000 }, async (p) => { for (const n of [1, 2, 3]) { await shot(p, `slow-${n}`); await p.waitForTimeout(1200); } await go(p, 'recite'); await p.waitForTimeout(900); await go(p, 'rec'); await p.waitForTimeout(2500); await go(p, 'stop'); await p.waitForTimeout(900); await go(p, 'send'); await p.waitForTimeout(700); await shot(p, 'slow-sent-1'); await p.waitForTimeout(3000); await shot(p, 'slow-sent-2'); });
  scene('intro', server(fig, { in: false }), {}, async (p) => { await shot(p, 'intro', true); });
  scene('alone', server(fig, { alone: true, share: false, recs: [], goals: [], reports: 0 }), {}, async (p) => { await shot(p, 'alone', true); });
  scene('member', server(fig), {}, async (p) => { await tap(p, `${NAMES.a}.`); await shot(p, 'member', true); await tap(p, L.cheer); await shot(p, 'cheer', true); });
  scene('dua', server(fig), {}, async (p) => { await go(p, 'dua'); await shot(p, 'dua'); await go(p, 'say'); await p.waitForTimeout(1800); await shot(p, 'dua-sent', true); });
  scene('cheersent', server(fig), {}, async (p) => { await go(p, 'cheer'); await p.waitForTimeout(900); await go(p, 'say'); await p.waitForTimeout(1600); await shot(p, 'cheer-sent', true); });
  scene('cheeroff', server(fig), {}, async (p, S) => { await go(p, 'cheer'); await p.waitForTimeout(900); S.offline = true; await go(p, 'say'); await p.waitForTimeout(2600); await shot(p, 'cheer-offline'); });
  scene('goal', server(fig, { goals: [] }), {}, async (p) => { await tap(p, `${NAMES.a}.`); await p.waitForTimeout(700); await tap(p, L.goal); await shot(p, 'goal'); });
  scene('goalsent', server(fig, { goals: [] }), {}, async (p) => { await go(p, 'goal'); await p.waitForTimeout(900); await go(p, 'goalsend'); await p.waitForTimeout(1800); await shot(p, 'goal-sent'); });
  scene('offer', server(fig), {}, async (p, S) => { await go(p, 'offer'); await p.waitForTimeout(2600); await shot(p, 'offer'); await go(p, 'yes'); await p.waitForTimeout(700); await shot(p, 'offer-yes'); console.log('  goal 1:', S.goals.find((g) => g.id === 1)?.state); });
  scene('album', server(fig), {}, async (p) => { await go(p, 'album'); await shot(p, 'album', true); });
  // A connection that drops while a recitation is being sent: after the file went up, or after the album had it. It
  // reaches the family once, by itself, and nothing is left waiting.
  for (const lose of ['before', 'after']) scene(`recagain-${lose}`, server(fig), {}, async (p, S) => {
    const n = S.recs.length; await go(p, 'recite'); await p.waitForTimeout(900); await go(p, 'rec'); await p.waitForTimeout(2500); await go(p, 'stop'); await p.waitForTimeout(900); S.lose = lose; await go(p, 'send'); await p.waitForTimeout(1500);
    const said = S.calls.filter(([f]) => /storage|recording_add/.test(f)).map(([f, a]) => (f === 'storage' ? a.split(' ')[0] : f)).join(' ');
    const [w0, w1] = await p.evaluate(async () => { const F = await import('/src/together/fam.ts'), a = await F.famWaiting(); await F.famSendWaiting(); return [a, await F.famWaiting()]; });
    const ok = w1 === 0 && S.recs.length === n + 1 && S.files.size === 1; console.log(`recagain-${lose}: ${ok ? 'ok' : 'FAILED'} (waiting ${w0} then ${w1}, in the album ${S.recs.length - n}, files ${S.files.size}; before the retry: ${said})`);
  });
  scene('recrefused', server(fig), {}, async (p, S) => { await go(p, 'recite'); await p.waitForTimeout(900); await go(p, 'rec'); await p.waitForTimeout(2500); await go(p, 'stop'); await p.waitForTimeout(900); S.refuse = true; await go(p, 'send'); await p.waitForTimeout(700); await shot(p, 'recite-refused'); });
  scene('recite', server(fig), {}, async (p, S) => { await go(p, 'recite'); await shot(p, 'recite'); await go(p, 'rec'); await p.waitForTimeout(3500); await shot(p, 'reciting'); await go(p, 'stop'); await shot(p, 'recited'); await go(p, 'send'); await p.waitForTimeout(900); await shot(p, 'recite-sent'); console.log('  sent:', JSON.stringify(S.calls.filter(([f]) => /storage|recording_add/.test(f)))); });
  scene('report', server(fig), {}, async (p) => { await go(p, 'report'); await shot(p, 'report', true); });
  // Nobody without a face: someone with no character yet picks one to start from; one who never did stands there in a colour.
  scene('look', server(fig, { in: false }), { ls: { rankFigure: '' } }, async (p) => { await go(p, 'create'); await p.waitForTimeout(800); await shot(p, 'look-create'); await p.evaluate(async () => { const { fyt } = await import('/src/i18n/family.ts'); globalThis.__nuiTap(`${fyt('fy.lookQ')} 2`); }); await shot(p, 'look-picked'); });
  scene('lookjoin', server(fig, { in: false }), { ls: { rankFigure: '' }, hash: '#/fj/AbCdEfGh12345678' }, async (p) => { await p.waitForTimeout(900); await shot(p, 'look-join', true); });
  scene('shape', server(fig, { shape: true, goals: [], reports: 0 }), {}, async (p) => { await shot(p, 'shape'); });
  scene('settings', server(fig), {}, async (p) => { await go(p, 'settings'); await shot(p, 'settings', true); });
  scene('invite', server(fig), {}, async (p) => { await go(p, 'invite'); await shot(p, 'invite', true); });
  scene('create', server(fig, { in: false }), {}, async (p) => { await go(p, 'create'); await shot(p, 'create'); });
  scene('join', server(fig, { in: false }), {}, async (p) => { await go(p, 'join'); await shot(p, 'join'); });
  const code = async (p, v) => { await p.locator('body > input').last().fill(v); await p.waitForTimeout(700); };
  scene('joinbad', server(fig, { in: false }), {}, async (p, S) => {
    await go(p, 'join'); await code(p, '000000'); await shot(p, 'join-wrong'); await code(p, '111111'); await shot(p, 'join-full');
    S.offline = true; await code(p, '482615'); await shot(p, 'join-offline'); S.offline = false; await code(p, ''); await code(p, '482615'); await shot(p, 'join-found', true);
  });
  scene('boardoff', server(fig), {}, async (p, S) => { S.offline = true; await p.reload(); await p.waitForTimeout(3200); await shot(p, 'board-offline', true); });
  scene('lost', Object.assign(server(fig), { offline: true }), {}, async (p) => { await p.waitForTimeout(1500); await shot(p, 'lost'); });
  scene('nomic', server(fig), {}, async (p) => { await p.evaluate(() => { navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('no', 'NotAllowedError')); }); await go(p, 'recite'); await p.waitForTimeout(700); await go(p, 'rec'); await shot(p, 'no-mic'); });
  scene('mayrec', server(fig, { share: false }), {}, async (p) => { await go(p, 'recite'); await shot(p, 'recite-not-sharing'); });
  scene('link', server(fig, { in: false }), { hash: '#/fj/AbCdEfGh12345678' }, async (p) => { await shot(p, 'link'); });
  scene('out', server(fig, { in: false }), { signedOut: true }, async (p) => { await shot(p, 'out'); });
  scene('share', server(fig, { share: false }), {}, async (p) => { await go(p, 'share'); await shot(p, 'share'); });
  scene('received', server(fig, { cheers: [{ id: 5, from: 'm2', kind: 'dua', line: 2, at: iso(-0.1) }] }), {}, async (p) => { await p.waitForTimeout(2400); await shot(p, 'received'); });
  scene('gotcheer', server(fig, { cheers: [{ id: 5, from: 'm3', kind: 'cheer', line: 7, at: iso(-0.1) }] }), {}, async (p) => { await p.waitForTimeout(2400); await shot(p, 'got-cheer', true); await go(p, 'heart'); await shot(p, 'heart-back'); });
  // Outside Family's own screens: the Me card, the settings row, the bell and where its entries lead.
  const cheer = { cheers: [{ id: 5, from: 'm2', kind: 'dua', line: 2, at: iso(-0.1) }, { id: 6, from: 'm3', kind: 'cheer', line: 0, at: iso(-0.2) }] };
  const lit = Object.fromEntries(Array.from({ length: 9 }, (_, i) => [new Date(Date.now() - i * day).toLocaleDateString('sv', { timeZone: 'Asia/Beirut' }), { o: 1, f: 1, g: 1, c: 1 }]));
  const down = (p) => p.evaluate(() => { const w = [...document.querySelectorAll('[data-nui]')].filter((x) => x.scrollHeight > x.clientHeight + 4).pop(); if (w) w.scrollTop = 1e5; });
  scene('me', server(fig, cheer), { hash: '#/me' }, async (p) => { await p.waitForTimeout(1500); await down(p); await shot(p, 'me'); });
  scene('meinvite', server(fig, { in: false }), { hash: '#/me', ls: { rankFigure: fig.me, journey: { days: lit } } }, async (p) => { await p.waitForTimeout(1500); await down(p); await shot(p, 'meinvite'); });
  scene('row', server(fig), { hash: '#/me/settings' }, async (p) => { await shot(p, 'row'); });
  scene('bell', server(fig, cheer), { hash: '#/notifications' }, async (p) => { await p.waitForTimeout(2500); await shot(p, 'bell'); });
  scene('frombell', server(fig), { }, async (p) => { await p.evaluate(() => { sessionStorage.setItem('famOpen', 'report'); dispatchEvent(new HashChangeEvent('hashchange')); }); await p.waitForTimeout(1500); await shot(p, 'frombell'); });
  const lanes = +(opt.lanes ?? 3);
  await Promise.all(Array.from({ length: lanes }, async () => { for (let j; (j = jobs.shift());) await j(); }));
  await b.close();
};
await run();
