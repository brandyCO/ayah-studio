// Monaya Class: a recording as a row to play (docs/class.md), on the teacher's page of a student and on the student's own.
import { colN, row, type N } from '../nativeUi';
import { alpha, iconArt, img, tx, type Look, type Taps } from './base';
import { waveN } from './peopleParts';
import { GO, ask, dayWord, green, orange, today, what } from './classParts';
import { classErrorKey, classKept, type StudyRec } from '../../together/cls';
import { backRec, deleteRec, dropWaiting, playRec, playing, recAudio, recsWaiting } from '../../together/clsRec';
import { cl, type ClassKey } from '../../i18n/classroom';
import { lang, locale } from '../../i18n';
import { dayNum, localKey } from '../../data/classPlan';
import { haptic, toast } from '../../ui/dom';

/** A length in words ("40 sec", "2 min"): 0:40 turns round in a right-to-left line. */
export function lengthText(secs: number): string {
  const u = (n: number, unit: string) => new Intl.NumberFormat(locale(), { style: 'unit', unit, unitDisplay: lang() === 'ar' ? 'long' : 'short' }).format(n);
  return secs < 60 ? u(Math.max(1, Math.round(secs)), 'second') : u(Math.round(secs / 60), 'minute');
}
const cannot = (e: unknown) => { const k = classErrorKey(e); toast(cl(k === 'cl.e.net' ? k : 'cl.recFail')); };

export interface Played { id: number; secs: number; /** what is recited, for the buttons' names */ name: string; get: () => Promise<Blob> }
/** Play, its sound as bars filling as it goes, and the last five seconds again; `line` under the bars. `w`: the row's width. */
export async function playerRow(tp: Taps, L: Look, r: Played, line: string, w: number, peaks?: number[]): Promise<N> {
  const at = playing(r.id), on = at?.st === 'play', G = green(L), size = 56;
  const [k, b] = await Promise.all([iconArt(on ? 'pause' : 'play', 26, '#ffffffff'), iconArt('reset', 22, L.text)]);
  const back = at && at.st !== 'load', bw = Math.min(300, w - size - 14 - (back ? 58 : 0));
  return row({ k: `pl${r.id}`, gap: 14, al: 'c' },
    colN({ w: size, h: size, r: size / 2, fit: true, al: 'c', jc: 'c', bg: GO[0], op: at?.st === 'load' ? 0.6 : 1, label: `${cl('cl.rc.play')}, ${r.name}`, tap: tp.on(() => { haptic(8); void playRec(r.id, r.secs, r.get, cannot); }) }, img(k, 26)),
    colN({ grow: 1, gap: 6 }, await waveN(L, bw, 26, at?.k ?? 0, { ...(peaks?.length ? { peaks } : { seed: r.id }), c: G }), tx(line, 14, L.muted, { wt: 700, ln: 1 })),
    back ? colN({ k: 'bk', w: 44, h: 44, r: 22, fit: true, al: 'c', jc: 'c', bg: alpha(L.text, 0.07), label: cl('cl.rc.back'), tap: tp.on(() => { haptic(6); backRec(r.id); }) }, img(b, 22)) : null);
}

/** The student's own recordings: waiting ones first, what the teacher said, delete. */
export async function myRecs(tp: Taps, L: Look, w: number): Promise<N[]> {
  const st = classKept()?.study;
  if (!st) return [];
  const [pl, pa, tr] = await Promise.all([iconArt('play', 20, L.text), iconArt('pause', 20, L.text), iconArt('trash', 20, L.muted)]);
  const line = (id: number, r: Pick<StudyRec, 's' | 'a' | 'b' | 'secs'>, sub: string, c: string, get: () => Promise<Blob>, drop: () => void) => {
    const at = playing(id);
    return row({ k: `r${id}`, minH: 60, gap: 12, al: 'c' },
      colN({ w: 44, h: 44, r: 22, fit: true, al: 'c', jc: 'c', bg: alpha(L.text, 0.08), op: at?.st === 'load' ? 0.6 : 1, label: `${cl('cl.rc.play')}, ${what(r)}`, tap: tp.on(() => { haptic(6); void playRec(id, r.secs, get, cannot); }) }, img(at?.st === 'play' ? pa : pl, 20)),
      at ? colN({ grow: 1 }, wave.get(id) ?? null) : colN({ grow: 1, gap: 1 }, tx(what(r), 16, L.text, { wt: 800, ln: 1 }), tx(sub, 14, c, { wt: 700, ln: 1 })),
      colN({ w: 44, h: 44, fit: true, al: 'c', jc: 'c', label: `${cl('cl.delRec')}, ${what(r)}`, tap: tp.on(() => { haptic(6); drop(); }) }, img(tr, 20)));
  };
  const wave = new Map<number, N>(), wait = recsWaiting().map((x, i) => ({ x, id: -100 - i }));
  for (const id of [...wait.map((x) => x.id), ...st.recordings.map((r) => r.id)]) { const at = playing(id); if (at) wave.set(id, await waveN(L, Math.min(300, w - 44 - 44 - 24), 26, at.k, { seed: Math.abs(id), c: green(L) })); }
  const day = (iso: string) => { const n = dayNum(localKey(Date.parse(iso))); return n === today() ? cl('cl.today') : dayWord(n); };
  return [
    ...wait.map(({ x, id }) => line(id, x, cl('cl.rc.waits'), orange(L), async () => x.blob, () => void ask(cl('cl.rc.lose'), cl('cl.rc.loseSub'), cl('cl.delRec')).then((y) => { if (y) void dropWaiting(x.id); }))),
    ...st.recordings.map((r) => {
      // Marked, or the same ayat recited to the teacher since; recorded again since: only the newer one waits.
      const h = st.heard.find((x) => x.rec === r.id) ?? st.heard.find((x) => x.s === r.s && x.a <= r.a && x.b >= r.b && x.at > r.at);
      const old = st.recordings.some((x) => x.s === r.s && x.a === r.a && x.b === r.b && x.at > r.at);
      return line(r.id, r, h ? cl(h.good ? 'cl.mGood' : 'cl.mAgain') : old ? day(r.at) : cl('cl.rc.notYet'), h ? (h.good ? green(L) : orange(L)) : L.muted, () => recAudio(r),
        () => void ask(cl('cl.rc.lose'), h ? '' : cl('cl.rc.dropSub'), cl('cl.delRec')).then((y) => { if (y) void deleteRec(r).catch((e) => toast(cl(classErrorKey(e) as ClassKey))); }));
    })];
}
