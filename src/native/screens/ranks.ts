// Ranks built by the phone (docs/native.md): League (the hero with the podium and its characters, the zones, every
// player), Friends (challenges to answer, races and team quests, chests, a friend to challenge) and Global (this week /
// all time by measure, your place). From the Ranks answers kept on the phone first, then the server's; a tap on a player
// opens their native profile; challenges, chests and moments call the same functions as the web page.
import { t as tc } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { colN, row, safe, txt, type N } from '../nativeUi';
import { avK, ptsK, vsPill } from './rivalParts';
import '../../ui/ranks.css';
import { nativeSheet } from '../kit';
import { cssBox, cssText, tok } from '../tokens';
import { avImg, meCard, topBar, PartTaps, keepTaps, Taps, alpha, card, chip, drawn, iconArt, imageArt, iconBtn, img, look, mix, surface, svgArt, tx, type Built, type Look, lightStarK, SEP } from './base';
import {
  LEAGUE, LEAGUE_GOAL, METRICS, POINTS, claimLeagueGoal, leagueGoalId, leagueTarget, createChallenge, boardGoal, boardRanks, createBoard, joinBoard, leaveBoard, myBoards, rankHall, setBoardGoal, cancelChallenge, answerChallenge, claimChallenge, myChallenges, myFriends, newestNews, rankGlobal, rankLeague, rankMoments,
  peekKept, rankStatus, refreshCached, scheduleLeagueNote, takeRankMoments, weekEnds, tierOf, type Challenge, type League, type Metric, type Row, type Status,
} from '../../together/ranks';
import { account, onAccount } from '../../cloud/auth';
import { unreadCount } from '../../data/notifs';
import { addDays, badgeClaimed, pageSeconds } from '../../data/journey';
import { boostAt, nextBoost } from '../../data/prayerClock';
import { rankWeek } from '../../data/rankDay';
import { levelOf, levelLabel } from '../../data/xp';
import { rt, type RankKey } from '../../i18n/ranks';
import { ft } from '../../i18n/friends';
import { nwt } from '../../i18n/news';
import { locale, timeLeft } from '../../i18n';
import { haptic, toast } from '../../ui/dom';
import { myFigureCode } from '../../ui/actor';
import { emptyNote } from './emptyNote';

type View = 'league' | 'friends' | 'global';
const TIER = ['#ffc8693a', '#ff4f55c9', '#ff12a594', '#ffc0507a', '#ffe9a514'];
const MEDAL = ['#ffd9a520', '#ff9aa6b2', '#ffc0763a'];
const STEP: [string, string, number][] = [['#ffffe08a', '#ffe0a526', 92], ['#ffeef2f7', '#ffa9b6c6', 68], ['#fff3c39a', '#ffc07a45', 52]];
const VIOLET = '#ff6c5ce7';
// `.rk-hero::before`: white wedges of 6° every 18°.
const RAYS = Array.from({ length: 20 }, (_, i) => { const a = (i * 18 - 90) * Math.PI / 180, b = a + 6 * Math.PI / 180;
  return `M300 300L${(300 + 460 * Math.cos(a)).toFixed(1)} ${(300 + 460 * Math.sin(a)).toFixed(1)}L${(300 + 460 * Math.cos(b)).toFixed(1)} ${(300 + 460 * Math.sin(b)).toFixed(1)}Z`; }).join('');
const darker = (c: string, k = 0.72) => `#ff${[3, 5, 7].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')}`;
const num = (n: number) => n.toLocaleString();
/** A score as 950, 8.4k, 12k, 1.2M (Marwan 2026-12-05: "instead of thousand put k and instead of million put M"). */
const short = (n: number) => {
  const a = Math.abs(n);
  const f = (v: number, u: string) => `${(v >= 100 ? Math.round(v) : Math.round(v * 10) / 10).toLocaleString()}${u}`;
  return a < 1000 ? n.toLocaleString() : a < 1e6 ? f(n / 1e3, 'k') : f(n / 1e6, 'M');
};
const tierName = (n: number) => rt(`rk.tier.${tierOf(n)}` as RankKey);

/** Pictures the app draws once per key: avatars, flags, the league's emblem, the XP mark. */
const flagK = (code: string) => imageArt(`flags/${code.toLowerCase()}.svg`, 16, 12);
const emK = (tier: number) => import('../../ui/rankMoment').then((m) => drawn(`rk:em:${tier}`, () => m.tierEmblem(tier) as unknown as HTMLElement, 72, 72));

/** Boost hours (2026-12-22): "2× XP · Fajr · 38 min" while one is on, else when the next starts (none on a day that
 *  already counts double: they do not stack). */
export function boostPill(onHero: boolean, now = Date.now()): N | null {
  const b = boostAt(now);
  const prayer = (k: 'fajr' | 'maghrib') => tc(k === 'fajr' ? 'pr.fajr' : 'pr.maghrib');
  if (b) {
    const left = timeLeft(Math.max(60_000, b.end - now)).replace(/ /g, '\u00a0');
    return row({ jc: 'c', k: 'boost' }, row({ fit: true, p: [3, 10, 3, 10], r: 99, g: { a: 90, s: [[0, '#ffffd36b'], [1, '#ffffb347']] } },
      tx(tc('boost.on', { prayer: prayer(b.kind), left }), 12, '#ff2b1a00', { wt: 900 })));
  }
  const nb = nextBoost(now);
  if (!nb || nb.start - now > 20 * 3600_000) return null;
  const at = new Intl.DateTimeFormat(locale(), { hour: 'numeric', minute: '2-digit' }).format(nb.start);
  return row({ jc: 'c', k: 'boost' }, row({ fit: true, p: [3, 10, 3, 10], r: 99, bg: onHero ? '#33000000' : '#14000000' },
    tx(tc('boost.next', { prayer: prayer(nb.kind), time: at }), 12, onHero ? '#e6ffffff' : '#ff6b6478', { wt: 800 })));
}

export function mount(root: HTMLElement): () => void {
  let view: View = (() => { try { const v = sessionStorage.getItem('rankView'); return v === 'friends' || v === 'global' ? v : 'league'; } catch { return 'league'; } })();
  let status: Status | null = null, league: League | null = null, global: Row[] | null = null, chs: Challenge[] | null = null;
  let friends: Awaited<ReturnType<typeof myFriends>> | null = null;
  let allTime = false, metric: Metric = 'all';
  let sub: 'list' | 'hall' | 'boards' = 'list', joinCode = '';
  let hallD: import('../../together/ranks').Hall | null = null, boards: import('../../together/ranks').Board[] | null = null;
  let openB: import('../../together/ranks').Board | null = null, bRows: Row[] | null = null, bGoal: { goal: number | null; pages: number } | null = null;
  let cl: typeof import('../../ui/challenges') | null = null;
  let clt: typeof import('../../i18n/challenges').clt | null = null;

  const bodies = new Map<View, { deps: unknown[]; n: N; t: Taps; dark: boolean }>();
  let bodyGen = 0, duelV = 0;
  const clearBodies = () => bodies.clear();
  for (const e of ['theme-changed', 'my-look', 'journey-changed']) addEventListener(e, clearBodies);
  const openPlayer = (r: Row) => { if (r.pid && !r.blocked) void import('../../ui/friends').then((m) => m.openProfile(r, () => void load(true))); };

  const build = async (tp: Taps, L: Look): Promise<Built> => {
    const [bellK, newsK, xK, infoK] = await Promise.all([iconArt('bell', 26, L.text), iconArt('news', 26, L.text), ptsK(),
      svgArt('info', '<circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 10.5v6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="7.3" r="1.5" fill="currentColor"/>', 26, 26, L.muted)]);
    let newsDot = false;
    try { newsDot = newestNews() > Number(localStorage.getItem('newsSeen') ?? 0); } catch { /* ignore */ }
    const tabs = (['league', 'friends', 'global'] as const).map((v) => {
      const on = v === view;
      return colN({ fit: true, p: [6, 12, 6, 12], al: 'c', jc: 'c', r: 99, tap: tp.on(() => { if (v === view) return; haptic(); view = v; try { sessionStorage.setItem('rankView', v); } catch { /* ignore */ } scr.paint(); void load(false); }),
        ...(on ? { bg: L.line } : {}) },
      tx(v === 'league' ? rt('rk.tLeague') : v === 'friends' ? ft('fr.tab') : rt('rk.tGlobal'), tok('fs-s', 'n') || 15, on ? L.text : L.muted, { wt: 400 }));
    });
    // The page's `.topbar` (title, the ⓘ as `.rk-info-btn`, News, the bell) and, signed in, the tabs under it.
    const ib = cssBox('button.rk-info-btn'), it = cssText('button.rk-info-btn');
    // Ring and tint mixed here: ranks.css says them with color-mix(), which WebView 109 (QA's API 33) drops (no ring there).
    const info = colN({ ...ib, bd: [2, mix(VIOLET, L.line, 0.55)], bg: mix(VIOLET, L.card, 0.1), w: 32, h: 32, r: 16, al: 'c', jc: 'c', tap: tp.on(openHow), label: rt('rk.info') }, tx('i', it.z ?? 15, it.c ?? VIOLET, { wt: 900 }));
    const top = colN({ bg: L.bg },
      await (await import('./mainTop')).mainTopBar(tp, L),
      account() ? colN({ p: [4, 16, 8, 16] }, row({ gap: 4, al: 'c' }, ...tabs, colN({ grow: 1 }), info)) : null);
    const pad = (kids: (N | null)[]) => colN({ gap: 8, p: [12, 16, 120, 16] }, ...kids);
    if (!account()) {
      // What you would be joining (as the page, F19): an example league with your own character at #3, two rows fading out.
      const { sampleRows } = await import('../../ui/ranks');
      const sr = sampleRows();
      const bb = cssBox('primary brand-btn');
      return { top, body: pad([meCard(L, { k: 'out', al: 'c', gap: 10 },
        await podiumN(tp, sr.slice(0, 3), xK, true),
        colN({ gap: 6, self: 's' }, ...await Promise.all(sr.slice(3).map(async (r, i) => ({ ...await rowN(tp, L, r, i + 3, xK, '', false, false, true), tap: undefined, bg: L.card, bd: [1, L.line] as [number, string] })))),
        tx(rt('rk.outTitle'), cssText('h2').z ?? 22, L.text, { wt: 900, ta: 'c' }),
        tx(rt('rk.outLine'), 15, L.muted, { wt: 500, ta: 'c' }),
        colN({ ...bb, p: [12, 18, 12, 18], r: bb.r ?? 14, fit: true, al: 'c', tap: tp.on(() => void import('../../ui/account').then((m) => m.openAccount())), label: rt('rk.signIn') },
          tx(rt('rk.signIn'), 16, '#ffffffff', { wt: 900 })),
        chip(L, rt('rk.info'), tp.on(openHow)))]) };
    }
    const sk = (n: number) => Array.from({ length: n }, (_, i) => row({ k: `sk${i}`, h: 58, r: 16, bg: alpha(L.text, L.dark ? 0.06 : 0.04) }));
    // `rk.offline` + Reload, as the page, when nothing could be fetched and nothing was kept.
    const offNote = offline && !loading ? await emptyNote(tp, L, { k: 'rk-off', line: rt('rk.offline'), icon: 'trophy', act: { label: tc('common.reload'), tap: tp.on(() => void load(true)) } }) : null;
    const off = (n: number) => !offline || loading || !offNote ? sk(n) : [offNote];
    // Each tab's body is kept with its taps while its data is the same object (Marwan 2026-12-07: tabs must switch at
    // once): a switch back to a tab already shown puts its kept body in place.
    const kept = async (v: View, deps: unknown[], make: (t: Taps) => Promise<N>): Promise<N> => {
      const k = bodies.get(v);
      if (k && k.dark === L.dark && k.deps.length === deps.length && k.deps.every((d, i) => d === deps[i])) { keepTaps(tp, k.t); return k.n; }
      const t = new PartTaps(`${v}${++bodyGen}:`), n = await make(t);
      bodies.set(v, { deps, n, t, dark: L.dark });
      keepTaps(tp, t);
      return n;
    };
    if (view === 'league') return { top, body: await kept('league', [status, league, offline, loading, duelV], async (t) => ({ ...pad(status && league ? await leagueKids(t, L, status, league, xK) : off(7)), id: 'gdRanks' })) };
    if (view === 'friends') return { top, body: await kept('friends', [chs, clt, friends, offline, loading], async (t) => pad(chs && clt ? await friendsKids(t, L) : off(4))) };
    const fresh0 = sub === 'list' && !openB && !global;
    return { top, body: pad(fresh0 && offline && !loading ? off(8) : await globalKids(tp, L, xK)),
      ...(sub === 'boards' && !openB && boards ? { fields: [{ id: 'f:code', c: L.text, hc: L.muted, z: 16, hint: rt('rk.codePh') }] } : {}) };
  };

  /** The top three on gold, silver and bronze steps, each standing as their character (or avatar). */
  async function podiumN(tp: Taps, pod: Row[], xK: string, sample = false, inHero = false): Promise<N> {
    const L = look();
    const frame: Partial<N> = inHero ? { al: 'e', gap: 6, self: 's' } : { al: 'e', gap: 6, p: [18, 10, 0, 10], r: 24, clip: true, edge: [5, '#ff0c0b24'], minH: 270, self: 's',
      g: { a: 180, s: [[0, '#ff131233'], [0.5, '#ff1c1946'], [1, '#ff3b2f7a']] } };
    return row(frame, ...await Promise.all(([[pod[1], 2], [pod[0], 1], [pod[2], 3]] as [Row, number][]).map(async ([r, place]) => {
      const code = r.private || r.blocked ? null : r.figure ?? null;
      // As `.rk-pod-who` (118 px, #1 136) with its figure 84 % / 94 % wide (≤ 104 / 116); in the hero 108 / 124 wide ≤ 88 / 100,
      // larger since the Ranks selling design: the podium is where a whole outfit is seen.
      const hh = inHero ? (place === 1 ? 124 : 108) : place === 1 ? 136 : 118, w = inHero ? (place === 1 ? 100 : 88) : place === 1 ? 116 : 100, s = inHero ? (place === 1 ? 52 : 44) : place === 1 ? 64 : 54;
      const who: N = code ? tp.actor(`pod${place}`, code, w, hh, { self: 'c' })
        : colN({ h: hh, al: 'c', jc: 'e', self: 'c' }, avImg(await avK(r, s, false), s, { anim: 'bob' }));
      const [c1, c2, hgt] = STEP[place - 1];
      return colN({ grow: place === 1 ? 1.15 : 1, al: 'x', gap: 4, self: 'e', tap: sample ? undefined : tp.on(() => openPlayer(r)), label: r.name ?? rt('rk.private') },
        who,
        r.me && sample ? row({ self: 'c', fit: true, p: [1, 6, 1, 6], r: 99, bg: L.accent }, tx(rt('rk.you'), tok('fs-2xs', 'n') || 11, '#ffffffff', { wt: 800 }))
          // a long name wraps under itself, never cut with dots (Marwan's rule; QA 7 Dec "Khadija Bint K…")
          : tx(r.blocked ? rt('rk.blocked') : r.name ?? rt('rk.private'), inHero ? 12 : 13, '#ffffffff', { wt: 800, ln: 2, lh: inHero ? 14 : 16, ta: 'c' }),
        colN({ h: inHero ? [56, 46, 42][place - 1] : hgt, al: 'c', p: [inHero ? 4 : 8, 0, 0, 0], r: inHero ? [10, 10, 0, 0] : [14, 14, 0, 0], g: { a: 180, s: [[0, c1], [1, c2]] }, bd: r.me ? [3, '#ffffffff'] : undefined },
          tx(String(place), inHero ? 20 : 30, '#ff2a1c00', { wt: 900 }),
          row({ gap: 3, fit: true }, img(xK, inHero ? 12 : 14), tx(short(r.score), inHero ? 11 : 12, '#cc2a1c00', { wt: 800 }))));
    })));
  }

  /** `.rk-strip`: this week's quest with its bar, the rival line, the week's two prizes; a tap opens the week. */
  async function stripN(tp: Taps, L: Look, st: Status): Promise<N> {
    const q = st.quest, done = !!q.complete || q.done >= q.target, f = Math.min(q.done, q.target) / q.target;
    const { avatar } = await import('../../ui/rankAvatars');
    const { weekPrize } = await import('../../data/shop');
    const prize = async (id: string | null | undefined) => !id ? null : img(await drawn(`rk:wp:${id}:${st.tier}:${st.avatar}:${st.figure ?? ''}`, () => (id.startsWith('av:')
      ? avatar(Number(id.slice(3)), st.tier, 30) : avatar(st.private ? 0 : st.avatar, st.tier, 30, Number(id.slice(3)), st.figure)) as unknown as HTMLElement, 30, 30), 30, 30);
    const rv = st.rival;
    const rivalLine = rv ? row({ gap: 6, al: 'c' }, avImg(await avK(rv, 20, false), 20),
      tx(rv.gap > 0 ? rt('rk.rivalShort', { name: rv.name ?? rt('rk.private'), n: num(rv.gap), pages: Math.max(1, Math.ceil((rv.gap + 1) / POINTS.page)) })
        : rt('rk.rivalTie', { name: rv.name ?? rt('rk.private') }), 13, L.muted, { wt: 500, grow: 1 })) : null;
    const [p1, p2] = await Promise.all([prize(weekPrize(st.weekStart, 1)), prize(weekPrize(st.weekStart, 2))]);
    const qLine = done ? `✓ ${rt('rk.questTitle')}` : rt(`rk.q.${q.kind}` as RankKey, { n: q.target });
    return row({ k: 'strip', gap: 10, al: 'c', p: [8, 12, 8, 12], r: tok('r-m', 'n') || 14, bg: L.card, bd: [1, L.line], tap: tp.on(() => openWeekN(st, qLine, f, done, rivalLine, p1, p2)), label: rt('rk.thisWeek') },
      colN({ grow: 1, gap: 5 }, tx(qLine, 13, L.text, { wt: 500, ln: 2 }),
        row({ h: 8, r: 4, bg: L.dark ? '#26ffffff' : '#14000000', clip: true, al: 's' }, f > 0 ? colN({ h: 8, r: 4, bg: done ? '#ff1f9d55' : L.accent, pw: f }) : null),
        rivalLine),
      row({ gap: 2, fit: true }, p1, p2), tx('›', 18, L.muted, { wt: 700 }));
  }
  function openWeekN(st: Status, qLine: string, f: number, done: boolean, rivalLine: N | null, p1: N | null, p2: N | null) {
    haptic(6);
    void import('../kit').then(({ nativeSheet }) => nativeSheet((tp, L, close) => colN({ gap: 14 },
      row({ gap: 8, al: 'c' }, tx(rt('rk.thisWeek'), 20, L.text, { wt: 900, grow: 1 }),
        row({ w: 36, h: 36, r: 18, jc: 'c', al: 'c', tap: tp.on(close), label: tc('common.close') }, tx('✕', 16, L.muted, { wt: 900 }))),
      rivalLine ? card(L, { k: 'rv' }, rivalLine) : null,
      card(L, { k: 'q', gap: 8 }, tx(qLine, 15, L.text, { wt: 800 }),
        row({ h: 8, r: 4, bg: alpha(L.text, 0.08), clip: true, al: 's' }, f > 0 ? colN({ h: 8, r: 4, bg: done ? '#ff1f9d55' : L.accent, pw: f }) : null),
        tx(`${num(Math.min(st.quest.done, st.quest.target))} / ${num(st.quest.target)}`, 13, L.muted, { wt: 700 })),
      card(L, { k: 'p', gap: 8 }, tx(rt('rk.weekPrizes'), 15, L.text, { wt: 800 }), tx(rt('rk.weekPrizesSub'), 13, L.muted, { wt: 500 }), row({ gap: 10 }, p1, p2)))));
  }

  /** `.du-badge` (challenges.ts `duelBadge`): the swords and "Weekly rival", or the rival's disc and "VS name · me–them". */
  async function duelBadgeN(tp: Taps): Promise<N | null> {
    const [{ myDuel }, { clt: c }] = await Promise.all([import('../../together/ranks'), import('../../i18n/challenges')]);
    // What the phone kept, at once; the server's answer repaints behind (this used to hold the league up to 1.5 s).
    const kept = peekKept<Awaited<ReturnType<typeof myDuel>>>('duel');
    const st = kept ?? null;
    if (!duelAsked) { duelAsked = true; void myDuel().then((v) => { if (JSON.stringify(v) !== JSON.stringify(kept)) { duelV++; scr.paint(); } }).catch(() => {}); }
    const d = st?.duel;
    const ready = !!st?.last;
    if (!d) {
      const box = { fit: true, gap: 6, al: 'c' as const, p: [3, 12, 3, 3] as [number, number, number, number], r: 99, bg: '#47000000',
        ...(ready ? { bd: [2, '#ffffd36b'] as [number, string] } : {}) };
      const sw = await iconArt('swords', 22, '#ffffffff');
      return row(box, colN({ w: 26, h: 26, al: 'c', jc: 'c' }, img(sw, 22)), tx(st ? c('du.finding') : c('du.offTitle'), 13, '#ffffffff', { wt: 800, ln: 2 }));
    }
    // Both sides (Marwan 2026-12-07): your disc, "You" and your score, VS, then your rival's.
    const pill = await vsPill(status, st, c('tq.you', { n: '' }).trim(), c('du.vs'));
    return pill && ready ? { ...pill, bd: [2, '#ffffd36b'] } : pill;
  }

  /** The five leagues in the order of the journey (Ranks selling design): those passed small with a tick, this one large,
   *  those ahead in grey, so the way up is always in sight. */
  async function ladderN(tier: number): Promise<N> {
    const { tierEmblem } = await import('../../ui/rankMoment');
    const t0 = Math.max(0, Math.min(4, tier));
    const em = (t: number, s: number, grey: boolean) => drawn(`rk:em:${t}:${s}:${grey ? 'g' : ''}`, () => {
      const e = document.createElement('span');
      e.style.cssText = `display:block;width:${s}px;height:${s}px;${grey ? 'filter:grayscale(1) brightness(.75);opacity:.6;' : ''}`;
      const svg = tierEmblem(t) as unknown as SVGElement;
      svg.setAttribute('width', String(s)); svg.setAttribute('height', String(s));
      e.append(svg);
      return e;
    }, s, s);
    const ks = await Promise.all([0, 1, 2, 3, 4].map((t) => em(t, t === t0 ? 60 : 32, t > t0)));
    return row({ k: 'ladder', gap: 10, al: 'e', jc: 'c', p: [2, 0, 2, 0] }, ...ks.map((k, t) => colN({ k: `l${t}`, w: t === t0 ? 60 : 32, h: t === t0 ? 60 : 32, label: tierName(t) },
      img(k, t === t0 ? 60 : 32, t === t0 ? 60 : 32),
      t < t0 ? colN({ abs: [null, -4, -3, null], w: 16, h: 16, r: 8, bg: '#ff1f9d55', bd: [2, '#ffffffff'], al: 'c', jc: 'c' }, tx('✓', 9, '#ffffffff', { wt: 900, ln: 1 })) : null)));
  }

  async function leagueKids(tp: Taps, L: Look, st: Status, lg: League, xK: string): Promise<N[]> {
    const tc = TIER[Math.max(0, Math.min(4, st.tier))];
    const rows = lg.players;
    const pod = rows.slice(0, 3);
    const podium = pod.length === 3 && pod[0].score > 0 ? await podiumN(tp, pod, xK, false, true) : null;
    // "4 d 4 h" kept on one line (no lone "h" wrapping under it)
    const ends = rt('rk.ends', { left: timeLeft(weekEnds().getTime() - Date.now()).replace(/ /g, '\u00a0') });
    // `.rk-hero.compact` (F33): emblem, league and XP in one row, the podium standing in the hero; then `.rk-strip`.
    const [ladder, ptsW] = await Promise.all([ladderN(st.tier), ptsK()]);
    const fri = new Date().getDay() === 5 || (new Date().getDay() === 4 && new Date().getHours() >= 18);
    const raysK = await svgArt('rk:rays', `<path d="${RAYS}" fill="currentColor"/>`, 600, 600, '#38ffffff', '0 0 600 600');
    const badge = await duelBadgeN(tp);
    const out: N[] = [colN({ k: 'hero', gap: 6, p: [10, 12, 0, 12], r: 22, clip: true, sh: [6, 16, `#59${tc.slice(3)}`],
      g: { a: 180, s: [[0, mix('#ffffffff', tc, 0.15)], [0.55, mix(tc, '#ff10241d', 0.7)], [1, mix(tc, '#ff07130f', 0.35)]] },
      tap: tp.on(() => void import('../../ui/challenges').then((m) => m.openDuel(() => void load(true)))) },
    row({ abs: [-230, 0, null, 0], jc: 'c' }, img(raysK, 600, 600)),
    ladder,
    row({ gap: 10, al: 'c' },
      colN({ grow: 1, gap: 1 }, tx(rt('rk.leagueTitle', { tier: tierName(st.tier) }), 18, '#ffffffff', { wt: 800, ln: 2 }),
        tx(lg.waiting ? rt('rk.zoneUp') : `${rt('rk.zoneUp')}${SEP()}${ends}`, tok('fs-2xs', 'n') || 12, '#ebffffff', { wt: 600, ln: 2 })),
      row({ gap: 6, al: 'c', fit: true, p: [5, 6, 5, 10], r: 99, bg: '#f0ffffff', edge: [3, '#2e000000'], tap: tp.on(openHow), label: `${num(st.week)} ${rt('rk.ptsWeek')}` },
        img(ptsW, 16), tx(num(st.week), 15, '#ff2b2160', { wt: 900 }),
        colN({ w: 20, h: 20, r: 10, al: 'c', jc: 'c', bg: VIOLET }, tx('i', 12, '#ffffffff', { wt: 900 })))),
    fri ? row({ jc: 'c' }, row({ fit: true, p: [3, 10, 3, 10], r: 99, g: { a: 90, s: [[0, '#ffffd36b'], [1, '#ffffb347']] } }, tx(rt('rk.fridayX2'), 12, '#ff2b1a00', { wt: 900 }))) : boostPill(true),
    podium ? colN({ p: [4, 2, 0, 2] }, podium) : colN({ h: 12 }),
    badge ? colN({ p: [0, 0, 10, 0] }, badge) : null)];
    out.push(await stripN(tp, L, st));
    const goal = await leagueGoalN(tp, L, st, lg);
    if (goal) out.push(goal);
    const meNote = !lg.waiting && st.rival && st.rival.gap > 0
      ? rt('rk.rivalShort', { name: st.rival.name ?? rt('rk.private'), n: num(st.rival.gap), pages: Math.max(1, Math.ceil((st.rival.gap + 1) / POINTS.page)) }) : '';
    const n = rows.length, z = LEAGUE;
    // The board (Ranks selling design, Marwan 24 Dec "Okay"): flat rows in one card, hairlines between them, the zones as
    // caps labels inside it; each row shows the look its player wears (richRowN).
    const board: N[] = [];
    const zone = (k: string, s: string, c: string) => row({ k, p: [12, 16, 4, 16] }, tx(s.toLocaleUpperCase(locale()), 12, c, { wt: 900, ls: 0.5, grow: 1 }));
    const hair = (k: string) => row({ k, p: [0, 14, 0, 14] }, colN({ h: 1, grow: 1, bg: L.line }));
    const art = await rowArt(L);
    const built = await Promise.all(rows.map((r, i) => richRowN(tp, L, r, i, xK, art, r.me ? meNote : '', !lg.waiting && i < z.up && r.score > 0)));
    for (let i = 0; i < n; i++) {
      if (i === 0 && n > z.up) board.push(zone('zu', `▲ ${rt('rk.zoneUp')}`, L.accent));
      else if (i === z.up && n > z.up) board.push(zone('zs', rt('rk.zoneSafe'), L.muted));
      else if (n >= z.downFrom && i === n - z.down) board.push(zone('zd', `▼ ${rt('rk.zoneDown')}`, '#ffc0563a'));
      else if (i > 0 && !rows[i].me && !rows[i - 1].me) board.push(hair(`h${i}`));
      board.push(built[i]);
    }
    out.push(colN({ k: 'board', r: 20, bg: L.card, bd: [1.5, L.line], clip: true, p: [0, 0, 6, 0] }, ...board));
    out.push(tx(rt('rk.leagueNote', { up: z.up, down: z.down }), 13, L.muted, { wt: 600, k: 'note' }));
    return out;
  }

  /** The league group goal: the league's XP together against its target, and everyone who earned XP opens 50 Light. */
  let goalBusy = false;
  async function leagueGoalN(tp: Taps, L: Look, st: Status, lg: League): Promise<N | null> {
    const rows = lg.players;
    if (rows.length < 2) return null;
    const week = lg.waiting ? rankWeek(addDays(st.weekStart, -1)) : st.weekStart;
    const target = leagueTarget(rows.length), sum = rows.reduce((a, r) => a + Math.max(0, r.score), 0);
    const f = Math.min(1, sum / target), reached = sum >= target, opened = badgeClaimed(leagueGoalId(week));
    const mine = rows.find((r) => r.me)?.score ?? 0;
    const can = reached && !opened && mine > 0;
    const { chestArt, chestTier } = await import('../../ui/chest');
    const chK = await drawn(`rk:lg-chest:${opened ? 'o' : 'c'}`, () => chestArt(chestTier(LEAGUE_GOAL.light)), 44, 44);
    const GOLD = '#ffe9a514', GREEN = '#ff1f9d55';
    const open = tp.on(async () => {
      if (!can || goalBusy) return;
      goalBusy = true; haptic(10);
      try {
        const n = await claimLeagueGoal(week);
        if (n > 0) await import('../../ui/celebrate').then((m) => m.celebrate({ kind: 'chest', kicker: rt('rk.lg.title'), title: rt('rk.lg.reached'), sub: '' }, undefined, n));
        else if (n < 0) toast(rt('rk.lg.notYet'));
      } catch (e) { toast((e as Error).message); } finally { goalBusy = false; scr.paint(); }
    });
    const line = opened ? `✓ ${rt('rk.lg.opened', { n: LEAGUE_GOAL.light })}` : reached ? (mine > 0 ? rt('rk.lg.reached') : rt('rk.lg.earn'))
      : rt('rk.lg.sub', { n: LEAGUE_GOAL.light });
    return row({ k: 'lgoal', gap: 12, al: 'c', p: [10, 12, 10, 12], r: tok('r-m', 'n') || 14, bg: can ? mix(GOLD, L.card, 0.12) : L.card, bd: [can ? 2 : 1, can ? GOLD : L.line],
      ...(can ? { tap: open, label: rt('rk.lg.open', { n: LEAGUE_GOAL.light }) } : {}) },
      colN({ w: 44, h: 44, al: 'c', jc: 'c', op: opened ? 0.55 : 1 }, img(chK, 44, 44)),
      // the title has its own line and the button sits under the text, so "League goal" never breaks mid-word (QA run 359)
      colN({ grow: 1, gap: 5 },
        tx(rt('rk.lg.title'), 14, L.text, { wt: 900 }),
        row({ gap: 8, al: 'c' },
          row({ grow: 1, h: 8, r: 4, bg: L.dark ? '#26ffffff' : '#14000000', clip: true, al: 's' }, f > 0 ? colN({ h: 8, r: 4, bg: reached ? GREEN : GOLD, pw: Math.max(0.04, f) }) : null),
          tx(rt('rk.lg.of', { a: short(sum), b: short(target) }), 12, L.muted, { wt: 800 })),
        tx(line, 12, opened || reached ? (L.dark ? '#ff7ee2a8' : '#ff17834a') : L.muted, { wt: 600, ln: 2 }),
        can ? row({ p: [4, 0, 0, 0] }, chip(L, rt('rk.lg.open', { n: LEAGUE_GOAL.light }), open, true)) : null));
  }

  /** The board's small pictures, drawn once: the flame, the stickers (the frame of a week or month as a moon, a look new
   *  this week as a spark) and the piece drawer for companions. */
  async function rowArt(L: Look) {
    const [{ flame }, { pieceArts }, { parse, DEFAULT }] = await Promise.all([import('../../ui/flame'), import('./pieceArt'), import('../../ui/figure')]);
    const [flameK, moonK, sparkK, draw] = await Promise.all([
      drawn('fflame:1:14', () => flame(1, 14, true), 14, 14),
      svgArt('rk:st-moon', '<path fill="#fff4c8" d="M15.5 3a9 9 0 1 0 5.5 14.2A7.5 7.5 0 0 1 15.5 3z"/><path fill="#ffd36b" d="m18 6 .6 1.4 1.4.6-1.4.6L18 10l-.6-1.4L16 8l1.4-.6z"/>', 15, 15, '#ffffffff'),
      svgArt('rk:st-spark', '<path fill="#ffffff" d="M12 2l2.2 6.6L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.4z"/>', 13, 13, '#ffffffff'),
      pieceArts()]);
    const pet = (n: number) => drawn(`rk:pet:${n}:34`, () => draw(DEFAULT, `pet:${n}`, 34), 34, 34);
    return { flameK, moonK, sparkK, pet, parse, dark: L.dark };
  }

  /** A league row as a shop window (Ranks selling design, Marwan 24 Dec "Okay"): the avatar at 62 with the frame and the
   *  character they wear, their companion peeking beside it, one sticker (a week's or month's frame as a moon; else a look
   *  new this week), the supporter badge beside the name, the flame streak under the name when they show it, the level under the XP.
   *  No reading-now dot: worship stays private (coordinator, Marwan's "Okay"). */
  async function richRowN(tp: Taps, L: Look, r: Row, i: number, xK: string, a: Awaited<ReturnType<typeof rowArt>>, note: string, up: boolean): Promise<N> {
    const hide = !!(r.private || r.blocked);
    const name = r.blocked ? rt('rk.blocked') : r.name ?? rt('rk.private');
    const lv = r.xp != null ? levelOf(r.xp) : 0;
    const AV = 62, fr = r.frame ?? 0;
    const [av, fl, lamp] = await Promise.all([avK(r, AV), !hide && r.flag ? flagK(r.flag) : Promise.resolve(''),
      r.lamp && !hide ? import('../../ui/lampPill').then((m) => drawn(`rk:lamp${r.lamp}`, () => m.lampPill(r.lamp) as unknown as HTMLElement, 16, 16)) : Promise.resolve('')]);
    const f = !hide && r.figure ? a.parse(r.figure) : null;
    const petK = f?.pet ? await a.pet(f.pet) : '';
    // A supporter's badge (Monaya's marker with a heart, Devoted thread's supportBadge.ts) sits beside the name, apart from
    // the earned badges and the corner sticker; every amount gets the same one.
    const spK = r.sp && !hide ? await import('./supportBadge').then((m) => m.supportBadgeArt(16)) : '';
    const st = hide ? null : fr >= 14 && fr <= 25 ? { bg: '#ff1d2a5a', k: a.moonK, s: 15, label: '', tap: undefined }
        : r.fresh ? { bg: '#ff58cc02', k: a.sparkK, s: 13, label: ft('fr.newLook'), tap: undefined } : null;
    const medal = i < 3 ? MEDAL[i] : '';
    const me = r.me;
    const ring = me ? mix(L.accent, L.card, 0.12) : L.card;
    const line = row({ gap: 12, al: 'c', p: [10, 14, 10, 14], minH: 84, tap: tp.on(() => openPlayer(r)), label: name,
      ...(me ? { bg: ring, bd: [2, L.accent] as [number, string], r: 16 } : {}) },
      tx(String(i + 1), 18, medal ? mix(medal, L.dark ? '#ffffffff' : '#ff000000', L.dark ? 0.85 : 0.8) : L.muted, { wt: 900, w: 24, ta: 'c' }),
      colN({ w: AV, h: AV },
        r.dv && !hide ? colN({ abs: [-3, null, null, -3], w: AV + 6, h: AV + 6, r: (AV + 6) / 2, bd: [2.5, '#ffffc83d'] }) : null,
        avImg(av, AV),
        // the companion peeks out beside its owner, at the avatar's lower corner
        petK ? img(petK, 34, 34, { abs: [null, null, -6, -16] }) : null,
        st ? colN({ abs: [-5, null, null, -7], w: 26, h: 26, r: 13, bg: st.bg, bd: [2.5, ring], al: 'c', jc: 'c', ...(st.tap ? { tap: st.tap } : {}), ...(st.label ? { label: st.label } : {}) }, img(st.k, st.s, st.s)) : null),
      colN({ grow: 1, gap: 3 },
        row({ gap: 6, al: 'c' },
          fl ? img(fl, 18, 13, { r: 2 }) : null,
          tx(name, 17, hide ? L.muted : L.text, { wt: 800, ln: 2, lh: 20, grow: 1 }),
          lamp ? img(lamp, 16, 16) : null,
          spK ? colN({ w: 22, h: 22, al: 'c', jc: 'c', tap: tp.on(() => toast(ft('fr.supports'))), label: ft('fr.supporter') }, img(spK, 16, 16)) : null,
          r.dv && !hide ? await import('./devotedTag').then((m) => m.memberBadge(L, true, r.dvm ?? 0)) : null),
        me || (r.flame && !hide) || r.move ? row({ gap: 6, al: 'c' },
          me ? colN({ p: [1, 8, 1, 8], r: 8, bg: L.accent, fit: true }, tx(rt('rk.you'), 11, '#ffffffff', { wt: 900 })) : null,
          r.flame && !hide ? row({ gap: 3, al: 'c', fit: true }, img(a.flameK, 14, 14), tx(num(r.flame), 13, L.text, { wt: 800, ln: 1 })) : null,
          r.move ? tx(`${r.move > 0 ? '▲' : '▼'}${Math.abs(r.move)}`, 12, r.move > 0 ? '#ff2f9e44' : '#ffe5484d', { wt: 900 }) : null) : null,
        note ? tx(note, tok('fs-2xs', 'n') || 12, L.accent, { wt: 600, ln: 2 }) : null),
      colN({ w: 66, al: 'e', gap: 2 },
        row({ gap: 3, fit: true, al: 'c' }, img(xK, 16), tx(short(r.score), 17, up ? L.accent : L.text, { wt: 900, ln: 1 })),
        lv ? tx(levelLabel(lv, true), 12, a.dark ? '#ffa99cff' : VIOLET, { wt: 800, ln: 1 }) : null));
    // yours sits inset, outlined in the accent
    return me ? colN({ k: `r${i}:${r.pid ?? i}`, p: [2, 6, 2, 6] }, line) : { ...line, k: `r${i}:${r.pid ?? i}` };
  }

  async function rowN(tp: Taps, L: Look, r: Row, i: number, xK: string, note = '', up = false, down = false, plain = false, o: { tier?: boolean; m?: Metric } = {}): Promise<N> {
    const medal = i < 3 && !plain ? MEDAL[i] : null;
    const top10 = i < 10 && !plain;
    const name = r.blocked ? rt('rk.blocked') : r.name ?? rt('rk.private');
    const lv = r.xp != null ? levelOf(r.xp) : 0;
    const fl = !r.private && !r.blocked && r.flag ? await flagK(r.flag) : '';
    // `.rk-row` + `.r1`–`.r3` (gradient in the medal's colour, its border, #1 taller with a glow) / `.r10` (accent tint) / `.me`.
    const mc = medal ?? '';
    const py = !medal ? 8 : i === 0 ? 12 : i === 1 ? 10 : 8;
    return row({ k: `r${i}:${r.pid ?? i}`, gap: 10, p: [py, 10, py, 10], r: tok('r-m', 'n') || 14, tap: tp.on(() => openPlayer(r)), label: name,
      ...(medal ? { g: { a: 100, s: [[0, mix(mc, L.card, 0.24)], [0.7, mix(mc, L.card, 0.06)], [1, mix(mc, L.card, 0.06)]] as [number, string][] } }
        : { bg: r.me ? mix(L.accent, L.card, 0.1) : top10 ? mix(L.accent, L.card, 0.06) : L.card }),
      ...(i === 0 && medal ? { sh: [4, 18, `#59${mc.slice(3)}`] as [number, number, string] } : {}),
      bd: [r.me ? 2 : i === 0 && medal ? 1.5 : 1, r.me ? L.accent : medal ? `#8c${mc.slice(3)}` : top10 ? mix(L.accent, L.line, 0.22) : L.line] },
    medal ? colN({ w: i === 0 ? 32 : 28, h: i === 0 ? 32 : 28, r: 16, al: 'c', jc: 'c', g: { a: 160, s: [[0, mix(mc, '#ffffffff', 0.55)], [0.6, mc], [1, mix(mc, '#ff000000', 0.7)]] } },
      tx(String(i + 1), i === 0 ? 16 : 15, '#ffffffff', { wt: 700 }))
      : tx(String(i + 1), 15, top10 ? L.accent : L.muted, { wt: 700, w: 26, ta: 'c' }),
    // A Devoted member's avatar sits in a gold ring on violet (owner 2026-12-14, member touches like Duolingo Super).
    r.dv && !r.private && !r.blocked ? colN({ w: 40, h: 40, r: 20, al: 'c', jc: 'c', bd: [2, '#ffffc83d'], bg: '#337c4dff' }, avImg(await avK(r, 34), 34)) : avImg(await avK(r, 34), 34),
    // The whole name on the first line (… only when it truly does not fit); "You", the move and the league under it; the
    // level and the lamp in a column of their own, so they line up row under row (Marwan 2026-12-07).
    colN({ grow: 1, gap: 2 },
      row({ gap: 5, al: 'c' }, fl ? img(fl, 16, 12) : null,
        tx(name, i === 0 && medal ? 17 : 16, r.private || r.blocked ? L.muted : L.text, { wt: 700, ln: 2, lh: 20, grow: 1 }),
        r.dv && !r.private && !r.blocked ? await import('./devotedTag').then((m) => m.memberBadge(L, true, r.dvm ?? 0)) : null),
      r.me || r.move || (o.tier && r.tier !== undefined) ? row({ gap: 6, al: 'c' },
        r.me ? colN({ p: [1, 7, 1, 7], r: 8, bg: L.accent, fit: true }, tx(rt('rk.you'), 11, '#ffffffff', { wt: 900 })) : null,
        r.move ? tx(`${r.move > 0 ? '▲' : '▼'}${Math.abs(r.move)}`, 12, r.move > 0 ? '#ff2f9e44' : '#ffe5484d', { wt: 900 }) : null,
        o.tier && r.tier !== undefined ? tx(tierName(r.tier), tok('fs-2xs', 'n') || 12, L.muted, { wt: 600, ln: 2, grow: 1 }) : null) : null,
      note ? tx(note, tok('fs-2xs', 'n') || 12, L.accent, { wt: 600, ln: 2 }) : null),
    colN({ w: 50, al: 'c', gap: 4 },
      lv ? colN({ p: [1, 6, 1, 6], r: 8, bg: VIOLET, fit: true }, tx(levelLabel(lv, true), 11, '#ffffffff', { wt: 900 })) : null,
      r.lamp ? img(await import('../../ui/lampPill').then((m) => drawn(`rk:lamp${r.lamp}`, () => m.lampPill(r.lamp) as unknown as HTMLElement, 16, 16)), 16, 16) : null),
    up || down ? tx(up ? '▲' : '▼', 13, up ? L.accent : '#ffc0563a', { wt: 900 }) : null,
    row({ gap: 3, fit: true, al: 'c' }, (o.m ?? 'all') === 'all' ? img(xK, 16) : null, tx(short(r.score), i === 0 && medal ? 18 : 16, medal ? mix(medal, L.dark ? '#ffffffff' : L.text, L.dark ? 0.75 : 0.7) : up ? L.accent : L.text, { wt: 700 }),
      o.m === 'listen' ? tx(` ${rt('rk.min')}`, tok('fs-2xs', 'n') || 12, L.muted, { wt: 400 }) : null));
  }

  const skel = (L: Look, n: number) => Array.from({ length: n }, (_, i) => row({ k: `sk${i}`, h: 58, r: 16, bg: alpha(L.text, L.dark ? 0.06 : 0.04) }));
  /** The web's `confirm()` as a kit sheet: the question, then Yes in red and Cancel. */
  const askYes = (q: string, yes: string) => new Promise<boolean>((done) => {
    let said = false;
    const sh = nativeSheet((tp, L, close) => colN({ gap: 14, p: [4, 0, 8, 0] }, tx(q, 17, L.text, { wt: 700 }),
      row({ gap: 8 }, colN({ grow: 1 }, chip(L, tc('common.cancel'), tp.on(close))),
        colN({ grow: 1, p: [10, 14, 10, 14], r: 99, al: 'c', bg: '#ffe5484d', tap: tp.on(() => { said = true; close(); }) }, tx(yes, 15, '#ffffffff', { wt: 800 })))),
    () => done(said));
    void sh;
  });
  // Global's own switches (`.chips.rk-switch`): this week, all time, the Hall of fame and the boards.
  async function switchesN(tp: Taps, L: Look): Promise<N> {
    const [cupK, usersK] = await Promise.all([iconArt('trophy', 18, L.text), iconArt('users', 18, L.text)]);
    const go = (f: () => void) => tp.on(() => { haptic(); f(); scr.paint(); void load(false); });
    return row({ gap: 8, wrap: true, k: 'when' },
      chip(L, rt('rk.thisWeek'), go(() => { allTime = false; sub = 'list'; global = null; }), sub === 'list' && !allTime),
      chip(L, rt('rk.allTimeTab'), go(() => { allTime = true; sub = 'list'; global = null; }), sub === 'list' && allTime),
      chip(L, rt('rk.hall'), go(() => { sub = 'hall'; metric = 'all'; }), sub === 'hall', {}, cupK),
      chip(L, rt('rk.boards'), go(() => { sub = 'boards'; metric = 'all'; }), sub === 'boards', {}, usersK));
  }
  /** `.chips.rk-metrics`: one row that scrolls sideways. */
  const metricsN = (tp: Taps, L: Look, then: () => void) => row({ id: 'hs:rkm', hs: true, w: innerWidth, dx: -16, p: [0, 16, 0, 16], gap: 8, jc: 's', k: 'metrics' },
    ...METRICS.map((m) => chip(L, rt(`rk.m.${m}` as RankKey), tp.on(() => { if (metric === m) return; haptic(); metric = m; then(); scr.paint(); void load(false); }), metric === m)));
  const listN = async (tp: Taps, L: Look, rows: Row[], xK: string, m: Metric) => {
    const kids: N[] = [];
    for (let i = 0; i < rows.length; i++) kids.push(await rowN(tp, L, rows[i], i, xK, '', false, false, false, { tier: true, m }));
    return colN({ gap: 4, k: 'list' }, ...kids);
  };

  async function globalKids(tp: Taps, L: Look, xK: string): Promise<N[]> {
    if (openB) return boardKids(tp, L, openB, xK);
    const out: N[] = [];
    if (sub === 'list') out.push(metricsN(tp, L, () => { global = null; }));
    if (metric === 'all' || sub !== 'list') out.push(await switchesN(tp, L));
    hallD ??= peekKept('hall'); boards ??= peekKept('boards');
    if (sub === 'hall') { out.push(...(hallD ? await hallKids(tp, L, hallD) : skel(L, 6))); return out; }
    if (sub === 'boards') { out.push(...(boards ? await boardsKids(tp, L, boards) : skel(L, 3))); return out; }
    const rows = global ?? gKept.get(gKey()) ?? peekKept<Row[]>(`global:${metric === 'all' && allTime}:${metric}`);
    if (!rows) { out.push(...skel(L, 8)); return out; }
    if (!rows.length) {
      const trK = await iconArt('trophy', 40, '#ffffffff');
      out.push(colN({ k: 'g0', gap: 12, al: 'c', p: [24, 16, 24, 16], r: 22, edge: [5, alpha('#ffe0a020', 0.5)],
        g: { a: 160, s: [[0, mix(L.card, '#ffffc533', 0.9)], [1, mix(L.card, '#ffffc533', 0.75)]] } },
        colN({ w: 80, h: 80, r: 40, al: 'c', jc: 'c', g: { a: 160, s: [[0, '#ffffd36b'], [1, '#ffe8a020']] }, edge: [4, '#33000000'], anim: 'bob' }, img(trK, 40)),
        tx(rt('rk.empty'), 16, L.text, { wt: 700, ta: 'c', lh: 22 })));
    }
    else out.push(await listN(tp, L, rows, xK, metric));
    const s = status;
    if (s && metric === 'all' && !rows.some((r) => r.me)) {
      const line = allTime ? rt('rk.youAll', { place: num(s.allPlace), n: num(s.total) }) : s.weekPlace ? rt('rk.youWeek', { place: num(s.weekPlace), n: num(s.week) }) : '';
      if (line) out.push(tx(line, 16, L.text, { wt: 600, ta: 'c', k: 'mine' }));
    }
    return out;
  }

  /** `hallView`: who won most often (top 10), then every week's #1 of each league, newest first. */
  async function hallKids(tp: Taps, L: Look, hf: import('../../together/ranks').Hall): Promise<N[]> {
    if (!hf.recent.length) return [await emptyNote(tp, L, { k: 'rk-hall', line: rt('rk.hallEmpty'), icon: 'trophy' })];
    const cupK = await import('../../ui/rankAvatars').then((m) => drawn('rk:cup1', () => m.trophy(1) as unknown as HTMLElement, 28, 28));
    const day = (w: string) => new Date(`${w}T12:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
    const face = async (r: Row, sub2: string, i?: number) => row({ k: `h${i ?? 'w'}:${r.pid}:${sub2}`, gap: 10, p: [8, 10, 8, 10], r: tok('r-m', 'n') || 14,
      bg: r.me ? mix(L.accent, L.card, 0.1) : L.card, bd: [1, r.me ? L.accent : L.line], tap: tp.on(() => openPlayer(r)), label: r.name ?? rt('rk.private') },
      i !== undefined ? tx(String(i + 1), 15, i < 3 ? MEDAL[i] : L.muted, { wt: 700, w: 26, ta: 'c' }) : colN({ w: 26, al: 'c' }, img(cupK, 24, 24)),
      avImg(await avK(r, 34), 34),
      colN({ grow: 1, gap: 1 },
        row({ gap: 5 }, tx(r.name ?? rt('rk.private'), 16, r.private ? L.muted : L.text, { wt: 600, ln: 2, lh: 20 }),
          r.me ? colN({ p: [1, 6, 1, 6], r: 8, bg: L.accent, fit: true }, tx(rt('rk.you'), 11, '#ffffffff', { wt: 800 })) : null),
        tx(sub2, tok('fs-2xs', 'n') || 12, L.muted, { wt: 500, ln: 2 })));
    const h3 = (s2: string) => tx(s2, 17, L.text, { wt: 800 });
    const most = await Promise.all(hf.most.slice(0, 10).map((r, i) => face(r, rt('rk.hallWins', { n: r.wins }), i)));
    const recent = await Promise.all(hf.recent.map((r) => face(r, rt('rk.hallWeek', { d: day(r.week), tier: tierName(r.tier) }))));
    return [h3(rt('rk.hallMost')), colN({ gap: 4 }, ...most), h3(rt('rk.hallRecent')), colN({ gap: 4 }, ...recent)];
  }

  /** `boardsSection`: my boards, Create, and a code to join one. */
  async function boardsKids(tp: Taps, L: Look, list: import('../../together/ranks').Board[]): Promise<N[]> {
    const usersK = await iconArt('users', 18, L.text);
    const join = async () => {
      if (joinCode.trim().length !== 8) return;
      try { await joinBoard(joinCode); toast(rt('rk.joined')); joinCode = ''; boards = null; scr.paint(); void load(true); } catch (e) { toast((e as Error).message); }
    };
    const bb = cssBox('primary brand-btn'), bt = cssText('primary brand-btn');
    return [
      tx(rt('rk.boards'), 20, L.text, { wt: 800 }),
      list.length ? colN({ gap: 0, r: 16, bg: L.card, bd: [1, L.line], clip: true, k: 'bl' }, ...list.flatMap((b, i) => [i ? colN({ h: 1, bg: L.line }) : null, row({ k: `b:${b.id}`, gap: 8, p: [14, 14, 14, 14], al: 'c',
        tap: tp.on(() => { haptic(); openB = b; metric = 'all'; bRows = null; bGoal = null; scr.paint(); void load(false); }), label: b.name },
      img(usersK, 18), tx(b.name, 16, L.text, { wt: 600, ln: 2, lh: 20 }), tx(`${SEP()}${rt('rk.members', { n: b.members })}`, 13, L.muted, { wt: 500, ln: 2, grow: 1 }))]))
        : tx(rt('rk.noBoards'), 15, L.muted, { wt: 400 }),
      row({ ...bb, fit: true, p: [12, 18, 12, 18], r: bb.r ?? 14, tap: tp.on(newBoard) }, tx(`＋ ${rt('rk.create')}`, bt.z ?? 15, bt.c ?? '#ffffffff', { wt: bt.wt ?? 800 })),
      row({ gap: 8, al: 'c' }, colN({ id: 'f:code', grow: 1, h: 46, r: 14, bg: L.card, bd: [1.5, L.line] }), chip(L, rt('rk.join'), tp.on(() => void join()))),
    ];
  }
  function newBoard() {
    void import('./dialogs').then((d) => d.askTextNative({ title: rt('rk.create'), sub: rt('rk.createSub'), hint: rt('rk.boardPh'), max: 40, go: rt('rk.createGo'),
      onGo: async (v) => {
        if (!v) return false;
        const r = await createBoard(v);
        openB = { id: r.id, code: r.code, name: v, mine: true, members: 1 }; bRows = null; bGoal = null; boards = null;
        scr.paint(); void load(true); void invite(openB);
        return true;
      } }));
  }
  const invite = async (b: import('../../together/ranks').Board) => {
    const [{ share }, { boardLink }] = await Promise.all([import('../../ui/ranks'), import('../../together/ranks')]);
    await share(b.name, rt('rk.inviteText', { name: b.name, code: b.code }), boardLink(b.code));
  };

  /** An open board: back to the boards, its name, the shared goal, the measures, its podium and list, Invite / Leave. */
  async function boardKids(tp: Taps, L: Look, b: import('../../together/ranks').Board, xK: string): Promise<N[]> {
    const back = row({ gap: 8, al: 'c' }, chip(L, `‹ ${rt('rk.boards')}`, tp.on(() => { openB = null; scr.paint(); void load(false); })),
      tx(rt('rk.ends', { left: timeLeft(weekEnds().getTime() - Date.now()) }), 13, L.muted, { wt: 500, grow: 1, ln: 2 }));
    const out: N[] = [back, tx(b.name, 20, L.text, { wt: 800 })];
    const g = bGoal;
    if (g && !g.goal && b.mine) out.push(chip(L, `＋ ${rt('rk.goalAdd')}`, tp.on(() => openGoal(b, null))));
    else if (g?.goal) {
      const pct = Math.min(100, Math.round((g.pages / g.goal) * 100));
      out.push(meCard(L, { k: 'goal', gap: 8 },
        row({ al: 'c' }, tx(rt('rk.goalTitle'), 16, L.text, { wt: 700, grow: 1 }), b.mine ? chip(L, rt('rk.goalEdit'), tp.on(() => openGoal(b, g.goal))) : null),
        row({ h: 10, r: 5, bg: alpha(L.text, 0.08), clip: true, al: 's' }, pct > 0 ? colN({ h: 10, r: 5, bg: pct >= 100 ? '#ff1f9d55' : L.accent, pw: pct / 100 }) : null),
        tx(pct >= 100 ? rt('rk.goalDone', { n: num(g.goal) }) : rt('rk.goalLine', { n: num(g.pages), of: num(g.goal) }), 13, L.text, { wt: 500 })));
    }
    out.push(metricsN(tp, L, () => { bRows = null; }));
    const rows = bRows;
    if (!rows) { out.push(...skel(L, 5)); return out; }
    const pod = rows.slice(0, 3);
    if (pod.length === 3 && pod[0].score > 0) out.push(await podiumN(tp, pod, xK));
    out.push(await listN(tp, L, rows, xK, metric));
    const bb = cssBox('primary brand-btn'), bt = cssText('primary brand-btn');
    out.push(row({ gap: 8, al: 'c', k: 'acts' },
      row({ ...bb, fit: true, p: [12, 18, 12, 18], r: bb.r ?? 14, tap: tp.on(() => void invite(b)) }, tx(rt('rk.invite'), bt.z ?? 15, bt.c ?? '#ffffffff', { wt: bt.wt ?? 800 })),
      chip(L, b.mine ? rt('rk.delete') : rt('rk.leave'), tp.on(async () => {
        if (!await askYes(b.mine ? rt('rk.deleteQ') : rt('rk.leaveQ'), b.mine ? rt('rk.delete') : rt('rk.leave'))) return;
        try { await leaveBoard(b.id); openB = null; boards = null; scr.paint(); void load(true); } catch (e) { toast((e as Error).message); }
      }))));
    return out;
  }
  function openGoal(b: import('../../together/ranks').Board, cur: number | null) {
    void import('./dialogs').then((d) => d.askTextNative({ title: rt('rk.goalTitle'), sub: rt('rk.goalSub'), num: true, max: 6, value: String(cur ?? Math.max(50, b.members * 25)), go: rt('rk.save'),
      onGo: async (v) => {
        const n = Math.round(Number(v));
        if (!(n >= 1 && n <= 100000)) return false;
        await setBoardGoal(b.id, n); bGoal = null; scr.paint(); void load(true); return true;
      },
      alt: cur ? { label: rt('rk.goalRemove'), run: async () => { await setBoardGoal(b.id, null); bGoal = null; scr.paint(); void load(true); return true; } } : undefined }));
  }

  // As friends.ts `challengesTab`: asks waiting, "Challenge a friend" (a row of friends that scrolls sideways, each with
  // the swords badge and their friend streak), then the page's `challengeBox` (running challenges, ＋, the last results),
  // then "Friends and news".
  async function friendsKids(tp: Taps, L: Look): Promise<N[]> {
    const m = cl!;
    const out: N[] = [];
    const all = chs ?? [];
    const { challengeCard } = await import('./challengeCards');
    const { waitingChallenge } = await import('../../together/ranks');
    const redo = () => void load(true);
    // One challenge of mine waits for an answer at a time (3 days): while it does, it stands in place of the picks.
    const wait = waitingChallenge(all);
    for (const x of all.filter((c) => c.incoming && !c.expired)) { const n = await challengeCard(tp, L, x, redo); if (n) out.push(n); }
    for (const x of all.filter((c) => c.asked && !c.expired)) { const n = await challengeCard(tp, L, x, redo); if (n) out.push(n); }
    // The newest one that went unanswered: "{name} didn't answer" + Send again (only while nothing else waits).
    const gone = wait ? null : all.find((c) => c.asked && c.expired) ?? null;
    if (gone) { const n = await challengeCard(tp, L, gone, redo); if (n) out.push(n); }
    const h2 = (s2: string) => tx(s2, tok('fs-h2', 'n') || 20, L.text, { wt: 900, grow: 1, ln: 2 });
    const bb = cssBox('primary brand-btn'), bt = cssText('primary brand-btn');
    // A link nobody took yet (it is my waiting one): Send the link / Take back.
    for (const c of all.filter((c) => c.waiting && !c.expired && !c.start)) {
      out.push(meCard(L, { k: `w:${c.id}`, gap: 10 },
        row({ gap: 8, al: 'c' }, avImg(await avK(status ?? {}, 40), 40), tx(rt('rk.chVs'), 14, L.muted, { wt: 900 }),
          colN({ w: 40, h: 40, r: 20, al: 'c', jc: 'c', bg: alpha(L.text, 0.08) }, tx('?', 18, L.muted, { wt: 900 }))),
        tx(rt('rk.chWaiting'), 14, L.text, { wt: 500 }),
        row({ gap: 8, al: 'c', wrap: true },
          row({ ...bb, fit: true, p: [10, 16, 10, 16], r: bb.r ?? 14, tap: tp.on(() => void sendChallenge(c.code!)) }, tx(rt('rk.chSend'), bt.z ?? 15, bt.c ?? '#ffffffff', { wt: bt.wt ?? 800 })),
          chip(L, rt('rk.chCancel'), tp.on(async () => { try { await cancelChallenge(c.id); redo(); } catch (e) { toast((e as Error).message); } })))));
    }
    const fr = friends?.friends ?? [];
    if (!wait && fr.length) {
      const swK = await iconArt('swords', 14, '#ffffffff');
      const { flame } = await import('../../ui/flame');
      const picks = await Promise.all(fr.map(async (f) => {
        const name = f.name ?? rt('rk.private');
        const fl = f.streak ? await drawn(`rk:fl:${f.meToday && f.themToday ? 2 : 1}`, () => flame(f.meToday && f.themToday ? 2 : 1, 12, true) as unknown as HTMLElement, 12, 14) : '';
        return colN({ k: `pk:${f.pid}`, w: 84, al: 'c', gap: 4, p: [10, 4, 8, 4], r: 18, bg: L.card, edge: [3, alpha(L.text, 0.1)],
          tap: tp.on(() => f.pid && m.openChallengePicker({ pid: f.pid, name }, redo)), label: `${clt!('cl.challenge')} ${name}` },
          colN({ w: 52, h: 52 }, avImg(await avK(f, 52), 52),
            colN({ abs: [null, -6, -4, null], w: 24, h: 24, r: 12, bg: VIOLET, bd: [2, L.card], al: 'c', jc: 'c' }, img(swK, 14))),
          tx(name, 13, L.text, { wt: 800, ln: 2, lh: 16, ta: 'c' }),
          f.streak ? row({ gap: 2, al: 'c', fit: true }, fl ? img(fl, 12, 14) : null, tx(String(f.streak), 12, '#ffd98500', { wt: 900 })) : null);
      }));
      out.push(colN({ k: 'pick', gap: 8 }, h2(nwt('nw.chFriend')), row({ id: 'hs:rkpick', hs: true, w: innerWidth, dx: -16, p: [4, 16, 8, 16], gap: 10, jc: 's' }, ...picks)));
    } else if (!wait) {
      // No friends yet: one showcase, you against a friend to come, crossed swords between; a link to send, or find friends.
      const [swK, nK] = await Promise.all([iconArt('swords', 22, '#ffffffff'), iconArt('news', 18, L.text)]);
      out.push(colN({ k: 'ch0', gap: 12, al: 'c', p: [18, 16, 18, 16], r: 22, edge: [5, alpha(VIOLET, 0.35)],
        g: { a: 160, s: [[0, mix(L.card, VIOLET, 0.92)], [1, mix(L.card, VIOLET, 0.8)]] } },
        row({ gap: 14, al: 'c', jc: 'c', w: innerWidth - 64 }, avImg(await avK(status ?? {}, 64), 64),
          colN({ w: 44, h: 44, r: 22, al: 'c', jc: 'c', bg: VIOLET, edge: [3, '#40000000'], anim: 'pulse' }, img(swK, 22)),
          colN({ w: 64, h: 64, r: 32, al: 'c', jc: 'c', bg: alpha(L.text, 0.08), bd: [2, alpha(VIOLET, 0.4)] }, tx('?', 28, VIOLET, { wt: 900 }))),
        tx(rt('rk.chNone'), 15, L.text, { wt: 600, ta: 'c', lh: 22 }),
        row({ ...bb, fit: true, gap: 6, al: 'c', p: [12, 20, 12, 20], r: bb.r ?? 14, tap: tp.on(() => void newChallenge()) },
          tx(`＋ ${rt('rk.chNew')}`, bt.z ?? 15, bt.c ?? '#ffffffff', { wt: 900 })),
        chip(L, nwt('nw.findFriends'), tp.on(() => { location.hash = '#/news'; }), false, {}, nK)));
    }
    // The running ones (and a finished one whose chest waits), under their own heading.
    const run = all.filter((c) => !!c.start && !(c.over && c.claimed));
    const done = all.filter((c) => !!c.start && c.over && c.claimed).slice(0, 3);
    if (run.length) out.push(row({ gap: 8, al: 'c', k: 'chh' }, h2(rt('rk.chs'))));
    for (const c of run) { const n = await challengeCard(tp, L, c, redo); if (n) out.push(n); }
    if (done.length) out.push(tx(done.map((c) => `${c.friend?.name ?? rt('rk.private')} ${num(c.me ?? 0)}–${num(c.them ?? 0)}`).join(SEP()), 13, L.muted, { wt: 500 }));
    const nwK = await iconArt('news', 18, L.text);
    out.push(row({ jc: 'c', p: [16, 0, 0, 0] }, chip(L, `${nwt('nw.seeNews')} ›`, tp.on(() => { location.hash = '#/news'; }), false, {}, nwK)));
    return out;
  }
  async function newChallenge() {
    try { const r = await createChallenge(); void load(true); void sendChallenge(r.code); } catch (e) { toast((e as Error).message); }
  }
  const sendChallenge = async (code: string) => {
    const [{ share }, rk] = await Promise.all([import('../../ui/ranks'), import('../../together/ranks')]);
    await share(rt('rk.chs'), rt('rk.chText', { name: status?.name ?? rk.rankName() }), rk.challengeLink(code));
  };

  /** How Ranks work: its own page (sid `rkhow`). */
  // As the page's sheet (ui/ranks.ts openHow): a bottom sheet over Ranks, four coloured `.rk-info` cards, the ways to earn
  // XP as small cards with a violet +n pill.
  function openHow() {
    haptic(6);
    const secs = pageSeconds();
    const t2 = secs % 60 ? `${Math.floor(secs / 60)}½` : String(secs / 60);
    void import('../kit').then(({ nativeSheet }) => nativeSheet(async (tp, L, close) => {
      const [closeK, xK, starK] = await Promise.all([iconArt('close', 22, L.text), ptsK(),
        svgArt('star', '<path d="M12 2.5l2.8 6.1 6.7.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.7-.8z" fill="currentColor"/>', 32, 32, '#ffffc83d')]);
      const P = cssText('p'), sub = L.dark ? '#ffb3a9ff' : VIOLET, small = tok('fs-2xs', 'n') || 12;
      const body = (s2: string) => tx(s2, P.z ?? 17, L.text, { lh: P.lh, f: P.f, wt: P.wt });
      const earn = async (ic: string, label: string, sb: string, n: number) => row({ k: `e:${label}`, gap: 10, p: [8, 10, 8, 10], r: 12, bg: L.card, bd: [1, L.line] },
        colN({ w: 26, al: 'c' }, img(await iconArt(ic, 20, L.text), 20)),
        colN({ grow: 1 }, tx(label, 16, L.text, { wt: 800 }), sb ? tx(sb, small, L.muted, { lh: Math.round(small * 1.35) }) : null),
        row({ gap: 3, al: 'c', p: [3, 9, 3, 6], r: 99, bg: mix('#ff6c5ce7', L.card, 0.16), fit: true }, img(xK, 15, 15), tx(`+${n}`, 13, L.dark ? '#ffb3a9ff' : '#ff6c5ce7', { wt: 900 })));
      const info = (k: string, ic: string, icon: N | null, title: string, ...kids: (N | null)[]) => colN({ k, gap: 8, p: [14, 14, 14, 14], r: 18,
        bd: [2, ic || L.line], bg: ic ? mix(ic, L.card, 0.09) : L.card },
        row({ gap: 10 }, colN({ w: 36, h: 36, al: 'c', jc: 'c' }, icon), tx(title, 17, L.text, { wt: 800, lh: 21, grow: 1 })), ...kids.filter((x): x is N => !!x));
      return colN({ gap: 12 },
        row({ gap: 8 }, tx(rt('rk.info'), tok('fs-h3', 'n') || 20, L.text, { wt: 800, grow: 1 }),
          colN({ w: 40, h: 40, r: 20, bd: [2, L.text], al: 'c', jc: 'c', tap: tp.on(close), label: tc('common.close') }, img(closeK, 22))),
        info('pts', '#ff6c5ce7', img(xK, 32), rt('rk.iPtsTitle'), body(rt('rk.iPtsBody')),
          tx(rt('rk.iEarn'), tok('fs-s', 'n') || 14, sub, { wt: 800 }),
          colN({ gap: 6 },
            await earn('book', rt('rk.eaPage'), rt('rk.eaPageSub', { t: t2 }), POINTS.page),
            await earn('listen', rt('rk.eaMinute'), rt('rk.eaMinuteSub'), POINTS.minute),
            await earn('sprout', rt('rk.eaLesson'), rt('rk.eaLessonSub'), POINTS.lesson),
            await earn('sparkle', rt('rk.eaFlawless'), rt('rk.eaFlawlessSub'), POINTS.flawless),
            await earn('check', rt('rk.eaSurah'), '', POINTS.surah),
            await earn('film', rt('rk.eaReel'), rt('rk.eaReelSub'), POINTS.reel),
            await earn('calendar', rt('rk.eaDay'), rt('rk.eaDaySub'), POINTS.day),
            await earn('target', rt('rk.eaQuest'), rt('rk.eaQuestSub'), 50))),
        info('light', '#ffe9a514', img(starK, 32), rt('rk.iLightTitle'), body(rt('rk.iLightBody'))),
        info('league', '#ff2f7fd6', img(await emK(0), 36, 36), rt('rk.iLeagueTitle'), body(rt('rk.iLeagueBody', { size: LEAGUE.size, up: LEAGUE.up, down: LEAGUE.down }))),
        info('boost', '#ffffb347', tx('×2', 20, '#ffd9730b', { wt: 900 }), rt('rk.iBoostTitle'), body(rt('rk.iBoostBody'))),
        info('lgoal', '#ff1f9d55', tx('✦', 22, '#ff1f9d55', { wt: 900 }), rt('rk.lg.title'), body(rt('rk.iGoalBody', { per: LEAGUE_GOAL.perMember, n: LEAGUE_GOAL.light }))),
        info('when', '', tx('⏱', 22, L.text), rt('rk.iWhenTitle'), body(rt('rk.iWhenBody'))),
        tx(rt('rk.fair'), tok('fs-s', 'n') || 14, L.muted),
        tx(rt('rk.fairNote'), tok('fs-s', 'n') || 14, L.muted));
    }));
  }

  let loading = false, played = false, freshOnce = false, again = false, againFresh = false, warmed = false, duelAsked = false;
  let offline = false;
  // Each list kept as it was last seen (this week / all time per measure), shown at once when switching back
  // (Marwan 2026-12-05: "1.5 to 2 seconds for a tab inside the main tab").
  const gKept = new Map<string, Row[]>();
  const gKey = () => `${metric === 'all' && allTime ? 'all' : 'wk'}:${metric}`;
  async function load(fresh: boolean) {
    // A switch while a load runs is loaded right after it (it used to wait for the next poll behind a skeleton).
    // A fresh look asked for meanwhile stays fresh (it came back as a kept one, and last week's result never played).
    if (loading) { again = true; againFresh ||= fresh; if (view === 'global' && !global) global = gKept.get(gKey()) ?? null; scr.paint(); return; }
    if (!account()) { scr.paint(); return; }
    loading = true;
    if (view === 'global' && !global) global = gKept.get(gKey()) ?? null;
    offline = false;
    const miss = <T,>(v: T | null) => { if (v == null) offline = true; return v; };
    try {
      const st = await rankStatus(fresh).catch(() => status);
      if (st) status = st;
      if (view === 'league') {
        const lg = await rankLeague(fresh).catch(() => miss(league));
        if (lg) { league = lg; if (!lg.waiting && fresh) void scheduleLeagueNote(lg.players); }
      } else if (view === 'global' && openB) {
        const id = openB.id;
        [bRows, bGoal] = await Promise.all([boardRanks(id, metric, fresh).catch(() => bRows ?? []), boardGoal(id, fresh).catch(() => bGoal)]);
      } else if (view === 'global' && sub === 'hall') {
        hallD = await rankHall(fresh).catch(() => hallD ?? { recent: [], most: [] });
      } else if (view === 'global' && sub === 'boards') {
        boards = await myBoards(fresh).catch(() => boards ?? []);
      } else if (view === 'global') {
        const key = gKey();
        const g = await rankGlobal(metric === 'all' && allTime, metric, fresh).then((g) => Array.isArray(g) ? g : miss(global)).catch(() => miss(global));
        if (g) gKept.set(key, g);
        if (key === gKey()) global = g;
      } else {
        const [a, b, m, c] = await Promise.all([myChallenges(fresh).catch(() => miss(chs) ?? []), myFriends(fresh).catch(() => friends), import('../../ui/challenges'), import('../../i18n/challenges')]);
        chs = a; friends = b; cl = m; clt = c.clt;
      }
    } finally { loading = false; }
    scr.paint();
    // Another load asked for meanwhile runs next, and this one still finishes its own work: a fresh answer while the kept
    // lists kept arriving (rank-cache) used to stop here, so last week's result waited for a later open.
    if (again) { const f = againFresh; again = againFresh = false; void load(f); }
    // The other tabs' lists fetched quietly once, so a first switch has something to show at once.
    if (!warmed) { warmed = true; void Promise.all([rankHall(false).then((h) => { hallD ??= h; }), myBoards(false).then((b) => { boards ??= b; }),
      rankGlobal(true, 'all', false).then((g) => { if (Array.isArray(g)) gKept.set('all:all', g); }),
      rankGlobal(false, 'all', false).then((g) => { if (Array.isArray(g)) gKept.set('wk:all', g); })].map((p) => p.catch(() => {}))); }
    if (status && fresh) void import('../../ui/levelUp').then((m) => m.maybeLevelUp(status!.total));
    if (fresh) freshOnce = true;
    if (!played && status && league && fresh) { played = true; void moments(status, league); }
  }
  async function moments(s: Status, lg: League) {
    const m = rankMoments(s, lg);
    if (!m.week && !m.passed.length) return;
    // Only while Ranks is on screen and left alone a moment (QA gate 2026-12-07: a league moment over a sheet opening,
    // or from a Ranks built ahead, swallowing a Learn tap); otherwise it waits for the next open.
    const away = () => !root.isConnected || root.classList.contains('screen-kept') || root.classList.contains('screen-warm') || !location.hash.startsWith('#/ranks');
    // The league is drawn first, from what the phone kept, and the moment comes over it a beat later: never over an
    // empty page, and its pictures never hold up the screen's first build (QA gate runs 221/222: an empty page for
    // 3-8 s, the moment drawn before the league).
    if (away()) { played = false; return; }
    await Promise.race([onScreen(), new Promise((r) => setTimeout(r, 30_000))]);
    const { whenStill } = await import('../../quiet');
    if (away() || !(await whenStill(1800, 60_000)) || away()) { played = false; return; }
    const { playRankMoments } = await import('../../ui/rankMoment');
    takeRankMoments(s, lg);
    await playRankMoments(m, { s, players: lg.players });
  }

  // The last league, status and lists this phone kept, on screen in the first frame (cold start too); the server's
  // answers replace them behind (Marwan 2026-12-07: Ranks showed a skeleton for ~3 s on every open).
  const seed = () => {
    status ??= peekKept<Status>('status'); league ??= peekKept<League>('league');
    chs ??= peekKept<Challenge[]>('challenges'); friends ??= peekKept<NonNullable<typeof friends>>('friends');
    const g = peekKept<Row[]>(`global:${metric === 'all' && allTime}:${metric}`); if (Array.isArray(g)) { gKept.set(gKey(), g); global ??= g; }
  };
  seed();
  void Promise.all([import('../../ui/challenges'), import('../../i18n/challenges')]).then(([m, c]) => { cl ??= m; clt ??= c.clt; if (view === 'friends') scr.paint(); });
  const scr = surface('ranks', root, build, ['theme-changed', 'notifs-changed', 'my-look'], (fid, v) => { if (fid === 'f:code') joinCode = v.trim().toLowerCase().slice(0, 8); });
  // Resolves 700 ms after the league first reached the phone (laid out there), so it has been seen before a moment.
  let laidAt = 0;
  const laidWait: (() => void)[] = [];
  scr.onLaid(() => { if (laidAt || (view === 'league' && !(status && league))) return; laidAt = performance.now(); setTimeout(() => laidWait.splice(0).forEach((f) => f()), 700); });
  const onScreen = () => new Promise<void>((r) => { if (laidAt && performance.now() - laidAt >= 700) r(); else laidWait.push(r); });
  // A moment left waiting (Ranks put away before it could play) plays when Ranks is shown again.
  const shownAgain = () => { if (!played && freshOnce && status && league) { played = true; void moments(status, league); } };
  root.addEventListener('screen-shown', shownAgain);
  void (async () => { await load(false); void load(true); })();
  // While on screen: a quiet look every 12 s; only a change repaints.
  const poll = window.setInterval(() => {
    if (document.hidden || !root.isConnected || root.classList.contains('screen-kept')) return;
    void refreshCached((k) => k === 'status' || k === 'league' || k.startsWith('global') || k === 'challenges').then((changed) => { if (changed) void load(false); });
  }, 12_000);
  const onCache = () => void load(false);
  addEventListener('rank-cache', onCache);
  let who = account()?.id ?? null;
  const off = onAccount((a) => { if ((a?.id ?? null) === who) return; who = a?.id ?? null; status = league = null; global = chs = null; friends = null; seed(); scr.paint(); void load(true); });
  setTimeout(() => void import('../../together/ranks').then((m) => m.friendMoments()), 2200);
  return () => { for (const e of ['theme-changed', 'my-look', 'journey-changed']) removeEventListener(e, clearBodies); root.removeEventListener('screen-shown', shownAgain); clearInterval(poll); removeEventListener('rank-cache', onCache); off(); scr.gone(); };
}
export { look };
