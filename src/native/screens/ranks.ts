// Ranks built by the phone (docs/native.md): League (the hero with the podium and its characters, the zones, every
// player), Friends (challenges to answer, races and team quests, chests, a friend to challenge) and Global (this week /
// all time by measure, your place). From the Ranks answers kept on the phone first, then the server's; a tap on a player
// opens their native profile; challenges, chests and moments call the same functions as the web page.
import { t as tc } from '../../i18n';
import { colN, row, safe, txt, type N } from '../nativeUi';
import '../../ui/ranks.css';
import { cssBox, cssText, tok } from '../tokens';
import { meCard, topBar, Taps, alpha, card, chip, drawn, iconArt, imageArt, iconBtn, img, look, mix, surface, svgArt, tx, type Built, type Look } from './base';
import {
  LEAGUE, METRICS, POINTS, cancelChallenge, answerChallenge, claimChallenge, myChallenges, myFriends, newestNews, rankGlobal, rankLeague, rankMoments,
  rankStatus, refreshCached, scheduleLeagueNote, takeRankMoments, weekEnds, tierOf, type Challenge, type League, type Metric, type Row, type Status,
} from '../../together/ranks';
import { account, onAccount } from '../../cloud/auth';
import { unreadCount } from '../../data/notifs';
import { pageSeconds } from '../../data/journey';
import { levelOf } from '../../data/xp';
import { rt, type RankKey } from '../../i18n/ranks';
import { ft } from '../../i18n/friends';
import { nwt } from '../../i18n/news';
import { timeLeft } from '../../i18n';
import { haptic, toast } from '../../ui/dom';
import { myFigureCode } from '../../ui/actor';

type View = 'league' | 'friends' | 'global';
const TIER = ['#ffc8693a', '#ff4f55c9', '#ff12a594', '#ffc0507a', '#ffe9a514'];
const MEDAL = ['#ffd9a520', '#ff9aa6b2', '#ffc0763a'];
const STEP: [string, string, number][] = [['#ffffe08a', '#ffe0a526', 92], ['#ffeef2f7', '#ffa9b6c6', 68], ['#fff3c39a', '#ffc07a45', 52]];
const VIOLET = '#ff6c5ce7';
const darker = (c: string, k = 0.72) => `#ff${[3, 5, 7].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')}`;
const num = (n: number) => n.toLocaleString();
const tierName = (n: number) => rt(`rk.tier.${tierOf(n)}` as RankKey);

/** Pictures the app draws once per key: avatars, flags, the league's emblem, the XP mark. */
async function avK(r: { private?: boolean; blocked?: boolean; avatar?: number | null; frame?: number | null; figure?: string | null; tier?: number | null }, size: number, withFig = true) {
  const { avatar } = await import('../../ui/rankAvatars');
  const hide = r.private || r.blocked;
  const fig = withFig && !hide ? r.figure ?? '' : '';
  return drawn(`rav:${hide ? 'x' : `${r.avatar ?? 0}:${r.frame ?? 0}:${fig}`}:${r.tier ?? 0}:${size}`, () => avatar(hide ? null : r.avatar ?? 0, r.tier ?? 0, size, r.frame ?? 0, fig || null), size, size);
}
const flagK = (code: string) => imageArt(`flags/${code.toLowerCase()}.svg`, 16, 12);
const ptsK = () => import('../../ui/ranks').then((m) => drawn('rk:pts', () => m.ptsIcon() as unknown as HTMLElement, 20, 20));
const emK = (tier: number) => import('../../ui/rankMoment').then((m) => drawn(`rk:em:${tier}`, () => m.tierEmblem(tier) as unknown as HTMLElement, 72, 72));

export function mount(root: HTMLElement): () => void {
  let view: View = (() => { try { const v = sessionStorage.getItem('rankView'); return v === 'friends' || v === 'global' ? v : 'league'; } catch { return 'league'; } })();
  let status: Status | null = null, league: League | null = null, global: Row[] | null = null, chs: Challenge[] | null = null;
  let friends: Awaited<ReturnType<typeof myFriends>> | null = null;
  let allTime = false, metric: Metric = 'all';
  let cl: typeof import('../../ui/challenges') | null = null;
  let clt: typeof import('../../i18n/challenges').clt | null = null;

  const openPlayer = (r: Row) => { if (r.pid && !r.blocked) void import('../../ui/friends').then((m) => m.openProfile(r, () => void load(true))); };

  const build = async (tp: Taps, L: Look): Promise<Built> => {
    const [bellK, newsK, xK, infoK] = await Promise.all([iconArt('bell', 26, L.text), iconArt('news', 26, L.text), ptsK(),
      svgArt('info', '<circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 10.5v6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="7.3" r="1.5" fill="currentColor"/>', 26, 26, L.muted)]);
    let newsDot = false;
    try { newsDot = newestNews() > Number(localStorage.getItem('newsSeen') ?? 0); } catch { /* ignore */ }
    const tabs = (['league', 'friends', 'global'] as const).map((v) => {
      const on = v === view;
      return colN({ grow: 1, h: 40, al: 'c', jc: 'c', r: 12, tap: tp.on(() => { if (v === view) return; haptic(); view = v; try { sessionStorage.setItem('rankView', v); } catch { /* ignore */ } scr.paint(); void load(false); }),
        ...(on ? { bg: L.card, edge: [3, L.line] as [number, string] } : {}) },
      tx(v === 'league' ? rt('rk.tLeague') : v === 'friends' ? ft('fr.tab') : rt('rk.tGlobal'), 15, on ? VIOLET : L.muted, { wt: on ? 900 : 700 }));
    });
    // The page's `.topbar` (title, the ⓘ as `.rk-info-btn`, News, the bell) and, signed in, the tabs under it.
    const ib = cssBox('button.rk-info-btn'), it = cssText('button.rk-info-btn');
    const info = colN({ ...ib, w: 32, h: 32, r: 16, al: 'c', jc: 'c', tap: tp.on(openHow), label: rt('rk.info') }, tx('i', it.z ?? 15, it.c ?? VIOLET, { wt: 900 }));
    const top = colN({ bg: L.bg },
      topBar(L, rt('rk.title'), info,
        iconBtn(newsK, tp.on(() => { haptic(6); location.hash = '#/news'; }), nwt('nw.title'), newsDot ? 1 : 0),
        iconBtn(bellK, tp.on(() => { location.hash = '#/notifications'; }), nwt('nw.title'), unreadCount())),
      account() ? colN({ p: [8, 16, 8, 16] }, row({ gap: 6, p: [4, 4, 4, 4], bg: alpha(L.text, 0.05), r: 14 }, ...tabs)) : null);
    const pad = (kids: (N | null)[]) => colN({ gap: 8, p: [12, 16, 120, 16] }, ...kids);
    if (!account()) {
      // What you would be joining (as the page, F19): an example league with your own character at #3, two rows fading out.
      const { sampleRows } = await import('../../ui/ranks');
      const sr = sampleRows();
      const bb = cssBox('primary brand-btn');
      return { top, body: pad([meCard(L, { k: 'out', al: 'c', gap: 10 },
        await podiumN(tp, sr.slice(0, 3), xK, true),
        colN({ gap: 6, self: 's' }, ...await Promise.all(sr.slice(3).map(async (r, i) => ({ ...await rowN(tp, L, r, i + 3, xK, '', false, false, true), tap: undefined, bg: L.card, bd: [1, L.line] as [number, string], op: i ? 0.25 : 0.75 })))),
        tx(rt('rk.outTitle'), cssText('h2').z ?? 22, L.text, { wt: 900, ta: 'c' }),
        tx(rt('rk.outLine'), 15, L.muted, { wt: 500, ta: 'c' }),
        colN({ ...bb, p: [12, 18, 12, 18], r: bb.r ?? 14, fit: true, al: 'c', tap: tp.on(() => void import('../../ui/account').then((m) => m.openAccount())), label: rt('rk.signIn') },
          tx(rt('rk.signIn'), 16, '#ffffffff', { wt: 900 })),
        chip(L, rt('rk.info'), tp.on(openHow)))]) };
    }
    const sk = (n: number) => Array.from({ length: n }, (_, i) => row({ k: `sk${i}`, h: 58, r: 16, bg: alpha(L.text, L.dark ? 0.06 : 0.04) }));
    if (view === 'league') return { top, body: { ...pad(status && league ? await leagueKids(tp, L, status, league, xK) : sk(7)), id: 'gdRanks' } };
    if (view === 'friends') return { top, body: pad(chs && clt ? await friendsKids(tp, L) : sk(4)) };
    return { top, body: pad(global ? await globalKids(tp, L, global, xK) : sk(8)) };
  };

  /** The top three on gold, silver and bronze steps, each standing as their character (or avatar). */
  async function podiumN(tp: Taps, pod: Row[], xK: string, sample = false): Promise<N> {
    const L = look();
    return row({ al: 'e', gap: 6, p: [18, 10, 0, 10], r: 24, clip: true, edge: [5, '#ff0c0b24'], minH: 270, self: 's',
      g: { a: 180, s: [[0, '#ff131233'], [0.5, '#ff1c1946'], [1, '#ff3b2f7a']] } }, ...await Promise.all(([[pod[1], 2], [pod[0], 1], [pod[2], 3]] as [Row, number][]).map(async ([r, place]) => {
      const code = r.private || r.blocked ? null : r.figure ?? null;
      // As `.rk-pod-who` (118 px, #1 136) with its figure 84 % / 94 % wide (≤ 104 / 116).
      const hh = place === 1 ? 136 : 118, w = place === 1 ? 116 : 100, s = place === 1 ? 64 : 54;
      const who: N = code ? tp.actor(`pod${place}`, code, w, hh, { self: 'c' })
        : colN({ h: hh, al: 'c', jc: 'e', self: 'c' }, img(await avK(r, s, false), s, s, { anim: 'bob' }));
      const [c1, c2, hgt] = STEP[place - 1];
      return colN({ grow: place === 1 ? 1.15 : 1, al: 'x', gap: 4, self: 'e', tap: sample ? undefined : tp.on(() => openPlayer(r)), label: r.name ?? rt('rk.private') },
        who,
        r.me && sample ? row({ self: 'c', fit: true, p: [1, 6, 1, 6], r: 99, bg: L.accent }, tx(rt('rk.you'), tok('fs-2xs', 'n') || 11, '#ffffffff', { wt: 800 }))
          : tx(r.blocked ? rt('rk.blocked') : r.name ?? rt('rk.private'), 13, '#ffffffff', { wt: 800, ln: 1, ta: 'c' }),
        colN({ h: hgt, al: 'c', p: [8, 0, 0, 0], r: [14, 14, 0, 0], g: { a: 180, s: [[0, c1], [1, c2]] }, bd: r.me ? [3, '#ffffffff'] : undefined },
          tx(String(place), 30, '#ff2a1c00', { wt: 900 }),
          row({ gap: 3, fit: true }, img(xK, 14), tx(num(r.score), 12, '#cc2a1c00', { wt: 800 }))));
    })));
  }

  async function leagueKids(tp: Taps, L: Look, st: Status, lg: League, xK: string): Promise<N[]> {
    const tc = TIER[Math.max(0, Math.min(4, st.tier))];
    const rows = lg.players;
    const pod = rows.slice(0, 3);
    const podium = pod.length === 3 && pod[0].score > 0 ? await podiumN(tp, pod, xK) : null;
    const ends = rt('rk.ends', { left: timeLeft(weekEnds().getTime() - Date.now()) });
    const out: N[] = [colN({ k: 'hero', al: 'c', gap: 4, p: [16, 12, 14, 12], r: 22, sh: [10, 28, `#b3${tc.slice(3)}`],
      g: { a: 180, s: [[0, tc], [0.6, darker(tc, 0.7)], [1, darker(tc, 0.42)]] }, tap: tp.on(() => void import('../../ui/challenges').then((m) => m.openDuel(() => void load(true)))) },
    img(await emK(st.tier), 72, 72),
    tx(rt('rk.leagueTitle', { tier: tierName(st.tier) }), 22, '#ffffffff', { wt: 900, ta: 'c' }),
    tx(lg.waiting ? rt('rk.zoneUp') : `${rt('rk.zoneUp')} · ${ends}`, 13, '#ebffffff', { wt: 700, ta: 'c' }),
    row({ gap: 6, p: [6, 12, 6, 12], r: 99, bg: '#33ffffff', fit: true, tap: tp.on(openHow) }, img(xK, 18), tx(`${num(st.week)} ${rt('rk.ptsWeek')}`, 15, '#ffffffff', { wt: 900 })),
    podium ? colN({ p: [10, 0, 0, 0] }, podium) : null)];
    const meNote = !lg.waiting && st.rival && st.rival.gap > 0
      ? rt('rk.rivalShort', { name: st.rival.name ?? rt('rk.private'), n: num(st.rival.gap), pages: Math.max(1, Math.ceil((st.rival.gap + 1) / POINTS.page)) }) : '';
    const n = rows.length, z = LEAGUE;
    for (let i = 0; i < n; i++) {
      const r = rows[i];
      const up = !lg.waiting && i < z.up && r.score > 0, down = n >= z.downFrom && i >= n - z.down;
      if (i === 0 && n > z.up) out.push(tx(`▲ ${rt('rk.zoneUp').toUpperCase()}`, 12, L.accent, { wt: 900, ls: 0.5, k: 'zu' }));
      if (i === z.up && n > z.up) out.push(tx(rt('rk.zoneSafe').toUpperCase(), 12, L.muted, { wt: 900, ls: 0.5, k: 'zs' }));
      if (n >= z.downFrom && i === n - z.down) out.push(tx(`▼ ${rt('rk.zoneDown').toUpperCase()}`, 12, '#ffc0563a', { wt: 900, ls: 0.5, k: 'zd' }));
      out.push(await rowN(tp, L, r, i, xK, r.me ? meNote : '', up, down));
    }
    out.push(tx(rt('rk.leagueNote', { up: z.up, down: z.down }), 13, L.muted, { wt: 600, k: 'note' }));
    return out;
  }

  async function rowN(tp: Taps, L: Look, r: Row, i: number, xK: string, note = '', up = false, down = false, plain = false): Promise<N> {
    const medal = i < 3 && !plain ? MEDAL[i] : null;
    const top10 = i < 10 && !plain;
    const name = r.blocked ? rt('rk.blocked') : r.name ?? rt('rk.private');
    const lv = r.xp != null ? levelOf(r.xp) : 0;
    const fl = !r.private && !r.blocked && r.flag ? await flagK(r.flag) : '';
    return row({ k: `r${i}:${r.pid ?? i}`, gap: 10, p: [9, 12, 9, 12], r: 16, tap: tp.on(() => openPlayer(r)), label: name,
      bg: r.me ? mix(L.accent, L.card, 0.12) : medal ? L.card : top10 ? mix(L.accent, L.card, 0.06) : L.card,
      bd: [r.me ? 2 : medal ? 1.5 : 1, r.me ? L.accent : medal ? `#8c${medal.slice(3)}` : top10 ? mix(L.accent, L.line, 0.22) : L.line] },
    medal ? colN({ w: 30, h: 30, r: 15, al: 'c', jc: 'c', g: { a: 180, s: [[0, medal], [1, darker(medal)]] } }, tx(String(i + 1), 14, '#ffffffff', { wt: 900 }))
      : tx(String(i + 1), 15, top10 ? L.accent : L.muted, { wt: 800, w: 30, ta: 'c' }),
    img(await avK(r, 40), 40, 40),
    colN({ grow: 1, gap: 2 },
      row({ gap: 5 }, fl ? img(fl, 16, 12) : null,
        tx(name, 16, r.private || r.blocked ? L.muted : L.text, { wt: 800, ln: 1 }),
        r.me ? colN({ p: [1, 6, 1, 6], r: 8, bg: L.accent, fit: true }, tx(rt('rk.you'), 11, '#ffffffff', { wt: 900 })) : null,
        lv ? colN({ p: [1, 6, 1, 6], r: 8, bg: VIOLET, fit: true }, tx(`Lv ${lv}`, 11, '#ffffffff', { wt: 900 })) : null,
        r.move ? tx(`${r.move > 0 ? '▲' : '▼'}${Math.abs(r.move)}`, 12, r.move > 0 ? '#ff2f9e44' : '#ffe5484d', { wt: 900 }) : null),
      note ? tx(note, 12, L.muted, { wt: 700, ln: 2 }) : null),
    up || down ? tx(up ? '▲' : '▼', 13, up ? L.accent : '#ffc0563a', { wt: 900 }) : null,
    row({ gap: 3, fit: true }, img(xK, 16), tx(num(r.score), 16, medal ? darker(medal, 0.8) : up ? L.accent : L.text, { wt: 900 })));
  }

  async function globalKids(tp: Taps, L: Look, rows: Row[], xK: string): Promise<N[]> {
    const out: N[] = [
      row({ gap: 8, wrap: true, k: 'metrics' }, ...METRICS.map((m) => chip(L, rt(`rk.m.${m}` as RankKey), tp.on(() => { if (metric === m) return; haptic(); metric = m; global = null; scr.paint(); void load(false); }), metric === m))),
    ];
    if (metric === 'all') out.push(row({ gap: 8, k: 'when' },
      chip(L, rt('rk.thisWeek'), tp.on(() => { if (!allTime) return; allTime = false; global = null; scr.paint(); void load(false); }), !allTime),
      chip(L, rt('rk.allTimeTab'), tp.on(() => { if (allTime) return; allTime = true; global = null; scr.paint(); void load(false); }), allTime)));
    if (!rows.length) out.push(tx(rt('rk.empty'), 14, L.muted, { wt: 600 }));
    for (let i = 0; i < rows.length; i++) out.push(await rowN(tp, L, rows[i], i, xK));
    const s = status;
    if (s && metric === 'all' && !rows.some((r) => r.me)) {
      const line = allTime ? rt('rk.youAll', { place: num(s.allPlace), n: num(s.total) }) : s.weekPlace ? rt('rk.youWeek', { place: num(s.weekPlace), n: num(s.week) }) : '';
      if (line) out.push(row({ k: 'mine', p: [12, 14, 12, 14], r: 16, bg: mix(L.accent, L.card, 0.12), bd: [2, L.accent] }, tx(line, 15, L.text, { wt: 900 })));
    }
    return out;
  }

  async function friendsKids(tp: Taps, L: Look): Promise<N[]> {
    const c = clt!, m = cl!;
    const out: N[] = [];
    const list = (chs ?? []).filter((x) => !(x.expired && !x.incoming) && !(x.over && x.claimed) && !x.waiting);
    for (const x of list) out.push(await challengeN(tp, L, x, c, m));
    const fr = friends?.friends ?? [];
    if (fr.length) {
      const picks = await Promise.all(fr.map(async (f) => {
        const name = f.name ?? rt('rk.private');
        return colN({ k: `pk:${f.pid}`, w: 84, al: 'c', gap: 4, tap: tp.on(() => f.pid && m.openChallengePicker({ pid: f.pid, name }, () => void load(true))), label: name },
          img(await avK(f, 56), 56, 56),
          tx(name, 13, L.text, { wt: 800, ln: 1, ta: 'c' }),
          f.streak ? tx(`🔥 ${f.streak}`, 12, L.muted, { wt: 800 }) : null);
      }));
      out.push(card(L, { k: 'pick' }, tx(nwt('nw.chFriend'), 17, L.text, { wt: 900 }), row({ gap: 6, wrap: true }, ...picks)));
    } else {
      out.push(card(L, { k: 'pick0' }, tx(nwt('nw.chNoFriends'), 15, L.text, { wt: 700 }),
        chip(L, nwt('nw.findFriends'), tp.on(() => { location.hash = '#/news'; }), true)));
    }
    out.push(chip(L, `${nwt('nw.seeNews')} ›`, tp.on(() => { location.hash = '#/news'; })));
    return out;
  }

  async function challengeN(tp: Taps, L: Look, x: Challenge, c: typeof import('../../i18n/challenges').clt, m: typeof import('../../ui/challenges')): Promise<N> {
    type CK = Parameters<typeof c>[0];
    const k = m.kindOf(x);
    const who = x.friend?.private ? '…' : x.friend?.name ?? '…';
    const icK = await iconArt(m.ICON[k], 22, L.accent);
    const head = row({ gap: 8 }, img(icK, 22), tx(x.goal ? `${c('tq.title')} · ${c(`cl.k.${k}` as CK)}` : c(`cl.k.${k}` as CK), 15, L.text, { wt: 900, grow: 1 }),
      tx(x.over ? c('cl.over') : x.start ? c('cl.day', { d: x.day ?? 1 }) : '', 12, L.muted, { wt: 700 }));
    const them = x.friend ? img(await avK(x.friend, 36), 36, 36) : null;
    const redo = () => void load(true);
    if (x.incoming) {
      const act = (yes: boolean) => tp.on(() => { haptic(10); void answerChallenge(x.id, yes).catch((e) => toast((e as Error).message)).then(redo); });
      return card(L, { k: `ch:${x.id}` }, head,
        row({ gap: 10 }, them, colN({ grow: 1 }, tx(c(x.goal ? 'tq.incoming' : 'cl.incoming', { name: who }), 14, L.text, { wt: 800 }),
          tx(x.goal ? c('tq.goal', { n: num(x.goal), u: m.unit(k) }) : c(`cl.d.${k}` as CK), 12, L.muted, { wt: 600 }))),
        row({ gap: 8 }, chip(L, c('cl.yes'), act(true), true), chip(L, c('cl.no'), act(false))));
    }
    if (x.asked) return card(L, { k: `ch:${x.id}` }, head, row({ gap: 10 }, them, tx(c('cl.asked', { name: who }), 13, L.muted, { wt: 700, grow: 1 })),
      chip(L, c('cl.takeBack'), tp.on(() => void cancelChallenge(x.id).catch((e) => toast((e as Error).message)).then(redo))));
    const me = x.me ?? 0, th = x.them ?? 0;
    const claim = x.over && !x.claimed ? chip(L, c('cl.open'), tp.on(() => {
      const el = document.createElement('div');
      const title = x.goal ? c('tq.title') : c(`cl.k.${k}` as CK);
      void m.openChest(title, () => claimChallenge(x), who, el, x.goal ?? 0).then(redo);
    }), true) : null;
    if (x.goal) {
      const goal = x.goal, sum = me + th;
      const line = sum >= goal ? c('tq.reached') : x.over ? c('tq.short', { n: num(sum), goal: num(goal) }) : c('tq.left', { n: num(goal - sum), u: m.unit(k) });
      return card(L, { k: `ch:${x.id}` }, head,
        row({ h: 14, r: 7, bg: alpha(L.text, 0.08), clip: true },
          me > 0 ? colN({ h: 14, bg: L.accent, pw: Math.min(1, me / goal) }) : null,
          th > 0 ? colN({ h: 14, bg: VIOLET, pw: Math.min(1, th / goal) }) : null),
        row({ gap: 8 }, tx(c('tq.you', { n: num(me) }), 12, L.accent, { wt: 800, grow: 1 }), tx(c('tq.them', { name: who, n: num(th) }), 12, VIOLET, { wt: 800 })),
        tx(`${num(sum)} / ${num(goal)} ${m.unit(k)}`, 13, L.text, { wt: 900 }),
        tx(line, 13, L.muted, { wt: 700 }), claim);
    }
    const topN = Math.max(1, me, th);
    const meK = await iconArt('user', 18, L.accent);
    const bar = (n: number, mine: boolean, face: N | null) => row({ gap: 8 }, face ?? colN({ w: 30, h: 30 }),
      row({ grow: 1, h: 12, r: 6, bg: alpha(L.text, 0.08), clip: true }, colN({ h: 12, r: 6, bg: mine ? L.accent : VIOLET, pw: Math.max(0.03, n / topN) })),
      tx(`${num(n)} ${m.unit(k)}`, 13, L.text, { wt: 900 }));
    const line = x.over ? (me > th ? c('cl.won', { name: who }) : me === th ? c('cl.tie') : c('cl.lost', { name: who }))
      : me > th ? c('cl.ahead', { n: num(me - th) }) : me === th ? c('cl.even') : c('cl.behind', { name: who, n: num(th - me) });
    return card(L, { k: `ch:${x.id}` }, head, bar(me, true, img(meK, 18)), bar(th, false, them), tx(line, 13, L.muted, { wt: 700 }), claim);
  }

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
        colN({ p: [3, 9, 3, 9], r: 99, bg: '#ff6c5ce7', fit: true }, tx(`+${n}`, 13, '#ffffffff', { wt: 800 })));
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
        info('when', '', tx('⏱', 22, L.text), rt('rk.iWhenTitle'), body(rt('rk.iWhenBody'))),
        tx(rt('rk.fair'), tok('fs-s', 'n') || 14, L.muted),
        tx(rt('rk.fairNote'), tok('fs-s', 'n') || 14, L.muted));
    }));
  }

  let loading = false, played = false;
  async function load(fresh: boolean) {
    if (loading || !account()) { scr.paint(); return; }
    loading = true;
    try {
      const st = await rankStatus(fresh).catch(() => status);
      if (st) status = st;
      if (view === 'league') {
        const lg = await rankLeague(fresh).catch(() => league);
        if (lg) { league = lg; if (!lg.waiting && fresh) void scheduleLeagueNote(lg.players); }
      } else if (view === 'global') {
        global = await rankGlobal(metric === 'all' && allTime, metric, fresh).catch(() => global);
      } else {
        const [a, b, m, c] = await Promise.all([myChallenges(fresh).catch(() => chs ?? []), myFriends(fresh).catch(() => friends), import('../../ui/challenges'), import('../../i18n/challenges')]);
        chs = a; friends = b; cl = m; clt = c.clt;
      }
    } finally { loading = false; }
    scr.paint();
    if (status && fresh) void import('../../ui/levelUp').then((m) => m.maybeLevelUp(status!.total));
    if (!played && status && league && fresh) { played = true; void moments(status, league); }
  }
  async function moments(s: Status, lg: League) {
    const m = rankMoments(s, lg);
    if (!m.week && !m.passed.length) return;
    await new Promise((r) => setTimeout(r, 300));
    if (!root.isConnected || document.querySelector('dialog[open], .cel')) return;
    const { playRankMoments } = await import('../../ui/rankMoment');
    takeRankMoments(s, lg);
    await playRankMoments(m, { s, players: lg.players });
  }

  const scr = surface('ranks', root, build, ['theme-changed', 'notifs-changed', 'my-look']);
  void (async () => { await load(false); void load(true); })();
  // While on screen: a quiet look every 12 s; only a change repaints.
  const poll = window.setInterval(() => {
    if (document.hidden || !root.isConnected || root.classList.contains('screen-kept')) return;
    void refreshCached((k) => k === 'status' || k === 'league' || k.startsWith('global') || k === 'challenges').then((changed) => { if (changed) void load(false); });
  }, 12_000);
  const onCache = () => void load(false);
  addEventListener('rank-cache', onCache);
  let who = account()?.id ?? null;
  const off = onAccount((a) => { if ((a?.id ?? null) === who) return; who = a?.id ?? null; status = league = null; global = chs = null; friends = null; void load(true); });
  setTimeout(() => void import('../../together/ranks').then((m) => m.friendMoments()), 2200);
  return () => { clearInterval(poll); removeEventListener('rank-cache', onCache); off(); scr.gone(); };
}
export { look };
