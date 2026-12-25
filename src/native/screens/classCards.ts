// Monaya Class on Goals (docs/class.md): a student's portion with what the teacher said since they last looked, and a teacher's
// class with who needs them; and the portion card the student's own page shows too (classStudy.ts).
import { colN, row, type N } from '../nativeUi';
import { SEP, iconArt, img, mix, tx, type Look, type Taps } from './base';
import { btn, cap, dueWord, green, link, loadSurahs, onward, orange, what } from './classParts';
import { WHITE, face, hue, markCoin, meet, portionCard as surahCard, starDot } from './classLook';
import { account } from '../../cloud/auth';
import { cl, type ClassKey } from '../../i18n/classroom';
import { AGAIN_LINES, CHEER_LINES, GOOD_LINES, classKept, curClass, loadLens, openClasses, roster, sayReady, startPortion, wordsOf } from '../../together/cls';
import { recsWaiting } from '../../together/clsRec';
import { dayNum, heardToday, need, type Hearing, type Portion } from '../../data/classPlan';
import { haptic } from '../../ui/dom';

const nav = (h: string) => { location.hash = h; };
/** The teacher's fixed line, or what Good / Again says by itself. */
export const said = (h: Hearing) => cl((h.line === null ? (h.good ? 'cl.sGood' : 'cl.sAgain') : `${h.good ? 'cl.g' : 'cl.a'}${Math.min(h.line, (h.good ? GOOD_LINES : AGAIN_LINES) - 1)}`) as ClassKey);
export const cheerLine = (n: number) => cl(`cl.ch${Math.min(n, CHEER_LINES - 1)}` as ClassKey);

/** A portion as the student sees it, in its surah's colour like a unit of the path: what, by when, how far, and the one thing
 *  to do next (`quiet`: under another one; `slim`: on Goals; `who`: the student's own character on it). */
export async function portionCard(tp: Taps, L: Look, p: Portion, o: { k: string; title?: string; open?: () => void; quiet?: boolean; slim?: boolean; who?: N | null }): Promise<N> {
  const G = green(L), len = p.b - p.a + 1, all = p.prog >= len;
  const ck = await iconArt('check', 18, G);
  const start = tp.on(() => { haptic(10); startPortion(p); });
  const ready = tp.on(() => { haptic(p.ready ? 6 : 14); sayReady(p, !p.ready); });
  const review = p.kind === 'review', go = o.quiet ? 'grey' : 'go';
  // A recitation can be sent between lessons (13 and up, when the class may have recordings): on the class's own page only.
  const st = classKept()?.study, sent = !!st?.recordings.some((r) => r.s === p.s && r.a === p.a && r.b === p.b && r.at > p.at && !st.heard.some((h) => h.rec === r.id));
  // Made without internet: it is still on this phone, whatever an earlier one says.
  const held = recsWaiting().some((r) => r.s === p.s && r.a === p.a && r.b === p.b);
  const record = st?.record && !o.slim ? tp.on(() => { haptic(8); void import('./classRecite').then((m) => m.openRecord(p)); }) : '';
  // One button, the thing to do next (telling the teacher once all of it is learned, until then the next lesson); what else can
  // be done with the portion is a quiet line under it, in the surah's colour, that says what happens.
  const tell = all && !p.ready, ink = L.dark ? mix(hue(p.s).c, WHITE, 0.5) : hue(p.s).e;
  const main = tell ? btn(L, cl('cl.imReady'), ready, go, { k: 'rd' }) : btn(L, cl(all || review ? 'cl.recite' : p.prog ? 'cl.goOn' : 'cl.start'), start, go, { k: 'st' });
  const also = async (k: string, icon: string, say: string, tap: string) => row({ k, minH: 48, gap: 12, al: 'c', p: [0, 6, 0, 6], tap, label: say }, img(await iconArt(icon, 22, ink), 22), tx(say, 16, ink, { wt: 800, grow: 1 }));
  const more = (await Promise.all([
    tell ? also('st', 'book', cl('cl.recite'), start) : null,
    record ? also('rc', 'mic', cl(sent || held ? 'cl.recNew' : 'cl.record'), record) : null,
    tell || p.ready ? null : also('rd', 'check', cl('cl.imReady'), ready)])).filter(Boolean) as N[];
  const kick = [o.title ?? cl(review ? 'cl.capReview' : 'cl.capNew'), p.due ? dueWord(p.due) : ''].filter(Boolean).join(SEP());
  const card = await surahCard(L, o.k, { s: p.s, kicker: kick, title: what(p), line: review && all ? cl('cl.recited') : '', prog: review ? null : { a: p.prog, b: len, say: cl('cl.mineLearned', { a: p.prog, b: len }) }, who: o.who },
    held ? row({ k: 'held', gap: 10, al: 'c', minH: 40 }, img(await iconArt('clock', 18, L.muted), 18), colN({ grow: 1 }, tx(cl('cl.rc.kept'), 16, L.text, { wt: 800 }), tx(cl('cl.rc.keptSub', { teacher: st?.teacher ?? '' }), 14, L.muted, { wt: 600 })))
    : p.ready ? row({ gap: 8, al: 'c', minH: 40 }, img(ck, 18), tx(cl(sent ? 'cl.sent' : 'cl.toldReady'), 16, G, { wt: 800, grow: 1 }), sent ? null : link(L, cl('cl.undo'), ready)) : null,
    main, more.length ? colN({ k: 'also', gap: 0 }, ...more) : null);
  return o.open ? { ...card, tap: tp.on(o.open), label: `${kick}, ${what(p)}` } : card;
}

/** For a student, "From your teacher": the portion and, on top, what the teacher said since the student last looked. */
async function studentCard(tp: Taps, L: Look): Promise<N | null> {
  const st = classKept()!.study!;
  const open = () => { haptic(6); nav('#/class/study'); };
  const h = st.heard.find((x) => !x.seen), c = st.cheers.find((x) => !x.seen), p = st.portions.find((x) => x.kind === 'new') ?? st.portions[0];
  const news = h || c ? row({ k: 'tc-new', gap: 12, al: 'c', p: [12, 14, 14, 14], r: 18, bg: L.card, bd: [2, L.line], edge: [4, L.line], tap: tp.on(open), label: cl(h ? 'cl.said' : 'cl.fromTeacher', { teacher: st.teacher }) },
    h && !h.good ? await markCoin(false, 44) : img(await starDot(44), 44), colN({ grow: 1, gap: 2 }, tx(h ? `${what(h)}` : st.teacher, 16, L.text, { wt: 900, ln: 1 }), tx(h ? said(h) : cheerLine(c!.line), 15, h && !h.good ? orange(L) : green(L), { wt: 800, ln: 2 }))) : null;
  if (!p) return news;
  const pc = await portionCard(tp, L, p, { k: 'tc', title: cl('cl.fromTeacher'), open, slim: true });
  return news ? colN({ k: 'tcs', gap: 12 }, news, pc) : pc;
}

/** For a teacher: the class, one tap from the lesson, and who needs them. */
async function teachCard(tp: Taps, L: Look): Promise<N | null> {
  const c = curClass(), r = c && roster(c.id);
  if (!c || !r) return null;
  await loadLens().catch(() => {});
  meet(r.people, (p) => need(p, wordsOf).k === 'late');
  const live = r.people.filter((p) => !p.paused);
  const now = live.filter((p) => heardToday(p)).length, want = live.filter((p) => !heardToday(p) && ['rec', 'ready', 'late', 'none', 'quiet'].includes(need(p, wordsOf).k)).slice(0, 5);
  const right = await onward(20, L.muted);
  const line = !live.length ? cl('cl.emptyTitle') : now ? `${cl('cl.ofN', { a: now, b: live.length })} ${cl('cl.heard')}` : want.length ? cl('cl.needN', { n: want.length }) : cl('cl.nStudents', { n: live.length });
  return row({ k: 'tc', gap: 12, al: 'c', p: [14, 14, 16, 16], r: 20, bg: L.card, bd: [2, L.line], edge: [4, L.line], tap: tp.on(() => { haptic(6); nav('#/class'); }), label: `${c.name}, ${line}` },
    colN({ grow: 1, gap: 3 }, cap(L, cl('cl.title')), tx(c.name, 19, L.text, { wt: 900, ln: 1 }), tx(line, 15, want.length && !now ? orange(L) : L.muted, { wt: 800, ln: 1 })),
    want.length ? row({ fit: true, gap: 4 }, ...await Promise.all(want.slice(0, 3).map((p) => face(p, 38)))) : null, img(right, 20));
}

/** Goals' class cards: a teacher's, a student's, both, or nothing. */
export async function classCards(tp: Taps, L: Look): Promise<N[]> {
  const st = classKept();
  if (!st || !account()) return [];
  await loadSurahs();
  return (await Promise.all([openClasses().length ? teachCard(tp, L) : null, st.study ? studentCard(tp, L) : null])).filter(Boolean) as N[];
}
