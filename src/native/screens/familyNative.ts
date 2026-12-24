// Family (13 and up; docs/family-server.md, src/together/fam.ts), drawn by the phone from the state it keeps: not in a
// family (make one, join one), the board (everyone standing together, each one's week, a cheer a tap away) and a member's
// own page. What it never does: rank the family, or say what someone missed. Making, joining and sharing are in
// familyFlows.ts, cheers and goals in familyCheer.ts, recitations in familyRecite.ts, the week's report in familyReport.ts.
import { colN, row, safe, type N } from '../nativeUi';
import { alpha, drawn, iconArt, img, surface, svgArt, SEP, tx, type Built, type Look, type Screen, type Taps } from './base';
import { overlay } from './overlay';
import {
  box, disc, dockOf, GO, good, groupBand, lineOf, footOf, gearArt, mainBtn, newsRow, objArt, part, personRow, pillN, plainBtn, rowsBox, say, SIDE, tickArt, upper, VIOLET, warmGroup,
  weekPills, type Stander,
} from './peopleParts';
import { account, onAccount } from '../../cloud/auth';
import { famGoalSet, familyOn, famKept, famKeptAt, famKeptRecordings, famKeptReports, famErrorKey, famRecordings, famReports, refreshFam, type FamGoal, type FamMember, type FamState } from '../../together/fam';
import { flame } from '../../ui/flame';
import { FOLK } from '../../ui/pathFolk';
import { DEFAULT, encode } from '../../ui/figure';
import { myFigureCode } from '../../ui/nowArt';
import { loadMeta, type SurahMeta } from '../../data/quran';
import { weekFriday } from '../../data/rankDay';
import { haptic, toast } from '../../ui/dom';
import { locale, surahName, t } from '../../i18n';
import { fyt, type FamKey } from '../../i18n/family';

const WHITE = '#ffffffff';
export const PLACES = 6;
export const GHOST = FOLK[1][0], GHOST2 = encode({ ...DEFAULT, hold: 0 });
const mine = () => myFigureCode() ?? encode({ ...DEFAULT, hold: 0 });
export const firstName = (s: string) => s.trim().split(/\s+/)[0] || s;
/** Everyone but the user, in the order they stand (the ones who share first). */
export const othersOf = (st: FamState) => st.members.filter((m) => !m.me).sort((a, b) => Number(b.share) - Number(a.share) || (b.streak ?? 0) - (a.streak ?? 0));
/** Places in the band: everyone, and the empty ones an organiser can fill. */
const placesOf = (st: FamState, others = othersOf(st)) => { const org = st.me.role === 'organiser'; return 1 + others.length + Number(org && PLACES > st.members.length) + Number(org && !others.length); };
/** The page's people drawn ahead, in a quiet moment on Me (familyCard.ts). */
export function warmHome(st: FamState) {
  const others = othersOf(st);
  warmGroup(others.map((m) => m.figure), placesOf(st, others), innerWidth);
  for (const m of others) void disc({ id: m.mid, name: m.name, code: m.figure }, 52);
}
export const memberOf = (st: FamState | null | undefined, mid: string) => st?.members.find((m) => m.mid === mid);
export const failed = (e: unknown) => toast(fyt(famErrorKey(e) as FamKey));

/** The arches behind the family: a home's arcade, in the band's own colour. */
const arches = (W: number, H: number, c: string) => {
  const w = W / 3, y = H - 40, a = (i: number) => { const x = i * w + 10, r = (w - 20) / 2; return `<path d="M${x} ${y}V${y - 96}Q${x} ${y - 96 - r * 0.9} ${x + r} ${y - 112 - r}Q${x + 2 * r} ${y - 96 - r * 0.9} ${x + 2 * r} ${y - 96}V${y}Z" fill="${c}"/>`; };
  return a(0) + a(1) + a(2);
};
export const archBack = (W: number, H: number) => svgArt(`fam-arch:${W}:${H}`, arches(W, H, 'rgba(255,255,255,.09)'), W, H, WHITE, `0 0 ${W} ${H}`);
export const flameK = (n: number, size = 18) => drawn(`fam-fl:${n > 0 ? 2 : 0}:${size}`, () => { const f = flame(n > 0 ? 2 : 0, size, true); f.querySelector('.fl-smoke')?.remove(); return f; }, size, size);
/** The band's own top bar: back, the family's name, what is at the end. White on the band's colour. */
export async function bandBar(tp: Taps, title: string, back: () => void, end: N | null = null, c = VIOLET[0]): Promise<N> {
  const k = await iconArt('back', 26, WHITE);
  return row({ bg: c, p: [safe().t + 4, 6, 4, 6], gap: 2, al: 'c' },
    colN({ w: 46, h: 46, r: 23, al: 'c', jc: 'c', fit: true, tap: tp.on(back), label: t('common.back') }, img(k, 26)),
    tx(title, 20, WHITE, { wt: 900, grow: 1, ln: 1 }), end ?? colN({ w: 46, h: 46, fit: true }));
}
export const weekNames = () => {
  const wk = new Intl.DateTimeFormat(locale(), { weekday: 'narrow' }), lg = new Intl.DateTimeFormat(locale(), { weekday: 'short' });
  const d = (i: number) => new Date(2026, 0, 3 + i); // 3 Jan 2026 is a Saturday
  const n = Array.from({ length: 7 }, (_, i) => wk.format(d(i)));
  // One letter where it tells the days apart, else two (S M T W T F S reads twice the same).
  return new Set(n).size === 7 ? n : Array.from({ length: 7 }, (_, i) => [...lg.format(d(i))].slice(0, /[A-Za-z]/.test(n[0]) ? 2 : 9).join(''));
};
export const goalText = (g: Pick<FamGoal, 'kind' | 'target' | 'due'>, meta: SurahMeta[] | null) => g.kind === 'surah'
  ? fyt('fy.gSurah', { surah: meta?.[g.target - 1] ? surahName(meta[g.target - 1]) : String(g.target) })
  : fyt(g.kind === 'pages' ? 'fy.gPages' : g.due.slice(0, 10) > weekFriday() ? 'fy.gDaysNext' : 'fy.gDays', { n: g.target });
/** The day by its name; one further off than this week with its date too ("Friday" would be read as the next one). */
export const dayName = (iso: string) => { const d = new Date(`${iso.slice(0, 10)}T12:00:00`); return d.toLocaleDateString(locale(), d.getTime() - Date.now() < 6.5 * 864e5 ? { weekday: 'long' } : { weekday: 'long', day: 'numeric', month: 'short' }); };

/** A member's one line: good news only, the newest first. */
function lineFor(m: FamMember): { line: string; good: boolean; flame: boolean } {
  if (!m.share) return { line: fyt('fy.notSharing'), good: false, flame: false };
  if (m.today) return { line: fyt('fy.today'), good: true, flame: false };
  const n = [...(m.days ?? 0).toString(2)].filter((x) => x === '1').length;
  if (n) return { line: fyt('fy.nDays', { n }), good: false, flame: false };
  if (m.streak) return { line: fyt('fy.streak', { n: m.streak }), good: false, flame: true };
  return { line: fyt('fy.newWeek'), good: false, flame: false };
}

let metaP: SurahMeta[] | null = null;
export const metaKept = () => metaP;
export const needMeta = async () => (metaP ??= await loadMeta().catch(() => null));

export function mount(root: HTMLElement): () => void {
  if (!familyOn()) { setTimeout(() => { if (location.hash === '#/me/family') location.replace('#/me'); }, 0); return () => {}; }
  let err = '', asked = false;
  const again = () => {
    err = '';
    if (!account()) { scr.paint(); return; }
    void refreshFam().catch((e) => { err = famErrorKey(e); }).finally(() => { asked = true; scr.paint(); });
    void famRecordings().then(() => scr.paint()).catch(() => {});
    void famReports().then(() => scr.paint()).catch(() => {});
  };
  const leave = () => { if (history.length > 1) history.back(); else location.hash = '#/me'; };

  async function build(tp: Taps, L: Look): Promise<Built> {
    await needMeta();
    const st = account() ? famKept() : null;
    if (st) return board(tp, L, st, leave, err);
    if (account() && st === undefined && !asked) return opening(tp, L, leave);
    if (account() && st === undefined) return lost(tp, L, leave, again, err);
    return intro(tp, L, leave);
  }
  const scr = home = surface('family', root, build, ['fam-changed', 'theme-changed', 'my-look', 'journey-changed', 'online', 'offline', 'fam-play']);
  const offA = onAccount(() => again());
  // Where a notification or the bell leads (`famOpen`, notifText.ts and famNotes.ts), else the cheers waiting, once the
  // board is up (one page, the newest first, the rest counted).
  const open = () => {
    const to = sessionStorage.getItem('famOpen') ?? '', [what, id] = to.split(':');
    if (to) sessionStorage.removeItem('famOpen');
    if (what === 'join') return void import('./familyFlows').then((m) => m.openInvite(id ?? ''));
    if (!account() || !famKept()) return;
    if (what === 'member' && memberOf(famKept(), id)) return void openMember(id);
    if (what === 'album') return void import('./familyRecite').then((m) => m.openAlbum());
    if (what === 'report') return void import('./familyReport').then((m) => m.openReport());
    void import('./familyCheer').then((m) => m.showWaiting(what === 'cheer' ? Number(id) : undefined)).catch(() => {});
    void import('./familyFlows').then((m) => m.resumeInvite()).catch(() => {});
  };
  const w = window.setTimeout(open, sessionStorage.getItem('famOpen') ? 250 : 900);
  const stale = () => { if (!document.hidden && Date.now() - famKeptAt() > 60_000) again(); };
  document.addEventListener('visibilitychange', stale);
  return () => { clearTimeout(w); offA(); document.removeEventListener('visibilitychange', stale); void import('./familyRecite').then((m) => m.stopPlay()).catch(() => {}); if (home === scr) home = null; scr.gone(); };
}

// ---------- not in a family ----------

const bandH = 232;
/** The Family tab's own screen, while it is open. */
let home: Screen | null = null;
async function people(tp: Taps, L: Look, list: Stander[], W: number, H = bandH) { return groupBand(tp, L, list, { W, H, c: VIOLET, ghost: GHOST, back: await archBack(W, H), id: 'fam-me', pg: () => ({ actor: (id) => home?.actor(id) }) }); }

async function opening(tp: Taps, L: Look, leave: () => void): Promise<Built> {
  return { top: await bandBar(tp, fyt('fy.title'), leave), bg: L.bg, body: colN({ gap: 0 }, await people(tp, L, [{ id: 'me', code: mine(), me: true }], innerWidth)) };
}
async function lost(tp: Taps, L: Look, leave: () => void, again: () => void, err: string): Promise<Built> {
  return { ...(await opening(tp, L, leave)), body: colN({ gap: 0 }, await people(tp, L, [{ id: 'me', code: mine(), me: true }], innerWidth),
    colN({ p: [28, 24, 0, 24], gap: 8 }, tx(fyt('fy.loadErr'), 22, L.text, { wt: 900, ta: 'c' }), tx(fyt(err === 'fy.e.net' ? 'fy.e.net' : 'fy.e.other'), 16, L.muted, { wt: 700, ta: 'c' }))),
  dock: dockOf(L, mainBtn(fyt('fy.retry'), tp.on(say(again)))) };
}
async function intro(tp: Taps, L: Look, leave: () => void): Promise<Built> {
  const flows = () => import('./familyFlows');
  const make = tp.on(say(() => void flows().then((m) => m.create()))), join = tp.on(say(() => void flows().then((m) => m.join())));
  const [goalK, heartK, micK] = await Promise.all(['goal', 'heart', 'mic'].map((k) => objArt(k, 34)));
  const point = (k: string, ic: string, s: string) => row({ k, gap: 14, al: 'c' }, img(ic, 34), tx(s, 16, L.text, { wt: 700, grow: 1, lh: 22 }));
  return { top: await bandBar(tp, '', leave), bg: L.bg,
    body: colN({ gap: 0, p: [0, 0, 24, 0] },
      await people(tp, L, [{ id: 'me', code: mine(), me: true }, { id: 'a', code: GHOST, add: true, tap: make, label: fyt('fy.make') }, { id: 'b', code: GHOST2, add: true, tap: make, label: fyt('fy.make') }], innerWidth, 252),
      colN({ p: [24, 24, 0, 24], gap: 18 },
        colN({ gap: 6 }, tx(fyt('fy.introTitle'), 26, L.text, { wt: 900, ta: 'c' }), tx(fyt('fy.introAge'), 15, L.muted, { wt: 700, ta: 'c' })),
        colN({ gap: 14, p: [4, 0, 0, 0] }, point('1', heartK, fyt('fy.pt1')), point('2', micK, fyt('fy.pt2')), point('3', goalK, fyt('fy.pt3'))))),
    dock: dockOf(L, mainBtn(fyt('fy.make'), make), plainBtn(L, fyt('fy.join'), join)) };
}

// ---------- the board ----------

async function board(tp: Taps, L: Look, st: FamState, leave: () => void, err: string): Promise<Built> {
  const W = innerWidth, meta = metaKept(), me = memberOf(st, st.me.mid), org = st.me.role === 'organiser';
  const others = othersOf(st);
  const alone = !others.length, left = PLACES - st.members.length;
  const cheerM = () => import('./familyCheer'), flows = () => import('./familyFlows');
  const invite = tp.on(say(() => void flows().then((m) => m.invite())));
  const [gearK, heartK, fl, plusK, chevK] = await Promise.all([gearArt(26), objArt('heart', 28), flameK(1), iconArt('plus', 24, L.muted), iconArt('right', 20, L.muted)]);
  const gear = colN({ w: 46, h: 46, r: 23, al: 'c', jc: 'c', fit: true, tap: tp.on(say(() => void flows().then((m) => m.settings()))), label: fyt('fy.settings') }, img(gearK, 26));

  const stand: Stander[] = [{ id: st.me.mid, code: mine(), me: true, tap: tp.on(say(() => openMember(st.me.mid))), label: fyt('fy.you') },
    ...others.map((m): Stander => ({ id: m.mid, code: m.figure, name: firstName(m.name), tap: tp.on(say(() => openMember(m.mid))), label: m.name })),
    ...(org && left > 0 ? [{ id: 'add', code: others.length % 2 ? GHOST2 : GHOST, add: true, tap: invite, label: fyt('fy.invite') }] : []),
    ...(org && alone ? [{ id: 'add2', code: GHOST2, add: true, tap: invite, label: fyt('fy.invite') }] : [])];

  const person = async (m: FamMember): Promise<N> => {
    const l = lineFor(m);
    return personRow(L, { id: m.mid, name: m.me ? firstName(account()?.name ?? m.name) : m.name, code: m.me ? mine() : m.figure, tag: m.me ? fyt('fy.you') : undefined, line: l.line, lineC: l.good ? good(L) : undefined,
      icon: l.flame ? fl : undefined, days: m.share ? m.days ?? 0 : null,
      tap: tp.on(say(() => openMember(m.mid))),
      act: m.me ? null : { icon: heartK, label: fyt('fy.cheerFor', { name: firstName(m.name) }), tap: tp.on(say(() => void cheerM().then((x) => x.openCheer(m.mid)))) } });
  };
  const rows = await Promise.all([...(me ? [me] : []), ...others].map(person));
  if (org && left > 0) rows.push(row({ k: 'inv', gap: 12, al: 'c', p: [12, 14, 12, 12], minH: 66, tap: invite, label: fyt('fy.invite') },
    colN({ w: 52, h: 52, r: 26, al: 'c', jc: 'c', fit: true, bg: alpha(L.text, L.dark ? 0.08 : 0.05) }, img(plusK, 24)),
    colN({ grow: 1, gap: 1 }, tx(fyt('fy.empty'), 17, L.text, { wt: 900, ln: 1 }), tx(fyt('fy.emptySub', { n: left }), 14, L.muted, { wt: 700, ln: 1 })), img(chevK, 20)));

  const nToday = st.members.filter((m) => m.today).length;
  const offer = st.goals.find((g) => g.member === st.me.mid && g.state === 'offered');
  const waiting = st.cheers.some((c) => !c.seen);
  const rep = (famKeptReports() ?? []).find((r) => !r.read);
  const recs = famKeptRecordings() ?? [];
  const { recRow } = await import('./familyRecite');
  // One line of news over the people, so they are always on the first screen; any more news waits under them.
  const news: N[] = [];
  if (waiting) news.push(await newsRow(L, { k: 'wait', icon: await objArt('heart', 32), text: fyt('fy.waiting'), tap: tp.on(say(() => void cheerM().then((m) => m.showWaiting()))) }));
  if (rep) news.push(await newsRow(L, { k: 'rep', icon: await objArt('report', 32), text: fyt('fy.repReady'), c: VIOLET, tap: tp.on(say(() => void import('./familyReport').then((m) => m.openReport(rep.week)))) }));
  if (offer) news.push(await newsRow(L, { k: 'offer', icon: await objArt('goal', 32), over: fyt('fy.goalFrom', { name: firstName(memberOf(st, offer.set_by)?.name ?? '') }), text: goalText(offer, meta), tap: tp.on(say(() => void cheerM().then((m) => m.openOffer(offer.id)))) }));
  if (!st.me.share) news.push(await newsRow(L, { k: 'mine', icon: await objArt('eye', 32), text: fyt('fy.youOff'), tap: tp.on(say(() => void flows().then((m) => m.shareChoice()))) }));
  const [first, ...more] = news;
  const offline = navigator.onLine === false || err === 'fy.e.net';

  return { top: await bandBar(tp, st.family.name, leave, gear), bg: L.bg,
    body: colN({ gap: 0, p: [0, 0, 28, 0] },
      await people(tp, L, stand, W),
      offline ? row({ k: 'off', p: [10, SIDE, 10, SIDE], jc: 'c', bg: alpha(L.text, L.dark ? 0.08 : 0.05) }, tx(fyt('fy.offline'), 14, L.muted, { wt: 700, ta: 'c' })) : null,
      first ? colN({ k: 'news', p: [14, SIDE, 0, SIDE] }, first) : null,
      part(L, 'who', fyt('fy.ourFamily'), nToday ? tx(fyt('fy.nToday', { n: nToday }), 14, good(L), { wt: 800, ln: 1, fit: true }) : null, rowsBox(L, 'people', rows)),
      more.length ? colN({ k: 'more', p: [20, SIDE, 0, SIDE], gap: 12 }, ...more) : null,
      recs.length ? part(L, 'recs', fyt('fy.album'), recs.length > 3 ? seeAll(tp, L, () => void import('./familyRecite').then((m) => m.openAlbum())) : null,
        rowsBox(L, 'reclist', await Promise.all(recs.slice(0, 3).map((r) => recRow(tp, L, st, r, meta))))) : null),
    dock: dockOf(L, alone && org ? mainBtn(fyt('fy.inviteBtn'), invite) : mainBtn(fyt('fy.recite'), tp.on(say(() => void import('./familyRecite').then((m) => m.openRecite()))))) };
}
export const seeAll = (tp: Taps, L: Look, f: () => void): N => row({ h: 32, p: [0, 2, 0, 8], al: 'c', fit: true, tap: tp.on(say(f)), label: fyt('fy.seeAll') }, tx(upper(fyt('fy.seeAll')), 14, L.dark ? '#ff5cc8ff' : '#ff1482bd', { wt: 900, ls: 0.6, ln: 1 }));

/** A goal someone set for you, waiting for your yes: theirs to offer, yours to take or leave. */
async function offerCard(tp: Taps, L: Look, st: FamState, g: FamGoal, meta: SurahMeta[] | null): Promise<N> {
  const by = memberOf(st, g.set_by), k = await objArt('goal', 44);
  const set = (s: 'accepted' | 'declined') => () => { void famGoalSet(g.id, s).catch(failed); };
  return box(L, { gap: 14 },
    row({ gap: 12, al: 'c' }, img(k, 44), colN({ grow: 1, gap: 2 }, tx(fyt('fy.goalFrom', { name: firstName(by?.name ?? '') }), 14, L.muted, { wt: 800 }), tx(goalText(g, meta), 18, L.text, { wt: 900 }),
      g.promise ? tx(fyt('fy.promised', { text: g.promise }), 15, L.muted, { wt: 700 }) : null, tx(fyt('fy.byDay', { day: dayName(g.due) }), 15, L.muted, { wt: 700 }))),
    row({ gap: 10 }, plainBtn(L, fyt('fy.decline'), tp.on(say(set('declined'))), { grow: 1, k: 'no' }), mainBtn(fyt('fy.accept'), tp.on(say(set('accepted'))), { grow: 1, k: 'yes' })));
}

// ---------- a member's page ----------

export function openMember(mid: string) {
  const pg = overlay('fam-member', async (tp, L, close): Promise<Built> => {
    const st = famKept(), m = memberOf(st, mid), W = innerWidth, meta = await needMeta();
    if (!st || !m) return { body: colN({}), bg: L.bg };
    const cheerM = () => import('./familyCheer');
    const code = m.me ? mine() : m.figure, n1 = m.me ? firstName(account()?.name ?? m.name) : firstName(m.name);
    const [tick, fl, heartK, duaK, goalK, shareK] = await Promise.all([tickArt(20), flameK(m.streak ?? 0), objArt('heart', 30), objArt('dua', 30), objArt('goal', 30), objArt('lock', 40)]);
    const g = st.goals.find((x) => x.member === mid && (x.state === 'accepted' || x.state === 'offered' || x.state === 'done'));
    const recs = (famKeptRecordings() ?? []).filter((r) => r.mid === mid);
    const { recRow } = await import('./familyRecite');
    const H = 214;
    const band = await groupBand(tp, L, [{ id: m.mid, code, name: n1, me: !!code }], { W, H, c: VIOLET, ghost: GHOST, back: await archBack(W, H), id: 'fam-one', pg: () => pg });
    const act = (k: string, ic: string, text: string, tap: () => void, main = false) => colN({ k, grow: 1, h: 72, r: 16, gap: 3, al: 'c', jc: 'c', tap: tp.on(say(tap)), label: text,
      ...(main ? { bg: GO[0], edge: [4, GO[1]] as [number, string] } : { bg: L.card, bd: [2, lineOf(L)] as [number, string], edge: [4, footOf(L)] as [number, string] }) }, img(ic, 30), tx(upper(text), 13, main ? WHITE : L.text, { wt: 900, ls: 0.4, ln: 1, ta: 'c' }));
    return { top: await bandBar(tp, '', () => close()), bg: L.bg,
      body: colN({ gap: 0, p: [0, 0, 28, 0] }, band,
        colN({ k: 'id', p: [18, SIDE, 0, SIDE], gap: 6 },
          row({ gap: 8, al: 'c' }, tx(m.me ? account()?.name ?? m.name : m.name, 26, L.text, { wt: 900, ln: 1, fit: true }), m.me ? pillN(fyt('fy.you'), L.muted, alpha(L.text, L.dark ? 0.1 : 0.06)) : null),
          m.share ? row({ gap: 5, al: 'c' }, ...(m.streak ? [img(fl, 20), tx(fyt('fy.streak', { n: m.streak }), 16, L.muted, { wt: 800, fit: true })] : []),
            m.today ? tx(m.streak ? `${SEP()}${fyt('fy.today')}`.replace(/^\s/, ' ') : fyt('fy.today'), 16, good(L), { wt: 800, ln: 1 }) : m.streak ? null : tx(fyt('fy.newWeek'), 16, L.muted, { wt: 700, ln: 1 }))
            : tx(m.role === 'organiser' ? fyt('fy.organiser') : fyt('fy.notSharing'), 16, L.muted, { wt: 700 })),
        m.share ? part(L, 'week', fyt('fy.thisWeek'), null, box(L, { p: [14, 12, 12, 12] }, weekPills(L, m.days ?? 0, weekNames(), tick)))
          : colN({ k: 'quiet', p: [20, SIDE, 0, SIDE] }, box(L, {}, row({ gap: 12, al: 'c' }, img(shareK, 40), tx(m.me ? fyt('fy.youOffSub') : fyt('fy.theirOff', { name: n1 }), 16, L.text, { wt: 700, grow: 1, lh: 22 })),
            m.me ? plainBtn(L, fyt('fy.shareBtn'), tp.on(say(() => void import('./familyFlows').then((x) => x.shareChoice()))), { c: L.dark ? '#ff5cc8ff' : '#ff1482bd' }) : null)),
        g ? part(L, 'goal', m.me ? fyt('fy.goalYours') : fyt('fy.goalTheirs', { name: n1 }), null, g.state === 'offered' && m.me ? await offerCard(tp, L, st, g, meta) : goalCard(tp, L, st, g, meta, m.me, n1, goalK, tick)) : null,
        recs.length ? part(L, 'recs', fyt('fy.recitations'), null, rowsBox(L, 'rl', await Promise.all(recs.slice(0, 8).map((r) => recRow(tp, L, st, r, meta, true))))) : null),
      dock: m.me ? dockOf(L, mainBtn(fyt('fy.recite'), tp.on(say(() => void import('./familyRecite').then((x) => x.openRecite())))))
        : dockOf(L, row({ gap: 10 }, act('c', heartK, fyt('fy.cheer'), () => void cheerM().then((x) => x.openCheer(mid)), true),
          act('d', duaK, fyt('fy.dua'), () => void cheerM().then((x) => x.openCheer(mid, 'dua'))),
          g && g.state !== 'done' ? null : act('g', goalK, fyt('fy.goal'), () => void cheerM().then((x) => x.openGoal(mid))))) };
  }, { events: ['fam-changed', 'theme-changed', 'fam-play', 'online', 'offline'] });
  return pg;
}

function goalCard(tp: Taps, L: Look, st: FamState, g: FamGoal, meta: SurahMeta[] | null, me: boolean, name: string, goalK: string, tick: string): N {
  const done = g.state === 'done', by = memberOf(st, g.set_by);
  const sub = done ? fyt('fy.goalDone') : g.state === 'offered' ? fyt('fy.goalOffered', { name }) : fyt('fy.byDay', { day: dayName(g.due) });
  return box(L, {}, row({ gap: 12, al: 'c' }, done ? colN({ w: 40, h: 40, r: 20, al: 'c', jc: 'c', fit: true, bg: GO[0] }, img(tick, 24)) : img(goalK, 40),
    colN({ grow: 1, gap: 2 }, tx(goalText(g, meta), 18, L.text, { wt: 900 }), tx(sub, 15, done ? good(L) : L.muted, { wt: 700 }),
      g.promise ? tx(fyt('fy.promised', { text: g.promise }), 15, L.muted, { wt: 700 }) : null,
      by && !by.me && me ? tx(fyt('fy.from', { name: firstName(by.name) }), 14, L.muted, { wt: 700 }) : null)),
  // A surah or pages are the learner's own word; days count themselves (docs/family-server.md).
  me && g.state === 'accepted' && g.kind !== 'days' ? plainBtn(L, fyt('fy.markDone'), tp.on(() => { haptic(12); void famGoalSet(g.id, 'done').catch(failed); })) : null);
}
