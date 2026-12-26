// Everyday clothes drawn the costume way (Marwan 2026-12-24: "make the characters from the same place you made the
// costumes"): the same turned solids, sleeves that grow out of the shoulder, open hands, one hard shade, a stance of its
// own. Only the body, the clothes, the hands and the pose are new; the head is the figure's own (headOf), so the face,
// eyes, beard and proportions stay his. Stills only for now (bench/everyday.html); nothing in the app uses it yet.
//  - man, boy: the white thobe, its stand collar and buttoned placket, plain cuffs, brown shoes; the kufi is his own.
//  - woman, girl: a long abaya in her colour, the hijab as a soft hood round the face falling over the shoulders, the
//    toes of her shoes under the hem.
import { Egg, Lathe, View, both, curve, fill, inside, line, mass, oval, poly, shift, tube, type Key, type P2, type P3, type Tone } from '../dayCostume3d';
import { HEAD_D, behindBody, cuffHand, headAt, headOf, headShade, posed, sleeve, type Fig, type HeadPose, type Limb, type Sleeve, type StandPose, type Xp } from './dayCommon';
import { bareFace, dome } from './dayKit/parts';
import { HANDS, handArt, type HandName } from './dayKit/hand';
import { lit, turned as round } from './dayKit/stuff';
import type { Acting } from './daySuitFace';
import { COSTUME_KIT } from '../dayFigure';
import { Bent, type Bend } from './everydayBend';

/** The thobe's one accent under the ink finish (collar and cuffs). */
export const THOBE_ACCENT = '#1E8A6E';
export interface DayPose extends StandPose {
  xp?: Xp; arms?: [Limb, Limb];
  /** Each foot moved from where it stands, and how far its toes turn out (degrees). */
  feet?: [P3, P3]; toes?: [number, number];
  /** Each shoe's heel raised (degrees: up on its toe). */ tip?: [number, number];
  /** Taken apart for the skeleton (./everydayRig.ts): what moves by itself, each piece as drawn, without the arms. */
  rig?: Record<string, string>;
  /** Round two (the costume kit's finish): a drawn line round every part, the light on the cloth, the lit face and the kit's hands. */
  ink?: boolean; act?: Acting; lid?: number;
  /** Each hand's shape in the kit (kit/hand.ts HANDS), instead of the one its arm names. */ grip?: [HandName?, HandName?];
  /** Drawn on the robe, over its cloth and under its shade: (the robe, the view) => svg. */ mark?: (L: Lathe, v: View) => string;
  /** The body bent (./everydayBend.ts): leaning, sitting, running. */ bend?: Bend;
  /** Legs of their own (sitting, running): the robe stops at `seat` and each leg is a cloth tube hip, knee, ankle with its shoe. */
  legs?: [Leg, Leg]; seat?: number;
  /** With legs of their own standing wide (crouching, landing): the robe goes on down between the legs as one cloth, rising between them. */
  tent?: boolean;
  /** Standing wide in the robe: it widens from the hips into a broad A and its hem rises between the legs (0..0.5). */
  spread?: number;
  /** The hem blown up by a rush of air from below (0..1): raised, rippling. */
  lift?: number;
  /** With `whip`: the side the wind throws the hem highest (degrees round him as seen: 0 the side facing us, 90 one side, -90 the other). */
  whipAt?: number;
  /** The robe whipped up by a wind from below (0 to 1): its skirt flares into a bell, the hem blows up in three points, his trousered shins show under it. */
  whip?: number;
  /** The abaya and the hijab blown sideways (units at the hem, + her left); with `whip` her scarf's end streams out that way. Her hem stays down at her shoes. */
  gust?: number;
  /** His cap off his head: lifted (units, up), moved sideways and turned (degrees), in the head's own space. */
  cap?: [up: number, x: number, turn: number];
  /** All of him moved down (sitting on the floor: the floor stays where it was). */ drop?: number;
}
/** A leg in his robe: hip, knee and ankle (standing body space), the shoe's tip raised from flat and turned out (degrees). */
export interface Leg { h: P3; k: P3; a: P3; toe?: number; yaw?: number }
/** The views of a pose: the body's, the arms' (carried by the chest when he bends) and the pose with the head moved onto the bent neck. */
function views(deg: number, o: DayPose): { v: View; va: View; o: DayPose } {
  if (!o.bend) { const v = new View(deg, o.post); return { v, va: v, o }; }
  const v = new Bent(deg, o.post, o.bend), va = new Bent(deg, o.post, o.bend, true), up = new View(deg, o.post), [X, Y] = v.at([0, 56, 0]), hd = o.head ?? {};
  return { v, va, o: { ...o, bow: 0, head: { ...hd, x: (hd.x ?? 0) + X - up.at([0, 56, 0])[0], y: (hd.y ?? 0) + Y - 56, tilt: (hd.tilt ?? 0) + v.turn(60), turn: (hd.turn ?? 0) + (o.bend.twist ?? 0) } } };
}
const n = (x: number) => Math.round(x * 100) / 100;
/** The figure's own cloth and headwear colours (figure.ts CLOTH, HEADC): the same choices, the costume's way of shading. */
export const CLOTH: [string, string][] = [['#FFFFFF', '#DCE6F3'], ['#F7EBD3', '#E6D3AE'], ['#E2C08E', '#CCA46C'], ['#A9B4C4', '#8E9AAD'],
  ['#33407A', '#26305F'], ['#3A3D4A', '#2A2C36'], ['#3CC37A', '#2BA663'], ['#4EA8F5', '#3189DA'], ['#D1435A', '#B12F46'], ['#7E63E0', '#6549C4']];
export const HEADC: [string, string][] = [['#FFFFFF', '#DCE6F3'], ['#33343F', '#22232B'], ['#33407A', '#26305F'], ['#2FB27A', '#22935F'],
  ['#D1435A', '#B12F46'], ['#7E63E0', '#6549C4'], ['#FF8FB1', '#EE7298'], ['#EBD3AC', '#D6BA8C']];
/** A cloth's one shade in its own richer, darker colour (the standard: never grey); white takes a cool blue. */
export function tone([c, d]: [string, string]): Tone {
  if (c === '#FFFFFF') return { c, sh: '#5B76B4', op: 0.25 };
  const k = (h: string) => [0, 2, 4].map((i) => parseInt(h.slice(1 + i, 3 + i), 16));
  const [a, b] = [k(c), k(d)], deep = a.map((x, i) => Math.max(0, Math.round(b[i] - (x - b[i]) * 2.2 - 18)));
  return { c, sh: `#${deep.map((x) => x.toString(16).padStart(2, '0')).join('')}`, op: 0.42 };
}
export const lighter = (t: Tone, k: number): string => `#${[0, 2, 4].map((i) => Math.min(255, Math.round(parseInt(t.c.slice(1 + i, 3 + i), 16) + (255 - parseInt(t.c.slice(1 + i, 3 + i), 16)) * k)).toString(16).padStart(2, '0')).join('')}`;
export const SHOE: Tone = { c: '#8A5634', sh: '#3B1610', op: 0.42, hi: '#B98058' }, SOLE: Tone = { c: '#5A3320', sh: '#2A0E08', op: 0.4 };
/** The same cloth with the kit's finish: its lit edge, the light thrown back in its shade, a line round it. */
export function inked(t: Tone): Tone {
  if (t.c === '#FFFFFF') return { c: '#FFFDF8', sh: '#5A5FB4', op: 0.36, hi: '#FFFFFF', back: '#CCD0EE', ink: '#2E3166' };
  const k = (h: string) => [0, 2, 4].map((i) => parseInt(h.slice(1 + i, 3 + i), 16)), hx = (a: number[]) => `#${a.map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('')}`;
  const c = k(t.c), d = k(t.sh);
  return { ...t, op: Math.max(t.op, 0.45), hi: lighter(t, 0.45), back: hx(c.map((x, i) => x * 0.55 + d[i] * 0.45)), ink: hx(d.map((x) => x * 0.55)) };
}
export const SHOE_INK: Tone = { c: '#8A5634', sh: '#36120E', op: 0.48, hi: '#C88C5C', back: '#9C5846', ink: '#2C0E0C' }, SOLE_INK: Tone = { c: '#5A3320', sh: '#2A0E08', op: 0.45, ink: '#22090A' };
/** Skin with a line round it (the kit's hands): skin 2 is the costume recipe's own. */
export function skinInk(f: Fig): Tone {
  if (f.skin === 2) return { c: '#F5B092', sh: '#B4566A', op: 0.55, hi: '#FFD9C2', back: '#EE9C8C', ink: '#6B2A2C' };
  const [c, sh] = COSTUME_KIT.skin[f.skin]; return inked({ c, sh, op: 0.55 });
}
const KIT_HAND: Record<string, HandName> = { fist: 'fist', point: 'point', wave: 'open', palm: 'flat', raise: 'open', cup: 'flat', grip: 'fist', thumb: 'fist', hip: 'hip', heart: 'hip', rest: 'loose', loose: 'loose' };
/** A cuff and the kit's hand coming out of it (common.ts cuffHand, with ../kit/hand.ts drawing the hand). */
function kitCuff(v: View, f: Fig, d: number, l: Limb, s: Sleeve, c: { tone: Tone; w: [number, number]; long: number; trim: string; lining: string }, name: HandName): { under: string; over: string; d: string[]; hand: string[] } {
  const [ux, uy] = s.dir, W = s.wrist, T = (a: number, w: number): P2 => [W[0] + ux * a - uy * w, W[1] + uy * a + ux * w], q = (p: P2) => `${n(p[0])},${n(p[1])}`;
  const bulge = (w: number) => -2 * s.open * w * 0.8, ring = (a: number, w: number, back = false) => `${back ? '' : `M${q(T(a, -w))}`}Q${q(T(a + bulge(w), 0))} ${q(T(a, back ? -w : w))}`;
  const band = (a: number, b: number, w0: number, w1: number) => `${ring(a, w0)}L${q(T(b, w1))}${ring(b, w1, true)}Z`;
  const mouth = (a: number, w: number) => poly(oval(0, 0, Math.abs(s.open) * w * 0.8, w, 40).map(([x, y]) => T(a + x, y)));
  const way = `M${q(T(0.5, -60))}L${q(T(0.5, -c.w[0]))}${ring(0.5, c.w[0], false).replace(/^M[^Q]*/, '')}L${q(T(0.5, 60))}L${q(T(140, 60))}L${q(T(140, -60))}Z`, faces = s.open > 0.04;
  const ang = l.ang ?? Math.atan2(uy, ux), side = (d * (v.c < -0.05 ? -1 : 1)) as 1 | -1, h = handArt(HANDS[name as keyof typeof HANDS] ?? HANDS.loose, T(c.long - 8, 0), ang, skinInk(f), side, 0.76);
  const cuffD = band(-3, c.long, c.w[0], c.w[1]);
  const inner = (faces ? fill(mouth(c.long, c.w[1]), c.lining) : '') + h.back + h.front + mass([cuffD], c.tone, { dx: -2.6, dy: -2.6 }) + line(ring(c.long - 1.2, c.w[1]), c.trim, 2.8);
  const D = [cuffD, ...(faces ? [mouth(c.long, c.w[1])] : []), ...h.d];
  return s.open > -0.1 ? { under: '', over: both([way], inner), d: D, hand: h.d } : { under: both([way], inner), over: '', d: D, hand: h.d };
}
/** His kufi in the round: a crocheted dome on a band, a ring of open stitches and five studs, turned with his head (head space). */
export function kufi(v: View, [c, d]: [string, string]): string {
  const T = inked(tone([c, d])), D = new Lathe(dome(-81, 43, 56, 53, -2, -2)), B = new Lathe([[-44, 58, 55, 0, -2], [-38.5, 58.8, 55.8, 0, -2], [-33.5, 58.2, 55.2, 0, -2]]);
  const holes = [[-55, 13, 16]].map(([y, r, m], j) => Array.from({ length: m }, (_, i) => { const t = (i + (j % 2) * 0.5) * (360 / m) - 180; return D.face(t, y, v) < 0.12 ? '' : fill(D.decal(t, y, oval(0, 0, r * 0.22, r * 0.17, 14), v), '#9AA8D2', ' fill-opacity=".4"'); }).join('')).join('');
  const studs = [-50, -25, 0, 25, 50].map((t) => (D.face(t, -58, v) < 0.15 ? '' : fill(D.decal(t, -58, [[0, -4.2], [4.2, 0], [0, 4.2], [-4.2, 0]], v), T.sh, ' fill-opacity=".7"'))).join('');
  return mass([D.outline(v)], T, { ...lit(round(D, v, 0.4), 'knit', T), over: holes + studs }) + mass([B.outline(v)], T, { dx: -3, dy: -2.4, over: line(B.ring(() => -38.6, v), T.sh, 1.4, ' stroke-opacity=".5"') });
}
/** Where a loose bit springs from when there is no kufi to knock crooked: the crown, a little towards the back of the head (head
 *  space, as seen in `v`), higher over a hood's cloth. */
/** Whether she wears a hijab or a niqab (4, 5 and the earned hijabs 10, 11): a girl may go without, or in a knit cap. */
export const hooded = (f: Fig) => f.body % 2 === 1 && (f.head === 4 || f.head === 5 || f.head === 10 || f.head === 11);
/** What a moment knocks loose where there is no kufi: the scarf's end (`cloth`: hijab, niqab, shemagh, turbans), hair poking out
 *  from under a cap (`cap`: knit cap, peci), a tuft of hair (`hair`) or one stray hair on a bare head (`one`). */
export type TuftKind = 'cloth' | 'cap' | 'hair' | 'one';
export const tuftRoot = (v: View, kind: TuftKind): P2 => {
  if (kind === 'hair' || kind === 'one') return v.at([0, -58, -20]);
  // (on the back edge of the head as seen, tucked inside it: the scarf's end behind the jaw, the hair under a cap at the temple)
  const y = kind === 'cloth' ? -6 : -34, bx = -Math.sign(v.s) || 1; let best: P2 = v.at(HOOD.pt(180, y));
  for (let t = 0; t < 360; t += 3) { const q = v.at(HOOD.pt(t, y)); if (bx * q[0] > bx * best[0]) best = q; }
  return [best[0] - bx * (kind === 'cloth' ? 14 : 12), best[1]];
};
/** The moment's loose bit for a head with no kufi (a moment knocks it out as it would knock a kufi crooked): the scarf's end flicked
 *  out from behind the head, a soft band widening to a slanted cut, its end turned over so the paler underside shows (`cloth`, in
 *  the headwear's colour; never a point, never an ear), a lock of hair (`cap`, `hair`) or one stray hair (`one`). Drawn from
 *  `tuftRoot`, behind the head; its bone turns it about that root. */
export function tuftArt(v: View, kind: TuftKind, pair: [string, string]): string {
  const [rx, ry] = tuftRoot(v, kind), bx = -Math.sign(v.s) || 1, sc = kind === 'cloth' ? 0.95 : 1.6, P = (x: number, y: number) => `${(rx + bx * x * sc).toFixed(2)},${(ry + y * sc).toFixed(2)}`;
  const T = inked(tone(pair));
  if (kind === 'cloth') {
    const d = `M${P(-6, -12)}C${P(12, -13)} ${P(26, -6)} ${P(38, 0)}C${P(46, 4)} ${P(54, 4)} ${P(62, 0)}L${P(58, 22)}C${P(50, 24)} ${P(44, 26)} ${P(36, 22)}C${P(26, 16)} ${P(14, 12)} ${P(4, 12)}C${P(0, 12)} ${P(-4, 12)} ${P(-6, 12)}Z`;
    const under = `M${P(52, 23.5)}C${P(55, 17)} ${P(58, 9)} ${P(60.5, 1.5)}L${P(62, 0)}L${P(58, 22)}Z`;
    const fold = `M${P(4, -2)}C${P(16, -1)} ${P(26, 4)} ${P(36, 9)}C${P(42, 12)} ${P(48, 12)} ${P(52, 11)}M${P(12, 6)}C${P(22, 8)} ${P(30, 14)} ${P(40, 17)}`;
    return mass([d], T, { dx: -1.4, dy: -1.6, over: `<path d="${under}" fill="${lighter(T, 0.3)}" stroke="${T.sh}" stroke-width="1.2" stroke-opacity=".8"/><path d="${fold}" fill="none" stroke="${T.sh}" stroke-width="1.8" stroke-linecap="round" stroke-opacity=".7"/>` });
  }
  if (kind === 'hair' || kind === 'cap') {
    // (a cowlick: one lock sweeping up and curling back, a small one beside it, the hair's own sheen along the big one)
    const big = `M${P(-5, 3)}C${P(-8, -9)} ${P(0, -21)} ${P(12, -21)}C${P(18, -21)} ${P(19, -14)} ${P(14, -13)}C${P(9, -12)} ${P(5, -8)} ${P(4, 3)}Z`;
    const small = `M${P(-1, 3)}C${P(-8, -3)} ${P(-11, -10)} ${P(-8, -15)}C${P(-6, -10)} ${P(-2, -5)} ${P(4, -1)}Z`;
    return mass([small, big], T, { dx: -1, dy: -1.2, over: `<path d="M${P(0, -8)}C${P(2, -14)} ${P(7, -18)} ${P(12, -18)}" fill="none" stroke="${lighter(T, 0.35)}" stroke-width="1.8" stroke-linecap="round" stroke-opacity=".8"/>` });
  }
  return `<path d="M${P(0, 2)}Q${P(-3, -10)} ${P(4, -16)}Q${P(10, -20)} ${P(9, -13)}" fill="none" stroke="${T.ink}" stroke-width="2.4" stroke-linecap="round"/>`;
}
export const skinNeck = (f: Fig) => (f.skin > 3 ? '#8E5530' : '#D97F5E');

// ---------- the thobe (man, boy)
/** The robe widened below the hips for a wide stance (`spread`). */
function spreadRobe(k: number): Lathe {
  const sm = (t: number) => { const u = Math.min(1, Math.max(0, t)); return u * u * (3 - 2 * u); };
  return new Lathe(ROBE_KEYS.map(([y, a, b]) => [y, a * (1 + k * sm((y - 118) / 88)), b * (1 + k * 0.35 * sm((y - 118) / 88))]));
}
const ROBE_KEYS: [number, number, number][] = [[52, 30, 27], [63, 44, 37], [77, 53, 44], [93, 53, 44], [110, 50, 42], [128, 51, 43], [150, 55, 46], [176, 59, 50], [198, 62, 53], [206, 62.5, 53.5]];
export const THOBE = new Lathe([[52, 30, 27], [63, 44, 37], [77, 53, 44], [93, 53, 44], [110, 50, 42], [128, 51, 43], [150, 55, 46], [176, 59, 50], [198, 62, 53], [206, 62.5, 53.5]]);
export const THOBE_ARM: [number, number, number] = [19, 16.5, 14.5];
export const THOBE_REST: [Limb, Limb] = [
  { s: [-42, 85, 0], e: [-68, 116, -2], h: [-73, 152, 14] },
  { s: [42, 85, 0], e: [70, 116, -2], h: [75, 152, 12] },
];
/** The cap moved off the head (a wind lifts it; it lands crooked): about its own middle, over the crown. */
const capOff = (svg: string, c?: [number, number, number]) => c ? `<g transform="translate(${n(c[1])} ${n(-c[0])}) rotate(${n(c[2])} 0 -78)">${svg}</g>` : svg;
function thobe(f: Fig, deg: number, o0: DayPose): string {
  const R = o0.spread || o0.whip ? spreadRobe((o0.spread ?? 0) + (o0.whip ?? 0) * 0.42) : THOBE;
  const { v, va, o } = views(deg, o0), hv = new View(deg + (o.head?.turn ?? 0)), T0 = tone(CLOTH[f.outC] ?? CLOTH[0]), T = o.ink ? inked(T0) : T0, front = v.c;
  const foot = o.feet ?? ([[0, 0, 0], [0, 0, 0]] as [P3, P3]), toes = o.toes ?? [8, 8], arms = o.arms ?? THOBE_REST;
  const bow = (y: number, k: number) => (th: number) => y + k * Math.cos(((th + deg) * Math.PI) / 180);
  // (with the kit's ink finish a white thobe gets one quiet accent: a deep green line round the collar and the cuffs; the hem stays pale)
  const seam = lighter({ ...T, c: T.sh }, 0.35), white = T0.c === '#FFFFFF', hemTrim = white ? '#C5D0E6' : seam, trim = white && o.ink ? THOBE_ACCENT : hemTrim;
  // ---- the arms first: they darken what they lie on
  const A = arms.map((l, i) => {
    const d = i ? 1 : -1, hole = R.patch(oval(90 * d, 81, 27, 14, 72), v), s0 = va.at(l.s);
    const s = sleeve(va, d, l, T, { w: THOBE_ARM, hand: 17, hole, lit: [poly(oval(s0[0], s0[1] + 2, 23, 23, 28)), hole] });
    const cuff = { tone: T, w: [14.2, 15.4] as [number, number], long: 8, trim, lining: white ? '#E2E8F3' : lighter(T, 0.25) };
    const c = o.ink ? kitCuff(va, f, d, l, s, cuff, o.grip?.[i] ?? KIT_HAND[l.hand ?? 'rest'] ?? 'loose') : cuffHand(v, f, d, l, s, cuff, R);
    return { ...s, front: [...s.front, ...c.d], shade: s.front, hs: [...c.hand, poly(oval(...s.wrist, 15, 15, 32))], hole, under: c.under, over: c.over, top: !!l.over };
  }).sort((p, q) => p.z - q.z);
  const cast = (x: number, y: number) => A.filter((a) => !a.behind).flatMap((a) => [...a.shade.map((d) => shift(d, x, y)), ...a.hs.map((d) => shift(d, x * 0.5, y * 0.5))]), head0 = headShade(f, v, o, 2, 10);
  // ---- the shoes under the hem
  const order = [0, 1].sort((a, b) => v.z([a ? 30 : -30, 0, 0]) - v.z([b ? 30 : -30, 0, 0]) || a - b);
  const shoes = order.map((i) => {
    const d = i ? 1 : -1, [X, Y, Z] = foot[i], yaw = d * toes[i], c = Math.cos((yaw * Math.PI) / 180), q = Math.sin((yaw * Math.PI) / 180), P = (x: number, y: number, z: number): P3 => [d * 27 + X + x * c + z * q, y + Y, 6 + Z - x * q + z * c];
    const sh = (o.bend?.shin ?? 0) - (o.tip?.[i] ?? 0), e = new Egg(P(0, 207, 12), [17, 9, 26], -4 - sh, yaw), sole = new Egg(P(0, 213, 12), [18, 3.6, 27], -sh, yaw);
    const svg = o.ink ? mass([sole.outline(v)], SOLE_INK) + mass([e.outline(v)], SHOE_INK, { ...lit(round(e, v, 0.36), 'leather', SHOE_INK, { k: 0.7 }) }) : mass([sole.outline(v)], SOLE) + mass([e.outline(v)], SHOE, { dx: -3, dy: -3.4 });
    if (o.rig) o.rig[`shoe${i}`] = svg;
    return svg;
  }).join('');
  // ---- legs of their own (sitting, running): cloth tubes in his robe, the far one first, each with its hem and shoe
  // (a robe whipped up shows his trousered shins down to the shoes: legs under the robe, from the feet)
  const shins: Leg[] | undefined = !o.legs && o.whip ? foot.map(([X, Y, Z], i) => { const d = i ? 1 : -1; return { h: [d * 13 + X * 0.3, 150 + Y * 0.3, Z * 0.3], k: [d * 15 + X * 0.7, 178 + Y * 0.7, 3 + Z * 0.7], a: [d * 27 + X, 202 + Y, 6 + Z], toe: o.tip?.[i] ?? 0, yaw: toes[i] } as Leg; }) : undefined;
  const L = (o.legs ?? shins ?? []).map((g, i) => {
    const d = i ? 1 : -1, pts = [g.h, g.k, g.a], w = [21, 17.5, 14.5], D = tube(pts, w, v), yaw = d * (g.yaw ?? 8), toe = g.toe ?? 0;
    const c = Math.cos((yaw * Math.PI) / 180), q = Math.sin((yaw * Math.PI) / 180), at = (x: number, y: number, z: number): P3 => [g.a[0] + x * c + z * q, g.a[1] + y, g.a[2] - x * q + z * c];
    const e = new Egg(at(0, 6, 9), [16, 8.5, 24], -4 - toe, yaw), sole = new Egg(at(0, 12, 9), [17, 3.4, 25], -toe, yaw);
    const shoe = mass([sole.outline(v)], SOLE_INK) + mass([e.outline(v)], SHOE_INK, { ...lit(round(e, v, 0.36), 'leather', SHOE_INK, { k: 0.7 }) });
    const [ax, ay] = v.at(g.a), [kx, ky] = v.at(g.k), l = Math.hypot(ax - kx, ay - ky) || 1, ux = (ax - kx) / l, uy = (ay - ky) / l;
    const hem = line(`M${n(ax - uy * 13.5 - ux * 3)},${n(ay + ux * 13.5 - uy * 3)}Q${n(ax + ux * 3)},${n(ay + uy * 3)} ${n(ax + uy * 13.5 - ux * 3)},${n(ay - ux * 13.5 - uy * 3)}`, hemTrim, 2.4);
    const knee = line(`M${n(kx - uy * 10 + ux * 6)},${n(ky + ux * 10 + uy * 6)}Q${n(kx + ux * 2)},${n(ky + uy * 2)} ${n(kx + uy * 6 + ux * 10)},${n(ky - ux * 6 + uy * 10)}`, T.ink ?? T.sh, 1.6, ' stroke-opacity=".35"');
    const leg = mass([D], T, { ...lit(round({ pts, w }, v, 0.36), 'cloth', T, { k: 0.8 }), over: knee + hem });
    return { z: v.z(g.k), back: v.z(g.k) < v.z(g.h) - 6, svg: shoe + leg };
  }).sort((p, q) => p.z - q.z);
  // ---- the robe: one long cloth from the collar to the ankle, a few long folds where it hangs from the hips
  const hemY = o.legs ? (o.seat ?? 156) : o.whip ? (th: number) => 203 - o.whip! * (12 + 34 * Math.max(0, Math.cos((2.6 * (th + deg) * Math.PI) / 180 - 0.5)) ** 3 + (o.whipAt === undefined ? 0 : 34 * Math.max(0, Math.cos(((th + deg - o.whipAt) * Math.PI) / 180)) ** 2)) : o.lift ? (th: number) => 203 - o.lift! * 16 + o.lift! * 6 * Math.sin((3 * th * Math.PI) / 180 + 0.8) : o.spread ? (th: number) => bow(203, 2.4)(th) - o.spread! * 34 * Math.cos((th * Math.PI) / 180) ** 2 : bow(203, 2.4), robeD = R.outline(v, 52, hemY), folds: string[] = [];
  for (const [t, y0, y1, b] of [[-150, 140, 198, 5], [-96, 150, 200, -6], [-30, 156, 201, 4], [40, 146, 200, -5], [104, 152, 199, 6], [160, 142, 198, -5]]) if (!o.legs) folds.push(R.fold([[t, y0], [t + b * 0.5, (y0 + y1) / 2], [t + b, y1]], v, 6));
  // (pulled across the chest by the arm that is raised or crossed: two short folds from the armhole)
  for (const a of A) if (!a.behind && a.top) folds.push(R.fold([[a.z > 0 ? 70 : -70, 92], [a.z > 0 ? 48 : -48, 100], [a.z > 0 ? 30 : -30, 104]], v, 4));
  const hemLine = o.legs ? '' : line(R.ring(typeof hemY === 'number' ? () => hemY : hemY, v), hemTrim, 2.4);
  // the placket down the front: a seam with three buttons, and the stand collar round the neck
  const placket = R.face(0, 100, v) > 0.05 ? line(R.line([[0, 58], [0, 84], [0, 112], [0, 132]], v), T.c === '#FFFFFF' ? '#B7C4DE' : seam, 2.6)
    + [74, 92, 110].map((y) => fill(R.decal(0, y, oval(0, 0, 2.8, 2.8, 18), v), white ? '#AFBCD8' : seam)).join('') : '';
  const light = o.ink ? lit(round(R, v, 0.36), 'cloth', T, { k: 0.8 }) : {};
  // (the robe going on down between wide legs: from the cut over each knee to the ankle, its hem rising between them)
  let tentSvg = '';
  if (o.tent && o.legs) {
    const S = typeof hemY === 'number' ? hemY : 156, [g0, g1] = o.legs, r = 54, up = Math.min(g0.k[1], g1.k[1]) + 10;
    const P = (p: P3) => v.at(p).map(n).join(',');
    const mid: P3 = [(g0.a[0] + g1.a[0]) / 2, up, (g0.a[2] + g1.a[2]) / 2];
    const bottom = `M${P([g0.a[0] - 8, g0.a[1] + 3, g0.a[2]])}Q${P([(g0.a[0] + mid[0]) / 2, g0.a[1] - 2, g0.a[2]])} ${P(mid)}Q${P([(g1.a[0] + mid[0]) / 2, g1.a[1] - 2, g1.a[2]])} ${P([g1.a[0] + 8, g1.a[1] + 3, g1.a[2]])}`;
    const d = `M${P([-r, S - 6, 0])}Q${P([g0.k[0] - 16, g0.k[1], g0.k[2]])} ${P([g0.a[0] - 8, g0.a[1] + 3, g0.a[2]])}` + bottom.replace(/^M[^Q]*/, '') + `Q${P([g1.k[0] + 16, g1.k[1], g1.k[2]])} ${P([r, S - 6, 0])}Z`;
    const crease = [g0, g1].map((g) => line(`M${P([g.h[0] * 0.5, S, g.h[2] + 4])}Q${P([g.k[0] * 0.8, (S + g.k[1]) / 2, g.k[2]])} ${P([mid[0] + (g.k[0] - mid[0]) * 0.4, up - 4, mid[2]])}`, T.ink ?? T.sh, 1.6, ' stroke-opacity=".3"')).join('');
    tentSvg = mass([d], T, { dx: -6, dy: -3, over: crease + line(bottom, hemTrim, 2.4) });
  }
  const robe = mass([robeD], T, { dx: -8, dy: -4, ...light, cast: [...folds, head0, ...cast(4, 8)], over: (o.mark?.(R, v) ?? '') + placket + hemLine, marks: o.ink ? fill(folds.join(''), T.ink!, ' fill-opacity=".28"') : undefined });
  const neck = fill(new Lathe([[40, 20, 20], [70, 22, 21]]).outline(v), skinNeck(f));
  const COL = new Lathe([[47, 25.5, 24.5], [58, 29.5, 28], [62, 31.5, 29.5]]), colD = COL.outline(v);
  const collar = mass([colD], T, { dx: -3.5, dy: 0, cast: [head0], over: line(COL.ring(() => 61.2, v), trim, o.ink && white ? 2.6 : 1.8) });
  // (for the skeleton: the robe without the arms' shade on it, which moves with them)
  if (o.rig) Object.assign(o.rig, { neck, collar, robe: mass([robeD], T, { dx: -8, dy: -4, cast: [...folds.slice(0, 6), head0], over: placket + hemLine }) });
  // ---- together: an arm that starts behind him comes back over him from the elbow on
  const far = A.filter((a) => a.far || a.behind).map((a) => a.under + a.svg + a.over).join('');
 let s = neck + tentSvg + robe + collar + (shins ? '' : L.filter((g) => !g.back).map((g) => g.svg).join('')), over = '';
  for (const a of A) if (!a.behind || !a.far) { const q = a.under + behindBody(a, [robeD]) + a.over; if (a.top) over += q; else s += q; }
  void front;
  const low = shins ? L.map((g) => g.svg).join('') : o.legs ? L.filter((g) => g.back).map((g) => g.svg).join('') : shoes;
  const out = posed(f, v, o, far, low, s, o.ink ? bareFace(f.head === 1 ? { ...f, head: 0, hair: 0 } : f, hv, { xp: o.xp ?? 'happy', gaze: o.head?.gaze, lid: o.lid, act: o.act }) + (f.head === 1 ? capOff(kufi(hv, HEADC[f.headC] ?? HEADC[0]), o.cap) : '') : headOf(f, hv.deg, o.xp, o.head), over);
  return o.drop ? `<g transform="translate(0 ${n(o.drop)})">${out}</g>` : out;
}

// ---------- the abaya and the hijab (woman, girl)
const ABAYA_KEYS: [number, number, number][] = [[52, 28, 25], [64, 41, 35], [78, 48, 40], [94, 50, 42], [110, 52, 44], [130, 55, 47], [156, 60, 51], [182, 65, 56], [204, 70, 60], [212, 71, 61]];
export const ABAYA = new Lathe(ABAYA_KEYS);
const smooth = (t: number) => { const u = Math.min(1, Math.max(0, t)); return u * u * (3 - 2 * u); };
/** The abaya in a wind: its skirt opened into a bell (k) and carried sideways (`gust` units at the hem), still falling to the shoes. */
function windAbaya(k: number, gust: number): Lathe {
  return new Lathe(ABAYA_KEYS.map(([y, a, b]) => { const s = smooth((y - 112) / 94); return [y, a * (1 + k * s), b * (1 + k * 0.35 * s), gust * s * s, 0] as Key; }));
}
export const ABAYA_ARM: [number, number, number] = [17.5, 16, 15.5];
export const ABAYA_REST: [Limb, Limb] = [
  { s: [-39, 84, 0], e: [-64, 114, -2], h: [-69, 150, 14] },
  { s: [39, 84, 0], e: [66, 114, -2], h: [71, 150, 12] },
];
/** The hood: round the head, closing under the chin, then falling over the shoulders to the chest like a khimar. */
const HOOD_KEYS: Key[] = [[-72, 0, 0], [-68, 25, 26, 0, -2], [-54, 46, 48, 0, -2], [-30, 57, 57, 0, -2], [0, 58, 56, 0, -2], [26, 56, 52, 0, -1], [44, 49, 45], [58, 52, 45], [74, 59, 49], [90, 62, 51], [110, 63, 52], [130, 64, 53], [146, 64, 53]];
export const HOOD = new Lathe(HOOD_KEYS);
function abaya(f: Fig, deg: number, o0: DayPose): string {
  const wind = o0.whip ?? 0, gust = o0.gust ?? 0, R = wind || gust || o0.spread ? windAbaya((o0.spread ?? 0) + wind * 0.4, gust) : ABAYA;
  const { v, va, o } = views(deg, o0), hv = new View(deg + (o.head?.turn ?? 0)), T0 = tone(CLOTH[f.outC] ?? CLOTH[8]), T = o.ink ? inked(T0) : T0, girl = f.body === 3;
  const H0 = tone(HEADC[f.headC] ?? HEADC[1]), H = o.ink ? inked(H0) : H0, foot = o.feet ?? ([[0, 0, 0], [0, 0, 0]] as [P3, P3]), arms = o.arms ?? ABAYA_REST;
  const bow = (y: number, k: number) => (th: number) => y + k * Math.cos(((th + deg) * Math.PI) / 180);
  const band = lighter({ ...T, c: T.sh }, 0.25), trim = lighter(T, 0.45);
  // ---- the arms: wide abaya sleeves, a band at the wrist
  const A = arms.map((l, i) => {
    const d = i ? 1 : -1, hole = R.patch(oval(90 * d, 83, 30, 15, 72), v), s0 = va.at(l.s);
    const s = sleeve(va, d, l, T, { w: ABAYA_ARM, hand: 16, hole, lit: [poly(oval(s0[0], s0[1] + 2, 21, 21, 28)), hole] });
    const cuff = { tone: { ...T, c: band }, w: [15.4, 16.6] as [number, number], long: 7, trim, lining: lighter(T, 0.3) };
    const c = o.ink ? kitCuff(va, f, d, l, s, cuff, o.grip?.[i] ?? KIT_HAND[l.hand ?? 'rest'] ?? 'loose') : cuffHand(v, f, d, l, s, cuff, R);
    return { ...s, front: [...s.front, ...c.d], shade: s.front, hs: [...c.hand, poly(oval(...s.wrist, 15, 15, 32))], hole, under: c.under, over: c.over, top: !!l.over };
  }).sort((p, q) => p.z - q.z);
  const cast = (x: number, y: number) => A.filter((a) => !a.behind).flatMap((a) => [...a.shade.map((d) => shift(d, x, y)), ...a.hs.map((d) => shift(d, x * 0.5, y * 0.5))]);
  // ---- the toes of her shoes under the hem
  const shoes = [-1, 1].map((d, i) => { const [X, Y, Z] = foot[i], e = new Egg([d * 26 + X, 210 + Y, 40 + Z], [15, 8.5, 24], -4, d * 6), svg = o.ink ? mass([e.outline(v)], SHOE_INK, { ...lit(round(e, v, 0.36), 'leather', SHOE_INK, { k: 0.7 }) }) : mass([e.outline(v)], SHOE, { dx: -3, dy: -3.4 }); if (o.rig) o.rig[`shoe${i}`] = svg; return [v.z(e.o), svg] as [number, string]; }).sort((a, b) => a[0] - b[0]).map((q) => q[1]).join('');
  // ---- the abaya: long, falling straight from the shoulders, gently wider at the hem; a band down the front
  // (in a wind its hem ripples and lifts a little on one side, never above her shoes)
  const W = 6, rise = (th: number) => (o.whipAt === undefined ? 0 : wind * 9 * Math.max(0, Math.cos(((th + deg - o.whipAt) * Math.PI) / 180)) ** 2);
  const wave = (y: number, k = 2.4 + wind * 4) => (th: number) => bow(y, 3)(th) + k * Math.cos((th * Math.PI * W) / 180 + wind * 0.8) - rise(th);
  const robeD = R.outline(v, 52, wave(206)), folds: string[] = [];
  for (let i = 0; i < W; i++) { const t = ((i + 0.5) * 360) / W - 180, long = i % 2; folds.push(R.fold([[t, 207 - rise(t)], [t - 1 - wind * 6, 186], [t - 3 - wind * 10, long ? 140 : 158]], v, 7)); }
  const front = R.face(0, 150, v) > 0.05 ? line(R.line([[-3.5, 100], [-3.5, 150], [-3.5, 205]], v), band, 4.6) + line(R.line([[3.5, 100], [3.5, 150], [3.5, 205]], v), trim, 1.6) : '';
  // (a girl without a hijab: her own hair or cap over a neck and a round collar, the abaya's band colour, as the thobe's)
  const hd = headAt(f, v, o), covered = hooded(f), hood = covered ? hijab(f, hv, H, o, girl ? 124 : 143, o.rig) : undefined;
  const cape = hood ? shift(hood.cape, 1 + hd.x, 5 + hd.y) : headShade(f, v, o, 2, 10);
  const neck = covered ? '' : fill(new Lathe([[40, 19, 19], [70, 21, 20]]).outline(v), skinNeck(f));
  const COL = new Lathe([[47, 24, 23], [58, 27.5, 26], [62, 29.5, 27.5]]);
  const collar = covered ? '' : mass([COL.outline(v)], { ...T, c: band }, { dx: -3.5, dy: 0, cast: [cape], over: line(COL.ring(() => 61.2, v), trim, 1.8) });
  if (o.rig && !covered) Object.assign(o.rig, { neck, collar });
  const headArt = hood ? hood.svg : o.ink ? bareFace(f, hv, { xp: o.xp ?? 'happy', gaze: o.head?.gaze, lid: o.lid, act: o.act }) : headOf(f, hv.deg, o.xp, o.head);
  const light = o.ink ? lit(round(R, v, 0.36), 'cloth', T, { k: 0.8 }) : {}, marks = o.ink ? fill(folds.join(''), T.ink!, ' fill-opacity=".28"') : undefined;
  const robe = mass([robeD], T, { dx: -8, dy: -4, ...light, cast: [...folds, cape, ...cast(3, 6)], over: front + line(R.ring(wave(205.4), v), band, 2.6), marks });
  if (o.rig) o.rig.robe = mass([robeD], T, { dx: -8, dy: -4, cast: [...folds, cape], over: front + line(R.ring(wave(205.4), v), band, 2.6) });
  // ---- together (her scarf's end, streaming in the wind, behind everything)
  const far = (gust && wind ? scarfTail(v, H, Math.sign(gust), wind, girl) : '') + A.filter((a) => a.far || a.behind).map((a) => a.under + a.svg + a.over).join('');
  let s = neck + robe + collar, over = '';
  for (const a of A) if (!a.behind || !a.far) { const q = a.under + behindBody(a, [robeD]) + a.over; if (a.top) over += q; else s += q; }
  return posed(f, v, o, far, shoes, s, headArt, over);
}
/** The end of her hijab caught by the wind: a soft band from behind her head, widening and rippling up and out to one side (d)
 *  like a flag, its end a slanted cut with a corner (cloth, never a point or a round tube). */
function scarfTail(v: View, H: Tone, d: number, k: number, girl: boolean): string {
  const g = girl ? 0.9 : 1, [rx, ry] = v.at([d * 30, 40, -30]), len = 140 * g * (0.6 + 0.4 * k), N = 30, dx = d * 0.74, dy = -0.67, top: P2[] = [], bot: P2[] = [], mid: [P2[], P2[]] = [[], []];
  const px = -dy * d, py = dx * d;
  for (let i = 0; i <= N; i++) {
    const u = i / N, x = rx + dx * len * u, y = ry + dy * len * u, w = g * (12 + 9 * u), ramp = Math.min(1, u * 1.8);
    const at = 11 * g * ramp * Math.sin(Math.PI * 2.3 * u + 0.2), ab = 11 * g * ramp * Math.sin(Math.PI * 2.3 * u + 1.2);
    top.push([x + px * (w + at), y + py * (w + at)]); bot.push([x - px * (w - ab), y - py * (w - ab)]);
    if (u > 0.14 && u < 0.92) { const am = (at + ab) * 0.5; mid[0].push([x + px * (w * 0.3 + am), y + py * (w * 0.3 + am)]); mid[1].push([x - px * (w * 0.4 - am), y - py * (w * 0.4 - am)]); }
  }
  // (the end: cut on a slant, its top corner carried further by the wind)
  const e = top[N], b = bot[N], corner: P2 = [e[0] + dx * 16 * g, e[1] + dy * 16 * g], back: P2 = [b[0] - dx * 4 * g, b[1] - dy * 4 * g];
  const P = (p: P2) => `${n(p[0])},${n(p[1])}`;
  const D = `M${top.map(P).join('L')}Q${P([e[0] + dx * 10 * g, e[1] + dy * 10 * g])} ${P(corner)}Q${P([(corner[0] + back[0]) / 2 - px * 2, (corner[1] + back[1]) / 2 - py * 2])} ${P(back)}L${bot.reverse().map(P).join('L')}Z`;
  return mass([D], H, { dx: -4, dy: -3, over: mid.map((m) => line(curve(m), H.ink ?? H.sh, 1.5, ' stroke-opacity=".32"')).join('') });
}
/** The hijab: a soft hood framing the face, its folds running from the temple under the chin; the face is the figure's
 *  own, bare of its own headwear (its glasses kept). */
export function hijab(f: Fig, v: View, H: Tone, o: DayPose, low = 143, rig?: Record<string, string>): { svg: string; cape: string } {
  // (in a wind the part over her shoulders and chest is carried a little sideways and ripples at its edge; it still covers her chest)
  const gust = o.gust ?? 0, wind = o.whip ?? 0, HD = gust || wind ? new Lathe(HOOD_KEYS.map(([y, a, b, x = 0, z = 0]) => { const s = smooth((y - 50) / 96); return [y, a * (1 + wind * 0.08 * s), b, x + gust * 0.3 * s, z] as Key; })) : HOOD;
  const bare: Fig = { ...f, head: 0, hair: 0 }, open = oval(0, 5, 41, 43, 80), rim = open.map(([x, y]) => [(Math.asin(Math.max(-1, Math.min(1, x / HD.at(y).a))) * 180) / Math.PI, y] as P2);
  const hole = HD.patch(rim, v), loop = rim.map(([t, y]) => { const p = HD.pt(t, y); return [v.x(p), y] as P2; }), shows = v.c > -0.3;
  const hem = (t: number) => low + 3 * Math.cos((t * Math.PI * 3) / 180 + 0.6) + 2.4 * Math.cos(((t + v.deg) * Math.PI) / 180) + wind * 4 * Math.cos((t * Math.PI * 5) / 180 + 1.3) - wind * 12 * Math.max(0, Math.sign(gust) * Math.sin((t * Math.PI) / 180)) ** 2;
  const cloth = HD.outline(v, -72, hem), inner = lighter({ ...H, c: H.sh }, 0.2);
  // (under a niqab the face has no nose, as the figure draws it: the veil lies where it was)
  const noNose = (svg: string) => (f.head === 5 ? svg.replace(/(<g data-p="n">(?:<g transform="[^"]*">)?)(?:(?!<g[ >]|<\/g>)[\s\S])*/g, '$1') : svg);
  const faceOf = () => noNose(o.ink ? bareFace(bare, v, { xp: o.xp ?? 'happy', gaze: o.head?.gaze, lid: o.lid, act: o.act }) : headOf(bare, v.deg, o.xp, o.head as HeadPose));
  let s = '';
  if (shows) {
    const well = fill(curve(loop, true), inner), face = `<g transform="translate(${n(v.s * 5)} 0)">${both([shift(HD.outline(v), -v.s * 5, 0)], faceOf())}</g>`;
    const gloom = hole ? inside(hole, inside(shift(HEAD_D, v.s * 5, 0), `<g opacity=".24"><path fill-rule="evenodd" d="M-200,-200H200V200H-200Z${shift(hole, 2, 5)}" fill="${H.sh}"/></g>`)) : '';
    s += well + face + gloom;
    // (for the moving rig the face is cut just round the opening: cut at the hood's outline, its skin reached the very edge
    //  and slid out past the hood's trailing side as the head turned)
    const cx = loop.reduce((a, p) => a + p[0], 0) / loop.length, cy = loop.reduce((a, p) => a + p[1], 0) / loop.length, wide = loop.map(([x, y]) => [cx + (x - cx) * 1.16, cy + (y - cy) * 1.14] as P2);
    if (rig) Object.assign(rig, { well, face: `<g transform="translate(${n(v.s * 5)} 0)">${both([shift(curve(wide, true), -v.s * 5, 0)], faceOf())}</g>`, gloom });
  }
  const folds = [[[-64, -14], [-62, 18], [-46, 42], [-14, 56], [16, 60]], [[66, 27], [49, 43], [28, 51]], [[110, 6], [104, 60], [98, 136]], [[-122, 4], [-118, 60], [-114, 138]], [[150, -14], [158, 50], [152, 134]], [[214, -18], [206, 50], [212, 132]], [[-24, 70], [-30, 100], [-34, 140]], [[30, 66], [36, 100], [38, 138]], [[-70, 92], [-74, 116], [-78, 140]], [[74, 90], [78, 114], [82, 139]]].map((p, i) => HD.fold(p as P2[], v, i ? 5 : 5.6, true));
  const hoodSvg = mass([cloth], H, { dx: -8, dy: -5, cut: shows ? hole : undefined, cast: folds, ...(o.ink ? lit(round(HD, v, 0.4), 'cloth', H, { k: 0.8 }) : {}) });
  // (the niqab: a veil of the same cloth across the opening from just under the eyes, its own rounded lower edge lying over the
  //  hood, a band along its top; the eyes alone show, the mouth acts unseen under it)
  let veil = '';
  if (f.head === 5 && shows) {
    const half = 46, top = 21, low = 62, r = 12, th = (y: number, x: number) => (Math.asin(Math.max(-1, Math.min(1, x / HD.at(y).a))) * 180) / Math.PI;
    const edge: P2[] = [], P = (x: number, y: number) => edge.push([th(y, x), y]);
    const across = (i: number, N: number) => -half + (2 * half * i) / N;
    for (let i = 0; i <= 16; i++) P(across(i, 16), top);
    for (let y = top + 4; y < low - r; y += 4) P(half, y);
    for (let i = 0; i <= 6; i++) { const a = (Math.PI / 2) * (i / 6); P(half - r + r * Math.cos(a), low - r + r * Math.sin(a)); }
    for (let i = 1; i < 12; i++) P(half - r - ((2 * half - 2 * r) * i) / 12, low);
    for (let i = 0; i <= 6; i++) { const a = Math.PI / 2 + (Math.PI / 2) * (i / 6); P(-half + r + r * Math.cos(a), low - r + r * Math.sin(a)); }
    for (let y = low - r - 4; y > top; y -= 4) P(-half, y);
    const d = HD.patch(edge, v), band = HD.line(Array.from({ length: 17 }, (_, i) => [th(top + 1.6, across(i, 16)), top + 1.6] as P2), v);
    if (d) veil = mass([d], H, { dx: -2, dy: -3, over: band ? line(band, H.sh, 3) : '' });
  }
  s += hoodSvg + veil;
  // (a gold pin where it closes, as the figure has it, only where it faces us)
  const hidden = o.arms?.some((l) => l.over && Math.hypot(l.h[0] - 34, l.h[1] - 50) < 40);
  const pin = !hidden && HD.face(34, 50, v) > 0.25 ? fill(HD.decal(34, 50, oval(0, 0, 4.4, 4.4, 20), v), '#FFC800') + fill(HD.decal(32.5, 48.6, oval(0, 0, 1.6, 1.6, 12), v), '#FFF1B0') : '';
  if (rig) rig.hood = hoodSvg + veil + pin;
  return { svg: s + pin, cape: cloth };
}

/** The everyday character drawn the costume way, u units round the head's centre like the costumes. */
export function everyday(f: Fig, deg: number, o: DayPose = {}): string {
  return f.body % 2 ? abaya(f, deg, o) : thobe(f, deg, o);
}

/** How each stands when shown (the standard: never the same on both sides, each hand with something to do). */
export const DAY_STANCE: Record<'man' | 'woman' | 'boy' | 'girl', { deg: number; pose: DayPose }> = {
  // The salam: his right hand on his heart, the other easy at his side, the weight on one leg, a warm smile.
  man: { deg: 20, pose: {
    still: true, xp: 'happy', post: { hip: 8, chest: -3, hips: -0.1, shoulders: 0.09 },
    arms: [{ s: [-42, 85, 0], e: [-66, 116, 28], h: [12, 98, 50], hand: 'heart', ang: -0.75 }, { s: [42, 85, 0], e: [70, 118, 2], h: [63, 151, 26], hand: 'rest' }],
    feet: [[-6, 0, 8], [2, 0, -3]], toes: [18, 6], head: { turn: -8, tilt: -5 },
  } },
  // A small hello, her hand at her shoulder, the other at her waist; turned a little away, looking back at you.
  woman: { deg: -18, pose: {
    still: true, xp: 'happy', post: { hip: -9, chest: 4, hips: 0.11, shoulders: -0.1 },
    arms: [{ s: [-39, 84, 0], e: [-66, 118, 18], h: [-22, 154, 46], hand: 'rest', ang: 0.3 }, { s: [39, 84, 0], e: [72, 104, 16], h: [86, 58, 34], hand: 'wave', ang: -1.45, over: true }],
    head: { turn: 14, tilt: 7 },
  } },
  // Full of beans: one hand waving high, the other on his hip, up on his toes.
  boy: { deg: 18, pose: {
    still: true, xp: 'happy', post: { hip: -7, chest: 5, hips: 0.12, shoulders: -0.12 },
    arms: [{ s: [-42, 85, 0], e: [-98, 100, -6], h: [-77, 122, 2], hand: 'hip' }, { s: [42, 85, 0], e: [86, 56, 12], h: [104, 4, 22], hand: 'wave', ang: -1.5, over: true }],
    feet: [[4, 0, 0], [12, -3, 6]], toes: [6, 24], head: { turn: 6, tilt: 7 },
  } },
  // A small hello at her chest, the other hand easy at her side, a calm lean.
  girl: { deg: -16, pose: {
    still: true, xp: 'happy', post: { hip: 5, chest: -2, hips: -0.07, shoulders: 0.07 },
    arms: [{ s: [-39, 84, 0], e: [-62, 118, 6], h: [-62, 152, 18], hand: 'rest' }, { s: [39, 84, 0], e: [74, 108, 22], h: [70, 62, 44], hand: 'wave', ang: -1.35, over: true }],
    head: { turn: -4, tilt: -5 },
  } },
};

/** The quiet way each just stands (what people see most): weight on one leg, a slight turn, arms close to the sides with
 *  the hands loosely curled (open hands hanging in front read heavy), never mirrored. */
export const DAY_REST: Record<'man' | 'woman' | 'boy' | 'girl', { deg: number; pose: DayPose }> = {
  man: { deg: 14, pose: {
    still: true, xp: 'happy', post: { hip: 5, chest: -2, hips: -0.06, shoulders: 0.05 },
    arms: [{ s: [-42, 85, 0], e: [-54, 118, 6], h: [-55, 150, 12], hand: 'fist' }, { s: [42, 85, 0], e: [56, 118, 2], h: [58, 150, 8], hand: 'fist' }],
    feet: [[-4, 0, 4], [2, 0, -2]], toes: [14, 6], head: { turn: -6, tilt: -3 },
  } },
  woman: { deg: -14, pose: {
    still: true, xp: 'happy', post: { hip: -5, chest: 2, hips: 0.06, shoulders: -0.05 },
    arms: [{ s: [-39, 84, 0], e: [-64, 116, 2], h: [-68, 152, 8], hand: 'rest' }, { s: [39, 84, 0], e: [64, 116, 6], h: [56, 152, 22], hand: 'rest' }],
    head: { turn: 8, tilt: 4 },
  } },
  boy: { deg: 12, pose: {
    still: true, xp: 'happy', post: { hip: -5, chest: 3, hips: 0.07, shoulders: -0.06 },
    arms: [{ s: [-42, 85, 0], e: [-55, 118, 2], h: [-57, 150, 8], hand: 'fist' }, { s: [42, 85, 0], e: [55, 118, 6], h: [56, 150, 12], hand: 'fist' }],
    feet: [[2, 0, 0], [6, 0, 4]], toes: [8, 16], head: { turn: 4, tilt: 4 },
  } },
  girl: { deg: -14, pose: {
    still: true, xp: 'happy', post: { hip: 5, chest: -2, hips: -0.06, shoulders: 0.06 },
    arms: [{ s: [-39, 84, 0], e: [-64, 116, 6], h: [-58, 152, 22], hand: 'rest' }, { s: [39, 84, 0], e: [64, 116, 2], h: [68, 152, 8], hand: 'rest' }],
    head: { turn: -4, tilt: -4 },
  } },
};
