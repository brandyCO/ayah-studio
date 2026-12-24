// Monaya Class on Goals (docs/class.md): a student's portion with what the teacher said since they last looked, and a teacher's
// class with who needs them; and the portion card the student's own page shows too (classStudy.ts).
import { colN, row, type N } from '../nativeUi';
import { SEP, bar, iconArt, img, mix, tx, type Look, type Taps } from './base';
import { btn, cap, dueWord, green, letterDisc, link, loadSurahs, orange, red, today, what } from './classParts';
import { account } from '../../cloud/auth';
import { cl, type ClassKey } from '../../i18n/classroom';
import { AGAIN_LINES, CHEER_LINES, GOOD_LINES, classKept, curClass, loadLens, openClasses, roster, sayReady, startPortion, wordsOf } from '../../together/cls';
import { dayNum, heardToday, need, type Hearing, type Portion } from '../../data/classPlan';
import { haptic } from '../../ui/dom';

const nav = (h: string) => { location.hash = h; };
/** The teacher's fixed line, or what Good / Again says by itself. */
export const said = (h: Hearing) => cl((h.line === null ? (h.good ? 'cl.sGood' : 'cl.sAgain') : `${h.good ? 'cl.g' : 'cl.a'}${Math.min(h.line, (h.good ? GOOD_LINES : AGAIN_LINES) - 1)}`) as ClassKey);
export const cheerLine = (n: number) => cl(`cl.ch${Math.min(n, CHEER_LINES - 1)}` as ClassKey);

/** A portion as the student sees it: what, by when, how far, and the one thing to do next (`quiet`: under
 *  another one; `slim`: on Goals). */
export async function portionCard(tp: Taps, L: Look, p: Portion, o: { k: string; title?: string; open?: () => void; quiet?: boolean; slim?: boolean }): Promise<N> {
  const G = green(L), len = p.b - p.a + 1, all = p.prog >= len, late = p.due !== null && dayNum(p.due) < today();
  const ck = await iconArt('check', 18, G);
  const start = tp.on(() => { haptic(10); startPortion(p); });
  const ready = tp.on(() => { haptic(p.ready ? 6 : 14); sayReady(p, !p.ready); });
  const review = p.kind === 'review', go = o.quiet ? 'grey' : 'go';
  const tell = o.quiet || o.slim ? row({ k: 'rd', jc: 'c' }, link(L, cl('cl.imReady'), ready)) : btn(L, cl('cl.imReady'), ready, 'grey', { k: 'rd' });
  // A recitation can be sent between lessons (13 and up, when the class may have recordings): on the class's own page only.
  const st = classKept()?.study, sent = !!st?.recordings.some((r) => r.s === p.s && r.a === p.a && r.b === p.b && r.at > p.at && !st.heard.some((h) => h.rec === r.id));
  const record = st?.record && !o.slim ? tp.on(() => { haptic(8); void import('./classRecite').then((m) => m.openRecord(p)); }) : '';
  const mic = record ? await iconArt('mic', 20, L.text) : '';
  return colN({ k: o.k, r: 20, p: [14, 16, 18, 16], gap: 10, bg: mix(G, L.card, L.dark ? 0.12 : 0.08), bd: [2, mix(G, L.card, 0.42)], edge: [4, mix(G, L.card, 0.42)], tap: o.open ? tp.on(o.open) : undefined, label: o.open ? o.title : undefined },
    o.title ? cap(L, o.title) : null,
    colN({ gap: 2 }, tx(what(p), 24, L.text, { wt: 900 }), tx([cl(review ? 'cl.capReview' : 'cl.capNew'), p.due ? dueWord(p.due) : ''].filter(Boolean).join(SEP()), 15, late ? orange(L) : L.muted, { wt: 800 })),
    review ? null : colN({ gap: 6 }, bar(L, p.prog / len, G, 12), tx(cl('cl.mineLearned', { a: p.prog, b: len }), 14, L.muted, { wt: 700 })),
    review && all && !p.ready ? row({ gap: 8, al: 'c' }, img(ck, 18), tx(cl('cl.recited'), 15, G, { wt: 800, grow: 1 })) : null,
    p.ready ? row({ gap: 8, al: 'c', minH: 44 }, img(ck, 18), tx(cl(sent ? 'cl.sent' : 'cl.toldReady'), 16, G, { wt: 800, grow: 1 }), sent ? null : link(L, cl('cl.undo'), ready)) : null,
    // Learned all of it: telling the teacher comes first; until then the next lesson does.
    ...(all || review
      ? all && !p.ready ? [btn(L, cl('cl.imReady'), ready, go, { k: 'rd' }), btn(L, cl('cl.recite'), start, 'grey', { k: 'st' })]
        : [btn(L, cl('cl.recite'), start, go, { k: 'st' }), p.ready ? null : tell]
      : [btn(L, cl(p.prog ? 'cl.goOn' : 'cl.start'), start, go, { k: 'st' }), p.ready ? null : tell]),
    record ? btn(L, cl(sent ? 'cl.rc.again' : 'cl.record'), record, 'grey', { k: 'rc' }, img(mic, 20)) : null);
}

/** For a student, "From your teacher": the portion and, on top, what the teacher said since the student last looked. */
async function studentCard(tp: Taps, L: Look): Promise<N | null> {
  const st = classKept()!.study!;
  const open = () => { haptic(6); nav('#/class/study'); };
  const h = st.heard.find((x) => !x.seen), c = st.cheers.find((x) => !x.seen), p = st.portions.find((x) => x.kind === 'new') ?? st.portions[0];
  const news = h || c ? row({ k: 'tc-new', gap: 12, al: 'c', p: [12, 14, 14, 14], r: 18, bg: L.card, bd: [2, L.line], edge: [4, L.line], tap: tp.on(open), label: cl(h ? 'cl.said' : 'cl.fromTeacher', { teacher: st.teacher }) },
    letterDisc(st.class, st.teacher, 44), colN({ grow: 1, gap: 2 }, tx(h ? `${what(h)}` : st.teacher, 16, L.text, { wt: 900, ln: 1 }), tx(h ? said(h) : cheerLine(c!.line), 15, h && !h.good ? orange(L) : green(L), { wt: 800, ln: 2 }))) : null;
  if (!p) return news;
  const pc = await portionCard(tp, L, p, { k: 'tc', title: cl('cl.fromTeacher'), open, slim: true });
  return news ? colN({ k: 'tcs', gap: 12 }, news, pc) : pc;
}

/** For a teacher: the class, one tap from the lesson, and who needs them. */
async function teachCard(tp: Taps, L: Look): Promise<N | null> {
  const c = curClass(), r = c && roster(c.id);
  if (!c || !r) return null;
  await loadLens().catch(() => {});
  const live = r.people.filter((p) => !p.paused), G = green(L);
  const now = live.filter((p) => heardToday(p)).length, want = live.filter((p) => !heardToday(p) && ['rec', 'ready', 'late', 'none', 'quiet'].includes(need(p, wordsOf).k)).slice(0, 5);
  const right = await iconArt('right', 20, L.muted);
  const line = !live.length ? cl('cl.emptyTitle') : now ? `${cl('cl.ofN', { a: now, b: live.length })} ${cl('cl.heard')}` : want.length ? cl('cl.needN', { n: want.length }) : cl('cl.nStudents', { n: live.length });
  return row({ k: 'tc', gap: 12, al: 'c', p: [14, 14, 16, 16], r: 20, bg: L.card, bd: [2, L.line], edge: [4, L.line], tap: tp.on(() => { haptic(6); nav('#/class'); }), label: `${c.name}, ${line}` },
    colN({ grow: 1, gap: 3 }, cap(L, cl('cl.title')), tx(c.name, 19, L.text, { wt: 900, ln: 1 }), tx(line, 15, want.length && !now ? red(L) : G, { wt: 800, ln: 1 })),
    want.length ? row({ fit: true, gap: 4 }, ...want.slice(0, 3).map((p) => letterDisc(p.who, p.name, 34))) : null, img(right, 20));
}

/** Goals' class cards: a teacher's, a student's, both, or nothing. */
export async function classCards(tp: Taps, L: Look): Promise<N[]> {
  const st = classKept();
  if (!st || !account()) return [];
  await loadSurahs();
  return (await Promise.all([openClasses().length ? teachCard(tp, L) : null, st.study ? studentCard(tp, L) : null])).filter(Boolean) as N[];
}
