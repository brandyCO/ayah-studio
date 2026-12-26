// Me (#/me): a compact streak card (flame, count, this week), today's goals (pages, memorising, reels,
// dhikr, morning adhkar), today's prayer times, honest stats (this week against last week, month, all
// time), milestone badges, My library. Its settings (reading time per page, prayer method and lock
// screen, dhikr reminders) live on #/me/settings, with the way on to the app's menu.
import { hijriDate } from '../data/hijri';
import { richIcon } from './richIcon';
import { levelLabel, levelOf, myXp } from '../data/xp';
import { icon } from './icons';
const iconOf = icon;
import { setSoundsOn, soundsOn } from './sfx';
import { hapticsOn, setHapticsOn } from '../haptics';
import { setUsageOn, usageOn } from '../usage';
import './me.css';
import { eveningFrom, refreshAsr } from '../data/adhkar';
import { akt } from '../i18n/adhkar';
import { hdt } from '../i18n/hadith';
import { favouritesSection } from './favourite';
import { favouriteIds } from '../data/reciterDownload';
import { mushafOfflineRow } from './mushafOffline';
import { reciterById } from '../data/reciters';
import { dayKey, readLog } from '../data/readLog';
import { addMemorised, addDays, PAGE_TIMES, pageSeconds, setPageSeconds, stats, streak, weekOf, type Period, type Stats } from '../data/journey';
import { CUSTOM_MAX, CUSTOM_TIMES, DHIKR, DHIKR_GOALS, MEMO_GOALS, PACES, PAGE_GOALS, REEL_GOALS, acceptTip, choosePace, dismissTip, goalTip, goals, needsPace, setGoals, todayGoals, type CustomGoal, type DhikrId, type GoalProgress, type GoalTip, type Pace } from '../data/goals';
import { badgeDone, badgeStates, type BadgeDef, type BadgeGroup, type BadgeState } from '../data/badges';
import { badgeGoal, badgeName, bt, tierName, type BadgeKey } from '../i18n/badges';
import { dyt } from '../i18n/daily';
import { iconCard, newIconCard, seasonOfferCard } from './appIcons';
import { badgeMoment } from '../data/claims';
import { addCustom, claimBadge, claimGoal, goalClaimed, lightOn } from '../data/journey';
import { KAHF_LIGHT, KAHF_PAGES, isFriday, surprise } from '../data/friday';
import { allDays, pageReadSince } from '../data/journey';
import { ALL_LIGHT, BADGE_LIGHT, DUA_GOALS, LESSON_GOALS, WEEK_ALL_LIGHT, WEEK_LISTEN, WEEK_NIGHTS, WEEK_PAGES, WEEK_REELS, WEEK_SURAHS, dayLightMax, lightFor, resetsAt, weekAllId, weekClaimed, weekGoals } from '../data/goals';
import { bookmarks } from '../data/bookmarks';
import { recentPages } from '../data/history';
import { loadMeta, type SurahMeta } from '../data/quran';
import { daysText, lang, locale, setLang, surahName, t, type Key, uiRef } from '../i18n';
import '../i18n/late'; // the English strings outside the first page
import { LANGS } from '../i18n/langs';
import { whenQuiet } from '../quiet';
import { h, haptic, toast } from './dom';
import { mt } from '../i18n/moments';
import { flame, flameTier } from './flame';
import { isFireDay } from '../data/fireDays';
import { isCalm } from '../data/nightCalm';
import { dayMark } from './streakMoment';
import { rewardPalette, rgba } from './theme';
import { badgeArt } from './badge';
import { goMushaf, tabBar } from './tabs';
import { lightChip, star } from './lightChip';
import { wallet } from '../data/garden';
import { lastRead, pathMode, setPathMode, setReaderMode } from './prefs';
import { setTimeTint, timeTintOn } from './living';
import { currentTranslation, setTranslation, translationInfo } from '../data/translations';
import { accountLabel } from './account';
import { METHODS, PRAYERS, locatePrayer, prayerDay, prayerSettings, setPrayerSettings, type Method } from '../data/prayer';
import { REMINDER_TIMES, allowNotifications, dhikrReminders, setDhikrReminders } from './widgets';
import { isIOS, isNative, hasPlugin } from '../native';
import { PUBLIC_URL } from '../cloud/config';
import { ALERT_PRAYERS, BEFORE, SOUNDS, anyAlert, askExact, exactAllowed, prayerAlerts, previewSound, setPrayerAlerts } from './prayerAlerts';
import { widgetHint } from './widgetsPage';
import { account, onAccount, signIn, signInAvailable } from '../cloud/auth';
import { firstSyncPending, onSyncStatus, syncNow, syncStatus } from '../cloud/sync';
import { tick as tickNum } from './juice';
import { openAccount } from './account';
import { goalLabel, goalText } from './goalName';
import { dayCard, whyHere } from './firstSteps';
import { openPicker } from './todayCard';
import { currentPlan, journeyState } from '../data/journeys';
import { loadMushaf, type Mushaf } from '../data/mushaf';
import { fe, type FrontKey } from '../i18n/front';
import { AGES, learnerAge, setLearnerAge } from '../data/learner';
import { daysOpened, markRevealed, newReveal, revealed } from '../data/reveal';
import { boostsLeft, giftsOn, useBoost } from '../data/weekGift';
import { seasonCard } from './seasonCard';
import { RISK_TIMES, nudgeSettings, setNudgeSettings } from './nudges';
import { litMinutes, smartReminder } from '../data/usualTime';
import { chest } from './chest';
import { mpt } from '../i18n/mePages';
import { inboxBell } from './inbox';
import { VOICE_CHECK } from '../voiceCheck';

/** The support page (FAQ + contact form): the live site from the app, this site on the web. */
const supportUrl = () => `${isNative() ? PUBLIC_URL : import.meta.env.BASE_URL}support.html?lang=${lang() === 'ar' ? 'ar' : 'en'}`;

const minutes = (sec: number) => {
  const m = Math.floor(sec / 60);
  return m >= 60 ? t('me.hm', { h: Math.floor(m / 60), m: m % 60 }) : t('me.min', { n: m });
};
const timeLabel = (sec: number) => (sec % 60 ? t('me.minHalf', { n: Math.floor(sec / 60) }) : t('me.minN', { n: sec / 60 }));
/** "Read 2 pages", "Read 1 page"… (a goal's name for an amount). */
const parse = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };

let period: Period = 'week';
/** Which goals the goals card shows: today's or this week's (remembered on this device). */
type GoalTab = 'day' | 'week' | 'ch';
/** Goals lists opened past their first three this session (owner 2026-11-13: all at once was too much). */
const goalsOpen = new Set<string>();
/** The Challenges panel last drawn, shown again at once when the switch comes back to it. */
let lastCh: { el: HTMLElement; who: string | undefined; at: number } | null = null;
let goalTab: GoalTab = (() => { try { const v = localStorage.getItem('meGoalTab'); return v === 'week' || v === 'ch' ? v : 'day'; } catch { return 'day'; } })();
/** A friend challenge waits for an answer or a chest, from the Ranks answers kept on this device (no network). */
const challengeWaiting = () => {
  try {
    const c = JSON.parse(localStorage.getItem('rankCache') ?? 'null'); const v = (c?.who === account()?.id ? c?.v?.challenges : undefined) as { incoming?: boolean; over?: boolean; claimed?: boolean; start?: string | null }[] | undefined;
    return !!v?.some((c) => c.incoming || (c.over && !c.claimed && c.start));
  } catch { return false; }
};
/** Easy mode: bigger text and buttons everywhere (`html.easy`, localStorage `easyMode`). */
const easyOn = () => document.documentElement.classList.contains('easy');
function setEasy(on: boolean) {
  document.documentElement.classList.toggle('easy', on);
  try { localStorage.setItem('easyMode', on ? 'on' : 'off'); } catch { /* storage blocked */ }
  if (isNative()) void import('../native/nativeUi').then((m) => m.refreshTextScale()); // the kit's text follows
}

/** Seven days of gifts (src/ui/weekGifts.ts): Me's card, kept current when a gift is taken. */
function comingSlot(): HTMLElement | '' {
  giftsOn(daysOpened(), firstSyncPending());
  const slot = h('div', { class: 'co-slot' });
  void import('./weekGifts').then((m) => {
    let el: HTMLElement | '' = slot;
    const paint = () => {
      if (el && !el.isConnected) return;
      const next = m.weekGiftCard();
      if (el && next) el.replaceWith(next);
      else if (el) el.remove();
      el = next;
    };
    paint();
    window.addEventListener('weekgift-changed', paint);
  });
  return slot;
}
const unlockPlayed = (): string[] => { try { return JSON.parse(localStorage.getItem('unlockPlayed') ?? '[]'); } catch { return []; } };
/** "New for you": the shop, the room or the wardrobe on the day it first appears (src/data/reveal.ts). */
function revealCard(dressUp: (tab?: 'wardrobe') => void): HTMLElement | '' {
  const k = newReveal();
  if (!k) return '';
  const done = () => { markRevealed(k); card.remove(); };
  const go = () => {
    done();
    if (k === 'shop') void import('./shop').then((m) => m.openShop());
    else if (k === 'room') location.hash = '#/me/room';
    else dressUp('wardrobe');
  };
  const card = h('section', { class: 'me-card day-card rv-card' },
    h('span', { class: 'day-card-n' }, fe('rv.new')),
    h('b', {}, fe(`rv.${k}`)),
    h('p', { class: 'muted small' }, fe(`rv.${k}Text`)),
    h('div', { class: 'chips' },
      h('button', { class: 'chip on', onclick: go }, fe('rv.open')),
      h('button', { class: 'chip', onclick: done }, fe('rv.later'))));
  // Its moment (src/ui/unlock.ts): once, a moment after Me shows, when nothing else is on screen.
  if (!unlockPlayed().includes(k)) setTimeout(() => {
    if (!card.isConnected || unlockPlayed().includes(k) || document.querySelector('dialog[open], .cel')) return;
    try { localStorage.setItem('unlockPlayed', JSON.stringify([...unlockPlayed(), k])); } catch { /* storage blocked */ }
    void import('./unlock').then((m) => m.playUnlock(k, go, done));
  }, 1200);
  return card;
}

/** The doors on Me open these full screens: #/me/room, #/me/prayer, #/me/stats, #/me/library; and each notification
 *  kind its own (owner 2026-11-25): #/me/streak (the flame), #/me/goals (and #/me/challenges), #/me/badges, #/me/level,
 *  #/me/wardrobe. */
export const ME_PAGES = ['room', 'prayer', 'stats', 'library', 'streak', 'goals', 'badges', 'level', 'wardrobe'] as const;
export type MePage = (typeof ME_PAGES)[number];

function dialog(title: string, ...body: (Node | string | false)[]) {
  const close = () => d.close();
  const d = h('dialog', { class: 'sheet bottom' },
    h('div', { class: 'sheet-head' }, h('h2', {}, title), h('button', { class: 'icon-btn', 'aria-label': t('common.close'), onclick: close }, '✕')),
    ...body.filter((x): x is Node | string => x !== false));
  d.addEventListener('close', () => d.remove());
  d.addEventListener('click', (e) => { if (e.target === d) close(); });
  window.addEventListener('hashchange', close, { once: true });
  document.body.append(d);
  d.showModal();
  return d;
}

/** A badge's sheet: the medallion large, its goal and progress, or the day it was earned. */
export function openBadge(b: BadgeState, fresh = false) {
  const n = b.def.need;
  dialog(fresh ? t('bd.new') : t('bd.title'),
    h('div', { class: `bd-detail${fresh ? ' fresh' : ''}` },
      badgeArt(b.def.tier, b.def.icon, !!b.earned, 148),
      h('h3', {}, badgeName(b.def)),
      h('p', { class: 'muted' }, badgeGoal(b.def)),
      b.earned
        ? h('div', {}, h('p', { class: 'bd-when' }, t('bd.earned', { date: new Intl.DateTimeFormat(locale(), { dateStyle: 'medium' }).format(parse(b.earned)) })),
          h('button', { class: 'primary brand-btn', type: 'button', onclick: () => void import('./badgeShare').then((m) => m.shareBadge(b.def, b.earned)) }, dyt('dy.share')))
        : h('div', { class: 'bd-progress' }, h('span', { style: `width:${Math.round((100 * b.have) / n)}%` }), h('b', {}, b.def.fam === 'league' ? `${b.have} / ${n}` : `${b.have.toLocaleString()} / ${n.toLocaleString()}`))));
}

// What the goal rings and the Light lantern showed last (this session), so they fill on from there.
const ringWas = new Map<string, number>();

/** ‹ on Me's own screens: step back in history when Me opened it, so the phone's back button does not loop. */
const backToMe = (e: Event) => {
  let fromMe = false;
  try { fromMe = sessionStorage.getItem('meScroll') !== null; } catch { /* ignore */ }
  if (fromMe && history.length > 1) { e.preventDefault(); history.back(); }
};
const svgIcon = (cls: string, body: string) => {
  const el = h('span', { class: cls, 'aria-hidden': 'true' });
  el.innerHTML = `<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  return el;
};
const roomIcon = () => svgIcon('me-room-ic', '<path d="M4 11 12 4l8 7"/><path d="M6 10v9h12v-9"/><path d="M10 19v-5h4v5"/>');
const editIcon = () => svgIcon('goal-edit-ic', '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>');
const clockIcon = () => svgIcon('goal-reset-ic', '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>');
let lanternWas: number | undefined;

export async function showMe(root: HTMLElement, at?: string): Promise<() => void> {
  // #/me/challenges is the goals screen on its Challenges tab.
  if (at === 'challenges') { goalTab = 'ch'; at = 'goals'; }
  // Family is drawn by the phone: on the web Me shows, and the app is named.
  if (at === 'family') { history.replaceState(null, '', '#/me'); void Promise.all([import('./dom'), import('../i18n/family')]).then(([d, f]) => d.toast(f.fyt('fy.appOnly'))); }
  const page = (ME_PAGES as readonly string[]).includes(at ?? '') ? at as MePage : undefined;
  // The Goals tab (#/goals, owner decision 2026-11-30): the streak, Today's hifz and the goals, built from Me's own
  // live sections. Me itself keeps the character, the ayah of the day and its doors.
  const gh = at === '@goals';
  // Sent here to a tab (the inbox's friend challenges): open on it.
  try { const v = sessionStorage.getItem('meGoalTab'); if (v === 'ch' || v === 'week' || v === 'day') { goalTab = v; sessionStorage.removeItem('meGoalTab'); } } catch { /* ignore */ }
  const meta = await loadMeta();
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('lite');
  const hero = h('section', { class: 'me-hero' });
  // F2 (front-end review): day one shows the flame, one next step and today's goals; the rest comes over
  // the first days (du'a lanterns and the character from day 2, reminders from day 3), and rows still at zero hide.
  const opened = Object.values(allDays()).filter((r) => r.o).length;
  const dayOne = opened <= 1;
  // The streak card's sky follows the user's day in the same seven times as the du'a lanterns (owner request
  // 2026-11-11): before dawn, Fajr, Dhuhr, Asr, Maghrib, Isha, and the night's sleep, each its own sky. From the prayer
  // times when a location is set, else by the hour.
  const SKIES = ['wake', 'fajr', 'dhuhr', 'asr', 'maghrib', 'isha', 'sleep'] as const;
  const paintSky = async () => {
    const now = new Date(), hr = now.getHours() + now.getMinutes() / 60;
    let sky: (typeof SKIES)[number] = hr >= 3 && hr < 5 ? 'wake' : hr >= 5 && hr < 7 ? 'fajr' : hr >= 7 && hr < 15 ? 'dhuhr'
      : hr >= 15 && hr < 17.5 ? 'asr' : hr >= 17.5 && hr < 19 ? 'maghrib' : hr >= 19 && hr < 22 ? 'isha' : 'sleep';
    try {
      const p = await prayerDay(now);
      if (p) {
        const at = now.getTime(), M = 60_000, [fajr, sunrise, , asr, maghrib, isha] = p.map((d) => d.getTime());
        sky = at >= fajr - 120 * M && at < fajr ? 'wake' : at >= fajr && at < sunrise + 30 * M ? 'fajr' : at >= sunrise && at < asr ? 'dhuhr'
          : at >= asr && at < maghrib - 25 * M ? 'asr' : at >= maghrib - 25 * M && at < isha ? 'maghrib' : at >= isha && at < isha + 150 * M ? 'isha' : 'sleep';
      }
    } catch { /* by the hour, as above */ }
    for (const k of SKIES) hero.classList.toggle(`sky-${k}`, k === sky);
  };
  void paintSky();
  // Pieces earned for the character (streaks, seasons) wait here in a chest (src/ui/wardrobeCard.ts, lazy).
  const wardrobeSlot = h('div', { class: 'wd-slot' });
  // The character's room, decorated with prizes (src/ui/room.ts, lazy; only with a character).
  const roomSlot = h('div', { class: 'rm-slot' });
  const paintRoom = () => {
    let has = false;
    try { has = !!localStorage.getItem('rankFigure'); } catch { /* ignore */ }
    if (page !== 'room') { paintDoors(); return; }
    // The room is the whole screen: its own floating top bar, no tab bar.
    if (has) void import('./room').then((m) => {
      const bar = h('div', { class: 'rm-full-bar' },
        h('a', { class: 'icon-btn back-btn', href: '#/me', 'aria-label': mpt('mp.back'), onclick: backToMe }, icon('back', 22)),
        h('h1', {}, mpt('mp.room')),
        lightChip());
      const c = m.roomScreen(dressUp, bar);
      roomSlot.replaceChildren(c ?? '');
    });
    else roomSlot.replaceChildren(h('button', { class: 'primary me-make-fig', onclick: () => dressUp() }, mpt('mp.roomMake')));
  };
  const dressUp = (tab?: 'wardrobe') => void import('./figureBuilder').then((b) => {
    let code: string | null = null;
    try { code = localStorage.getItem('rankFigure') || null; } catch { /* ignore */ }
    b.openBuilder({ figure: code, wins: 0 }, () => { actorTried = false; meActor?.el.remove(); meActor = null; hero.querySelector('.me-ghost')?.remove(); placeActor(true); paintRoom(); }, tab);
  });
  if (revealed('wardrobe')) void import('./wardrobeCard').then((m) => {
    const c = m.wardrobeCard(() => dressUp('wardrobe'));
    if (c) wardrobeSlot.replaceChildren(c);
  });
  const goalsBox = h('section', { class: 'me-card' });
  // Gifts from friends (owner request 2026-11-12): each waits as a chest with who sent it.
  const giftSlot = h('div', { class: 'me-gifts' });
  // Painted whenever it may have changed (sign-in finishing after Me was built, Me shown again, a gift opened
  // elsewhere): Me stays alive between tabs, and a single paint at build time missed gifts for people whose account
  // was still being restored then (owner report 2026-11-23, "some users don't see the gift card").
  let giftsAt = 0;
  const paintGifts = () => {
    if (!account()) { giftSlot.replaceChildren(); return; }
    giftsAt = Date.now();
    void Promise.all([import('../together/lightGifts'), import('./giftArt')]).then(async ([g, art]) => {
      const list = await g.myGifts().catch(() => null);
      if (!list) return;
      giftSlot.replaceChildren(...list.map((x) => {
        const who = (x.from.private ? null : x.from.name) ?? mpt('mp.gift.someone');
        const open = () => void play(async () => { await (await import('./giftOpen')).playGift(x); }, paintGifts);
        const pic = h('button', { class: 'me-gift-go', type: 'button', 'aria-label': mpt('mp.gift.from', { name: who }), onclick: open });
        pic.innerHTML = art.giftThumb(x.item ? 150 : x.light, x.from.pid ?? x.from.name ?? x.id);
        return h('div', { class: 'me-gift' },
          h('span', { class: 'goal-txt' }, h('b', {}, mpt('mp.gift.from', { name: who })), h('span', { class: 'muted small' }, x.item ? mpt('mp.gift.piece') : mpt('mp.gift.light', { n: x.light }))),
          pic);
      }));
    });
  };
  paintGifts();
  const giftsAgain = () => { if (!root.classList.contains('screen-kept') && Date.now() - giftsAt > 20_000) paintGifts(); };
  const offGiftAcct = onAccount(() => paintGifts());
  const onGifts = () => paintGifts();
  window.addEventListener('gifts-changed', onGifts);
  // A friend's gift opened: both hands on the heart, grateful (phase 2 feelings, owner go 2026-12-01).
  const onOpened = () => setTimeout(() => { if (meActor?.el.isConnected) meActor.grateful(); }, 450);
  window.addEventListener('gifts-opened', onOpened);
  root.addEventListener('screen-shown', giftsAgain);
  // The day's string of du'a lanterns (src/ui/dayLanterns.ts, loaded with Me).
  const duaBox = h('section', { class: 'me-card dl-card', hidden: dayOne });
  const paintDuas = () => { if (!dayOne) void import('./dayLanterns').then((m) => m.paintDayLanterns(duaBox)); };
  // Asked once, right under the lanterns: reminders after each adhan and salah (owner request 2026-11-10).
  const duaAsk = h('div', { class: 'me-ask-slot' });
  const paintAsk = () => {
    let asked = true;
    try { asked = !!localStorage.getItem('duaNotesAsked'); } catch { /* ignore */ }
    const a = prayerAlerts();
    if (asked || a.duas || a.salah || page || opened < 3) { duaAsk.replaceChildren(); return; }
    const done = () => { try { localStorage.setItem('duaNotesAsked', '1'); } catch { /* ignore */ } duaAsk.replaceChildren(); };
    duaAsk.replaceChildren(h('section', { class: 'me-card me-ask' },
      h('span', { class: 'me-ask-ic', 'aria-hidden': 'true' }, icon('bell', 22)),
      h('div', { class: 'me-ask-txt' }, h('b', {}, mpt('mp.askTitle')), h('p', { class: 'muted small' }, mpt('mp.askBody')),
        h('div', { class: 'chips' },
          h('button', { class: 'chip on', onclick: async () => {
            haptic();
            done();
            if (prayerSettings().lat === null) {
              toast(t('pr.finding'));
              const r = await locatePrayer();
              if (!r.ok) toast(t(`pr.fail.${r.why}` as Key));
            }
            const ok = await import('./prayerAlerts').then((m) => m.turnOnDuaNotes());
            toast(ok || !isNative() ? mpt('mp.askDone') : t('rem.denied'));
          } }, mpt('mp.askYes')),
          h('button', { class: 'chip', onclick: done }, mpt('mp.askNo'))))));
  };
  const statsBox = h('section', { class: 'me-card' });
  /** The golden mushaf shelf (shelf.ts, loaded with the Stats page). */
  const shelfSlot = () => {
    const slot = h('div', { class: 'sh-slot' });
    void import('./shelf').then((m) => slot.replaceChildren(m.shelf((p) => goMushaf(`page:${p}`)))).catch(() => {});
    return slot;
  };
  const badgeBox = h('section', { class: 'me-card' });
  const libBox = h('section', { class: 'me-card' });
  // The streak and level screens' own parts (src/ui/meScreens.ts, loaded with them).
  const streakBox = h('section', { class: 'me-card sk-card' });
  const levelBox = h('section', { class: 'me-card lv-card' });
  const paintPages = () => {
    if (page === 'streak') void import('./meScreens').then((m) => m.paintStreakPage(streakBox));
    else if (page === 'level') void import('./meScreens').then((m) => m.paintLevelPage(levelBox));
  };
  const prayerBox = h('section', { class: 'me-card' });
  // A prize waiting (owner request 2026-11-19, "something so beautiful to claim"): the user's own character peeks
  // round the card's edge at it, and a tap lifts the card before the claim moment takes over.
  // A prize card on screen will likely be tapped: its moment and the sound engine are made ready while the phone is idle,
  // so the tap only plays (they cost ~60 ms of the tap's frame at 4x CPU when made then).
  let warmed = false;
  const warmClaim = () => {
    if (warmed) return;
    warmed = true;
    const go = () => { void import('./celebrate'); void import('./sfx').then((m) => m.warmSounds()); void import('./badge'); };
    if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 2500 }); else setTimeout(go, 800);
  };
  const peek = () => {
    warmClaim();
    const el = h('span', { class: 'pc-peek', 'aria-hidden': 'true' });
    let code: string | null = null;
    try { code = localStorage.getItem('rankFigure'); } catch { /* private */ }
    if (code) void import('./figure').then(({ parse, bustMarkup }) => {
      const f = parse(code);
      if (f) el.innerHTML = `<svg viewBox="1 1 38 38" width="58" height="58">${bustMarkup(f, 19)}</svg>`;
    });
    return el;
  };
  const liftCard = (el: HTMLElement) => { el.classList.add('lifting'); setTimeout(() => el.classList.remove('lifting'), 700); return el; };
  // Badges waiting for their Claim stay on Me itself; the rest of the badges live behind a door.
  const claimSlot = h('div', { class: 'me-claims' });
  // A season's icon while it lasts (src/ui/appIcons.ts seasonOfferCard): asked once per Me, kept across repaints.
  const seasonSlot = h('div', { class: 'aic-season-slot' });
  if (!page) void seasonOfferCard().then((c) => { if (c) seasonSlot.replaceChildren(c); }).catch(() => {});
  // F37: two or more prizes waiting (badges, new pieces, gifts) fold into one row that opens them one after another.
  const waitRow = h('div', { class: 'me-wait-slot' });
  let opening = false;
  const waiting = () => [
    ...claimSlot.querySelectorAll<HTMLElement>('.claim-badge'),
    ...giftSlot.querySelectorAll<HTMLElement>('.me-gift .me-gift-go'),
    ...wardrobeSlot.querySelectorAll<HTMLElement>('.wd-card .chest'),
  ];
  const paintWait = () => {
    if (opening) return;
    const n = waiting().length + Math.max(0, Number(claimSlot.dataset.more ?? 0));
    const fold = n >= 2 && !page;
    for (const el of [claimSlot, giftSlot, wardrobeSlot]) el.classList.toggle('me-folded', fold);
    waitRow.replaceChildren(fold ? h('button', { class: 'me-wait prize-card', onclick: (e: Event) => { liftCard(e.currentTarget as HTMLElement); void openAllWaiting(); } },
      h('span', { class: 'pc-art', 'aria-hidden': 'true' }, chest(60, 'ready', mpt('mp.wait.open'))),
      h('b', {}, mpt('mp.wait.n', { n })),
      h('span', { class: 'cb-go' }, mpt('mp.wait.open')),
      peek()) : '');
  };
  const openAllWaiting = async () => {
    opening = true;
    haptic(10);
    try {
      for (let i = 0; i < 40; i++) {
        const next = waiting()[0];
        if (!next) break;
        next.click();
        // Wait for its moment to start, then to end.
        for (let w = 0; w < 20 && !document.querySelector('.cel, .gm'); w++) await new Promise((r) => setTimeout(r, 100));
        while (document.querySelector('.cel, .gm')) await new Promise((r) => setTimeout(r, 200));
        await new Promise((r) => setTimeout(r, 350));
        if (!root.isConnected) return;
      }
    } finally {
      opening = false;
      paintWait();
    }
  };
  for (const el of [claimSlot, giftSlot, wardrobeSlot]) new MutationObserver(() => paintWait()).observe(el, { childList: true, subtree: true });
  const doors = h('nav', { class: 'me-doors', 'aria-label': t('me.title') });
  const prayerStrip = h('a', { class: 'me-pr-strip', href: '#/me/prayer' });
  let prayerLine = '';
  const timeFmt = new Intl.DateTimeFormat(locale(), { hour: 'numeric', minute: '2-digit' });
  // One letter a day where the letters differ (Arabic); else two, so Saturday and Sunday are not both "S" (G11).
  const narrowFmt = new Intl.DateTimeFormat(locale(), { weekday: 'narrow' });
  const shortFmt = new Intl.DateTimeFormat(locale(), { weekday: 'short' });
  const narrowUnique = new Set(Array.from({ length: 7 }, (_, i) => narrowFmt.format(new Date(2026, 0, 4 + i)))).size === 7;
  const dayFmt = { format: (d: Date) => (narrowUnique ? narrowFmt.format(d) : shortFmt.format(d).replace(/\.$/, '').slice(0, 2)) };
  const longDay = new Intl.DateTimeFormat(locale(), { weekday: 'long' });

  let heroSig = '';
  // Sync, as the user sees it: "Bringing your progress…" on a new phone, a quiet status line, and
  // progress from another phone counting up with a note (cloud/sync.ts).
  let shownDays = -1, arriving = false;
  let catchNext = false;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // The streak moment: once a day, the first time Me is open with today's flame lit — and only
  // while nothing else is open (the tasbih counter, a sheet, a reward moment), so it never cuts in.
  let streakPlaying = false;
  const maybeStreak = async () => {
    const s = streak();
    if (page || !gh || streakPlaying || !s.litToday || s.days < 1 || document.hidden || root.classList.contains('screen-kept')) return;
    let seen = '';
    try { seen = localStorage.getItem('flameSeen') ?? ''; } catch { /* ignore */ }
    if (seen === dayKey()) return;
    if (document.querySelector('dialog[open], .cel') || document.body.classList.contains('guiding')) return; // never over the tour
    // Not on the tap that opened Goals (QA gate 2026-12-07): once the screen was left alone a moment, else next time.
    streakPlaying = true;
    const { whenStill } = await import('../quiet');
    if (!(await whenStill(1800, 60_000)) || !root.isConnected || root.classList.contains('screen-kept') || document.body.classList.contains('guiding')) { streakPlaying = false; return; }
    try { localStorage.setItem('flameSeen', dayKey()); } catch { /* ignore */ }
    const week = s.week.map((w) => ({ ...w, label: dayFmt.format(parse(w.day)) }));
    // One moment: on a fire day (data/fireDays.ts) the character going up in flames stands in for the streak scene
    // (streakMoment.ts), never after it.
    void import('./streakMoment').then((m) => m.streakMoment(s.days, week, dayKey())).finally(() => {
      streakPlaying = false;
      catchNext = true;
      heroSig = '';
      paintHero();
    });
  };
  // The user's character (when they made one) stands on the streak card: it waves when Me opens and when
  // tapped, and cheers when the flame catches. Loaded only for people with a character.
  // No character yet: a soft outline waits in its place, and a tap opens the builder (character by default,
  // owner decision 2026-11-10).
  const showGhost = () => {
    if (dayOne) return;
    void import('../i18n/ranks').then(({ rt }) => {
      if (!hero.isConnected) return;
      const ghost = h('button', { class: 'me-actor me-ghost', type: 'button', 'aria-label': rt('fb.open'), onclick: () => {
        haptic(8);
        void import('./figureBuilder').then((m) => m.openBuilder({ figure: null, wins: 0 }, () => {
          ghost.remove(); actorTried = false; placeActor(true); paintRoom();
        }));
      } }, h('span', { class: 'me-ghost-fig', 'aria-hidden': 'true' }), h('span', { class: 'me-ghost-txt' }, rt('fb.open')));
      hero.append(ghost);
    });
  };
  let meActor: import('./actor').Actor | null = null;
  let actorTried = false;
  const placeActor = (cheer: boolean) => {
    if (meActor) { hero.append(meActor.el); if (cheer) setTimeout(() => meActor?.cheer(), 700); return; }
    if (actorTried) return;
    actorTried = true;
    let code: string | null = null;
    try { code = localStorage.getItem('rankFigure'); } catch { /* ignore */ }
    if (!code && account()) {
      // Made on another device: the account keeps it, so this device (the web too) fetches it once.
      // (`myFigure()` keeps '' when the account has none, so this is asked once.)
      let never = false;
      try { never = localStorage.getItem('rankFigure') === null; } catch { /* ignore */ }
      if (never) {
        void import('../together/ranks').then((m) => m.myFigure()).catch(() => null).then((c) => {
          if (!hero.isConnected) return;
          if (!c) { showGhost(); return; }
          actorTried = false;
          paintRoom();
          placeActor(false);
        });
        return;
      }
    }
    if (!code) { showGhost(); return; }
    void import('./actor').then((m) => {
      // The character follows the day: reading, sitting by its lantern at night, dozing after the bedtime du'a.
      let bedtime = false;
      try { bedtime = localStorage.getItem('bedtimeDone') === dayKey(new Date(Date.now() - 12 * 3600e3)); } catch { /* ignore */ }
      const look = m.dayLook(code, { read: (readLog()[dayKey()]?.length ?? 0) > 0, bedtime });
      // A rider stays in the saddle through the day (its own look); at night and in Ramadan's quiet moments it sits
      // down beside its mount.
      const riding = (look.mode === 'day' || look.mode === 'morning' || look.mode === 'reading') && m.ridesCode(code);
      meActor = m.actor(`me-actor day-${look.mode}`, riding ? code : look.code, { ride: riding });
      if (!meActor || !hero.isConnected) return;
      const a = meActor;
      // The character's level (all-time XP from Ranks) shows on it as gathered light.
      const xp = myXp();
      if (xp > 0) void import('./levelLook').then((l) => l.withLevel(a.el, levelOf(xp)));
      a.el.setAttribute('role', 'button');
      a.el.setAttribute('aria-hidden', 'true');
      if (look.mode === 'asleep') {
        m.poseClass(a.el, 'sleepy', true);
        a.el.append(...['z', 'z', 'Z'].map((z, i) => h('i', { class: 'fg-z', style: `--i:${i}` }, z)));
      }
      // Ramadan's quiet moments hold their face: sleepy over the suhoor water, eyes closed over the first date, in du'a on
      // the odd nights of the last ten. Taps only nod; no cheering on those nights.
      const still = look.mode === 'asleep' || look.mode === 'suhoor' || look.mode === 'iftar' || look.mode === 'qadr';
      if (look.mode === 'suhoor') a.face('sleepy', 0);
      else if (look.mode === 'iftar') a.face('peace', 0);
      else if (look.mode === 'qadr') a.face('dua', 0);
      // A tap greets you, then opens your own profile (owner 2026-11-26; the Room button stays on the card). Signed
      // out or not in the ranks yet, it goes into the room as before. The page itself is built ahead, hidden, in a quiet
      // moment before the tap (friends.ts prepareMyProfile), and comes right after the greeting starts (owner
      // 2026-11-30: "opening the profile from the character is slow"; it waited 380 ms for the wave).
      if (account()) whenQuiet(() => { void import('./room').catch(() => {}); void import('./friends').then((f) => f.prepareMyProfile()).catch(() => {}); }, 1500);
      a.el.addEventListener('click', () => {
        if (still) a.nod(); else a.wave();
        haptic(8);
        const page = account() ? import('./friends') : null;
        setTimeout(() => {
          if (!a.el.isConnected) return;
          void (page ? page.then((m) => m.openMyProfile()).catch(() => false) : Promise.resolve(false))
            .then((shown) => { if (!shown && revealed('room')) location.hash = '#/me/room'; });
        }, 140);
      });
      hero.append(a.el);
      // Me kept alive between tab taps (main.ts): it greets you again each time you come back to it.
      root.addEventListener('screen-shown', () => setTimeout(() => { if (a.el.isConnected) (still ? a.nod() : m.duaJustSaid() ? a.dua() : look.mode === 'night' ? a.nod() : a.wave()); }, 250));
      // Late at night (before the bedtime du'a) a big sleepy stretch; dozing after it, only a nod.
      const late = look.mode === 'night' && (new Date().getHours() >= 22 || new Date().getHours() < 4);
      // Eid (1–3 Shawwal, 10–13 Dhul Hijjah) is the one time of the year the character celebrates when it first appears.
      const hd = hijriDate(new Date()), eid = !!hd && ((hd.month === 10 && hd.day <= 3) || (hd.month === 12 && hd.day >= 10 && hd.day <= 13));
      setTimeout(() => (still ? a.nod() : cheer || eid ? a.cheer() : m.duaJustSaid() ? a.dua() : look.mode === 'morning' || late ? a.stretch() : look.mode === 'night' ? a.nod() : a.wave()), 600);
      // It reacts to how today is going (front-end backlog): proud once the flame is lit by reading, a look over at
      // the flame in the evening while it still waits, and calm (never sad) when the flame went out.
      setTimeout(() => {
        if (!a.el.isConnected || still) return;
        const st = streak();
        const lit = litMinutes(), hr = new Date().getHours();
        // Saved late in the evening: a hand wipes the forehead (phase 2 feelings, owner go 2026-12-01).
        if (st.litToday && lit !== null && lit >= 21 * 60 + 30) a.relief();
        else if (st.litToday) a.face(look.mode === 'reading' ? 'proud' : 'happy', 2600);
        else if (st.lost) a.face('calm', 2600);
        // Late and still waiting: a fist up, "let's do it"; earlier in the evening a look over at the flame.
        else if (hr >= 20 && st.days > 0) a.determined();
        else if (hr >= 17 && st.days > 0) {
          const fl = hero.querySelector('.flame, .me-flame');
          const r = a.el.getBoundingClientRect(), f = fl?.getBoundingClientRect();
          a.lean(f && f.left + f.width / 2 < r.left + r.width / 2 ? -1 : 1);
        }
      }, 2900);
    });
  };
  /** The streak's next target: the next day the character goes up in flames, with the way there as a bar. */
  const fireChip = (days: number, lit: boolean) => {
    let to = days + 1;
    while (!isFireDay(to)) to++;
    let from = days;
    while (from > 0 && !isFireDay(from)) from--;
    const left = to - days;
    const p = Math.max(0.06, Math.min(1, (days - from) / Math.max(1, to - from)));
    const label = left === 1 ? fe(lit ? 'st.fire1' : 'st.fire0', { m: to }) : fe('st.fireN', { n: left, m: to });
    return h('span', { class: 'me-chip me-fire', title: label },
      h('span', { class: 'me-fire-t' }, label), h('span', { class: 'me-fire-bar', 'aria-hidden': 'true' }, h('i', { style: `width:${Math.round(p * 100)}%` })));
  };
  const bedtimeTonight = () => { try { return localStorage.getItem('bedtimeDone') === dayKey(new Date(Date.now() - 12 * 3600e3)); } catch { return false; } };
  const hasFig = () => { try { return !!localStorage.getItem('rankFigure'); } catch { return false; } };
  const paintHero = () => {
    const s = streak();
    // Repaint only when something on the card changed (keeps the flame's animation running).
    const loading = firstSyncPending();
    const sig = JSON.stringify([s.days, s.litToday, s.weeks, s.best, s.freeze, s.extra, s.week, s.lost, hasFig(), myXp(), loading, document.documentElement.dataset.theme, gh && !needsPace() ? todayGoals().map((g) => g.done >= g.target) : 0]); // the flame is drawn in the theme's colours
    if (sig === heroSig) return;
    heroSig = sig;
    const fromOther = arriving && !loading && shownDays >= 0;
    const countFrom = fromOther && s.days > shownDays ? shownDays : -1;
    arriving = false;
    shownDays = loading ? -1 : s.days;
    const lost = loading ? undefined : s.lost; // the other phones' days are on their way: nothing is lost
    // Never lit yet (front-end review G2): no grey ember and no big 0 — the first flame waits, glowing at its edges.
    const first = !loading && s.days === 0 && s.best === 0 && !s.lost;
    const tier = loading || first ? flameTier(1, true) : flameTier(s.days, s.litToday); // a new phone: a small flame, never an ember
    const pip = (w: (typeof s.week)[number]) => h('span', { class: `me-pip ${w.state}`, title: longDay.format(parse(w.day)) },
      dayMark(w.state),
      h('span', { class: 'me-pip-d' }, dayFmt.format(parse(w.day))));
    // After the streak moment, the card's flame catches (flares up, sparks, the count ticks on).
    const catchNow = catchNext && s.litToday && !reduced;
    catchNext = false;
    const num = h('b', {}, loading ? '…' : String(catchNow ? s.days - 1 : s.days));
    hero.classList.toggle('loading', loading);
    const flameBox = h('div', { class: `me-flame${catchNow ? ' catch' : ''}${first ? ' waiting' : ''}` },
      first ? h('span', { class: 'me-flame-aura', 'aria-hidden': 'true' }) : '', flame(tier, gh ? 66 : 104, reduced), first ? '' : freezeBadge(s));
    hero.classList.toggle('first', first);
    if (gh) {
      // Goals (owner 2026-11-30, "creative, unique"): the streak card as a short sky that lights up with the day. The flame
      // and the count on one side, the character on the horizon, and a lantern hanging in the sky for each of today's
      // goals, lit as it is met; every lantern lit warms the whole sky. Tap → the full streak screen.
      const list = needsPace() ? [] : todayGoals();
      const lit = list.filter((g) => g.done >= g.target).length;
      hero.classList.add('compact');
      hero.classList.toggle('all-lit', !!list.length && lit === list.length);
      const lanterns = list.length ? h('div', { class: 'me-lns', role: 'img', 'aria-label': t('me.lanternsLit', { n: lit, m: list.length }) },
        ...list.map((g, k) => h('i', { class: g.done >= g.target ? 'on' : '', style: `--k:${k};--y:${Math.round(Math.sin(((k + 0.5) / list.length) * Math.PI) * 8)}px` }))) : '';
      hero.replaceChildren(
        h('div', { class: 'me-top me-top-go', role: 'link', tabindex: '0', 'aria-label': mpt('mp.stOpen'),
          onclick: () => { haptic(6); location.hash = '#/me/streak'; },
          onkeydown: (e: KeyboardEvent) => { if (e.key === 'Enter') location.hash = '#/me/streak'; } },
          flameBox,
          h('div', { class: 'me-top-txt' },
            first ? h('div', { class: 'me-count me-first' }, h('b', {}, fe('g2.title')))
              : h('div', { class: 'me-count' }, num, h('span', {}, t(s.days === 1 ? 'me.day' : 'me.days', { n: s.days }))),
            h('div', { class: 'me-dots', 'aria-hidden': 'true' }, ...s.week.map((w) => h('i', { class: w.state }))),
            list.length ? h('p', { class: 'me-status' }, t('me.lanternsLit', { n: lit, m: list.length })) : '')),
        lanterns);
      placeActor(catchNow);
      return;
    }
    hero.classList.remove('compact', 'all-lit');
    hero.replaceChildren(
      hasFig() && revealed('room') ? h('a', { class: 'me-room-btn', href: '#/me/room', 'aria-label': mpt('mp.room') }, roomIcon(), h('span', {}, mpt('mp.roomBtn'))) : '',
      h('div', page ? { class: 'me-top' } : { class: 'me-top me-top-go', role: 'link', tabindex: '0', 'aria-label': mpt('mp.stOpen'),
        onclick: () => { haptic(6); location.hash = '#/me/streak'; },
        onkeydown: (e: KeyboardEvent) => { if (e.key === 'Enter') location.hash = '#/me/streak'; } },
        flameBox,
        h('div', { class: 'me-top-txt' },
          first ? h('div', { class: 'me-count me-first' }, h('b', {}, fe('g2.title')))
            : h('div', { class: 'me-count' }, num, h('span', {}, t(s.days === 1 ? 'me.day' : 'me.days', { n: s.days }))),
          h('p', { class: 'me-status' }, first ? fe('g2.sub') : loading ? mpt(navigator.onLine ? 'mp.bringing' : 'mp.bringOffline') : s.days === 0 ? t('me.statusStart') : s.litToday ? t('me.statusLit') : t('me.statusKeep')))),
      lost ? lostCard(lost) : '',
      h('div', { class: 'me-week', role: 'list', 'aria-label': t('me.thisWeek') }, ...s.week.map(pip)),
      h('div', { class: 'me-chips' },
        !loading && s.days > 0 ? fireChip(s.days, s.litToday) : '',
        s.weeks ? h('span', { class: 'me-chip' }, t(s.weeks === 1 ? 'me.week1' : 'me.weeks', { n: s.weeks })) : '',
        s.best > s.days ? h('span', { class: 'me-chip' }, t('me.best', { n: s.best })) : '',
        myXp() > 0 ? h('a', { class: 'me-chip me-level', href: page === 'level' ? '#/ranks' : '#/me/level' }, levelLabel(levelOf(myXp()))) : ''));
    placeActor(catchNow);
    if (fromOther) {
      if (countFrom >= 0) tickNum(num, s.days, { from: countFrom, ms: 900 });
      const note = h('span', { class: 'me-arrived', role: 'status' }, mpt('mp.fromOther'));
      hero.append(note);
      setTimeout(() => note.remove(), 3600);
    }
    if (catchNow) {
      const canvas = h('canvas', { class: 'me-sparks', 'aria-hidden': 'true' });
      hero.append(canvas);
      void import('./sparks').then(({ sparks }) => setTimeout(() => {
        const P = rewardPalette();
        const fx = sparks(canvas, [rgba(P.n1, 1), rgba(P.n3, 1), rgba(P.hi, 1)]);
        const f = flameBox.getBoundingClientRect();
        const c = canvas.getBoundingClientRect();
        fx.burst(f.left + f.width / 2 - c.left, f.top + f.height * 0.45 - c.top, 34, 0.55);
        num.textContent = String(s.days);
        num.classList.add('tick');
        haptic(14);
        setTimeout(() => { fx.stop(); canvas.remove(); }, 2600);
      }, 650));
    }
  };

  // --- rewards: a met goal or a new badge waits for its Claim tap, then its moment plays ---
  let playing = false;
  const play = async (run: () => Promise<void>, mark: () => void) => {
    if (playing) return;
    playing = true;
    try {
      await run();
    } finally {
      playing = false;
      mark();
      void import('./nudges').then((m) => m.afterGoodMoment());
    }
  };
  const openAdhkarSession = (p: 's' | 'm') => { haptic(); void import('./adhkar').then((m) => m.openAdhkar(p)); };
  // A chest: its Light, and now and then a surprise inside (double the Light), shown as a prize of its own.
  const rollUp = (id: string) => {
    const r = Math.random();
    return Math.max(surprise(id), r < 1 / 70 ? 4 : r < 1 / 70 + 1 / 20 ? 3 : r < 1 / 70 + 1 / 20 + 1 / 7 ? 2 : 1);
  };
  const openChest = (id: string, base: number, m: { title: string; sub: string; kicker?: string }, from?: Element, up?: number) => {
    // Tapping can upgrade the chest (owner 2026-11-24, "like Brawl Stars", ×4 the rarest): ×2 about 1 in 7, ×3 1 in 20,
    // ×4 1 in 70; a day's seeded surprise is at least ×2. Only ever adds Light, never costs any.
    const x = up ?? rollUp(id);
    // Double Light from the gift calendar: the next chests hold twice their Light (taken as the chest opens).
    const b = useBoost();
    const n = base * x * b;
    const tag = (txt: string, label: string) => ({ kind: 'item' as const, art: h('span', { class: 'cel-x2' }, txt), label, rare: true });
    const extra = [...(x > 1 ? [tag(`×${x}`, fe('ch.up', { n: x }))] : []), ...(b > 1 ? [tag('×2', fe('wg.boostOn'))] : [])];
    return play(
      () => import('./celebrate').then((c) => c.celebrate({ kind: 'chest', ...m,
        loot: extra.length ? [{ kind: 'light', n }, ...extra] : undefined, up: x }, from, n)),
      () => claimGoal(id, n));
  };
  // Fewer, bigger moments: one daily goal is a quiet tick (the chest pops open where it is and its Light flies to the
  // counter); the full-screen chest is kept for the big ones (every goal met, the week, a surprise ×2, Al-Kahf, badges).
  const quietChest = async (id: string, n: number, from: Element) => {
    if (playing) return;
    playing = true;
    try {
      haptic(10);
      // It opens on the tap itself (owner 2026-12-07: it waited before opening): lid up at once, the Light after.
      if (from.classList.contains('ready')) from.classList.replace('ready', 'open');
      from.animate([{ scale: '.9 .86' }, { scale: '1.25 .8', offset: 0.3 }, { scale: '.9 1.15', offset: 0.65 }, { scale: '1' }], { duration: 420, easing: 'ease-out' });
      void import('./sfx').then((m) => { m.sfx.open(0, 0); setTimeout(() => m.sfx.pop(0), 120); });
      const r = from.getBoundingClientRect();
      const tickEl = h('span', { class: 'goal-tick', 'aria-hidden': 'true', style: `left:${r.left + r.width / 2}px;top:${r.top}px` }, `+${n} ✦`);
      document.body.append(tickEl);
      setTimeout(() => tickEl.remove(), 1300);
      const c = await import('./celebrate');
      c.flyLight(from, 0);
      // The list keeps its order until the Light has flown, so nothing moves under the tick.
      await new Promise((r) => setTimeout(r, 950));
      claimGoal(id, n);
    } finally {
      playing = false;
      void import('./nudges').then((m) => m.afterGoodMoment());
    }
  };
  const claimGoalRow = (g: GoalProgress, from?: Element) => {
    // A daily goal opens quietly in place, unless its chest got upgraded or Double Light is on: then the full moment.
    const x = rollUp(g.id);
    return !g.week && from && x === 1 && !boostsLeft()
      ? quietChest(g.id, lightFor(g), from)
      : openChest(g.id, lightFor(g), { title: goalLabel(g), sub: t('cel.goalSub') }, from, x);
  };
  const claimAll = (from?: Element) => openChest('all', ALL_LIGHT, { title: t('cel.allTitle'), sub: t('cel.allSub'), kicker: t('cel.all') }, from);
  const claimKahf = (from?: Element) => openChest('kahf', KAHF_LIGHT, { title: mpt('mp.fri.kahf'), sub: mpt('mp.fri.kahfDone'), kicker: mpt('mp.fri.title') }, from);
  const claimBadgeNow = (b: BadgeDef, from?: Element) => {
    // Felt at once (owner 2026-11-20: "a little lag when I pressed on claiming the badge"): a tap and a click on the
    // press itself, before the moment's code runs.
    haptic(10);
    void import('./sfx').then((m) => m.sfx.pop(0));
    return claimBadgeInner(b, from);
  };
  const claimBadgeInner = (b: BadgeDef, from?: Element) => play(
    () => import('./celebrate').then((m) => {
      const k = badgeMoment(b);
      return m.celebrate(k === 'flame' ? { kind: 'flame', badge: b, days: b.need } : { kind: k, badge: b }, from, BADGE_LIGHT[b.tier]);
    }),
    () => claimBadge(b.id, BADGE_LIGHT[b.tier]));

  // --- today's goals ---
  // Bars fill from where they were (0 the first time this session) to where they are now.
  const bar = (id: string, pct: number) => {
    const fill = h('i', { style: `--p:${still ? pct : (ringWas.get(id) ?? 0)}` });
    if (!still && ringWas.get(id) !== pct) requestAnimationFrame(() => requestAnimationFrame(() => fill.style.setProperty('--p', String(pct))));
    ringWas.set(id, pct);
    return h('span', { class: 'goal-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(Math.round(pct * 100)) }, fill);
  };
  // A goal's chest: resting until the goal is met, then shaking to be opened; open once claimed.
  const goalChest = (id: string, light: number, met: boolean, open: (el: HTMLElement) => void, week = false) => {
    const claimed = week ? weekClaimed(id) : goalClaimed(id);
    const state = claimed ? 'open' : met ? 'ready' : 'locked';
    const el = chest(light, state, t(claimed ? 'chest.opened' : met ? 'chest.open' : 'chest.locked', { n: light }), open);
    el.dataset.gid = id; // a notification's Claim opens this very chest (meFocusId)
    return el;
  };
  const goalRow = (g: GoalProgress) => {
    const met = g.done >= g.target;
    const pct = Math.min(1, g.done / g.target);
    let act: Node | string = '';
    if (g.kind === 'dhikr') act = h('button', { class: 'chip', onclick: () => void import('./tasbih').then((m) => m.openTasbih(g.dhikr as DhikrId)) }, t('goal.count'));
    else if (g.kind === 'memorise') act = h('span', { class: 'goal-step' },
      h('button', { class: 'chip', 'aria-label': t('goal.less'), onclick: () => { addMemorised(-1); haptic(); } }, '−'),
      h('button', { class: 'chip', 'aria-label': t('goal.more'), onclick: () => { addMemorised(1); haptic(); } }, '+'));
    else if (g.kind === 'adhkar') act = h('button', { class: `chip${met ? ' on' : ''}`, onclick: () => openAdhkarSession(g.period ?? 's') },
      met ? t('goal.adhkarAgain') : g.done ? t('goal.adhkarGo') : t('goal.adhkarBegin'));
    else if (g.kind === 'duas') act = h('button', { class: 'chip', onclick: () => { haptic(); void import('./dayLanterns').then((m) => m.openNextMoment()); } }, t('goal.adhkarBegin'));
    else if (g.kind === 'lessons') act = h('a', { class: 'chip', href: '#/learn' }, t('goal.adhkarBegin'));
    else if (g.kind === 'nights') act = h('button', { class: 'chip', onclick: () => { haptic(); void import('./adhkar').then((m) => m.openDuas('sleep')); } }, t('goal.adhkarBegin'));
    else if (g.kind === 'pages') act = h('a', { class: 'chip', href: '#/' }, t('goal.read'));
    else if (g.kind === 'reels') act = h('a', { class: 'chip', href: '#/drafts' }, t('goal.make'));
    else if (g.kind === 'surahs') act = h('a', { class: 'chip', href: '#/' }, t('goal.read'));
    else if (g.kind === 'listen') act = h('button', { class: 'chip', onclick: () => goMushaf('listen') }, t('goal.listen1'));
    else if (g.kind === 'custom') {
      const c = g.custom!;
      act = c.target === 1
        ? h('button', { class: `chip${met ? ' on' : ''}`, 'aria-pressed': String(met), onclick: () => { addCustom(c.id, met ? -1 : 1, 1); haptic(); } }, met ? t('goal.doneMark') : t('goal.markDone'))
        : h('span', { class: 'goal-step' },
          h('button', { class: 'chip', 'aria-label': t('goal.less'), onclick: () => { addCustom(c.id, -1, c.target); haptic(); } }, '−'),
          h('button', { class: 'chip', 'aria-label': t('goal.more'), onclick: () => { addCustom(c.id, 1, c.target); haptic(); } }, '+'));
    }
    // Once met, only the adhkar keep their button (to read them again); the chest is the claim.
    if (met && g.kind !== 'adhkar') act = '';
    return h('div', { class: `goal k-${g.kind}${met ? ' met' : ''}` },
      h('span', { class: 'goal-txt' },
        h('b', {}, goalLabel(g)),
        bar(g.id, pct),
        h('span', { class: 'muted small' }, g.kind === 'adhkar' ? (met ? t('goal.adhkarDone') : t('goal.adhkarOf', { n: g.done, of: g.target }))
          : g.kind === 'custom' && g.target === 1 ? (met ? t('goal.doneToday') : t('cg.mine')) : `${Math.min(g.done, g.target)} / ${g.target}`)),
      act,
      goalChest(g.id, lightFor(g), met, (el) => void claimGoalRow(g, el), !!g.week));
  };
  // The day's chest: every goal met today.
  const dayRow = (list: GoalProgress[]) => {
    const n = list.filter((g) => g.done >= g.target).length;
    const all = n === list.length;
    return h('div', { class: `goal-day${all ? ' met' : ''}` },
      h('span', { class: 'goal-txt' },
        h('b', {}, t('chest.day')),
        bar('all', n / list.length),
        h('span', { class: 'muted small' }, all && goalClaimed('all') ? t('goal.allMet') : `${n} / ${list.length}`)),
      goalChest('all', ALL_LIGHT, all, (el) => void claimAll(el)));
  };
  // The harvest: every goal chest waiting (today's and this week's) opened in one moment.
  const waitingChests = () => {
    const out: { id: string; label: string; light: number }[] = [];
    const list = todayGoals(), wk = weekGoals();
    for (const g of list) if (g.done >= g.target && !goalClaimed(g.id)) out.push({ id: g.id, label: goalLabel(g), light: lightFor(g) });
    if (list.length > 1 && list.every((g) => g.done >= g.target) && !goalClaimed('all')) out.push({ id: 'all', label: t('chest.day'), light: ALL_LIGHT });
    if (isFriday() && !goalClaimed('kahf')) {
      const since = new Date(); since.setHours(0, 0, 0, 0);
      if (KAHF_PAGES.every((p) => pageReadSince(p, since.getTime()))) out.push({ id: 'kahf', label: mpt('mp.fri.kahf'), light: KAHF_LIGHT });
    }
    for (const g of wk) if (g.done >= g.target && !weekClaimed(g.id)) out.push({ id: g.id, label: goalLabel(g), light: lightFor(g) });
    if (wk.length > 1 && wk.every((g) => g.done >= g.target) && !weekClaimed(weekAllId())) out.push({ id: weekAllId(), label: t('wkg.chest'), light: WEEK_ALL_LIGHT });
    return out;
  };
  const harvestAll = () => {
    const list = waitingChests();
    if (list.length < 2) return;
    haptic();
    for (const c of list) c.light *= surprise(c.id) * useBoost();
    void play(() => import('./harvest').then((m) => m.harvest(list)), () => { for (const c of list) claimGoal(c.id, c.light); });
  };
  const harvestBtn = () => {
    const list = waitingChests();
    if (list.length < 2) return '';
    return h('button', { class: 'goal-harvest', onclick: harvestAll },
      h('span', {}, mt('hv.open', { n: list.length })), h('b', {}, star(), ` ${list.reduce((a, c) => a + c.light, 0)}`));
  };
  // Three goals at a time: chests waiting first, then the goals still to do (closest to done first), then the ones
  // done; the rest behind "More".
  const SHOWN = 3;
  const goalsList = (list: GoalProgress[], key: string) => {
    const rank = (g: GoalProgress) => {
      const met = g.done >= g.target;
      const claimed = g.id.startsWith('w:') ? weekClaimed(g.id) : goalClaimed(g.id);
      return met ? (claimed ? 2 : 0) : 1;
    };
    const sorted = list.map((g, i) => ({ g, i, r: rank(g), p: Math.min(1, g.done / g.target) }))
      .sort((a, b) => a.r - b.r || (a.r === 1 ? b.p - a.p : 0) || a.i - b.i).map((x) => x.g);
    const open = goalsOpen.has(key) || sorted.length <= SHOWN + 1;
    const box = h('div', { class: 'goals' }, ...(open ? sorted : sorted.slice(0, SHOWN)).map(goalRow));
    if (sorted.length > SHOWN + 1) {
      box.append(h('button', { class: 'chip goals-more', 'aria-expanded': String(open), onclick: () => {
        haptic(6);
        if (open) goalsOpen.delete(key); else goalsOpen.add(key);
        paintGoals();
      } }, open ? t('goal.fewer') : t('goal.moreN', { n: sorted.length - SHOWN })));
    }
    return box;
  };
  // This week's goals (reset at Friday Maghrib, like Ranks): their own rows and chest for all of them.
  const claimWeekAll = (from?: Element) => openChest(weekAllId(), WEEK_ALL_LIGHT, { title: t('wkg.allTitle'), sub: t('wkg.allSub'), kicker: t('wkg.title') }, from);
  const weekBox = () => {
    const list = weekGoals();
    if (!list.length) return '';
    const n = list.filter((g) => g.done >= g.target).length;
    const all = n === list.length;
    return h('div', { class: 'week-goals' },
      list.length > 1 ? h('div', { class: `goal-day${all ? ' met' : ''}` },
        h('span', { class: 'goal-txt' },
          h('b', {}, t('wkg.chest')),
          bar(weekAllId(), n / list.length),
          h('span', { class: 'muted small' }, `${n} / ${list.length}`)),
        goalChest(weekAllId(), WEEK_ALL_LIGHT, all, (el) => void claimWeekAll(el), true)) : '',
      goalsList(list, 'week'));
  };
  // Friday (owner request 2026-11-12): double XP all day, and Al-Kahf as a quest with its own chest.
  const fridayBox = () => {
    if (!isFriday()) return '';
    const since = new Date(); since.setHours(0, 0, 0, 0);
    const read = KAHF_PAGES.filter((p) => pageReadSince(p, since.getTime()));
    const met = read.length >= KAHF_PAGES.length;
    const next = KAHF_PAGES.find((p) => !read.includes(p));
    return h('div', { class: 'fri-box' },
      h('div', { class: 'fri-head' }, h('b', {}, icon('crescent', 18), mpt('mp.fri.title')), h('span', { class: 'fri-xp' }, mpt('mp.fri.xp'))),
      h('div', { class: `goal k-kahf${met ? ' met' : ''}` },
        h('span', { class: 'goal-txt' }, h('b', {}, mpt('mp.fri.kahf')), bar('kahf', read.length / KAHF_PAGES.length),
          h('span', { class: 'muted small' }, mpt('mp.fri.pages', { n: read.length, of: KAHF_PAGES.length }))),
        met ? '' : h('button', { class: 'chip', onclick: () => goMushaf(`page:${next ?? KAHF_PAGES[0]}`) }, t('goal.read')),
        goalChest('kahf', KAHF_LIGHT, met, (el) => void claimKahf(el))));
  };
  // "Resets in 05:12:09" (owner 2026-11-12: "include the seconds, so it gets more urgency"): ticks every second
  // while Me is on screen; the week shows its days first ("6 d 05:12:09").
  const leftText = (ms: number) => {
    const s = Math.max(0, Math.floor(ms / 1000));
    const d = Math.floor(s / 86400), hh = Math.floor((s % 86400) / 3600), mm = Math.floor((s % 3600) / 60), ss = s % 60;
    const clock = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
    return d ? `${daysText(d)} ${clock}` : clock;
  };
  // The time left sits as a small clock pill under the Today / This week / Challenges switch.
  const resetText = (el: HTMLElement) => {
    const left = leftText(resetsAt()[el.dataset.reset as 'day' | 'week'].getTime() - Date.now());
    el.lastChild!.textContent = left;
    // The spoken label changes once a minute, not every second.
    const full = t('wkg.resets', { left: left.slice(0, -3) });
    if (el.title !== full) { el.title = full; el.setAttribute('aria-label', full); }
  };
  const resetLabel = (which: 'day' | 'week') => {
    const el = h('span', { class: 'goal-reset', 'data-reset': which, role: 'timer' }, clockIcon(), h('span', { class: 'goal-reset-lbl' }, t('wkg.resetsLbl')), h('b', {}));
    resetText(el);
    return el;
  };
  const paintResets = () => root.querySelectorAll<HTMLElement>('.goal-reset').forEach(resetText);
  // Light (Noor): what claimed goals gathered today, this week and this month, private to the user.
  // The lantern fills with this week's Light against what seven days of today's goals could give.
  const lightStrip = () => {
    const week = stats('week').light;
    const month = stats('month').light;
    const today = lightOn(dayKey());
    const fill = Math.min(1, week / Math.max(1, 7 * dayLightMax()));
    const lantern = h('span', { class: 'lt-lantern', 'aria-hidden': 'true' });
    lantern.innerHTML = `<svg viewBox="0 0 32 44"><path d="M12 3h8M16 3v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><defs><clipPath id="lt-c"><rect x="5" y="7" width="22" height="31" rx="9"/></clipPath></defs><rect x="5" y="7" width="22" height="31" rx="9" class="lt-glass"/><rect x="5" y="7" width="22" height="31" clip-path="url(#lt-c)" class="lt-fill" style="--fill:${still ? fill : (lanternWas ?? 0)}"/><path d="M11 41h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
    if (!still && lanternWas !== fill) {
      const r = lantern.querySelector<SVGElement>('.lt-fill')!;
      requestAnimationFrame(() => requestAnimationFrame(() => r.style.setProperty('--fill', String(fill))));
    }
    lanternWas = fill;
    return h('button', { class: 'lt-strip', onclick: openLight },
      lantern,
      h('span', { class: 'lt-txt' },
        h('b', {}, t('lt.today', { n: today })),
        h('span', { class: 'muted small' }, t('lt.line', { week, month }))));
  };
  const openLight = () => {
    const all = stats('all').light;
    dialog(t('lt.title'),
      h('div', { class: 'lt-sheet' },
        h('div', { class: 'me-tiles' },
          h('div', { class: 'me-tile lt-left' }, h('span', { class: 'me-tile-n' }, star(), h('b', {}, String(wallet()))), h('span', {}, mpt('mp.toSpend'))),
          ...([['lt.tToday', lightOn(dayKey())], ['lt.tWeek', stats('week').light], ['lt.tMonth', stats('month').light], ['lt.tAll', all]] as [Key, number][])
            .map(([k, n]) => h('div', { class: 'me-tile' }, h('span', { class: 'me-tile-n' }, h('b', {}, String(n))), h('span', {}, k === 'lt.tAll' ? mpt('mp.earnedAll') : t(k))))),
        h('button', { class: 'chip lt-lamps', onclick: (e: Event) => { (e.currentTarget as HTMLElement).closest('dialog')?.close(); void import('./lampWall').then((m) => m.openLampWall()); } }, icon('lamp', 18), mpt('mp.lampWall')),
        h('p', { class: 'muted small' }, t('lt.help'))));
  };
  // A first pace (once), then the goals; at most one gentle suggestion a week.
  const paceCard = () => h('div', { class: 'pace' },
    h('p', { class: 'muted small' }, t('pace.sub')),
    ...(['gentle', 'steady', 'devoted'] as Pace[]).map((p) => h('button', { class: `pace-opt${p === 'steady' ? ' rec' : ''}`, onclick: () => { choosePace(p); haptic(); } },
      h('b', {}, t(`pace.${p}` as Key)), h('span', { class: 'muted small' }, paceLine(p)))));
  const paceLine = (p: Pace) => {
    const v = PACES[p];
    const dk = Object.values(v.dhikr).reduce((a, b) => a + (b ?? 0), 0);
    return [goalText('pages', v.pages), v.memorise ? goalText('memorise', v.memorise) : '', t('pace.dhikr', { n: dk }), v.adhkar ? t('goal.eAdhkar') : '']
      .filter(Boolean).join(' · ');
  };
  const tipLabel = (tip: GoalTip, n: number) => tip.kind === 'dhikr'
    ? `${t(DHIKR.find((x) => x.id === tip.dhikr)!.key as Key)} ×${n}` : goalText(tip.kind, n);
  const tipCard = (tip: GoalTip) => h('div', { class: `goal-tip${tip.up ? ' up' : ''}` },
    h('p', {}, t(tip.up ? 'tip.up' : 'tip.down', { goal: tipLabel(tip, tip.from), to: tipLabel(tip, tip.to) })),
    h('div', { class: 'chips' },
      h('button', { class: 'chip on', onclick: () => { acceptTip(tip); haptic(); toast(t('tip.done')); } }, t('tip.yes')),
      h('button', { class: 'chip', onclick: () => dismissTip(tip) }, t('tip.no'))));
  // One clear next step (front-end review, owner go-ahead 2026-11-13): the single most useful thing to do now, with
  // one button: light today's flame, then the adhkar whose time it is, then today's journey portion, then the goal
  // closest to done; when all is done, a quiet way to end the day. Replaces Noor's line and the journey card (the
  // journey sits in the card's footer).
  const nextBox = h('section', { class: 'me-card me-next', 'aria-live': 'polite' });
  let jm: Mushaf | null = null;
  void loadMushaf().then((m) => { jm = m; paintNext(); }).catch(() => {});
  const goFor = (g: GoalProgress, pageGo: () => void): (() => void) | null => {
    switch (g.kind) {
      case 'pages': case 'surahs': return pageGo;
      case 'listen': return () => goMushaf('listen');
      case 'dhikr': return () => void import('./tasbih').then((m) => m.openTasbih(g.dhikr as DhikrId));
      case 'adhkar': return () => openAdhkarSession(g.period ?? 's');
      case 'duas': return () => void import('./dayLanterns').then((m) => m.openNextMoment());
      case 'nights': return () => void import('./adhkar').then((m) => m.openDuas('sleep'));
      case 'lessons': case 'memorise': return () => { location.hash = '#/learn'; };
      case 'reels': return () => { location.hash = '#/drafts'; };
      default: return null;
    }
  };
  const KIND_IC: Record<string, string> = { pages: 'book', surahs: 'book', listen: 'listen', dhikr: 'beads', duas: 'lamp', nights: 'crescent', lessons: 'sprout', memorise: 'sprout', reels: 'film' };
  // Friday Maghrib → Sunday: "Your week is ready", a story card to share (src/ui/weekStory.ts), once a week.
  const storySlot = h('div', {});
  if (!page) void import('./weekStory').then((m) => {
    if (!m.storyDue()) return;
    const close = () => { m.storySeen(); storySlot.replaceChildren(); };
    storySlot.replaceChildren(h('section', { class: 'me-card ws-card' },
      h('span', { class: 'ws-ic', 'aria-hidden': 'true' }, icon('star', 26)),
      h('span', { class: 'ws-txt' }, h('b', {}, fe('ws.ready')), h('span', { class: 'muted small' }, fe('ws.readySub'))),
      h('button', { class: 'primary brand-btn', onclick: () => { haptic(10); void m.shareStory().then(() => storySlot.replaceChildren()); } }, fe('ws.share')),
      h('button', { class: 'icon-btn ws-x', 'aria-label': t('common.close'), onclick: close }, icon('close', 18))));
  }).catch(() => {});
  // On the three days of Eid al-Fitr: "Your year is ready", the year from last Eid to this one (src/ui/yearStory.ts).
  const yearSlot = h('div', {});
  if (!page) void import('./yearStory').then((m) => {
    if (!m.yearDue()) return;
    const close = () => { m.yearSeen(); yearSlot.replaceChildren(); };
    yearSlot.replaceChildren(h('section', { class: 'me-card ws-card yr-card' },
      h('span', { class: 'ws-ic', 'aria-hidden': 'true' }, icon('crescent', 26)),
      h('span', { class: 'ws-txt' }, h('b', {}, fe('yr.ready')), h('span', { class: 'muted small' }, fe('yr.readySub'))),
      h('button', { class: 'primary brand-btn', onclick: () => { haptic(10); void m.shareYear().then(() => yearSlot.replaceChildren()); } }, fe('yr.share')),
      h('button', { class: 'icon-btn ws-x', 'aria-label': t('common.close'), onclick: close }, icon('close', 18))));
  }).catch(() => {});
  let nextSig = '';
  // The user's own character beside the step (their face, outfit and background), the step's sign on a badge.
  const nextFace = (ic: string) => {
    const plain = h('span', { class: 'nx-ic', 'aria-hidden': 'true' }, richIcon(ic, 38));
    let code: string | null = null;
    try { code = localStorage.getItem('rankFigure'); } catch { /* private */ }
    if (code) void import('./figure').then(({ parse, bustMarkup }) => {
      const f = parse(code);
      if (!f || !plain.isConnected && !plain.parentNode) return;
      plain.className = 'nx-ic nx-me';
      plain.innerHTML = `<svg viewBox="1 1 38 38" width="60" height="60">${bustMarkup(f, 19)}</svg>`;
      plain.append(h('span', { class: 'nx-badge' }, richIcon(ic, 28)));
    });
    return plain;
  };
  const paintNext = () => {
    if (page) return;
    const list = needsPace() ? [] : todayGoals();
    const lit = streak().litToday;
    const js = jm ? journeyState(jm) : null;
    const pageGo = () => goMushaf(js?.next ? `page:${js.next}` : undefined);
    // The adhkar whose time it is: the evening ones once they show (from Asr), the morning ones until noon.
    const hour = new Date().getHours();
    const adhkar = list.find((g) => g.kind === 'adhkar' && g.done < g.target && (g.period === 'm' || hour < 12));
    type Step = { k: string; ic: string; title: string; sub: string; btn: string; go: () => void; p?: number };
    let step: Step | null = null;
    if (!lit) step = { k: 'pages', ic: 'flame', title: fe('nx.flame'), sub: fe('nx.flameSub'), btn: fe('nx.read'), go: pageGo };
    else if (adhkar) step = { k: 'adhkar', ic: adhkar.period === 'm' ? 'crescent' : 'sun', title: fe(adhkar.period === 'm' ? 'nx.eve' : 'nx.morn'),
      sub: adhkar.done ? fe('nx.of', { n: adhkar.done, of: adhkar.target }) : fe('nx.adhkarSub'), btn: fe(adhkar.done ? 'nx.continue' : 'nx.begin'),
      go: () => openAdhkarSession(adhkar.period ?? 's'), p: adhkar.done / adhkar.target };
    else if (isCalm() && !bedtimeTonight()) step = { k: 'sleep', ic: 'crescent', title: fe('nc.title'), sub: fe('nc.sub'), btn: fe('nx.begin'),
      go: () => void import('./adhkar').then((m) => m.openDuas('sleep')) };
    else if (js && !js.done && js.today > 0 && js.next) step = { k: 'pages', ic: 'book', title: fe(js.today === 1 ? 'nx.portion1' : 'nx.portion', { n: js.today }),
      sub: fe('nx.of', { n: js.read, of: js.total }), btn: fe('nx.open'), go: pageGo, p: js.read / js.total };
    else {
      const open = list.filter((g) => g.done < g.target && goFor(g, pageGo)).sort((a, b) => b.done / b.target - a.done / a.target)[0];
      if (open) step = { k: open.kind, ic: KIND_IC[open.kind] ?? 'target', title: goalLabel(open), sub: fe('nx.of', { n: open.done, of: open.target }),
        btn: fe(open.done ? 'nx.continue' : 'nx.begin'), go: goFor(open, pageGo)!, p: open.done / open.target };
    }
    // No goals yet (the pace card below is the next step) or none to show: no card.
    if (!step && !list.length) { nextSig = ''; nextBox.hidden = true; nextBox.replaceChildren(); return; }
    nextBox.hidden = false;
    // Everything met: one step towards what brought the user here (asked after the tour), else Listen.
    if (!step) {
      const why = whyHere();
      const lessonsDone = list.some((g) => g.kind === 'lessons' && g.done >= g.target);
      if (why.includes('memorise') && !lessonsDone) step = { k: 'lessons', ic: 'sprout', title: fe('why.nxMemorise'), sub: fe('why.nxMemoriseSub'), btn: fe('nx.begin'), go: () => { location.hash = '#/learn'; } };
      else if (why.includes('understand')) step = { k: 'pages', ic: 'translation', title: fe('why.nxUnderstand'), sub: fe('why.nxUnderstandSub'), btn: fe('nx.open'), go: () => { setReaderMode('translation'); location.hash = lastRead(); } };
      else if (why.includes('reels') && !list.some((g) => g.kind === 'reels' && g.done >= g.target)) step = { k: 'reels', ic: 'film', title: fe('why.nxReels'), sub: fe('why.nxReelsSub'), btn: fe('nx.begin'), go: () => goMushaf('pick') };
      else if (why.includes('dhikr')) step = { k: 'dhikr', ic: 'beads', title: fe('why.nxDhikr'), sub: fe('why.nxDhikrSub'), btn: fe('nx.begin'), go: () => void import('./tasbih').then((m) => m.openTasbih()) };
    }
    step ??= { k: 'done', ic: 'check', title: fe('nx.done'), sub: fe('nx.doneSub'), btn: fe('nx.listen'), go: () => goMushaf('listen') };
    const plan = currentPlan();
    const foot = js && !js.done ? `${t(`jr.${js.id}` as Key)} · ${t('jr.dayOf', { day: Math.min(js.day, js.days), n: js.days })}` : plan ? '' : t('jr.start');
    const sig = JSON.stringify([step.k, step.title, step.sub, step.p, foot]);
    if (sig === nextSig) return;
    const fresh = nextSig !== '';
    nextSig = sig;
    nextBox.className = `me-card me-next nx-${step.k}`;
    const go = step.go;
    nextBox.replaceChildren(
      h('p', { class: 'nx-kicker' }, fe('nx.kicker')),
      h('div', { class: 'nx-row' },
        nextFace(step.ic),
        h('span', { class: 'nx-txt' }, h('b', {}, step.title), h('span', { class: 'muted small' }, step.sub),
          step.p ? h('span', { class: 'nx-bar', 'aria-hidden': 'true' }, h('i', { style: `width:${Math.round(Math.min(1, step.p) * 100)}%` })) : '')),
      h('button', { class: `primary brand-btn nx-go${step.k === 'done' ? ' quiet' : ''}`, onclick: () => { haptic(10); go(); } }, step.btn),
      foot ? h('button', { class: 'nx-foot muted small', onclick: openPicker }, foot, ' ›') : '');
    if (fresh && !matchMedia('(prefers-reduced-motion: reduce)').matches) nextBox.animate([{ opacity: 0.4, translate: '0 6px' }, { opacity: 1, translate: '0 0' }], { duration: 320, easing: 'cubic-bezier(.2,.9,.3,1.2)' });
  };
  const paintGoals = () => {
    paintNext();
    if (needsPace()) {
      goalsBox.replaceChildren(h('h2', { class: 'me-h' }, t('pace.title')), paceCard());
      return;
    }
    const list = todayGoals();
    const all = list.length > 0 && list.every((g) => g.done >= g.target);
    const tip = goalTip();
    const wk = weekGoals();
    // A chest waiting to be opened on the other side shows as a dot on its switch.
    const dayReady = list.some((g) => g.done >= g.target && !goalClaimed(g.id)) || (all && list.length > 1 && !goalClaimed('all'));
    const wkAll = wk.length > 0 && wk.every((g) => g.done >= g.target);
    const weekReady = wk.some((g) => g.done >= g.target && !weekClaimed(g.id)) || (wkAll && wk.length > 1 && !weekClaimed(weekAllId()));
    // Challenges (owner 2026-11-12): friend challenges beside Today and This week, for people signed in.
    const withCh = !!account();
    const tab: GoalTab = goalTab === 'ch' ? (withCh ? 'ch' : 'day') : wk.length ? goalTab : 'day';
    const pick = (v: GoalTab) => {
      if (goalTab === v) return;
      goalTab = v;
      try { localStorage.setItem('meGoalTab', v); } catch { /* ignore */ }
      haptic(6);
      paintGoals();
    };
    const seg = (v: GoalTab, label: string, dot: boolean) => h('button', {
      class: `goal-seg-b${tab === v ? ' on' : ''}`, role: 'tab', 'aria-selected': String(tab === v), onclick: () => pick(v),
    }, label, dot && tab !== v ? h('i', { class: 'goal-seg-dot', 'aria-label': mpt('mp.weekReady') }) : '');
    const chBox = h('div', { class: 'goal-ch' });
    if (tab === 'ch') {
      // Instant (owner 2026-11-20: "one to two seconds to load challenges"): the panel shown last time comes back at once,
      // else it is drawn from the answers this phone kept, then the fresh answer replaces it.
      const who = account()?.id;
      const prev = lastCh?.who === who ? lastCh : null;
      if (prev) chBox.append(prev.el);
      const show = (el: HTMLElement | null) => { if (el && chBox.isConnected) { lastCh = { el, who, at: Date.now() }; chBox.replaceChildren(el); } };
      const fill = (fresh: boolean) => void import('./challenges').then((m) => m.challengesPanel(() => fill(true), fresh)).then(show).catch(() => {});
      if (!prev) void import('./challenges').then((m) => m.challengesPanel(() => fill(true), false, true)).then(show).catch(() => {});
      // Asked again only when the last answer is more than 15 s old (the switch repaints often).
      if (!prev || Date.now() - prev.at > 15_000) fill(true);
    } else if (withCh) {
      const warm = () => void import('./challenges');
      if ('requestIdleCallback' in window) requestIdleCallback(warm, { timeout: 3000 }); else setTimeout(warm, 1500);
    }
    const body = tab === 'ch' ? [chBox] : tab === 'week'
      ? [weekBox()]
      : [fridayBox(), tip ? tipCard(tip) : '',
        // The goals first, then the chest for meeting all of them (front-end review G5).
        list.length ? goalsList(list, 'day') : h('p', { class: 'muted' }, t('goal.none')),
        list.length > 1 ? dayRow(list) : all ? h('p', { class: 'goal-all' }, t('goal.allMet')) : '',
        list.length && stats('all').light > 0 ? lightStrip() : ''];
    goalsBox.replaceChildren(
      h('div', { class: 'me-row goal-head' },
        wk.length || withCh
          ? h('div', { class: 'goal-seg', role: 'tablist', 'aria-label': t('goal.title') }, seg('day', mpt('mp.today'), dayReady),
            wk.length ? seg('week', mpt('mp.week'), weekReady) : '', withCh ? seg('ch', mpt('mp.challenges'), challengeWaiting()) : '')
          : h('h2', { class: 'me-h' }, t('goal.title')),
        h('button', { class: 'chip goal-edit', onclick: openGoalEditor, 'aria-label': t('goal.edit'), title: t('goal.edit') }, editIcon())),
      // The countdown sits on its own line under the switch (owner 2026-11-12: with Challenges the head was too full).
      tab === 'week' || (tab === 'day' && list.length) ? h('div', { class: 'goal-reset-row' }, resetLabel(tab)) : '',
      harvestBtn(),
      ...body,
      h('div', { class: 'goal-links chips' },
        h('button', { class: 'chip tb-open', onclick: () => void import('./tasbih').then((m) => m.openTasbih()) }, icon('beads', 18), t('tb.title')),
        // The adhkar keep a way in here only when they are not a goal row already.
        list.some((g) => g.kind === 'adhkar' && (g.period ?? 's') === 's') ? '' : h('button', { class: 'chip', onclick: () => openAdhkarSession('s') }, icon('sun', 18), t('goal.adhkar')),
        list.some((g) => g.kind === 'adhkar' && g.period === 'm') ? '' : h('button', { class: 'chip', onclick: () => openAdhkarSession('m') }, icon('crescent', 18), t('goal.adhkarM')),
        goals().custom.length < CUSTOM_MAX ? h('button', { class: 'chip', onclick: () => openCustom() }, `＋ ${t('cg.add')}`) : ''));
  };
  /** Add or change one of the user's own goals. */
  function openCustom(c?: CustomGoal) {
    const cur: CustomGoal = c ? { ...c, days: [...c.days] } : { id: Date.now().toString(36), name: '', target: 1, days: [] };
    const name = h('input', { class: 'search', maxlength: 40, placeholder: t('cg.placeholder'), value: cur.name, 'aria-label': t('cg.name') });
    const wd = new Intl.DateTimeFormat(locale(), { weekday: 'short' });
    const order = [1, 2, 3, 4, 5, 6, 0];
    const chip = (label: string, on: () => boolean, tap: () => void) => {
      const b = h('button', { class: `chip${on() ? ' on' : ''}`, 'aria-pressed': String(on()), onclick: () => { tap(); paint(); } }, label);
      return b;
    };
    const times = h('div', { class: 'chips' });
    const days = h('div', { class: 'chips' });
    const paint = () => {
      times.replaceChildren(...CUSTOM_TIMES.map((n) => chip(n === 1 ? t('cg.once') : `×${n}`, () => cur.target === n, () => { cur.target = n; })));
      days.replaceChildren(chip(t('cg.every'), () => !cur.days.length, () => { cur.days = []; }),
        ...order.map((d) => chip(wd.format(new Date(2026, 0, 4 + d)), () => cur.days.includes(d), () => {
          cur.days = cur.days.includes(d) ? cur.days.filter((x) => x !== d) : [...cur.days, d];
          if (cur.days.length === 7) cur.days = [];
        })));
    };
    paint();
    const d = dialog(t(c ? 'cg.edit' : 'cg.title'),
      h('div', { class: 'sheet-scroll goal-editor' },
        h('label', { class: 'goal-edit' }, h('b', {}, t('cg.name')), name),
        h('div', { class: 'goal-edit' }, h('b', {}, t('cg.times')), times),
        h('div', { class: 'goal-edit' }, h('b', {}, t('cg.days')), days),
        h('p', { class: 'muted small' }, t('cg.private')),
        h('div', { class: 'chips cg-actions' },
          h('button', { class: 'primary brand-btn', onclick: () => {
            cur.name = name.value.trim().slice(0, 40);
            if (!cur.name) { name.focus(); return; }
            const g = goals();
            const i = g.custom.findIndex((x) => x.id === cur.id);
            if (i >= 0) g.custom[i] = cur; else if (g.custom.length < CUSTOM_MAX) g.custom.push(cur);
            setGoals(g);
            d.close();
          } }, t('cg.save')),
          c ? h('button', { class: 'chip', onclick: () => {
            const g = goals();
            g.custom = g.custom.filter((x) => x.id !== cur.id);
            setGoals(g);
            d.close();
          } }, t('cg.delete')) : '')));
    if (!c) setTimeout(() => name.focus(), 50);
  }
  function openGoalEditor() {
    const g = goals();
    const row = (label: string, list: readonly number[], cur: number, set: (n: number) => void, fmt = (n: number) => String(n)) =>
      h('div', { class: 'goal-edit' }, h('b', {}, label), h('div', { class: 'chips' }, ...list.map((n) => h('button', {
        class: `chip${n === cur ? ' on' : ''}`, 'aria-pressed': String(n === cur),
        onclick: (e: Event) => {
          set(n); setGoals(g);
          (e.currentTarget as HTMLElement).parentElement!.querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', c === e.currentTarget));
        },
      }, n ? fmt(n) : t('goal.off')))));
    const paceRow = h('div', { class: 'goal-edit' }, h('b', {}, t('pace.title')), h('div', { class: 'chips' },
      ...(['gentle', 'steady', 'devoted'] as Pace[]).map((p) => h('button', { class: 'chip', onclick: () => { choosePace(p); d.close(); openGoalEditor(); } }, t(`pace.${p}` as Key)))));
    const mine = h('div', { class: 'goal-edit' }, h('b', {}, t('cg.mine')),
      h('div', { class: 'menu' }, ...g.custom.map((c) => h('button', { class: 'menu-item', onclick: () => { d.close(); openCustom(c); } },
        h('span', {}, c.name), h('span', { class: 'muted small' }, ` · ${c.target === 1 ? t('cg.once') : `×${c.target}`}`))),
      g.custom.length < CUSTOM_MAX ? h('button', { class: 'menu-item', onclick: () => { d.close(); openCustom(); } }, `＋  ${t('cg.add')}`) : h('p', { class: 'muted small' }, t('cg.full'))));
    const d = dialog(t('goal.editTitle'),
      h('div', { class: 'sheet-scroll goal-editor' },
        paceRow,
        row(t('goal.ePages'), PAGE_GOALS, g.pages, (n) => { g.pages = n; }),
        row(t('goal.eMemo'), MEMO_GOALS, g.memorise, (n) => { g.memorise = n; }),
        row(t('goal.eReels'), REEL_GOALS, g.reels, (n) => { g.reels = n; }),
        ...DHIKR.map((x) => row(t(x.key as Key), DHIKR_GOALS, g.dhikr[x.id] ?? 0, (n) => { if (n) g.dhikr[x.id] = n; else delete g.dhikr[x.id]; })),
        row(t('goal.eAdhkar'), [0, 1], g.adhkar ? 1 : 0, (n) => { g.adhkar = !!n; }, () => t('goal.on')),
        row(t('goal.eDuas'), DUA_GOALS, g.duas, (n) => { g.duas = n; }),
        row(t('goal.eLessons'), LESSON_GOALS, g.lessons, (n) => { g.lessons = n; }),
        h('h3', { class: 'me-h2' }, t('wkg.title')),
        row(t('wkg.ePages'), WEEK_PAGES, g.weekly.pages, (n) => { g.weekly.pages = n; }),
        row(t('wkg.eListen'), WEEK_LISTEN, g.weekly.listen, (n) => { g.weekly.listen = n; }, (n) => t('wkg.min', { n })),
        row(t('wkg.eSurahs'), WEEK_SURAHS, g.weekly.surahs, (n) => { g.weekly.surahs = n; }),
        row(t('wkg.eReels'), WEEK_REELS, g.weekly.reels, (n) => { g.weekly.reels = n; }),
        row(t('wkg.eNights'), WEEK_NIGHTS, g.weekly.nights, (n) => { g.weekly.nights = n; }),
        mine));
  }

  const paintStats = () => {
    const st: Stats = stats(period);
    const now = new Date();
    const last = period === 'week' ? stats('week', parse(addDays(weekOf(dayKey(now)), -1))) : null;
    const tab = (p: Period, label: string) => h('button', {
      class: `tab${p === period ? ' on' : ''}`, role: 'tab', 'aria-selected': String(p === period),
      onclick: () => { period = p; haptic(); paintStats(); },
    }, label);
    // This week: each tile also says how it compares with last week.
    const vs = (k: keyof Stats, show = (n: number) => String(n)) => {
      if (!last) return '';
      const d = (st[k] as number) - (last[k] as number);
      return d ? h('span', { class: `wk-diff ${d > 0 ? 'up' : 'down'}` }, `${d > 0 ? '▲' : '▼'} ${show(Math.abs(d))}`) : '';
    };
    const tile = (n: string, label: string, diff: Node | string, sub?: string) =>
      h('div', { class: 'me-tile' }, h('span', { class: 'me-tile-n' }, h('b', {}, n), diff), h('span', {}, label), sub ? h('span', { class: 'muted small' }, sub) : '');
    const names = st.surahList.slice(-3).map((s) => surahName(meta[s - 1])).join(' · ');
    // No wall of zeros (front-end review G2): pages and listening always show; the rest once there is something to count
    // (in this period, or last week to compare with).
    const zero = (k: keyof Stats) => !(st[k] as number) && !(last && (last[k] as number));
    const all: [keyof Stats, Node, boolean][] = [
      ['light', tile(String(st.light), t('me.light'), vs('light')), false],
      ['pages', tile(String(st.pages), t('me.pages'), vs('pages')), true],
      ['ayat', tile(String(st.ayat), t('me.ayat'), vs('ayat')), false],
      ['listen', tile(minutes(st.listen), t('me.listened'), vs('listen', (n) => minutes(n))), true],
      ['surahs', tile(String(st.surahs), t('me.surahs'), vs('surahs'), names || undefined), false],
      ['juz', tile(String(st.juz), t('me.juz'), vs('juz')), false],
      ['memorised', tile(String(st.memorised), t('me.memorised'), vs('memorised')), false],
      ['dhikr', tile(String(st.dhikr), t('me.dhikr'), vs('dhikr')), false],
      ['reels', tile(String(st.reels), t('me.reels'), vs('reels')), false],
    ];
    const shown = all.filter(([k, , core]) => core || !zero(k)).map(([, n]) => n);
    const hidden = shown.length < all.length;
    const empty = all.every(([k]) => zero(k));
    statsBox.replaceChildren(
      h('h2', { class: 'me-h' }, t('me.stats')),
      h('div', { class: 'tabs me-tabs', role: 'tablist' },
        tab('week', t('me.week')), tab('month', t('me.month')), tab('all', t('me.all'))),
      h('div', { class: 'me-tiles' }, ...shown),
      hidden ? h('p', { class: 'muted small me-tiles-more' }, fe('g2.more')) : '',
      // Round 3: no "compared with last week" before there is a last week to compare with.
      h('p', { class: 'muted small' }, last && all.some(([k]) => (last[k] as number) > 0)
        ? (now.getDay() === 6 && last.litDays ? t('wk.monday', { pages: last.pages, dhikr: last.dhikr }) : t('wk.sub'))
        : t('me.honest', { time: timeLabel(pageSeconds()) })),
      empty ? '' : h('button', { class: 'chip ws-share', onclick: () => { haptic(8); void import('./weekStory').then((m) => m.shareStory()); } }, icon('share', 18), fe('ws.share')));
  };

  const paintBadges = () => {
    const all = badgeStates();
    const got = all.filter((b) => b.earned).length;
    const tap = (b: BadgeState) => (e: Event) => (b.earned && !badgeDone(b.def.id) ? void claimBadgeNow(b.def, e.currentTarget as Element) : openBadge(b));
    const tile = (b: BadgeState) => h('button', { class: `bd-tile t-${b.def.tier}${b.earned ? ' earned' : ''}`, onclick: tap(b) },
      badgeArt(b.def.tier, b.def.icon, !!b.earned, 68, true),
      h('span', { class: 'bd-name' }, badgeName(b.def)),
      b.earned ? '' : h('span', { class: 'bd-mini' }, h('span', { style: `width:${Math.round((100 * b.have) / b.def.need)}%` })));
    // One row per family: its five tiers, and a bar towards the next one.
    const fams = new Map<string, BadgeState[]>();
    for (const b of all) fams.set(b.def.fam, [...(fams.get(b.def.fam) ?? []), b]);
    const famRow = (list: BadgeState[]) => {
      const next = list.find((b) => !b.earned);
      const d = list[0].def;
      return h('div', { class: 'bdf' },
        h('div', { class: 'bdf-head' }, h('b', {}, bt(`f.${d.fam}` as BadgeKey)),
          h('span', { class: 'muted small' }, next ? bt('step', { tier: tierName(next.def.step) }) : bt('all'))),
        // F42: what is earned and the next medal only, not five grey ones.
        h('div', { class: 'bdf-tiers' }, ...list.filter((b) => b.earned || b === next).map((b) => h('button', { class: `bdf-t${b.earned ? ' earned' : ''}${b === next ? ' next' : ''}`, 'aria-label': badgeName(b.def), onclick: tap(b) },
          badgeArt(b.def.tier, b.def.icon, !!b.earned, 60, true),
          b.earned && !badgeDone(b.def.id) ? h('i', { class: 'bdf-dot', 'aria-hidden': 'true' }) : ''))),
        next ? h('div', { class: 'bdf-bar' }, h('span', { style: `width:${Math.round((100 * next.have) / next.def.need)}%` }),
          h('b', {}, next.def.fam === 'league' ? badgeGoal(next.def) : `${next.have.toLocaleString()} / ${next.def.need.toLocaleString()}`)) : '');
    };
    const groups: BadgeGroup[] = ['read', 'listen', 'learn', 'dua', 'goals', 'ranks', 'create'];
    // F42: families with nothing yet fold into "n more to discover" at the end.
    const begun = (l: BadgeState[]) => l.some((b) => b.earned || b.have > 0);
    const byFamily = () => {
      const quiet = [...fams.values()].filter((l) => !begun(l));
      return [...groups.flatMap((g) => {
        const rows = [...fams.values()].filter((l) => l[0].def.group === g && begun(l));
        if (!rows.length) return [];
        // Each group folds (owner, 2026-11-13: the page opened with everything spread out): its name, how many medals
        // are earned and the newest few; a tap opens its families.
        const got = rows.flat().filter((b) => b.earned).sort((a, b) => (b.earned! > a.earned! ? 1 : -1));
        return [h('details', { class: 'bdf-fold' },
          h('summary', {}, h('b', { class: 'bdf-group' }, bt(`g.${g}` as BadgeKey)),
            h('span', { class: 'bdf-peek', 'aria-hidden': 'true' }, ...got.slice(0, 4).map((b) => badgeArt(b.def.tier, b.def.icon, true, 26, true))),
            h('span', { class: 'muted small' }, `${got.length} / ${rows.flat().length}`),
            h('span', { class: 'fold-chev', 'aria-hidden': 'true' }, icon('down', 18))),
          ...rows.map(famRow))];
      }), quiet.length ? h('details', { class: 'bdf-more' }, h('summary', {}, bt('more', { n: quiet.length })), ...quiet.map(famRow)) : ''];
    };
    // On Me: the newest earned first, then the next tier of each family, closest first.
    const earned = all.filter((b) => b.earned).sort((a, b) => (b.earned! > a.earned! ? 1 : b.earned! < a.earned! ? -1 : b.def.step - a.def.step));
    const next = [...fams.values()].map((l) => l.find((b) => !b.earned)).filter((b): b is BadgeState => !!b).sort((a, b) => b.have / b.def.need - a.have / a.def.need);
    const waiting = earned.filter((b) => !badgeDone(b.def.id)).sort((a, b) => b.def.step - a.def.step);
    const full = page === 'stats' || page === 'badges';
    const shown = full ? waiting : waiting.slice(0, 3);
    claimSlot.dataset.more = String(waiting.length - shown.length);
    claimSlot.replaceChildren(
      waiting.length ? h('div', { class: 'claim-badges' }, ...shown.map((b) => h('button', { class: `claim-badge prize-card t-${b.def.tier}`, 'data-bid': b.def.id, onclick: (e: Event) => void claimBadgeNow(b.def, liftCard(e.currentTarget as HTMLElement)) },
        h('span', { class: 'pc-art', 'aria-hidden': 'true' }, badgeArt(b.def.tier, b.def.icon, true, 60)),
        h('span', { class: 'cb-txt' }, h('span', {}, t('cel.badge')), h('b', {}, badgeName(b.def)), h('span', { class: 'pc-light' }, `✦ ${BADGE_LIGHT[b.def.tier]}`)),
        h('span', { class: 'cb-go' }, t('cel.claim')),
        peek())),
        waiting.length > shown.length ? h('a', { class: 'chip claim-more', href: '#/me/badges' }, `+${waiting.length - shown.length}`) : '') : '',
      page ? '' : newIconCard() ?? '', page ? '' : seasonSlot);
    badgeBox.replaceChildren(
      h('div', { class: 'me-row' }, h('h2', { class: 'me-h' }, t('bd.badges')),
        page === 'badges' ? '' : h('a', { class: 'chip', href: '#/me/badges' }, got ? t('bd.all', { n: got, of: all.length }) : fe('g3.toEarn', { n: all.length }))),
      full ? h('div', { class: 'bdf-list' }, ...byFamily()) : h('div', { class: 'bd-row' }, ...[...earned, ...next].slice(0, 4).map(tile)));
    if (page === 'stats') badgeBox.append(iconCard());
  };

  // --- the doors: each opens its own full screen, so Me stays short ---
  const paintDoors = () => {
    if (page) return;
    let hasFigure = false;
    try { hasFigure = !!localStorage.getItem('rankFigure'); } catch { /* ignore */ }
    const earned = badgeStates().filter((b) => b.earned).length;
    const door = (id: MePage, icon: string, title: string, sub: string, dot = false, tap?: () => void) =>
      h('a', { class: `me-door d-${id}`, href: `#/me/${id}`, onclick: tap ? (e: Event) => { e.preventDefault(); tap(); } : null },
        h('span', { class: 'me-door-ic', 'aria-hidden': 'true' }, iconOf(icon, 24)),
        h('span', { class: 'me-door-txt' }, h('b', {}, title), h('span', { class: 'muted small' }, sub)),
        dot ? h('i', { class: 'me-door-dot', 'aria-hidden': 'true' }) : '');
    void hasFigure;
    // The room is on the streak card and prayer times on the line at the top; these two are used less often.
    prayerStrip.hidden = dayOne && !prayerLine;
    doors.hidden = dayOne;
    prayerStrip.replaceChildren(h('span', { class: 'me-pr-ic', 'aria-hidden': 'true' }, icon('mosque', 22)),
      h('span', { class: 'me-pr-txt' }, prayerLine || mpt('mp.prayerSet')), h('span', { class: 'me-pr-go', 'aria-hidden': 'true' }, '›'));
    doors.replaceChildren(
      door('stats', 'medal', mpt('mp.stats'), mpt('mp.statsSub', { pages: stats('week').pages, n: earned })),
      door('library', 'library', mpt('mp.lib'), mpt('mp.libSub')));
  };

  // F21: Library as cards: reel thumbnails, the last pages read as paper cards, bookmarks grouped by surah
  // (hidden until there is one).
  let libUrls: string[] = [];
  const paintLibrary = () => {
    const bms = bookmarks();
    const recent = recentPages().slice(0, 6);
    const ref = (s: number, a: number) => uiRef(meta[s - 1] as SurahMeta, a, a);
    const reels = h('div', { class: 'lib-row lib-reels' });
    void import('../data/drafts').then(async (dr) => {
      const list = (await dr.listDrafts().catch(() => [])).slice(0, 8);
      libUrls.forEach((u) => URL.revokeObjectURL(u));
      libUrls = [];
      reels.replaceChildren(...(list.length ? list.map((d) => {
        const url = d.thumb ? URL.createObjectURL(d.thumb) : '';
        if (url) libUrls.push(url);
        return h('a', { class: 'lib-reel', href: dr.draftHash(d.project, d.id) },
          h('span', { class: 'lib-reel-pic', style: url ? `background-image:url("${url}")` : '' }),
          h('span', { class: 'lib-cap' }, uiRef(meta[d.project.surah - 1] as SurahMeta, d.project.from, d.project.to)));
      }) : [h('button', { class: 'lib-reel lib-new', onclick: () => void import('./ayahPicker').then((m) => m.openAyahPicker()) },
        h('span', { class: 'lib-reel-pic' }, icon('plus', 28)), h('span', { class: 'lib-cap' }, t('dr.choose')))]));
    });
    const bySurah = new Map<number, typeof bms>();
    for (const b of bms) bySurah.set(b.s, [...(bySurah.get(b.s) ?? []), b]);
    libBox.replaceChildren(
      h('div', { class: 'me-row' }, h('h2', { class: 'me-h' }, icon('film', 20), t('lib.reels')), h('a', { class: 'chip', href: '#/drafts' }, t('lib.all'))),
      reels,
      recent.length ? h('h2', { class: 'me-h' }, icon('book', 20), t('lib.lastRead')) : '',
      recent.length ? h('div', { class: 'lib-row' }, ...recent.map((r) => h('a', { class: 'lib-page', href: `#/s/${r.s}/${r.a}` },
        h('span', { class: 'lib-page-n' }, String(r.page)),
        h('span', { class: 'lib-page-ar', lang: 'ar' }, (meta[r.s - 1] as SurahMeta).ar),
        h('span', { class: 'lib-cap' }, ref(r.s, r.a))))) : '',
      bms.length ? h('h2', { class: 'me-h' }, icon('bookmark', 20), t('menu.bookmarks')) : '',
      ...[...bySurah].map(([s, list]) => h('div', { class: 'lib-bm' },
        h('b', {}, surahName(meta[s - 1] as SurahMeta)),
        h('div', { class: 'chips' }, ...list.map((b) => h('a', { class: 'chip', href: `#/s/${b.s}/${b.a}` }, `${b.s}:${b.a}`))))));
  };

  const paintPrayer = async () => {
    const ps = prayerSettings();
    const head = h('h2', { class: 'me-h' }, t('pr.title'));
    const locate = h('button', { class: 'chip', onclick: async () => {
      toast(t('pr.finding'));
      const r = await locatePrayer(); if (!r.ok) toast(t(`pr.fail.${r.why}` as Key));
    } }, ps.lat === null ? t('pr.setLocation') : t('pr.update'));
    if (ps.lat === null) {
      // F16: an empty Prayer times page offers a city search too (for when location is off or refused).
      const city = h('div', {});
      void import('./citySearch').then((m) => city.replaceChildren(m.citySearch()));
      prayerBox.replaceChildren(head, h('p', { class: 'muted small' }, t('pr.locHelp')), locate, city);
      if (prayerLine) { prayerLine = ''; paintDoors(); }
      return;
    }
    const times = (await prayerDay(new Date(), ps))!;
    const now = Date.now();
    let next = times.findIndex((x, i) => i !== 1 && x.getTime() > now);
    const tomorrow = next < 0 ? (await prayerDay(new Date(Date.now() + 86_400_000), ps))![0] : null;
    const nextAt = tomorrow ?? times[next];
    if (next < 0) next = 0;
    const mins = Math.max(0, Math.round((nextAt.getTime() - now) / 60_000));
    const line = t('pr.next', { name: t(`pr.${PRAYERS[next]}` as Key), time: timeFmt.format(nextAt), left: minutes(mins * 60) });
    if (line !== prayerLine) { prayerLine = line; paintDoors(); }
    prayerBox.replaceChildren(
      h('div', { class: 'me-row' }, head, h('a', { class: `chip${anyAlert() ? ' on' : ''}`, href: '#/me/settings/pa' }, icon('bell', 18), t(anyAlert() ? 'pa.on' : 'pa.short'))),
      h('p', { class: 'pr-next' }, t('pr.next', { name: t(`pr.${PRAYERS[next]}` as Key), time: timeFmt.format(nextAt), left: minutes(mins * 60) })),
      h('div', { class: 'pr-list' }, ...times.map((x, i) => h('div', { class: `pr-row${i === next && !tomorrow ? ' next' : ''}${i === 1 ? ' sun' : ''}` },
        h('span', {}, t(`pr.${PRAYERS[i]}` as Key)), h('b', {}, timeFmt.format(x))))),
      h('p', { class: 'muted small' }, t('pr.privacy')));
  };

  void import('../together/relight').then((m) => m.takeRelights());
  // Keep your flame safe (front-end review G1): signed out, once the first flame was lit, one card asks for Google
  // sign-in so the streak, Light and character follow the user to any phone. "Later" rests it for 3 days.
  const safeCard = h('section', { class: 'me-card me-safe', hidden: true });
  const paintSafe = () => {
    let later = 0;
    try { later = Number(localStorage.getItem('safeLater')) || 0; } catch { /* ignore */ }
    const s = streak();
    const show = !page && !account() && signInAvailable() && (s.best > 0 || s.days > 0) && Date.now() - later > 3 * 86400e3;
    safeCard.hidden = !show;
    if (!show || safeCard.childElementCount) return;
    safeCard.append(
      h('div', { class: 'me-safe-ic', 'aria-hidden': 'true' }, flame(flameTier(Math.max(1, streak().days), true), 44, true), h('span', { class: 'me-safe-lock' }, icon('lock', 16))),
      h('div', { class: 'me-safe-txt' }, h('h2', {}, fe('g1.title')), h('p', {}, fe('g1.sub'))),
      h('div', { class: 'me-safe-row' },
        h('button', { class: 'primary google-btn', type: 'button', onclick: async (e: Event) => {
          const btn = e.currentTarget as HTMLButtonElement;
          btn.disabled = true;
          haptic(8);
          // iPhone: the account sheet, where Sign in with Apple stands beside Google (guideline 4.8)
          if (isIOS()) { btn.disabled = false; openAccount(); return; }
          try { await signIn(); } catch (err) {
            if (!/cancel/i.test(err instanceof Error ? err.message : String(err))) openAccount();
          } finally { btn.disabled = false; }
        } }, fe('g1.go')),
        h('button', { class: 'chip', type: 'button', onclick: () => {
          try { localStorage.setItem('safeLater', String(Date.now())); } catch { /* ignore */ }
          safeCard.hidden = true;
        } }, fe('g1.later'))));
  };
  const offAcct = onAccount(() => paintSafe());
  // Repaint at most once a frame, however many changes arrive (a burst of tasbih taps, a sync).
  let queued = 0;
  let missed = false, paintedDay = '';
  const paintAll = () => { queued = 0; missed = false; paintedDay = new Date().toDateString(); paintHero(); paintSafe(); paintGoals(); paintDuas(); paintStats(); paintBadges(); paintDoors(); paintPages(); void maybeStreak(); };
  // Kept alive while another tab shows (main.ts): nothing is painted then; it catches up when shown again.
  // While the tasbih counter covers Me, each count would repaint Me unseen behind it (badges, goals: most of a tap's
  // cost on a slow phone); Me is painted once when the counter closes instead.
  let held = false;
  const refresh = () => {
    if (root.classList.contains('screen-kept')) missed = true;
    else if (document.querySelector('dialog.tasbih[open]')) held = true;
    else if (!queued) queued = requestAnimationFrame(paintAll);
  };
  const onTasbihClosed = () => { if (held) { held = false; refresh(); } };
  window.addEventListener('tasbih-closed', onTasbihClosed);
  paintAll();
  paintLibrary();
  void paintPrayer();
  const tick = window.setInterval(() => { if (!document.hidden && !root.classList.contains('screen-kept')) { void paintPrayer(); void paintSky(); } }, 30_000);
  const secTick = window.setInterval(() => { if (!document.hidden && !root.classList.contains('screen-kept')) paintResets(); }, 1000);
  // Shown again: the kept screen appears as it was in this frame; what changed meanwhile (or a new day) is painted right
  // after it (speed pass 3: repainting everything on each return cost a slow phone ~30 ms before the screen showed).
  const onShown = () => requestAnimationFrame(() => setTimeout(() => {
    if (!root.isConnected || root.classList.contains('screen-kept')) return;
    if (missed || paintedDay !== new Date().toDateString() || Date.now() - hiddenAt > 60_000) paintAll(); else void maybeStreak();
    paintResets(); void paintPrayer(); void paintSky(); paintSync();
  }, 0));
  root.addEventListener('screen-shown', onShown);
  let hiddenAt = Date.now(); // away longer than a minute: everything is painted again (a change no event told about)
  root.addEventListener('screen-hidden', () => { hiddenAt = Date.now(); });
  // The evening adhkar join the goals at Asr: work out today's Asr, and repaint when it comes.
  void refreshAsr();
  const toAsr = eveningFrom().getTime() - Date.now();
  const asrTimer = toAsr > 0 && toAsr < 86_400_000 ? window.setTimeout(refresh, toAsr + 1000) : 0;
  const onPrayer = () => void paintPrayer();
  // The sync line under the streak card (signed in only): tap it, or pull the page down, to sync now.
  const syncLine = h('button', { class: 'me-sync', type: 'button', 'aria-label': mpt('mp.syncNow'), onclick: () => void syncNow() });
  const agoText = (at: number) => {
    const sec = (Date.now() - at) / 1000;
    return sec < 60 ? mpt('mp.justNow') : sec < 3600 ? mpt('mp.minAgo', { n: Math.round(sec / 60) }) : mpt('mp.hAgo', { n: Math.round(sec / 3600) });
  };
  let pulling = false;
  const paintSync = () => {
    const st = syncStatus();
    syncLine.hidden = !account() || st.state === 'off' && !st.at;
    syncLine.classList.toggle('busy', st.state === 'syncing');
    syncLine.textContent = pulling ? mpt('mp.pull')
      : st.state === 'syncing' ? mpt('mp.syncing')
        : st.state === 'offline' ? mpt('mp.savedOffline')
          : st.state === 'error' ? mpt('mp.savedRetry')
            : st.at ? mpt('mp.synced', { ago: agoText(st.at) }) : '';
  };
  let wasLoading = firstSyncPending();
  const offSync = onSyncStatus(() => {
    paintSync();
    const loading = firstSyncPending();
    if (loading !== wasLoading) { wasLoading = loading; refresh(); }
  });
  const syncTick = setInterval(paintSync, 30e3);
  // Progress merged in from another phone while Me is open: the streak counts up with a note.
  const onArrive = () => { if (syncStatus().state === 'syncing' && !firstSyncPending()) arriving = true; };
  window.addEventListener('journey-changed', onArrive);
  // Pull to refresh (at the top of Me).
  let y0 = -1;
  const onDown = (e: TouchEvent) => { y0 = !page && scrollY <= 0 && account() ? e.touches[0].clientY : -1; };
  const onMove = (e: TouchEvent) => {
    if (y0 < 0) return;
    const p = e.touches[0].clientY - y0 > 80;
    if (p !== pulling) { pulling = p; paintSync(); }
  };
  const onUp = () => { if (pulling) { pulling = false; void syncNow(); paintSync(); } y0 = -1; };
  root.addEventListener('touchstart', onDown, { passive: true });
  root.addEventListener('touchmove', onMove, { passive: true });
  root.addEventListener('touchend', onUp);

  let offProf = () => {};
  if (page === 'room') {
    root.classList.add('me-room-screen');
    root.append(roomSlot);
  } else if (page) {
    // A door's full screen: the same live sections, on their own.
    const title = { room: mpt('mp.room'), prayer: mpt('mp.prayer'), stats: mpt('mp.stats'), library: mpt('mp.lib'), streak: mpt('mp.streak'),
      goals: mpt('mp.goals'), badges: t('bd.badges'), level: mpt('mp.level'), wardrobe: mpt('mp.wardrobe') }[page];
    const wardrobeBox = h('section', { class: 'me-card wd-page' }, h('p', { class: 'muted' }, mpt('mp.wardrobeText')),
      h('button', { class: 'primary', type: 'button', onclick: () => dressUp('wardrobe') }, icon('shirt', 20), mpt('mp.wardrobeGo')));
    const content = { room: [roomSlot], prayer: [prayerBox], stats: [claimSlot, statsBox, shelfSlot(), badgeBox], library: [libBox],
      streak: [hero, streakBox], goals: [goalsBox], badges: [claimSlot, badgeBox], level: [levelBox], wardrobe: [wardrobeSlot, wardrobeBox] }[page];
    root.append(
      h('header', { class: 'topbar' },
        h('a', { class: 'icon-btn back-btn', href: '#/me', 'aria-label': mpt('mp.back'), onclick: backToMe }, icon('back', 22)),
        h('div', { class: 'brand' }, h('h1', {}, title)),
        lightChip()),
      h('div', { class: `me-page me-page-${page}` }, ...content),
      tabBar('me'));
  } else if (gh) {
    paintAsk();
    const hifzSlot = h('div', { class: 'ht-slot' });
    void import('./hifzToday').then((m) => hifzSlot.replaceChildren(m.hifzToday()));
    // The course being learned (Learn's courses, 2026-12-02): one tap back to its path.
    const courseSlot = h('div', { class: 'cp-slot' });
    let started = false; try { started = !!localStorage.getItem('courseDone'); } catch { /* private window */ }
    if (started) void import('./coursePath').then(async (m) => courseSlot.replaceChildren(await m.continueCard()));
    // Ayah of the day: today's (everyone) and My ayah (src/ui/ayahCards.ts, its own chunk).
    const ayahSlot = h('div', { class: 'me-ayah-slot' });
    void import('./ayahCards').then((m) => ayahSlot.replaceChildren(m.ayahCard()));
    // Hadith of the day (owner request 2026-11-28): one authentic hadith a day from this user's own order (src/ui/hadith.ts).
    const hadithSlot = h('div', { class: 'me-hadith-slot' });
    void import('./hadith').then((m) => hadithSlot.replaceChildren(m.hadithDayCard()));
    root.classList.add('goals-home');
    root.append(
      h('header', { class: 'topbar' },
        h('div', { class: 'brand' }, h('h1', {}, t('tab.goals'))),
        lightChip(),
        inboxBell()),
      // The tab is called Goals (owner 2026-11-30): the short sky (streak + today's lanterns), then today's hifz, prizes
      // waiting and the goals, all on the first screen; Next up, the du'a lanterns, prayer line and the day's cards below.
      hero, syncLine, hifzSlot, courseSlot, waitRow, claimSlot, goalsBox, nextBox, duaBox, duaAsk,
      prayerStrip, safeCard, dayCard() ?? '', revealCard(dressUp), comingSlot(), yearSlot, storySlot, ayahSlot, hadithSlot,
      tabBar('goals'));
    if (!dayOne) void widgetHint().then((card) => { if (card && hero.isConnected) hero.after(card); });
  } else {
    // Goals moved to their own tab: a goal note or a Claim sent here opens them there.
    try { if (sessionStorage.getItem('meFocus') === 'claim') { location.hash = '#/goals'; } } catch { /* ignore */ }
    // Me is your profile (owner decision 2026-11-30): followers, following, friends, badges, your room; the same page
    // others see. Until there is one (signed out, or not in Ranks yet) the character's card stands in its place.
    const gear = () => h('a', { class: 'icon-btn me-gear', href: '#/me/settings', 'aria-label': t('me.settings'), title: t('me.settings') }, icon('gear', 22));
    const local = () => [h('header', { class: 'topbar' },
      h('div', { class: 'brand' }, h('h1', {}, t('me.title'))),
      lightChip(),
      inboxBell(),
      gear()), hero, safeCard,
      account() ? '' : h('section', { class: 'me-card me-prof-in' },
        h('span', { class: 'me-ask-ic', 'aria-hidden': 'true' }, icon('users', 22)),
        h('div', {}, h('b', {}, t('me.profTitle')), h('p', { class: 'muted small' }, t('me.profSub'))),
        h('button', { class: 'primary brand-btn', type: 'button', onclick: () => openAccount() }, t('acc.signInToSync')))];
    // A guest (no account): the real profile page from what this phone holds, with a sign-in card (owner 2026-11-30:
    // the streak card here was the old setup). Until its code is in, the profile-shaped placeholder holds the place.
    const guestStats = () => {
      const all = stats('all');
      const got = badgeStates().filter((b) => b.earned).sort((a, b) => b.def.step - a.def.step);
      return { xp: myXp(), streak: streak().days, pages: stats('week').pages, listen: Math.floor(all.listen / 60), badges: got.slice(0, 8).map((b) => b.def.id), badgeN: got.length };
    };
    let guestSig = '';
    const asGuest = () => void import('./friends').then((m) => {
      if (account() || !profHost.isConnected) return;
      const st = guestStats();
      const sig = JSON.stringify([st, (() => { try { return localStorage.getItem('rankFigure'); } catch { return null; } })()]);
      if (sig === guestSig && profHost.querySelector('.fr-inline')) return; // nothing changed: the page stays as it is
      guestSig = sig;
      m.mountGuestProfile(profHost, [inboxBell(), gear()], st);
    }).catch(() => { if (!account() && !profHost.contains(hero)) profHost.replaceChildren(...local()); });
    const profHost = h('div', { class: 'me-prof' });
    root.classList.add('me-profile');
    root.append(profHost, wardrobeSlot, giftSlot, doors, seasonCard() ?? '', tabBar('me'));
    // Signed in, the profile is coming (its row is asked of the server while the account settles after a start): a
    // profile-shaped placeholder holds its place, never the streak card, which used to show first and then swap
    // (owner 2026-11-30). A few tries a little apart; only when they all fail (not in Ranks yet, offline) does the
    // character's card stand in.
    const waiting = () => [h('header', { class: 'topbar' }, h('div', { class: 'brand' }, h('h1', {}, t('me.title'))), lightChip(), inboxBell(), gear()),
      h('section', { class: 'me-card me-prof-wait skel', 'aria-busy': 'true' },
        h('span', { class: 'skel-dot' }), h('span', { class: 'skel-bar' }), h('span', { class: 'skel-bar short' }),
        h('span', { class: 'me-prof-wait-row' }, h('span', { class: 'skel-bar' }), h('span', { class: 'skel-bar' }), h('span', { class: 'skel-bar' })))];
    let profTry = 0, profT = 0, profFailed = false;
    const mountProf = (attempt = 0): void => {
      clearTimeout(profT);
      const mine = ++profTry;
      if (!account()) {
        if (!profHost.querySelector('.fr-inline, .me-prof-wait')) profHost.replaceChildren(...waiting());
        asGuest();
        return;
      }
      if (!profFailed && !profHost.querySelector('.fr-inline, .me-prof-wait')) profHost.replaceChildren(...waiting());
      void import('./friends').then((m) => m.mountMyProfile(profHost, [inboxBell(), gear()])).catch(() => false).then((ok) => {
        if (mine !== profTry) return;
        if (ok) { profFailed = false; return; }
        if (attempt < 3 && navigator.onLine !== false) { profT = window.setTimeout(() => mountProf(attempt + 1), [1200, 3000, 6000][attempt]); return; }
        profFailed = true;
        // Not in Ranks yet (a new account, a reinstall before the first report) or offline: the same profile page from
        // what this phone holds (character, room, badges), never the old character card (Marwan 2026-12-02).
        void import('./friends').then((m) => { if (mine === profTry && profHost.isConnected) m.mountGuestProfile(profHost, [inboxBell(), gear()], guestStats(), true); })
          .catch(() => { if (!profHost.contains(hero)) profHost.replaceChildren(...local()); });
      });
    };
    const onArrived = () => { if (!account() || !profHost.querySelector('.fr-inline')) mountProf(); };
    window.addEventListener('sync-arrived', onArrived);
    mountProf();
    const offAcc = onAccount(() => mountProf());
    offProf = () => { offAcc(); clearTimeout(profT); window.removeEventListener('sync-arrived', onArrived); };
    // Shown again: a player's page fills in if it had not; a guest's numbers (streak, pages, badges) are drawn afresh.
    root.addEventListener('screen-shown', () => { if (!account() || !profHost.querySelector('.fr-inline')) mountProf(); });

    // Quieter Me (front-end backlog): of the extra cards that come and go (the week's story, a new app icon, the
    // season ahead, the du'a-notes ask, the widget hint) only the most useful one shows at a time; the rest wait
    // for another visit. Ramadan itself (a live season card) is never held back.
    const EXTRAS = ['.ws-card', '.aic-new', '.snc:not(.live)', '.me-ask', '.wg-hint'];
    let quietRaf = 0;
    const quietExtras = () => {
      quietRaf = 0;
      let shown = false;
      for (const sel of EXTRAS) for (const el of root.querySelectorAll<HTMLElement>(sel)) {
        el.hidden = shown;
        shown = true;
      }
    };
    new MutationObserver(() => { if (!quietRaf) quietRaf = requestAnimationFrame(quietExtras); }).observe(root, { childList: true, subtree: true });
    quietExtras();
  }
  paintRoom();

  // A lantern tapped on the home-screen widget (#/me/du:wake, #/me/du:salah:fajr…): its session opens over Me.
  // A dhikr reminder tapped (#/me/tasbih): the tasbih counter opens over Me.
  if (at === 'tasbih') {
    history.replaceState(null, '', '#/me');
    setTimeout(() => void import('./tasbih').then((x) => x.openTasbih()), 350);
  }
  if (at?.startsWith('du:')) {
    const [m, p] = at.slice(3).split(':');
    history.replaceState(null, '', '#/me');
    if (m === 'wake' || m === 'sleep' || m === 'salah') setTimeout(() => void import('./adhkar').then((x) => x.openDuas(m, p as never)), 350);
  }
  // Opened from a goal note (banner or notification): bring the waiting Claim into view and let it glow. From the
  // Notifications screen's Claim (meFocusId: that goal's chest, or `b:{badge}`), it opens at once (owner 2026-11-26).
  const focusClaim = () => {
    if (!gh && !page) return; // Me's own home has no goals now: the Goals tab takes it
    try {
      if (sessionStorage.getItem('meFocus') !== 'claim') return;
      sessionStorage.removeItem('meFocus');
      const want = sessionStorage.getItem('meFocusId');
      sessionStorage.removeItem('meFocusId');
      const pick = () => want?.startsWith('b:') ? root.querySelector<HTMLElement>(`.claim-badge[data-bid="${CSS.escape(want.slice(2))}"]`)
        : want ? goalsBox.querySelector<HTMLElement>(`.chest.ready[data-gid="${CSS.escape(want)}"]`) : null;
      setTimeout(() => {
        if (!pick() && !goalsBox.querySelector('.chest.ready') && goalsBox.querySelector('.goal-seg-dot')) {
          goalTab = goalTab === 'day' ? 'week' : 'day';
          paintGoals();
        }
        const mine = pick();
        const c = mine ?? goalsBox.querySelector<HTMLElement>('.chest.ready') ?? root.querySelector<HTMLElement>('.claim-badge');
        if (!c) return;
        c.scrollIntoView({ block: 'center', behavior: 'auto' });
        if (mine) { requestAnimationFrame(() => requestAnimationFrame(() => mine.click())); return; }
        c.classList.add('focus');
        setTimeout(() => c.classList.remove('focus'), 2600);
      }, 380);
    } catch { /* private window */ }
  };
  focusClaim();
  // Me is kept alive between tabs: a Claim from Notifications comes back to the kept screen.
  root.addEventListener('screen-shown', focusClaim);
  // A badge's notification (#/me/badges): its prize card opens its Claim when it waits, else its sheet opens.
  try {
    const id = sessionStorage.getItem('meBadge');
    if (id && page === 'badges') {
      sessionStorage.removeItem('meBadge');
      const b = badgeStates().find((x) => x.def.id === id);
      if (b) setTimeout(() => {
        const card = b.earned && !badgeDone(id) ? root.querySelector<HTMLElement>(`.claim-badge[data-bid="${CSS.escape(id)}"]`) : null;
        if (!card) { openBadge(b); return; }
        card.scrollIntoView({ block: 'center', behavior: 'auto' });
        requestAnimationFrame(() => requestAnimationFrame(() => card.click()));
      }, 400);
    }
  } catch { /* private window */ }
  window.addEventListener('journey-changed', refresh);
  window.addEventListener('readlog-changed', refresh);
  window.addEventListener('prayer-changed', onPrayer);
  window.addEventListener('theme-changed', refresh); // the flame redraws in the new theme's colours
  // A sheet or the tasbih counter closed: the streak moment may play now.
  const onClose = () => setTimeout(maybeStreak, 350);
  document.addEventListener('close', onClose, true);
  // Back from one of Me's own screens (a door, settings): Me opens where it was left, not at the top.
  if (!page) {
    let y = 0;
    try { y = Number(sessionStorage.getItem('meScroll')) || 0; sessionStorage.removeItem('meScroll'); } catch { /* ignore */ }
    if (y > 0) {
      const go = () => window.scrollTo(0, Math.min(y, document.documentElement.scrollHeight - innerHeight));
      requestAnimationFrame(go);
      // Some cards (lanterns, today, the character) arrive a moment later and may lengthen the page.
      setTimeout(() => { if (Math.abs(scrollY - y) > 4 && scrollY < y) go(); }, 250);
    }
  }
  const leaveY = () => scrollY;
  return () => {
    if (!page && !gh && location.hash.startsWith('#/me/')) {
      try { sessionStorage.setItem('meScroll', String(Math.round(leaveY()))); } catch { /* ignore */ }
    }
    document.removeEventListener('close', onClose, true);
    offSync();
    offAcct(); offGiftAcct(); offProf(); window.removeEventListener('gifts-changed', onGifts); window.removeEventListener('gifts-opened', onOpened);
    clearInterval(syncTick);
    window.removeEventListener('journey-changed', onArrive);
    clearInterval(tick);
    clearInterval(secTick);
    clearTimeout(asrTimer);
    cancelAnimationFrame(queued);
    window.removeEventListener('prayer-changed', onPrayer);
    window.removeEventListener('journey-changed', refresh);
    window.removeEventListener('tasbih-closed', onTasbihClosed);
    window.removeEventListener('readlog-changed', refresh);
    window.removeEventListener('theme-changed', refresh);
  };
}

/** #/me/settings: the Me tab's own settings, then the way on to the app's menu. */
/** Me → ⚙ (F7): five rows, each opening its own page: Reading, Prayer & reminders, Notifications, Your Quran, App. */
export type SetPage = 'reading' | 'prayer' | 'notes' | 'quran' | 'app';
const SET_PAGES: readonly SetPage[] = ['reading', 'prayer', 'notes', 'quran', 'app'];
export function showMeSettings(root: HTMLElement, at?: string): () => void {
  const sub: SetPage | null = at === 'pa' ? 'prayer' : SET_PAGES.includes(at as SetPage) ? at as SetPage : null;
  const timeFmt = new Intl.DateTimeFormat(locale(), { hour: 'numeric', minute: '2-digit' });
  const body = h('div', {});
  const section = (title: string, ...kids: (Node | string | false)[]) => h('section', { class: 'me-card' }, h('h2', { class: 'me-h' }, title), ...kids);
  const chips = <T,>(list: readonly T[], cur: (x: T) => boolean, label: (x: T) => string, pick: (x: T) => void | Promise<void>) =>
    h('div', { class: 'chips' }, ...list.map((x) => h('button', {
      class: `chip${cur(x) ? ' on' : ''}`, 'aria-pressed': String(cur(x)),
      onclick: async () => { await pick(x); haptic(); paint(); },
    }, label(x))));

  const paint = () => {
    const ps = prayerSettings();
    const rem = dhikrReminders();
    const sel = h('select', { class: 'search pr-method', 'aria-label': t('pr.method'), onchange: (e: Event) =>
      setPrayerSettings({ ...prayerSettings(), method: (e.target as HTMLSelectElement).value as Method }) },
    ...METHODS.map((m) => h('option', { value: m, selected: m === ps.method }, t(`pr.m.${m}` as Key))));
    const groups: Record<SetPage, () => (Node | string)[]> = {
      reading: () => [section(t('set.reading'),
        h('div', { class: 'menu' },
          h('a', { class: 'menu-item', href: '#/' }, icon('book', 18), t('menu.allSurahs')),
          h('form', { class: 'menu-item go-page', onsubmit: (e: Event) => {
            e.preventDefault();
            const p = Math.round(Number(pageInput.value));
            if (p >= 1 && p <= 604) goMushaf(`page:${p}`);
          } }, pageInput, h('button', { class: 'chip', type: 'submit' }, t('menu.goToPage'))),
          h('button', { class: 'menu-item', onclick: () => { setReaderMode('translation'); location.hash = lastRead(); } }, icon('letters', 18), t('menu.translationView')),
          h('button', { class: 'menu-item', onclick: () => goMushaf('bookmarks') }, icon('bookmark', 18), t('menu.bookmarks')),
          h('button', { class: 'menu-item', onclick: () => goMushaf('reflections') }, icon('pen', 18), t('menu.reflections')),
          h('button', { class: 'menu-item', onclick: openTranslations }, icon('globe', 18), t('menu.translation', { name: translationInfo(currentTranslation()).translator })),
          h('button', { class: 'menu-item', 'aria-pressed': String(timeTintOn()), onclick: () => { setTimeTint(!timeTintOn()); paint(); } },
            icon('clock', 18), t('menu.timeTint', { state: t(timeTintOn() ? 'menu.on' : 'menu.off') }))),
        h('b', { class: 'set-label' }, t('me.pageTime')),
        h('p', { class: 'muted small' }, t('me.pageTimeHelp')),
        chips(PAGE_TIMES, (x) => x === pageSeconds(), timeLabel, (x) => setPageSeconds(x)),
        h('b', { class: 'set-label' }, fe('ob.whoSet')),
        h('p', { class: 'muted small' }, fe('ob.whoSetHelp')),
        chips(AGES, (x) => x === learnerAge(), (x) => fe(`ob.b.${x}` as FrontKey), (x) => setLearnerAge(learnerAge() === x ? null : x)),
        mushafOfflineRow()),
      section(t('fav.section'),
        favouriteIds().length ? favouritesSection(favouriteIds().map(reciterById), paint) : h('p', { class: 'muted small' }, t('fav.sectionHelp')))],
      prayer: () => [section(t('pr.title'),
        h('p', { class: 'muted small' }, t('pr.locHelp')),
        h('button', { class: 'chip', onclick: async () => {
          toast(t('pr.finding'));
          const r = await locatePrayer(); if (!r.ok) toast(t(`pr.fail.${r.why}` as Key));
        } }, ps.lat === null ? t('pr.setLocation') : t('pr.update')),
        ps.lat === null ? cityBox : '',
        h('label', { class: 'pr-set' }, h('span', { class: 'muted small' }, t('pr.method')), sel),
        h('div', { class: 'chips pr-asr' }, h('span', { class: 'muted small' }, t('pr.asr')),
          ...[false, true].map((hanafi) => h('button', {
            class: `chip${ps.hanafi === hanafi ? ' on' : ''}`, 'aria-pressed': String(ps.hanafi === hanafi),
            onclick: () => setPrayerSettings({ ...prayerSettings(), hanafi }),
          }, t(hanafi ? 'pr.hanafi' : 'pr.standard')))),
        hasPlugin('Widgets') ? h('button', {
          class: `menu-item${ps.lockScreen ? ' on' : ''}`, 'aria-pressed': String(ps.lockScreen),
          onclick: async () => {
            const on = !prayerSettings().lockScreen;
            if (on && !(await allowNotifications())) return toast(t('rem.denied'));
            setPrayerSettings({ ...prayerSettings(), lockScreen: on });
          },
        }, icon('lock', 18), t('pr.lock', { state: t(ps.lockScreen ? 'menu.on' : 'menu.off') })) : '',
        h('p', { class: 'muted small' }, t('pr.privacy'))),
      alertsSection()],
      notes: () => [nudgeSection(),
        hasPlugin('Widgets') || !isNative() ? h('p', { class: 'muted small' }, t('wg.setHelp')) : '',
      isNative() ? section(t('rem.label'),
        chips(REMINDER_TIMES, (x) => rem.includes(x), (tm) => timeFmt.format(new Date(2026, 0, 1, Number(tm.slice(0, 2)), Number(tm.slice(3)))),
          async (tm) => {
            const next = rem.includes(tm) ? rem.filter((x) => x !== tm) : [...rem, tm];
            if (!(await setDhikrReminders(next))) toast(t('rem.denied'));
          })) : '',
      isNative() ? h('section', { class: 'me-card menu' },
        h('button', { class: 'menu-item', onclick: () => void import('./morning').then((m) => m.openMorning()) }, icon('sparkle', 18), t('morning.title'))) : '',
      // iPhone: no home-screen widgets yet (they need a WidgetKit extension), so the entry is left out there.
      hasPlugin('Widgets') || !isNative() ? section(t('wg.title'),
        h('p', { class: 'muted small' }, t('wg.setHelp')),
        h('div', { class: 'menu' }, h('a', { class: 'menu-item', href: '#/me/widgets' }, icon('widget', 18), t('wg.open')))) : ''],
      quran: () => [section(t('menu.gYours'),
        h('div', { class: 'menu' },
          h('button', { class: 'menu-item', onclick: () => goMushaf('ramadan') }, icon('crescent', 18), t('menu.ramadan')),
          h('button', { class: 'menu-item', onclick: () => void import('./circles').then((m) => m.openCircles()) }, icon('users', 18), t('menu.circles')),
          h('button', { class: 'menu-item', onclick: () => void import('./kids').then((m) => m.openKidsSpace()) }, icon('moon', 18), t('menu.kids'))))],
      app: () => [section(t('set.app'),
        h('div', { class: 'menu' },
          h('button', { class: 'menu-item', onclick: () => openAccount() }, ...accountLabel()),
          h('button', { class: 'menu-item', onclick: () => void import('./themePicker').then((m) => m.openThemePicker()) }, icon('colours', 18), t('theme.menu')),
          h('button', { class: 'menu-item', onclick: openLanguage }, icon('voice', 18), t('menu.language', { name: LANGS.find((l) => l.id === lang())!.name })),
          h('button', { class: 'menu-item', 'aria-pressed': String(soundsOn()), onclick: () => { setSoundsOn(!soundsOn()); paint(); } }, icon(soundsOn() ? 'bell' : 'bellOff', 18), t(soundsOn() ? 'set.soundsOn' : 'set.soundsOff')),
          h('button', { class: 'menu-item', 'aria-pressed': String(hapticsOn()), onclick: () => { setHapticsOn(!hapticsOn()); paint(); } }, icon(hapticsOn() ? 'vibrate' : 'vibrateOff', 18), t(hapticsOn() ? 'set.hapticsOn' : 'set.hapticsOff')),
          h('button', { class: 'menu-item', 'aria-pressed': String(easyOn()), onclick: () => { setEasy(!easyOn()); paint(); } }, icon('book', 18), t(easyOn() ? 'set.easyOn' : 'set.easyOff')),
          h('button', { class: 'menu-item', 'aria-pressed': String(usageOn()), title: t('set.usageHelp'), onclick: () => { setUsageOn(!usageOn()); paint(); } }, icon('target', 18), t(usageOn() ? 'set.usageOn' : 'set.usageOff')),
          VOICE_CHECK ? h('button', { class: 'menu-item', onclick: () => void import('./harakatClips').then((m) => m.openHelpSheet()) }, icon('mic', 18), t('set.harakatHelp')) : '',
          h('button', { class: 'menu-item', onclick: () => goMushaf('tour') }, icon('sparkle', 18), t('menu.tour')),
          h('button', { class: 'menu-item', onclick: () => void import('./feedback').then((m) => m.openFeedback()) }, icon('feedback', 18), fe('fb.door')),
          // Report and block (App Store guideline 1.2): the players you blocked on Ranks, each with Unblock.
          account() ? h('button', { class: 'menu-item', onclick: () => void import('./friends').then((m) => m.openBlocked()) }, icon('lock', 18), fe('fb.blocked')) : '',
          h('a', { class: 'menu-item', href: supportUrl(), target: '_blank', rel: 'noopener' }, icon('help', 18), fe('fb.help')),
          h('button', { class: 'menu-item', onclick: () => void import('./report').then((m) => m.openReport()) }, icon('flag', 18), t('set.report'))))],
    };
    if (sub) { body.replaceChildren(...groups[sub]()); return; }
    const row = (id: SetPage, ic: string, title: string, line: string) => h('a', { class: 'set-row', href: `#/me/settings/${id}` },
      h('span', { class: `set-row-ic s-${id}`, 'aria-hidden': 'true' }, icon(ic, 22)),
      h('span', { class: 'set-row-txt' }, h('b', {}, title), h('span', { class: 'muted small' }, line)),
      icon('right', 18));
    body.replaceChildren(h('section', { class: 'me-card set-rows' },
      row('reading', 'book', t('set.reading'), t('set.rowReading')),
      row('prayer', 'mosque', t('set.rowPrayer'), t('set.rowPrayerSub')),
      row('notes', 'bell', t('set.rowNotes'), t('set.rowNotesSub')),
      row('quran', 'crescent', t('menu.gYours'), t('set.rowQuran')),
      row('app', 'gear', t('set.app'), t('set.rowApp')),
      // Seven days of gifts (owner request 2026-11-24), any time
      h('button', { class: 'set-row set-co', onclick: () => void import('./weekGifts').then((m) => m.openWeekGifts()) },
        h('span', { class: 'set-row-ic s-coming', 'aria-hidden': 'true' }, icon('calendar', 22)),
        h('span', { class: 'set-row-txt' }, h('b', {}, fe('wg.title')), h('span', { class: 'muted small' }, fe('wg.doorSub'))),
        icon('right', 18)),
      // Send feedback (owner request 2026-11-16): its own row in settings
      h('button', { class: 'set-row set-fb', onclick: () => void import('./feedback').then((m) => m.openFeedback()) },
        h('span', { class: 'set-row-ic s-feedback', 'aria-hidden': 'true' }, icon('feedback', 22)),
        h('span', { class: 'set-row-txt' }, h('b', {}, fe('fb.door')), h('span', { class: 'muted small' }, fe('fb.doorSub'))),
        icon('right', 18)),
      // Help & support (owner request 2026-11-17): the support page (FAQ + a form to Sentry), opened in the browser
      h('a', { class: 'set-row set-help', href: supportUrl(), target: '_blank', rel: 'noopener' },
        h('span', { class: 'set-row-ic s-help', 'aria-hidden': 'true' }, icon('help', 22)),
        h('span', { class: 'set-row-txt' }, h('b', {}, fe('fb.help')), h('span', { class: 'muted small' }, fe('fb.helpSub'))),
        icon('right', 18))));
  };
  const subTitle: Record<SetPage, () => string> = {
    reading: () => t('set.reading'), prayer: () => t('set.rowPrayer'), notes: () => t('set.rowNotes'), quran: () => t('menu.gYours'), app: () => t('set.app'),
  };
  const cityBox = h('div', {});
  void import('./citySearch').then((m) => cityBox.replaceChildren(m.citySearch()));
  const pageInput = h('input', { type: 'number', class: 'search', min: '1', max: '604', placeholder: t('menu.pagePlaceholder', { n: 604 }), inputmode: 'numeric' }) as HTMLInputElement;
  const openTranslations = async () => {
    const { translationList } = await import('./translationPicker');
    const d = dialog(t('tr.title'),
      h('p', { class: 'muted small' }, t('tr.note')),
      h('div', { class: 'sheet-scroll' }, translationList(currentTranslation, (id) => { setTranslation(id); d.close(); paint(); })));
  };
  const openLanguage = () => {
    dialog(t('lang.title'),
      h('p', { class: 'muted small' }, t('lang.note')),
      h('div', { class: 'sheet-scroll' }, h('div', { class: 'menu' }, ...LANGS.map((l) => h('button', {
        class: `menu-item tr-item${l.id === lang() ? ' on' : ''}`, lang: l.id, dir: l.dir,
        onclick: (e: Event) => { if (l.id !== lang()) setLang(l.id); else (e.currentTarget as HTMLElement).closest('dialog')?.close(); },
      }, h('span', { class: 'tr-name' }, l.name, l.id === 'en' ? '' : h('small', { class: 'muted', lang: 'en', dir: 'ltr' }, ` · ${l.en}`)),
      h('span', { class: 'tr-tick', 'aria-hidden': 'true' }, l.id === lang() ? '✓' : ''))))));
  };
  const alertsSection = () => {
    const a = prayerAlerts();
    const ps = prayerSettings();
    // Each change starts from the saved settings (two quick taps never undo each other).
    const save = async (change: (cur: typeof a) => typeof a) => {
      const done = setPrayerAlerts(change(prayerAlerts()));
      haptic();
      paint();
      if (!(await done) && isNative()) toast(t('rem.denied'));
    };
    const box = section(t('pa.title'),
      h('p', { class: 'muted small' }, t('pa.help')),
      ps.lat === null ? h('p', { class: 'pa-warn small' }, t('pa.needLoc')) : '',
      h('div', { class: 'chips pa-prayers' }, ...ALERT_PRAYERS.map((p) => h('button', {
        class: `chip${a.on[p] ? ' on' : ''}`, 'aria-pressed': String(a.on[p]),
        onclick: () => save((c) => ({ ...c, on: { ...c.on, [p]: !c.on[p] } })),
      }, icon(a.on[p] ? 'bell' : 'bellOff', 16), `${t(`pr.${p}` as Key)}${times ? ` · ${timeFmt.format(times[PRAYERS.indexOf(p)])}` : ''}`))),
      h('b', { class: 'set-label' }, t('pa.when')),
      chips(BEFORE, (x) => x === a.before, (x) => (x ? t('pa.before', { n: x }) : t('pa.atTime')), (x) => save((c) => ({ ...c, before: x }))),
      h('b', { class: 'set-label' }, t('pa.sound')),
      chips(SOUNDS, (x) => x === a.sound, (x) => t(`pa.s.${x}` as Key), (x) => { previewSound(x); save((c) => ({ ...c, sound: x })); }),
      h('b', { class: 'set-label' }, akt('du.notes')),
      h('p', { class: 'muted small' }, akt('du.notesHelp')),
      h('button', { class: `chip${a.duas ? ' on' : ''}`, 'aria-pressed': String(a.duas), onclick: () => save((c) => ({ ...c, duas: !c.duas })) }, icon(a.duas ? 'bell' : 'bellOff', 16), a.duas ? akt('du.notesOn') : akt('du.notesOff')),
      h('b', { class: 'set-label' }, akt('du.salahNotes')),
      h('p', { class: 'muted small' }, akt('du.salahHelp')),
      h('button', { class: `chip${a.salah ? ' on' : ''}`, 'aria-pressed': String(a.salah), onclick: () => save((c) => ({ ...c, salah: !c.salah })) }, icon(a.salah ? 'bell' : 'bellOff', 16), a.salah ? akt('du.notesOn') : akt('du.notesOff')),
      // A hadith in each prayer reminder (src/data/hadith.ts), on by default.
      h('b', { class: 'set-label' }, hdt('hd.inNotes')),
      h('p', { class: 'muted small' }, hdt('hd.notesHelp')),
      h('div', { class: 'chips' },
        h('button', { class: `chip${a.hadith ? ' on' : ''}`, 'aria-pressed': String(a.hadith), onclick: () => save((c) => ({ ...c, hadith: !c.hadith })) }, icon('book', 16), a.hadith ? hdt('hd.notesOn') : hdt('hd.notesOff')),
        h('a', { class: 'chip', href: '#/hadith' }, icon('library', 16), hdt('hd.mine'))),
      !isNative() ? h('p', { class: 'muted small' }, t('pa.web')) : '',
      isNative() && anyAlert(a) && !exact ? h('div', { class: 'pa-exact' },
        h('p', { class: 'muted small' }, t('pa.late')),
        h('button', { class: 'chip', onclick: async () => { exact = await askExact(); void setPrayerAlerts(prayerAlerts()); paint(); } }, t('pa.exact'))) : '');
    box.id = 'pa';
    return box;
  };
  // Goal notes (src/ui/nudges.ts): which ones, and the evening reminder's time.
  const nudgeSection = () => {
    const n = nudgeSettings();
    const toggle = (k: 'goal' | 'all' | 'freeze' | 'risk', label: string) => h('button', {
      class: `menu-item${n[k] ? ' on' : ''}`, 'aria-pressed': String(n[k]),
      onclick: async () => {
        const on = !nudgeSettings()[k];
        if (on && isNative() && (k === 'risk' || k === 'goal' || k === 'all') && !(await allowNotifications())) toast(t('rem.denied'));
        setNudgeSettings({ ...nudgeSettings(), [k]: on });
        haptic();
        paint();
      },
    }, icon(n[k] ? 'bell' : 'bellOff', 18), label);
    return section(t('nudge.section'),
      h('p', { class: 'muted small' }, t(isNative() ? 'nudge.help' : 'nudge.helpWeb')),
      h('div', { class: 'menu' },
        toggle('goal', t('nudge.setGoal')),
        toggle('all', t('nudge.setAll')),
        toggle('freeze', t('nudge.setFreeze')),
        isNative() ? toggle('risk', t('nudge.setRisk')) : ''),
      isNative() && n.risk ? h('div', {},
        h('b', { class: 'set-label' }, t('nudge.riskWhen')),
        chips(RISK_TIMES, (x) => x === n.riskAt,
          (tm) => tm === 'auto' ? t('nudge.usual') : timeFmt.format(new Date(2026, 0, 1, Number(tm.slice(0, 2)), 0)),
          (x) => setNudgeSettings({ ...nudgeSettings(), riskAt: x })),
        n.riskAt === 'auto' ? (() => {
          const r = smartReminder();
          const at = timeFmt.format(new Date(2026, 0, 1, r.h, r.m));
          return h('p', { class: 'muted small' }, r.learned ? t('nudge.usualAt', { at }) : t('nudge.usualLearning', { at }));
        })() : '') : '',
      h('p', { class: 'muted small' }, t('nudge.calm')));
  };
  let times: Date[] | null = null;
  let exact = true;
  paint();
  void (async () => {
    times = await prayerDay(new Date(), prayerSettings());
    exact = await exactAllowed();
    paint();
    if (location.hash.endsWith('/pa')) document.getElementById('pa')?.scrollIntoView({ block: 'start' });
  })();
  root.append(
    h('header', { class: 'topbar' },
      h('a', { class: 'icon-btn back-btn', href: sub ? '#/me/settings' : '#/me', 'aria-label': sub ? t('me.settings') : t('me.title') }, icon('back', 22)),
      h('div', { class: 'brand' }, h('h1', {}, sub ? subTitle[sub]() : t('me.settings')))),
    body, tabBar('me'));
  const onPrayer = async () => { times = await prayerDay(new Date(), prayerSettings()); paint(); };
  window.addEventListener('prayer-changed', onPrayer);
  return () => window.removeEventListener('prayer-changed', onPrayer);
}

/** A flame that went out can be relit with streak freezes kept from the Ranks shop or prizes. */
/** Streak repair (owner request 2026-11-12, "make Light way more valuable"): a flame that went out can be bought back
 *  with Light while it is still warm; the longer the streak, the more it costs. */
export const repairPrice = (n: number) => Math.min(1500, 150 + 15 * n);
/** The free freezes, shown right on the flame (owner request 2026-11-12, "a streak that forgives"): a small ice
 *  shield with how many are ready; a tap says what it does and when one was last used. */
function freezeBadge(s: ReturnType<typeof streak>): HTMLElement | string {
  const longDay = new Intl.DateTimeFormat(locale(), { weekday: 'long' });
  const n = (s.freeze.free ? 1 : 0) + (s.extra.free ? 1 : 0);
  if (!s.days && !s.lost) return ''; // F2: nothing to protect yet
  const lines = [mpt('mp.freezeHelp'),
    s.freeze.free ? mpt('mp.freezeReady') : mpt('mp.freezeUsed', { day: longDay.format(parse(s.freeze.day!)) }),
    s.extra.free ? mpt('mp.extraReady') : mpt('mp.extraNext', { day: longDay.format(parse(s.extra.next!)) })];
  return h('button', { class: `me-freeze${n ? '' : ' none'}`, type: 'button', 'aria-label': lines.join('. '), onclick: (e: Event) => {
    e.stopPropagation(); haptic(6); toast(lines.join(' · '));
  } }, h('span', { 'aria-hidden': 'true' }, icon('snow', 22)), n ? h('b', {}, String(n)) : '');
}

function repairButton(lost: { n: number; days: string[] }): HTMLElement {
  const price = repairPrice(lost.n);
  const left = wallet();
  return h('button', { class: `me-relight me-repair${left < price ? ' short' : ''}`, onclick: () => {
    if (wallet() < price) { toast(mpt('mp.rep.need', { n: price - wallet() })); return; }
    void Promise.all([import('../data/garden'), import('../data/journey')]).then(([g, j]) => {
      if (!g.shopAdd(`rp:${lost.days[0]}`, price)) return;
      j.revive(lost.days);
      haptic(24);
      toast(mpt('mp.rep.done', { n: lost.n }));
      void import('./powerUp').then((m) => m.powerUp(lost.n)).catch(() => {});
    });
  } }, h('span', {}, mpt('mp.rep.btn', { n: lost.n })), h('b', { class: 'me-repair-p' }, star(), ` ${price}`));
}
/** F36: a lost streak is one calm card with the best way back as its one button (a kept freeze first, then
 *  a friend, then Light); the others wait under "Other ways". */
function lostCard(lost: { n: number; days: string[] }): HTMLElement {
  const friend = () => h('button', { class: 'me-relight', onclick: () => {
    if (!account()) { toast(t('rl.signInFirst')); openAccount(); return; }
    void import('../together/relight').then((m) => m.askRelight()).catch((e) => toast(e instanceof Error ? e.message : String(e)));
  } }, t('rl.askFriend'));
  const box = h('div', { class: 'me-lost-card' });
  const paint = (freeze: HTMLElement | null) => {
    const ways = [freeze, lost.days.length <= 3 ? friend() : null, lost.days.length <= 7 ? repairButton(lost) : null]
      .filter((x): x is HTMLElement => !!x);
    const [first, ...rest] = ways;
    first?.classList.add('primary-way');
    box.replaceChildren(
      h('p', { class: 'me-lost' }, mpt('mp.lost.title', { n: lost.n })),
      first ?? '',
      rest.length ? h('details', { class: 'me-lost-more' }, h('summary', {}, mpt('mp.lost.other')), ...rest) : '');
  };
  paint(null);
  void Promise.all([import('../data/shop'), import('../i18n/ranks')]).then(([shop, { rt }]) => {
    if (shop.bankedFreezes() < lost.days.length) return;
    paint(h('button', { class: 'me-relight', onclick: () => {
      if (shop.useFreezes(lost.days)) { toast(rt('rk.freezeUsed')); haptic(); }
    } }, rt('rk.useFreeze', { n: lost.days.length })));
  }).catch(() => { /* offline chunk: nothing */ });
  return box;
}
