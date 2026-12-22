// Unlock moment preview: bench/unlock.html?k=shop|room|wardrobe&fig=CODE (fig=none: without a character);
// ?fs=1 the first screen, ?fs=wb the welcome back; ?co=1 shows the first week's timeline instead;
// ?hv=N the harvest of N chests; ?chest=N a goal chest upgraded to ×N while tapping (1–4), &tries=1,3 its tier ladder (the tries that lifted it);
// ?wg=JSON the seven days of gifts with that `weekGift` state (?wg=1: a fresh first week).
import { playUnlock } from '../src/ui/unlock';
import { DEFAULT, encode } from '../src/ui/figure';
import { initI18n } from '../src/i18n';
import type { Reveal } from '../src/data/reveal';

const q = new URLSearchParams(location.search);
const fig = q.get('fig');
try { if (fig === 'none') localStorage.removeItem('rankFigure'); else localStorage.setItem('rankFigure', fig ?? encode(DEFAULT)); } catch { /* */ }
await initI18n();
if (q.get('prof')) {
  // ?prof=1 another player's Discord-style profile (friend), ?prof=me your own.
  const me = q.get('prof') === 'me';
  const p = { name: me ? 'Marwan' : 'Yusuf', pid: 'p1', me, figure: fig === 'none' ? null : encode(DEFAULT), avatar: 3, frame: +(q.get('frame') ?? 21), tier: +(q.get('tier') ?? 3), xp: 52340,
    flag: 'LB', lamp: 3, relation: me ? 'me' : 'friend', show: 63, bestTier: 4, week: 1240, streak: 86, trophies: 4, pages: 312, listen: 940,
    friend: me ? undefined : { streak: 23, meToday: true, themToday: true }, follow: { on: true, back: true, followers: 128, following: 64 },
    badges: { top: ['streak-4', 'pages-3', 'juz-2', 'dhikr-3', 'listen-1', 'hz18-4', 'hz67-2', 'hzc12-0'], n: 41 }, cups: [1, 2, 3] };
  try { if (q.get('cold')) localStorage.removeItem('rankProfiles'); else localStorage.setItem('rankProfiles', JSON.stringify({ p: { p1: p } })); } catch { /* */ }
  if (q.get('inline')) {
    // ?prof=me&inline=1: your profile as the Me tab draws it.
    const host = document.createElement('div');
    const screen = document.createElement('div');
    screen.className = 'screen screen-me me-profile';
    screen.append(host);
    document.getElementById('app')?.append(screen) ?? document.body.append(screen);
    void import('../src/ui/friends').then((m) => m.openProfile({ ...p, score: 0 } as never, () => {}, undefined, { host }));
  } else void import('../src/ui/friends').then((m) => m.openProfile({ ...p, score: 0 } as never));
} else if (q.get('shop')) {
  // ?shop=1 the shop (bench: scripts in the speed pass).
  void import('../src/ui/shop').then((m) => m.openShop());
} else if (q.get('hv')) {
  // ?hv=N the harvest: N goal chests opened at once (?piece=1 the last holds a character piece).
  const k = +q.get('hv')!;
  const lights = [10, 15, 25, 50, 20, 100, 30, 60];
  void Promise.all([import('../src/ui/harvest'), import('../src/ui/wardrobeCard')]).then(([hv, wc]) => hv.harvest(Array.from({ length: k }, (_, i) => ({
    label: ['Read 5 pages', 'Listen 15 minutes', 'Morning adhkar', 'Tasbih 100', 'Make a reel', 'Every goal met', 'Learn lesson', 'Weekly pages'][i % 8],
    light: lights[i % 8], art: q.get('piece') && i === k - 1 ? wc.pieceArt('hold:9', 40) : undefined }))));
} else if (q.get('chest')) {
  const up = +q.get('chest')!;
  const lt = +(q.get('light') ?? 30);
  void Promise.all([import('../src/ui/celebrate'), import('../src/ui/dom'), import('../src/i18n/front')]).then(([c, d, f]) => ((window as unknown as { __t0: number }).__t0 = performance.now(), c.celebrate({ kind: 'chest', title: 'Read 5 pages', sub: 'Goal met', up, ...(q.get('tries') ? { tries: q.get('tries')!.split(',').map(Number) } : {}),
    loot: [{ kind: 'light', n: lt * up }, ...(q.get('freeze') ? [{ kind: 'freeze' as const }] : []), ...(up > 1 ? [{ kind: 'item' as const, art: d.h('span', { class: 'cel-x2' }, `×${up}`), label: f.fe('ch.up', { n: up }), rare: true }] : [])] }, null, lt * up)));
} else if (q.get('cel')) {
  // ?cel=lantern | star | medal:STEP | rosette:STEP | khatm | flame:STEP | hifz:STEP[:FROM] | icon:STEP
  const [k, a, b2] = q.get('cel')!.split(':');
  void Promise.all([import('../src/ui/celebrate'), import('../src/data/badges')]).then(([c, bd]) => {
    const fam: Record<string, string> = { flame: 'streak', medal: 'pages', rosette: 'surahs', khatm: 'pages' };
    const st = +(a ?? 0);
    let m: Parameters<typeof c.celebrate>[0];
    if (k === 'lantern' || k === 'star') m = { kind: k, title: 'Read 5 pages', sub: 'Goal met', stats: [{ text: 'Learning · 4 min 12 s', icon: 'time' }] };
    else if (k === 'hifz') m = { kind: 'hifz', s: 67, step: st, from: b2 != null ? +b2 : undefined, title: 'Al-Mulk', sub: 'Hifz badge', stats: [{ text: 'Flawless', icon: 'flawless' }] };
    else if (k === 'icon') m = { kind: 'icon', src: '/icons/app-falconer.webp', step: st, title: 'The Falconer', sub: 'A secret icon' };
    else {
      const badge = bd.BADGES.find((x) => x.fam === fam[k] && x.step === (k === 'khatm' ? 4 : st)) ?? bd.BADGES[0];
      m = k === 'flame' ? { kind: 'flame', badge, days: badge.need } : { kind: k as 'medal', badge };
    }
    void c.celebrate(m, null, 25);
  });
} else if (q.get('card')) {
  // ?card=h5 the hadith card win moment of that unit of the Forty (&have=1,3,4: cards already in the album; &wait=ms:
  // how long the Boss's own moment stands in for, while the cards are made ready, 2500 by default)
  void (async () => {
    const [{ courseMap }, hc, { prepCardWins }] = await Promise.all([import('../src/data/courses'), import('../src/data/hadithCards'), import('../src/ui/cardWin')]);
    const units = (await courseMap('arbain')).levels.flatMap((l) => l.units);
    const u = units.find((x) => x.id === q.get('card'))!;
    const have = (q.get('have') ?? '').split(',').filter(Boolean);
    localStorage.setItem('hadithCards', JSON.stringify(Object.fromEntries(have.map((n) => [n, { e: Date.now() - 3 * 864e5 }]))));
    const go = prepCardWins(u, units, hc.earnCards('arbain', u));
    await new Promise((r) => setTimeout(r, +(q.get('wait') ?? 2500)));
    console.log('[w] start', Math.round(performance.now()));
    await go();
  })();
} else if (q.get('pu')) {
  // ?pu=N the power-up on an N-day streak (&friend=1 with a friend; &hold=1: played by __row(), for frame-exact recording).
  void import('../src/ui/powerUp').then((m) => {
    const go = () => m.powerUp(+q.get('pu')!, q.get('friend') ? { friend: { name: 'Yusuf', code: q.get('fcode') || encode({ ...DEFAULT, body: 1, head: 4 } as never) } } as never : {});
    (window as unknown as { __row: typeof go }).__row = go;
    if (!q.get('hold')) void go();
  });
} else if (q.get('sm')) {
  // ?sm=N the daily streak moment.
  const days = +q.get('sm')!;
  void import('../src/ui/streakMoment').then((m) => m.streakMoment(days, ['lit', 'lit', 'lit', 'today', 'future', 'future', 'future'].map((s, i) => ({ day: `2026-11-${28 + i}`, state: s, label: 'SSMTWTF'[i] })) as never, '2026-11-31', true));
} else if (q.get('rk')) {
  // ?rk=up|stay|down the Monday reveal, ?rk=pass the overtake ladder.
  const k = q.get('rk')!;
  const s = { tier: k === 'down' ? 1 : k === 'up' ? 3 : 2, weekStart: '2026-11-28', figure: encode(DEFAULT), private: false, last: { place: k === 'down' ? 14 : 2, score: 1240, tier: 2, size: 15 } };
  const players = [{ name: 'Amal', score: 900 }, { name: 'Bilal', score: 800 }, { name: 'You', me: true, score: 780, figure: encode(DEFAULT) }];
  void import('../src/ui/rankMoment').then((m) => m.playRankMoments(k === 'pass' ? { week: null, passed: ['Amal', 'Bilal'] } : { week: { ...s.last, tierNow: s.tier, weekStart: s.weekStart } as never, passed: [] }, { s: s as never, players: players as never }));
} else if (q.get('if')) {
  // ?if=N the iftar table with N friends (0–3); the page's clock must be set inside Ramadan after Maghrib.
  const n = +q.get('if')!;
  const looks = [{ ...DEFAULT, body: 1, head: 4 }, { ...DEFAULT, body: 2, skin: 5 }, { ...DEFAULT, body: 3, head: 2, skin: 2 }];
  void import('../src/ui/iftarTable').then((m) => {
    const el = m.iftarTable(looks.slice(0, n).map((f, i) => ({ figure: encode(f as never), name: `F${i}` })));
    const wrap = document.createElement('div');
    wrap.className = 'screen';
    wrap.style.cssText = 'padding:16px;max-width:430px';
    if (el) wrap.append(el); else wrap.textContent = 'not iftar time';
    (document.getElementById('app') ?? document.body).append(wrap);
  });
} else if (q.get('yr')) {
  // ?yr=1 the Eid year card (the page's clock must be on 1–3 Shawwal); ?yr=2 without a character.
  if (q.get('yr') === '2') try { localStorage.removeItem('rankFigure'); } catch { /* */ }
  void import('../src/ui/yearStory').then(async (m) => {
    const c = await m.yearCanvas(new Date(), { pages: 1284, listen: 312000, surahs: 41, juz: 9, lessons: 120, memorised: 186, adhkar: 402, dhikr: 21500, lit: 288 });
    c.style.cssText = 'width:360px;height:640px;display:block';
    document.body.append(c);
  });
} else if (q.get('stk')) {
  // ?stk=1 the stickers sheet for the character.
  void import('../src/ui/stickers').then((m) => m.openStickers(fig && fig !== 'none' ? fig : encode(DEFAULT)));
} else if (q.get('wg')) {
  try { localStorage.setItem('weekGift', q.get('wg') === '1' ? JSON.stringify({ got: 0, last: null, from: '2026-11-24' }) : q.get('wg')!); } catch { /* */ }
  void import('../src/ui/weekGifts').then((m) => m.openWeekGifts());
} else if (q.get('fs')) void import('../src/ui/firstScreen').then((m) => q.get('fs') === 'wb' ? m.welcomeBack() : m.openFirstScreen(() => {}));
else if (q.get('co')) void import('../src/ui/coming').then((m) => m.openComing(m.steps()[1]));
else if (q.get('row')) {
  // Five / ten in a row (rowScene.ts): got ready at once, played after `wait` ms (or by __row()).
  const n = (+q.get('row')! === 10 ? 10 : 5) as 5 | 10;
  void import('../src/native/moments/rowScene').then((m) => {
    m.warmInARow(n);
    const go = () => m.playInARow(n);
    (window as unknown as { __row: typeof go }).__row = go;
    if (!q.get('hold')) setTimeout(go, +(q.get('wait') ?? 1500));
  });
}
else playUnlock((q.get('k') ?? 'shop') as Reveal, () => {}, () => {});
