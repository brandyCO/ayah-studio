// The Goals tab built by the phone (docs/native.md): the streak as a short sky with the user's character, Today's hifz,
// prizes waiting, the next step, today's and this week's goals with their chests, Friday's Al-Kahf and the day's du'a
// lanterns. Everything from the app's own data (journey, goals, garden, path); taps call the same functions the web
// Goals tab calls (src/data/goalActions.ts). No web screen is built under it.
import { colN, row, type N } from '../nativeUi';
import '../../ui/me.css';
import { cssBox, cssText } from '../tokens';
import { meCard, Taps, alpha, bar, card, chip, drawn, iconArt, imageArt, img, look, mix, surface, svgArt, topBar, iconBtn, lightChipN, tx, type Built, type Look } from './base';
import { streak, todayRec, goalClaimed, pageReadSince, lightOn, stats } from '../../data/journey';
import { LANTERNS, needsPace, todayGoals, weekGoals, weekClaimed, weekAllId, resetsAt, lightFor, choosePace, ALL_LIGHT, WEEK_ALL_LIGHT, PACES, type GoalProgress, type Pace } from '../../data/goals';
import { KAHF_LIGHT, KAHF_PAGES, isFriday } from '../../data/friday';
import { badgeStates, badgeDone } from '../../data/badges';
import { BADGE_LIGHT } from '../../data/goals';
import { claimBadgeMoment, claimDayChest, claimGoalChest, claimKahfChest, claimWeekChest, goFor, openDuaSession } from '../../data/goalActions';
import { prayerDay } from '../../data/prayer';
import { wallet } from '../../data/garden';
import { unreadCount } from '../../data/notifs';
import { reviewSteps, pathOrder, pathPosition, pathStart, pathChunk } from '../../data/learnPath';
import { practiceTarget } from '../../data/practice';
import { surahTheme } from '../../ui/surahTheme';
import { argb } from '../tokens';
import { surahJuz, tree } from '../../data/garden';
import { loadMeta, type SurahMeta } from '../../data/quran';
import { goals as goalSettings } from '../../data/goals';
import { daysText, surahName, t, type Key } from '../../i18n';
import { fe } from '../../i18n/front';
import { lt } from '../../i18n/learn';
import { mpt } from '../../i18n/mePages';
import { nt } from '../../i18n/notifs';
import { badgeName, tierName } from '../../i18n/badges';
import { goalLabel, goalText } from '../../ui/goalName';
import { myFigureCode } from '../../ui/actor';
import { haptic } from '../../ui/dom';
import { dayKey } from '../../data/readLog';

export const SID = 'goals';
type Sky = 'wake' | 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha' | 'sleep';
/** The streak card's skies (me.css), top → bottom, and the hills' two shades. */
const SKY: Record<Sky, { g: [string, string, string]; hill: [string, string] }> = {
  wake: { g: ['#ff0e1538', '#ff1f2d63', '#ff3f6aa8'], hill: ['#26326a', '#151a40'] },
  fajr: { g: ['#ff4b3f80', '#ffb28bb7', '#fff6c3c8'], hill: ['#a08cc0', '#62568e'] },
  dhuhr: { g: ['#ff2f86de', '#ff4fa8ec', '#ff8fd0f7'], hill: ['#7cc0ec', '#4b97cf'] },
  asr: { g: ['#ffd88a3c', '#ffeeb15a', '#ffffe2a0'], hill: ['#d3bd8e', '#9a8460'] },
  maghrib: { g: ['#ff3b1f58', '#ffb04a6b', '#ffff9a5c'], hill: ['#8a3f6e', '#4a2550'] },
  isha: { g: ['#ff120f33', '#ff2a2260', '#ff7a4a8e'], hill: ['#3a3473', '#1e1a46'] },
  sleep: { g: ['#ff05071c', '#ff0d1135', '#ff1b1f4a'], hill: ['#1e2450', '#0f122e'] },
};
async function skyNow(): Promise<Sky> {
  const now = new Date(), hr = now.getHours() + now.getMinutes() / 60;
  let sky: Sky = hr >= 3 && hr < 5 ? 'wake' : hr >= 5 && hr < 7 ? 'fajr' : hr >= 7 && hr < 15 ? 'dhuhr'
    : hr >= 15 && hr < 17.5 ? 'asr' : hr >= 17.5 && hr < 19 ? 'maghrib' : hr >= 19 && hr < 22 ? 'isha' : 'sleep';
  try {
    const p = await prayerDay(now);
    if (p) {
      const at = now.getTime(), M = 60_000, [fajr, sunrise, , asr, maghrib, isha] = p.map((d) => d.getTime());
      sky = at >= fajr - 120 * M && at < fajr ? 'wake' : at >= fajr && at < sunrise + 30 * M ? 'fajr' : at >= sunrise && at < asr ? 'dhuhr'
        : at >= asr && at < maghrib - 25 * M ? 'asr' : at >= maghrib - 25 * M && at < isha ? 'maghrib' : at >= isha && at < isha + 150 * M ? 'isha' : 'sleep';
    }
  } catch { /* by the hour */ }
  return sky;
}
const STAR = '<path d="M12 2.5l2.8 6.1 6.7.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.7-.8z" fill="currentColor"/>';
const LANTERN = '<path d="M9 3h6M12 3v2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><rect x="6" y="5" width="12" height="15" rx="5" fill="currentColor"/><path d="M9 21h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>';

let goalTab: 'day' | 'week' = (() => { try { return localStorage.getItem('meGoalTab') === 'week' ? 'week' : 'day'; } catch { return 'day'; } })();

/** Mounts the Goals tab on the phone for the route's (empty) screen element. */
export function mount(root: HTMLElement): () => void {
  const scr = surface(SID, root, build, ['journey-changed', 'goals-changed', 'garden-changed', 'sync-arrived', 'theme-changed', 'notifs-changed', 'rank-cache', 'weekgift-changed', 'prayer-changed', 'my-look']);
  const tick = window.setInterval(() => scr.paint(), 30_000);
  return () => { clearInterval(tick); scr.gone(); };
}

async function build(tp: Taps, L: Look): Promise<Built> {
  const go = (hash: string) => tp.on(() => { haptic(6); location.hash = hash; });
  // —— top bar: the title, Light to spend, the bell ——
  const [starK, bellK] = await Promise.all([svgArt('star16', STAR, 16, 16, '#ffffc83d'), iconArt('bell', 26, L.text)]);
  const n = unreadCount();
  const top = topBar(L, t('tab.goals'),
    lightChipN(starK, wallet(), wallet() > 0 || stats('all').light > 0, tp.on(() => void import('../../ui/shop').then((m) => m.openShop())), mpt('mp.toSpend')),
    iconBtn(bellK, go('#/notifications'), n ? nt('nt.bell', { n }) : nt('nt.title'), n));

  const kids: (N | null)[] = [];
  kids.push({ ...await streakCard(tp, L), id: 'gdHero' });
  kids.push({ ...await hifzCard(tp, L), id: 'gdHifz' });
  kids.push(await seasonCard(tp, L));
  kids.push(...await waitingBadges(tp, L));
  kids.push(needsPace() ? paceCard(tp, L) : await goalsCard(tp, L));
  if (isFriday() && !needsPace()) kids.push(await kahfCard(tp, L));
  kids.push(await lanternsCard(tp, L));
  kids.push(lightCard(tp, L));
  return { top, body: colN({ gap: 14, p: [6, 16, 140, 16] }, ...kids) };
}

// —— a season's app icon while it lasts (me.css `.aic-new.aic-season`) ——
async function seasonCard(tp: Taps, L: Look): Promise<N | null> {
  const o = await (await import('../../ui/appIcons')).seasonOfferModel();
  if (!o) return null;
  const c = o.glow.slice(1), k = await imageArt(o.src, 48, 48), b = cssText('b', ['aic-txt']);
  return row({ k: 'season', gap: 12, al: 's', p: [10, 14, 10, 10], r: 16, g: { a: 120, s: [[0, `#38${c}`], [1, `#00${c}`]] }, bd: [1.5, `#8c${c}`] },
    img(k, 48, 48, { r: 12 }),
    colN({ grow: 1, gap: 2 }, tx(o.title, 16, L.text, { wt: b.wt ?? 800 }), tx(o.sub, 14, L.muted, { wt: 500 }),
      row({ gap: 6, p: [6, 0, 0, 0] },
        chip(L, o.yes, tp.on(() => void o.wear().then(() => window.dispatchEvent(new Event('goals-changed')))), true),
        chip(L, o.no, tp.on(() => { o.skip(); window.dispatchEvent(new Event('goals-changed')); })))));
}

// —— the streak, as a short sky ——
export async function streakCard(tp: Taps, L: Look): Promise<N> {
  const s = streak();
  const first = s.days === 0 && s.best === 0 && !s.lost;
  const sky = await skyNow();
  const { flame, flameTier } = await import('../../ui/flame');
  const tier = first ? flameTier(1, true) : flameTier(s.days, s.litToday);
  const theme = document.documentElement.dataset.theme ?? '';
  // The sky is the page's own card (me.css `.me-hero.compact.sky-*`: gradient, clouds, hills, sun or moon, stars) as a
  // picture, so the phone shows exactly the web's sky; the flame, week and lanterns are laid over it.
  const SW = Math.max(280, Math.round(innerWidth - 32)), SH = 168;
  const skyBox = cssBox(`me-hero compact sky-${sky}`);
  const [flK, skyK, glowK] = await Promise.all([drawn(`flame:${tier}:${theme}`, () => flame(tier, 66, true), 66, 66),
    drawn(`skyc:${sky}:${theme}:${SW}`, () => { const e = document.createElement('section'); e.className = `me-hero compact sky-${sky}`; e.style.cssText = `margin:0;padding:0;width:${SW}px;height:${SH}px;box-shadow:none;border-radius:0`; return e; }, SW, SH),
    svgArt('flame-glow', '<defs><radialGradient id="g"><stop offset="0" stop-color="rgba(255,214,140,.55)"/><stop offset="1" stop-color="rgba(255,214,140,0)"/></radialGradient></defs><circle cx="60" cy="60" r="60" fill="url(#g)"/>', 120, 120, '#ffffffff', '0 0 120 120')]);
  const list = needsPace() ? [] : todayGoals();
  const lit = list.filter((g) => g.done >= g.target).length;
  const W = '#ffffffff', dim = '#b3ffffff';
  // As `.me-dots i`: 8 px, gold with a soft glow when lit, ice when frozen, a gold ring today.
  const dot = (st: string, i: number) => colN({ k: `d${i}`, w: 8, h: 8, r: 4, bg: st === 'lit' || st === 'revived' ? '#ffffd36b' : st === 'frozen' ? '#ff8fd3ff' : st === 'today' ? undefined : '#47ffffff',
    bd: st === 'today' ? [2, '#ffffd36b'] : undefined, sh: st === 'lit' || st === 'revived' ? [0, 6, '#ccffd36b'] : undefined });
  const code = myFigureCode();
  return colN({ k: 'streak', r: 24, clip: true, p: [14, 16, 16, 16], gap: 8, minH: 150, tap: tp.on(() => { haptic(6); location.hash = '#/me/streak'; }), label: mpt('mp.stOpen'),
    g: skyBox.g ?? { a: 180, s: [[0, SKY[sky].g[0]], [1, SKY[sky].g[2]]] }, edge: skyBox.edge ?? [5, mix('#ff000000', SKY[sky].g[0], 0.35)] },
    skyK ? { t: 'i', img: skyK, abs: [0, 0, 0, 0] } : null,
    { t: 'i', img: glowK, abs: [-14, null, null, -10], w: 120, h: 120, op: s.litToday || first ? 1 : 0.5 },
    row({ gap: 12, al: 'c' },
      img(flK, 66, 66, { op: first ? 0.55 : 1, anim: first ? 'pulse' : undefined }),
      colN({ grow: 1, gap: 6 },
        first ? tx(fe('g2.title'), 18, W, { wt: 900 })
          : row({ gap: 6, al: 'e' }, tx(String(s.days), 34, W, { wt: 900, lh: 38 }), tx(t(s.days === 1 ? 'me.day' : 'me.days'), 16, dim, { wt: 800 })),
        row({ gap: 4, p: [4, 0, 0, 0] }, ...s.week.map((w, i) => dot(w.state, i))),
        list.length ? tx(t('me.lanternsLit', { n: lit, m: list.length }), 13, dim, { wt: 700 }) : null),
      code ? tp.actor('me', code, 70, 86, { self: 'e' }) : null),
    list.length ? row({ gap: 8, jc: 'c' }, ...list.map((g, i) => {
      const on = g.done >= g.target;
      return colN({ k: `l${i}`, w: 14, h: 18, r: [6, 6, 7, 7], bg: on ? '#ffffd66b' : '#40ffffff', sh: on ? [0, 10, '#ccffc83d'] : undefined });
    })) : null);
}

// The page card's icons (ui/hifzToday.ts).
const BOOK = '<path d="M2.5 6.2c3.3-1.6 6.4-1.3 8.7.7V20c-2.3-1.7-5.4-2-8.7-.6z" fill="currentColor"/><path d="M21.5 6.2c-3.3-1.6-6.4-1.3-8.7.7V20c2.3-1.7 5.4-2 8.7-.6z" fill="currentColor" opacity=".8"/>';
const PAGE = '<rect x="5" y="3" width="14" height="18" rx="2.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>';
const MIC = '<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>';
const CHECK = '<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>';
// —— Today's hifz ——
async function hifzCard(tp: Taps, L: Look): Promise<N> {
  const [meta, juzOf] = await Promise.all([loadMeta(), surahJuz()]);
  const { hifzAt } = await import('../../data/garden');
  const rows: N[] = [];
  // As the page's card (hifzToday.css): chunky rows with a coloured picture tile and a filled Go button.
  const line = (k: string, ic: N | null, title: string, sub: string, hash: string, hc = '#ff17a273', he = '#ff0e7d58', tile = hc, go = true) =>
    row({ k, gap: 12, p: [10, 12, 10, 12], r: 18, bg: L.card, bd: [2, L.line], edge: [4, L.line], tap: tp.on(() => { haptic(); location.hash = hash; }), label: title },
      colN({ w: 50, h: 50, r: 16, al: 'c', jc: 'c', bg: tile, edge: tile === hc ? [4, '#1f000000'] : undefined }, ic),
      colN({ grow: 1, gap: 2 }, tx(title, 16, L.text, { wt: 900, ln: 2 }), tx(sub, 13, L.muted, { wt: 700, ln: 1 })),
      go ? colN({ fit: true, p: [8, 14, 8, 14], r: 12, bg: hc, edge: [3, he] }, tx(lt('learn.ht.go'), 14, '#ffffffff', { wt: 900, ls: 0.42 })) : null);
  const { hifzBadge } = await import('../../ui/hifzBadge');
  for (const tr of reviewSteps().slice(0, 3)) {
    const m = meta[tr.s - 1], tt = tree(tr.s) ?? tr, hz = hifzAt(tt), tier = hz?.tier ?? 0, st = hz ? 'due' : 'locked';
    const k = await drawn(`hz:${tr.s}:${tier}:${st}:46`, () => hifzBadge(tr.s, tier, 46, st), 46, 46);
    rows.push(line(`r${tr.s}`, img(k, 46), lt('learn.reviewOf', { name: surahName(m) }), lt(hz ? 'learn.ht.reviewSub' : 'learn.ht.keepSub'), `#/learn/${tr.s}`, '#ff2f9be8', '#ff1d76b8', mix('#ff2f9be8', L.card, 0.14)));
  }
  const ord = pathOrder(pathStart(), juzOf), pos = pathPosition(ord);
  const W24 = (key: string, d: string) => svgArt(`ht:${key}`, d, 24, 24, '#ffffffff');
  const [book, mic, page, check] = await Promise.all([W24('book', BOOK), W24('mic', MIC), W24('page', PAGE), W24('check', CHECK)]);
  if (pos < ord.length) {
    const s = ord[pos], m: SurahMeta = meta[s - 1], tr = tree(s), learned = tr?.learned ?? 0;
    const th = surahTheme(s), hc = argb(th.c), he = argb(th.e);
    if (learned >= m.ayahs) rows.push(line(`n${s}`, img(mic, 24), lt('learn.ht.tasmi'), surahName(m), `#/learn/${s}`, hc, he));
    else {
      const chunk = tr?.chunk ?? pathChunk();
      const a = learned + 1, b = typeof chunk === 'number' ? Math.min(m.ayahs, learned + chunk) : 0;
      const ref = b > a ? lt('learn.stepAyat', { a, b }) : b === a ? lt('learn.stepAyah', { a }) : lt('learn.ht.from', { a });
      rows.push(line(`n${s}`, img(book, 24), lt('learn.ht.new'), `${surahName(m)} · ${ref}`, `#/learn/${s}`, hc, he));
    }
  }
  const pr = practiceTarget();
  if (pr?.kind === 'page') rows.push(line('page', img(page, 24), lt('learn.ht.page'), lt('learn.ht.pageSub', { p: pr.p }), pr.href, '#ff12a594', '#ff0a7568'));
  const doneRow = rows.length ? null : line('done', img(check, 24), lt('learn.ht.done'), lt('learn.ht.doneSub'), '#/learn', '#ff4caf2a', '#ff3b8f1f', '#ff4caf2a', false);
  const target = goalSettings().lessons, done = todayRec().ls ?? 0;
  const f = target ? Math.min(1, done / target) : 0, met = !!target && done >= target, C = 2 * Math.PI * 16;
  const ring = await svgArt(`htring:${Math.round(f * 100)}:${met}`, `<circle cx="18" cy="18" r="16" fill="${met ? '#4caf2a' : 'none'}" stroke="rgba(76,175,42,.18)" stroke-width="4"/>`
    + (met ? '' : `<circle cx="18" cy="18" r="16" fill="none" stroke="#4caf2a" stroke-width="4" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - f)}" transform="rotate(-90 18 18)"/>`), 40, 40, '#ff4caf2a', '0 0 36 36');
  const [tgt, arrow] = await Promise.all([
    svgArt('hg:target', '<circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="5.5" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="2" fill="currentColor"/>', 28, 28, '#ffffffff'),
    svgArt('hg:arrow', '<path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>', 20, 20, '#ff17a273')]);
  const { hifzAsked } = await import('../../data/hifzGoal');
  return meCard(L, { k: 'hifz' },
    row({ gap: 12 },
      colN({ w: 40, h: 40, al: 'c', jc: 'c' }, img(ring, 40, 40, { abs: [0, 0, 0, 0] }), met ? img(await svgArt('ht:check16', CHECK, 16, 16, '#ffffffff'), 16) : tx(target ? `${done}/${target}` : String(done), 11, '#ff3b8f1f', { wt: 900 })),
      colN({ grow: 1, gap: 2 }, tx(lt('learn.ht.title'), 19, L.text, { wt: 900 }),
        tx(rows.length ? lt('learn.ht.reviewFirst') : lt('learn.ht.done'), 13, L.muted, { wt: 600 })),
      chip(L, lt('learn.ht.path'), tp.on(() => { haptic(); location.hash = '#/learn'; }))),
    ...rows,
    doneRow,
    // The goal as one catchy button (as on the page: green gradient, its icon tile, a white arrow disc).
    row({ k: 'goal', gap: 12, p: [12, 14, 12, 14], r: 20, g: { a: 135, s: [[0, '#ff4caf2a'], [0.55, '#ff17a273'], [1, '#ff12a594']] }, edge: [5, '#ff2f7d1a'], clip: true,
      tap: tp.on(() => { haptic(12); void import('../../ui/hifzToday').then((m) => m.openHifzGoal()); }), label: lt('learn.hg.title') },
      colN({ w: 50, h: 50, r: 16, al: 'c', jc: 'c', bg: '#2effffff', edge: [3, '#1f000000'], anim: hifzAsked() ? undefined : 'pulse' }, img(tgt, 28)),
      colN({ grow: 1, gap: 2 }, tx(lt('learn.hg.title'), 17, '#ffffffff', { wt: 900 }), tx(lt('learn.hg.firstSub'), 13, '#ebffffff', { wt: 700, lh: 18 })),
      colN({ w: 34, h: 34, r: 17, al: 'c', jc: 'c', bg: '#ffffffff' }, img(arrow, 20))));
}

// —— badges earned, waiting for their Claim ——
async function waitingBadges(tp: Taps, L: Look): Promise<N[]> {
  const waiting = badgeStates().filter((b) => b.earned && !badgeDone(b.def.id)).sort((a, b) => b.def.step - a.def.step);
  if (!waiting.length) return [];
  const { badgeArt } = await import('../../ui/badge');
  const out: N[] = [];
  for (const b of waiting.slice(0, 3)) {
    const k = await drawn(`bd:${b.def.tier}:${b.def.icon}`, () => badgeArt(b.def.tier, b.def.icon, true, 60), 60, 60);
    out.push(row({ k: `b:${b.def.id}`, gap: 12, p: [12, 14, 12, 14], r: 20, g: { a: 120, s: [[0, mix('#ffffc83d', L.card, 0.25)], [1, L.card]] }, bd: [2, '#ffe9b949'], edge: [4, '#ffd9a520'],
      tap: tp.on(() => { haptic(10); void claimBadgeMoment(b.def); }), label: t('cel.claim') },
      img(k, 60),
      colN({ grow: 1, gap: 2 }, tx(t('cel.badge'), 12, L.muted, { wt: 800 }), tx(badgeName(b.def), 16, L.text, { wt: 900, ln: 2 }),
        tx(`${tierName(b.def.step)} · ✦ ${BADGE_LIGHT[b.def.tier]}`, 13, '#ffc08a12', { wt: 800 })),
      row({ p: [8, 14, 8, 14], r: 14, bg: '#ff58cc02', edge: [3, '#ff58a700'], fit: true }, tx(t('cel.claim').toUpperCase(), 14, '#ffffffff', { wt: 900 }))));
  }
  if (waiting.length > 3) out.push(row({ jc: 'c' }, chip(L, `+${waiting.length - 3}`, tp.on(() => { location.hash = '#/me/badges'; }))));
  return out;
}

// —— the goals: Today | This week ——
async function chestArt(light: number, state: 'locked' | 'ready' | 'open'): Promise<string> {
  const { chest, chestTier } = await import('../../ui/chest');
  return drawn(`chest:${chestTier(light)}:${state}:${light}`, () => chest(light, state, ''), 56, 56);
}
async function goalRow(tp: Taps, L: Look, g: GoalProgress, claimed: boolean, claim: () => void): Promise<N> {
  const met = g.done >= g.target;
  const state = claimed ? 'open' : met ? 'ready' : 'locked';
  const ch = await chestArt(lightFor(g), state);
  const goTo = met ? null : goFor(g);
  let act: N | null = null;
  if (!met && g.kind === 'memorise') act = row({ gap: 6, fit: true },
    chip(L, '−', tp.on(() => void import('../../data/journey').then((m) => { m.addMemorised(-1); haptic(); }))),
    chip(L, '+', tp.on(() => void import('../../data/journey').then((m) => { m.addMemorised(1); haptic(); }))));
  else if (!met && g.kind === 'custom' && g.custom) {
    const c = g.custom;
    act = c.target === 1 ? chip(L, t('goal.markDone'), tp.on(() => void import('../../data/journey').then((m) => { m.addCustom(c.id, 1, 1); haptic(); })))
      : row({ gap: 6, fit: true },
        chip(L, '−', tp.on(() => void import('../../data/journey').then((m) => { m.addCustom(c.id, -1, c.target); haptic(); }))),
        chip(L, '+', tp.on(() => void import('../../data/journey').then((m) => { m.addCustom(c.id, 1, c.target); haptic(); }))));
  } else if (goTo) act = chip(L, g.done ? fe('nx.continue') : t('goal.adhkarBegin'), tp.on(() => { haptic(); goTo(); }));
  const sub = g.kind === 'adhkar' ? (met ? t('goal.adhkarDone') : t('goal.adhkarOf', { n: g.done, of: g.target }))
    : g.kind === 'custom' && g.target === 1 ? (met ? t('goal.doneToday') : t('cg.mine')) : `${Math.min(g.done, g.target)} / ${g.target}`;
  return row({ k: g.id, gap: 10, p: [6, 0, 6, 0] },
    colN({ grow: 1, gap: 5 }, tx(goalLabel(g), 15, L.text, { wt: 800, ln: 2 }), bar(L, g.done / g.target, met ? '#ffffc83d' : L.accent), tx(sub, 12, L.muted, { wt: 700 })),
    act,
    colN({ w: 56, h: 56, tap: state === 'ready' ? tp.on(() => { haptic(10); claim(); }) : undefined, label: t(claimed ? 'chest.opened' : met ? 'chest.open' : 'chest.locked', { n: lightFor(g) }), anim: state === 'ready' ? 'pulse' : undefined },
      img(ch, 56)));
}
async function allRow(tp: Taps, L: Look, k: string, label: string, n: number, of: number, light: number, claimed: boolean, claim: () => void): Promise<N> {
  const met = n >= of, state = claimed ? 'open' : met ? 'ready' : 'locked';
  const ch = await chestArt(light, state);
  return row({ k, gap: 10, p: [10, 12, 10, 12], r: 16, bg: met ? alpha('#ffffc83d', 0.16) : L.soft },
    colN({ grow: 1, gap: 5 }, tx(label, 15, L.text, { wt: 900 }), bar(L, n / of, '#ffffc83d'), tx(met && claimed ? t('goal.allMet') : `${n} / ${of}`, 12, L.muted, { wt: 700 })),
    colN({ w: 56, h: 56, tap: state === 'ready' ? tp.on(() => { haptic(10); claim(); }) : undefined, anim: state === 'ready' ? 'pulse' : undefined }, img(ch, 56)));
}
const leftText = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86400), hh = Math.floor((s % 86400) / 3600), mm = Math.floor((s % 3600) / 60);
  const clock = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  return d ? `${daysText(d)} ${clock}` : clock;
};
async function goalsCard(tp: Taps, L: Look): Promise<N> {
  const list = todayGoals(), wk = weekGoals();
  const tab = wk.length ? goalTab : 'day';
  const ready = (l: GoalProgress[], week: boolean) => l.some((g) => g.done >= g.target && !(week ? weekClaimed(g.id) : goalClaimed(g.id)));
  const seg = (v: 'day' | 'week', label: string, dot: boolean) => colN({ k: v, grow: 1, h: 38, al: 'c', jc: 'c', r: 12, tap: tp.on(() => { if (goalTab === v) return; goalTab = v; try { localStorage.setItem('meGoalTab', v); } catch { /* ignore */ } haptic(6); window.dispatchEvent(new Event('goals-changed')); }),
    ...(tab === v ? { bg: L.card, edge: [3, L.line] as [number, string] } : {}) },
    tx(label, 15, tab === v ? L.accent : L.muted, { wt: tab === v ? 900 : 700 }),
    dot && tab !== v ? colN({ abs: [6, 10, null, null], w: 8, h: 8, r: 4, bg: '#ffe5484d' }) : null);
  const clock = await iconArt('clock', 16, L.muted);
  const rs = resetsAt();
  const head = colN({ gap: 8 },
    wk.length ? row({ gap: 4, p: [4, 4, 4, 4], r: 14, bg: alpha(L.text, 0.06) }, seg('day', mpt('mp.today'), ready(list, false)), seg('week', mpt('mp.week'), ready(wk, true))) : null,
    row({ gap: 6 }, tx(tab === 'day' ? t('goal.title') : t('wkg.title'), 19, L.text, { wt: 900, grow: 1 }),
      row({ gap: 4, p: [4, 10, 4, 8], r: 99, bg: alpha(L.text, 0.06), fit: true }, img(clock, 16), tx(leftText(rs[tab === 'day' ? 'day' : 'week'].getTime() - Date.now()), 13, L.muted, { wt: 800 })),
      chip(L, '✎', tp.on(() => { location.hash = '#/me/settings/goals'; }))));
  const rows: N[] = [];
  if (tab === 'day') {
    if (!list.length) rows.push(tx(t('goal.none'), 14, L.muted, { wt: 600 }));
    for (const g of order(list, false)) rows.push(await goalRow(tp, L, g, goalClaimed(g.id), () => void claimGoalChest(g)));
    if (list.length > 1) rows.push(await allRow(tp, L, 'all', t('chest.day'), list.filter((g) => g.done >= g.target).length, list.length, ALL_LIGHT, goalClaimed('all'), () => void claimDayChest()));
  } else {
    for (const g of order(wk, true)) rows.push(await goalRow(tp, L, g, weekClaimed(g.id), () => void claimGoalChest(g)));
    if (wk.length > 1) rows.push(await allRow(tp, L, 'wall', t('wkg.chest'), wk.filter((g) => g.done >= g.target).length, wk.length, WEEK_ALL_LIGHT, weekClaimed(weekAllId()), () => void claimWeekChest()));
  }
  return meCard(L, { k: 'goals' }, head, ...rows);
}
/** Chests waiting first, then the goals to do (closest to done first), then the done ones. */
function order(list: GoalProgress[], week: boolean) {
  const rank = (g: GoalProgress) => (g.done >= g.target ? ((week ? weekClaimed(g.id) : goalClaimed(g.id)) ? 2 : 0) : 1);
  return list.map((g, i) => ({ g, i, r: rank(g), p: g.done / g.target })).sort((a, b) => a.r - b.r || (a.r === 1 ? b.p - a.p : 0) || a.i - b.i).map((x) => x.g);
}
function paceCard(tp: Taps, L: Look): N {
  const line = (p: Pace) => {
    const v = PACES[p];
    const dk = Object.values(v.dhikr).reduce((a, b) => a + (b ?? 0), 0);
    return [goalText('pages', v.pages), v.memorise ? goalText('memorise', v.memorise) : '', t('pace.dhikr', { n: dk }), v.adhkar ? t('goal.eAdhkar') : ''].filter(Boolean).join(' · ');
  };
  const h2 = cssText('h2.me-h'), sm = cssText('span.muted small');
  return meCard(L, { k: 'pace' }, tx(t('pace.title'), h2.z ?? 22, L.text, { wt: h2.wt ?? 900 }), tx(t('pace.sub'), sm.z ?? 13, L.muted, { wt: 500 }),
    ...(['gentle', 'steady', 'devoted'] as Pace[]).map((p) => {
      const bx = cssBox(`button.pace-opt${p === 'steady' ? ' rec' : ''}`);
      return colN({ k: p, gap: 2, ...bx, bd: p === 'steady' ? [2, L.accent] : bx.bd, tap: tp.on(() => { choosePace(p); haptic(); }) },
        tx(t(`pace.${p}` as Key), 16, L.text, { wt: 800 }), tx(line(p), sm.z ?? 13, L.muted, { wt: 500 }));
    }));
}

// —— Friday: Al-Kahf ——
async function kahfCard(tp: Taps, L: Look): Promise<N> {
  const since = new Date(); since.setHours(0, 0, 0, 0);
  const read = KAHF_PAGES.filter((p) => pageReadSince(p, since.getTime()));
  const met = read.length >= KAHF_PAGES.length, claimed = goalClaimed('kahf');
  const next = KAHF_PAGES.find((p) => !read.includes(p));
  const ch = await chestArt(KAHF_LIGHT, claimed ? 'open' : met ? 'ready' : 'locked');
  return meCard(L, { k: 'kahf', g: { a: 160, s: [[0, mix('#ff12a594', L.card, 0.16)], [1, L.card]] } },
    row({ gap: 6 }, tx(mpt('mp.fri.title'), 17, L.text, { wt: 900, grow: 1 }), tx(mpt('mp.fri.xp'), 13, '#ff6c5ce7', { wt: 900 })),
    row({ gap: 10 },
      colN({ grow: 1, gap: 5 }, tx(mpt('mp.fri.kahf'), 15, L.text, { wt: 800 }), bar(L, read.length / KAHF_PAGES.length, L.accent), tx(mpt('mp.fri.pages', { n: read.length, of: KAHF_PAGES.length }), 12, L.muted, { wt: 700 })),
      met ? null : chip(L, t('goal.read'), tp.on(() => void import('../../ui/tabs').then((m) => m.goMushaf(`page:${next ?? KAHF_PAGES[0]}`)))),
      colN({ w: 56, h: 56, tap: met && !claimed ? tp.on(() => void claimKahfChest()) : undefined, anim: met && !claimed ? 'pulse' : undefined }, img(ch, 56))));
}

// —— the day's du'a lanterns ——
async function lanternsCard(tp: Taps, L: Look): Promise<N> {
  const dm = todayRec().dm ?? [];
  const { akt } = await import('../../i18n/adhkar');
  const [on, off] = await Promise.all([svgArt('ln', LANTERN, 26, 30, '#ffffc83d'), svgArt('ln', LANTERN, 26, 30, alpha(L.text, 0.25))]);
  const lit = LANTERNS.filter((k) => dm.includes(k)).length;
  return meCard(L, { k: 'duas' },
    row({ gap: 6 }, tx(akt('du.moments'), 17, L.text, { wt: 900, grow: 1 }), tx(akt('du.lit', { n: lit, of: LANTERNS.length }), 14, L.muted, { wt: 800 })),
    row({ jc: 'b' }, ...LANTERNS.map((k) => {
      const [m, p] = k.split(':') as [string, string | undefined];
      return colN({ k, grow: 1, al: 'c', gap: 4, tap: tp.on(() => { haptic(); openDuaSession(m as 'wake', p as never); }), label: k },
        img(dm.includes(k) ? on : off, 26, 30), tx(p ? t(`pr.${p}` as Key) : akt(`du.short.${m}` as never), 11, L.muted, { wt: 700, ln: 1 }));
    })));
}

// —— Light: today / week / month ——
function lightCard(tp: Taps, L: Look): N {
  return row({ k: 'light', gap: 10, p: [12, 14, 12, 14], r: 18, bg: L.card, bd: [1.5, L.line], tap: tp.on(() => void import('../../ui/shop').then((m) => m.openShop())) },
    colN({ grow: 1, gap: 2 }, tx(t('lt.today', { n: lightOn(dayKey()) }), 15, L.text, { wt: 900 }), tx(t('lt.line', { week: stats('week').light, month: stats('month').light }), 13, L.muted, { wt: 600 })),
    tx('›', 22, L.muted, { wt: 900 }));
}
