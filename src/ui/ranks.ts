// Ranks tab (#/ranks; owner request 2026-11-09): your league this week (up to 15 people at a similar
// level; the top 3 move up a tier, the bottom 3 down), the global board (this week / all time), and
// boards of your own with an invite link (#/rb/{code}). Scores come from the server only
// (src/together/ranks.ts). Signed out: what Ranks is and a Google sign-in.
import { crestBadge } from './devotedCrest';
import { busyNow } from '../quiet';
import { flagImg } from './flag';
import { account, onAccount } from '../cloud/auth';
import { icon } from './icons';
const iconOf = icon;
import { lang, t, timeLeft, type Key } from '../i18n';
import '../i18n/late'; // the English strings outside the first page
import { rt, type RankKey } from '../i18n/ranks';
import { nwt } from '../i18n/news';
import { hasPlugin, isNative, shareableLink } from '../native';
import {
  LEAGUE, METRICS, POINTS, boardGoal, boardLink, boardPreview, boardRanks, createBoard, joinBoard, leaveBoard, myBoards, rankGlobal,
  rankLeague, rankMoments, myPrizes, setFigure, claimPrize, rankName, rankStatus, report, setBoardGoal, setLook, setRankName, takeRankMoments, tierOf, weekEnds,
  myChallenges, createChallenge, standing, lastHours, lastDays, rankHall, scheduleLeagueNote, leagueNoteOn, setLeagueNote, acceptChallenge, cancelChallenge, challengePreview, challengeLink, claimChallenge,
  type Act, type Board, type Hall, type Challenge, type Metric, type Row, type Status,
  StaleMiss, staleFirst, refreshCached, dropCache, rankPulse, socialPulse, isKept,
  keptSince, featsFeed, featsNear, newestNews,
} from '../together/ranks';
import { updatedNote } from './updatedAgo';
import { isOffline } from '../together/outbox';
import { inboxBell } from './inbox';
import { bump } from './juice';
import { star } from './lightChip';
import { pageSeconds } from '../data/journey';
import { lightLeft, owns, weekPrize, won, type Wins } from '../data/shop';
import { AVATARS, FRAMES, avatar, trophy } from './rankAvatars';
import { builderCard, openBuilder } from './figureBuilder';
import { actor, hop as hopFig, type Actor } from './actor';
import { gestureRow } from './cheers';
import { pieceArt } from './wardrobeCard';
import { grantPiece } from '../data/wardrobe';
import { DEFAULT, WARDROBE, encode, figureSvg, normalize, parse, weekPiece } from './figure';
import { chest, chestArt, chestTier } from './chest';
import { tierEmblem } from './rankMoment';
import { openAccount } from './account';
import { h, haptic, skeletonRows, toast } from './dom';
import { goMushaf, tabBar } from './tabs';
import { levelLabel, levelOf } from '../data/xp';
import { withLevel } from './levelLook';
import { screenOn } from '../native/screenNative';
import { flattenSvg } from './svgPicture';
import { isRankFriday, rankDay } from '../data/rankDay';
import './ranks.css';

type View = 'league' | 'friends' | 'global' | 'boards';
const PENDING = 'pendingBoard';
const PENDING_CH = 'pendingChallenge';

const tierName = (n: number) => rt(`rk.tier.${tierOf(n)}` as RankKey);
export const tierBadge = (n: number) => h('span', { class: `rk-tier t${n}` }, tierName(n));
const num = (n: number) => n.toLocaleString();

/** The share sheet (app or browser), else the link copied. */
export async function share(title: string, text: string, url: string) {
  try {
    if (isNative()) {
      const { Share } = await import('@capacitor/share');
      await Share.share({ title, text, url, dialogTitle: title });
      return;
    }
    if (navigator.share) { await navigator.share({ title, text, url }); return; }
  } catch (e) { if ((e as Error).name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(`${text}\n${url}`); toast(rt('rk.copied')); } catch { toast(url); }
}

export function sheet(title: string, ...body: (Node | string)[]) {
  const close = () => d.close();
  const d = h('dialog', { class: 'sheet bottom' },
    h('div', { class: 'sheet-head' }, h('h2', {}, title), h('button', { class: 'icon-btn', 'aria-label': t('common.close'), onclick: close }, '✕')),
    ...body);
  d.addEventListener('close', () => d.remove());
  d.addEventListener('click', (e) => { if (e.target === d) close(); });
  window.addEventListener('hashchange', close, { once: true });
  document.body.append(d);
  d.showModal();
  return d;
}

const left = timeLeft;

/** Ranks points have their own mark (a violet badge with a rising chevron), so they never look like Light's star. */
export function ptsIcon(cls = ''): SVGSVGElement {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('class', `rk-pts-ic ${cls}`.trim());
  s.setAttribute('aria-hidden', 'true');
  s.innerHTML = '<path class="rk-pts-bg" d="M12 1.8 21 7v10l-9 5.2L3 17V7z"/>'
    + '<path class="rk-pts-hi" d="M12 1.8 21 7v3.2L12 5 3 10.2V7z"/>'
    + '<path class="rk-pts-up" d="m7.6 14.6 4.4-4.4 4.4 4.4" fill="none" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>';
  return s;
}
const pts = (n: number, unit = true) => h('span', { class: 'rk-pts' }, ptsIcon(), num(n), unit ? h('span', { class: 'rk-pts-u' }, rt('rk.ptsShort')) : '');

/** Places moved since yesterday: a small green ▲2 or red ▼1 beside the name. */
const moved = (n = 0) => n ? h('span', { class: `rk-move ${n > 0 ? 'up' : 'down'}`, 'aria-label': rt(n > 0 ? 'rk.movedUp' : 'rk.movedDown', { n: Math.abs(n) }) },
  `${n > 0 ? '▲' : '▼'}${Math.abs(n)}`) : '';

/** The lamp of Light by a name (owner request 2026-11-12): bronze, silver, gold or diamond, by the Light spent. */
export { lampPill } from './lampPill';
import { lampPill } from './lampPill';
/** The character's level (from all-time XP) beside a name. */
export const lvPill = (xp?: number | null) => xp == null ? '' : h('span', { class: `lv-pill${levelOf(xp) >= 40 ? ' gold' : ''}` }, levelLabel(levelOf(xp), true));

/** The top 3 on a podium (owner pick 2026-11-10): gold in the middle, silver left, bronze right, each player
 *  standing as their own character (or their avatar disc on a stand). The steps rise and the players drop
 *  onto them the first time a day; #1 cheers, the rest bob; a tap makes a player hop (yours waves). */
export function podium(rows: Row[]): HTMLElement | '' {
  const top = rows.slice(0, 3);
  if (top.length < 3 || top[0].score <= 0) return '';
  let today = '';
  try { today = new Date().toDateString(); } catch { /* ignore */ }
  let first = true;
  try { first = localStorage.getItem('rkPodium') !== today; localStorage.setItem('rkPodium', today); } catch { /* ignore */ }
  // Scrolled by the phone (owner 2026-12-02, "the podium… characters jumping"): the steps and characters stand in
  // their places from the first frame and the characters are the phone's own from the start, so podium and
  // characters move as one. A step rising or a still picture swapped for the living one would move a character's
  // place while the phone draws it, which it shows as a jump.
  const nat = screenOn();
  if (nat) first = false;
  const spot = (r: Row, place: number) => {
    const code = r.private || r.blocked ? null : r.figure ?? null;
    const f = code ? parse(code) : null;
    // A still drawing first (one SVG); the living character (eight layered copies) takes its place a task later,
    // one player a task, so opening Ranks never waits for three rigs (slow phones, 12× CPU: ~190 ms → split).
    let a: Actor | null = null;
    if (nat && code) { a = actor('rk-pod-fig', code); if (a && r.xp != null) withLevel(a.el, levelOf(r.xp)); }
    const still = f && !a ? h('span', { class: 'fg-actor rk-pod-fig', 'aria-hidden': 'true' }) : null;
    if (still && f) { still.innerHTML = figureSvg(f, { still: true }); flattenSvg(still); if (r.xp != null) withLevel(still, levelOf(r.xp)); }
    const who = a?.el ?? still ?? h('span', { class: 'rk-pod-disc' }, avatar(r.private ? null : r.avatar ?? 0, r.tier ?? 0, place === 1 ? 64 : 54, r.frame ?? 0));
    const live = () => {
      if (!still || a || !still.isConnected) return;
      a = actor('rk-pod-fig', code);
      if (!a) return;
      if (r.xp != null) withLevel(a.el, levelOf(r.xp));
      still.replaceWith(a.el);
    };
    const el = h('button', { class: `rk-pod p${place}${r.me ? ' me' : ''}`, 'aria-label': `#${place} ${r.blocked ? rt('rk.blocked') : r.name ?? rt('rk.private')} · ${num(r.score)}`,
      onclick: () => { live(); if (a) (r.me ? a.wave() : a.happy()); else hopFig(el, 12, 480, false); haptic(8); } },
      h('span', { class: 'rk-pod-who' }, place === 1 ? h('span', { class: 'rk-pod-beam', 'aria-hidden': 'true' }) : '', who),
      h('span', { class: 'rk-pod-name' }, r.private || r.blocked ? '' : flagImg(r.flag, 11), r.name ?? rt('rk.private'), r.me ? h('span', { class: 'rk-you' }, rt('rk.you')) : ''),
      h('span', { class: 'rk-pod-step' }, h('b', {}, String(place)), h('span', {}, ptsIcon(), num(r.score))));
    return { el, get a() { return a; }, live };
  };
  const [g, sv, br] = [spot(top[0], 1), spot(top[1], 2), spot(top[2], 3)];
  const box = h('div', { class: `rk-podium${first ? ' intro' : ''}` }, sv.el, g.el, br.el);
  // Gold first, then silver and bronze, each in its own task once the screen is up.
  // Built ahead while another tab shows (main.ts prebuild), the podium waits: its characters and their cheer are
  // made only once Ranks is on screen, never while Learn or Read is being used (2026-12-01, slow-phone pass).
  const start = () => {
    [g, sv, br].forEach((p, i) => setTimeout(() => requestAnimationFrame(() => setTimeout(p.live, 0)), 250 + i * 120));
    // The top three act once a day (phase 2 feelings, owner go 2026-12-01): #1 cheers, #2 stands proud, #3 opens
    // their arms — one after another, so a slow phone never runs three rigs at once.
    if (first) setTimeout(() => { g.a?.cheer(2400); setTimeout(() => sv.a?.proud(), 650); setTimeout(() => br.a?.happy(), 1250); }, 1500);
    else setTimeout(() => g.a?.hop(0.3), 900);
  };
  setTimeout(() => {
    const kept = box.closest<HTMLElement>('.screen-kept, .screen-warm');
    if (kept) kept.addEventListener('screen-shown', start, { once: true }); else start();
  }, 0);
  return box;
}

/** A league as it looks once signed in: three readers on the podium with the user's own character climbing to #3
 *  and two more rows fading out below. Names and points are an example, never real players. */
export function sampleRows(): Row[] {
  let mine: string | null = null;
  try { mine = localStorage.getItem('rankFigure') || null; } catch { /* ignore */ }
  const fig = (o: Partial<typeof DEFAULT>) => encode(normalize({ ...DEFAULT, ...o }));
  const ar = lang() === 'ar';
  const nm = (en: string, a: string) => (ar ? a : en);
  const rows: Row[] = [
    { name: nm('Yusuf', 'يوسف'), score: 420, me: false, tier: 0, figure: fig({ skin: 5, beard: 2, head: 2, headC: 3, outC: 4 }) },
    { name: nm('Maryam', 'مريم'), score: 385, me: false, tier: 0, figure: fig({ body: 1, skin: 1, beard: 0, head: 4, headC: 6, outfit: 3, outC: 7, hold: 2 }) },
    { name: '', score: 340, me: true, tier: 0, figure: mine ?? fig({}) },
    { name: nm('Bilal', 'بلال'), score: 260, me: false, tier: 0, avatar: 5 },
    { name: nm('Aisha', 'عائشة'), score: 215, me: false, tier: 0, avatar: 9 },
  ];
  return rows;
}
function sampleLeague(): HTMLElement {
  const rows = sampleRows();
  const pod = podium(rows);
  const more = h('ol', { class: 'rk-list rk-sample-list', 'aria-hidden': 'true' }, ...rows.slice(3).map((r, i) => h('li', { class: 'rk-row' },
    h('span', { class: 'rk-place' }, String(i + 4)), avatar(r.avatar ?? 0, 0, 34),
    h('span', { class: 'rk-name' }, r.name ?? ''), h('span', { class: 'rk-score' }, ptsIcon(), num(r.score)))));
  return h('div', { class: 'rk-sample-league' }, pod, more);
}

/** One list of players, best first; zones mark who moves up or down in a league. */
function list(rows: Row[], zones = false, metric: Metric = 'all', meNote = '', waiting = false): HTMLElement {
  const n = rows.length;
  const danger3 = zones && !waiting && lastDays(); // the last 3 days: the bottom zone glows red
  const items: Node[] = [];
  rows.forEach((r, i) => {
    const up = zones && i < LEAGUE.up && r.score > 0;
    const down = zones && n >= LEAGUE.downFrom && i >= n - LEAGUE.down;
    const danger = down && r.me && danger3;

    // Zone labels head the rows they describe (F34): moving up · safe · moving down.
    if (zones && i === 0 && n > LEAGUE.up) items.push(h('li', { class: 'rk-zone up' }, `▲ ${rt('rk.zoneUp')}`));
    if (zones && i === LEAGUE.up && n > LEAGUE.up) items.push(h('li', { class: 'rk-zone safe' }, rt('rk.zoneSafe')));
    if (zones && n >= LEAGUE.downFrom && i === n - LEAGUE.down) items.push(h('li', { class: 'rk-zone down' }, `▼ ${rt('rk.zoneDown')}`));
    // A tap opens the player's profile (friends, 2026-11-11; their room is visited from there). Private players have none.
    const visit = !!r.pid && (r.me || !r.private);
    items.push(h('li', { class: `rk-row${i < 3 ? ` r${i + 1}` : i < 10 ? ' r10' : ''}${r.me ? ' me' : ''}${up ? ' up' : ''}${down ? ' down' : ''}${danger ? ' danger' : ''}${visit ? ' visit' : ''}`,
      ...(visit ? { role: 'button', tabindex: '0', 'aria-label': r.blocked ? rt('rk.blocked') : r.name ?? rt('rk.private'),
        // Your own row opens your own profile page (owner 2026-11-26); its ⋯ holds "You" (look, name, shop, trophies).
        onclick: () => void import('./friends').then((m) => m.openProfile(r, () => { dropCache(); },
          r.me ? () => window.dispatchEvent(new CustomEvent('rank-you', { detail: null })) : undefined)),
        onkeydown: (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); (e.currentTarget as HTMLElement).click(); } } } : {}) },
      h('span', { class: `rk-place p${i + 1}` }, String(i + 1)),
      avatar(r.private || r.blocked ? null : r.avatar ?? 0, r.tier ?? 0, 34, r.frame ?? 0, r.blocked ? null : r.figure),
      h('span', { class: `rk-name${r.private || r.blocked ? ' muted' : ''}` }, r.private || r.blocked ? '' : flagImg(r.flag, 12), r.blocked ? rt('rk.blocked') : r.name ?? rt('rk.private'), r.me ? h('span', { class: 'rk-you' }, rt('rk.you')) : '', r.private || r.blocked ? '' : crestBadge(r.dv, 15, r.dvm ?? 0), lampPill(r.lamp), lvPill(r.xp), moved(r.move), r.tier !== undefined && !zones ? h('span', { class: 'rk-mini muted small' }, ` · ${tierName(r.tier)}`) : '',
        r.me && meNote ? h('small', { class: 'rk-note' }, meNote) : ''),
      up || down ? h('span', { class: `rk-dir ${up ? 'up' : 'down'}`, title: rt(up ? 'rk.zoneUp' : 'rk.zoneDown') }, up ? '▲' : '▼') : '',
      h('span', { class: 'rk-score' }, metric === 'all' ? ptsIcon() : '', num(r.score), metric === 'listen' ? h('span', { class: 'rk-unit muted small' }, ` ${rt('rk.min')}`) : '')));
  });
  return h('ol', { class: 'rk-list' }, ...items);
}

type PaneView = 'league' | 'friends' | 'global';
const VIEWS: PaneView[] = ['league', 'friends', 'global'];
interface Pane { el: HTMLElement; inn: HTMLElement; head: HTMLElement; body: HTMLElement; o: number; t: number; y: number; painted: boolean; stale: boolean }

export async function showRanks(root: HTMLElement): Promise<() => void> {
  // Built ahead while idle (main.ts, speed pass 3): kept hidden, painted only from what this phone kept; nothing asked,
  // moved, played or scrolled until it is shown.
  const hidden = () => root.classList.contains('screen-kept') || root.classList.contains('screen-warm');
  const whenShown = (f: () => void) => { if (hidden()) root.addEventListener('screen-shown', f, { once: true }); else f(); };
  whenShown(() => setTimeout(() => void import('../together/ranks').then((m) => m.friendMoments()), 2200)); // a friend streak milestone waiting
  // Three tabs (owner 2026-11-18): League · Friends · Global. Since 2026-11-23 Friends holds friend challenges only and My
  // boards sit under Global; friends' news, streaks and follows are on the News page (#/news).
  let view: View = (() => { try { const v = (sessionStorage.getItem('rankView') as View) || 'league'; return v === 'boards' ? 'global' : v; } catch { return 'league'; } })();
  let allTime = false;
  let hall = false;
  // My boards live under Global now (owner request 2026-11-23: the Friends tab is for friend challenges only).
  let boardsOn = (() => { try { return sessionStorage.getItem('rankView') === 'boards'; } catch { return false; } })();
  let metric: Metric = 'all';
  const metricChips = () => h('div', { class: 'chips rk-metrics', role: 'group', 'aria-label': rt('rk.measure') },
    ...METRICS.map((m) => h('button', { class: `chip${metric === m ? ' on' : ''}`, 'aria-pressed': String(metric === m),
      onclick: () => { metric = m; haptic(); void paint(); } }, rt(`rk.m.${m}` as RankKey))));
  let openBoard: Board | null = null;
  const tabs = h('div', { class: 'tabs rk-tabs', role: 'tablist' });
  // Swipe between League · Friends · Global (owner 2026-11-18): each tab has its own pane, built ahead and kept, side by
  // side like the mushaf pages; a swipe only slides them (nothing loads mid-swipe), the fresh answers come in quietly after.
  const mkPane = (v: PaneView): Pane => {
    const hd = h('section', { class: 'rk-head' });
    const bd = h('section', { class: 'rk-body' }, skeletonRows(6, true));
    const inn = h('div', { class: 'rk-in' }, hd, bd);
    return { el: h('div', { class: 'rk-pane', 'data-v': v }, inn), inn, head: hd, body: bd, o: 0, t: 0, y: 0, painted: false, stale: false };
  };
  const panes: Record<PaneView, Pane> = { league: mkPane('league'), friends: mkPane('friends'), global: mkPane('global') };
  const key = (v: View): PaneView => (v === 'boards' ? 'global' : v);
  let shown: PaneView = key(view);
  let head = panes[shown].head;
  let body = panes[shown].body;
  const ends = h('span', { class: 'rk-ends muted small' });

  const tab = (v: View, label: string) => h('button', {
    class: `tab${key(v) === shown ? ' on' : ''}`, role: 'tab', 'aria-selected': String(key(v) === shown),
    onclick: () => {
      haptic();
      if (key(v) !== shown) { void slideTo(key(v)); return; }
      if (openBoard || metric !== 'all') { openBoard = null; metric = 'all'; void paint(); } // the tab again: back to its list
    },
  }, label);

  // Top bar (owner request 2026-11-23): your avatar moved to the Me tab; here, from the end: the bell, News, Light, ⓘ.
  const newsBtn = () => h('button', { class: 'icon-btn rk-news-btn', 'aria-label': nwt('nw.title'), title: nwt('nw.title'),
    onclick: () => { haptic(6); location.hash = '#/news'; } }, icon('news', 24), h('i', { class: 'rk-news-dot', hidden: true }));
  const signedOut = () => {
    topActs.replaceChildren(infoBtn(), newsBtn(), bell);
    head.replaceChildren();
    tabs.replaceChildren();
    // The other tabs' panes wait with "Loading…" for an account that is not there: empty them (no tabs to reach them).
    for (const v of VIEWS) if (panes[v].body !== body) { panes[v].head.replaceChildren(); panes[v].body.replaceChildren(); }
    // What you would be joining (F19): a sample league with your own character on the podium at #3.
    body.replaceChildren(h('div', { class: 'rk-signin rk-sample me-card' },
      sampleLeague(),
      h('h2', {}, rt('rk.outTitle')),
      h('p', { class: 'muted' }, rt('rk.outLine')),
      h('button', { class: 'primary brand-btn', onclick: () => openAccount() }, rt('rk.signIn')),
      howBtn()));
  };
  const howBtn = () => h('button', { class: 'chip rk-how-btn', onclick: openHow }, rt('rk.info'));
  /** How Ranks work (the ⓘ in the top bar): points, Light and leagues side by side, so the two never get mixed up. */
  function openHow() {
    const secs = pageSeconds();
    const rt2 = secs % 60 ? `${Math.floor(secs / 60)}½` : String(secs / 60);
    const earn = (icon: string, label: string, sub: string, n: number | string) => h('li', { class: 'rk-earn' },
      h('span', { class: 'rk-earn-ic', 'aria-hidden': 'true' }, iconOf(icon, 20)),
      h('span', { class: 'rk-earn-txt' }, h('b', {}, label), sub ? h('small', { class: 'muted' }, sub) : ''),
      h('span', { class: 'rk-earn-n' }, `+${n}`));
    const card = (cls: string, icon: Node, title: string, ...body: (Node | string)[]) => h('section', { class: `rk-info ${cls}` },
      h('div', { class: 'rk-info-head' }, h('span', { class: 'rk-info-ic' }, icon), h('h3', {}, title)), ...body);
    const big = (el: SVGSVGElement) => { el.classList.add('big'); return el; };
    sheet(rt('rk.info'), h('div', { class: 'sheet-scroll rk-how' },
      card('pts', ptsIcon('big'), rt('rk.iPtsTitle'),
        h('p', {}, rt('rk.iPtsBody')),
        h('p', { class: 'rk-info-sub' }, rt('rk.iEarn')),
        h('ul', { class: 'rk-earns' },
          earn('book', rt('rk.eaPage'), rt('rk.eaPageSub', { t: rt2 }), POINTS.page),
          earn('listen', rt('rk.eaMinute'), rt('rk.eaMinuteSub'), POINTS.minute),
          earn('sprout', rt('rk.eaLesson'), rt('rk.eaLessonSub'), POINTS.lesson),
          earn('sparkle', rt('rk.eaFlawless'), rt('rk.eaFlawlessSub'), POINTS.flawless),
          earn('check', rt('rk.eaSurah'), '', POINTS.surah),
          earn('film', rt('rk.eaReel'), rt('rk.eaReelSub'), POINTS.reel),
          earn('calendar', rt('rk.eaDay'), rt('rk.eaDaySub'), POINTS.day),
          earn('target', rt('rk.eaQuest'), rt('rk.eaQuestSub'), 50))),
      card('light', big(star()), rt('rk.iLightTitle'), h('p', {}, rt('rk.iLightBody'))),
      card('league', tierEmblem(0) as unknown as Node, rt('rk.iLeagueTitle'),
        h('p', {}, rt('rk.iLeagueBody', { size: LEAGUE.size, up: LEAGUE.up, down: LEAGUE.down }))),
      card('when', h('span', { 'aria-hidden': 'true' }, '⏱'), rt('rk.iWhenTitle'), h('p', {}, rt('rk.iWhenBody'))),
      h('p', { class: 'muted small' }, rt('rk.fair')),
      h('p', { class: 'muted small' }, rt('rk.fairNote'))));
  }
  const infoBtn = () => h('button', { class: 'rk-info-btn', 'aria-label': rt('rk.info'), title: rt('rk.info'), onclick: openHow }, 'i');
  function openName() {
    const input = h('input', { class: 'search', maxlength: 24, value: rankName(), 'aria-label': rt('rk.name') });
    const d = sheet(rt('rk.name'), h('div', { class: 'sheet-scroll' },
      h('p', { class: 'muted small' }, rt('rk.nameSub')), input,
      h('div', { class: 'chips', style: 'margin-top:12px' }, h('button', { class: 'primary brand-btn', onclick: async () => {
        const v = input.value.trim();
        if (!v) { input.focus(); return; }
        try { await setRankName(v); d.close(); void paint(true); } catch (e) { toast((e as Error).message); }
      } }, rt('rk.save')))));
    setTimeout(() => input.focus(), 50);
  }

  // Duolingo-style: the league list is the screen. Above it only the tier ladder and one slim strip
  // (this week's quest and prizes); you, the shop and the trophies sit behind the top bar's buttons,
  // and a prize waiting to be opened pops up once instead of living on the page.
  const topActs = h('div', { class: 'rk-top-acts' });
  const bell = inboxBell();
  let status: Status | null = null;
  async function paintHead(fresh: boolean) {
    const s = await rankStatus(fresh);
    status = s;
    if (!s) {
      topActs.replaceChildren(infoBtn(), newsBtn(), bell);
      head.replaceChildren(h('div', { class: 'rk-me me-card' }, h('p', {}, rt('rk.notYet')), howBtn()));
      return;
    }
    // What the old card showed stays until its replacement is ready: the podium and the VS badge move over.
    const keptPod = head.querySelector<HTMLElement>('.rk-hero .rk-podium');
    keptBadge = head.querySelector<HTMLElement>('.rk-hero .du-badge');
    topActs.replaceChildren(
      infoBtn(),
      h('button', { class: 'chip rk-shop-btn', onclick: () => openShop(s), 'aria-label': rt('rk.shop') }, star(), num(lightLeft())),
      newsBtn(),
      bell);
    head.replaceChildren(view === 'league' ? h('div', { class: 'rk-headbox' },
      // F33: a compact hero (your league's emblem, its name, your XP) holding the podium, then one strip for the quest
      // and the rival, so the list itself starts on the first screen.
      heroTap(h('div', { class: `rk-hero compact t${s.tier} duel-tap`, role: 'button', tabindex: '0', 'aria-label': `${rt('rk.leagueTitle', { tier: tierName(s.tier) })} · ${duelLabel}` },
        h('div', { class: 'rk-hero-row' },
          h('span', { class: 'rk-hero-em', 'aria-hidden': 'true' }, tierEmblem(s.tier) as unknown as Node),
          h('div', { class: 'rk-hero-txt' },
            h('h2', { class: 'rk-hero-title' }, rt('rk.leagueTitle', { tier: tierName(s.tier) })),
            h('p', { class: 'rk-hero-sub' }, rt('rk.zoneUp'), ' · ', ends),
            // Offline or not fresh: when this league was last brought from the server (offline-first, 2026-11-19).
            updatedNote(() => keptSince('league', 'status'))),
          h('button', { class: 'rk-hero-pts', onclick: openHow, 'aria-label': `${num(s.week)} ${rt('rk.ptsWeek')}. ${rt('rk.info')}` },
            pts(s.week, false), h('span', { class: 'rk-hero-pts-i', 'aria-hidden': 'true' }, 'i'))),
        isRankFriday() ? h('span', { class: 'rk-x2' }, rt('rk.fridayX2')) : '')),
      strip(s)) : '');
    keptBadge = null;
    const newHero = head.querySelector('.rk-hero');
    if (keptPod && newHero) newHero.insertBefore(keptPod, newHero.querySelector('.du-badge'));
    heroPodium();
    if (fromKept) return;
    void paintPrizes(s, fresh);
    void moments(s);
  }
  const kindNames: Record<string, string> = {};
  void import('../i18n/challenges').then((m) => { for (const k of ['pages', 'listen', 'lessons', 'adhkar', 'dhikr'] as const) kindNames[k] = m.clt(`cl.k.${k}`); });
  // The league card opens the weekly rival full screen (owner 2026-11-12); a "VS" badge with the rival's face says so.
  let duelLabel = '', keptBadge: HTMLElement | null = null;
  void import('../i18n/challenges').then((m) => { duelLabel = m.clt('du.title'); });
  /** Back from a full screen (the duel): ask again quietly and repaint only what changed, never a blank-and-back. */
  function softRefresh() {
    void refreshCached(onScreen).catch(() => false).then(() => paint(false));
  }
  function heroTap(el: HTMLElement): HTMLElement {
    const open = (e: Event) => {
      if ((e.target as Element).closest('.rk-hero-pts, .rk-pod')) return;
      haptic(10);
      if (el.querySelector('.du-badge.searching:not(.ready)')) { void import('../i18n/challenges').then((m) => toast(m.clt('du.findingToast'))); return; }
      void import('./challenges').then((m) => m.openDuel(() => softRefresh()));
    };
    el.addEventListener('click', open);
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(e); } });
    // A repaint keeps the badge on screen and swaps in the new one only once it is filled and different (no blink).
    if (keptBadge) el.append(keptBadge);
    void import('./challenges').then((m) => m.duelBadge(!!keptBadge)).then((b) => {
      const cur = el.querySelector('.du-badge');
      if (!cur) el.append(b);
      else if (cur.outerHTML !== b.outerHTML) cur.replaceWith(b);
    });
    return el;
  }
  /** The league's top 3 stand in the hero (F33). */
  let leaguePlayers: Row[] | null = null;
  let leagueWaiting = false, leagueNote = '';
  function heroPodium() {
    const hero = head.querySelector('.rk-hero');
    if (!hero || !leaguePlayers) return;
    // The same three, places, points and looks: the podium on screen stays as it is (rebuilding it made it blink).
    const key = JSON.stringify(leaguePlayers.slice(0, 3).map((r) => [r.pid, r.score, r.name, r.private, r.figure, r.avatar, r.frame, r.tier, r.xp, r.me]));
    const old = hero.querySelector<HTMLElement>('.rk-podium');
    if (old?.dataset.k === key) return;
    old?.remove();
    const p = podium(leaguePlayers);
    if (!p) return;
    p.dataset.k = key;
    p.classList.add('in-hero');
    hero.insertBefore(p, hero.querySelector('.du-badge'));
  }
  /** One line: this week's quest progress, and this week's prizes; tap for both in full. */
  function strip(s: Status) {
    const q = s.quest;
    const done = !!q.complete || q.done >= q.target;
    const pct = Math.round((Math.min(q.done, q.target) / q.target) * 100);
    return h('button', { class: 'rk-strip', onclick: () => openWeek(s) },
      h('span', { class: 'rk-strip-q' },
        h('span', { class: 'small' }, done ? `✓ ${rt('rk.questTitle')}` : rt(`rk.q.${q.kind}` as RankKey, { n: q.target })),
        h('span', { class: 'rk-goal-bar' }, h('span', { style: `width:${pct}%` })),
        s.rival ? h('span', { class: 'rk-strip-rival small' }, avatar(s.rival.private ? null : s.rival.avatar ?? 0, s.rival.tier ?? 0, 20, s.rival.frame ?? 0, s.rival.figure),
          s.rival.gap > 0 ? rt('rk.rivalShort', { name: s.rival.name ?? rt('rk.private'), n: num(s.rival.gap), pages: Math.max(1, Math.ceil((s.rival.gap + 1) / POINTS.page)) })
            : rt('rk.rivalTie', { name: s.rival.name ?? rt('rk.private') })) : ''),
      h('span', { class: 'rk-strip-p' }, itemArt(weekPrize(s.weekStart, 1), s, 30), itemArt(weekPrize(s.weekStart, 2), s, 30)),
      h('span', { class: 'muted', 'aria-hidden': 'true' }, '›'));
  }
  function openWeek(s: Status) {
    sheet(rt('rk.thisWeek'), h('div', { class: 'sheet-scroll rk-week' }, s.rival ? rivalCard(s.rival) : '', questCard(s), weekPrizeCard(s)));
  }
  /** You: name, tier, places, and the way to your look, the shop, your trophies and how points work. */
  function openYou(s: Status, meRow?: Row) {
    const d = sheet(rt('rk.you'), h('div', { class: 'sheet-scroll rk-you-sheet' },
      h('div', { class: 'rk-me-top' },
        h('button', { class: 'rk-me-av', 'aria-label': rt('rk.look'), onclick: () => { d.close(); openLook(s); } }, avatar(s.private ? null : s.avatar, s.tier, 64, s.frame, s.figure, true)),
        h('div', { class: 'rk-me-txt' },
          h('button', { class: 'rk-me-name', onclick: () => { d.close(); openName(); }, title: rt('rk.name') }, s.name, h('span', { class: 'muted small' }, ' ✎')),
          tierBadge(s.tier)),
        h('div', { class: 'rk-me-score' }, h('b', {}, pts(s.week, false)), h('span', { class: 'muted small' }, rt('rk.ptsWeek')))),
        h('p', { class: 'muted small' }, rt('rk.notLight')),
      h('div', { class: 'rk-me-line' },
        h('span', {}, s.weekPlace ? rt('rk.place', { n: num(s.weekPlace), of: num(s.weekPlayers) }) : rt('rk.noPlace')),
        h('span', { class: 'muted' }, rt('rk.allTime', { n: num(s.total), place: num(s.allPlace) }))),
      s.private ? h('p', { class: 'muted small' }, rt('rk.privateOn')) : '',
      h('div', { class: 'menu' },
        meRow ? h('button', { class: 'menu-item', onclick: () => { d.close(); void import('./friends').then((m) => m.openProfile(meRow, () => { dropCache(); })); } }, icon('me', 18), nwt('nw.myProfile')) : '',
        h('button', { class: 'menu-item', onclick: () => { d.close(); openLook(s); } }, `◐  ${rt('rk.look')}`),
        h('button', { class: 'menu-item', onclick: () => { d.close(); openShop(s); } }, `✦  ${rt('rk.shop')} · ${num(lightLeft())}`),
        h('button', { class: 'menu-item', onclick: () => { d.close(); openShelf(prizes); } }, icon('trophy', 18), `${rt('rk.trophies')} · ${prizes.filter((p) => p.place).length}`),
        s.last ? h('button', { class: 'menu-item', onclick: () => { d.close(); void recap(s); } }, `↗  ${rt('rk.recapShare')}`) : '',
        h('button', { class: 'menu-item', onclick: () => { d.close(); openHow(); } }, `ⓘ  ${rt('rk.info')}`)),
      isNative() ? h('label', { class: 'rk-note-toggle small' },
        h('input', { type: 'checkbox', checked: leagueNoteOn(), onchange: (e: Event) => setLeagueNote((e.target as HTMLInputElement).checked) }),
        ` ${rt('rk.noteToggle')}`) : ''));
  }
  /** "Bilal is 38 points ahead. 4 pages passes him." */
  const rivalLine = (r: Row & { gap: number }) => rt(r.gap > 0 ? 'rk.rival' : 'rk.rivalTie', {
    name: r.name ?? rt('rk.private'), n: num(r.gap), pages: Math.max(1, Math.ceil((r.gap + 1) / POINTS.page)) });
  function questCard(s: Status) {
    const q = s.quest;
    const done = !!q.complete || q.done >= q.target;
    const pct = Math.round((Math.min(q.done, q.target) / q.target) * 100);
    return h('div', { class: `rk-quest me-card${done ? ' done' : ''}` },
      h('div', { class: 'me-row' }, h('b', {}, rt('rk.questTitle')), h('span', { class: 'rk-quest-bonus small' }, done ? `✓ +${q.bonus}` : `+${q.bonus}`)),
      h('p', {}, rt(`rk.q.${q.kind}` as RankKey, { n: q.target })),
      h('div', { class: 'rk-goal-bar' }, h('span', { style: `width:${pct}%` })),
      h('p', { class: 'muted small' }, done ? rt('rk.questDone') : rt('rk.questLeft', { n: q.done, of: q.target })));
  }
  /** This week's prizes: the same in every league, back only after 12 weeks. */
  const itemArt = (id: string | null | undefined, s: Status, size: number) => !id ? '' : id.startsWith('av:')
    ? avatar(Number(id.slice(3)), s.tier, size) : avatar(s.private ? 0 : s.avatar, s.tier, size, Number(id.slice(3)), s.figure);
  function weekPrizeCard(s: Status) {
    const a = weekPrize(s.weekStart, 1), f = weekPrize(s.weekStart, 2);
    return h('button', { class: 'rk-weekprize me-card', onclick: () => openShop(s, true) },
      h('div', { class: 'rk-wp-txt' }, h('b', {}, rt('rk.weekPrizes')), h('p', { class: 'muted small' }, rt('rk.weekPrizesSub'))),
      h('div', { class: 'rk-wp-items' },
        h('span', { class: 'rk-wp-item' }, itemArt(a, s, 48), h('span', { class: 'small' }, '#1')),
        h('span', { class: 'rk-wp-item' }, itemArt(f, s, 48), h('span', { class: 'small' }, '#2 · #3')),
        // The week's character piece goes to all three (wardrobe, never sold).
        h('span', { class: 'rk-wp-item' }, pieceArt(weekPiece(s.weekStart), 48), h('span', { class: 'small' }, '#1–3'))));
  }
  /** Last week's result and the players you passed: played full screen once (src/ui/rankMoment.ts), then marked seen. */
  const momentBox = h('div', { class: 'rk-moments' });
  let momentsPlaying = false;
  async function moments(s: Status) {
    if (momentsPlaying) return;
    const lg = await rankLeague().catch(() => null);
    const m = rankMoments(s, lg);
    if (!m.week && !m.passed.length) { setTimeout(() => { if (momentBox.isConnected) offerPrize(s); }, 700); return; }
    momentsPlaying = true;
    try {
      // Let the screen settle and the person leave it alone a moment (src/quiet.ts); skip it if they left Ranks.
      const away = () => !momentBox.isConnected || !!momentBox.closest('.screen-kept, .screen-warm') || !location.hash.startsWith('#/ranks');
      const { whenStill } = await import('../quiet');
      if (away() || !(await whenStill(1800, 60_000)) || away()) return;
      const { playRankMoments } = await import('./rankMoment');
      takeRankMoments(s, lg);
      await playRankMoments(m, { s, players: lg?.players ?? [] });
    } finally { momentsPlaying = false; }
    if (momentBox.isConnected) offerPrize(s);
  }
  /** Prizes waiting to be claimed: a chest in the top bar, and once a session a pop-up to open it. */
  let wonItems: string[] = [];
  let prizes: import('../together/ranks').Prize[] = [];
  async function paintPrizes(s: Status, fresh: boolean) {
    prizes = await myPrizes(fresh || s.prizes > 0).catch(() => []);
    wonItems = prizes.map((p) => p.item).filter((i): i is string => !!i);
    // A piece claimed on another device (or before pieces came) is in the wardrobe here too.
    for (const p of prizes) if (p.claimed && p.piece) grantPiece(p.piece);
    const open = prizes.filter((p) => !p.claimed);
    topActs.querySelector('.rk-top-chest')?.remove();
    if (!open.length) return;
    topActs.prepend(h('button', { class: 'rk-top-chest', 'aria-label': rt('rk.prizeOpen'), onclick: () => prizePop(open[0], s) },
      chestArt(chestTier(open[0].light)) as unknown as Node, h('span', { class: 'rk-dot' })));
  }
  function prizePop(p: import('../together/ranks').Prize, s: Status) {
    const d = sheet(p.place ? rt('rk.prizeWon', { place: p.place, tier: tierName(p.tier) }) : rt('rk.prizeUp'),
      h('div', { class: 'sheet-scroll rk-pop' },
        p.place ? trophy(p.place, 56) : '',
        h('p', { class: 'muted' }, [rt('rk.prizeLight', { n: p.light }), p.freeze ? rt('rk.prizeFreeze') : '',
          p.item ? rt(p.item.startsWith('av:') ? 'rk.prizeAvatar' : 'rk.prizeFrame') : ''].filter(Boolean).join(' · ')),
        chest(p.light, 'ready', rt('rk.prizeOpen'), (el) => { d.close(); void openPrize(p, el, s); })));
  }
  /** After the week's moments: a prize not yet opened pops up once this session. */
  function offerPrize(s: Status) {
    const p = prizes.find((x) => !x.claimed);
    if (!p || document.querySelector('dialog[open], .cel')) return;
    const k = `rkPop:${p.week}`;
    try { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1'); } catch { /* ignore */ }
    prizePop(p, s);
  }
  async function openPrize(p: import('../together/ranks').Prize, el: HTMLElement, st: Status) {
    try {
      if (!(await claimPrize(p))) { void paint(true); return; }
      const { celebrate } = await import('./celebrate');
      // What comes out of the chest, one by one: exactly what this week earned.
      const loot: import('./celebrate').Loot[] = [{ kind: 'light', n: p.light }];
      if (p.place) loot.push({ kind: 'item', art: trophy(p.place, 44), label: rt(`rk.loot${p.place}` as 'rk.loot1') });
      if (p.freeze) loot.push({ kind: 'freeze' });
      if (p.item) loot.push({ kind: 'item', art: itemArt(p.item, st, 52) as HTMLElement, label: rt(p.item.startsWith('av:') ? 'rk.lootAvatar' : 'rk.lootFrame'), rare: true });
      if (p.piece) {
        grantPiece(p.piece);
        const [slot, v] = p.piece.split(':');
        const r = WARDROBE[p.piece]?.r ?? 'rare';
        loot.push({ kind: 'item', art: pieceArt(p.piece, 56), label: `${rt(`fb.${slot}.${v}` as RankKey)} · ${rt(`fb.r.${r}` as RankKey)}`, rare: r === 'epic' || r === 'legendary' });
      }
      await celebrate({ kind: 'chest', title: p.place ? rt('rk.prizeWon', { place: p.place, tier: tierName(p.tier) }) : rt('rk.prizeUp'),
        sub: p.item ? rt(p.item.startsWith('av:') ? 'rk.prizeAvatarSub' : 'rk.prizeFrameSub') : p.freeze ? rt('rk.prizeFreezeSub') : rt('rk.prizeSub'), kicker: rt('rk.trophies'), loot }, el, p.light);
    } catch (e) { toast((e as Error).message); }
    void paint(true);
  }
  function openShelf(list: import('../together/ranks').Prize[]) {
    sheet(rt('rk.trophies'), h('div', { class: 'sheet-scroll rk-shelf-list' },
      ...list.map((p) => h('div', { class: 'me-row' },
        trophy(p.place, 30),
        h('span', { class: 'rk-shelf-txt' }, h('b', {}, p.place ? rt('rk.prizeWon', { place: p.place, tier: tierName(p.tier) }) : rt('rk.prizeUp')),
          h('span', { class: 'muted small' }, rt('rk.weekOf', { d: new Date(`${p.week}T12:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) }))),
        h('span', { class: 'small' }, `+${p.light}`)))));
  }

  const winsOf = (s: Status): Wins => ({ bestTier: s.bestTier ?? s.tier, bestPlace: s.bestPlace ?? null, wins: s.wins ?? 0, items: wonItems });
  /** The shop, full screen (src/ui/shop.ts); `prizes` opens it on this week's prizes. */
  function openShop(_s: Status, prizes = false) {
    void import('./shop').then((m) => m.openShop({ focus: prizes ? 'featured' : undefined, onChange: () => void paint(true) }));
  }

  function openLook(s: Status) {
    const x = winsOf(s);
    let pick = s.avatar ?? 0;
    let frame = s.frame ?? 0;
    let priv = s.private;
    // Picking a disc takes the character off; frames go round either.
    let pickedDisc = false;
    const grid = h('div', { class: 'rk-av-grid' });
    const frames = h('div', { class: 'rk-av-grid' });
    const paintGrid = () => {
      grid.replaceChildren(...Array.from({ length: AVATARS }, (_, i) => i).filter((i) => owns('avatar', i, x)).map((i) => h('button', {
        class: `rk-av-pick${i === pick ? ' on' : ''}`, 'aria-pressed': String(i === pick), 'aria-label': rt('rk.avatarN', { n: i + 1 }),
        onclick: () => { pick = i; pickedDisc = true; haptic(); paintGrid(); } }, avatar(i, s.tier, 42, frame))));
      frames.replaceChildren(...Array.from({ length: FRAMES }, (_, i) => i).filter((i) => owns('frame', i, x)).map((i) => h('button', {
        class: `rk-av-pick${i === frame ? ' on' : ''}`, 'aria-pressed': String(i === frame), 'aria-label': rt('rk.frameN', { n: i + 1 }),
        onclick: () => { frame = i; haptic(); paintGrid(); } }, avatar(pick, s.tier, 42, i, pickedDisc ? null : s.figure))));
    };
    paintGrid();
    const sw = h('input', { type: 'checkbox', checked: priv, onchange: (e: Event) => { priv = (e.target as HTMLInputElement).checked; } });
    const d = sheet(rt('rk.look'), h('div', { class: 'sheet-scroll' },
      builderCard(s, () => { d.close(); openBuilder(s, () => void paint(true)); }),
      h('p', { class: 'muted small' }, rt('rk.lookSub')), grid,
      h('h3', { class: 'me-h2' }, rt('rk.frames')), frames,
      h('button', { class: 'chip', style: 'margin-top:10px', onclick: () => { d.close(); openShop(s); } }, `✦ ${rt('rk.moreInShop')}`),
      h('button', { class: 'chip', style: 'margin-top:10px', onclick: () => { d.close(); openName(); } }, icon('pen', 18), rt('rk.name')),
      h('label', { class: 'rk-private' }, sw, h('span', {}, h('b', {}, rt('rk.privateTitle')), h('span', { class: 'muted small' }, rt('rk.privateSub')))),
      h('div', { class: 'chips', style: 'margin-top:12px' }, h('button', { class: 'primary brand-btn', onclick: async () => {
        try {
          await setLook(pick, priv, frame);
          if (pickedDisc && s.figure) await setFigure(null);
          d.close(); void paint(true);
        } catch (e) { toast((e as Error).message); }
      } }, rt('rk.save')))));
  }

  /** Friday's last hours before Maghrib: the hours left and the one number that matters now. */
  function hoursBox(players: Row[]) {
    const st = standing(players);
    const line = st.kind === 'up' ? rt('rk.noteUp', { n: num(st.n), pages: Math.ceil(st.n / POINTS.page) })
      : st.kind === 'hold' ? rt('rk.noteHold', { place: st.place, n: num(st.n) })
        : st.kind === 'safe' ? rt('rk.noteSafe', { n: num(st.n), pages: Math.ceil(st.n / POINTS.page) })
          : st.kind === 'top' ? rt('rk.noteTop') : rt('rk.noteJoin');
    return h('div', { class: 'rk-hours me-card', role: 'status' },
      h('b', {}, `⏳ ${rt('rk.hoursTitle', { left: left(weekEnds().getTime() - Date.now()) })}`),
      h('p', { class: 'small' }, line),
      h('button', { class: 'chip', onclick: () => goMushaf() }, rt('rk.hoursRead')));
  }
  /** Every week's #1 of each league, newest first, and who has won most often. */
  function hallView(hf: Hall) {
    if (!hf.recent.length) return h('p', { class: 'muted' }, rt('rk.hallEmpty'));
    const face = (r: Row, sub: string, i?: number) => h('li', { class: `rk-row rk-hall-row${r.me ? ' me' : ''}` },
      i !== undefined ? h('span', { class: `rk-place p${i + 1}` }, String(i + 1)) : h('span', { class: 'rk-hall-cup', 'aria-hidden': 'true' }, trophy(1) as unknown as Node),
      avatar(r.private ? null : r.avatar ?? 0, r.tier ?? 0, 34, r.frame ?? 0, r.figure),
      h('span', { class: `rk-name${r.private ? ' muted' : ''}` }, r.name ?? rt('rk.private'), r.me ? h('span', { class: 'rk-you' }, rt('rk.you')) : '', h('small', { class: 'rk-note muted' }, sub)));
    const day = (w: string) => new Date(`${w}T12:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
    return h('div', { class: 'rk-hall' },
      h('h3', { class: 'me-h' }, rt('rk.hallMost')),
      h('ol', { class: 'rk-list' }, ...hf.most.slice(0, 10).map((r, i) => face(r, rt('rk.hallWins', { n: r.wins }), i))),
      h('h3', { class: 'me-h' }, rt('rk.hallRecent')),
      h('ul', { class: 'rk-list' }, ...hf.recent.map((r) => face(r, rt('rk.hallWeek', { d: day(r.week), tier: tierName(r.tier) })))));
  }
  /** My week ended at my Maghrib; the league's ends at its last member's. */
  function waitBox(lg: { players: Row[]; until?: string | null }) {
    const until = lg.until ? Date.parse(lg.until) : 0;
    const me = lg.players.findIndex((x) => x.me);
    const line = h('span', {}, until > Date.now() ? rt('rk.waitIn', { left: left(until - Date.now()) }) : rt('rk.waitSoon'));
    const tick = window.setInterval(() => {
      if (!line.isConnected) { clearInterval(tick); return; }
      if (until > Date.now()) line.textContent = rt('rk.waitIn', { left: left(until - Date.now()) });
      else { clearInterval(tick); void paint(true); }
    }, 30_000);
    return h('div', { class: 'rk-wait me-card', role: 'status' },
      h('span', { class: 'rk-wait-moon', 'aria-hidden': 'true' }),
      h('div', {},
        h('b', {}, rt('rk.wait')),
        h('p', { class: 'small' }, line, me >= 0 ? ` · ${rt('rk.waitPlace', { place: me + 1, n: lg.players.length })}` : ''),
        h('p', { class: 'muted small' }, rt('rk.waitSub'))));
  }
  /** The last 3 days in the bottom zone: how far to safety. */
  function dangerBox(players: Row[]) {
    const st = standing(players);
    return h('div', { class: 'rk-danger me-card', role: 'status' },
      h('b', {}, `▼ ${rt('rk.dangerTitle', { left: left(weekEnds().getTime() - Date.now()) })}`),
      h('p', { class: 'small' }, st.kind === 'safe' ? rt('rk.noteSafe', { n: num(st.n), pages: Math.ceil(st.n / POINTS.page) }) : rt('rk.dangerSub')),
      h('button', { class: 'chip', onclick: () => goMushaf() }, rt('rk.hoursRead')));
  }
  /** The rival as a person: their character, the gap, and what they did today. */
  function rivalCard(r: Row & { gap: number; act?: Act | null }) {
    const name = r.name ?? rt('rk.private');
    return h('div', { class: 'rk-rival me-card' },
      avatar(r.private ? null : r.avatar ?? 0, r.tier ?? 0, 48, r.frame ?? 0, r.figure),
      h('div', { class: 'rk-rival-txt' },
        h('span', { class: 'rk-rival-k small' }, rt('rk.rivalK'), r.private ? '' : lampPill(r.lamp)),
        h('b', {}, r.gap > 0 ? rt('rk.rivalShort', { name, n: num(r.gap), pages: Math.max(1, Math.ceil((r.gap + 1) / POINTS.page)) }) : rt('rk.rivalTie', { name })),
        h('span', { class: 'muted small' }, actLine(name, r.act))));
  }
  function actLine(name: string, a?: Act | null): string {
    const parts: string[] = [];
    if (a?.pages) parts.push(rt(a.pages === 1 ? 'rk.actPage' : 'rk.actPages', { n: num(a.pages) }));
    if (a?.listen) parts.push(rt('rk.actListen', { n: num(a.listen) }));
    if (a?.lessons) parts.push(rt(a.lessons === 1 ? 'rk.actLesson' : 'rk.actLessons', { n: num(a.lessons) }));
    if (!a || !parts.length) return rt('rk.actNone', { name });
    const ago = Math.max(0, Date.now() - Date.parse(a.at));
    const when = ago < 5 * 60_000 ? rt('rk.agoNow') : ago < 36e5 ? rt('rk.agoMin', { n: Math.round(ago / 60_000) }) : rt('rk.agoH', { n: Math.round(ago / 36e5) });
    return `${rt('rk.act', { name, what: parts.join(', ') })} · ${when}`;
  }
  /** Saturday and Sunday (the week's first two days): last week's result as a card to share (until closed). */
  function recapCard() {
    const s = status;
    if (!s?.last) return '';
    const dow = new Date(`${rankDay()}T12:00`).getDay();
    let seen = '';
    try { seen = localStorage.getItem('rankRecapSeen') ?? ''; } catch { /* ignore */ }
    if ((dow !== 6 && dow !== 0) || seen === s.weekStart) return '';
    const el: HTMLElement = h('div', { class: `rk-recap me-card t${s.last.tier}` },
      h('span', { class: 'rk-recap-em' }, tierEmblem(s.last.tier) as unknown as Node),
      h('div', { class: 'rk-recap-txt' },
        h('b', {}, rt('rk.recapTitle')),
        h('span', { class: 'small' }, `#${s.last.place} · ${rt('rk.recapOf', { n: s.last.size, tier: tierName(s.last.tier) })} · ${num(s.last.score)} ${rt('rk.recapPts')}`)),
      h('button', { class: 'primary brand-btn', onclick: () => void recap(s) }, rt('rk.recapShare')),
      h('button', { class: 'icon-btn rk-recap-x', 'aria-label': t('common.close'), onclick: () => {
        try { localStorage.setItem('rankRecapSeen', s.weekStart); } catch { /* ignore */ }
        el.remove();
      } }, '✕'));
    return el;
  }
  const recap = async (s: Status) => (await import('./rankRecap')).shareRecap(s, shareableLink('#/ranks'));

  async function paintBody(fresh: boolean) {
    if (view === 'league') {
      const lg = await rankLeague(fresh);
      if (!lg) { body.replaceChildren(h('p', { class: 'muted' }, rt('rk.notYet'))); return; }
      if (!lg.waiting) void scheduleLeagueNote(lg.players);
      leaguePlayers = lg.players;
      leagueWaiting = !!lg.waiting;
      leagueNote = !lg.waiting && status?.rival && status.rival.gap > 0 ? rt('rk.rivalShort', { name: status.rival.name ?? rt('rk.private'), n: num(status.rival.gap), pages: Math.max(1, Math.ceil((status.rival.gap + 1) / POINTS.page)) }) : '';
      heroPodium();
      const meRow = lg.players.find((x) => x.me);
      const meAt = meRow ? lg.players.indexOf(meRow) : -1;
      const inDanger = !lg.waiting && lastDays() && lg.players.length >= LEAGUE.downFrom && meAt >= lg.players.length - LEAGUE.down;
      body.replaceChildren(
        lg.waiting ? waitBox(lg) : lastHours() ? hoursBox(lg.players) : inDanger ? dangerBox(lg.players) : '',
        recapCard(),
        // The character is everyone's avatar by default (owner decision 2026-11-10): until one is made, ask here.
        status && !status.figure && !status.private ? builderCard(status, () => openBuilder(status!, () => void paint(true))) : '',
        list(lg.players, true, 'all', !lg.waiting && status?.rival && status.rival.gap > 0 ? rt('rk.rivalShort', { name: status.rival.name ?? rt('rk.private'), n: num(status.rival.gap), pages: Math.max(1, Math.ceil((status.rival.gap + 1) / POINTS.page)) }) : '', !!lg.waiting),
        h('p', { class: 'muted small' }, rt('rk.leagueNote', { up: LEAGUE.up, down: LEAGUE.down })));
      // Profiles a tap may open (top 3 first) and the Friends tab load ahead, so nothing shows a loading state.
      void import('./friends').then((m) => m.warmFriends(lg.players.filter((x) => x.me || !x.private).map((x) => x.pid)));
    } else if (view === 'friends' && !openBoard) {
      // Friend challenges only (owner request 2026-11-23); friends' streaks, news and follows are on the News page.
      const m = await import('./friends');
      const chs = await myChallenges(fresh).catch(() => [] as Challenge[]);
      body.replaceChildren(await m.challengesTab(fresh, () => void paint(true), challengeBox(chs), key(view) !== shown));
    } else if (view === 'global' && !openBoard) {
      const sw = (on: boolean, label: string) => h('button', { class: `chip${!hall && !boardsOn && allTime === on ? ' on' : ''}`, onclick: () => { allTime = on; hall = false; boardsOn = false; void paint(); } }, label);
      const hallChip = () => h('button', { class: `chip${hall ? ' on' : ''}`, onclick: () => { hall = true; boardsOn = false; metric = 'all'; void paint(); } }, icon('trophy', 18), rt('rk.hall'));
      const boardsChip = () => h('button', { class: `chip${boardsOn ? ' on' : ''}`, onclick: () => { boardsOn = true; hall = false; metric = 'all'; void paint(); } }, icon('users', 18), rt('rk.boards'));
      if (boardsOn) {
        body.replaceChildren(h('div', { class: 'chips rk-switch' }, sw(false, rt('rk.thisWeek')), sw(true, rt('rk.allTimeTab')), hallChip(), boardsChip()),
          ...await boardsSection(fresh));
        return;
      }
      if (hall) {
        const hf = await rankHall(fresh);
        body.replaceChildren(
          h('div', { class: 'chips rk-switch' }, sw(false, rt('rk.thisWeek')), sw(true, rt('rk.allTimeTab')), hallChip(), boardsChip()),
          hallView(hf));
        return;
      }
      const rows = await rankGlobal(metric === 'all' && allTime, metric, fresh);
      const s = await rankStatus();
      const meIn = rows.some((r) => r.me);
      body.replaceChildren(
        metricChips(),
        metric === 'all' ? h('div', { class: 'chips rk-switch' }, sw(false, rt('rk.thisWeek')), sw(true, rt('rk.allTimeTab')), hallChip(), boardsChip()) : '',
        rows.length ? list(rows, false, metric) : h('p', { class: 'muted' }, rt('rk.empty')),
        !meIn && s && metric === 'all' ? h('p', { class: 'rk-mine' }, allTime ? rt('rk.youAll', { place: num(s.allPlace), n: num(s.total) })
          : s.weekPlace ? rt('rk.youWeek', { place: num(s.weekPlace), n: num(s.week) }) : '') : '');
    } else if (openBoard) {
      const b = openBoard;
      const [rows, goal] = await Promise.all([boardRanks(b.id, metric, fresh), boardGoal(b.id, fresh)]);
      body.replaceChildren(
        h('div', { class: 'me-row rk-sub' },
          h('button', { class: 'chip', onclick: () => { openBoard = null; void paint(); } }, `‹ ${rt('rk.boards')}`),
          ends),
        h('h2', { class: 'me-h' }, b.name),
        goalBox(b, goal),
        metricChips(),
        podium(rows),
        list(rows, false, metric),
        h('div', { class: 'chips rk-board-acts' },
          h('button', { class: 'primary brand-btn', onclick: () => void invite(b) }, rt('rk.invite')),
          h('button', { class: 'chip', onclick: async () => {
            if (!confirm(b.mine ? rt('rk.deleteQ') : rt('rk.leaveQ'))) return;
            try { await leaveBoard(b.id); openBoard = null; void paint(true); } catch (e) { toast((e as Error).message); }
          } }, b.mine ? rt('rk.delete') : rt('rk.leave'))));
    }
  }

  async function boardsSection(fresh: boolean): Promise<Node[]> {
      const boards = await myBoards(fresh);
      const code = h('input', { class: 'search', maxlength: 8, placeholder: rt('rk.codePh'), 'aria-label': rt('rk.join'), autocapitalize: 'off' });
      return [
        h('h2', { class: 'me-h' }, rt('rk.boards')),
        boards.length ? h('div', { class: 'menu rk-boards' }, ...boards.map((b) => h('button', { class: 'menu-item', onclick: () => { openBoard = b; metric = 'all'; void paint(); } },
          h('span', {}, icon('users', 18), b.name), h('span', { class: 'muted small' }, ` · ${rt('rk.members', { n: b.members })}`))))
          : h('p', { class: 'muted' }, rt('rk.noBoards')),
        h('div', { class: 'chips rk-board-acts' }, h('button', { class: 'primary brand-btn', onclick: newBoard }, `＋ ${rt('rk.create')}`)),
        h('div', { class: 'rk-join' }, code, h('button', { class: 'chip', onclick: async () => {
          if (code.value.trim().length !== 8) { code.focus(); return; }
          try { await joinBoard(code.value); toast(rt('rk.joined')); void paint(true); } catch (e) { toast((e as Error).message); }
        } }, rt('rk.join')))];
  }

  /** The board's shared goal: pages read together this week; the owner sets it. */
  function goalBox(b: Board, g: { goal: number | null; pages: number }) {
    if (!g.goal) return b.mine ? h('button', { class: 'chip rk-goal-set', onclick: () => openGoal(b, null) }, `＋ ${rt('rk.goalAdd')}`) : '';
    const pct = Math.min(100, Math.round((g.pages / g.goal) * 100));
    return h('div', { class: `rk-goal me-card${pct >= 100 ? ' done' : ''}` },
      h('div', { class: 'me-row' }, h('b', {}, rt('rk.goalTitle')),
        b.mine ? h('button', { class: 'chip', onclick: () => openGoal(b, g.goal) }, rt('rk.goalEdit')) : ''),
      h('div', { class: 'rk-goal-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(g.goal), 'aria-valuenow': String(g.pages) },
        h('span', { style: `width:${pct}%` })),
      h('p', { class: 'small' }, pct >= 100 ? rt('rk.goalDone', { n: num(g.goal) }) : rt('rk.goalLine', { n: num(g.pages), of: num(g.goal) })));
  }
  function openGoal(b: Board, cur: number | null) {
    const input = h('input', { class: 'search', type: 'number', min: '1', max: '100000', value: String(cur ?? Math.max(50, b.members * 25)), 'aria-label': rt('rk.goalTitle') });
    const d = sheet(rt('rk.goalTitle'), h('div', { class: 'sheet-scroll' },
      h('p', { class: 'muted small' }, rt('rk.goalSub')), input,
      h('div', { class: 'chips', style: 'margin-top:12px' },
        h('button', { class: 'primary brand-btn', onclick: async () => {
          const v = Math.round(Number(input.value));
          if (!(v >= 1 && v <= 100000)) { input.focus(); return; }
          try { await setBoardGoal(b.id, v); d.close(); void paint(true); } catch (e) { toast((e as Error).message); }
        } }, rt('rk.save')),
        cur ? h('button', { class: 'chip', onclick: async () => {
          try { await setBoardGoal(b.id, null); d.close(); void paint(true); } catch (e) { toast((e as Error).message); }
        } }, rt('rk.goalRemove')) : '')));
  }

  function newBoard() {
    const input = h('input', { class: 'search', maxlength: 40, placeholder: rt('rk.boardPh'), 'aria-label': rt('rk.boardName') });
    const d = sheet(rt('rk.create'), h('div', { class: 'sheet-scroll' },
      h('p', { class: 'muted small' }, rt('rk.createSub')), input,
      h('div', { class: 'chips', style: 'margin-top:12px' }, h('button', { class: 'primary brand-btn', onclick: async () => {
        const v = input.value.trim();
        if (!v) { input.focus(); return; }
        try {
          const r = await createBoard(v);
          d.close();
          openBoard = { id: r.id, code: r.code, name: v, mine: true, members: 1 };
          await paint(true);
          void invite(openBoard);
        } catch (e) { toast((e as Error).message); }
      } }, rt('rk.createGo')))));
    setTimeout(() => input.focus(), 50);
  }
  const invite = (b: Board) => share(b.name, rt('rk.inviteText', { name: b.name, code: b.code }), boardLink(b.code));

  /** Friend challenges: one friend, 7 days of pages and listening, side by side. */
  // Both characters face each other over a challenge (owner idea 2026-11-10): the one ahead stands on the higher
  // step; when the card comes into view the leader cheers and the other waves (a tie: both wave), and once it is
  // over the winner cheers and the other claps them on. Only when both have a character and the friend's is not
  // private.
  function duo(me: number, them: number, friend: Row | null): { el: HTMLElement; a: Actor; b: Actor } | null {
    if (status?.private || !friend || friend.private) return null;
    const a = actor('rk-duo-a mine', status?.figure ?? null), b = a ? actor('rk-duo-a theirs', friend.figure ?? null) : null;
    if (!a || !b) return null;
    const top = Math.max(1, me, them);
    const step = (n: number) => h('span', { class: 'rk-duo-step', style: `--h:${6 + Math.round((n / top) * 30)}px` });
    const el = h('div', { class: 'rk-duo', 'aria-hidden': 'true' },
      h('div', { class: 'rk-duo-side' }, a.el, step(me)), h('span', { class: 'rk-duo-vs' }, rt('rk.chVs')), h('div', { class: 'rk-duo-side' }, b.el, step(them)));
    const io = new IntersectionObserver((es) => {
      if (!es.some((x) => x.isIntersecting)) return;
      io.disconnect();
      if (me === them) { a.wave(); setTimeout(() => b.wave(), 300); return; }
      const [lead, other] = me > them ? [a, b] : [b, a];
      setTimeout(() => { lead.cheer(); setTimeout(() => other.wave(), 450); }, 300);
    }, { threshold: 0.6 });
    io.observe(el);
    return { el, a, b };
  }
  function challengeBox(list: Challenge[]): HTMLElement {
    // Challenges sent straight to a friend wait for their answer on Me → Challenges; here the running ones show.
    list = list.filter((c) => !c.asked && !c.incoming);
    const live = list.filter((c) => !c.expired && !(c.over && c.claimed));
    const done = list.filter((c) => c.over && c.claimed).slice(0, 3);
    const card = (c: Challenge) => {
      if (c.goal && !c.waiting) {
        // A team quest: drawn by challenges.ts (one bar to the shared goal).
        const box = h('div', { class: 'rk-ch-team' });
        void import('./challenges').then((m) => box.replaceChildren(m.teamCard(c, c.kind ?? 'read', c.friend?.name ?? rt('rk.private'), () => void paint(true))));
        return box;
      }
      if (c.waiting) {
        return h('div', { class: 'rk-ch me-card wait' },
          h('div', { class: 'rk-ch-vs' }, avatar(status?.private ? null : status?.avatar ?? 0, status?.tier ?? 0, 40, status?.frame ?? 0, status?.figure),
            h('span', { class: 'rk-ch-x' }, rt('rk.chVs')), h('span', { class: 'rk-ch-q', 'aria-hidden': 'true' }, '?')),
          h('p', { class: 'small' }, rt('rk.chWaiting')),
          h('div', { class: 'chips' },
            h('button', { class: 'primary brand-btn', onclick: () => void sendChallenge(c.code!) }, rt('rk.chSend')),
            h('button', { class: 'chip', onclick: async () => {
              try { await cancelChallenge(c.id); void paint(true); } catch (e) { toast((e as Error).message); }
            } }, rt('rk.chCancel'))));
      }
      const me = c.me ?? 0, them = c.them ?? 0, top = Math.max(1, me, them);
      const who = c.friend?.name ?? rt('rk.private');
      const line = c.over ? (me > them ? rt('rk.chWon', { name: who }) : me === them ? rt('rk.chTie') : rt('rk.chLost', { name: who }))
        : me > them ? rt('rk.chAhead', { n: num(me - them) }) : me === them ? rt('rk.chEven') : rt('rk.chBehind', { name: who, n: num(them - me), pages: Math.ceil((them - me + 1) / POINTS.page) });
      const bar = (n: number, mine: boolean, face: HTMLElement, label: string) => h('div', { class: `rk-ch-row${mine ? ' me' : ''}` }, face,
        h('div', { class: 'rk-ch-bar' }, h('span', { style: `width:${Math.max(3, Math.round((n / top) * 100))}%` })),
        h('b', { 'aria-label': `${label}: ${num(n)}` }, num(n)));
      const claim = c.over && !c.claimed ? h('button', { class: 'primary brand-btn rk-ch-claim' }, chestArt(chestTier(me > them ? 100 : me === them ? 60 : 30)), ` ${rt('rk.chClaim')}`) : null;
      claim?.addEventListener('click', () => void openChallenge(c, claim));
      const cast = duo(me, them, c.friend);
      return h('div', { class: `rk-ch me-card${c.over ? ' over' : ''}` },
        h('div', { class: 'me-row' }, h('b', {}, kindNames[c.kind ?? 'read'] ?? rt('rk.chTitle')), h('span', { class: 'muted small' }, c.over ? rt('rk.chOver') : rt('rk.chDay', { d: c.day ?? 1 }))),
        cast?.el ?? '',
        bar(me, true, avatar(status?.private ? null : status?.avatar ?? 0, status?.tier ?? 0, 30, status?.frame ?? 0, status?.figure), rt('rk.you')),
        bar(them, false, avatar(c.friend?.private ? null : c.friend?.avatar ?? 0, c.friend?.tier ?? 0, 30, c.friend?.frame ?? 0, c.friend?.figure), who),
        h('p', { class: 'small rk-ch-line' }, line), claim ?? '',
        c.over ? '' : gestureRow(c, cast, who));
    };
    return h('section', { class: 'rk-chs' },
      h('div', { class: 'me-row' }, h('h2', { class: 'me-h' }, rt('rk.chs')),
        live.filter((c) => c.waiting).length < 3 ? h('button', { class: 'chip', onclick: () => void newChallenge() }, `＋ ${rt('rk.chNew')}`) : ''),
      live.length ? h('div', { class: 'rk-ch-list' }, ...live.map(card)) : h('p', { class: 'muted small' }, rt('rk.chNone')),
      done.length ? h('p', { class: 'muted small' }, done.map((c) => `${c.friend?.name ?? rt('rk.private')} ${num(c.me ?? 0)}–${num(c.them ?? 0)}`).join(' · ')) : '');
  }
  async function newChallenge() {
    try { const r = await createChallenge(); await paint(true); void sendChallenge(r.code); } catch (e) { toast((e as Error).message); }
  }
  const sendChallenge = (code: string) => share(rt('rk.chs'), rt('rk.chText', { name: status?.name ?? rankName() }), challengeLink(code));
  async function openChallenge(c: Challenge, el: HTMLElement) {
    try {
      const r = await claimChallenge(c);
      if (!r) { void paint(true); return; }
      const { celebrate } = await import('./celebrate');
      const who = c.friend?.name ?? rt('rk.private');
      await celebrate({ kind: 'chest', kicker: rt('rk.chTitle'),
        title: r.result === 'won' ? rt('rk.chWon', { name: who }) : r.result === 'tie' ? rt('rk.chTie') : rt('rk.chLost', { name: who }),
        sub: rt('rk.chSub'), loot: [{ kind: 'light', n: r.light }] }, el, r.light);
    } catch (e) { toast((e as Error).message); }
    void paint(true);
  }

  let paintId = 0;
  // Painting from the answers kept on this device (Ranks opens at once, then the fresh paint follows).
  let fromKept = false;
  /** Points that arrived since the last paint float up from your row ("+10") and the hero's pill bumps. */
  let shownPts: number | null = null;
  function showGain() {
    const now = status?.week;
    if (now == null) return;
    const gain = shownPts == null ? 0 : now - shownPts;
    shownPts = now;
    if (gain <= 0 || hidden()) return;
    const row = body.querySelector<HTMLElement>('.rk-row.me');
    const score = row?.querySelector<HTMLElement>('.rk-score');
    if (row && score && metric === 'all') {
      score.append(h('span', { class: 'rk-gain', 'aria-hidden': 'true' }, `+${num(gain)}`));
      row.classList.remove('gain'); void row.offsetWidth; row.classList.add('gain');
    }
    const pill = head.querySelector<HTMLElement>('.rk-hero-pts');
    if (pill) bump(pill, 0.14);
    haptic(8);
  }
  // Ranks opens on your own place (front-end backlog), even at the bottom of the league: the first time the league
  // shows on a visit, the list scrolls so your row sits in the middle with the players just above and below you.
  let onMe = false;
  function openOnMe() {
    if (onMe || view !== 'league' || hidden()) return;
    // Covered by a full-screen moment (the league welcome): measuring now would lay out the hidden page in the middle of
    // its animation; once it is uncovered.
    if (document.querySelector('body > .page-off')) { addEventListener('page-uncovered', () => openOnMe(), { once: true }); return; }
    const row = body.querySelector<HTMLElement>('.rk-row.me');
    if (!row) return;
    onMe = true;
    // The row is sticky, so its own box may show where it is pinned; the row before it shows where it really is.
    const prev = row.previousElementSibling as HTMLElement | null;
    const at = prev ? prev.getBoundingClientRect().bottom : row.getBoundingClientRect().top;
    const want = innerHeight * 0.5;
    if (at < innerHeight - 120 && at > 0) return; // already in view
    let sc: HTMLElement | null = body.parentElement;
    while (sc && !(sc.scrollHeight > sc.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
    const by = at - want;
    if (sc) sc.scrollBy({ top: by, behavior: 'auto' }); else window.scrollBy({ top: by, behavior: 'auto' });
  }
  const paintTabs = () => tabs.replaceChildren(tab('league', rt('rk.tLeague')), tab('friends', friendsLabel), tab('global', rt('rk.tGlobal')));
  // Paints run one after another (a pane built ahead borrows `view`, `head` and `body` while it is painted).
  let chain: Promise<void> = Promise.resolve();
  let queued: Promise<void> | null = null, qFresh = false;
  const enqueue = (fn: () => Promise<void> | void) => (chain = chain.then(fn).catch(() => {}));
  function paint(fresh = false): Promise<void> {
    qFresh ||= fresh;
    if (queued) return queued;
    return (queued = enqueue(() => { const f = qFresh; qFresh = false; queued = null; return paintNow(f); }));
  }
  const bind = (v: View) => { view = v; head = panes[key(v)].head; body = panes[key(v)].body; };
  /** The other tabs' panes built from what this device kept (no network), or fetched once when nothing is kept. */
  function warmPanes() {
    for (const v of VIEWS) {
      if (v === shown || panes[v].painted) continue;
      enqueue(async () => {
        if (panes[v].painted || v === shown || !account()) return;
        const back = view;
        bind(v);
        const was = fromKept;
        fromKept = true;
        try {
          panes[v].stale = true;
          try { await staleFirst(async () => { await paintHead(false); await paintBody(false); }); }
          catch (e) { if (!(e instanceof StaleMiss)) throw e; panes[v].stale = false; await paintHead(false); await paintBody(false); }
          panes[v].painted = true;
        } catch { /* painted when shown */ } finally { fromKept = was; bind(back); }
      });
    }
  }
  async function paintNow(fresh = false) {
    const id = ++paintId;
    if (!account()) { signedOut(); return; }
    paintTabs();
    ends.textContent = rt('rk.ends', { left: left(weekEnds().getTime() - Date.now()) });
    if (!body.childElementCount) body.append(skeletonRows(6, true));
    try {
      if (fresh) await report(true);
      // The league is asked for beside the status, not after it (the same request is shared when the list asks).
      if (key(view) === 'league') void rankLeague(fresh).catch(() => {});
      await paintHead(fresh);
      if (status && fresh) void import('./levelUp').then((m) => m.maybeLevelUp(status!.total));
      await paintBody(fresh);
      panes[key(view)].painted = true;
      panes[key(view)].stale = fromKept;
      showGain();
      openOnMe();
    } catch (e) {
      if (e instanceof StaleMiss) return;
      // No connection (offline-first, 2026-11-19): what this phone kept stays on screen with its "Offline · 5 min ago"
      // note in the hero; the poll and the `online` event bring the fresh answers when the connection is back.
      if ((isOffline(e) || navigator.onLine === false) && panes[key(view)].painted) return;
      if (id === paintId) body.replaceChildren(h('p', { class: 'muted' }, rt('rk.offline')), h('button', { class: 'chip', onclick: () => void paint(true) }, t('common.reload')));
    }
  }
  /** Ranks at once from last time, then the fresh answers (only repainted when something changed). */
  // Ranks never opened on this device for this account (just signed in, a new phone): the wait becomes "Welcome to your league"
  // (owner 2026-11-19, src/ui/rankWelcome.ts).
  const firstLoad = (p: Promise<unknown>) => {
    if (!account() || isKept('status')) return;
    const t = () => status?.tier ?? null;
    void import('./rankWelcome').then((m) => m.welcomeReveal(p, t)).catch(() => {});
  };
  async function open() {
    if (!account()) { signedOut(); return; }
    // Your own status is kept only once Ranks itself has been open (Me's profile keeps the league row too, so the
    // league alone no longer counts: a new account saw a skeleton and no welcome, owner 2026-11-30).
    if (!isKept('status')) {
      if (hidden()) { whenShown(() => void open()); return; } // nothing kept to show yet: all of it once it is opened
      const p = paint(true); firstLoad(p); await p; warmPanes(); return;
    }
    fromKept = true;
    try { await staleFirst(() => paint(false)); } finally { fromKept = false; }
    warmPanes(); // the other tabs from what is kept, before the fresh answers
    if (hidden()) await new Promise<void>((r) => whenShown(r)); // built ahead: the fresh answers when it is opened
    await paint(true);
    warmPanes();
  }

  // --- the swipe ---
  let swipeOff: AbortController | null = null;
  const paneStrip = h('div', { class: 'rk-panes' }, ...VIEWS.map((v) => panes[v].el));
  const swipe = h('div', { class: 'rk-swipe' }, paneStrip);
  const sign = () => (document.documentElement.dir === 'rtl' ? -1 : 1);
  const swipeTop = () => swipe.getBoundingClientRect().top + scrollY;
  let W = 0, ci = 0;
  /** The pane on screen is in the flow; the others are hidden from screen readers (written only on a change). */
  // (No `inert`: it is inherited, so toggling it restyled every row at the end of each slide; the others sit off screen.)
  const mark = (el: HTMLElement, cur: boolean) => {
    if (el.classList.contains('cur') === cur) return;
    el.classList.toggle('cur', cur);
    el.setAttribute('aria-hidden', String(!cur));
  };
  /** Gets the panes ready to move (layout read once): the others sit beside this one at their own scroll place, in a
   *  window as tall as the screen, so they add nothing to the page and moving them is the compositor's work only. */
  function arrange(_near: PaneView[]) {
    W = swipe.clientWidth || innerWidth;
    ci = VIEWS.indexOf(shown);
    const o = scrollY - swipeTop();
    panes[shown].o = o;
    // Where each other tab will stand (`t`, its scroll into the pane): with the header in view, level with this one;
    // scrolled down, where it was left, or its top just under the bar when it was at its top.
    const bar = root.querySelector<HTMLElement>('.rk-top')?.offsetHeight ?? 0;
    for (const v of VIEWS) {
      const p = panes[v], cur = v === shown;
      mark(p.el, cur);
      p.t = cur || o <= 0 ? o : p.o > 0 ? p.o : -bar;
      p.y = cur ? 0 : Math.max(0, o);
      p.el.style.translate = cur ? '' : `${(VIEWS.indexOf(v) - ci) * W * sign()}px ${p.y}px`;
      p.inn.style.translate = cur ? '' : `0 ${o - p.y - p.t}px`;
    }
  }
  /** Moves the panes by `dx`: one translate on the strip holding them (no layout, no restyle of what is inside). */
  let lastMs = -1;
  function move(dx: number, ms = 0) {
    if (ms !== lastMs) { paneStrip.style.transition = ms ? `translate ${ms}ms cubic-bezier(.22,.8,.24,1)` : 'none'; lastMs = ms; }
    paneStrip.style.translate = dx ? `${dx}px 0` : '';
  }
  const rest = () => move(0);
  let busy = false, refreshT = 0;
  /** Slides from the tab on screen to `to` (a tap on a tab, or a swipe let go past its point) and makes it the one shown. */
  async function slideTo(to: PaneView, from = 0) {
    if (busy || to === shown) return;
    busy = true;
    if (!from) { arrange([to]); move(0); }
    const d = VIEWS.indexOf(to) - VIEWS.indexOf(shown);
    const ms = Math.round(Math.max(150, 300 * (1 - Math.abs(from) / W)));
    await new Promise((r) => requestAnimationFrame(r));
    move(-d * W * sign(), ms);
    await new Promise((r) => setTimeout(r, ms + 20));
    landOn(to, swipeTop() + panes[to].t);
  }
  /** `to` is the one shown, the page scrolled to `y`; the others wait beside it again, already drawn. */
  function landOn(to: PaneView, y: number) {
    shown = to;
    for (const v of VIEWS) { panes[v].inn.style.translate = ''; mark(panes[v].el, v === shown); }
    rest();
    window.scrollTo(0, y);
    arrange([]);
    paintTabs();
    try { sessionStorage.setItem('rankView', to); } catch { /* ignore */ }
    busy = false;
    enqueue(() => { bind(to); });
    if (to === 'friends') void import('./friends').then((m) => m.friendsShown());
    // Fresh answers once the slide has settled: painted in place, and only when something changed.
    clearTimeout(refreshT);
    refreshT = window.setTimeout(() => {
      if (shown !== to) return;
      if (panes[to].stale || !panes[to].painted) void paint();
      else void refreshCached(onScreen).catch(() => false).then((ch) => { if (ch && shown === to) void paint(); });
      warmPanes();
    }, 450);
  }
  {
    let x0 = 0, y0 = 0, t0 = 0, dx = 0, id = -1, axis: '' | 'x' | 'y' = '', moved = false;
    const next = (d: number): PaneView | null => VIEWS[VIEWS.indexOf(shown) + ((d < 0) !== (sign() < 0) ? 1 : -1)] ?? null;
    const skip = (t: EventTarget | null) => !!(t as Element | null)?.closest?.('.chips, input, textarea, .rk-podium, .topbar, .tabbar, dialog, [data-noswipe]');
    swipeOff = new AbortController();
    const sig = { signal: swipeOff.signal };
    document.addEventListener('pointerdown', (e) => {
      if (!root.isConnected || root.classList.contains('screen-kept') || busy || !tabs.childElementCount || e.pointerType === 'mouse' || skip(e.target)) return;
      id = e.pointerId; x0 = e.clientX; y0 = e.clientY; dx = 0; axis = ''; moved = false;
    }, sig);
    document.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return;
      const ddx = e.clientX - x0, ddy = e.clientY - y0;
      if (!axis) {
        if (Math.abs(ddx) < 10 && Math.abs(ddy) < 10) return;
        axis = Math.abs(ddx) > Math.abs(ddy) * 1.2 ? 'x' : 'y';
        if (axis === 'x') { x0 = e.clientX; t0 = performance.now(); arrange(VIEWS.filter((v) => v !== shown)); }
      }
      if (axis !== 'x') return;
      moved = true;
      const raw = e.clientX - x0;
      dx = next(raw) ? raw : raw / 4; // resistance at the first and last tab
      move(dx);
    }, sig);
    const end = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      id = -1;
      if (axis !== 'x') return;
      setTimeout(() => { moved = false; }, 60); // only the click that ends this swipe is swallowed
      const fling = Math.abs(dx) / Math.max(1, performance.now() - t0) > 0.45;
      const to = next(dx);
      if (to && e.type !== 'pointercancel' && (Math.abs(dx) > W * 0.22 || (fling && Math.abs(dx) > 30))) { haptic(8); void slideTo(to, dx); return; }
      move(0, 240);
      setTimeout(() => { if (!busy && id < 0) rest(); }, 260);
    };
    document.addEventListener('pointerup', end, sig);
    document.addEventListener('pointercancel', end, sig);
    document.addEventListener('click', (e) => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, { capture: true, signal: swipeOff.signal });
    // The whole screen takes the swipe, also below a short list (the page itself stays scrollable up and down).
    root.style.touchAction = 'pan-y';
    if (!hidden()) document.documentElement.style.touchAction = 'pan-y'; // built ahead: set when it is shown (below)
    swipeOff.signal.addEventListener('abort', () => { if (!hidden()) document.documentElement.style.touchAction = ''; });
    // Kept alive while another tab shows (main.ts): the page's swipe setting goes with it and comes back with it.
    root.addEventListener('screen-hidden', () => { document.documentElement.style.touchAction = ''; }, sig);
    root.addEventListener('screen-shown', () => { document.documentElement.style.touchAction = 'pan-y'; }, sig);
    arrange([]);
  }

  // The phone scrolls this screen (screenNative.ts): a sideways drag there moves pictures of the panes beside it.
  (root as HTMLElement & { nscrPager?: unknown }).nscrPager = {
    side: (s: -1 | 1) => { const v = VIEWS[VIEWS.indexOf(shown) + s * sign()]; return v && !busy && tabs.childElementCount ? panes[v].el : null; },
    top: swipeTop,
    bar: () => root.querySelector<HTMLElement>('.rk-top')?.offsetHeight ?? 0,
    go: (s: -1 | 1, y: number) => { const v = VIEWS[VIEWS.indexOf(shown) + s * sign()]; if (v && !busy) { haptic(8); landOn(v, swipeTop() - y); } },
  };

  root.append(
    h('header', { class: 'topbar rk-top' }, h('div', { class: 'brand' }, h('h1', {}, rt('rk.title'))), topActs),
    tabs, momentBox, swipe, tabBar('ranks'));
  const showFriends = () => { shown = 'friends'; bind('friends'); arrange([]); };
  // A board invite opened before signing in: join it now.
  const pending = (() => { try { return sessionStorage.getItem(PENDING); } catch { return null; } })();
  if (pending && account()) {
    try { sessionStorage.removeItem(PENDING); } catch { /* ignore */ }
    try { await joinBoard(pending); showFriends(); toast(rt('rk.joined')); } catch (e) { toast((e as Error).message); }
  }
  // Its strings load beside the league (not before it): the tab is named as soon as they arrive.
  let friendsLabel = '';
  void import('../i18n/friends').then((m) => { friendsLabel = m.ft('fr.tab'); if (tabs.childElementCount) paintTabs(); });
  const pendingFr = (() => { try { return sessionStorage.getItem('pendingFriend'); } catch { return null; } })();
  if (pendingFr && account()) await import('./friends').then(async (m) => { if (await m.takePendingFriend()) showFriends(); });
  const pendingCh = (() => { try { return sessionStorage.getItem(PENDING_CH); } catch { return null; } })();
  if (pendingCh && account()) {
    try { sessionStorage.removeItem(PENDING_CH); } catch { /* ignore */ }
    try { await acceptChallenge(pendingCh); showFriends(); toast(rt('rk.chJoined')); } catch (e) { toast((e as Error).message); }
  }
  void open();
  // Only a real change of account repaints from the server: onAccount also calls back at once with the account already
  // here, and that fresh paint used to merge into the instant one above, so every open waited for the network (~1 s).
  let who = account()?.id ?? null;
  const youOpen = (e: Event) => { if (status && !hidden()) openYou(status, (e as CustomEvent<Row | null>).detail ?? undefined); };
  addEventListener('rank-you', youOpen);
  // The News button's dot: news newer than the last visit to the News page (checked from what the phone kept; the
  // two feeds are asked for in the background, at most once a minute).
  const newsDot = () => {
    let seen = 0;
    try { seen = Number(localStorage.getItem('newsSeen') || 0); } catch { /* ignore */ }
    const dot = topActs.querySelector<HTMLElement>('.rk-news-dot');
    if (dot) dot.hidden = !(account() && newestNews() > seen);
  };
  const askNews = () => { if (account() && !root.classList.contains('screen-kept')) void Promise.allSettled([featsFeed(), featsNear()]).then(newsDot); };
  addEventListener('rank-cache', newsDot);
  root.addEventListener('screen-shown', askNews);
  setTimeout(askNews, 1500);
  const off = onAccount((a) => { if ((a?.id ?? null) === who) return; who = a?.id ?? null; const p = paint(true); firstLoad(p); });
  const tick = window.setInterval(() => { if (!document.hidden) ends.textContent = rt('rk.ends', { left: left(weekEnds().getTime() - Date.now()) }); }, 30_000);
  // Live while open: others' points, names and characters show within seconds, not after a minute. Only what is on
  // screen is asked for again, every 8 s, slowing to 30 s while nothing changes (a quiet board costs the server little).
  const onScreen = (k: string) => k === 'status' || (view === 'league' ? k === 'league'
    : view === 'friends' && !openBoard ? k === 'friends' || k === 'challenges' || k === 'cheers'
      : view === 'global' && boardsOn && !openBoard ? k === 'boards'
      : view === 'global' && !openBoard ? k === `global:${metric === 'all' && allTime}:${metric}`
        : k === 'boards' || k === 'challenges' || k === 'cheers' || k.startsWith('board:') || k.startsWith('goal:'));
  let quiet = 0, stopped = false, live = 0, lastPulse: string | null = null, fullAt = Date.now();
  const poll = async () => {
    if (stopped) return;
    // A kept tab (hidden while another tab shows, main.ts) asks nothing until it is shown again.
    if (!document.hidden && !root.classList.contains('screen-kept') && account() && !busyNow()) {
      try {
        await report();
        // The league view first asks for one small fingerprint (rank_pulse) and loads the league and status only when
        // it changed, or once a minute for the places among everyone; the other views ask again as before.
        // The friends view the same way through the friends' fingerprint (round 6).
        const p = view === 'league' ? await rankPulse() : view === 'friends' ? await socialPulse() : null;
        if (p && p === lastPulse && Date.now() - fullAt < 60_000) quiet++;
        else {
          lastPulse = p;
          fullAt = Date.now();
          if (await refreshCached(onScreen)) { quiet = 0; await paint(false); } else quiet++;
        }
      } catch { /* offline: try again later */ }
    }
    if (!stopped) live = window.setTimeout(poll, quiet < 3 ? 8_000 : quiet < 6 ? 15_000 : 30_000);
  };
  live = window.setTimeout(poll, 8_000);
  // Back from another app or a sheet, or a tab switched: look again soon.
  const wake = () => { if (document.hidden || stopped) return; quiet = 0; clearTimeout(live); live = window.setTimeout(poll, 1_000); };
  document.addEventListener('visibilitychange', wake);
  root.addEventListener('screen-shown', wake);
  addEventListener('online', wake);
  // The phone builds the screen itself where it can (src/native/ranksUi.ts): the league as native views.
  let nuiOff: (() => void) | null = null, nuiStop = false;
  if (hasPlugin('NativeUi') || (globalThis as { __nui?: unknown }).__nui) void import('../native/ranksUi').then((m) => {
    if (nuiStop) return;
    nuiOff = m.mountRanksUi(root, () => ({ status, league: leaguePlayers ? { players: leaguePlayers, waiting: leagueWaiting } : null, view, ends: ends.textContent ?? '',
      meNote: leagueNote, zones: { up: LEAGUE.up, down: LEAGUE.down, downFrom: LEAGUE.downFrom }, danger: false }));
    // Friends and Global: the pane shown read from its own layout (treeScreen with one pane as the body).
    void import('../native/treeScreen').then((t) => {
      let paneFor = '', paneOff: (() => void) | null = null;
      const look = () => {
        const want = shown === 'league' ? '' : shown;
        if (want === paneFor) return;
        paneOff?.(); paneOff = null; paneFor = want;
        if (want) paneOff = t.treeScreen(root, { body: `.rk-pane[data-v="${want}"]`, top: '.rk-top, .rk-tabs', own: '.fg-actor', quiet: '.fg-actor, .fg-lay, canvas' });
      };
      const iv = window.setInterval(look, 250);
      look();
      const prev = nuiOff;
      nuiOff = () => { clearInterval(iv); paneOff?.(); prev?.(); };
    });
  });
  return () => { nuiStop = true; nuiOff?.(); removeEventListener('rank-you', youOpen); removeEventListener('rank-cache', newsDot); root.removeEventListener('screen-shown', askNews); swipeOff?.abort(); stopped = true; off(); clearInterval(tick); clearTimeout(live); document.removeEventListener('visibilitychange', wake); root.removeEventListener('screen-shown', wake); removeEventListener('online', wake); };
}

/** #/rb/{code}: a board invite. Signed in → join and open Ranks; else the board's name and a sign-in. */
export async function showBoardInvite(root: HTMLElement, code: string): Promise<() => void> {
  const box = h('div', { class: 'rk-invite me-card' }, h('p', { class: 'muted' }, rt('rk.loading')));
  root.append(h('header', { class: 'topbar' }, h('div', { class: 'brand' }, h('h1', {}, rt('rk.title')))), box, tabBar('ranks'));
  const p = await boardPreview(code).catch(() => null);
  if (!p) { box.replaceChildren(h('p', {}, rt('rk.badInvite'))); return () => {}; }
  const go = async () => {
    try { await joinBoard(code); } catch (e) { toast((e as Error).message); return; }
    try { sessionStorage.setItem('rankView', 'boards'); } catch { /* ignore */ }
    location.hash = '#/ranks';
  };
  box.replaceChildren(
    h('div', { class: 'rk-trophy', 'aria-hidden': 'true' }, icon('users', 22)),
    h('h2', {}, p.name),
    h('p', { class: 'muted' }, rt('rk.inviteSub', { n: p.members })),
    p.joined ? h('a', { class: 'primary brand-btn', href: '#/ranks' }, rt('rk.open'))
      : account() ? h('button', { class: 'primary brand-btn', onclick: go }, rt('rk.joinBoard'))
        : h('button', { class: 'primary brand-btn', onclick: () => { try { sessionStorage.setItem(PENDING, code); } catch { /* ignore */ } openAccount(); } }, rt('rk.signInJoin')));
  return () => {};
}

/** #/rc/{code}: a friend challenge. Signed in → accept and open Ranks; else who sent it and a sign-in. */
export async function showChallengeInvite(root: HTMLElement, code: string): Promise<() => void> {
  const box = h('div', { class: 'rk-invite me-card' }, h('p', { class: 'muted' }, rt('rk.loading')));
  root.append(h('header', { class: 'topbar' }, h('div', { class: 'brand' }, h('h1', {}, rt('rk.title')))), box, tabBar('ranks'));
  const p = await challengePreview(code).catch(() => null);
  if (!p) { box.replaceChildren(h('p', {}, rt('rk.chBad'))); return () => {}; }
  const open = () => { try { sessionStorage.setItem('rankView', 'friends'); } catch { /* ignore */ } location.hash = '#/ranks'; };
  const go = async () => {
    try { await acceptChallenge(code); } catch (e) { toast((e as Error).message); return; }
    open();
  };
  const who = p.from.name ?? rt('rk.private');
  box.replaceChildren(
    h('div', { class: 'rk-ch-vs big' }, avatar(p.from.private ? null : p.from.avatar ?? 0, p.from.tier ?? 0, 64, p.from.frame ?? 0, p.from.figure),
      h('span', { class: 'rk-ch-x' }, rt('rk.chVs')), h('span', { class: 'rk-ch-q', 'aria-hidden': 'true' }, '?')),
    h('h2', {}, rt('rk.chInvite', { name: who })),
    h('p', { class: 'muted' }, p.expired ? rt('rk.chExpired') : p.taken && !p.joined ? rt('rk.chTaken') : rt('rk.chInviteSub')),
    p.joined || p.mine ? h('button', { class: 'primary brand-btn', onclick: open }, rt('rk.open'))
      : p.taken || p.expired ? h('a', { class: 'chip', href: '#/ranks' }, rt('rk.open'))
        : account() ? h('button', { class: 'primary brand-btn', onclick: go }, rt('rk.chAccept'))
          : h('button', { class: 'primary brand-btn', onclick: () => { try { sessionStorage.setItem(PENDING_CH, code); } catch { /* ignore */ } openAccount(); } }, rt('rk.chSignIn')));
  return () => {};
}

/** #/ranks, #/rb/{code} (a board invite) and #/rc/{code} (a friend challenge). */
export const ranksRoute = (root: HTMLElement, view: string, code?: string) =>
  view === 'rb' ? showBoardInvite(root, code!) : view === 'rc' ? showChallengeInvite(root, code!)
    : view === 'rf' ? import('./friends').then((m) => m.showFriendInvite(root, code!))
    : view === 'bp' ? import('./pact').then((m) => m.showPactInvite(root, code!)) : showRanks(root);
