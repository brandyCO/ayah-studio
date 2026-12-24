// What makes Monaya Class look like Monaya (docs/class.md; Marwan 2026-12-24 "It should be monaya driven"): students are
// Monaya characters, a portion is a card in its surah's colour like a unit of the Learn path, marks are the path's coins,
// a class's day is a string of lanterns under the hour's sky. Shared by the teacher's screens and the student's.
import { colN, row, type N } from '../nativeUi';
import { alpha, drawn, iconArt, img, mix, svgArt, tx, type Look } from './base';
import { letterDisc, today, weekLetters } from './classParts';
import { argb, cssBox } from '../tokens';
import { motifEl, surahTheme } from '../../ui/surahTheme';
import { lanternFilled, lanternHung } from '../../ui/lanternArt';
import { dir } from '../../i18n';
import { DEFAULT, bustMarkup, encode, options, parse, PRICE, type Fig } from '../../ui/figure';
import { weekBit, type Person } from '../../data/classPlan';

export const WHITE = '#ffffffff';

// ---------------------------------------------------------------- the students' characters

/** The four a teacher picks from for a kept student (never guessed from a name). */
export const BODIES = [2, 3, 0, 1] as const; // boy, girl, man, woman
const any = <T,>(l: T[]): T => l[Math.floor(Math.random() * l.length)];
/** A character of that kind from the free pieces, plain and ready for a lesson; each one different. */
export function newLook(body: number): string {
  const base = { ...DEFAULT, body } as Fig, girl = body === 1 || body === 3;
  const free = (s: 'hair' | 'head' | 'outfit' | 'bg', only?: number[]) => options(s, base).filter((v) => !PRICE[`${s}:${v}`] && (!only || only.includes(v)));
  const f: Fig = { ...base, skin: any(options('skin', base)), hair: any(free('hair', girl ? [4, 5] : [1, 6, 2])) ?? 0, hairC: any([0, 0, 1, 2]), beard: body === 0 ? any([0, 1, 2]) : 0,
    head: girl ? 4 : any(free('head', body === 0 ? [1, 1, 2] : [0, 1, 1])) ?? 0, headC: any(options('headC', base)), outfit: any(free('outfit', girl ? [3] : [0, 1, 2])) ?? base.outfit,
    outC: any(options('outC', base)), glasses: Math.random() < 0.18 ? 1 : 0, hold: 0, pose: 0, bg: any(free('bg')) ?? 0 };
  return encode(f);
}
/** The character shown for a student: their own when they share it, the one their teacher picked for a kept one. */
export const figOf = (p: Person): string | null => { const c = p.joined ? p.figure : p.look; return c && parse(c) ? c : null; };
/** A student's face in a round, else their letter. */
export async function face(p: Person, size: number, op = 1): Promise<N> { return faceOf(p.who, p.name, figOf(p), size, op); }
export async function faceOf(who: string, name: string, code: string | null, size: number, op = 1): Promise<N> {
  const f = parse(code ?? '');
  const k = f ? await drawn(`cl-b:${code}:${size}`, () => { const d = document.createElement('div'); d.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="3 3 34 34" width="${size}" height="${size}">${bustMarkup(f)}</svg>`; return d.firstElementChild as SVGElement; }, size, size) : '';
  return k ? img(k, size, size, { op })! : letterDisc(who, name, size, op);
}

// ---------------------------------------------------------------- the path's coin, small

/** The surah's colour and the darker one under it. */
export const hue = (s: number) => { const t = surahTheme(s); return { c: argb(t.c), e: argb(t.e) }; };
export const AGAIN: [string, string] = ['#ffff9b3d', '#ffd4761a'];
/** A small oval coin on its lip, as on the Learn path. */
export function coin(w: number, c: string, e: string, kid: N | null = null, o: Partial<N> = {}): N {
  return colN({ w, h: Math.round(w * 0.77), r: -1, bg: c, edge: [Math.max(2, Math.round(w * 0.11)), e], al: 'c', jc: 'c', fit: true, ...o }, kid);
}
/** How a recitation went: the surah's colour with a tick, or orange to hear again. */
export async function markCoin(s: number, good: boolean, w = 34, o: Partial<N> = {}): Promise<N> {
  const h = hue(s), z = Math.round(w * 0.5);
  return coin(w, good ? h.c : AGAIN[0], good ? h.e : AGAIN[1], img(await iconArt(good ? 'check' : 'reset', z, WHITE), z), o);
}

// ---------------------------------------------------------------- lanterns

export const lantern = (on: boolean, w: number, dark: boolean) => svgArt(`cl-ln:${on ? 1 : 0}${dark ? 'd' : 'l'}`, lanternFilled(on, dark), w, Math.round(w * 1.25), WHITE, '0 0 24 30');
/** Seven days from Saturday as lanterns, lit where `bits` says so. */
export async function weekLanterns(L: Look, bits: number): Promise<N> {
  const at = weekBit(today()), ls = weekLetters(), W = 28, H = 35;
  const [on, off] = await Promise.all([lantern(true, W, L.dark), lantern(false, W, L.dark)]);
  return row({ jc: 'b', al: 'c' }, ...ls.map((d, i) => { const lit = !!(bits & (1 << i));
    return colN({ k: `w${i}`, gap: 4, al: 'c', grow: 1 }, img(lit ? on : off, W, H, { op: lit || i <= at ? 1 : 0.5 }), tx(d, 13, i === at ? L.text : L.muted, { wt: i === at ? 900 : 700 })); }));
}
/** One lantern for each student hung on a cord from side to side (at most 12 a cord), lit as they are heard from the
 *  reading side on; which one is whose is never said. One picture, `W` wide. */
export async function garland(lit: number, n: number, W: number): Promise<N> {
  const cords = Math.ceil(n / 12), per = Math.ceil(n / cords), rtl = dir() === 'rtl', H = 50 + cords * 34;
  const sag = (x: number) => 8 + 60 * (x / W) * (1 - x / W);
  let out = '';
  for (let r = 0; r < cords; r++) {
    const m = Math.min(per, n - r * per), y0 = r * 34, step = (W - 24) / m, z = Math.min(1.08, (step - 3) / 15);
    out += `<path d="M0 ${y0 + 8}Q${W / 2} ${y0 + 38} ${W} ${y0 + 8}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.6"/>`;
    for (let j = 0; j < m; j++) {
      const x = 12 + step * (j + 0.5), at = rtl ? W - x : x;
      out += `<g transform="translate(${(at - 12 * z).toFixed(1)} ${(y0 + sag(at) - 3.4 * z).toFixed(1)}) scale(${z.toFixed(3)})">${r * per + j < lit ? lanternFilled(true) : lanternHung()}</g>`;
    }
  }
  return img(await svgArt(`cl-gl:${lit}/${n}:${W}${rtl ? 'r' : ''}`, out, W, H, WHITE, `0 0 ${W} ${H}`), W, H)!;
}
export const garlandH = (n: number) => 50 + Math.ceil(n / 12) * 34;

// ---------------------------------------------------------------- a portion's card

export interface PortionCard { s: number; kicker: string; title: string; line?: string; pill?: string; prog?: { a: number; b: number; say: string } | null; who?: N | null; book?: { tap: string; label: string } | null }
/** A portion as a unit of the Learn path: its surah's colour and motif, the ayat, who recites it; `under` = what is done with it. */
export async function portionCard(L: Look, k: string, o: PortionCard, ...under: (N | null | false)[]): Promise<N> {
  const h = hue(o.s), m = surahTheme(o.s).m, b = cssBox('lp-banner');
  const [mot, bookK] = await Promise.all([svgArt(`clmotif:${m}`, motifEl(o.s, m).innerHTML, 130, 120, WHITE, '0 0 130 120'), o.book ? iconArt('book', 18, WHITE) : '']);
  const p = o.prog, soft = alpha(WHITE, 0.88);
  const steps = !p ? null : p.b <= 8 ? row({ gap: 5, al: 'c' }, ...Array.from({ length: p.b }, (_, i) => coin(22, i < p.a ? WHITE : alpha(WHITE, 0.28), i < p.a ? alpha('#ff000000', 0.18) : alpha('#ff000000', 0.1), null, { k: `s${i}` })))
    : row({ h: 12, r: 6, bg: alpha(WHITE, 0.28), clip: true }, colN({ pw: Math.max(0.02, p.a / p.b), h: 12, r: 6, bg: WHITE }));
  return colN({ k, r: b.r ?? 20, bg: L.card, bd: [2, mix(h.c, L.card, 0.5)], edge: [4, h.e], clip: true },
    row({ bg: h.c, clip: true, p: [14, 10, 0, 16], gap: 6, al: 'e', minH: o.who ? 132 : 92 },
      colN({ abs: [-6, -10, null, null], w: 130, h: 120, op: 0.17 }, img(mot, 130, 120)),
      colN({ grow: 1, gap: 6, p: [0, 0, 14, 0], self: 's' },
        tx(o.kicker, 14, soft, { wt: 900, ln: 2 }), tx(o.title, 26, WHITE, { wt: 900, lh: 32 }), o.line ? tx(o.line, 15, soft, { wt: 700 }) : null,
        o.pill ? row({ p: [4, 11, 4, 11], r: 99, bg: WHITE, fit: true, self: 's' }, tx(o.pill, 14, h.e, { wt: 900, ln: 1 })) : null,
        steps ? colN({ gap: 6 }, steps, tx(p!.say, 14, soft, { wt: 800 })) : null,
        o.book ? row({ minH: 36, p: [6, 13, 6, 10], gap: 6, r: 12, bg: alpha('#ff000000', 0.16), fit: true, self: 's', tap: o.book.tap, label: o.book.label }, img(bookK, 18), tx(o.book.label, 14, WHITE, { wt: 800, ln: 1 })) : null),
      o.who ?? null),
    under.some(Boolean) ? colN({ p: [14, 14, 14, 14], gap: 10 }, ...under) : null);
}
