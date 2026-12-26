// Me's own pages built by the phone (docs/native.md): #/me/streak (the streak card, the numbers, the next fire day, a
// month of lit days) and #/me/level (the level, XP to the next, what the next levels unlock). From the journey and XP.
import { colN, row, type N } from '../nativeUi';
import { Taps, meCard, alpha, bar, card, chip, drawn, drawnLater, iconArt, imageArt, iconBtn, img, look, mix, surface, tx, type Built, type Look, SEP } from './base';
import { tok, cssBox } from '../tokens';
import { streakCard, skyNow } from './goals';
import { addDays, dayStates, streak } from '../../data/journey';
import { dayKey } from '../../data/readLog';
import { isFireDay } from '../../data/fireDays';
import { MAX_LEVEL, levelLabel, levelProgress, levelStart, lookBand, myXp } from '../../data/xp';
import { ICON_TIERS } from '../../data/iconTiers';
import { dir, lang, locale } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { fe } from '../../i18n/front';
import { bt, type BadgeKey } from '../../i18n/badges';
import { mpt } from '../../i18n/mePages';
import { haptic, toast } from '../../ui/dom';
import { pageLast, pageSeconds, stats, weekOf, type Period, type Stats } from '../../data/journey';
import { badgeDone, badgeStates, type BadgeState } from '../../data/badges';
import { badgeGoal, badgeName, tierName } from '../../i18n/badges';
import { dyt } from '../../i18n/daily';
import { BADGE_LIGHT } from '../../data/goals';
import { claimBadgeMoment } from '../../data/goalActions';
import { awardImg, overShape, shapePic } from './awardPic';
import { nt } from '../../i18n/notifs';
import { bookmarks } from '../../data/bookmarks';
import { recentPages } from '../../data/history';
import { loadMeta, type SurahMeta } from '../../data/quran';
import { PRAYERS, locatePrayer, prayerDay, prayerSettings } from '../../data/prayer';
import { surahName, t, uiRef, type Key } from '../../i18n';
import { myFigureCode } from '../../ui/actor';
import { svgArt } from './base';
import { chest as chestEl } from '../../ui/chest';

const parse = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
let shownMonth = 0;

const back = async (tp: Taps, L: Look, title: string) => row({ p: [10, 12, 8, 12], gap: 6, bg: L.bg },
  iconBtn(await iconArt('back', 24, L.text), tp.on(() => { haptic(6); if (history.length > 1) history.back(); else location.hash = '#/goals'; }), mpt('mp.back')),
  tx(title, 19, L.text, { wt: 800, grow: 1, ln: 1 }));
const tile = (L: Look, n: string, label: string, k: string, bg?: string, ic?: string, c?: string) => colN({ k, grow: 1, al: 'c', gap: 2, p: [12, 6, 12, 6], r: 16,
  bg: c ? mix(c, L.card, 0.12) : bg ?? L.soft, bd: [1.5, c ? mix(c, L.card, 0.35) : L.line], edge: c ? [4, mix(c, L.card, 0.45)] : undefined },
  ic ? img(ic, 24) : null, tx(n, 22, c ? mix(c, L.text, 0.55) : L.text, { wt: 900 }), tx(label, 12, L.muted, { wt: 700, ta: 'c' }));
const FIRE = '#ffff8a1c', FIRE2 = '#ffffb636', ICE = '#ff4cb4f0';

async function streakPage(tp: Taps, L: Look): Promise<Built> {
  const s = streak();
  const now = new Date();
  const month = new Date(now.getFullYear(), now.getMonth() - shownMonth, 1);
  const days = dayStates(dayKey(month), dayKey(new Date(month.getFullYear(), month.getMonth() + 1, 0)), now);
  const lit = days.filter((d) => d.state === 'lit' || d.state === 'revived').length;
  const lead = (parse(days[0].day).getDay() + 1) % 7;
  const wk = new Intl.DateTimeFormat(locale(), { weekday: 'narrow' });
  const today = dayKey(now);
  const freezes = (s.freeze.free ? 1 : 0) + (s.extra.free ? 1 : 0);
  let to = s.days + 1;
  while (!isFireDay(to)) to++;
  const left = to - s.days;
  const [flameK, prevK, nextK, wFlame, wSnow, trophyK, calK, snowK] = await Promise.all([iconArt('flame', 18, FIRE), iconArt('back', 20, shownMonth < 12 ? L.text : L.line),
    iconArt('right', 20, shownMonth ? L.text : L.line), iconArt('flame', 20, '#ffffffff'), iconArt('snow', 18, '#ffffffff'),
    iconArt('trophy', 24, '#ffe9a514'), iconArt('calendar', 24, L.accent), iconArt('snow', 24, ICE)]);
  const flameK24 = await iconArt('flame', 24, FIRE);
  // Duolingo's streak calendar in our colours: lit days a flame in an orange disc, runs of them joined by a band,
  // frozen days ice with a snowflake, today ringed.
  const cw = Math.floor((Math.min(innerWidth, 720) - 32 - 28 - 24) / 7);
  const D = Math.max(30, Math.min(38, cw - 4));
  const isOn = (d?: { state: string }) => !!d && (d.state === 'lit' || d.state === 'revived' || d.state === 'frozen');
  const cells: N[] = [
    ...Array.from({ length: 7 }, (_, i) => tx(wk.format(parse(addDays('2026-01-03', i))), 12, L.muted, { wt: 800, ta: 'c', k: `w${i}` })),
    ...Array.from({ length: lead }, (_, i) => colN({ k: `g${i}`, h: 40 })),
    ...days.map((d, i) => {
      const on = d.state === 'lit' || d.state === 'revived', ice = d.state === 'frozen';
      const col = (lead + i) % 7, prev = col > 0 && isOn(days[i - 1]), next = col < 6 && isOn(days[i + 1]);
      const band = (on || ice) && (prev || next) ? colN({ abs: [5, next ? -4 : Math.round(cw / 2), 5, prev ? -4 : Math.round(cw / 2)], bg: mix(ice ? ICE : FIRE, L.card, 0.28) }) : null;
      const disc = on ? colN({ w: D, h: D, r: D / 2, al: 'c', jc: 'c', g: { a: 180, s: [[0, FIRE2], [1, FIRE]] }, edge: [3, '#ffd2650a'] }, img(wFlame, 20))
        : ice ? colN({ w: D, h: D, r: D / 2, al: 'c', jc: 'c', g: { a: 180, s: [[0, '#ff8fd3ff'], [1, ICE]] }, edge: [3, '#ff2b86c4'] }, img(wSnow, 18))
          : colN({ w: D, h: D, r: D / 2, al: 'c', jc: 'c', bg: d.day === today ? alpha(L.accent, 0.08) : '#00000000', bd: d.day === today ? [2.5, L.accent] : undefined },
            tx(String(parse(d.day).getDate()), 14, d.day === today ? L.accent : d.day > today ? alpha(L.text, 0.35) : L.muted, { wt: 900 }));
      return colN({ k: d.day, h: 44, al: 'c', jc: 'c' }, band, disc);
    }),
  ];
  const grid: N[] = [];
  for (let i = 0; i < cells.length; i += 7) {
    const r = cells.slice(i, i + 7);
    while (r.length < 7) r.push(colN({ h: 40 }));
    grid.push(row({ gap: 4, k: `row${i}` }, ...r.map((c) => colN({ grow: 1, al: 'c' }, c))));
  }
  const title = new Intl.DateTimeFormat(locale(), { month: 'long', year: 'numeric' }).format(month);
  const step = (by: number) => tp.on(() => { const n = Math.max(0, Math.min(12, shownMonth + by)); if (n === shownMonth) return; haptic(6); shownMonth = n; scr?.paint(); });
  return { top: await back(tp, L, mpt('mp.streak')), body: colN({ gap: 14, p: [6, 16, 120, 16] },
    await streakCard(tp, L),
    row({ gap: 8, k: 'tiles', al: 'x' }, tile(L, String(s.days), mpt('mp.stCur'), 't1', undefined, flameK24, FIRE), tile(L, String(s.best), mpt('mp.stBest'), 't2', undefined, trophyK, '#ffe9a514'),
      tile(L, String(s.weeks), mpt('mp.stWeeks'), 't3', undefined, calK, L.accent), tile(L, String(freezes), mpt('mp.stFreezes'), 't4', undefined, snowK, ICE)),
    s.days > 0 ? row({ gap: 8, k: 'fire' }, img(flameK, 18), tx(left === 1 ? fe(s.litToday ? 'st.fire1' : 'st.fire0', { m: to }) : fe('st.fireN', { n: left, m: to }), 14, L.text, { wt: 800, grow: 1 })) : null,
    await promiseCard(tp, L, s.days),
    card(L, { k: 'cal' },
      row({ gap: 8 }, iconBtn(prevK, step(1), mpt('mp.stPrev')), tx(title, 16, L.text, { wt: 900, grow: 1, ta: 'c' }), iconBtn(nextK, step(-1), mpt('mp.stNext'))),
      ...grid,
      row({ jc: 'c' }, row({ gap: 6, p: [6, 12, 6, 10], r: 99, fit: true, bg: mix(FIRE, L.card, 0.14) }, img(flameK, 18), tx(mpt('mp.stMonthLit', { n: lit }), 13, mix(FIRE, L.text, 0.55), { wt: 900 })))),
    // Streak care is Devoted's (2 freezes and 1 repair a month): shown here, locked and tagged for everyone else.
    await (async () => { const m = await import('./devotedTag'); const { dvt } = await import('../../i18n/devoted'); return m.devotedPerkRow(await m.devotedArt(), (f) => tp.on(f), dvt('dv.pStreak'), dvt('dv.pStreakSub'), L); })(),
    tx(mpt('mp.stHow'), 12, L.muted, { wt: 600 })) };
}

/** The 7-day promise (item 24): made here, its days counted, its chest opened; nothing to lose. */
async function promiseCard(tp: Taps, L: Look, days: number): Promise<N> {
  const [{ promiseNow, makePromise, openPromiseChest, PROMISE_GOALS, PROMISE_LIGHT }, { bigBtn }] = await Promise.all([import('../../data/streakPromise'), import('./dialogs')]);
  const p = promiseNow();
  const goal = p.state === 'none' || p.state === 'ended' ? 7 : p.goal;
  const [chestK] = await Promise.all([drawn(`spchest:${p.state === 'ready' ? 'ready' : 'rest'}:${PROMISE_LIGHT[goal]}`, () => {
    const e = chestEl(PROMISE_LIGHT[goal], p.state === 'ready' ? 'ready' : 'locked', '');
    e.style.width = e.style.height = '56px';
    return e;
  }, 60, 60)]);
  const next = PROMISE_GOALS[PROMISE_GOALS.indexOf(p.goal) + 1];
  const go = (f: () => unknown) => tp.on(() => { haptic(); void Promise.resolve(f()).then(() => scr?.paint()); });
  const head = p.state === 'on' || p.state === 'ready' ? fe('pm.title', { n: goal }) : fe('pm.offer');
  const sub = p.state === 'ready' ? fe('pm.kept', { n: goal }) : p.state === 'on' ? fe('pm.day', { n: p.kept, m: goal }) : p.state === 'ended' ? fe('pm.ended') : fe('pm.offerSub');
  return card(L, { k: 'promise', gap: 12 },
    row({ gap: 12, al: 'c' },
      colN({ w: 60, h: 60, anim: p.state === 'ready' ? 'wiggle' : undefined, k: `spc:${p.state}` }, img(chestK, 60)),
      colN({ grow: 1, gap: 4 },
        tx(head, 17, L.text, { wt: 900 }),
        tx(sub, 13, L.muted, { wt: 700 }))),
    p.state === 'on' ? bar(L, p.kept / goal, FIRE, 12) : null,
    p.state === 'on' && next ? tx(fe('pm.next', { n: next }), 12, L.muted, { wt: 700 }) : null,
    p.state === 'ready' ? bigBtn(L, fe('pm.open'), go(() => openPromiseChest(fe('pm.kept', { n: goal }), next ? fe('pm.next', { n: next }) : '', fe('pm.title', { n: goal }))))
      : p.state !== 'on' ? bigBtn(L, fe(p.state === 'ended' ? 'pm.again' : 'pm.start'), go(() => makePromise()), { off: days < 0 }) : null);
}

async function levelPage(tp: Taps, L: Look): Promise<Built> {
  const xp = myXp();
  const pr = levelProgress(xp);
  const nf = new Intl.NumberFormat(locale());
  const { RULES } = await import('../../ui/appIcons');
  type Step = { level: number; label: string; pic: () => Promise<string> };
  const steps: Step[] = [];
  for (const l of [5, 10, 20, 30, 40, 50]) steps.push({ level: l, label: mpt('mp.lvLook'), pic: () => iconArt('sparkle', 24, ['#ff6c5ce7', '#ffe9a514', '#ffd9a520'][Math.min(2, Math.floor(lookBand(l) / 2))]) });
  for (const id of ICON_TIERS) steps.push({ level: RULES[id].level, label: mpt('mp.lvIcon', { name: bt(`ic.${id}` as BadgeKey) }),
    pic: () => imageArt(`${import.meta.env.BASE_URL}icons/app-${id}.webp`, 40, 40) });
  steps.sort((a, b) => a.level - b.level);
  const next = steps.filter((x) => x.level > pr.level).slice(0, 4);
  const got = steps.filter((x) => x.level <= pr.level).slice(-2).reverse();
  // The road ahead: a disc per level on a line down the side, the prize on a card beside it (won ones ticked in green).
  const VI = '#ff6c5ce7';
  const one = async (x: Step, done: boolean, i: number, n: number) => row({ k: `s:${x.level}:${x.label}`, gap: 12, al: 'x' },
    colN({ w: 48, al: 'c', jc: 'c' },
      i > 0 ? colN({ abs: [-14, 22, null, 22], h: 40, bg: done ? '#ff58cc02' : mix(VI, L.card, 0.3) }) : null,
      i < n - 1 ? colN({ abs: [null, 22, -14, 22], h: 40, bg: done ? '#ff58cc02' : mix(VI, L.card, 0.3) }) : null,
      colN({ w: 44, h: 44, r: 22, al: 'c', jc: 'c', p: [0, 0, 0, 0], bg: done ? '#ff58cc02' : VI, edge: [4, done ? '#ff3f9a00' : '#ff4a3cb8'], self: 'c' } as Partial<N>,
        tx(done ? '✓' : String(x.level), done ? 20 : 17, '#ffffffff', { wt: 900 }))),
    row({ grow: 1, gap: 12, p: [12, 12, 12, 12], r: 18, bg: done ? mix('#ff58cc02', L.card, 0.1) : L.card, bd: [2, done ? mix('#ff58cc02', L.card, 0.45) : L.line], edge: [4, done ? mix('#ff58cc02', L.card, 0.5) : L.line] },
      img(await x.pic(), 40, 40),
      colN({ grow: 1 }, tx(x.label, 15, L.text, { wt: 900, ln: 2 }), tx(levelLabel(x.level), 12, L.muted, { wt: 700 })),
      row({ p: [4, 10, 4, 10], r: 99, fit: true, bg: done ? '#ff58cc02' : mix(VI, L.card, 0.12) },
        tx(done ? mpt('mp.lvGot') : `${nf.format(Math.max(0, levelStart(x.level) - xp))} ${lang() === 'ar' ? 'خبرة' : 'XP'}`, 12, done ? '#ffffffff' : VI, { wt: 900 }))));
  const code = myFigureCode();
  const rays = await svgArt('lv-rays', Array.from({ length: 16 }, (_, i) => `<path d="M150 150 L${150 + 220 * Math.cos((i * 22.5 - 4) * Math.PI / 180)} ${150 + 220 * Math.sin((i * 22.5 - 4) * Math.PI / 180)} L${150 + 220 * Math.cos((i * 22.5 + 4) * Math.PI / 180)} ${150 + 220 * Math.sin((i * 22.5 + 4) * Math.PI / 180)}Z" fill="currentColor"/>`).join(''), 300, 300, '#24ffffff', '0 0 300 300');
  const W = Math.max(200, Math.min(innerWidth, 720) - 64);
  const road = [...next.map((x) => [x, false] as const), ...got.map((x) => [x, true] as const)];
  return { top: await back(tp, L, mpt('mp.level')), body: colN({ gap: 12, p: [6, 16, 120, 16] },
    colN({ k: 'hero', gap: 10, p: [18, 16, 18, 16], r: 24, g: { a: 160, s: [[0, '#ff8e7cf5'], [1, '#ff5a46d6']] }, edge: [5, '#ff3f2fa8'], clip: true },
      row({ abs: [-120, 0, null, 0], jc: 'c' }, img(rays, 300, 300)),
      row({ gap: 14, al: 'e' },
        code ? colN({ w: 96, h: 120 }, tp.actor('lv-me', code, 96, 120)) : null,
        colN({ grow: 1, gap: 2, al: code ? 's' : 'c' },
          tx(String(pr.level), 64, '#ffffffff', { wt: 900, lh: 66 }),
          tx(levelLabel(pr.level), 18, '#ffffffff', { wt: 900 }),
          tx(mpt('mp.lvXp', { n: nf.format(xp) }), 13, '#e6ffffff', { wt: 800 }))),
      row({ w: W, h: 20, r: 10, bg: '#40ffffff', clip: true, al: 's' },
        pr.p > 0 ? colN({ h: 20, r: 10, g: { a: 180, s: [[0, '#ffffe08a'], [1, '#ffffc83d']] }, pw: Math.max(0.05, pr.p) }, colN({ abs: [3, 8, null, 8], h: 4, r: 2, bg: '#73ffffff' })) : null,
        row({ abs: [0, 0, 0, 0], jc: 'c', al: 'c' }, tx(pr.level >= MAX_LEVEL ? mpt('mp.lvMax') : mpt('mp.lvNext', { n: nf.format(pr.need), level: levelLabel(pr.level + 1) }), 12, '#ff3a2a78', { wt: 900, ln: 1 })))),
    next.length ? tx(mpt('mp.lvUnlocks'), 18, L.text, { wt: 900 }) : null,
    colN({ gap: 14 }, ...await Promise.all(road.map(([x, d], i) => one(x, d, i, road.length)))),
    tx(mpt('mp.lvHow'), 12, L.muted, { wt: 600 }),
    chip(L, mpt('mp.lvRanks'), tp.on(() => { location.hash = '#/ranks'; }))) };
}

const minutes = (sec: number) => { const m = Math.floor(sec / 60); return m >= 60 ? t('me.hm', { h: Math.floor(m / 60), m: m % 60 }) : t('me.min', { n: m }); };
const timeLabel = (sec: number) => (sec % 60 ? t('me.minHalf', { n: Math.floor(sec / 60) }) : t('me.minN', { n: sec / 60 }));
let period: Period = 'week';
// A badge in a row (claims, Stats): native/screens/awardPic.ts.
const badgePic = (b: BadgeState, size: number, bare = false, o: Partial<N> = {}) => awardImg(b.def, !!b.earned, size, false, bare, o);

async function statsPage(tp: Taps, L: Look): Promise<Built> {
  const meta = await loadMeta();
  const st: Stats = stats(period);
  const now = new Date();
  const last = period === 'week' ? stats('week', parse(addDays(weekOf(dayKey(now)), -1))) : null;
  const zero = (k: keyof Stats) => !(st[k] as number) && !(last && (last[k] as number));
  const vs = (k: keyof Stats, show = (n: number) => String(n)) => {
    if (!last) return null;
    const d = (st[k] as number) - (last[k] as number);
    return d ? tx(`${d > 0 ? '▲' : '▼'} ${show(Math.abs(d))}`, 11, d > 0 ? '#ff2f9e44' : '#ffe5484d', { wt: 900 }) : null;
  };
  const names = st.surahList.slice(-3).map((x) => surahName(meta[x - 1])).join(SEP());
  const all: [keyof Stats, string, string, boolean, (n: number) => string, string?][] = [
    ['light', String(st.light), t('me.light'), false, String], ['pages', String(st.pages), t('me.pages'), true, String],
    ['ayat', String(st.ayat), t('me.ayat'), false, String], ['listen', minutes(st.listen), t('me.listened'), true, minutes],
    ['surahs', String(st.surahs), t('me.surahs'), false, String, names || undefined], ['juz', String(st.juz), t('me.juz'), false, String],
    ['memorised', String(st.memorised), t('me.memorised'), false, String], ['dhikr', String(st.dhikr), t('me.dhikr'), false, String],
    ['reels', String(st.reels), t('me.reels'), false, String],
  ];
  const shown = all.filter(([k, , , core]) => core || !zero(k));
  // Each number its own colour and picture (Duolingo's stat tiles): an icon, the number large, what it counts.
  const SC: Partial<Record<keyof Stats, [string, string]>> = { light: ['star', '#ffe9a514'], pages: ['book', '#ff12a594'], ayat: ['sparkle', '#ff6c5ce7'], listen: ['listen', '#ff2f7fd6'],
    surahs: ['library', '#ff12a594'], juz: ['bookmark', '#ffd98a00'], memorised: ['sprout', '#ff4caf2a'], dhikr: ['beads', '#ffff6b4a'], reels: ['film', '#ffe8590c'] };
  const tiles = await Promise.all(shown.map(async ([k, n, label, , show, sub]) => {
    const [ic, c] = SC[k] ?? ['star', L.accent];
    return row({ k: `st:${k}`, grow: 1, gap: 10, p: [12, 10, 12, 10], r: 16, bg: L.card, bd: [2, mix(c, L.card, 0.25)], edge: [4, mix(c, L.card, 0.3)] },
      colN({ w: 32, h: 32, r: 10, al: 'c', jc: 'c', bg: mix(c, L.card, 0.16) }, img(await iconArt(ic, 20, c), 20)),
      colN({ grow: 1, gap: 0 }, row({ gap: 6 }, tx(n, 20, L.text, { wt: 900, ln: 1 }), vs(k, show)), tx(label, 12, L.muted, { wt: 700, ln: 1 }), sub ? tx(sub, 11, L.muted, { wt: 600, ln: 1 }) : null));
  }));
  const grid: N[] = [];
  for (let i = 0; i < tiles.length; i += 2) grid.push(row({ gap: 8, k: `tr${i}` }, tiles[i], tiles[i + 1] ?? colN({ grow: 1 })));
  const tab = (p: Period, label: string) => colN({ grow: 1, h: 38, al: 'c', jc: 'c', r: 12, tap: tp.on(() => { if (period === p) return; haptic(); period = p; scr?.paint(); }),
    ...(p === period ? { bg: L.card, edge: [3, L.line] as [number, string] } : {}) }, tx(label, 14, p === period ? L.accent : L.muted, { wt: p === period ? 900 : 700 }));
  const empty = all.every(([k]) => zero(k));
  const { states, claimRows } = await badgeBits(tp, L);
  const earned = states.filter((b) => b.earned).sort((a, b) => (b.earned ?? '').localeCompare(a.earned ?? '')).slice(0, 5);
  const pics = await Promise.all(earned.map((b) => badgePic(b, 36)));
  return { top: await back(tp, L, mpt('mp.stats')), body: colN({ gap: 12, p: [6, 16, 120, 16] },
    ...claimRows,
    card(L, { k: 'stats' }, tx(t('me.stats'), 17, L.text, { wt: 900 }),
      row({ gap: 6, p: [4, 4, 4, 4], r: 14, bg: alpha(L.text, 0.05) }, tab('week', t('me.week')), tab('month', t('me.month')), tab('all', t('me.all'))),
      ...grid,
      tx(last && all.some(([k]) => (last[k] as number) > 0) ? t('wk.sub') : t('me.honest', { time: timeLabel(pageSeconds()) }), 12, L.muted, { wt: 600 }),
      empty ? null : chip(L, fe('ws.share'), tp.on(() => { haptic(8); void import('../../ui/weekStory').then((m) => m.shareStory()); }))),
    goldenShelf(tp, L),
    // The badges have their own screen now (records + awards, like Duolingo's Achievements): a door to it.
    card(L, { k: 'bdoor', gap: 8, tap: tp.on(() => { haptic(6); location.hash = '#/me/badges'; }), label: bt('aw.title') },
      row({ gap: 8, al: 'c' }, tx(bt('aw.title'), 17, L.text, { wt: 900, grow: 1 }), tx(String(states.filter((b) => b.earned).length), 15, L.muted, { wt: 900 }),
        img(await iconArt(dir() === 'rtl' ? 'left' : 'right', 18, L.muted), 18)),
      pics.length ? row({ gap: 6 }, ...pics) : tx(fe('g3.toEarn', { n: states.length }), 14, L.muted, { wt: 600 }))) };
}

/** Waiting badge claims (each a row with its Claim) and what a tap on a badge does, shared by the two screens. */
async function badgeBits(tp: Taps, L: Look) {
  const states = badgeStates();
  const waiting = states.filter((b) => b.earned && !badgeDone(b.def.id)).sort((a, b) => b.def.step - a.def.step);
  const fams = new Map<string, BadgeState[]>();
  for (const b of states) fams.set(b.def.fam, [...(fams.get(b.def.fam) ?? []), b]);
  const tapB = (b: BadgeState) => tp.on(() => {
    if (b.earned && !badgeDone(b.def.id)) { void claimBadgeMoment(b.def); return; }
    haptic(6);
    // An earned badge opens its own sheet with Share (the badge share card); one still to earn says what it takes.
    if (b.earned) {
      const when = t('bd.earned', { date: new Intl.DateTimeFormat(locale(), { dateStyle: 'medium' }).format(parse(b.earned)) });
      void import('./dialogs').then((m) => m.openBadgeNative({ def: b.def, tier: b.def.tier, icon: b.def.icon, name: badgeName(b.def), goal: badgeGoal(b.def), when,
        share: dyt('dy.share'), close: t('common.close'), onShare: () => void import('../../ui/badgeShare').then((x) => x.shareBadge(b.def, b.earned)) }));
      return;
    }
    toast(`${badgeName(b.def)}${SEP()}${badgeGoal(b.def)}`);
  });
  // One row each only when one waits (two or more share the strip below): their pictures are drawn only then.
  const claimRows = waiting.length >= 2 ? [] : await Promise.all(waiting.map(async (b) => row({ k: `cl:${b.def.id}`, gap: 12, p: [12, 14, 12, 14], r: 20, tap: tapB(b), label: badgeName(b.def),
    g: { a: 160, s: [[0, alpha(L.accent, 0.22)], [1, alpha(L.accent, 0.08)]] }, bd: [1.5, L.accent], edge: [3, alpha(L.accent, 0.5)] },
    await badgePic(b, 56),
    colN({ grow: 1 }, tx(t('cel.badge'), 12, L.muted, { wt: 800 }), tx(badgeName(b.def), 15, L.text, { wt: 900 }), tx(`✦ ${BADGE_LIGHT[b.def.tier]}`, 13, '#ffd99a00', { wt: 900 })),
    chip(L, t('cel.claim'), tapB(b), true))));
  // Two or more waiting: one compact row (their medals stacked, how many, the Light inside) with Claim all, which plays
  // each badge's moment in turn, so four claims never push the screen's own content out of sight.
  const P = STRIP, step = 30;
  const stack = waiting.slice(0, 3);
  // Overlapping in one strip, their numbers ran together ("604 100 30"): the strip shows the badges alone.
  const pics = await Promise.all(stack.map((b, i) => badgePic(b, P, true, { abs: [2, null, null, i * step], rtl: false })));
  const light = waiting.reduce((n, b) => n + BADGE_LIGHT[b.def.tier], 0);
  const all = tp.on(async () => { haptic(10); for (const b of [...waiting]) if (!badgeDone(b.def.id)) await claimBadgeMoment(b.def); });
  const strip = waiting.length < 2 ? claimRows : [row({ k: 'clall', gap: 12, p: [10, 14, 10, 12], r: 20, tap: all, label: `${bt('aw.newN')} ${waiting.length}`,
    g: { a: 160, s: [[0, alpha(L.accent, 0.22)], [1, alpha(L.accent, 0.08)]] }, bd: [1.5, L.accent], edge: [3, alpha(L.accent, 0.5)] },
    colN({ w: P + step * (stack.length - 1), h: P + 4 },
      ...pics),
    colN({ grow: 1 }, row({ gap: 6, al: 'c' }, tx(bt('aw.newN'), 15, L.text, { wt: 900 }),
      row({ w: 14 + 8 * String(waiting.length).length, h: 22, r: 11, bg: L.accent, al: 'c', jc: 'c' }, tx(String(waiting.length), 12, '#ffffffff', { wt: 900 }))),
      tx(`✦ ${light}`, 13, '#ffd99a00', { wt: 900 })),
    chip(L, nt('nt.claimAll'), all, true))];
  return { states, waiting, tapB, claimRows: strip };
}

// The month as a word ("Dec 23, 2026", "23 ديسمبر 2026"): numbers and slashes alone come out jumbled in Arabic.
const dateOf = (k?: string) => (k ? (dir() === 'rtl' ? '\u200f' : '') + new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short', year: 'numeric' }).format(parse(k)).replace(/ /g, dir() === 'rtl' ? '\u200f \u200f' : ' ') : '');
const argb = (hex: string) => `#ff${hex.slice(1)}`;
// "2 of 5" begins with a right-to-left mark in RTL, so it reads 2 من 5 however the line's direction is guessed.
const ofN = (n: number, m: number) => (dir() === 'rtl' ? '\u200f' : '') + bt('aw.of', { n, m });

/** The "New badges" strip's badge size. */
const STRIP = 48;
/** An Achievements tile's size: three to a row, the award at most 112 px wide. */
const tileSize = () => { const W = Math.min(innerWidth, 720) - 32, cw = Math.floor((W - 16) / 3); return { cw, A: Math.min(cw - 4, 112) }; };
/** A family's tile drawing on Achievements (its highest tier won, else its first as a locked shape), the same key for the
 *  page and for drawing it ahead. */
async function tileArt(list: BadgeState[], L: Look, first = false): Promise<string> {
  const [{ AWARDS, AWARD_VERSION, awardH }, art] = await Promise.all([import('../../ui/awardSet'), import('../../ui/recordArt')]);
  const { A } = tileSize(), got = list.filter((b) => b.earned), top = got[got.length - 1];
  const def = (top ?? list[0]).def, num = top ? new Intl.NumberFormat(locale()).format(def.need) : null;
  const draw = AWARDS[def.fam], AH = awardH(def.fam, A);
  return draw ? drawn(`aw3:${AWARD_VERSION}:${def.id}:${num ?? '-'}:${L.dark ? 1 : 0}:${A}`, () => draw({ step: def.step, earned: !!top, num, w: A, h: AH, dark: L.dark }), A, AH, first, true, true)
    : drawn(`aw2:${def.id}:${num ?? '-'}:${L.dark ? 1 : 0}:${A}`, () => art.awardArt(def.tier, def.step, def.icon, num, A, L.dark), A, A, first);
}
let badgesWarmAt = 0;
/** Achievements drawn ahead while the phone is quiet (Me, Goals): the families with a tier won first, in the grid's order,
 *  then the rest, so the page opens on drawings, never plain shapes (coordinator 24 Dec, "slow first fill"). The phone
 *  keeps them, so later only a new tier, the other theme or new art is drawn again. */
export async function warmBadges(L: Look) {
  if (Date.now() - badgesWarmAt < 120_000) return;
  badgesWarmAt = Date.now();
  const fams = new Map<string, BadgeState[]>();
  for (const b of badgeStates()) fams.set(b.def.fam, [...(fams.get(b.def.fam) ?? []), b]);
  const lists = [...fams.values()], won = lists.filter((l) => l.some((b) => b.earned));
  // the "New badges" strip at the top first (on screen the moment it opens), then the grid
  const waiting = badgeStates().filter((b) => b.earned && !badgeDone(b.def.id)).sort((a, b) => b.def.step - a.def.step);
  if (waiting.length >= 2) for (const b of waiting.slice(0, 3)) void badgePic(b, STRIP, true).catch(() => '');
  for (const l of [...won, ...lists.filter((x) => !won.includes(x))]) void tileArt(l, L).catch(() => '');
}

/** #/me/badges laid out like Duolingo's Achievements (Marwan 24 Dec, "everything in screenshot"), with our own art:
 *  waiting claims, then Personal records (cards sideways: the emblem with the number, what it is, the day it was set),
 *  then every badge family as a big medal with its count, its name and how many of its five tiers are won (a family
 *  with none yet is a plain shape), then the Hijri month badges. */
async function badgesPage(tp: Taps, L: Look): Promise<Built> {
  const { states, tapB, claimRows } = await badgeBits(tp, L);
  const [{ records }, art] = await Promise.all([import('../../data/records'), import('../../ui/recordArt')]);
  const rec = records();
  const nf = new Intl.NumberFormat(locale());
  const RB = 112;
  const emblem = rec.league ? (await import('../../ui/rankMoment')).tierEmblem : undefined;
  const leagueName = rec.league ? await Promise.all([import('../../i18n/ranks'), import('../../together/ranks')]).then(([r, k]) => r.rt(`rk.tier.${k.tierOf(rec.league!.tier)}` as never)) : '';
  const recCard = async (kind: 'streak' | 'perfect' | 'xp' | 'league', title: string, sub: string, num: string | null, tier = 0) => {
    const c = argb(art.recordHue(kind, tier));
    const k = await drawn(`rec2:${kind}:${num}:${tier}:${c}`, () => art.recordArt(kind, num, RB, tier, emblem), RB, RB);
    return colN({ k: `rec:${kind}`, w: 150, h: 196, r: 20, al: 'c', gap: 2, p: [12, 8, 12, 8], label: `${title} ${num ?? ''} ${sub}`,
      g: { a: 180, s: [[0, mix(c, L.card, 0.38)], [1, mix(c, L.card, 0.14)]] }, bd: [1.5, mix(c, L.card, 0.5)], edge: [4, mix(c, L.card, 0.6)] },
      img(k, RB, RB), tx(title, 14, L.text, { wt: 900, ta: 'c', ln: 2 }), sub ? tx(sub, 12, L.muted, { wt: 700, ta: 'c', ln: 1 }) : null);
  };
  const cards = (await Promise.all([
    rec.streak ? recCard('streak', bt('aw.streak'), dateOf(rec.streak.day), nf.format(rec.streak.n)) : null,
    rec.perfect ? recCard('perfect', bt('aw.perfect'), dateOf(rec.perfect.day), nf.format(rec.perfect.n)) : null,
    rec.xp ? recCard('xp', bt('aw.xp'), dateOf(rec.xp.day), nf.format(rec.xp.n)) : null,
    rec.league ? recCard('league', bt('aw.league'), leagueName, rec.league.place ? `#${rec.league.place}` : null, rec.league.tier) : null,
  ])).filter((x): x is N => !!x);
  // —— awards: one per family, three to a row ——
  const fams = new Map<string, BadgeState[]>();
  for (const b of states) fams.set(b.def.fam, [...(fams.get(b.def.fam) ?? []), b]);
  const { cw, A } = tileSize();
  const { AWARDS, awardH } = await import('../../ui/awardSet');
  // The two rows on screen first: their drawings go to the front of the queue in the grid's order (the last one asked goes
  // first, so they are asked from the end), with no plain shape before them (with its own drawing a whole award takes about
  // as long); the rows below show their shape first.
  const VIS = 6, lists = [...fams.values()];
  for (const l of lists.slice(0, VIS).reverse()) void tileArt(l, L, true).catch(() => '');
  const tiles = await Promise.all(lists.map(async (list, i) => {
    const got = list.filter((b) => b.earned), top = got[got.length - 1];
    const def = (top ?? list[0]).def;
    // The family's drawn award (character thread, ui/awardSet.ts) in its own taller shape, else the medal.
    const draw = AWARDS[def.fam], AH = awardH(def.fam, A);
    // Below the two rows on screen, its plain shape (no person: quick) is asked before its drawing, after the six on
    // screen, so the grid is never empty on a first visit while the drawings fill in.
    const skP = draw && i >= VIS ? shapePic(def, !!top, A, AH, false, false) : Promise.resolve('');
    const [k, sk] = await Promise.all([tileArt(list, L), skP]);
    const name = bt(`f.${def.fam}` as BadgeKey);
    const tapOn = list.find((b) => b.earned && !badgeDone(b.def.id)) ?? list.find((b) => !b.earned) ?? top!;
    return colN({ k: `aw:${def.fam}`, w: cw, al: 'c', gap: 2, tap: tapB(tapOn), label: `${name} ${ofN(got.length, list.length)}` },
      overShape(k, sk, A, AH), tx(name, 14, L.text, { wt: 900, ta: 'c', ln: 2 }), tx(ofN(got.length, list.length), 12, L.muted, { wt: 700 }));
  }));
  const grid: N[] = [];
  for (let i = 0; i < tiles.length; i += 3) grid.push(row({ k: `awr${i}`, gap: 8, al: 's' }, ...tiles.slice(i, i + 3)));
  // Records first (what this screen is for), then the waiting claims as one compact row, then the badges.
  return { top: await back(tp, L, bt('aw.title')), body: colN({ gap: 12, p: [6, 16, 120, 16] },
    cards.length ? tx(bt('aw.records'), 20, L.text, { wt: 900 }) : null,
    cards.length ? row({ id: 'hs:records', hs: true, w: innerWidth, dx: -16, p: [2, 16, 8, 16], gap: 10, jc: 's', al: 's' }, ...cards) : null,
    ...claimRows,
    tx(t('bd.badges'), 20, L.text, { wt: 900 }),
    colN({ gap: 18 }, ...grid),
    await import('./monthCard').then((m) => m.monthShelf(tp, L)).catch(() => null)) };
}

/** The golden mushaf: the 30 juz as books on two shelves, each spine filling with gold as its pages are counted. */
function goldenShelf(tp: Taps, L: Look): N {
  const last = pageLast();
  const start = (j: number) => (j === 1 ? 1 : 20 * (j - 1) + 2);
  const end = (j: number) => (j === 30 ? 604 : start(j + 1) - 1);
  const SPINE = [['#ff1d5a4a', '#ff24735f'], ['#ff6b2a2a', '#ff833535'], ['#ff3d2f6b', '#ff4c3b86']];
  let total = 0;
  const book = (j: number): N => {
    const a = start(j), b = end(j);
    let read = 0, first = 0;
    for (let p = a; p <= b; p++) { if (last[p]) read++; else if (!first) first = p; }
    total += read;
    const n = b - a + 1, hgt = 84 * (0.84 + ((j * 37) % 5) * 0.04);
    const [c0, c1] = SPINE[j % 3];
    // A leather spine in its colour with gold bands and a medallion; read pages rise up it in gold. Unread ones stay
    // in their leather, dimmer, so the case is always full.
    const band = read ? '#ffffd76a' : '#80d9a520';
    return colN({ k: `bk${j}`, grow: 1, h: Math.round(hgt), r: [4, 4, 2, 2], clip: true, jc: 'e', al: 'c', label: fe('gs.book', { j, n: read, of: n }),
      g: { a: 90, s: [[0, c0], [0.5, c1], [1, c0]] }, op: read ? 1 : 0.72, edge: [2, '#59000000'],
      tap: tp.on(() => { haptic(6); void import('../../ui/tabs').then((m) => m.goMushaf(`page:${first || a}`)); }) },
      read ? colN({ abs: [null, 0, 0, 0], h: Math.round(hgt * read / n), g: { a: 90, s: [[0, '#ffb8860b'], [0.4, '#ffffd76a'], [0.6, '#fff2b632'], [1, '#ffa87a0a']] } }) : null,
      colN({ abs: [7, 2, null, 2], h: 2, bg: band }), colN({ abs: [11, 2, null, 2], h: 1.5, bg: band }),
      row({ abs: [Math.round(hgt * 0.36), 0, null, 0], jc: 'c' }, colN({ w: 7, h: 7, r: 3.5, bg: band })),
      colN({ abs: [null, 2, 20, 2], h: 1.5, bg: band }),
      colN({ abs: [null, 0, 5, 0], al: 'c' }, tx(String(j), 10, read ? '#ffffffff' : '#d9ffe7b8', { wt: 900 })));
  };
  const shelfRow = (from: number) => colN({ gap: 0 },
    row({ gap: 3, al: 'e', h: 88, p: [0, 6, 0, 6] }, ...Array.from({ length: 15 }, (_, i) => book(from + i))),
    colN({ h: 10, r: 3, g: { a: 180, s: [[0, '#ffa0703f'], [1, '#ff7a5233']] }, edge: [4, '#ff4a2f1b'] }));
  const rows = [shelfRow(1), shelfRow(16)];
  return card(L, { k: 'shelf', gap: 10 },
    row({ gap: 8 }, tx(fe('gs.title'), 17, L.text, { wt: 900, grow: 1 }), tx(`${total} / 604`, 15, '#ffb8860b', { wt: 900 })),
    colN({ gap: 14, p: [14, 10, 12, 10], r: 16, g: { a: 180, s: [[0, '#ff3a2414'], [0.5, '#ff5b3a22'], [1, '#ff3a2414']] }, bd: [5, '#ff7a5233'], edge: [5, '#ff2a190d'] }, ...rows),
    tx(total >= 604 ? fe('gs.done') : fe('gs.sub'), 12, L.muted, { wt: 600 }));
}

async function libraryPage(tp: Taps, L: Look): Promise<Built> {
  const meta = await loadMeta();
  const bms = bookmarks();
  const recent = recentPages().slice(0, 6);
  const dr = await import('../../data/drafts');
  const list = (await dr.listDrafts().catch(() => [])).slice(0, 8);
  const go = (hash: string) => tp.on(() => { location.hash = hash; });
  // `.lib-reel`: a 9:16 picture (#1d2a26 until it has one) with a soft edge, its reference under it; none yet: the coral
  // dashed "＋ Choose ayat" tile (`.lib-new`).
  const reels = await Promise.all(list.map(async (d) => {
    let k = '';
    if (d.thumb) { const u = URL.createObjectURL(d.thumb); k = await imageArt(u, 96, 171).finally(() => URL.revokeObjectURL(u)); }
    return colN({ k: `rl:${d.id}`, w: 96, gap: 6, tap: go(dr.draftHash(d.project, d.id)) },
      colN({ w: 96, h: 171, r: 14, clip: true, bg: '#ff1d2a26', edge: [3, '#22000000'] }, k ? img(k, 96, 171) : null),
      tx(uiRef(meta[d.project.surah - 1] as SurahMeta, d.project.from, d.project.to), 12.5, L.text, { wt: 700, ln: 2, lh: 16 }));
  }));
  if (!reels.length) {
    const plusK = await iconArt('plus', 28, '#ffff6b4a');
    reels.push(colN({ k: 'rl:new', w: 96, gap: 6, tap: tp.on(() => void import('../../ui/ayahPicker').then((m) => m.openAyahPicker())) },
      colN({ w: 96, h: 171, r: 14, al: 'c', jc: 'c', bg: mix('#ffff6b4a', L.card, 0.16), bd: [2, '#77ff6b4a'], edge: [3, '#22000000'] }, img(plusK, 28)),
      tx(t('dr.choose'), 12.5, L.text, { wt: 700, ln: 2, lh: 16 })));
  }
  const bySurah = new Map<number, typeof bms>();
  for (const b of bms) bySurah.set(b.s, [...(bySurah.get(b.s) ?? []), b]);
  const [filmK, bookK, bmK] = await Promise.all([iconArt('film', 20, L.text), iconArt('book', 20, L.text), iconArt('bookmark', 20, L.text)]);
  const h2 = (k: string, s2: string) => row({ gap: 8, al: 'c', grow: 1 }, img(k, 20), tx(s2, tok('fs-h2', 'n') || 20, L.text, { wt: 900, ln: 1 }));
  const hs = (id: string, kids: N[]) => row({ id, hs: true, w: innerWidth - 32, dx: -16, p: [4, 18, 12, 18], gap: 10, jc: 's', al: 's' }, ...kids);
  // `.lib-page`: a paper card (the page's paper colour, dark ink), centred: the page number, the surah in Arabic, the reference.
  const paper = '#fffbf6ea', ink = '#ff2b2418';
  return { top: await back(tp, L, mpt('mp.lib')), body: colN({ p: [6, 16, 120, 16] }, meCard(L, { gap: 10 },
    row({ gap: 8, al: 'c' }, h2(filmK, t('lib.reels')), chip(L, t('lib.all'), go('#/drafts'))),
    hs('hs:libr', reels),
    recent.length ? h2(bookK, t('lib.lastRead')) : null,
    recent.length ? hs('hs:libp', recent.map((r, i) => colN({ k: `rp${i}`, w: 104, gap: 6, p: [10, 10, 10, 10], r: 12, al: 'c', bg: paper, bd: [1, '#0f000000'], edge: [3, '#14000000'], tap: go(`#/s/${r.s}/${r.a}`) },
      tx(String(r.page), 26, ink, { wt: 900, ta: 'c', lh: 26 }), tx((meta[r.s - 1] as SurahMeta).ar, 17, ink, { f: 'q', rtl: true, ta: 'c', ln: 1 }),
      tx(uiRef(meta[r.s - 1] as SurahMeta, r.a, r.a), 12.5, ink, { wt: 700, ln: 2, ta: 'c', lh: 16 })))) : null,
    bms.length ? h2(bmK, t('menu.bookmarks')) : null,
    ...[...bySurah].map(([s2, l]) => colN({ k: `bm:${s2}`, gap: 6, p: [6, 0, 10, 0] }, tx(surahName(meta[s2 - 1] as SurahMeta), 16, L.text, { wt: 800 }),
      row({ gap: 6, wrap: true }, ...l.map((b) => chip(L, `${b.s}:${b.a}`, go(`#/s/${b.s}/${b.a}`)))))))) };
}

async function prayerPage(tp: Taps, L: Look): Promise<Built> {
  const ps = prayerSettings();
  const timeFmt = new Intl.DateTimeFormat(locale(), { hour: 'numeric', minute: '2-digit' });
  const top = await back(tp, L, mpt('mp.prayer'));
  const locate = chip(L, ps.lat === null ? t('pr.setLocation') : t('pr.update'), tp.on(async () => {
    toast(t('pr.finding'));
    const r = await locatePrayer(); if (!r.ok) toast(t(`pr.fail.${r.why}` as Key)); scr?.paint();
  }), ps.lat === null);
  // The sky of the hour (Me's own sky picture: clouds, hills, the masjid at night) behind the prayer that comes next.
  const sky = await skyNow();
  const SW = Math.max(280, Math.min(innerWidth, 720) - 32), SH = 200;
  const skyK = await drawn(`prsky:${sky}:${SW}`, () => { const e = document.createElement('section'); e.className = `me-hero compact sky-${sky}`; e.style.cssText = `margin:0;padding:0;width:${SW}px;height:${SH}px;box-shadow:none;border-radius:0`; return e; }, SW, SH);
  const bb = cssBox('primary brand-btn');
  if (ps.lat === null) {
    const pinK = await iconArt('mosque', 40, '#ffffffff');
    return { top, body: colN({ gap: 14, p: [6, 16, 120, 16] },
      colN({ k: 'sky', h: SH, r: 24, clip: true, al: 'c', jc: 'c', edge: [5, '#33000000'] }, img(skyK, SW, SH, { abs: [0, 0, 0, 0] }),
        colN({ w: 76, h: 76, r: 38, al: 'c', jc: 'c', bg: '#33ffffff', bd: [2, '#59ffffff'] }, img(pinK, 40))),
      card(L, { k: 'set', gap: 12, p: [18, 18, 18, 18] }, tx(t('pr.title'), 20, L.text, { wt: 900 }),
        tx(t('pr.locHelp'), 14, L.muted, { wt: 500 }),
        colN({ ...bb, minH: 50, p: [13, 18, 13, 18], r: bb.r ?? 16, al: 'c', jc: 'c', label: t('pr.setLocation'), tap: tp.on(async () => {
          toast(t('pr.finding'));
          const r = await locatePrayer(); if (!r.ok) toast(t(`pr.fail.${r.why}` as Key)); scr?.paint();
        }) }, tx(t('pr.setLocation'), 17, '#ffffffff', { wt: 900 })),
        row({ jc: 'c' }, chip(L, t('me.settings'), tp.on(() => { location.hash = '#/me/settings/prayer'; }))))) };
  }
  const times = (await prayerDay(new Date(), ps))!;
  const now = Date.now();
  let next = times.findIndex((x, i) => i !== 1 && x.getTime() > now);
  const tomorrow = next < 0 ? (await prayerDay(new Date(Date.now() + 86_400_000), ps))![0] : null;
  const nextAt = tomorrow ?? times[next];
  if (next < 0) next = 0;
  const mins = Math.max(0, Math.round((nextAt.getTime() - now) / 60_000));
  const { anyAlert } = await import('../../ui/prayerAlerts');
  // Each prayer its own picture and colour: the dawn, the sun's way across the sky, then the night.
  const PI: [string, string][] = [['crescent', '#ff6c5ce7'], ['sun', '#ffff9a3c'], ['sun', '#ffe9a514'], ['sun', '#fff59f00'], ['sun', '#ffff6b4a'], ['moon', '#ff4c5fd5']];
  const icons = await Promise.all(PI.map(([n, c]) => iconArt(n, 22, c)));
  const nextName = t(`pr.${PRAYERS[next]}` as Key);
  return { top, body: colN({ gap: 12, p: [6, 16, 120, 16] },
    colN({ k: 'next', h: SH, r: 24, clip: true, p: [18, 18, 18, 18], jc: 'e', gap: 2, edge: [5, '#33000000'] },
      img(skyK, SW, SH, { abs: [0, 0, 0, 0] }),
      colN({ abs: [null, 0, 0, 0], h: 120, g: { a: 180, s: [[0, '#00000000'], [1, '#99000000']] } }),
      tx(nextName, 34, '#ffffffff', { wt: 900, ln: 1 }),
      row({ gap: 10, al: 'c' }, tx(timeFmt.format(nextAt), 20, '#ffffffff', { wt: 800 }),
        row({ p: [4, 10, 4, 10], r: 99, fit: true, bg: '#40ffffff' }, tx(minutes(mins * 60), 13, '#ffffffff', { wt: 900 })))),
    card(L, { k: 'list', gap: 6, p: [10, 10, 10, 10] }, ...times.map((x, i) => {
      const on = i === next && !tomorrow, past = !on && x.getTime() < now;
      const [, c] = PI[i];
      return row({ k: `p${i}`, gap: 12, p: [10, 10, 10, 10], r: 14, bg: on ? mix(c, L.card, 0.14) : undefined, bd: on ? [2, mix(c, L.card, 0.5)] : undefined, edge: on ? [4, mix(c, L.card, 0.55)] : undefined, op: past ? 0.55 : i === 1 ? 0.8 : 1 },
        colN({ w: 38, h: 38, r: 12, al: 'c', jc: 'c', bg: mix(c, L.card, 0.15) }, img(icons[i], 22)),
        tx(t(`pr.${PRAYERS[i]}` as Key), 17, on ? mix(c, L.text, 0.45) : L.text, { wt: on ? 900 : 800, grow: 1 }),
        tx(timeFmt.format(x), 17, on ? mix(c, L.text, 0.45) : L.text, { wt: 900 }));
    })),
    row({ gap: 8, wrap: true }, chip(L, t(anyAlert() ? 'pa.on' : 'pa.short'), tp.on(() => { location.hash = '#/me/settings/pa'; }), anyAlert()), locate),
    tx(t('pr.privacy'), 12, L.muted, { wt: 600 })) };
}

/** #/me/wardrobe: new earned pieces waiting in a chest (opened with the chest moment), then the way into the
 *  builder's wardrobe. */
async function wardrobePage(tp: Taps, L: Look): Promise<Built> {
  const warm = warming; // read before the first await: set only while warmWardrobe starts it
  const top = await back(tp, L, mpt('mp.wardrobe'));
  const { earnedPieces, grantPiece } = await import('../../data/wardrobe');
  const { WEIGHT, pieceArt } = await import('../../ui/wardrobeCard');
  const { WARDROBE } = await import('../../ui/figure');
  const { rt } = await import('../../i18n/ranks');
  const ids = earnedPieces();
  const dress = tp.on(() => void import('../../ui/figureBuilder').then((b) => {
    let code: string | null = null;
    try { code = localStorage.getItem('rankFigure') || null; } catch { /* ignore */ }
    b.openBuilder({ figure: code, wins: 0 }, () => scr?.paint(), 'wardrobe');
  }));
  let waiting: N | null = null;
  let openChest: string | null = null;
  if (ids.length) {
    const best = ids.reduce((m, id) => Math.max(m, WEIGHT[WARDROBE[id].r]), 0);
    const { chestArt, chestTier } = await import('../../ui/chest');
    const chestK = await drawnLater(`wd-chest:${best}`, () => chestArt(chestTier(best)), 96, 92);
    const peeks = await Promise.all(ids.slice(0, 3).map((id) => drawnLater(`wd-p:${id}`, () => pieceArt(id, 40), 40, 40)));
    const open = tp.on(async () => {
      const { howText } = await import('../../ui/howText');
      const loot = ids.map((id) => { const [slot, v] = id.split(':'); return { kind: 'item' as const, art: pieceArt(id, 56), label: `${rt(`fb.${slot}.${v}` as never)}${SEP()}${rt(`fb.r.${WARDROBE[id].r}` as never)}`, rare: ['epic', 'legendary', 'mythic'].includes(WARDROBE[id].r) }; });
      for (const id of ids) grantPiece(id);
      const { celebrate } = await import('../../ui/celebrate');
      await celebrate({ kind: 'chest', kicker: rt('fb.newKicker'), title: rt('fb.newTitle'), sub: howText(WARDROBE[ids[0]].how, ids[0]), loot }, null, best);
      scr?.paint();
    });
    openChest = open;
    waiting = card(L, { k: 'new', tap: open, label: rt('fb.newTitle') },
      row({ gap: 12 }, colN({ w: 96, h: 92 }, img(chestK, 96, 92)), colN({ grow: 1, gap: 4 }, tx(rt('fb.newTitle'), 17, L.text, { wt: 900 }),
        tx(ids.length > 1 ? rt('fb.newSub', { n: ids.length }) : rt('fb.newSub1'), 13, L.muted), row({ gap: 6 }, ...peeks.map((k) => colN({ w: 40, h: 40 }, img(k, 40)))))));
  }
  const shirtK = await iconArt('shirt', 20, L.ink);
  // The wardrobe itself: the character stands between its open cedar doors on a rail of hangers, one chunky button.
  const code = myFigureCode();
  // The character standing in the wardrobe as a picture of its own (a moving one was cut by the wardrobe's box and
  // came in late, Marwan 2026-12-05).
  const fg = code ? await import('../../ui/figure').then((m) => { const g = m.parse(code); return g ? drawnLater(`wd-me:${code}`, () => { const e = document.createElement('span'); e.style.cssText = 'display:block;width:120px;height:156px'; e.innerHTML = m.figureSvg(g, { still: true }); (e.firstElementChild as HTMLElement | null)?.setAttribute('style', 'width:100%;height:100%;display:block'); return e; }, 120, 156) : ''; }) : '';
  const wood = (a: string, b: string): Partial<N> => ({ g: { a: 90, s: [[0, a], [0.5, b], [1, a]] } });
  const door = (left: boolean) => colN({ abs: [10, left ? null : 6, 10, left ? 6 : null], w: 44, r: 8, ...wood('#ff6b4423', '#ff8a5a30'), edge: [3, '#ff3f2612'], al: left ? 'e' : 's', jc: 'c', p: [0, 6, 0, 6] },
    colN({ w: 6, h: 6, r: 3, bg: '#ffffd76a' }));
  const hangers = Array.from({ length: 5 }, (_, i) => colN({ abs: [20, null, null, 70 + i * 34], w: 22, h: 30, r: [4, 4, 10, 10], bg: ['#ff12a594', '#ffff6b4a', '#ff6c5ce7', '#fff59f00', '#ff4caf2a'][i], op: 0.85 }));
  const bb = cssBox('primary brand-btn');
  const hero = colN({ k: 'robe', gap: 12, p: [16, 16, 16, 16], r: 24, bg: L.card, bd: [2, L.line], edge: [5, L.line] },
    colN({ h: 210, r: 18, clip: true, tap: dress, label: mpt('mp.wardrobeGo'), ...wood('#ff3a2414', '#ff5b3a22'), edge: [4, '#ff2a190d'] },
      colN({ abs: [10, 56, 10, 56], r: 10, g: { a: 180, s: [[0, '#fff3e2c7'], [1, '#ffe2c79c']] } }),
      colN({ abs: [16, 56, null, 56], h: 4, r: 2, bg: '#ffb8860b' }),
      ...hangers,
      fg ? row({ abs: [null, 0, 6, 0], jc: 'c' }, img(fg, 120, 156)) : null,
      door(true), door(false)),
    tx(mpt('mp.wardrobeText'), 15, L.muted, { lh: 22, ta: 'c' }),
    colN({ ...bb, minH: 50, p: [13, 18, 13, 18], r: bb.r ?? 16, al: 'c', jc: 'c', tap: dress, label: mpt('mp.wardrobeGo') },
      row({ gap: 8, fit: true }, img(shirtK, 20), tx(mpt('mp.wardrobeGo'), 17, '#ffffffff', { wt: 900 }))));
  // The living costumes have their own collection: its door sits right under the wardrobe (owner 2026-12-26).
  const csDoor = warm ? null : await import('./costumes').then((m) => m.costumeDoor(tp, L));
  return { top, body: colN({ gap: 14, p: [6, 16, 120, 16] }, waiting, hero, csDoor, ...(warm ? [] : await collection(tp, L, ids, openChest))) };
}

/** The wardrobe as a collection (owner 2026-12-24, "screens that show off and sell looks"; costume rulebook: a collection
 *  screen with grey silhouettes): how many of the pieces this character can wear are theirs, then a section for each way
 *  pieces come (streaks, league weeks, the seasons, companions and mounts) with its own "n of m". A piece that is theirs
 *  shows in colour on their own character in its rarity's frame; one still to win is its grey shape, with how it comes or
 *  a bar to it. Every tile opens the builder with that piece on (a locked one is tried on, never worn). */
let wdAllPets = false;
async function collection(tp: Taps, L: Look, waiting: string[], openChest: string | null): Promise<N[]> {
  const [{ WARDROBE, options, parse, DEFAULT }, { ANIMAL_ORDER }, { ownsPiece, streakNeed, badgeFor },
    { howText }, { rt }, { sht }] = await Promise.all([import('../../ui/figure'), import('../../ui/animals'),
    import('../../data/wardrobe'), import('../../ui/howText'), import('../../i18n/ranks'), import('../../i18n/shop')]);
  const code = myFigureCode();
  const me = parse(code) ?? { ...DEFAULT };
  const RC: Record<string, string> = { cute: '#ffff7eb6', rare: '#ff3d8bfd', epic: '#ff8b5cf6', legendary: '#ffe6a100', mythic: '#ffe0458f' };
  const ORDER = ['mythic', 'legendary', 'epic', 'rare', 'cute'];
  // Pieces this body can wear, never the Devoted looks (shown only once Devoted can be had).
  const fits = (id: string) => { const [sl, v] = id.split(':'); return WARDROBE[id].how !== 'devoted' && options(sl as never, me).includes(Number(v)); };
  const ids = Object.keys(WARDROBE).filter(fits);
  // Earned and waiting in the chest counts as theirs (it shows in colour with New, and opens the chest).
  const isNew = (id: string) => waiting.includes(id) && !ownsPiece(id);
  const mine = (id: string) => ownsPiece(id) || isNew(id);
  const best = streak().best;
  const bstates = new Map(badgeStates().map((b) => [b.def.id, b]));
  const progress = (id: string): [number, number] | null => {
    const how = WARDROBE[id].how, need = streakNeed(how);
    if (need) return [Math.min(best, need), need];
    const b = badgeFor(how), st = b ? bstates.get(b) : undefined;
    return st ? [Math.min(st.have, st.def.need), st.def.need] : null;
  };
  const W = Math.min(innerWidth, 720) - 32, cw = Math.floor((W - 16) / 3), A = Math.min(cw - 16, 96);
  // The picture (pieceArt.ts): an animal alone and large, a background as the disc behind the bust, anything worn on
  // the user's own character. Still to win: the same picture in grey.
  const drawPiece = await (await import('./pieceArt')).pieceArts();
  const art = (id: string, locked: boolean): HTMLElement => drawPiece(me, id, A, { locked, dark: L.dark });
  const lockK = await iconArt('lock', 13, '#ffffffff');
  const name = (id: string) => { const [sl, v] = id.split(':'); return rt(`fb.${sl}.${v}` as never); };
  const dress = (id: string) => tp.on(() => {
    haptic(6);
    void import('../../ui/figureBuilder').then((b) => b.openBuilder({ figure: code || null, wins: 0 }, () => scr?.paint(), 'wardrobe', id));
  });
  const tile = (shared: boolean) => async (id: string): Promise<N> => {
    const p = WARDROBE[id], own = mine(id), fresh = isNew(id), c = RC[p.r] ?? L.accent, nm = name(id);
    const k = await drawnLater(`wd2:${id}:${own ? 1 : 0}:${L.dark ? 1 : 0}:${A}:${code}`, () => art(id, !own), A, A);
    const pr = own ? null : progress(id);
    // The rarity in its colour; a piece still to win: the bar to it, or how it comes (said once under the section's
    // title when every piece there comes the same way).
    const sub = own || (shared && !pr) ? tx(rt(`fb.r.${p.r}` as never), 11.5, own ? mix(c, L.text, L.dark ? 0.15 : 0.35) : L.muted, { wt: 900, ta: 'c', ln: 1 })
      : pr ? colN({ gap: 4, self: 's', p: [0, 4, 0, 4] }, bar(L, pr[0] / pr[1], c, 7), tx(sht('sh.of', { n: pr[0], m: pr[1] }), 11, L.muted, { wt: 800, ta: 'c' }))
        : tx(howText(p.how, id), 11, L.muted, { wt: 700, ta: 'c', ln: 3 });
    return colN({ k: `wt:${id}`, w: cw, al: 'c', gap: 4, p: [10, 4, 10, 4], r: 18, tap: fresh && openChest ? openChest : dress(id), label: `${nm}, ${own ? rt(`fb.r.${p.r}` as never) : howText(p.how, id)}`,
      bg: own ? mix(c, L.card, L.dark ? 0.16 : 0.1) : L.card, bd: [1.5, own ? mix(c, L.card, 0.5) : L.line], edge: [4, own ? mix(c, L.card, 0.6) : L.line] },
      colN({ w: A, h: A }, img(k, A, A),
        own ? null : colN({ abs: [null, -2, -2, null], w: 24, h: 24, r: 12, bg: alpha(L.text, L.dark ? 0.35 : 0.45), al: 'c', jc: 'c' }, img(lockK, 13)),
        fresh ? row({ abs: [-4, null, null, -4], p: [2, 8, 2, 8], r: 99, fit: true, bg: c, edge: [2, mix(c, '#ff000000', 0.75)] }, tx(nt('nt.new').toUpperCase(), 10, '#ffffffff', { wt: 900 })) : null),
      tx(nm, 13, own ? L.text : L.muted, { wt: 900, ta: 'c', ln: 2 }), sub);
  };
  const grid = (list: N[], k: string) => {
    const rows: N[] = [];
    for (let i = 0; i < list.length; i += 3) { const r = list.slice(i, i + 3); while (r.length < 3) r.push(colN({ w: cw })); rows.push(row({ k: `${k}${i}`, gap: 8, al: 'x' }, ...r)); }
    return colN({ gap: 8 }, ...rows);
  };
  const ofHere = (n: number, m: number) => (dir() === 'rtl' ? '\u200f' : '') + bt('aw.of', { n, m });
  const section = async (k: string, title: string, list: string[], cap = 0): Promise<N | null> => {
    if (!list.length) return null;
    const got = list.filter(mine).length;
    const hows = new Set(list.map((id) => WARDROBE[id].how)), shared = hows.size === 1 && !list.some((id) => progress(id));
    const shown = cap && !wdAllPets && list.length > cap ? list.slice(0, cap) : list;
    const more = shown.length < list.length || (cap && wdAllPets && list.length > cap)
      ? chip(L, wdAllPets ? mpt('mp.wdLess') : mpt('mp.wdMore', { n: list.length }), tp.on(() => { wdAllPets = !wdAllPets; haptic(4); scr?.paint(); }), false, { self: 'c' }) : null;
    return colN({ k: `ws:${k}`, gap: 10 },
      row({ al: 'c', gap: 8 }, tx(title, 20, L.text, { wt: 900, grow: 1 }), tx(ofHere(got, list.length), 14, got === list.length ? L.accent : L.muted, { wt: 800 })),
      shared ? tx(howText(list[0] ? WARDROBE[list[0]].how : '', list[0]), 13, L.muted, { wt: 700, p: [-6, 0, 0, 0] }) : null,
      grid(await Promise.all(shown.map(tile(shared))), `wg:${k}:`), more);
  };
  // Theirs first in each section, then the rest in their own order (rarest last: the one to chase).
  const byOwn = (l: string[]) => [...l.filter(mine), ...l.filter((id) => !mine(id))];
  const STREAKS = ['s7', 's30', 's100', 's365'], SEASONS = ['jumuah', 'ramadan', 'ten', 'qadr', 'fitr', 'hajj', 'adha'];
  const streaks = ids.filter((id) => STREAKS.includes(WARDROBE[id].how)).sort((a, b) => STREAKS.indexOf(WARDROBE[a].how) - STREAKS.indexOf(WARDROBE[b].how));
  const weeks = byOwn(ids.filter((id) => WARDROBE[id].how === 'week').sort((a, b) => ORDER.indexOf(WARDROBE[b].r) - ORDER.indexOf(WARDROBE[a].r)));
  const seasons = byOwn(ids.filter((id) => SEASONS.includes(WARDROBE[id].how)).sort((a, b) => SEASONS.indexOf(WARDROBE[a].how) - SEASONS.indexOf(WARDROBE[b].how)));
  const early = new Set([...streaks, ...weeks, ...seasons]);
  const pets = byOwn(ANIMAL_ORDER.map((n) => `pet:${n}`).filter((id) => ids.includes(id) && !early.has(id)));
  const placed = new Set([...streaks, ...weeks, ...seasons, ...pets]);
  const rest = byOwn(ids.filter((id) => !placed.has(id)));
  // The whole collection at the top: how many are theirs, a bar, and the count by rarity.
  const total = ids.length, got = ids.filter(mine).length;
  // The piece closest to theirs (goal gradient): its name and the bar to it.
  const next = ids.filter((id) => !mine(id)).map((id) => [id, progress(id)] as const).filter(([, p]) => p && p[0] < p[1])
    .sort((a, b) => b[1]![0] / b[1]![1] - a[1]![0] / a[1]![1])[0];
  const nextK = next ? await drawnLater(`wd2:${next[0]}:0:${L.dark ? 1 : 0}:${A}:${code}`, () => art(next[0], true), A, A) : '';
  const head = card(L, { k: 'wd-all', gap: 10, label: `${mpt('mp.wdAll')} ${ofHere(got, total)}` },
    row({ al: 'e', gap: 8 }, tx(mpt('mp.wdAll'), 17, L.text, { wt: 900, grow: 1 }), tx(ofHere(got, total), 15, L.muted, { wt: 800 })),
    bar(L, got / Math.max(1, total), L.accent, 12),
    next ? row({ k: 'wd-next', gap: 10, al: 'c', p: [4, 0, 0, 0], tap: dress(next[0]), label: `${mpt('mp.wdNext', { name: name(next[0]) })} ${sht('sh.of', { n: next[1]![0], m: next[1]![1] })}` },
      colN({ w: 44, h: 44, r: 12, bg: L.soft, al: 'c', jc: 'c', clip: true }, img(nextK, 44, 44)),
      colN({ grow: 1, gap: 5 }, tx(mpt('mp.wdNext', { name: name(next[0]) }), 14, L.text, { wt: 800, ln: 1 }),
        row({ gap: 8, al: 'c' }, colN({ grow: 1 }, bar(L, next[1]![0] / next[1]![1], RC[WARDROBE[next[0]].r] ?? L.accent, 8)),
          tx(sht('sh.of', { n: next[1]![0], m: next[1]![1] }), 12, L.muted, { wt: 800 })))) : null,
    waiting.length || next ? null : tx(rt('fb.wardrobeSub'), 13, L.muted, { lh: 19 }));
  return [head, ...(await Promise.all([
    section('streak', mpt('mp.wdStreak'), streaks),
    section('week', mpt('mp.wdWeek'), weeks),
    section('season', sht('sh.c.season'), seasons),
    section('pets', mpt('mp.wdPets'), pets, 9),
    section('more', rt('fb.tab.wardrobe'), rest),
  ])).filter((x): x is N => !!x)];
}

let scr: { paint(): void } | null = null;
/** The wardrobe's top drawn ahead while idle (opened from the profile at once); its collection's many pieces are drawn
 *  when it opens, so a slow phone is not kept busy for a screen it may never open. */
let warming = false;
export function warmWardrobe(L: Look) { warming = true; const p = wardrobePage(new Taps(), L); warming = false; void p.catch(() => {}); }
const PAGES: Record<string, (tp: Taps, L: Look) => Promise<Built>> = { streak: streakPage, level: levelPage, stats: statsPage, badges: badgesPage, library: libraryPage, prayer: prayerPage,
  wardrobe: wardrobePage,
  room: (tp, L) => import('./room').then((m) => m.roomPage(tp, L, () => scr?.paint())) };
export const PAGE_KEYS = Object.keys(PAGES);
export function mountPage(root: HTMLElement, page: string): () => void {
  const s = surface(`me-${page}`, root, PAGES[page], ['journey-changed', 'goals-changed', 'sync-arrived', 'theme-changed', 'rank-cache', 'my-look', 'prayer-changed']);
  scr = s;
  return () => { if (scr === s) scr = null; s.gone(); };
}
export { look };
