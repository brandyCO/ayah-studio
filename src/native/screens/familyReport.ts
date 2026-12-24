// Family (13 and up): the week's report, made on Friday after Maghrib from what each person shares. For everyone in it,
// the same for all: what each one learned, never what was missed, nobody ranked (they stand in the order they joined).
// A quiet week is said gently, with three ideas that help, to the others only (docs/family-server.md).
import { colN, row, type N } from '../nativeUi';
import { alpha, iconArt, img, SEP, svgArt, tx, type Built, type Look, type Taps } from './base';
import { overlay } from './overlay';
import { box, disc, footOf, GO, good, lineOf, objArt, part, pillN, rowsBox, say, SIDE, tickArt, upper, VIOLET, weekPills } from './peopleParts';
import { bandBar, firstName, flameK, goalText, memberOf, needMeta, weekNames } from './familyNative';
import { lengthText, playRow, recTitle, stopPlay } from './familyRecite';
import { famKept, famKeptRecordings, famKeptReports, famReportRead, famReports, type FamReportMember } from '../../together/fam';
import type { SurahMeta } from '../../data/quran';
import { locale, surahName } from '../../i18n';
import { fyt } from '../../i18n/family';

const WHITE = '#ffffffff';
const range = (week: string, last: string) => {
  const f = new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'long' });
  const d = (s: string) => new Date(`${s.slice(0, 10)}T12:00:00`);
  try { return f.formatRange(d(week), d(last)); } catch { return `${f.format(d(week))} – ${f.format(d(last))}`; }
};
/** Which days were learned: the server's mask when it sends one, else as many as it says (from the week's start). */
const bits = (n: number) => { let c = 0; for (let i = 0; i < 7; i++) if (n & (1 << i)) c++; return c; };
const names = (list: number[], meta: SurahMeta[] | null) => new Intl.ListFormat(locale(), { type: 'conjunction' }).format(list.map((n) => (meta?.[n - 1] ? surahName(meta[n - 1]) : String(n))));

async function memberCard(tp: Taps, L: Look, m: FamReportMember, meta: SurahMeta[] | null, live: boolean): Promise<N> {
  const st = famKept(), now = memberOf(st, m.mid), me = !!now?.me, n1 = me ? fyt('fy.you') : firstName(m.name), W = innerWidth - 2 * SIDE - 32;
  const [d, fl, tick, heartK, duaK, goalK] = await Promise.all([disc({ id: m.mid, name: m.name, code: m.figure }, 56), flameK(m.streak ?? 0, 24), tickArt(20), objArt('heart', 26), objArt('dua', 26), objArt('goal', 26)]);
  const quiet = m.state === 'quiet' || m.state === 'stopped', word = m.state === 'first' ? fyt('fy.stFirst') : m.state === 'stopped' ? fyt('fy.stStopped') : m.state === 'quiet' ? fyt('fy.stQuiet') : '';
  const did = [m.lessons ? fyt('fy.repLessons', { n: m.lessons }) : '', m.pages ? fyt('fy.repPages', { n: m.pages }) : '', m.minutes ? fyt('fy.repMinutes', { n: m.minutes }) : ''].filter(Boolean);
  const fresh = m.note?.new ?? [], juz = Math.min(JUZ_AMMA, m.note?.juzAmma ?? 0), rec = m.recording && (famKeptRecordings() ?? []).find((r) => r.id === m.recording!.id);
  const act = (k: string, ic: string, text: string, tap: () => void, main = false) => colN({ k, grow: 1, h: 66, r: 14, gap: 3, al: 'c', jc: 'c', tap: tp.on(say(tap)), label: `${text}. ${n1}`,
    ...(main ? { bg: GO[0], edge: [4, GO[1]] as [number, string] } : { bg: L.card, bd: [2, lineOf(L)] as [number, string], edge: [4, footOf(L)] as [number, string] }) }, img(ic, 26), tx(upper(text), 12, main ? WHITE : L.text, { wt: 900, ls: 0.3, ln: 1, ta: 'c' }));
  const cheerM = () => import('./familyCheer');
  // What was learned and what was memorised, side by side; only the one there is when there is one.
  const tile = (k: string, head: string, isNew: boolean, ...kids: (N | null)[]) => colN({ k, grow: 1, r: 14, p: [11, 12, 12, 12], gap: 4, bg: alpha(L.text, L.dark ? 0.07 : 0.045) },
    tx(upper(head), 12, L.muted, { wt: 900, ls: 0.4, ln: 1, lh: 20 }), ...kids,
    // On the tile's corner, never beside its name: on a narrow phone the name was cut for it.
    isNew ? colN({ k: 'new', abs: [-9, 10, null, null], fit: true }, pillN(fyt('fy.alNew'), '#ff5a3d00', '#ffffc800')) : null);
  const learned = did.length ? tile('t1', fyt('fy.tLearned'), false, tx(did[0], 17, L.text, { wt: 900, lh: 22 }), ...did.slice(1).map((x) => tx(x, 14, L.muted, { wt: 700, lh: 19 }))) : null;
  const kept = fresh.length || juz ? tile('t2', fyt('fy.tKept'), !!fresh.length, fresh.length ? tx(names(fresh.slice(0, 2), meta), 17, L.text, { wt: 900, lh: 22 }) : null,
    juz ? tx(fyt('fy.juzBar', { n: juz, of: JUZ_AMMA }), fresh.length ? 14 : 16, fresh.length ? L.muted : L.text, { wt: fresh.length ? 700 : 900, lh: fresh.length ? 19 : 21 }) : null,
    juz ? row({ h: 7, r: 4, bg: L.dark ? alpha(L.text, 0.14) : L.line, clip: true, gap: 0 }, colN({ grow: juz, h: 7, r: 4, bg: '#ffffc800' }), juz < JUZ_AMMA ? colN({ grow: JUZ_AMMA - juz, h: 7 }) : null) : null) : null;
  return colN({ k: `m${m.mid}`, p: [14, SIDE, 0, SIDE] }, box(L, { gap: 14, p: [14, 14, 16, 14] },
    row({ gap: 12, al: 'c' }, d, colN({ grow: 1, gap: 2 }, row({ gap: 7, al: 'c' }, tx(m.name, 20, L.text, { wt: 900, ln: 1, fit: true }), me ? pillN(fyt('fy.you'), L.muted, alpha(L.text, L.dark ? 0.1 : 0.06)) : null), word ? tx(word, 15, L.muted, { wt: 700 }) : null),
      m.streak ? colN({ fit: true, al: 'e', gap: 0 }, row({ gap: 4, al: 'c', fit: true }, img(fl, 24), tx(String(m.streak), 22, L.text, { wt: 900, fit: true })), tx(fyt('fy.dayStreak', { n: m.streak }), 12, L.muted, { wt: 800, ln: 1, fit: true })) : null),
    m.days || !quiet ? weekPills(L, m.days, weekNames(), tick) : null,
    learned || kept ? row({ k: 'did', gap: 10, al: 's' }, learned, kept) : null,
    m.goal ? row({ k: 'goal', gap: 9, al: 'c' }, img(goalK, 24), tx([goalText(m.goal, meta), m.goal.state === 'done' ? fyt('fy.goalDone') : ''].filter(Boolean).join(SEP()), 16, m.goal.state === 'done' ? good(L) : L.text, { wt: 800, grow: 1 })) : null,
    rec ? await playRow(tp, L, rec, recTitle(rec, meta), lengthText(rec.secs), W) : null,
    !me && live && now ? row({ gap: 8 }, act('c', heartK, fyt('fy.cheer'), () => void cheerM().then((x) => x.openCheer(m.mid)), true), act('d', duaK, fyt('fy.dua'), () => void cheerM().then((x) => x.openCheer(m.mid, 'dua'))),
      st?.goals.some((g) => g.member === m.mid && (g.state === 'offered' || g.state === 'accepted')) ? null : act('g', goalK, fyt('fy.goal'), () => void cheerM().then((x) => x.openGoal(m.mid)))) : null));
}
/** The surahs of Juz 'Amma (78 to 114). */
const JUZ_AMMA = 37;

export function openReport(week?: string) {
  let at = week ?? famKeptReports()?.[0]?.week ?? '';
  const pg = overlay('fam-rep', async (tp, L, close): Promise<Built> => {
    const list = famKeptReports() ?? [], i = Math.max(0, list.findIndex((r) => r.week === at)), r = list[i], meta = await needMeta();
    const [starK, prevK, nextK] = await Promise.all([objArt('report', 76), iconArt('back', 24, WHITE), svgArt('fam-next', `<path d="${document.documentElement.dir === 'rtl' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`, 24, 24, WHITE)]);
    if (!r) return { top: await bandBar(tp, '', () => close(), null), bg: L.bg, body: colN({ p: [80, 28, 0, 28], gap: 16, al: 'c' }, img(starK, 76), tx(fyt('fy.noReport'), 21, L.text, { wt: 900, ta: 'c', lh: 28 })) };
    if (!r.read) { r.read = true; famReportRead(r.week); }
    const ms = r.body.members, days = ms.reduce((n, m) => n + bits(m.days), 0), quiet = ms.filter((m) => m.state === 'quiet' || m.state === 'stopped').find((m) => !memberOf(famKept(), m.mid)?.me);
    const go = (j: number) => tp.on(say(() => { at = list[j].week; stopPlay(); pg.paint(); }));
    const nav = (k: string, ic: string, j: number, label: string): N => colN({ k, w: 46, h: 46, r: 23, al: 'c', jc: 'c', fit: true, ...(list[j] ? { tap: go(j), label } : { op: 0 }) }, img(ic, 24));
    const cards = await Promise.all(ms.map((m) => memberCard(tp, L, m, meta, i === 0)));
    return { top: await bandBar(tp, '', () => close()), bg: L.bg,
      body: colN({ gap: 0, p: [0, 0, 32, 0] },
        colN({ k: 'hero', bg: VIOLET[0], p: [0, 10, 20, 10], gap: 4, edge: [4, VIOLET[1]] }, colN({ al: 'c' }, img(starK, 76)),
          colN({ p: [6, 14, 0, 14], gap: 4 }, tx(fyt('fy.repTitle'), 27, WHITE, { wt: 900, ta: 'c', lh: 33 }), days ? tx(fyt('fy.repLine', { n: days }), 17, '#f2ffffff', { wt: 700, ta: 'c', lh: 24 }) : null),
          // The week shown, the ones before and after it a tap away on its two sides.
          row({ al: 'c', jc: 'c', gap: 4, p: [4, 0, 0, 0] }, nav('pv', prevK, i + 1, range(list[i + 1]?.body.week ?? r.week, list[i + 1]?.body.last ?? r.week)),
            row({ h: 34, r: 17, p: [0, 14, 0, 14], al: 'c', fit: true, bg: VIOLET[1] }, tx(range(r.body.week, r.body.last), 15, WHITE, { wt: 800, ta: 'c', fit: true, ln: 1 })), nav('nx', nextK, i - 1, range(list[i - 1]?.body.week ?? r.week, list[i - 1]?.body.last ?? r.week)))),
        ...cards,
        quiet ? part(L, 'ideas', fyt('fy.ideas'), null, rowsBox(L, 'i', [
          idea(tp, L, '1', await objArt('heart', 30), fyt('fy.idea1'), () => void import('./familyCheer').then((x) => x.openCheer(quiet.mid))),
          idea(tp, L, '2', await objArt('goal', 30), fyt('fy.idea2'), () => void import('./familyCheer').then((x) => x.openGoal(quiet.mid))),
          idea(tp, L, '3', await objArt('mic', 30), fyt('fy.idea3'), () => void import('./familyRecite').then((x) => x.openRecite())),
        ]), tx(fyt('fy.neverMiss', { name: firstName(quiet.name) }), 15, L.muted, { wt: 700, lh: 21, ta: 'c' })) : null,
        r.body.hidden ? tx(fyt('fy.hidden', { n: r.body.hidden }), 15, L.muted, { wt: 700, ta: 'c', p: [20, SIDE, 0, SIDE] }) : null) };
  }, { events: ['fam-changed', 'fam-play', 'theme-changed'], onClose: () => stopPlay() });
  void famReports(0).then((l) => { if (!at) at = l[0]?.week ?? ''; pg.paint(); }).catch(() => {});
}
const idea = (tp: Taps, L: Look, k: string, ic: string, s: string, f: () => void): N => row({ k, gap: 14, al: 'c', p: [13, 14, 13, 14], minH: 58, tap: tp.on(say(f)), label: s }, img(ic, 30), tx(s, 16, L.text, { wt: 800, grow: 1, lh: 22 }));
