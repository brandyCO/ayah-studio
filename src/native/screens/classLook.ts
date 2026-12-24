// What makes Monaya Class look like Monaya (docs/class.md; Marwan 2026-12-24 "It should be monaya driven"): students are
// Monaya characters, a portion is a card in its surah's colour like a unit of the Learn path, marks are the path's coins,
// a class's day is an evening sky where each student heard lights a star, joined to the one before (Marwan 16:33Z: stars, a
// lantern is what a mistake costs elsewhere). Shared by the teacher's screens and the student's.
import { colN, row, safe, type N } from '../nativeUi';
import { alpha, drawn, drawnReady, iconArt, img, keepsRoom, mix, svgArt, tx, type Look, type Taps } from './base';
import { GO, green, letterDisc, today, upper, weekLetters } from './classParts';
import { argb, cssBox } from '../tokens';
import { motifEl, surahTheme } from '../../ui/surahTheme';
import { dir } from '../../i18n';
import { DEFAULT, encode, options, parse, PRICE, type Fig } from '../../ui/figure';
import { ATTITUDE_NAMES, QUIET, attitudeOf, personBust, personSvg, type Attitude } from '../../ui/attitudes';
import type { StageActor } from '../stageActor';
import { weekBit, type Person } from '../../data/classPlan';

export const WHITE = '#ffffffff';
/** A card's title in white: a size down on the narrowest phones, so a surah and its ayat stay on one line. */
const big = (z: number): [number, string, Partial<N>] => { const s = innerWidth < 350 ? z - 4 : z; return [s, WHITE, { wt: 900, lh: s + 6 }]; };

/** A page's own buttons at its foot: clear of the phone's bar, the page ending above them however tall the text makes them. */
export const foot = (o: Partial<N> & { p: number[] }, ...kids: (N | null)[]): N => keepsRoom(colN({ ...o, p: [o.p[0], o.p[1], Math.max(o.p[2], safe().b + 8), o.p[3]] }, ...kids));

// ---------------------------------------------------------------- the students' characters

/** The four a teacher picks from for a kept student (never guessed from a name). */
export const BODIES = [2, 3, 0, 1] as const; // boy, girl, man, woman
const any = <T,>(l: T[]): T => l[Math.floor(Math.random() * l.length)];
/** One of `l` the last ones shown do not have, so colours beside each other differ. */
const fresh = <T,>(l: T[], had: T[]): T => { const n = l.filter((x) => !had.includes(x)); return any(n.length ? n : l); };
/** A character of that kind from the free pieces, plain and ready for a lesson; its colours not those of the ones `beside` it. */
export function newLook(body: number, beside: (string | null | undefined)[] = []): string {
  const near = beside.map((c) => parse(c ?? '')).filter(Boolean).slice(-4) as Fig[], had = (k: 'skin' | 'headC' | 'outC' | 'bg') => near.map((f) => f[k]);
  const base = { ...DEFAULT, body } as Fig, girl = body === 1 || body === 3;
  const free = (s: 'hair' | 'head' | 'outfit' | 'bg', only?: number[]) => options(s, base).filter((v) => !PRICE[`${s}:${v}`] && (!only || only.includes(v)));
  const f: Fig = { ...base, skin: fresh(options('skin', base), had('skin').slice(-1)), hair: any(free('hair', girl ? [4, 5] : [1, 6, 2])) ?? 0, hairC: any([0, 0, 1, 2]), beard: body === 0 ? any([0, 1, 2]) : 0,
    head: girl ? 4 : any(free('head', body === 0 ? [1, 1, 2] : [0, 1, 1])) ?? 0, headC: fresh(options('headC', base), had('headC')), outfit: any(free('outfit', girl ? [3] : [0, 1, 2])) ?? base.outfit,
    outC: fresh(options('outC', base), had('outC')), glasses: Math.random() < 0.18 ? 1 : 0, hold: 0, pose: 0, bg: fresh(free('bg'), had('bg')) ?? 0 };
  return encode(f);
}
/** The character shown for a student: their own when they share it, the one their teacher picked for a kept one. */
export const figOf = (p: Person): string | null => { const c = p.joined ? p.figure : p.look; return c && parse(c) ? c : null; };
// ---------------------------------------------------------------- how each one stands

/** Every student has a way of standing of their own (Marwan 2026-12-24: "characters all have the same attitude or the same
 *  angle"), from the app's shared set: the one their id gives, or the next one free, so ten students stand in ten ways.
 *  Worked out in the order they came into the class, so a mark or another sorting never changes how someone stands. Someone
 *  `late` never laughs beside it: one of the quiet ways until they are heard. */
const WAY = new Map<string, Attitude>();
export function meet(people: Person[], late: (p: Person) => boolean) {
  let free: Attitude[] = [];
  for (const p of people) {
    const { who } = p;
    if (!free.length) free = [...ATTITUDE_NAMES];
    let a = attitudeOf(who);
    for (let i = 0; !free.includes(a) && i < 40; i++) a = attitudeOf(`${who}${i}`);
    if (!free.includes(a)) a = free[0];
    free.splice(free.indexOf(a), 1);
    WAY.set(who, late(p) && !QUIET.includes(a) ? attitudeOf(who, 'late') : a);
  }
}
export const wayOf = (who: string): Attitude => WAY.get(who) ?? attitudeOf(who);
/** A drawing's markup as an element to make a picture of. */
const svgEl = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild as SVGElement; };
/** A student's face in a round, else their letter. */
export async function face(p: Person, size: number, op = 1): Promise<N> { return faceOf(p.who, p.name, figOf(p), size, op); }
export async function faceOf(who: string, name: string, code: string | null, size: number, op = 1, way = wayOf(who)): Promise<N> {
  const f = parse(code ?? '');
  const k = f ? await drawn(`cl-b:${code}:${way}:${size}`, () => svgEl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="3 3 34 34" width="${size}" height="${size}">${personBust(f, way)}</svg>`), size, size, false, true, true) : '';
  // Until it is drawn (a very slow phone, the first time only) their letter stands there, never an empty round (a look to pick from has no name: a plain round).
  if (!k || (name && !drawnReady(k))) { const l = letterDisc(who, name, size, op); return k ? { ...l, kids: [...(l.kids ?? []), { ...img(k, size)!, abs: [0, 0, 0, 0] }] } : l; }
  return colN({ w: size, h: size, r: size / 2, bg: '#30808a86', fit: true, op }, img(k, size));
}
/** How tall a person is for their width. */
const TALL = 1.31;
/** The whole person at rest in their way, facing out of the page. */
export async function person(code: string | null, way: Attitude, w: number, toward?: 'left' | 'right'): Promise<N | null> {
  const k = await personPic(code, way, w, toward);
  return k ? img(k, w, Math.round(w * TALL)) : null;
}
const personPic = async (code: string | null, way: Attitude, w: number, toward?: 'left' | 'right'): Promise<string> => {
  const f = parse(code ?? '');
  return f ? drawn(`cl-p:${code}:${way}:${toward ?? 'mid'}:${w}`, () => svgEl(personSvg(f, way, { size: w, toward })), w, Math.round(w * TALL), false, true, true) : '';
};
/** Someone's place at the far side of a card: their feet on its edge, the empty air beside them over the words' margin. */
const PW = 106, PH = Math.round(PW * TALL), place = (n: N | null): N | null => n && colN({ w: PW - 24, h: PH - 6, fit: true }, { ...n, abs: [null, -10, 0, null] });
/** A plain card someone stands on: in light mode the paper's own tone, as a white robe on pure white loses its outline. */
export const paper = (L: Look) => (L.dark ? L.card : '#FFFAF6EE');
const inward = () => (dir() === 'rtl' ? 'right' as const : 'left' as const);
/** At rest in a card, turned towards its words. */
export const stand = async (code: string | null, way: Attitude): Promise<N | null> => place(await person(code, way, PW, inward()));
/** A character that stands still until it has something to show (a Good, a word from the teacher), then moves: the living one
 *  is made out of sight while the page is read, so it takes the still one's place at once and nothing waits for it. */
export class Living {
  private on = false; private now = false; private tp: Taps | null = null; private over = false;
  private shown: { code: string | null; k: string } | null = null;
  constructor(private id: string, private pg: () => { paint(): void; actor(id: string): StageActor | undefined; moveActor(id: string, to: string, ms: number): boolean }) {}
  /** One drawing of the page keeps to one answer: woken half way through, the still one had left the card and the living one
   *  the page, so the place was empty until the next drawing (a slow phone, 24 Dec). */
  private awake(tp: Taps) { if (this.tp !== tp) { this.tp = tp; this.now = this.on; } return this.now; }
  /** What stands in the card: the still picture, or the living one once it is awake. */
  async at(tp: Taps, code: string | null, way: Attitude): Promise<N | null> {
    if (this.awake(tp) && code) return place(tp.actor(this.id, code, PW, PH));
    const k = await personPic(code, way, PW, inward());
    if (!k) return null;
    // Another way of standing that is not drawn yet: they keep the one on the screen, their place is never empty.
    if (this.shown?.code !== code || drawnReady(k)) this.shown = { code, k };
    return place(img(this.shown!.k, PW, PH, { id: `${this.id}-at` }));
  }
  /** Goes in the page anywhere: the living one waiting above its top edge. */
  wait(tp: Taps, code: string | null): N | null { return this.awake(tp) || !code ? null : tp.actor(this.id, code, PW, PH, { abs: [-900, null, null, 0] }); }
  /** The page's `before`: the living one steps in front of the still one just before the page without it is sent. */
  step = () => { if (this.now && !this.over) this.over = this.pg().moveActor(this.id, `${this.id}-at`, 0); };
  wake(play: (a: StageActor) => void, late = 0) {
    let tries = 0;
    const go = () => {
      const a = this.pg().actor(this.id);
      if (!a) { if (++tries < 40) setTimeout(go, 120); return; }
      void a.ready.then(() => { if (!this.on) { this.on = true; this.pg().paint(); } setTimeout(() => play(a), 60); });
    };
    setTimeout(go, late);
  }
}

// ---------------------------------------------------------------- the path's coin, small

/** The surah's colour and the darker one under it. */
export const hue = (s: number) => { const t = surahTheme(s); return { c: argb(t.c), e: argb(t.e) }; };
export const AGAIN: [string, string] = ['#ffff9b3d', '#ffd4761a'];
/** A small oval coin on its lip, as on the Learn path. */
export function coin(w: number, c: string, e: string, kid: N | null = null, o: Partial<N> = {}): N {
  return colN({ w, h: Math.round(w * 0.77), r: -1, bg: c, edge: [Math.max(2, Math.round(w * 0.11)), e], al: 'c', jc: 'c', fit: true, ...o }, kid);
}
/** How a recitation went: green with a tick, or orange to hear again (never the surah's colour: some are orange). */
export async function markCoin(good: boolean, w = 34, o: Partial<N> = {}): Promise<N> {
  const z = Math.round(w * 0.5);
  return coin(w, good ? GO[0] : AGAIN[0], good ? GO[1] : AGAIN[1], img(await iconArt(good ? 'check' : 'reset', z, WHITE), z), o);
}

// ---------------------------------------------------------------- the class's sky

/** A star of the class: a slim four-pointed one in warm white (Light's star is round and gold). */
const spark = (x: number, y: number, r: number, c = '#fff4cf') => { const q = r * 0.17; return `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" d="M0 ${-r}Q${q} ${-q} ${r} 0Q${q} ${q} 0 ${r}Q${-q} ${q} ${-r} 0Q${-q} ${-q} 0 ${-r}Z" fill="${c}"/>`; };
const STARS = 48, ROW = 14, ZIG = [0.62, 0.12, 0.78, 0.34, 0.95, 0.2, 0.6, 0, 0.72, 0.3, 0.9, 0.14, 0.55, 0.25];
/** Where the stars of `n` students stand from the reading side: gentle up and down, at most 14 in a line. */
function places(n: number, W: number): { x: number; y: number; r: number }[] {
  const lines = Math.ceil(n / ROW), per = Math.ceil(n / lines);
  return Array.from({ length: n }, (_, i) => { const l = Math.floor(i / per), m = Math.min(per, n - l * per), j = i - l * per, step = (W - 84) / m;
    return { x: 20 + step * (j + 0.5), y: 20 + l * 34 + 26 * ZIG[(j + l * 5) % ROW], r: Math.min(11, 4 + step * 0.22) }; });
}
export const skyTop = (n: number) => (n > 0 && n <= STARS ? 34 + Math.ceil(n / ROW) * 34 : 40);
export interface Sky { W: number; H: number; n: number; lit: number; /** the newest star comes alive when this key first shows */ born?: string }
/** The evening over a class, in flat layers: a point of light for each student, a star for each one heard, a line from star
 *  to star. Which one is whose is never said. The stars hang from its top and the land stands on its foot, so words that need
 *  more room (large text, a long name) only open more plain sky between them. They leave `skyTop(n)` free above. */
export async function sky(o: Sky, p: Partial<N>, ...kids: (N | null | false)[]): Promise<N> {
  const { W, H } = o, rtl = dir() === 'rtl', n = o.n > STARS ? 0 : o.n, at = places(n, W), X = (x: number) => (rtl ? W - x : x), wait = !!o.born && o.lit > 0 && n > 0;
  const lit = Math.min(n, o.lit), still = wait ? lit - 1 : lit, up = Math.max(54, skyTop(n)), LH = 100, r1 = rtl ? 'r' : '';
  const line = (a: number, b: number) => `<path d="M${X(at[a].x).toFixed(1)} ${at[a].y.toFixed(1)}L${X(at[b].x).toFixed(1)} ${at[b].y.toFixed(1)}" stroke="#fff4cf" stroke-opacity=".42" stroke-width="1.6" stroke-linecap="round"/>`;
  const wave = (y: number, d: number, c: string) => `<path d="M0 ${y}C${W * 0.32} ${y - d} ${W * 0.66} ${y + d} ${W} ${y - d * 0.6}V${LH}H0Z" fill="${c}"/>`;
  const hill = (y: number, d: number, c: string) => `<path d="M0 ${y}C${W * 0.22} ${y - d} ${W * 0.4} ${y - d * 0.9} ${W * 0.56} ${y - d * 0.1}S${W * 0.86} ${y - d * 0.7} ${W} ${y - d * 0.3}V${LH}H0Z" fill="${c}"/>`;
  // The masjid stands small on the far hill, clear of the words beside whoever stands in front.
  const land = wave(26, 14, '#2c3880') + wave(62, 15, '#374698')
    + (W < 300 ? '' : `<g transform="translate(${X(W * 0.725).toFixed(1)} ${LH - 27}) scale(${rtl ? -0.8 : 0.8} .8)"><g fill="#1a2254"><path d="M-13 14v-14a13 13 0 0 1 9.500 -12.400L0 -17l3.500 4.600a13 13 0 0 1 9.500 12.400v14Z"/><rect x="19" y="-24" width="6" height="40" rx="1"/><path d="M17 -23L22 -33L27 -23Z"/></g><rect x="-2.500" width="5" height="9" rx="2.500" fill="#ffd66b"/></g>`)
    + hill(LH - 8, 15, '#1a2254') + hill(LH - 2, 9, '#141a44');
  let out = `<path transform="translate(${X(W - 34)} 32)${rtl ? ' scale(-1 1)' : ''}" d="M4 -13A13.4 13.4 0 1 0 13 6.6A11 11 0 0 1 4 -13Z" fill="#ffe9ac"/>`;
  for (let i = 1; i < still; i++) out += line(i - 1, i);
  at.forEach((q, i) => { out += i < still ? `<circle cx="${X(q.x).toFixed(1)}" cy="${q.y.toFixed(1)}" r="${(q.r * 0.85).toFixed(1)}" fill="#fff4cf" fill-opacity=".13"/>${spark(X(q.x), q.y, q.r)}` : `<circle cx="${X(q.x).toFixed(1)}" cy="${q.y.toFixed(1)}" r="2.600" fill="#8f9ce0"/>`; });
  const [ground, stars] = await Promise.all([svgArt(`cl-land:${W}${r1}`, land, W, LH, WHITE, `0 0 ${W} ${LH}`), svgArt(`cl-stars:${still}/${n}:${W}${r1}`, out, W, up, WHITE, `0 0 ${W} ${up}`)]);
  const top: N[] = [];
  if (wait) {
    const q = at[lit - 1], D = 72, R = Math.min(17, q.r * 1.55), box = (k: string, key: string, anim: N['anim'], ad: number): N => ({ t: 'i', k: `${o.born}${k}`, img: key, w: D, h: D, abs: [q.y - D / 2, null, null, q.x - D / 2], anim, ad });
    const [star, ring, join] = await Promise.all([svgArt(`cl-born:${R.toFixed(1)}`, `<circle cx="36" cy="36" r="${(R * 0.95).toFixed(1)}" fill="#fff4cf" fill-opacity=".18"/>${spark(36, 36, R, '#fffbe8')}`, D, D, WHITE, `0 0 ${D} ${D}`),
      svgArt('cl-ring', '<circle cx="36" cy="36" r="24" fill="none" stroke="#fff4cf" stroke-opacity=".7" stroke-width="3"/>', D, D, WHITE, `0 0 ${D} ${D}`), lit > 1 ? svgArt(`cl-join:${lit}/${n}:${W}${r1}`, line(lit - 2, lit - 1), W, up, WHITE, `0 0 ${W} ${up}`) : '']);
    if (join) top.push({ t: 'i', k: `${o.born}j`, img: join, abs: [0, 0, null, 0], w: W, h: up, anim: 'fade', ad: 0.75 });
    top.push(box('r', ring, 'out', 0.62), box('s', star, 'in', 0.4));
  }
  return colN({ r: 24, clip: true, minH: H, jc: 'e', bg: '#ff232c69', edge: [5, '#ff0e1232'], ...p }, { t: 'i', img: ground, abs: [null, 0, 0, 0], w: W, h: LH }, { t: 'i', img: stars, abs: [0, 0, null, 0], w: W, h: up }, ...top, ...kids);
}
/** Seven days from Saturday, a star on the days `bits` says so. */
export async function weekStars(L: Look, bits: number): Promise<N> {
  const at = weekBit(today()), ls = weekLetters(), D = 36, on = await starDot(D);
  return row({ jc: 'b', al: 'c' }, ...ls.map((d, i) => { const lit = !!(bits & (1 << i)), c = colN({ w: D, h: D, r: D / 2, fit: true, bd: [2, i === at ? green(L) : L.line], op: i > at ? 0.6 : 1 });
    return colN({ k: `w${i}`, gap: 6, al: 'c', grow: 1 }, lit ? img(on, D) : c, tx(d, 13, i === at ? L.text : L.muted, { wt: i === at ? 900 : 700 })); }));
}
/** A class met for the first time (joining, a class already joined): its name in the same evening, who teaches it, who joins. */
export async function classSky(k: string, name: string, line: string, who: N | null, lit = 9): Promise<N> {
  return sky({ W: Math.round(innerWidth - 32), H: who ? skyTop(9) + 116 : 140, n: 9, lit }, { k, p: [0, 10, 0, 16] }, row({ gap: 6, al: 'e' },
    colN({ grow: 1, gap: 3, p: [skyTop(9), 0, 18, 0], self: 'e' }, tx(name, ...big(26)), line ? tx(line, 16, alpha(WHITE, 0.88), { wt: 700 }) : null), who));
}
/** The small evening round with one star: a Good that has just arrived, in a row. */
export const starDot = (d: number) => svgArt('cl-wk', `<circle cx="18" cy="18" r="18" fill="#374698"/>${spark(18, 18, 11.5)}`, d, d, WHITE, '0 0 36 36');
/** After a Good (the teacher's page) and when the teacher's word arrives (the student's): their star lights in the evening
 *  sky, joined to the others, their character glad under it. `under` keeps its own room at the far side (rows of chips run to the edge). */
export async function starCard(L: Look, o: Omit<Sky, 'W' | 'H'> & { k: string; kicker: string; title: string; line: string; who: N | null; tap?: string }, ...under: (N | null | false)[]): Promise<N> {
  const W = Math.round(innerWidth - 32);
  const top = await sky({ ...o, W, H: o.who ? 152 : 130 }, { r: 0, edge: undefined, p: [0, 10, 0, 16] }, row({ gap: 6, al: 'e' }, colN({ grow: 1, gap: 3, p: [skyTop(o.n) + 2, 0, 18, 0], self: 'e' }, tx(upper(o.kicker), 14, '#ffffe08a', { wt: 900, ls: dir() === 'rtl' ? 0 : 0.4, ln: 2 }),
    tx(o.title, ...big(25)), o.line ? tx(o.line, 15, alpha(WHITE, 0.88), { wt: 700 }) : null), o.who));
  return colN({ k: o.k, r: 24, clip: true, bg: L.card, bd: [2, '#ff374698'], edge: [4, '#ff141a44'], tap: o.tap, label: o.tap ? o.title : undefined }, top, under.some(Boolean) ? colN({ p: [12, 0, 14, 14], gap: 10 }, ...under) : null);
}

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
        tx(o.kicker, 14, soft, { wt: 900, ln: 2 }), tx(o.title, ...big(26)), o.line ? colN({ p: [0, o.who ? 0 : innerWidth < 360 ? 40 : 78, 0, 0] }, tx(o.line, 15, soft, { wt: 700 })) : null,
        o.pill ? row({ p: [4, 11, 4, 11], r: 99, bg: WHITE, fit: true, self: 's' }, tx(o.pill, 14, h.e, { wt: 900, ln: 1 })) : null,
        steps ? colN({ gap: 6 }, steps, tx(p!.say, 14, soft, { wt: 800 })) : null,
        o.book ? row({ minH: 36, p: [6, 13, 6, 10], gap: 6, r: 12, bg: alpha('#ff000000', 0.16), fit: true, self: 's', tap: o.book.tap, label: o.book.label }, img(bookK, 18), tx(o.book.label, 14, WHITE, { wt: 800, ln: 1 })) : null),
      o.who ?? null),
    under.some(Boolean) ? colN({ p: [14, 14, 14, 14], gap: 10 }, ...under) : null);
}
