// What people wear in the bold look, on the bones of celBody.ts: every costume cuts its clothes from these, so a sleeve, a shoe or
// a sash is made the same way on all of them. A part runs on into the next without an edge; only its end (a cuff, a hem) has one.
import { ball, between, hull, none, ribbon, through, type Cel, type Egg, type P2, type Ring, type Style, type Tone } from '../../rig/cel';
import type { CelBody, P3, Piece } from './celBody';
import type { CelHead } from './celHead';

const D = Math.PI / 180;
export const only = (c: string, op = 1): Style => ({ tone: { c, sh: c, hi: c, edge: c }, flat: true, inner: true, op });
/** A colour with its shade, its light, its line. */
export const tone = (c: string, sh: string, hi: string, edge: string, back = c): Tone => ({ c, sh, hi, edge, back });
/** Cloth: its colour and what it is lit together with. */
export interface Cloth { tone: Tone; lit: string }

/** A sleeve down to his wrist with a cuff round its end; `wide`: how loose it is below the elbow, `end`: at the wrist. */
export function sleeve(b: CelBody, i: 0 | 1, o: Cloth & { cuff: Tone; inside: string; wide?: number; end?: number; cuffs?: [number, number]; thick?: number }): Piece[] {
  const E = b.egg.bind(b), ua = `ua${i}`, fa = `fa${i}`, S: Style = { tone: o.tone, line: 1, shade: [5.4, 5], rim: 2.1, lit: o.lit }, home = b.toward([ua, [0, 0, 0]], ['ribs', [0, 2, 0]], 1.3), open = b.near(fa, [0, 1, 0]), w = o.wide ?? 12.4, e = o.end ?? 10.8, [c0, c1] = o.cuffs ?? [23.5, 28.5], t = o.thick ?? 1, bend = Math.max(0, 1 - ['1', '4', '7'].reduce((s, j) => s + b.P[ua][+j] * b.P[fa][+j], 0)), fold = Math.min(1, bend * 1.5);
  return [
    { name: `up${i}`, z: b.z(ua, [0, 12, 0]), style: S, ring: hull(24, [E(`sh${i}`, [i ? -3 : 3, 2, 0], 13 * t, 0), E(ua, [0, -1, 0], 14.6 * t, 1, home), E(ua, [0, 14, 0], [13.8 * t, 14, 13.8 * t]), E(fa, [0, 0, -0.4], w * t, 1, b.way(fa, [0, 1, 0]))]) },
    { name: `lo${i}`, z: b.z(fa, [0, 13, 0]), style: { ...S, cast: [1.4, 3], dark: 0.22 }, ring: hull(24, [E(fa, [0, 0, -0.4], w * t, 1, b.way(ua, [0, -1, 0])), E(fa, [0, 13, 0], [w * t, 12, w * t]), E(fa, [0, c0, 0], [e * t, 1, e * t], 0)]) },
    { name: `elbow${i}`, z: b.z(fa, [0, 13, 0]) + 0.1, style: only(o.tone.sh, 0.85), ring: ribbon(through([[...b.at(fa, [-7, 3.5, 7.5]), 0.2 * fold], [...b.at(fa, [0, 5.5, 10.6]), 1.7 * fold], [...b.at(fa, [7, 4, 7.5]), 0.2 * fold]], 3)) },
    { name: `cuff${i}`, z: b.z(fa, [0, c1 - 2, 0]) + 0.2, style: { tone: o.cuff, line: 1, shade: [4.2, 3], rim: 1.7, cast: [1.4, 3.6], dark: 0.3, lit: o.lit }, ring: hull(26, [E(fa, [0, c0, 0], [(e + 0.8) * t, 2.2, (e + 0.8) * t]), E(fa, [0, c1, 0], [(e + 1.2) * t, 2.2, (e + 1.2) * t])]) },
    { name: `incuff${i}`, z: b.z(fa, [0, c1 - 2, 0]) + 0.25, style: only(o.inside), ring: open > 0.05 ? hull(14, [E(fa, [0, c1 + 2.1, 0], [e * t, 0.5, e * t])]) : none(14) },
  ];
}

/** A trouser leg to the ankle: `knee`, `calf`, `end` how wide it is there; its rolled or gathered end from `at`. */
export function trouser(b: CelBody, i: 0 | 1, o: Cloth & { thigh: number; knee: number; calf: number; end: number; cuff?: Tone; at?: number }): Piece[] {
  const E = b.egg.bind(b), x = i ? -1 : 1, th = `th${i}`, sn = `sn${i}`, S: Style = { tone: o.tone, line: 1, shade: [6.4, 5], rim: 2, lit: o.lit }, at = o.at ?? 25, bend = 1 - [1, 4, 7].reduce((s, j) => s + b.P[th][j] * b.P[sn][j], 0), fold = Math.min(1, Math.max(0, bend) * 1.6), out: Piece[] = [
    { name: th, z: b.z(th, [0, 16, 0]), style: S, ring: hull(24, [E(th, [x, 0, 0], [o.thigh * 0.95, 12, o.thigh], 0), E(th, [0, 14, 0], [o.thigh, 14, o.thigh]), E(sn, [0, 0, 0.6], o.knee, 1, b.way(th, [0, 1, 0]))]) },
    { name: `cl${i}`, z: b.z(sn, [0, 13, 0]), style: { ...S, cast: [1, 4], dark: 0.24 }, ring: hull(26, [E(sn, [0, 0, 0.6], o.knee, 1, b.way(sn, [0, -1, 0])), E(sn, [0, 14, 0], [o.calf, 10, o.calf]), E(sn, [0, at, 0], [o.end, 1.5, o.end], o.cuff ? 0 : 1)]) },
    { name: `crease${i}`, z: b.z(sn, [0, 13, 0]) + 0.1, style: only(o.tone.sh, 0.85), ring: ribbon(through([[...b.at(sn, [x * -8, 2, o.knee * 0.72]), 0.2 * fold], [...b.at(sn, [x * -1, 5.5, o.knee * 0.96]), 1.9 * fold], [...b.at(sn, [x * 7, 3, o.knee * 0.78]), 0.2 * fold]], 3)) },
  ];
  if (o.cuff) out.push({ name: `roll${i}`, z: b.z(sn, [0, at, 0]) + 0.2, style: { tone: o.cuff, line: 1, shade: [4.4, 3], rim: 1.7, cast: [1, 3.6], dark: 0.3, lit: o.lit }, ring: hull(26, [E(sn, [0, at - 1, 0], [o.end + 0.6, 2.4, o.end + 0.6]), E(sn, [0, at + 2.6, 0], [o.end + 0.4, 2.4, o.end + 0.4])]) });
  return out;
}

/** Over a foot from sole to sole, as far as it is seen: across bone `q` at `z`, round over a middle at `y`, `r` wide and high, straight down its sides to `low`. */
function across(b: CelBody, q: string, z: number, y: number, r: P2, low: number, n: number): P2[] {
  const see = Math.atan2(b.near(q, [1, 0, 0]), -b.near(q, [0, 1, 0])) / D, from = see < 2 ? -125 : see - 88, to = see > -2 ? 125 : see + 88;
  return Array.from({ length: n }, (_, j) => { const a = from + ((to - from) * j) / (n - 1), t = Math.max(-90, Math.min(90, a)) * D; return b.at(q, [r[0] * Math.sin(t), y - r[1] * Math.cos(t) + ((low - y) * Math.max(0, Math.abs(a) - 90)) / 35, z]); });
}
/** A shoe: round toe, a sole all along under it. `trim`: a seam over the toes; `strap`: a band over the instep with a knob. */
export function shoe(b: CelBody, i: 0 | 1, o: { tone: Tone; sole: Tone; trim?: string; strap?: Tone }): Piece[] {
  const E = b.egg.bind(b), x = i ? -1 : 1, ft = `ft${i}`, tt = `tt${i}`, S: Style = { tone: o.tone, line: 1, shade: [4, 3.8], rim: 2, lit: `shoe${i}` }, up = b.way(`sn${i}`, [0, -1, 0]); return [
    { name: `sole${i}`, z: b.z(ft, [0, 12, 4]) - 0.3, style: { tone: o.sole, line: 0, shade: [2, 1.4], rim: 0 }, ring: hull(26, [E(ft, [0, 14.6, -9], [8.4, 2.8, 7.8]), E(ft, [x * 0.6, 14.4, 11], [9.9, 2.8, 6]), E(tt, [x * 0.4, -2.3, 7.5], [9.4, 2.7, 8])]) },
    { name: `ft${i}`, z: b.z(ft, [0, 10, 4]), style: { ...S, cast: [0, 1.4], dark: 0.3 }, ring: hull(28, [E(ft, [0, 0, -1.4], [7.4, 6, 7.8], 1, up), E(ft, [0, 8.2, -8], [7.8, 7.4, 7.6]), E(ft, [x * 0.6, 8, 9], [9.2, 6.6, 7]), E(tt, [x * 0.4, -6.8, 7], [8.8, 5.6, 7.6])]) },
    ...(o.trim ? [{ name: `seam${i}`, z: b.z(ft, [0, 10, 4]) + 0.2, style: only(o.trim), ring: ribbon(across(b, tt, 4.2, -5.6, [9.2, 7.6], -0.6, 17).map((p) => [...p, 0.95])) }] : []),
    ...(o.strap ? [{ name: `strap${i}`, z: b.z(ft, [0, 10, 4]) + 0.3, style: { tone: o.strap, line: 0.9, shade: [1.6, 1.4], rim: 1.2, cast: [0.8, 1.6], dark: 0.3, inner: true } as Style, ring: between(across(b, ft, 1.6, 7, [8.9, 11.4], 14.4, 15), across(b, ft, 8.6, 7.6, [9.6, 8.8], 14.4, 15)) }] : []),
  ];
}

/** A paw: a round foot with three toes before it, a pale sole under it. */
export function paw(b: CelBody, i: 0 | 1, o: { tone: Tone; sole: Tone; toe: Tone }): Piece[] {
  const E = b.egg.bind(b), x = i ? -1 : 1, tt = `tt${i}`, [sole, foot] = shoe(b, i, o), toes = [-6.4, 6.4, 0].map((q, k): Piece => ({ name: `toe${i}${k}`, z: b.z(tt, [q + x * 0.4, -4, 10 + (k === 2 ? 1 : 0)]) + 1, style: { tone: o.toe, line: 1, shade: [2.4, 2.4], rim: 1.4, lit: `toes${i}` }, ring: hull(16, [E(tt, [q + x * 0.4, -5, k === 2 ? 11 : 8.6], [5.4, 5.6, 6])]) }));
  return [sole, foot, ...toes];
}

/** How his trunk is seen: a place round a bone (`q` degrees from its front, to his left), and the way on it that looks at us. */
export class Round {
  readonly mid: number;
  constructor(private b: CelBody, readonly bone: string, readonly r: P2) { const M = b.P[bone]; this.mid = Math.atan2(M[6] * r[0], M[8] * r[1]) / D; }
  on(q: number, y: number, more = 0): P3 { return [Math.sin(q * D) * (this.r[0] + more), y, Math.cos(q * D) * (this.r[1] + more)]; }
  /** ... seen, but never past the edge of what is seen of him. */
  at(q: number, y: number, more = 0): P2 { return this.b.at(this.bone, this.on(this.lie(q), y, more)); }
  lie(q: number) { let d = q - this.mid; while (d > 180) d -= 360; while (d < -180) d += 360; return this.mid + Math.max(-90, Math.min(90, d)); }
  /** How much a place there looks at us (0 at the edge and behind). */
  seen(q: number) { return Math.max(0, Math.cos((q - this.mid) * D)); }
}

/** A sash or a belt round him, as far as it is seen: `half` as high. */
export function girdle(c: Cel, name: string, R: Round, y: number, half: number, s: Style) { c.add(name, ribbon(Array.from({ length: 17 }, (_, j) => [...R.at(R.mid - 84 + 10.5 * j, y), half]), 3), { line: 1, shade: [3, 3], rim: 1.7, cast: [1, 4], dark: 0.3, ...s }); }
/** A thin line round a cuff, a leg, a hem, as far as it is seen. */
export const hoop = (c: Cel, name: string, R: Round, y: number, half: number, col: string) => { c.add(name, ribbon(Array.from({ length: 13 }, (_, j) => [...R.at(R.mid - 81 + 13.5 * j, y), half])), only(col)); };
/** A panel of cloth that lies on his chest: between two lines from top to bottom, each a place round him at each height. */
export function panel(c: Cel, name: string, rows: [R: Round, y: number, from: number, to: number][], s: Style, more = 1.4) {
  const line = (k: 2 | 3) => through(rows.map((w) => [...w[0].at(w[k], w[1], more)]), 4) as P2[]; c.add(name, between(line(2), line(3)), { line: 1.1, shade: [5, 4], rim: 2, ...s });
}
/** A fold: a sliver of shade along the cloth. */
export const fold = (c: Cel, name: string, p: [...P2, number][], col: string, op = 0.85) => { c.add(name, ribbon(through(p.map((q) => [...q] as number[]), 4), 1), only(col, op)); };

/** His trunk in one cloth: over his chest and shoulders down to his waist. */
export function torso(c: Cel, b: CelBody, o: Cloth & { wide?: number }) {
  const E = b.egg.bind(b), w = o.wide ?? 1; c.add('chest', hull(36, [E('ribs', [0, -2, 0], [39 * w, 23, 27 * w]), E('ribs', [0, 8, 0], [37 * w, 16, 26 * w]), E('belly', [0, 4, 0], [30 * w, 9, 24 * w], 0), E('sh0', [2, 2, 0], 13.6), E('sh1', [-2, 2, 0], 13.6)]), { tone: o.tone, line: 0.6, shade: [12, 7], rim: 2.4, lit: o.lit });
}
export const neck = (c: Cel, b: CelBody, t: Tone) => { c.add('neck', hull(16, [b.egg('ribs', [0, -20, 1], [15, 5, 13], 0), b.egg('ribs', [0, -34, 1], 13)]), { tone: t, line: 0, shade: [5, 5], lit: 'neck' }); };

/** The lower edge of a gown or a skirt: its middle, half its width, how round it goes; the wind lifts its right end by `kick`; `waves` deep where its folds stand out. */
export interface Hem { x: number; y: number; half: number; round: number; kick?: number; waves?: number }
/** Cloth that hangs from his waist: it lies on his hips and stands out to its hem. Gives places on it: `u` -1 at its left edge .. 1 at its right one, `up` so far over the hem. */
export function gown(c: Cel, b: CelBody, name: string, R: Round, o: Cloth & { hem: Hem; from: number; hips?: number; style?: Partial<Style> }) {
  const { x, y, half: w, round, kick = 0, waves = 0 } = o.hem, H = o.hips ?? 34, side = (s: 1 | -1): P2[] => { const a = R.at(R.mid + 90 * s, o.from), h = b.at('hips', [0, 4, 0]), e = low(s), q: P2 = [h[0] + s * H, h[1]]; return through([[...a], q, [q[0] + (e[0] - q[0]) * 0.42, q[1] + (e[1] - q[1]) * 0.5], [...e]], 7) as P2[]; };
  const low = (u: number): P2 => { const k = kick * Math.max(0, u) ** 2.4; return [x + w * Math.sin((u * Math.PI) / 2) + k, y + round * Math.cos((u * Math.PI) / 2) - k * 0.55 + waves * Math.cos(u * 5.5 * Math.PI) * Math.cos((u * Math.PI) / 2) ** 0.5]; };
  const top = b.at('hips', [0, 2, 0]), at = (u: number, up = 0): P2 => { const e = low(u), k = up / (e[1] - top[1]); return [e[0] + (top[0] + u * H - e[0]) * k * (0.75 + 0.25 * k), e[1] - up]; };
  const L = side(-1), Q = side(1), n = 45; c.add(name, between([...L.slice().reverse(), ...Q], Array.from({ length: n }, (_, i) => low(-1 + (2 * i) / (n - 1)))), { tone: o.tone, line: 1, shade: [13, 6], rim: 2.4, cast: [1, 5], lit: o.lit, ...o.style });
  return { at, /** A band sewn along it from so far over its hem to so far. */ strip: (id: string, from: number, to: number, s: Style) => { const row = (up: number) => Array.from({ length: n }, (_, i) => at(-0.995 + (1.99 * i) / (n - 1), up)); c.add(id, between(row(from), row(to)), { line: 0.9, shade: [3, 2.4], rim: 1.2, ...s }); },
    /** A fold from the waist to the hem, wider the lower. */ fold: (id: string, u: number, wide: number, from = 0.85, op = 0.85) => { const l = low(u)[1] - top[1], p = Array.from({ length: 9 }, (_, i) => { const v = i / 8; return [...at(u * (0.8 + 0.2 * v), 0.6 + l * from * (1 - v)), wide * v ** 1.2 + 0.1]; }); c.add(id, ribbon(p, 1), only(o.tone.sh, op)); } };
}

/** One roll of cloth round his head: how far its middle is from his axis at the side and in front, its height, how much higher it lies in front, how thick it is (half), how much lower on his left. */
export interface Coil { w: number; d: number; y: number; up: number; half: number; slant?: number }
/** What is wound round a head: rolls that lie on each other, all of them tilted together about a place on his brow. */
export class Wound {
  constructor(private c: Cel, private h: CelHead, private pivot = -34, private tilt = 0) {}
  // (seen from the front its bow is even from end to end: no tight bend, where its lower edge would cross itself)
  private mid(E: Coil, u: number): P2 { const l = this.h.brim(E.w, E.d) - Math.PI / 2 + (Math.PI / 2) * u; return this.h.worn([E.w * Math.sin(l), E.y - E.up * Math.cos(l) ** 2 + (E.slant ?? 0) * Math.sin(l), E.d * Math.cos(l) - 2], this.pivot, this.tilt); }
  /** A place on a roll: `u` from its left end (-1) to its right one, `v` from its upper edge (-1) to its lower one. */
  at(E: Coil, u: number, v = 0): P2 { const m = this.mid(E, u), a = this.mid(E, u - 0.02), b = this.mid(E, u + 0.02), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [m[0] - ((b[1] - a[1]) / l) * E.half * v, m[1] + ((b[0] - a[0]) / l) * E.half * v]; }
  roll(name: string, E: Coil, s: Style) {
    // (its middle line in even steps: where it goes round the side they would crowd together and its shade would tear)
    const L = Array.from({ length: 61 }, (_, i) => this.mid(E, -1 + i / 30)), far = [0]; for (let i = 1; i < 61; i++) far.push(far[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]));
    const even = Array.from({ length: 23 }, (_, k) => { const want = (far[60] * k) / 22; let i = 1; while (i < 60 && far[i] < want) i++; const t = (want - far[i - 1]) / (far[i] - far[i - 1] || 1); return [L[i - 1][0] + (L[i][0] - L[i - 1][0]) * t, L[i - 1][1] + (L[i][1] - L[i - 1][1]) * t, E.half]; });
    this.c.add(name, ribbon(even, 6), { line: 1.1, shade: [7, E.half * 0.42], rim: 2.2, cast: [0, 4], dark: 0.3, ...s });
  }
  /** A stripe along it, or one that crosses it (from `[u, v]` to `[u, v]`), as wide in the middle as it says. */
  stripe(name: string, E: Coil, from: P2, to: P2, wide: number, s: Style, ends = 0.4) { this.c.add(name, ribbon(Array.from({ length: 13 }, (_, i) => { const k = i / 12, v = from[1] + (to[1] - from[1]) * k; return [...this.at(E, from[0] + (to[0] - from[0]) * k, v), wide * (1 - (1 - ends) * Math.abs(v) ** 3) * (from[1] === to[1] ? 1 - Math.abs(2 * k - 1) ** 4 : 1)]; }), 1), s); }
  /** A diamond on it. */
  gem(name: string, E: Coil, u: number, v: number, r: number, col: string) { const k = Math.cos((u * Math.PI) / 2) ** 0.8, t = r / E.w; this.c.add(name, { p: Float64Array.from([this.at(E, u, v - r / E.half), this.at(E, u + 0.4 * t, v), this.at(E, u, v + r / E.half), this.at(E, u - 0.4 * t, v)].flatMap((q, i, L) => [...q, (q[0] + L[(i + 1) % 4][0]) / 2, (q[1] + L[(i + 1) % 4][1]) / 2])) }, only(col, k < 0.12 ? 0 : 1)); }
}

/** One cloth wound into a turban: half as wide and as deep as `w` and `d` at its fullest, its lower edge at `y` and `up` higher in front, `high` from there to its top. `seams`: where one turn runs under
 *  the next, from how high on its left edge to how high on its right one (0 below .. 1 the top); two that come together at one side make a turn that narrows and is gone there. */
export interface Turban { w: number; d: number; y: number; up: number; high: number; seams: P2[] }
export class Winding {
  private L: P2[];
  constructor(private c: Cel, private h: CelHead, private E: Turban, private pivot: number, private tilt: number) { this.L = [[0, 0], ...E.seams, [1, 1]]; }
  /** How high seam `i` is there (`u` -1 at his edge on the left .. 1 on the right); 0 is the lower edge of it all. */
  seam(i: number, u: number) { const [a, b] = this.L[Math.max(0, Math.min(this.L.length - 1, i))], k = (u + 1) / 2; return a + (b - a) * (0.35 * k + 0.65 * k * k * (3 - 2 * k)); }
  /** A place on it: it swells over its lower edge, closes round at its top, and every turn stands out a little. */
  at(u: number, v: number): P2 {
    const E = this.E, l = this.h.brim(E.w, E.d) - Math.PI / 2 + (Math.PI / 2) * u, a = (-38 + 128 * v) * D, r = Math.max(0, Math.cos(a)) ** 0.72; let i = 0; while (i < this.L.length - 2 && this.seam(i + 1, u) < v) i++;
    const lo = this.seam(i, u), hi = this.seam(i + 1, u), t = hi > lo ? (v - lo) / (hi - lo) : 0, out = 1 + 0.27 * (hi - lo) * Math.sqrt(Math.max(0, 4 * t * (1 - t))) * Math.min(1, (1 - v) * 4);
    return this.h.worn([E.w * r * out * Math.sin(l), E.y - (E.high * (Math.sin(a) + 0.616)) / 1.616 - E.up * Math.cos(l) ** 2 * (1 + 0.5 * v) * Math.min(1, (1 - v) * 3), E.d * r * out * Math.cos(l) - 2], this.pivot, this.tilt);
  }
  /** In turn `i`: `t` from the seam under it (0) to the one over it (1). */
  on(i: number, u: number, t: number): P2 { const a = this.seam(i, u); return this.at(u, a + (this.seam(i + 1, u) - a) * t); }
  /** How high turn `i` is there, on the picture. */
  tall(i: number, u: number) { const a = this.on(i, u, 0), b = this.on(i, u, 1); return Math.hypot(a[0] - b[0], a[1] - b[1]); }
  /** The whole of it as one shape. */
  draw(name: string, s: Style) {
    // (from its lower edge up to its outline: that edge is an arch, and what lies under it stays free)
    const n = 61, low = Array.from({ length: n }, (_, i) => this.at(-1 + (2 * i) / (n - 1), 0)), out = Array.from({ length: n }, (_, i) => { const q = (2 * i) / (n - 1) - 1; return this.at(q < 0 ? -1 : 1, 0.012 + 0.98 * (1 - Math.abs(q))); });
    this.c.add(name, between(out, low), { line: 1.1, shade: [13, 7], rim: 2.4, cast: [0, 4], dark: 0.3, ...s });
  }
  /** The seams: a line that thins out where two turns become one, the shade of the upper turn on the lower one. */
  folds(name: string, col: string, shade: string) {
    const U = Array.from({ length: 25 }, (_, i) => -1 + i / 12); for (let i = 1; i < this.L.length - 1; i++) {
      this.c.add(`${name}s${i}`, between(U.map((u) => this.on(i - 1, u, 1)), U.map((u) => this.on(i - 1, u, 1 - 0.27 * (1 - 0.6 * u * u)))), only(shade, 0.72));
      this.c.add(`${name}l${i}`, ribbon(U.map((u) => { const near = Math.min(this.tall(i - 1, u), this.tall(i, u)); return [...this.on(i - 1, u, 1), 1.1 * Math.min(1, 0.15 + near / 12)]; }), 1), only(col));
    }
  }
  /** A stripe along turn `i`, thinner where the turn narrows. */
  stripe(name: string, i: number, t: number, half: number, s: Style, from = -1, to = 1) { this.c.add(name, ribbon(Array.from({ length: 21 }, (_, k) => { const u = from + ((to - from) * k) / 20; return [...this.on(i, u, t), half * Math.min(46, this.tall(i, u))]; }), 1), s); }
  /** A diamond in the middle of turn `i`, as large as there is room for. */
  gem(name: string, i: number, u: number, t: number, r: number, col: string) { const h = this.tall(i, u), k = Math.cos((u * Math.PI) / 2), q = (r * h * 0.62) / this.E.w, v = r, P = [this.on(i, u, t + v), this.on(i, u + q, t), this.on(i, u, t - v), this.on(i, u - q, t)]; this.c.add(name, { p: Float64Array.from(P.flatMap((p, j) => [...p, (p[0] + P[(j + 1) % 4][0]) / 2, (p[1] + P[(j + 1) % 4][1]) / 2])) }, only(col, k < 0.12 || h < 6 ? 0 : 1)); }
}

/** A flower: five round petals and its heart; seen from the side when `flat` is below 1. */
export function flower(c: Cel, name: string, [x, y]: P2, r: number, o: { petal: Tone; heart: string; turn?: number; flat?: number; tilt?: number; inner?: boolean }) {
  const n = 40, p = new Float64Array(n * 2), a = (o.tilt ?? 0) * D, C = Math.cos(a), S = Math.sin(a), f = o.flat ?? 1; for (let i = 0; i < n; i++) { const t = (i / n) * 2 * Math.PI, q = r * (0.62 + 0.4 * Math.abs(Math.cos(2.5 * t)) ** 0.55), u = Math.sin(t + (o.turn ?? 0)) * q * f, v = -Math.cos(t + (o.turn ?? 0)) * q; p[i * 2] = x + u * C - v * S; p[i * 2 + 1] = y + u * S + v * C; }
  const inner = o.inner ?? true; c.add(name, { p }, { tone: o.petal, line: 1, shade: [r * 0.22, r * 0.24], rim: r * 0.08, inner, cast: inner ? [1, 2] : undefined, dark: 0.24 }).add(`${name}h`, hull(12, [{ x, y, a: [r * 0.3 * f * C, -r * 0.3 * S, 0, r * 0.3 * f * S, r * 0.3 * C, 0] }]), only(o.heart));
}
/** A lock of a mane, a leaf, the tip of a tail: from its root to its point, thickest `at` that far along. */
export const lock = (p: P2[], half: number, at = 0.42, ends = 1): Ring => { const L = through(p.map((q) => [...q] as number[]), 5), n = L.length - 1; return ribbon(L.map(([x, y], i) => { const u = i / n; return [x, y, half * (u < at ? 0.55 + 0.45 * Math.sin(((u / at) * Math.PI) / 2) : Math.cos((((u - at) / (1 - at)) * Math.PI) / 2) ** 0.8)]; }), ends); };
export { ball, hull, ribbon, through, between, none };
