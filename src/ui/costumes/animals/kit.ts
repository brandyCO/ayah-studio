// What every animal suit of the seven shares, taken from the approved camel (../camelSuit.ts) and opened up so each animal
// brings its own body: its own trunk (a barrel, a pear, a slim S), its own legs and feet, its own back (a shell, spines, a
// cloud of wool), its own tail and its own hood. The camel stays as it is; nothing here changes a shared file.
// The rules are the camel's: one clear black shape; big against small; his face deep in the hood with a rolled rim and a
// dark lining; two groups of colour and one accent; one light from the top left, a shade over a third of every form.
import { Egg, Lathe, View, curve, fill, inside, leaf, mass, oval, poly, rope, shift, soften, stack, tube, type Edge, type P2, type P3, type Tone } from '../../costume3d';
import { HEAD_D, behindBody, headOf, headShade, posed, sleeve, type Fig, type Limb, type StandPose, type Xp, type HeadPose } from '../common';
import { hipHand, type HandWay } from '../hands';
import { suitFace, type Acting } from '../suitFace';

export const n = (x: number) => Math.round(x * 100) / 100;
export const soft = (t: number) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };
export type Rig = Record<string, string>;

/** An arm of a suit: the camel's Limb, and what its hand does when it is not set on the hip. */
export interface Arm extends Limb { way?: HandWay }
export interface KitPose extends StandPose {
  xp?: Xp; arms: [Arm, Arm];
  legs: [[P3, P3, P3], [P3, P3, P3]]; feet?: [{ yaw: number; heel?: number }, { yaw: number; heel?: number }];
  head?: HeadPose; act?: Acting; ground?: boolean; rig?: Rig;
  /** The animal's own: its eyes' lids and look, a param its parts are drawn at (wool puffed, ears up). */
  lid?: number; look?: number;
}

/** Fur in big plain points round a lathe: `m` of them, `len` long, at `y`. */
export const fur = (m: number, y: number, len: number, deg: number, from = 0, up = 0): Edge => Object.assign((th: number) => {
  const q = ((((th + from) % 360) + 360) % 360) / 360 * m, i = Math.floor(q), t = 1 - (q - i);
  const face = Math.abs(Math.cos(((th + deg) * Math.PI) / 180));
  return y - up * (1 - face) + len * (i % 2 ? 0.7 : 1) * (t < 0.6 ? (t / 0.6) ** 0.85 : ((1 - t) / 0.4) ** 0.85) * Math.max(0, 1.12 * face - 0.12);
}, { fine: 260 });
/** A lock in space, thick then running out to its tip. */
export const lock = (v: View, pts: P3[], w: number) => { const P = soften(pts.map((p) => v.at(p)), 9), m = P.length - 1; return rope(P, P.map((_, i) => { const t = i / m; return Math.max(0.4, w * (0.8 + 0.4 * Math.min(1, t * 2.4)) * (1 - t ** 2.1)); })); };
/** A brush: thin where it grows, full, then to a point. */
export const brush = (v: View, pts: P3[], w: number, full = 0.42) => { const P = soften(pts.map((p) => v.at(p)), 20), m = P.length - 1; return rope(P, P.map((_, i) => { const t = i / m; return Math.max(0.15, w * (full + (1 - full) * Math.sin(Math.min(1, t * 2.3) * Math.PI / 2)) * (1 - t ** 2.6)); })); };

export interface FootArt { svg: string; wrap: string }
export type FootFn = (i: number, a: P3, q: { yaw: number; heel?: number }, v: View, deg: number) => FootArt;

/** One animal. */
export interface Kit {
  name: string;
  /** The suit's cloth, its belly, its dark (cuffs, pads), the warm shade of its patterns. */
  tone: Tone; belly: Tone; dark: Tone; warm: P3;
  torso: Lathe; bellyPts: P2[];
  /** Fur round the neck under the hood (a lathe and its points), or none. */
  collar?: { lathe: Lathe; edge: (deg: number) => Edge | number; tone: Tone };
  /** A sleeve's widths at the shoulder, elbow, wrist; its cuff: how wide, how many points over the hand, how long. */
  sleeve: [number, number, number]; cuff: { r: number; points: number; len: number; tone: Tone } | null;
  /** A leg's widths from the hip to the ankle (five). */
  leg: number[]; foot: FootFn;
  /** What grows on his back (a shell, spines, wool): drawn behind the body; `rig`: its pieces, by name. */
  back?: (v: View, deg: number, o: KitPose) => string;
  /** Drawn over the body's cloth, before the arms (a wool coat, the shell's front plate). */
  coat?: (v: View, deg: number, o: KitPose) => string;
  tail?: (v: View, o: KitPose) => string;
  hood: (f: Fig, v: View, o: KitPose) => { back: string; front: string };
  /** His hands, how big. */
  hand?: number;
}

/** A hand: set on the hip (`ang` given) or one of the others, straight on from the arm. Every way, for the skeleton. */
function handArt(f: Fig, W: P2, dir: P2, l: Arm, k: number, rig?: Rig, i = 1) {
  const [ux, uy] = dir, wr = Math.atan2(uy, ux);
  const set = l.ang !== undefined && (l.way ?? 'set') === 'set';
  const a = l.ang ?? wr, at: P2 = set ? [W[0] + ux * 26 + Math.cos(a) * 9, W[1] + uy * 26 + Math.sin(a) * 9] : [W[0] + ux * 35, W[1] + uy * 35], q = Math.cos(a) > 0 ? 1 : -1;
  const h = hipHand(at, a, wr, f.skin, q as 1 | -1, k, set ? 'set' : l.way ?? 'loose');
  if (rig) {
    const at2: P2 = [W[0] + ux * 35, W[1] + uy * 35], mid = wr + Math.atan2(Math.sin(a - wr), Math.cos(a - wr)) / 2, as = (w: HandWay, b = wr) => hipHand(at2, b, wr, f.skin, q as 1 | -1, k, w).front;
    Object.assign(rig, { [`rest${i}`]: h.front, [`ease${i}`]: as('ease', mid), [`loose${i}`]: as('loose'), [`half${i}`]: as('half'), [`open${i}`]: as('open') });
  }
  return h;
}

/** The whole suit at a turn `deg`, in a pose. With `o.rig` every piece that moves by itself goes in there instead. */
export function kitSuit(K: Kit, f: Fig, deg: number, o: KitPose): string {
  const v = new View(deg, o.post), hv = new View(deg + (o.head?.turn ?? 0)), T0 = K.tone;
  // ---- the arms: sleeves out from under the collar, a cuff of the dark cloth, a hand
  const A = o.arms.map((l, i) => {
    const d = i ? 1 : -1, s = sleeve(v, d, l, T0, { w: K.sleeve, hand: 15, sh: [-6, -8], plain: true });
    const [ux, uy] = s.dir, W = s.wrist, Tp = (a: number, w: number): P2 => [W[0] + ux * a - uy * w, W[1] + uy * a + ux * w];
    let cuff = '', wool = '';
    if (K.cuff) {
      const c = K.cuff.r, B = -s.open * c * 0.6, arc = (w: number) => B * (1 - (w / c) ** 2), low: P2[] = [], m = K.cuff.points;
      for (let q = 0; q <= 48; q++) { const w = c - (q / 48) * 2 * c, u = (q / 48) * m, t = u - Math.floor(Math.min(u, m - 0.001)); low.push(Tp(5 + arc(w) + K.cuff.len * (t < 0.5 ? (t / 0.5) ** 0.8 : ((1 - t) / 0.5) ** 0.8), w * 1.02)); }
      const top = soften([Tp(6, -c), Tp(-3, -c * 1.12), Tp(-12, -c * 0.98), Tp(-16 + arc(0) * 0.5, 0), Tp(-12, c * 0.98), Tp(-3, c * 1.12), Tp(6, c)], 8);
      cuff = poly([...top, ...low]);
      wool = mass([cuff], K.cuff.tone, { dx: -99, dy: 0, lit: [shift(poly([...top, Tp(16, c), Tp(16, -c)]), -10, -5)] });
    }
    const h = handArt(f, W, s.dir, l, K.hand ?? 0.94, o.rig, i);
    if (o.rig) o.rig[`wool${i}`] = wool;
    let under = '', over = h.front;
    if (s.open > -0.1) over += wool; else { under = over; over = wool; }
    return { ...s, hole: '', under, over, top: !!l.over, all: [...(s.far ? [s.fore] : s.front), cuff, ...h.d], front: s.far ? [s.fore, cuff, ...h.d] : [] };
  }).sort((p, q) => p.z - q.z);
  const cast = (x: number, y: number) => A.filter((a) => !a.behind).flatMap((a) => a.all.map((d) => shift(d, x, y)));
  // ---- the legs
  const W5 = K.leg, L = o.legs.map((j, i) => {
    const [h, k, a] = j, mid = (p: P3, q: P3, t: number) => p.map((x, m) => x + (q[m] - x) * t) as P3;
    return { i, D: tube([h, mid(h, k, 0.55), k, mid(k, a, 0.4), mid(k, a, 0.7)], W5, v, 9), z: (v.z(k) + v.z(a)) / 2, a };
  }).sort((p, q) => p.z - q.z);
  const collarD = K.collar ? K.collar.lathe.outline(v, undefined, K.collar.edge(deg)) : '';
  const torso = K.torso.outline(v);
  const belly = K.torso.patch(soften(K.bellyPts, 7), v), bib = mass([belly], K.belly, { dx: -8, dy: -7, hi: 0 });
  // (where the light ends on him: one line down his side, over the hip and down the near leg)
  const yr = K.torso.at(0), ys = [0.25, 0.4, 0.55, 0.7, 0.8].map((t) => 48 + t * 113);
  const day = ((): string => {
    const g = L[1], [h, k, a] = o.legs[g.i].map((p) => v.at(p)), side = ys.map((y): P2 => { const p = K.torso.pt(Math.round(-deg) + 33 + (y > 100 ? (y - 100) * 0.35 : 0), y); return [v.x(p), y]; });
    return poly([...soften([...side, [h[0] + 13, h[1] + 8], [k[0] + 9, k[1] - 2], [(k[0] + a[0]) / 2 + 7, (k[1] + a[1]) / 2], [a[0] + 5, a[1] + 8]], 9), [-260, 240], [-260, 40]]);
  })(); void yr;
  const feet = L.map((g) => K.foot(g.i, g.a, o.feet?.[g.i] ?? { yaw: 10 }, v, deg));
  const pinch = (g: (typeof L)[number]) => { const j = o.legs[g.i], Kn = v.at(j[1]), an = v.at(j[2]), q = Math.sign(Kn[0] - an[0] || 1); return leaf(soften([[Kn[0] - q * 29, Kn[1] - 1], [Kn[0] - q * 13, Kn[1] + 3], [Kn[0] + q * 2, Kn[1] - 0.5]], 7), 5.6); };
  const [far, near] = L, farLeg = mass([far.D], T0, { dx: -10, dy: -6, cast: [shift(torso, 3, 9), shift(near.D, -7, 4), pinch(far)] }) + feet[0].svg + feet[0].wrap;
  const backSvg = K.back?.(v, deg, o) ?? '', tailSvg = K.tail?.(v, o) ?? '', coat = K.coat?.(v, deg, o) ?? '';
  const h = K.hood(f, hv, o), under = headShade(f, v, o, 4, 13), body = [torso, ...L.map((g) => g.D)];
  const collarSvg = K.collar ? mass([collarD], K.collar.tone, { dx: -99, dy: 0, lit: [shift(K.collar.lathe.outline(v), -24, 6)], cast: [under] }) : '';
  const bodyArt = (withArms: boolean) => mass([torso, near.D], T0, { dx: -99, dy: 0, lit: [day], cast: [collarD ? shift(collarD, 3, 8) : shift(under, 0, 0), pinch(near), ...(withArms ? cast(5, 7) : [])], inner: bib, dusk: K.warm });
  if (o.rig) {
    Object.assign(o.rig, { tail: tailSvg, legFar: mass([far.D], T0, { dx: -10, dy: -6, cast: [shift(torso, 3, 9), pinch(far)] }), footFar: feet[0].svg, footNear: feet[1].svg, wrapFar: feet[0].wrap, wrapNear: feet[1].wrap, body: bodyArt(false), coat, collar: collarSvg });
    return '';
  }
  const arm = (a: (typeof A)[0], svg = a.svg) => a.under + svg + a.over;
  const low = (q: number, ...e: [number, number, number, number][]) => fill(e.map(([x, y, a, b]) => poly(oval(x, y, a, b, 60))).join(''), '#16243F', ` fill-opacity="${q}"`);
  const ground = o.ground ? low(0.13, [9, 217, 84, 10]) + low(0.25, ...L.map((g): [number, number, number, number] => [v.at([g.a[0], 0, g.a[2] + 12])[0] + 4, 215.5 + g.a[1] - 200, 32, 6])) : '';
  let s = ground + tailSvg + backSvg + A.filter((a) => a.far || a.behind).map((a) => arm(a)).join('') + farLeg + bodyArt(true) + coat + feet[1].svg + feet[1].wrap, over = '';
  for (const a of A) if (!a.behind || !a.far) { s += a.far ? arm(a, behindBody(a, body)) : arm(a); if (a.top) over += arm(a, a.svg); }
  s += collarSvg;
  return posed(f, v, o, '', s, '', `${h.back}${h.front}`, over);
}

// ---------- feet
/** A soft paw: a round pad, three toes in front, a pale sole; `toes` how many show, `R` how big. */
export function pawFoot(t: Tone, sole: string, R = 1, cuff?: { tone: Tone; r: number; points: number; len: number }): FootFn {
  return (i, a, q, v, deg) => {
    const d = i ? 1 : -1, yaw = d * q.yaw, c = Math.cos((yaw * Math.PI) / 180), s = Math.sin((yaw * Math.PI) / 180), up = ((q.heel ?? 0) * Math.PI) / 180, B = 15 * R;
    const P = (x: number, y: number, z: number): P3 => { const Z = z - B, Y = y - 214, tt = up * Math.min(1, Math.max(0, (B + 5 - z) / 14)), z1 = Z * Math.cos(tt) + Y * Math.sin(tt) + B, y1 = 214 + Z * Math.sin(tt) + Y * Math.cos(tt); return [a[0] + x * c + z1 * s, y1, a[2] - x * s + z1 * c]; };
    const lift = P(0, 200, 0)[1] - 200;
    const toes = [-1, 0, 1].map((k) => new Egg(P(k * 9.5 * R, 205, 24 * R - Math.abs(k) * 3), [8.5 * R, 9 * R, 10 * R], 0, yaw + k * 12)).sort((p, r) => v.z(p.o) - v.z(r.o));
    const ball = new Egg(P(0, 203, 6 * R), [19 * R, 11.5 * R, 20 * R], -(q.heel ?? 0) * 0.6, yaw), heel = new Egg(P(0, 202, -9 * R), [15 * R, 12.5 * R, 14 * R], -(q.heel ?? 0), yaw);
    const at = (z: number, y: number) => v.at(P(0, y, z)), side = Math.abs(v.x([s, 0, c])), wide = Math.sqrt(1 - side * side) * 20 * R, ends = [at(-23 * R, 214), at(34 * R, 214)].map((p) => p[0]).sort((p, r) => p - r), x0 = ends[0] - wide, x1 = ends[1] + wide;
    const soleD = poly([...soften([[x0, 207.5], [(x0 + x1) / 2, 209.5], [x1, 207.5]], 8), [x1, 220], [x0, 220]]);
    const flat = `M-260,0H260V${n(215 + a[1] - 200)}H-260Z`;
    const gaps = v.c > 0.15 ? [-0.5, 0.5].map((k) => leaf(soften([v.at(P(k * 9.5 * R, 213, 31 * R)), v.at(P(k * 9.5 * R, 205, 32 * R)), v.at(P(k * 9.5 * R, 199, 26 * R))], 6), 2.6)) : [];
    const svg = inside(flat, mass([heel.outline(v), ball.outline(v), ...toes.map((e) => e.outline(v))], t, { dx: -6, dy: -2, inner: fill(soleD, sole), cast: gaps }));
    let wrap = '';
    if (cuff) { const roll = new Lathe([[180 + lift, 0, 0, a[0], a[2]], [181 + lift, cuff.r * 0.6, cuff.r * 0.6, a[0], a[2]], [186 + lift, cuff.r, cuff.r, a[0], a[2]], [196 + lift, cuff.r * 1.02, cuff.r * 1.02, a[0], a[2]]]), D = roll.outline(v, undefined, fur(cuff.points, 194 + lift, cuff.len, deg, i ? 20 : 46)); wrap = mass([D], cuff.tone, { dx: -99, dy: 0, lit: [shift(roll.outline(v, undefined, 216), -11, 0)] }); }
    return { svg, wrap };
  };
}
/** A round pillar foot with broad pale nails along its front (the elephant's). */
export function pillarFoot(t: Tone, nail: string, R = 1): FootFn {
  return (i, a, q, v) => {
    const d = i ? 1 : -1, yaw = d * q.yaw, ya = (yaw * Math.PI) / 180, lift = -(q.heel ?? 0) * 0.25;
    const pad = new Lathe([[188 + lift, 23 * R, 22 * R, a[0], a[2] + 4], [200 + lift, 26 * R, 25 * R, a[0], a[2] + 5], [210 + lift, 27 * R, 26 * R, a[0], a[2] + 5], [214 + lift, 25 * R, 24 * R, a[0], a[2] + 5]]);
    const D = pad.outline(v);
    const nails = [-1, 0, 1].map((k) => { const th = (yaw + k * 30), p = pad.pt(th, 207 + lift, 0.5), fc = pad.face(th, 207 + lift, v); return fc < 0.2 ? '' : fill(poly(oval(v.x(p), p[1], 7.4 * R * Math.max(0.4, fc), 6.4 * R, 30)), nail); }).join('');
    void ya;
    return { svg: mass([D], t, { dx: -8, dy: -2, over: nails }), wrap: '' };
  };
}
/** A neat split hoof under a band of the dark cloth (the oryx's, the sheep's). */
export function hoofFoot(t: Tone, band: Tone, R = 1): FootFn {
  return (i, a, q, v) => {
    const d = i ? 1 : -1, yaw = d * q.yaw, c = Math.cos((yaw * Math.PI) / 180), s = Math.sin((yaw * Math.PI) / 180), up = q.heel ?? 0;
    const P = (x: number, y: number, z: number): P3 => [a[0] + x * c + z * s, y - Math.max(0, -z) * up * 0.012, a[2] - x * s + z * c];
    const halves = [-1, 1].map((k) => new Egg(P(k * 7.5 * R, 205, 10 * R), [9.6 * R, 10.5 * R, 15 * R], -4, yaw + k * 6)).sort((p, r) => v.z(p.o) - v.z(r.o));
    const flat = `M-260,0H260V${n(215 + a[1] - 200)}H-260Z`;
    const split = v.c > 0.1 ? leaf(soften([v.at(P(0, 214, 24 * R)), v.at(P(0, 204, 24 * R)), v.at(P(0, 196, 14 * R))], 6), 3) : '';
    const ring = new Lathe([[186, 15 * R, 15 * R, a[0], a[2]], [194, 17 * R, 17 * R, a[0], a[2]], [199, 16.5 * R, 16.5 * R, a[0], a[2]]]);
    return { svg: inside(flat, mass(halves.map((e) => e.outline(v)), t, { dx: -5, dy: -3, cast: [split] })), wrap: mass([ring.outline(v)], band, { dx: -7, dy: -3 }) };
  };
}

// ---------- the hood
/** A hood: a big shell round his head with an opening for his face, a rolled rim, the dark inside. The animal's own things
 *  (ears, snout, horns, eyes) are laid on it by its file. */
export interface HoodBase { HD: string; hole: string; roll: string; inHood: (window: string) => string; shell: string; face: string; lathe: Lathe }
export function hoodBase(f: Fig, v: View, o: KitPose, L: Lathe, tone: Tone, rimTone: Tone, lining: string, warm: P3, rim: [number, number, number, number, number] = [64, 60, 55, 51.5, 5], cast: string[] = [], over = ''): HoodBase {
  const edge = (rx: number, ry: number, y0: number) => oval(0, y0, rx, ry, 120).map(([x, y]) => { const r = L.at(y); return [(Math.asin(Math.max(-1, Math.min(1, x / r.a))) * 180) / Math.PI, y] as P2; });
  const rimO = edge(rim[0], rim[1], rim[4] - 1), rimI = edge(rim[2], rim[3], rim[4] + 1), hole = L.patch(rimI, v), roll = L.patch(rimO, v), HD = L.outline(v);
  const back = v.s * 14, at = shift(HEAD_D, back, 3), face = `<g transform="translate(${n(back)} 3)">${suitFace(headOf(f, v.deg, o.xp, o.head), f, v.deg, `M-260,-260H260V260H-260Z${shift(hole, 14 - back, 20)}`, o.act)}</g>`;
  const inHood = (window: string) => inside(window, fill(HD, lining) + inside(shift(at, -Math.sign(v.s) * 2.5, 0), face));
  const shell = mass([HD], tone, { dx: -26, dy: -10, cut: hole, cast, over, dusk: warm }) + mass([roll], rimTone, { dx: -5, dy: -5, cut: hole });
  if (o.rig) {
    const w = Math.sign(v.s), dark = Math.abs(v.s) > 0.3 ? [w * -1.8, w * -6, w * -12].map((x) => shift(hole, x, 0)).join('') + shift(hole, w * -8, -5) + shift(hole, w * -8, 6) : roll;
    Object.assign(o.rig, { face: inside(roll, inHood(dark)), hood: shell, well: fill(roll, lining) + fill(shift(roll, 0, 11), lining) });
  }
  return { HD, hole, roll, inHood, shell, face, lathe: L };
}
/** One of the animal's eyes on the hood: a round ball of the cloth, a white, an iris, a lid of the cloth, the lid's line.
 *  `rig`: the ball, what it looks out of at four looks, the lid's line. */
export const LOOKS = [-0.95, -0.35, 0.3, 1];
export interface EyeSpec { o: P3; r: number; dir: P3; iris: string; tone: Tone; lidC: string; ink: string; w?: number; h?: number; white?: string; /** How the lid's line slants: 1 sleepy down at the outer corner (the camel), below 0 wide and alert. */ slant?: number; /** The lid line's thickness. */ rimW?: number }
export function animalEye(v: View, d: number, e: EyeSpec, lid: number, look: number, rig?: Rig): [number, string] {
  const o: P3 = [d * Math.abs(e.o[0]), e.o[1], e.o[2]], ball = new Egg(o, [e.r, e.r, e.r]), z = v.z(o), dir: P3 = [e.dir[0] * d, e.dir[1], e.dir[2]], fc = ball.face(dir, v), D = ball.outline(v), i = d < 0 ? 0 : 1, sc = e.r / 23;
  let inner = '';
  if (fc > -0.3) {
    const c = ball.pt(dir), k = Math.max(0, fc), x = v.x(c), w = (e.w ?? 17) * sc * (0.3 + 0.7 * k), y = c[1] + 1, h = (e.h ?? 16.5) * sc, ly = y - h + 2 * h * lid, dr = d * 5 * k * sc * (e.slant ?? 1), white = poly(oval(x, y, w, h, 60));
    const seen = (lk: number) => { const ix = x + lk * 7 * k * sc, iris = poly(oval(ix, y + 3 * sc, w * 0.62, 11.5 * sc, 40)); return inside(D, fill(white, e.white ?? '#FFF8EA') + inside(white, fill(iris, e.iris) + fill(poly(oval(ix, y + 3 * sc, w * 0.4, 8 * sc, 36)), '#1E1414') + fill(poly(oval(ix - w * 0.26, y + 2.5 * sc, 3.4 * k * sc, 3.6 * sc, 24)), '#fff') + fill(`M${n(x - 40 * sc)},${n(y - 44 * sc)}H${n(x + 40 * sc)}V${n(ly - 4 * sc + dr * 2)}Q${n(x)},${n(ly + 14 * sc)} ${n(x - 40 * sc)},${n(ly - 4 * sc - dr * 2)}Z`, e.tone.sh, ' fill-opacity=".34"'))); };
    const drop = inside(D, mass([`M${n(x - 44 * sc)},${n(y - 44 * sc)}H${n(x + 44 * sc)}V${n(ly - 9 * sc + dr * 2.4)}Q${n(x)},${n(ly + 9.5 * sc)} ${n(x - 44 * sc)},${n(ly - 9 * sc - dr * 2.4)}Z`], { ...e.tone, c: e.lidC }, { dx: -99, dy: 0, lit: [shift(D, -7, -4)] }));
    const rim = fill(leaf(soften([[x - w * 1.12, ly - 4.4 * sc - dr], [x, ly + 2.4 * sc], [x + w * 1.12, ly - 4.4 * sc + dr]], 10), (e.rimW ?? 7.4) * sc, true), e.ink);
    if (rig) { LOOKS.forEach((q, j) => { rig[`look${i}${j}`] = seen(q); }); rig[`rim${i}`] = rim; }
    inner = seen(look) + drop + (v.s * d < 0.2 ? rim : inside(D, rim));
  }
  const all = mass([D], e.tone, { dx: -8 * sc, dy: -7 * sc });
  if (rig) rig[`ball${i}`] = all;
  return [z, all + inner];
}
export { stack, curve, fill, inside, leaf, mass, oval, poly, rope, shift, soften, tube, Egg, Lathe, View };
export type { Edge, P2, P3, Tone, Fig, Xp, Acting };
