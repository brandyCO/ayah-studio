// The Goals tab built by the phone (docs/native.md): the streak as a short sky with the user's character, Today's hifz,
// prizes waiting, the next step, today's and this week's goals with their chests, Friday's Al-Kahf and the day's du'a
// lanterns. Everything from the app's own data (journey, goals, garden, path); taps call the same functions the web
// Goals tab calls (src/data/goalActions.ts). No web screen is built under it.
import { LIGHT_STAR } from '../../ui/lanternArt';
import { colN, row, type N } from '../nativeUi';
import '../../ui/me.css';
import { cssBox, cssText } from '../tokens';
import { avDrawn, avImg, meCard, PartTaps, keepTaps, Taps, waitingFor, alpha, bar, card, chip, drawn, drawnDone, drawnLater, iconArt, imageArt, img, look, mix, surface, svgArt, topBar, iconBtn, lightChipN, tx, type Built, type Look, SEP } from './base';
import { allDays, streak, todayRec, goalClaimed, pageReadSince, lightOn, stats } from '../../data/journey';
import { LANTERNS, needsPace, todayGoals, weekGoals, weekClaimed, weekAllId, resetsAt, lightFor, choosePace, weekStepsUp, ALL_LIGHT, WEEK_ALL_LIGHT, PACES, type GoalProgress, type Pace, type WeekGoals } from '../../data/goals';
import { KAHF_LIGHT, KAHF_PAGES, isFriday } from '../../data/friday';
import { badgeStates, badgeDone } from '../../data/badges';
import { BADGE_LIGHT } from '../../data/goals';
import { claimBadgeMoment, claimDayChest, claimGoalChest, claimKahfChest, claimWeekChest, goFor, harvestChests, openAdhkarSession, openChest, openDuaSession, waitingChests } from '../../data/goalActions';
import { account } from '../../cloud/auth';
import { rewardPalette } from '../../ui/theme';
import { toast } from '../../ui/dom';
import { mt } from '../../i18n/moments';
import { CUSTOM_MAX, DHIKR, acceptTip, dayLightMax, dismissTip, goalTip, type GoalTip } from '../../data/goals';
import { css } from './base';
import { GC, barEnd, qBar, questIcon, roughLeft, track } from './questParts';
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
import { surahName, t, type Key } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { fe } from '../../i18n/front';
import { lt } from '../../i18n/learn';
import { mpt } from '../../i18n/mePages';
import { nt } from '../../i18n/notifs';
import { bt, tierName, type BadgeKey } from '../../i18n/badges';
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
export async function skyNow(): Promise<Sky> {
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

let goalTab: 'day' | 'week' | 'ch' = (() => { try { const v = localStorage.getItem('meGoalTab'); return v === 'week' || v === 'ch' ? v : 'day'; } catch { return 'day'; } })();

// A chest brought forward (Marwan 2026-12-13, the after-lesson reward order): a goal chest the learner left for later in a
// lesson's after-flow (sessionStorage `goalsFocus` = its claim id, set by courseRun.ts) waits on its own side of the goals
// card with a soft amber light round its row for a few seconds; a notification's Claim (`meFocus` 'claim' + `meFocusId`,
// ui/notifTap.ts) opens that very chest at once, as the web's Goals does (ui/me.ts focusClaim). Either way it is the same
// chest and the same moment as a tap on it.
let lit: { id: string; until: number } | null = null;
const LIT_MS = 3500;
const isLit = (id: string) => !!lit && lit.id === id && Date.now() < lit.until;
function takeFocus(): { id: string; open: boolean } | null {
  try {
    const s = sessionStorage;
    if (s.getItem('meFocus') === 'claim') {
      const id = s.getItem('meFocusId') ?? '';
      s.removeItem('meFocus'); s.removeItem('meFocusId');
      return { id, open: !!id };
    }
    const id = s.getItem('goalsFocus');
    if (id) { s.removeItem('goalsFocus'); return { id, open: false }; }
  } catch { /* private window */ }
  return null;
}
async function bringChest(again: () => void) {
  const f = takeFocus();
  if (!f) return;
  if (f.id.startsWith('b:')) {
    const b = badgeStates().find((x) => x.def.id === f.id.slice(2));
    if (f.open && b?.earned && !badgeDone(b.def.id)) setTimeout(() => void claimBadgeMoment(b.def), 350);
    return;
  }
  const waiting = await waitingChests();
  const c = f.id ? waiting.find((x) => x.id === f.id) : waiting[0]; // opened or taken since: nothing to bring
  if (!c) return;
  if (f.open) { setTimeout(() => void openChest(c.id, c.light, c.m), 350); return; }
  goalTab = c.id === weekAllId() || weekGoals().some((g) => g.id === c.id) ? 'week' : 'day';
  // its chest's picture first (a tier this phone may not have drawn yet), so the light is never round an empty place
  const k = await chestArt(c.light, 'ready', true);
  await Promise.race([drawnDone(k), new Promise((r) => setTimeout(r, 1500))]);
  lit = { id: c.id, until: Date.now() + LIT_MS };
  again();
  setTimeout(() => { if (lit?.id === c.id) { lit = null; again(); } }, LIT_MS + 50);
}
/** The light round a row brought forward (behind it, past its sides; nothing else moves). */
const litBox = (id: string): N | null => isLit(id) ? colN({ abs: [-4, -10, -4, -10], r: 16, bg: '#29ffb02e', bd: [2, '#a6ffb02e'], anim: 'pulse' }) : null;

/** Mounts the Goals tab on the phone for the route's (empty) screen element. */
export function mount(root: HTMLElement): () => void {
  // Any change of data clears the cards kept; a tab switch (or the hifz card opening) repaints from them at once.
  const fresh = () => { parts.clear(); making.clear(); partGen++; };
  const EV = ['journey-changed', 'goals-changed', 'garden-changed', 'sync-arrived', 'theme-changed'];
  for (const e of EV) addEventListener(e, fresh);
  // Events that touch a few cards drop only those (QA run 142: every Ranks poll and the 30 s tick made all the cards again,
  // the hadith and the ayah of the day too, 30-60 s of work at 6x on the emulator).
  const drop = (re: RegExp) => { for (const k of [...parts.keys()]) if (re.test(k)) parts.delete(k); };
  const SOME: [string, RegExp][] = [['notifs-changed', /^top$/], ['rank-cache', /^(rival|goals:ch|top)$/], ['weekgift-changed', /^gifts$/],
    ['prayer-changed', /^(hero|pray|lanterns)$/], ['my-look', /^(hero|next|top)$/], ['pacts-changed', /^(lanterns|goals:)/], ['class-changed', /^class$/]];
  const some = SOME.map(([e, re]) => [e, () => drop(re)] as const);
  for (const [e, f] of some) addEventListener(e, f);
  switchOnly = () => scr.paint();
  waitingFor.set(SID, () => [...making.keys()]);
  const scr = surface(SID, root, build, ['journey-changed', 'goals-changed', 'garden-changed', 'sync-arrived', 'theme-changed', 'notifs-changed', 'rank-cache', 'weekgift-changed', 'prayer-changed', 'my-look', 'pacts-changed', 'class-changed']);
  // a chest left for later in a lesson, or a notification's Claim: only once Goals is the screen shown
  const bring = () => {
    if (!root.isConnected || root.classList.contains('screen-kept') || root.classList.contains('screen-warm')) return;
    void bringChest(() => { drop(/^goals:/); scr.paint(); });
    // today's streak moment when a lesson's bigger moment took its turn (one big moment per lesson, owner 2026-12-22)
    void import('../../ui/streakMoment').then((m) => m.streakIfDue());
    // Day 7's film for this look made ahead in a quiet moment (from a streak's 4th day)
    setTimeout(() => void import('../momentFiles').then((m) => m.warmDay7()).catch(() => {}), 4000);
  };
  const bringSoon = window.setTimeout(bring, 0);
  root.addEventListener('screen-shown', bring);
  // The clock moves the sky, the reset countdowns, the prayer line and the lantern whose time it is; nothing else.
  // Not while the app is in the background or Goals is put away (every tick sends the phone a new tree: Sentry
  // AYAH-STUDIO-1T, Android closed the app for CPU used in the background); caught up when it shows again.
  let late = false;
  const clockMove = () => { drop(/^(hero|goals:|pray|lanterns)/); scr.paint(); };
  const tick = window.setInterval(() => { if (document.hidden || root.classList.contains('screen-kept') || root.classList.contains('screen-warm')) late = true; else clockMove(); }, 30_000);
  const back = () => { if (late && !document.hidden && !root.classList.contains('screen-kept')) { late = false; clockMove(); } };
  document.addEventListener('visibilitychange', back);
  root.addEventListener('screen-shown', back);
  // Today's hifz folds back when Goals is left (another tab or page)
  const fold = () => { if (hifzOpen) { hifzOpen = false; parts.delete('hifz'); scr.paint(); } };
  addEventListener('hashchange', fold); addEventListener('screen-hidden', fold);
  return () => { clearTimeout(bringSoon); root.removeEventListener('screen-shown', bring); for (const e of EV) removeEventListener(e, fresh); for (const [e, f] of some) removeEventListener(e, f); parts.clear(); making.clear(); partGen++; clearInterval(tick); document.removeEventListener('visibilitychange', back); root.removeEventListener('screen-shown', back); removeEventListener('hashchange', fold); removeEventListener('screen-hidden', fold); hifzOpen = false; scr.gone(); };
}

// Each card of the screen is kept, with its taps, until the data changes (Marwan 2026-12-07: "Today / This week /
// Challenges takes 0.3-0.5 s"): a tab switch only puts the kept cards together again, and the goal card's other tabs are
// built while the phone is idle, so every switch is a lookup.
const parts = new Map<string, { n: N | N[] | null; t: PartTaps; dark: boolean }>();
let switchOnly: () => void = () => {};
// A card lower down that takes long (a cold start on a slow phone, offline) never holds the screen: after `wait` ms the
// screen shows without it and it joins when ready (QA 2026-12-07: Goals blank for 15 s after a restart offline).
const making = new Map<string, Promise<unknown>>();
let partGen = 0;
async function part<T extends N | N[] | null>(tp: Taps, L: Look, name: string, make: (t: Taps) => Promise<T>, wait = 0): Promise<T> {
  let p = parts.get(name);
  if (!p || p.dark !== L.dark) {
    let run = making.get(name) as Promise<typeof p> | undefined;
    if (!run) {
      const t = new PartTaps(`${name}:`), dark = L.dark, gen = partGen, t0 = performance.now();
      run = make(t).then((n) => {
        const ms = performance.now() - t0;
        if (ms > 1500) console.warn(`[goals] card ${name} took ${Math.round(ms)} ms`);
        const q = { n, t, dark }; if (gen === partGen) parts.set(name, q); return q;
      })
        .finally(() => { if (making.get(name) === run) making.delete(name); });
      making.set(name, run);
    }
    if (wait) {
      const got = await Promise.race([run, new Promise<null>((r) => setTimeout(() => r(null), wait))]);
      if (!got) { void run.then(() => switchOnly(), () => {}); return null as T; }
      p = got;
    } else p = await run;
  }
  keepTaps(tp, p!.t);
  return p!.n as T;
}
let warmTabs = 0;
const classFlag = () => { try { return import.meta.env.VITE_CLASS === '1' || localStorage.getItem('flag:class') === 'on'; } catch { return false; } };

async function build(tp: Taps, L: Look): Promise<Built> {
  // Every card starts at once and each is waited for only up to its own time, then joins when ready (QA run 178: one
  // after another the waits added up, and the cards after the rival started only once it came, 32 s later at 12x):
  // the screen shows what the phone holds without waiting for the slowest card.
  const paced = needsPace();
  const dayOne = Object.values(allDays()).filter((r) => r.o).length <= 1;
  const repaint = () => window.dispatchEvent(new Event('goals-changed'));
  const moreP = import('./goalsMore');
  const topP = part(tp, L, 'top', async (t) => (await import('./mainTop')).mainTopBar(t, L, [], { devoted: true }));
  // the ones at the top get 4 s, the rest 2.5 s (QA run 140: Goals' first build took ~90 s on a cold start)
  const heroP = part(tp, L, 'hero', (t) => streakCard(t, L), 4000);
  const hifzP = part(tp, L, 'hifz', (t) => hifzCard(t, L), 4000);
  // a class (together/cls.ts), behind its switch: the teacher's own, or what the teacher set
  const classP = classFlag() ? part(tp, L, 'class', (t) => import('./classCards').then((m) => m.classCards(t, L)), 2500) : Promise.resolve([]);
  const seasonP = part(tp, L, 'season', (t) => seasonCard(t, L), 2500);
  const badgesP = part(tp, L, 'badges', (t) => waitingBadges(t, L), 2500);
  const goalsP = paced ? Promise.resolve(paceCard(tp, L)) : part(tp, L, `goals:${goalTab}`, (t) => goalsCard(t, L, goalTab), 4000);
  const rivalP = part(tp, L, 'rival', (t) => rivalPart(t, L), 1200);
  const lanternsP = dayOne ? Promise.resolve(null) : part(tp, L, 'lanterns', (t) => lanternsCard(t, L), 1200);
  const monthP = paced ? Promise.resolve(null) : part(tp, L, 'month', (t) => import('./monthCard').then((m) => m.monthCards(t, L)), 1200);
  // goalsMore's own code is never waited for long either: its cards join when it is in
  const more = await Promise.race([moreP, new Promise<null>((r) => setTimeout(() => r(null), 1200))]);
  if (!more) void moreP.then(() => switchOnly(), () => {});
  const none = Promise.resolve(null);
  const [top, hero, hifz, klass, season, badges, goalsN, rival, lanterns, month, course, next, pray, gifts, ayah, hadith] = await Promise.all([topP, heroP, hifzP, classP, seasonP, badgesP, goalsP, rivalP, lanternsP, monthP,
    more ? part(tp, L, 'course', (t) => more.courseCard(t, L), 2500) : none, more ? part(tp, L, 'next', (t) => more.nextUpCard(t, L), 2500) : none,
    more ? part(tp, L, 'pray', (t) => more.prayerStrip(t, L, dayOne), 1200) : none, more ? part(tp, L, 'gifts', (t) => more.weekGiftsCard(t, L), 1200) : none,
    more ? part(tp, L, 'ayah', (t) => more.ayahDayCard(t, L, repaint).catch(() => null), 1200) : none, more ? part(tp, L, 'hadith', (t) => more.hadithCard(t, L).catch(() => null), 1200) : none]);
  // In the web's order (ui/me.ts '@goals'): hero, hifz, course, prizes, goals, Next up, lanterns, prayer line, gifts, ayah, hadith.
  const kids: (N | null)[] = [hero ? { ...hero, id: 'gdHero' } : null, ...(klass ?? []), hifz ? { ...hifz, id: 'gdHifz' } : null, course, season,
    ...(badges ?? []), goalsN, ...(month ?? []), rival, next, lanterns, pray, gifts, ayah, hadith];
  // the goal card's other tabs, built while idle so a switch never waits
  if (!paced) {
    const gen = ++warmTabs;
    void import('../../quiet').then((q) => q.whenQuiet(() => {
      if (gen !== warmTabs) return;
      for (const v of ['day', 'week', 'ch'] as const) if (!parts.has(`goals:${v}`)) void part(new Taps(), L, `goals:${v}`, (t) => goalsCard(t, L, v));
      // Achievements (its door is the claims here and on Me) drawn ahead, so it opens on drawings
      void import('./mePages').then((m) => m.warmBadges(L));
    }, 300, 2500));
  }
  return { top, body: colN({ gap: 14, p: [6, 16, 140, 16] }, ...kids) };
}

// —— a season's app icon while it lasts (me.css `.aic-new.aic-season`) ——
async function seasonCard(tp: Taps, L: Look): Promise<N | null> {
  const o = await (await import('../../ui/appIcons')).seasonOfferModel();
  if (!o) return null;
  const c = o.glow.slice(1), k = await imageArt(o.src, 84, 84), b = cssText('b', ['aic-txt']);
  // A showcase: the icon large in a halo of its own colour, a sparkle kicker, one chunky button in that colour.
  const gc = `#ff${c}`, sp = await iconArt('sparkle', 14, mix(gc, L.text, 0.35));
  const halo = await svgArt(`aic-halo:${c}`, `<defs><radialGradient id="h"><stop offset="0" stop-color="#${c}" stop-opacity=".55"/><stop offset="1" stop-color="#${c}" stop-opacity="0"/></radialGradient></defs><circle cx="70" cy="70" r="70" fill="url(#h)"/>`, 140, 140, '#ffffffff', '0 0 140 140');
  return row({ k: 'season', gap: 14, al: 'c', p: [16, 16, 16, 12], r: 22, bg: L.card, g: { a: 135, s: [[0, mix(gc, L.card, 0.3)], [1, mix(gc, L.card, 0.08)]] },
    bd: [2, mix(gc, L.card, 0.55)], edge: [5, mix(gc, L.card, 0.7)] },
    colN({ w: 100, h: 100, al: 'c', jc: 'c' }, img(halo, 140, 140, { abs: [-20, -20, -20, -20] }), img(k, 84, 84, { r: 20, anim: 'pulse' } as Partial<N>)),
    colN({ grow: 1, gap: 4 },
      row({ gap: 6, al: 'c' }, img(sp, 14), tx(o.title, 18, L.text, { wt: Math.max(b.wt ?? 800, 900), ln: 2, grow: 1 })), tx(o.sub, 14, L.muted, { wt: 500 }),
      row({ gap: 8, p: [8, 0, 0, 0] },
        colN({ p: [9, 16, 9, 16], r: 14, fit: true, al: 'c', jc: 'c', bg: gc, edge: [4, mix(gc, '#ff000000', 0.65)], label: o.yes,
          tap: tp.on(() => void o.wear().then(() => window.dispatchEvent(new Event('goals-changed')))) }, tx(o.yes, 15, '#ffffffff', { wt: 900, ln: 1 })),
        colN({ p: [9, 6, 9, 6], fit: true, al: 'c', jc: 'c', label: o.no, tap: tp.on(() => { o.skip(); window.dispatchEvent(new Event('goals-changed')); }) },
          tx(o.no, 14, L.muted, { wt: 800, ln: 1 })))));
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
  const [flK, skyK, glowK] = await Promise.all([drawnLater(`flame:${tier}:${theme}`, () => flame(tier, 66, true), 66, 66, true),
    drawnLater(`skyc:${sky}:${theme}:${SW}`, () => { const e = document.createElement('section'); e.className = `me-hero compact sky-${sky}`; e.style.cssText = `margin:0;padding:0;width:${SW}px;height:${SH}px;box-shadow:none;border-radius:0`; return e; }, SW, SH, true),
    svgArt('flame-glow', '<defs><radialGradient id="g"><stop offset="0" stop-color="rgba(255,214,140,.55)"/><stop offset="1" stop-color="rgba(255,214,140,0)"/></radialGradient></defs><circle cx="60" cy="60" r="60" fill="url(#g)"/>', 120, 120, '#ffffffff', '0 0 120 120')]);
  const list = needsPace() ? [] : todayGoals();
  const lit = list.filter((g) => g.done >= g.target).length;
  const W = '#ffffffff', dim = '#b3ffffff';
  // As `.me-dots i`: 8 px, gold with a soft glow when lit, ice when frozen, a gold ring today.
  const dot = (st: string, i: number) => colN({ k: `d${i}`, w: 8, h: 8, r: 4, bg: st === 'lit' || st === 'revived' ? '#ffffd36b' : st === 'frozen' ? '#ff8fd3ff' : st === 'today' ? undefined : '#47ffffff',
    bd: st === 'today' ? [2, '#ffffd36b'] : undefined, sh: st === 'lit' || st === 'revived' ? [0, 6, '#ccffd36b'] : undefined });
  const code = myFigureCode();
  const dvT = (await import('../../data/devoted')).isDevoted() ? await import('./devotedTag') : null;
  const dvK = dvT ? await dvT.crestArt(24) : '';
  return colN({ k: 'streak', r: 24, clip: true, p: [14, 16, 16, 16], gap: 8, minH: 150, tap: tp.on(() => { haptic(6); location.hash = '#/me/streak'; }), label: mpt('mp.stOpen'),
    g: skyBox.g ?? { a: 180, s: [[0, SKY[sky].g[0]], [1, SKY[sky].g[2]]] }, edge: skyBox.edge ?? [5, mix('#ff000000', SKY[sky].g[0], 0.35)] },
    skyK ? { t: 'i', img: skyK, abs: [0, 0, 0, 0] } : null,
    { t: 'i', img: glowK, abs: [-14, null, null, -10], w: 120, h: 120, op: s.litToday || first ? 1 : 0.5 },
    // A Devoted member's badge in the card's corner (owner 2026-12-14, member touches like Duolingo Super).
    dvK ? { t: 'i', img: dvK, abs: [10, 12, null, null], w: 24, h: 24, anim: 'sheen', k: `${dvT!.SHEEN_KEY}:streak` } : null,
    row({ gap: 12, al: 'c' },
      img(flK, 66, 66, { op: first ? 0.55 : 1, anim: first ? 'pulse' : undefined }),
      colN({ grow: 1, gap: 6 },
        first ? tx(fe('g2.title'), 18, W, { wt: 900 })
          : row({ gap: 6, al: 'e' }, tx(String(s.days), 34, W, { wt: 900, lh: 38 }), tx(t(s.days === 1 ? 'me.day' : 'me.days', { n: s.days }), 16, dim, { wt: 800 })),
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
      colN({ grow: 1, gap: 2 }, tx(title, 16, L.text, { wt: 900, ln: 2 }), tx(sub, 13, L.muted, { wt: 700, ln: 2 })),
      go ? colN({ fit: true, p: [8, 14, 8, 14], r: 12, bg: hc, edge: [3, he] }, tx(lt('learn.ht.go'), 14, '#ffffffff', { wt: 900, ls: 0.42 })) : null);
  const { hifzBadge } = await import('../../ui/hifzBadge');
  for (const tr of reviewSteps().slice(0, 3)) {
    const m = meta[tr.s - 1], tt = tree(tr.s) ?? tr, hz = hifzAt(tt), tier = hz?.tier ?? 0, st = hz ? 'due' : 'locked';
    const k = await drawnLater(`hz:${tr.s}:${tier}:${st}:46`, () => hifzBadge(tr.s, tier, 46, st), 46, 46);
    rows.push(line(`r${tr.s}`, img(k, 46) ?? colN({ w: 46, h: 46 }), lt('learn.reviewOf', { name: surahName(m) }), lt(hz ? 'learn.ht.reviewSub' : 'learn.ht.keepSub'), `#/learn/${tr.s}`, '#ff2f9be8', '#ff1d76b8', mix('#ff2f9be8', L.card, 0.14)));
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
      rows.push(line(`n${s}`, img(book, 24), lt('learn.ht.new'), `${surahName(m)}${SEP()}${ref}`, `#/learn/${s}`, hc, he));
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
  const sub = hifzAsked() ? await import('../../ui/hifzToday').then((m) => m.hifzGoalSub(meta, juzOf, target)).catch(() => null) : null;
  const goalSub = sub && (sub.held || hifzAsked()) ? sub.text : lt('learn.hg.firstSub');
  // Compact, the Duolingo way (Marwan 5 Dec: "too many things"): the ring, the one next thing with its Go, and a pill
  // for the rest (the path holds them); the hifz goal is the small target beside the title.
  const first = rows[0] ?? doneRow;
  const more = Math.max(0, rows.length - 1);
  const tgtK = await svgArt('hg:target-g', '<circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="5.5" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="2" fill="currentColor"/>', 22, 22, '#ff17a273');
  void tgt; void arrow;
  return meCard(L, { k: 'hifz', gap: 10 },
    row({ gap: 10, al: 'c' },
      colN({ w: 40, h: 40, al: 'c', jc: 'c' }, img(ring, 40, 40, { abs: [0, 0, 0, 0] }), met ? img(await svgArt('ht:check16', CHECK, 16, 16, '#ffffffff'), 16) : tx(target ? `${done}/${target}` : String(done), 11, '#ff3b8f1f', { wt: 900 })),
      colN({ grow: 1, gap: 1 }, tx(lt('learn.ht.title'), 18, L.text, { wt: 900, ln: 2 }), tx(goalSub, 12, L.muted, { wt: 600, ln: 2 })),
      colN({ w: 40, h: 40, r: 20, al: 'c', jc: 'c', bg: alpha('#ff17a273', 0.12), bd: [1.5, alpha('#ff17a273', 0.4)], anim: hifzAsked() ? undefined : 'pulse',
        tap: tp.on(() => { haptic(12); void import('../../ui/hifzToday').then((m) => m.openHifzGoal()); }), label: lt('learn.hg.title') }, img(tgtK, 22))),
    first,
    // The rest drop down in place under the first (Marwan 2026-12-07: "+3" opened the path); folded again on leaving.
    ...(more && hifzOpen ? rows.slice(1).map((r) => ({ ...r, k: `${r.k ?? 'h'}:o${hifzGen}`, anim: 'drop' as const })) : []),
    more ? row({ jc: 'c' }, chip(L, hifzOpen ? '' : `+${more}`, tp.on(() => {
      haptic(); hifzOpen = !hifzOpen; if (hifzOpen) hifzGen++; parts.delete('hifz'); switchOnly();
    }), false, { label: lt('learn.ht.title') }, await svgArt(`ht:chev:${hifzOpen}`, hifzOpen ? '<path d="M6 15l6-6 6 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'
      : '<path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>', 18, 18, L.text))) : null);
}

let hifzOpen = false, hifzGen = 0;
// —— badges earned, waiting for their Claim ——
async function waitingBadges(tp: Taps, L: Look): Promise<N[]> {
  const waiting = badgeStates().filter((b) => b.earned && !badgeDone(b.def.id)).sort((a, b) => b.def.step - a.def.step);
  if (!waiting.length) return [];
  const { awardImg } = await import('./awardPic');
  const out: N[] = [];
  for (const b of waiting.slice(0, 3)) {
    const pic = await awardImg(b.def, true, 60, true);
    out.push(row({ k: `b:${b.def.id}`, gap: 12, p: [12, 14, 12, 14], r: 20, g: { a: 120, s: [[0, mix('#ffffc83d', L.card, 0.25)], [1, L.card]] }, bd: [2, '#ffe9b949'], edge: [4, '#ffd9a520'],
      tap: tp.on(() => { haptic(10); void claimBadgeMoment(b.def); }), label: t('cel.claim') },
      pic ?? colN({ w: 60, h: 60 }),
      colN({ grow: 1, gap: 2 }, tx(t('cel.badge'), 12, L.muted, { wt: 800 }), tx(bt(`f.${b.def.fam}` as BadgeKey), 16, L.text, { wt: 900, ln: 3 }),
        tx(`${tierName(b.def.step)}${SEP()}✦ ${BADGE_LIGHT[b.def.tier]}`, 13, '#ffc08a12', { wt: 800 })),
      row({ p: [8, 14, 8, 14], r: 14, bg: '#ff58cc02', edge: [3, '#ff58a700'], fit: true }, tx(t('cel.claim').toUpperCase(), 14, '#ffffffff', { wt: 900 }))));
  }
  if (waiting.length > 3) out.push(row({ jc: 'c' }, chip(L, `+${waiting.length - 3}`, tp.on(() => { location.hash = '#/me/badges'; }))));
  return out;
}

// —— the goals: Today | This week ——
async function chestArt(light: number, state: 'locked' | 'ready' | 'open', first = false): Promise<string> {
  const { chest, chestTier } = await import('../../ui/chest');
  // Without its aura: as a picture the aura came out as a square box of light (Marwan 2026-12-05); a round glow is laid
  // behind the chest instead (chestN).
  return drawnLater(`chest2:${chestTier(light)}:${state}:${light}`, () => { const e = chest(light, state, ''); e.querySelectorAll('.ck-aura').forEach((a) => a.remove()); return e; }, 56, 56, first);
}
const AMBER = '#fff59f00';
const goalsOpen = new Set<string>();
const requestIdleCallbackSafe = (f: () => void) => { if ('requestIdleCallback' in window) requestIdleCallback(f, { timeout: 1500 }); else setTimeout(f, 300); };
/** `.goal-bar`: 8 px, the fill in `c` with its soft white streak. */
const gBar = (p: number, c: string, track: string): N =>
  row({ h: 8, r: 4, bg: track, clip: true, al: 's' }, p > 0 ? colN({ h: 8, r: 4, bg: c, pw: Math.max(0.04, Math.min(1, p)) },
    colN({ abs: [1.5, 4, null, 4], h: 2, r: 1, bg: '#59ffffff' })) : null);
/** A goal's button (`.goal[class*='k-'] .chip`): filled in its colour, white words, a darker edge. */
const gChip = (L: Look, label: string, tap: string, gc: string, on = false): N => {
  const tt = cssText('button.chip');
  // compact, beside the quest's title (Duolingo's rows keep their height for the title and the bar)
  return colN({ p: [6, 12, 6, 12], r: 99, fit: true, al: 'c', jc: 'c', minH: 32, tap, label, bg: on ? L.accent : gc, edge: [3, mix(gc, '#ff000000', 0.65)] },
    tx(label, Math.min(tt.z ?? 14, 14), '#ffffffff', { wt: Math.max(tt.wt ?? 700, 800), f: tt.f, ln: 1 }));
};
async function chestN(tp: Taps, light: number, state: 'locked' | 'ready' | 'open', claim: () => void, size = 50): Promise<N> {
  const [ch, glow] = await Promise.all([chestArt(light, state), state === 'ready' ? svgArt('chest-glow', '<defs><radialGradient id="g"><stop offset="0" stop-color="rgba(255,206,92,.75)"/><stop offset=".55" stop-color="rgba(255,206,92,.28)"/><stop offset="1" stop-color="rgba(255,206,92,0)"/></radialGradient></defs><circle cx="60" cy="60" r="60" fill="url(#g)"/>', 120, 120, '#ffffffff', '0 0 120 120') : Promise.resolve('')]);
  const gs = Math.round(size * 1.7);
  return colN({ w: size, h: size, tap: state === 'ready' ? tp.on(() => { haptic(10); claim(); }) : undefined,
    label: t(state === 'open' ? 'chest.opened' : state === 'ready' ? 'chest.open' : 'chest.locked', { n: light }), anim: state === 'ready' ? 'pulse' : undefined },
  glow ? img(glow, gs, gs, { abs: [(size - gs) / 2, null, null, (size - gs) / 2], anim: 'pulse' }) : null,
  img(ch, size));
}
const subT = (L: Look, s: string) => tx(s, 13, L.muted, { wt: 500 });
/** The thin line between two quests (Duolingo's). */
const rule = (L: Look, k: string): N => colN({ k, h: 2, r: 1, bg: L.line });
const titleT = (L: Look, s: string, c = L.text) => tx(s, 17, c, { wt: 800, ln: 2 });
async function goalRow(tp: Taps, L: Look, g: GoalProgress, claimed: boolean, claim: () => void): Promise<N> {
  const met = g.done >= g.target;
  const gc = GC[g.kind] ?? AMBER;
  const goTo = goFor(g);
  const plus = (f: (n: number) => void) => row({ gap: 6, fit: true },
    gChip(L, '−', tp.on(() => { f(-1); haptic(); }), gc), gChip(L, '+', tp.on(() => { f(1); haptic(); }), gc));
  let act: N | null = null;
  if (g.kind === 'memorise') act = plus((n) => void import('../../data/journey').then((m) => m.addMemorised(n)));
  else if (g.kind === 'custom' && g.custom) {
    const c = g.custom;
    act = c.target === 1 ? gChip(L, met ? t('goal.doneMark') : t('goal.markDone'), tp.on(() => void import('../../data/journey').then((m) => { m.addCustom(c.id, met ? -1 : 1, 1); haptic(); })), gc, met)
      : plus((n) => void import('../../data/journey').then((m) => m.addCustom(c.id, n, c.target)));
  } else if (goTo) {
    const label = g.kind === 'dhikr' ? t('goal.count') : g.kind === 'adhkar' ? (met ? t('goal.adhkarAgain') : g.done ? t('goal.adhkarGo') : t('goal.adhkarBegin'))
      : g.kind === 'pages' || g.kind === 'surahs' ? t('goal.read') : g.kind === 'reels' ? t('goal.make') : g.kind === 'listen' ? t('goal.listen1') : t('goal.adhkarBegin');
    act = gChip(L, label, tp.on(() => { haptic(); goTo(); }), gc, g.kind === 'adhkar' && met);
  }
  // Once met, only the adhkar keep their button (to read them again); the chest is the claim.
  if (met && g.kind !== 'adhkar') act = null;
  const sub = g.kind === 'adhkar' ? (met ? t('goal.adhkarDone') : t('goal.adhkarOf', { n: g.done, of: g.target }))
    : g.kind === 'custom' && g.target === 1 ? (met ? t('goal.doneToday') : t('cg.mine')) : `${Math.min(g.done, g.target)} / ${g.target}`;
  const count = g.kind === 'adhkar' || (g.kind === 'custom' && g.target === 1) ? '' : `${Math.min(g.done, g.target)} / ${g.target}`;
  // Duolingo's quest row (Marwan 2026-12-08): plain on the card, the picture, the title (its button beside it) and the
  // bar with its chest sitting on the bar's end; the rows are parted by thin lines (goalsList).
  return row({ k: g.id, gap: 14, al: 'c', p: [6, 0, 6, 0] },
    litBox(g.id),
    await questIcon(g.kind, gc, met),
    colN({ grow: 1, gap: 6 },
      act ? row({ gap: 8, al: 'c' }, colN({ grow: 1 }, titleT(L, goalLabel(g))), act) : titleT(L, goalLabel(g)),
      barEnd(qBar(L, g.done / g.target, gc, track(L), count || sub, `g:${goalLabel(g)}`), await chestN(tp, lightFor(g), claimed ? 'open' : met ? 'ready' : 'locked', claim, 42), 42)));
}
/** `.goal-day`: the chest for meeting every goal, in amber. */
async function allRow(tp: Taps, L: Look, k: string, label: string, n: number, of: number, light: number, claimed: boolean, claim: () => void, doneLine = ''): Promise<N> {
  const met = n >= of;
  return row({ k, gap: 14, al: 'c', p: [6, 0, 6, 0] },
    litBox(k === 'wall' ? weekAllId() : 'all'),
    await questIcon('custom', AMBER, met && claimed),
    colN({ grow: 1, gap: 6 }, titleT(L, label),
      barEnd(qBar(L, n / of, AMBER, track(L), met && claimed && doneLine ? doneLine : `${n} / ${of}`, `w:${label}`), await chestN(tp, light, claimed ? 'open' : met ? 'ready' : 'locked', claim, 50), 50)));
}
/** Three goals at a time (me.ts `goalsList`): chests waiting, then the goals to do (closest first), then the done ones. */
/** Under the week's goals: the bigger goals picked for next week, or (a goal met and opened, none picked yet) a way back to
 *  the picker when its sheet was skipped. */
function weekNextNote(tp: Taps, L: Look, wk: GoalProgress[]): N | null {
  const nx = goalSettings().next?.weekly ?? {};
  const picked = (Object.keys(nx) as (keyof WeekGoals)[]).map((k) => goalText(k, nx[k] as number));
  if (picked.length) return row({ k: 'wknext', p: [4, 6, 0, 6], jc: 'c' }, tx(t('wkp.next', { goal: picked.join(SEP()) }), 13, L.accent, { wt: 800, ta: 'c' }));
  const g = wk.find((x) => weekClaimed(x.id) && weekStepsUp(x.kind as keyof WeekGoals, x.target).length);
  if (!g) return null;
  return row({ k: 'wkpick', jc: 'c', p: [2, 0, 0, 0] }, chip(L, t('wkp.again'), tp.on(() => void import('./weekPick').then((m) => m.openWeekPick(g.kind as keyof WeekGoals, g.target)))));
}
async function goalsList(tp: Taps, L: Look, list: GoalProgress[], key: string, week: boolean): Promise<N[]> {
  const SHOWN = 3;
  const sorted = order(list, week);
  const open = goalsOpen.has(key) || sorted.length <= SHOWN + 1;
  const out: N[] = [];
  for (const g of open ? sorted : sorted.slice(0, SHOWN)) {
    if (out.length) out.push(rule(L, `dv:${g.id}`));
    out.push(await goalRow(tp, L, g, week ? weekClaimed(g.id) : goalClaimed(g.id), () => void claimGoalChest(g).then(() => { if (week) void import('./weekPick').then((m) => m.maybeWeekPick(g)); })));
  }
  // The folded goals' pictures (icons, chests) are drawn ahead while idle, so More goals opens at once (Marwan 2026-12-05:
  // "it takes too long to drop down").
  if (!open) requestIdleCallbackSafe(() => { for (const g of sorted.slice(SHOWN)) void goalRow(new Taps(), L, g, week ? weekClaimed(g.id) : goalClaimed(g.id), () => {}).catch(() => {}); });
  if (sorted.length > SHOWN + 1) out.push(row({ jc: 'c', k: `more:${key}` }, chip(L, open ? t('goal.fewer') : t('goal.moreN', { n: sorted.length - SHOWN }), tp.on(() => {
    haptic(6);
    if (open) goalsOpen.delete(key); else goalsOpen.add(key);
    window.dispatchEvent(new Event('goals-changed'));
  }))));
  return out;
}
const EDIT = '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/></g>';
const CLOCK = '<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></g>';
type GoalTab = 'day' | 'week' | 'ch';
function chWaiting(): boolean {
  try {
    const c = JSON.parse(localStorage.getItem('rankCache') ?? 'null');
    const v = (c?.who === account()?.id ? c?.v?.challenges : undefined) as { incoming?: boolean; over?: boolean; claimed?: boolean; start?: string | null }[] | undefined;
    return !!v?.some((x) => x.incoming || (x.over && !x.claimed && x.start));
  } catch { return false; }
}
/** This week's rival, under the goals (Marwan 2026-12-07): both characters squared up, a score bar each; a tap opens the duel. */
async function rivalPart(tp: Taps, L: Look): Promise<N | null> {
  if (!account()) return null;
  const [rk, rp, { clt }] = await Promise.all([import('../../together/ranks'), import('./rivalParts'), import('../../i18n/challenges')]);
  void rk.myDuel().catch(() => {}); // a fresh answer is kept and repaints this card (`rank-cache`)
  const st = rk.peekKept<import('../../together/ranks').DuelState>('duel');
  if (!st?.on) return null;
  const d = st.duel, who = d ? (d.rival.private ? '…' : d.rival.name ?? '…') : '';
  return rp.rivalCard(tp, L, st, { me: myFigureCode(), you: clt('tq.you', { n: '' }).trim(), title: clt('du.title'), vs: clt('du.vs'), finding: clt('du.finding'),
    ahead: d ? clt('cl.ahead', { n: (d.me - d.them).toLocaleString() }) : '', behind: d ? clt('cl.behind', { name: who, n: (d.them - d.me).toLocaleString() }) : '',
    even: clt('cl.even'), ends: d ? `${clt('du.week')} ${roughLeft(resetsAt().week.getTime() - Date.now())}` : '',
    open: () => { haptic(8); void import('./duel').then((m) => m.openDuelNative(() => window.dispatchEvent(new Event('goals-changed')))); } });
}
async function goalsCard(tp: Taps, L: Look, want: GoalTab = goalTab): Promise<N> {
  const list = todayGoals(), wk = weekGoals();
  const withCh = !!account();
  const tab: GoalTab = want === 'ch' ? (withCh ? 'ch' : 'day') : wk.length ? want : 'day';
  const all = list.length > 0 && list.every((g) => g.done >= g.target);
  const dayReady = list.some((g) => g.done >= g.target && !goalClaimed(g.id)) || (all && list.length > 1 && !goalClaimed('all'));
  const wkAll = wk.length > 0 && wk.every((g) => g.done >= g.target);
  const weekReady = wk.some((g) => g.done >= g.target && !weekClaimed(g.id)) || (wkAll && wk.length > 1 && !weekClaimed(weekAllId()));
  // `.goal-seg`: an amber switch, the tab picked filled with its edge; a red dot on a side with a chest waiting.
  const seg = (v: GoalTab, label: string, dot: boolean) => colN({ k: v, label, grow: 1, al: 'c', jc: 'c', p: [8, 2, 8, 2], r: 12,
    tap: tp.on(() => { if (goalTab === v) return; goalTab = v; try { localStorage.setItem('meGoalTab', v); } catch { /* ignore */ } haptic(6); switchOnly(); }),
    ...(tab === v ? { bg: AMBER, edge: [3, '#ffb87400'] as [number, string] } : {}) },
  tx(label, label.length > 9 ? 12.5 : 13.5, tab === v ? '#ffffffff' : L.muted, { wt: 900, ln: 1 }),
  dot && tab !== v ? colN({ abs: [3, 3, null, null], w: 8, h: 8, r: 4, bg: '#ffff4d4f', bd: [2, L.card], anim: 'pulse' }) : null);
  const [editK, clockK] = await Promise.all([svgArt('goal-edit', EDIT, 18, 18, L.text), svgArt('goal-clock', CLOCK, 16, 16, L.dark ? '#ffffc154' : '#ffb06a00')]);
  const editTap = tp.on(() => void import('./goalEdit').then((m) => m.openGoalEditorNative()));
  const editBtn = colN({ w: 40, h: 40, r: 20, al: 'c', jc: 'c', bg: L.card, bd: [1, L.line], edge: [3, L.line], tap: editTap, label: t('goal.edit') }, img(editK, 18));
  const head = row({ gap: 10, al: 'c' },
    wk.length || withCh
      ? row({ grow: 1, gap: 0, p: [4, 4, 4, 4], r: 16, bg: mix(AMBER, L.card, 0.12) },
        seg('day', mpt('mp.today'), dayReady), wk.length ? seg('week', mpt('mp.week'), weekReady) : null, withCh ? seg('ch', mpt('mp.challenges'), chWaiting()) : null)
      : tx(t('goal.title'), 22, L.text, { wt: 900, grow: 1 }),
    editBtn);
  // The time left, Duolingo's way (Marwan 2026-12-08): no pill, a small clock and one rounded unit ("5 hours") in gold.
  const rs = resetsAt();
  const reset = tab === 'week' || (tab === 'day' && list.length)
    ? row({ gap: 5, al: 'c', p: [2, 0, 0, 0] }, img(clockK, 16),
      tx(roughLeft(rs[tab === 'week' ? 'week' : 'day'].getTime() - Date.now()).toLocaleUpperCase(), 13, L.dark ? '#ffffc154' : '#ffb06a00', { wt: 900, grow: 1 }))
    : null;
  const kids: (N | null)[] = [head, reset];
  // The other side's goals drawn ahead while idle, so switching Today / This week is at once (Marwan 2026-12-05).
  requestIdleCallbackSafe(() => { for (const g of (tab === 'week' ? list : wk).slice(0, 3)) void goalRow(new Taps(), L, g, g.week ? weekClaimed(g.id) : goalClaimed(g.id), () => {}).catch(() => {}); if (withCh && tab !== 'ch') void challengesN(new Taps(), L).catch(() => {}); if (list.some((g) => g.kind === 'dhikr')) { void import('../../ui/tasbih'); void import('./tasbih').then((m) => m.warmTasbih(L)); } });
  // "Open all n chests" (`.goal-harvest`) when two or more wait.
  const waiting = await waitingChests();
  if (waiting.length >= 2) {
    const P = rewardPalette();
    const starW = await svgArt('lstar18', LIGHT_STAR, 18, 18, '#ffffc83d');
    kids.push(row({ k: 'harvest', p: [12, 16, 12, 16], r: 16, jc: 'b', al: 'c', g: { a: 100, s: [[0, argb(P.deep)], [1, argb(P.deep2)]] }, edge: [4, mix(argb(P.n1), '#ff000000', 0.7)],
      tap: tp.on(() => { haptic(); void harvestChests(); }), label: mt('hv.open', { n: waiting.length }) },
    tx(mt('hv.open', { n: waiting.length }), 15, '#ffffffff', { wt: 800, grow: 1 }),
    row({ gap: 4, fit: true, al: 'c' }, img(starW, 18), tx(String(waiting.reduce((a, c) => a + c.light, 0)), 15, '#ffffffff', { wt: 800 }))));
  }
  if (tab === 'ch') kids.push(...await challengesN(tp, L));
  else if (tab === 'week') {
    if (wk.length > 1) kids.push(await allRow(tp, L, 'wall', t('wkg.chest'), wk.filter((g) => g.done >= g.target).length, wk.length, WEEK_ALL_LIGHT, weekClaimed(weekAllId()), () => void claimWeekChest()));
    kids.push(...await goalsList(tp, L, wk, 'week', true));
    const nextLine = weekNextNote(tp, L, wk);
    if (nextLine) kids.push(nextLine);
  } else {
    if (isFriday()) kids.push(await kahfBox(tp, L));
    const tip = goalTip();
    if (tip) kids.push(tipCard(tp, L, tip));
    if (list.length) kids.push(...await goalsList(tp, L, list, 'day', false)); else kids.push(subT(L, t('goal.none')));
    if (list.length > 1) kids.push(await allRow(tp, L, 'all', t('chest.day'), list.filter((g) => g.done >= g.target).length, list.length, ALL_LIGHT, goalClaimed('all'), () => void claimDayChest(), t('goal.allMet')));
    else if (all) kids.push(row({ p: [8, 12, 8, 12], r: 12, bg: alpha(L.accent, 0.14) }, tx(t('goal.allMet'), 13, L.accent, { wt: 600 })));
    if (list.length && stats('all').light > 0) kids.push(await lightStrip(tp, L));
  }
  // `.goal-links`: the tasbih, the adhkar when not a goal row, and "＋ Add your own goal".
  const [beadsK, sunK, moonK] = await Promise.all([iconArt('beads', 18, L.text), iconArt('sun', 18, L.text), iconArt('crescent', 18, L.text)]);
  const link = (k: string, ic: string | null, label: string, tap: string) => chip(L, label, tap, false, { k, ...(ic ? {} : {}) }, ic);
  kids.push(row({ gap: 6, wrap: true, p: [12, 0, 0, 0], k: 'links' },
    link('tb', beadsK, t('tb.title'), tp.on(() => void import('../../data/goalActions').then((m) => m.openTasbihFor()))),
    list.some((g) => g.kind === 'adhkar' && (g.period ?? 's') === 's') ? null : link('am', sunK, t('goal.adhkar'), tp.on(() => openAdhkarSession('s'))),
    list.some((g) => g.kind === 'adhkar' && g.period === 'm') ? null : link('pm', moonK, t('goal.adhkarM'), tp.on(() => openAdhkarSession('m'))),
    goalSettings().custom.length < CUSTOM_MAX ? link('own', null, `＋ ${t('cg.add')}`, tp.on(() => void import('./goalEdit').then((m) => m.openCustomGoalNative()))) : null));
  return meCard(L, { k: 'goals', gap: 10 }, ...kids);
}
/** Goals → Challenges: the weekly rival's pill, the friend challenges, "＋ Challenge a friend" (ui/challenges.ts `challengesPanel`). */
async function challengesN(tp: Taps, L: Look): Promise<N[]> {
  const [{ clt }, rk, { challengeCard }] = await Promise.all([import('../../i18n/challenges'), import('../../together/ranks'), import('./challengeCards')]);
  const redo = () => window.dispatchEvent(new Event('goals-changed'));
  if (!chLoaded) {
    chLoaded = true;
    void Promise.all([rk.myChallenges(true).catch(() => null), rk.myDuel(true).catch(() => null)]).then(([c, d]) => { chList = c; chDuel = d; redo(); });
    void rk.staleFirst(() => Promise.all([rk.myChallenges(false), rk.myDuel(false)])).then(([c, d]) => { if (!chList) { chList = c; chDuel = d; redo(); } }).catch(() => {});
  }
  const out: N[] = [];
  const d = chDuel?.duel;
  const toRanks = (v: string) => tp.on(() => { try { sessionStorage.setItem('rankView', v); } catch { /* ignore */ } location.hash = '#/ranks'; });
  if (d) {
    const sw = await iconArt('swords', 16, L.text);
    out.push(row({}, chip(L, clt('cl.duelPill', { name: d.rival.private ? '…' : d.rival.name ?? '…', me: d.me.toLocaleString(), them: d.them.toLocaleString() }), toRanks('league'), false, {}, sw)));
  }
  const cards: N[] = [];
  for (const c of (chList ?? []).filter((c) => !(c.expired && !c.asked) && !(c.over && c.claimed))) {
    const n = await challengeCard(tp, L, c, () => { chLoaded = false; redo(); });
    if (n) cards.push(n);
  }
  if (cards.length) out.push(colN({ gap: 10 }, ...cards));
  else if (chList) out.push(subT(L, clt('cl.none')));
  // One challenge waits for an answer at a time: no ＋ while one does.
  if (!rk.waitingChallenge(chList)) out.push(row({}, chip(L, `＋ ${clt('cl.find')}`, toRanks('friends'))));
  return out;
}
let chLoaded = false, chList: import('../../together/ranks').Challenge[] | null = null, chDuel: import('../../together/ranks').DuelState | null = null;
/** `.goal-tip`: at most one gentle suggestion a week. */
function tipCard(tp: Taps, L: Look, tip: GoalTip): N {
  const name = (n: number) => tip.kind === 'dhikr' ? `${t(DHIKR.find((x) => x.id === tip.dhikr)!.key as Key)} ×${n}` : goalText(tip.kind, n);
  return colN({ k: 'tip', gap: 8, p: [10, 12, 10, 12], r: 12, bg: alpha(L.accent, 0.1), bd: [1, alpha(L.accent, 0.35)] },
    tx(t(tip.up ? 'tip.up' : 'tip.down', { goal: name(tip.from), to: name(tip.to) }), 13, L.text, { wt: 500 }),
    row({ gap: 8 },
      chip(L, t('tip.yes'), tp.on(() => { acceptTip(tip); haptic(); toast(t('tip.done')); }), false, { bg: alpha(L.accent, 0.2), bd: [1, alpha(L.accent, 0.4)] }),
      chip(L, t('tip.no'), tp.on(() => dismissTip(tip)))));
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
    return [goalText('pages', v.pages), v.memorise ? goalText('memorise', v.memorise) : '', t('pace.dhikr', { n: dk }), v.adhkar ? t('goal.eAdhkar') : ''].filter(Boolean).join(SEP());
  };
  const h2 = cssText('h2.me-h'), sm = cssText('span.muted small');
  return meCard(L, { k: 'pace' }, tx(t('pace.title'), h2.z ?? 22, L.text, { wt: h2.wt ?? 900 }), tx(t('pace.sub'), sm.z ?? 13, L.muted, { wt: 500 }),
    ...(['gentle', 'steady', 'devoted'] as Pace[]).map((p) => {
      const bx = cssBox(`button.pace-opt${p === 'steady' ? ' rec' : ''}`);
      return colN({ k: p, gap: 2, ...bx, bd: p === 'steady' ? [2, L.accent] : bx.bd, tap: tp.on(() => { choosePace(p); haptic(); }) },
        tx(t(`pace.${p}` as Key), 16, L.text, { wt: 800 }), tx(line(p), sm.z ?? 13, L.muted, { wt: 500 }));
    }));
}

// —— Friday: Al-Kahf, inside the goals (me.css `.fri-box`) ——
async function kahfBox(tp: Taps, L: Look): Promise<N> {
  const since = new Date(); since.setHours(0, 0, 0, 0);
  const read = KAHF_PAGES.filter((p) => pageReadSince(p, since.getTime()));
  const met = read.length >= KAHF_PAGES.length, claimed = goalClaimed('kahf');
  const next = KAHF_PAGES.find((p) => !read.includes(p));
  const moon = await iconArt('crescent', 18, '#ffeaf6ef');
  return colN({ k: 'kahf', gap: 8, p: [12, 12, 12, 12], r: 18, g: { a: 160, s: [[0, '#ff0f2a3a'], [1, '#ff173a2c']] } },
    row({ gap: 8, al: 'c', jc: 'b' }, row({ gap: 6, al: 'c', fit: true }, img(moon, 18), tx(mpt('mp.fri.title'), 17, '#ffeaf6ef', { wt: 800 })),
      colN({ p: [4, 10, 4, 10], r: 99, fit: true, g: { a: 90, s: [[0, '#ffffd36b'], [1, '#ffffb347']] }, sh: [0, 14, '#66ffc85a'] }, tx(mpt('mp.fri.xp'), 13, '#ff2b1a00', { wt: 800 }))),
    row({ gap: 12, al: 'c', p: [10, 12, 10, 12], r: 18, bg: '#12ffffff' },
      colN({ grow: 1 }, titleT(L, mpt('mp.fri.kahf'), '#ffeaf6ef'), colN({ p: [5, 0, 3, 0] }, gBar(read.length / KAHF_PAGES.length, L.accent, '#1fffffff')),
        tx(mpt('mp.fri.pages', { n: read.length, of: KAHF_PAGES.length }), 13, '#ffcfe3d8', { wt: 500 })),
      met ? null : chip(L, t('goal.read'), tp.on(() => void import('../../ui/tabs').then((m) => m.goMushaf(`page:${next ?? KAHF_PAGES[0]}`)))),
      await chestN(tp, KAHF_LIGHT, claimed ? 'open' : met ? 'ready' : 'locked', () => void claimKahfChest())));
}

// —— the day's du'a lanterns ——
async function lanternsCard(tp: Taps, L: Look): Promise<N> {
  const dm = todayRec().dm ?? [];
  const { akt } = await import('../../i18n/adhkar');
  const [on, off] = await Promise.all([svgArt('ln', LANTERN, 26, 30, '#ffffc83d'), svgArt('ln', LANTERN, 26, 30, alpha(L.text, 0.25))]);
  const lit = LANTERNS.filter((k) => dm.includes(k)).length;
  // Simpler (Marwan 5 Dec, "busy"): the title with n of 7, the seven lanterns; the adhan du'a and starting a bedtime pact
  // are two small round buttons by the title, and a pact shows as a card only while it runs.
  const pk = await pactsN(tp, L, akt);
  const running = !!pacts?.some((p) => !p.over);
  const small = async (icon: string, label: string, f: () => void) => colN({ w: 36, h: 36, r: 18, al: 'c', jc: 'c', bg: alpha(L.text, 0.06), tap: tp.on(() => { haptic(); f(); }), label },
    img(await iconArt(icon, 18, L.text), 18));
  return meCard(L, { k: 'duas', gap: 10 },
    row({ gap: 8, al: 'c' }, tx(akt('du.moments'), 17, L.text, { wt: 900, grow: 1, ln: 1 }),
      row({ fit: true, p: [4, 10, 4, 10], r: 99, bg: alpha('#ffffc83d', lit ? 0.22 : 0.1) }, tx(`${lit}/${LANTERNS.length}`, 13, lit ? '#ffa86a00' : L.muted, { wt: 900 })),
      await small('mosque', akt('du.title.adhan'), () => openDuaSession('adhan' as 'wake')),
      running ? null : await small('moon', akt('bp.start'), () => void startPact())),
    row({ jc: 'b' }, ...LANTERNS.map((k) => {
      const [m, p] = k.split(':') as [string, string | undefined];
      return colN({ k, grow: 1, al: 'c', gap: 4, tap: tp.on(() => { haptic(); openDuaSession(m as 'wake', p as never); }), label: k },
        img(dm.includes(k) ? on : off, 26, 30), tx(p ? t(`pr.${p}` as Key) : akt(`du.short.${m}` as never), 11, L.muted, { wt: 700, ln: 1 }));
    })),
    ...pk);
}
async function startPact() {
  if (!account()) { void import('../../ui/account').then((m) => m.openAccount()); return; }
  try { const m = await import('../../together/pacts'); const r = await m.createPact(); await (await import('../../ui/pact')).share(r.code); } catch (e) { toast((e as Error).message); }
  refreshPacts();
}

// —— bedtime pacts (ui/pact.ts `paintPacts`): each running pact as a card with seven crescents per member ——
let pacts: import('../../together/pacts').Pact[] | null = null, pactsAt = 0, pactsBusy = false;
function loadPacts() {
  if (pactsBusy || !account() || Date.now() - pactsAt < 60_000) return;
  pactsBusy = true; pactsAt = Date.now();
  void import('../../together/pacts').then(async (m) => {
    void m.flushPactMark();
    void import('../../ui/pact').then((x) => x.resumePendingPact());
    try { pacts = (await m.myPacts()) ?? []; } catch { /* kept */ }
  }).finally(() => { pactsBusy = false; dispatchEvent(new Event('pacts-changed')); });
}
const refreshPacts = () => { pactsAt = 0; loadPacts(); };
async function pactsN(tp: Taps, L: Look, akt: typeof import('../../i18n/adhkar').akt): Promise<N[]> {
  loadPacts();
  const NIGHT = '#ff2a2466', GOLD = '#ffffd25e';
  const moonK = await iconArt('moon', 18, '#ffffffff');
  const start = row({ k: 'bp0', fit: true, gap: 6, al: 'c', p: [10, 16, 10, 16], r: 99, g: { a: 90, s: [[0, NIGHT], [1, '#ff4a3a8a']] }, edge: [3, '#40000000'], label: akt('bp.start'),
    tap: tp.on(async () => {
      haptic();
      if (!account()) { void import('../../ui/account').then((m) => m.openAccount()); return; }
      try { const m = await import('../../together/pacts'); const r = await m.createPact(); await (await import('../../ui/pact')).share(r.code); } catch (e) { toast((e as Error).message); }
      refreshPacts();
    }) }, img(moonK, 18), tx(akt('bp.start'), 14, '#ffffffff', { wt: 900 }));
  if (!account() || !pacts) return [];
  const running = pacts.filter((p) => !p.over || !p.claimed);
  const { rt } = await import('../../i18n/ranks');
  const { avatar } = await import('../../ui/rankAvatars');
  const cres = await Promise.all([svgArt('bp:on', '<path d="M15.5 3.2a9 9 0 1 0 5.3 15.1A7.6 7.6 0 0 1 15.5 3.2z" fill="currentColor"/>', 16, 16, GOLD), svgArt('bp:off', '<path d="M15.5 3.2a9 9 0 1 0 5.3 15.1A7.6 7.6 0 0 1 15.5 3.2z" fill="currentColor"/>', 16, 16, '#40ffffff')]);
  const cards: N[] = [];
  for (const p of running) {
    const mine = p.members.find((m) => m.face.me)?.nights.length ?? 0;
    const everyone = p.members.length >= 2 && p.members.every((m) => m.nights.length >= 7);
    const light = mine * 5 + (everyone ? 50 : 0);
    const rows = await Promise.all(p.members.map(async (m, i) => {
      const f = m.face;
      const av = await avDrawn(`bp:av:${f.private ? 'x' : `${f.avatar ?? 0}:${f.frame ?? 0}:${f.figure ?? ''}`}:${f.tier ?? 0}`, () => avatar(f.private ? null : f.avatar ?? 0, f.tier ?? 0, 30, f.frame ?? 0, f.figure), 30);
      return row({ k: `m${i}`, gap: 8, al: 'c' }, avImg(av, 30),
        colN({ grow: 1 }, tx(f.me ? akt('bp.you') : f.name ?? rt('rk.private'), 14, '#ffffffff', { wt: 800, ln: 1 })),
        row({ gap: 3, fit: true }, ...Array.from({ length: 7 }, (_, k) => {
          const on = m.nights.includes(k + 1), now = !p.over && k + 1 === p.night;
          return colN({ k: `n${k}`, w: 20, h: 20, r: 10, al: 'c', jc: 'c', bg: on ? '#26ffd25e' : '#12ffffff', bd: now ? [1.5, GOLD] : undefined, anim: now ? 'pulse' : undefined }, img(cres[on ? 0 : 1], 14, 14));
        })));
    }));
    cards.push(colN({ k: `bp:${p.id}`, gap: 10, p: [14, 14, 14, 14], r: 20, g: { a: 160, s: [[0, '#ff1b1740'], [1, '#ff342a66']] }, edge: [4, '#40000000'] },
      row({ gap: 8, al: 'c' }, img(moonK, 18), tx(akt('bp.title'), 16, '#ffffffff', { wt: 900, grow: 1 }),
        tx(p.over ? akt('bp.over') : akt('bp.night', { n: Math.min(7, p.night) }), 13, '#ccffffff', { wt: 700 })),
      ...rows,
      row({ gap: 8, al: 'c' },
        p.code ? chip(L, `＋ ${akt('bp.invite')}`, tp.on(() => { haptic(); void import('../../ui/pact').then((x) => x.share(p.code!)); })) : null,
        p.members.length === 1 && !p.code ? chip(L, akt('bp.leave'), tp.on(async () => { const m = await import('../../together/pacts'); await m.leavePact(p.id).catch(() => {}); refreshPacts(); })) : null,
        colN({ grow: 1 }),
        p.over && !p.claimed ? await chestN(tp, light, 'ready', () => void (async () => {
          const m = await import('../../together/pacts');
          const r = await m.claimPact(p).catch((e: Error) => { toast(e.message); return null; });
          if (r) await (await import('../../ui/celebrate')).celebrate({ kind: 'chest', title: akt('bp.title'), sub: r.everyone ? akt('bp.everyone') : akt('bp.kept', { n: r.kept }) }, document.createElement('button'), r.light);
          refreshPacts();
        })()) : null)));
  }
  void start;
  return cards;
}

// —— Light (`.lt-strip`): the lantern filling with this week's Light, today / week / month; tap → Your Light ——
async function lightStrip(tp: Taps, L: Look): Promise<N> {
  const P = rewardPalette(), n1 = argb(P.n1), n2 = argb(P.n2), n3 = argb(P.n3);
  const week = stats('week').light, month = stats('month').light, today = lightOn(dayKey());
  const fill = Math.min(1, week / Math.max(1, 7 * dayLightMax()));
  const stroke = mix(n2, '#ff888888', 0.7);
  const lan = await svgArt(`lt-lan:${Math.round(fill * 40)}:${n2}`,
    `<path d="M12 3h8M16 3v4" stroke="${css(stroke)}" stroke-width="2" stroke-linecap="round"/><defs><clipPath id="c"><rect x="5" y="${7 + 31 * (1 - fill)}" width="22" height="${31 * fill}"/></clipPath></defs>` +
    `<rect x="5" y="7" width="22" height="31" rx="9" fill="${css(alpha(n1, 0.1))}" stroke="${css(stroke)}" stroke-width="1.6"/>` +
    `<rect x="5" y="7" width="22" height="31" rx="9" clip-path="url(#c)" fill="${css(n2)}"/><path d="M11 41h10" stroke="${css(stroke)}" stroke-width="2" stroke-linecap="round"/>`,
    26, 36, L.text, '0 0 32 44');
  return row({ k: 'light', gap: 12, al: 'c', p: [10, 12, 10, 12], r: 12, bg: alpha(n1, 0.08), bd: [1, alpha(n2, 0.3)], tap: tp.on(() => openLightSheet()) },
    img(lan, 26, 36),
    colN({ grow: 1, gap: 2 }, tx(t('lt.today', { n: today }), 15, mix(n3, L.text, 0.7), { wt: 800 }), subT(L, t('lt.line', { week, month }))));
}
function openLightSheet() {
  haptic(6);
  void import('../kit').then(({ nativeSheet }) => nativeSheet(async (tp, L, close) => {
    const starK = await svgArt('lstar18', LIGHT_STAR, 18, 18, '#ffffc83d');
    const tile = (k: string, n: number, label: string, star = false) => colN({ k, grow: 1, gap: 2, p: [12, 12, 12, 12], r: 16, bg: L.card, bd: [1, L.line], edge: [3, L.line] },
      row({ gap: 4, al: 'c' }, star ? img(starK, 18) : null, tx(String(n), 22, L.text, { wt: 900 })), tx(label, 13, L.muted, { wt: 600 }));
    const lampK = await iconArt('lamp', 18, L.text);
    return colN({ gap: 12 },
      row({ gap: 8, al: 'c' }, tx(t('lt.title'), 20, L.text, { wt: 900, grow: 1 }),
        row({ w: 36, h: 36, r: 18, jc: 'c', al: 'c', tap: tp.on(close), label: t('common.close') }, tx('✕', 16, L.muted, { wt: 900 }))),
      row({ gap: 10 }, tile('left', wallet(), mpt('mp.toSpend'), true), tile('today', lightOn(dayKey()), t('lt.tToday'))),
      row({ gap: 10 }, tile('week', stats('week').light, t('lt.tWeek')), tile('month', stats('month').light, t('lt.tMonth'))),
      row({ gap: 10 }, tile('all', stats('all').light, mpt('mp.earnedAll')), colN({ grow: 1 })),
      row({}, chip(L, mpt('mp.lampWall'), tp.on(() => { close(); void import('../../ui/lampWall').then((m) => m.openLampWall()); }), false, {}, lampK)),
      subT(L, t('lt.help')));
  }));
}
