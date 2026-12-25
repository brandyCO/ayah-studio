// The falconer: he dresses like his bird. Its spotted breast is his robe, its yellow feet are his boots, its ruff is the thick
// feathers round his shoulders, wrists and hem, its banded tail the two long points his coat ends in; and it wears the same white cloth and dark cord.
// Its shape in plain black: a big soft coat with one arm out, and a bird on it, its wings thrown open.
// His feeling: patience; he and his bird have all day. The joke: whatever he does with his head the falcon does too, until it
// does it first, and better than he ever could.
import { Egg, Lathe, View, curve, fill, inside, leaf, line, mass, oval, poly, rope, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { GOLD as OLD_GOLD, headShade } from '../common';
import type { V3 } from '../../rig/skeleton';
import type { Weights } from '../../rig/mesh';
import { mat, place } from '../../rig/skeleton';
import { since } from '../../rig/act';
import { step } from '../kit/steps';
import { HEAD, deepEgg, deepLathe, type Art, type Costume, type Kit, type Move, type Piece, type Pose } from '../kit/build';
import { add, flat, grown, mix, mul, soft, turned, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { bareDeep, bareFace, dome, footAt, n2 as n, openTo, partly } from '../kit/parts';
import { cuffLine, elbowFolds, feather, folds, inkArm, lit, stitches, turned as round } from '../kit/stuff';

const GOLD: Tone = { ...OLD_GOLD, hi: '#FFE27A', sh: '#8A3A1E', op: 0.6, ink: '#5A2412', inkW: 1.1 }, TROUSER: Tone = { c: '#5E2A78', sh: '#170833', op: 0.52, hi: '#9A5AAE', back: '#6A4A96', ink: '#220A33' }, CREAM: Tone = { c: '#FFF0D2', sh: '#B4577C', op: 0.4, hi: '#FFFFFF', back: '#F6C9A8', ink: '#6A2F3E' }, PLUM: Tone = { c: '#8A2C6E', sh: '#1E0A3C', op: 0.52, hi: '#D05C9E', back: '#8C4A96', ink: '#2C0B33' };
const WHITE: Tone = { c: '#FFFBF2', sh: '#6B63B8', op: 0.38, hi: '#FFFFFF', back: '#CFC4EE', ink: '#3D3266' }, INKY: Tone = { c: '#43204F', sh: '#14071F', op: 0.55, hi: '#8A5698', back: '#5E3C78', ink: '#1A0A24' };
const TAN: Tone = { c: '#D2813C', sh: '#5E1A2C', op: 0.5, hi: '#FFC07C', back: '#C26A52', ink: '#4A1820' }, BROWN: Tone = { c: '#8F4728', sh: '#33101E', op: 0.55, hi: '#D08250', back: '#8E4A48', ink: '#33101E' }, SOLE: Tone = { c: '#5A2C2A', sh: '#1B0C1E', op: 0.55, ink: '#1B0C1E' };
// (his boots are as yellow as its feet: he dresses like his bird)
const BOOT: Tone = { c: '#FFB722', sh: '#A8331E', op: 0.52, hi: '#FFEC9C', back: '#F08C32', ink: '#6A2412' }, SKIN: Tone = { c: '#E2A070', sh: '#8E3A44', op: 0.5, hi: '#FFD0A0', back: '#D67F66', ink: '#5A2024' };
// (the falcon: slate, cream, and yellow where it is bare)
const SLATE: Tone = { c: '#4C659C', sh: '#141850', op: 0.52, hi: '#8FB0E6', back: '#6470C0', ink: '#141a42', inkW: 1.1 }, DOWN: Tone = { c: '#FFF3DA', sh: '#A85F86', op: 0.42, hi: '#FFFFFF', back: '#F2C6B0', ink: '#4A3560', inkW: 1.1 }, FEATHER: Tone = { c: '#F7E4C6', sh: '#80588A', op: 0.5, ink: '#3E3364', inkW: 1 }, YELLOW: Tone = { c: '#FFC22E', sh: '#C0501A', op: 0.6, hi: '#FFEFA0', ink: '#6A2A12', inkW: 1 }, HORN: Tone = { c: '#3D4666', sh: '#141833', op: 0.55, hi: '#A3B2DA', ink: '#141833', inkW: 1 }, DARK = '#28305A', INK = '#1C1430';

const DIM: P3 = [0.72, 0.66, 0.86], TAWNY: Tone = { c: '#F0B263', sh: '#8E2F3C', op: 0.5, hi: '#FFE3AC', back: '#DB7E50', ink: '#4E1A28', inkW: 1.1 }, TIP = '#5A2350', WARM: P3 = [0.74, 0.5, 0.6];
/** Feathers in a ring round something, `m` to a turn: each lies on it at `y` and lifts off by `lift` at its tip, `len` lower down. Those at the sides are drawn first. `keep`: which of them there are. */
function ring(L: Lathe, v: View, o: { y: number; len: number; m: number; w: number; lift: number; from?: number; cast?: (string | undefined)[]; keep?: (t: number) => boolean }): string {
  const all = Array.from({ length: o.m }, (_, i) => { const t = ((((i + (o.from ?? 0)) * 360) / o.m + 180) % 360) - 180; return { t, f: L.face(t, o.y + o.len * 0.4, v) }; });
  return all.filter(({ t, f }) => f > -0.12 && (o.keep?.(t) ?? true)).sort((a, b) => a.f - b.f).map(({ t, f }) => feather([v.at(L.pt(t, o.y, 0.5)), v.at(L.pt(t, o.y + o.len * 0.5, 1.4 + o.lift * 0.35)), v.at(add3(L.pt(t, o.y + o.len, 1), L.pt(t, o.y + o.len * 0.5, 1), o.lift))], o.w * (0.62 + 0.38 * Math.max(0, f)), TAWNY, TIP, { cast: o.cast, dusk: WARM })).join('');
}
/** A place moved outward from the middle by `d`, as far down as it is. */
const add3 = ([x, y, z]: P3, [a, , c]: P3, d: number): P3 => { const l = Math.hypot(a, c) || 1; return [a + (a / l) * d + (x - a) * 0.5, y, c + (c / l) * d + (z - c) * 0.5]; };
/** A falcon's breast mark: round above, a point below. */
const drop = (w: number, h: number): P2[] => Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * 2 * Math.PI, y = -Math.cos(a); return [Math.sin(a) * w * (y > 0 ? 1 - 0.55 * y : 1), y > 0 ? y * h : y * h * 0.72]; });
/** A soft uneven edge round something, `m` tufts to a turn. */
const tufts = (y: number, h: number, m: number, from = 0) => Object.assign((th: number) => y + h * Math.abs(Math.sin(((th + from) * m * Math.PI) / 360)) ** 0.7, { fine: 240 });
const ROBE = new Lathe([[46, 27, 25], [56, 36, 32], [70, 43, 37], [92, 43, 38], [120, 42, 38], [146, 49, 44], [170, 57, 51], [182, 61, 55]]);
const COAT = new Lathe([[48, 34, 30], [58, 45, 39], [70, 51, 44], [92, 51.5, 45], [120, 53, 47], [146, 61, 54], [168, 69, 61], [180, 73, 64]]), HEMWOOL = new Lathe([[160, 68, 60], [166, 75, 66], [174, 78.5, 69], [182, 77, 68], [189, 71, 63]]), GIRDLE = new Lathe([[108, 44, 40], [118, 45, 41], [130, 47, 43]]);
const COLLAR = new Lathe([[38, 60, 52], [43, 70, 60], [52, 77, 66], [63, 78, 67], [73, 71, 61], [81, 60, 52], [87, 47, 41]]);

const STANCE: Stance<SuitPose> = { deg: 24, pose: {
  still: true, xp: 'happy', post: { hip: -13, chest: 7, hips: 0.13, shoulders: -0.14 },
  arms: [{ s: [-42, 82, 0], e: [-116, 94, -32], h: [-85, 140, -20], hand: 'hip' }, { s: [42, 80, 0], e: [88, 92, 8], h: [118, 54, 36] }],
  legs: [[[-22, 142, 0], [-27, 170, 6], [-29, 199, 2]], [[22, 142, 0], [34, 168, 10], [41, 199, 10]]], feet: [{ yaw: 22 }, { yaw: 14 }],
  head: { turn: 4, tilt: -5, gaze: [0.62, -0.45] },
} };

// ---------- the falcon, in its own space: 0,0 where it stands, y down
/** How it stands on the glove; how it is seen flying past. */
const BV = new View(-26), BODY = new Lathe([[-86, 13, 13, 0, 5], [-76, 21, 20, 0, 5], [-58, 29, 28, 0, 6], [-38, 30, 29, 0, 4], [-18, 22, 22, 0, -2], [-5, 10, 11, 0, -7]]), SKULL = new Egg([0, -98, 7], [28, 25.5, 28], -4);
/** One wing, spread, from its shoulder at 0,0 out to the right: long feathers from the wrist, shorter ones along the arm, the small ones laid over them. `up`: seen from above. */
function wing(up: boolean): string {
  const W: P2 = [50, -30], R = Math.PI / 180, tone = up ? { ...SLATE, c: '#5C709C' } : FEATHER, tip = up ? '#2A3566' : '#5A6690', plumes: string[] = [];
  const one = (b: P2, deg: number, l: number, w: number, bend = 0) => { const P = soften([0, 0.35, 0.7, 1].map((t): P2 => { const a = (deg + bend * t * t) * R; return [b[0] + Math.cos(a) * l * t, b[1] + Math.sin(a) * l * t]; }), 8), D = rope(P, P.map((_, i) => { const t = i / (P.length - 1); return Math.max(0.6, w * Math.sin(Math.min(1, 0.35 + t * 1.6) * Math.PI / 2) * (1 - t ** 5) ** 0.5); })), end = P[P.length - 1], ux = Math.cos((deg + bend) * R), uy = Math.sin((deg + bend) * R);
    const band = (at: number, h: number) => poly([[-w * 1.4, at], [w * 1.4, at - 3], [w * 1.4, at + h - 3], [-w * 1.4, at + h]].map(([x, y]): P2 => [end[0] - ux * y - uy * x, end[1] - uy * y + ux * x])); return mass([D], tone, { dx: -2.4, dy: -3, over: fill(band(-2, l * 0.3), tip) + (up ? '' : fill(band(l * 0.5, 5), '#C9A6A4')) }); };
  for (let i = 0; i < 4; i++) plumes.push(one([mix(6, 42, i / 3), mix(-2, -25, i / 3)], 106 - i * 7, 40 + i * 3.6, 12.6, -8));
  for (let i = 0; i < 5; i++) plumes.push(one([W[0] - 5 + i * 1.6, W[1] + 5 - i * 1.8], 70 - i * 15.5, 46 + i * 8.4, 13 - i * 0.7, 12 - i * 3.4));
  const covert = Array.from({ length: 6 }, (_, i) => { const t = i / 5, b: P2 = t < 0.6 ? [mix(2, 50, t / 0.6), mix(-4, -29, t / 0.6)] : [mix(50, 66, (t - 0.6) / 0.4), mix(-29, -31, (t - 0.6) / 0.4)], a = (100 - 78 * t ** 1.5) * R; return rope([b, [b[0] + Math.cos(a) * 12, b[1] + Math.sin(a) * 12], [b[0] + Math.cos(a) * 23, b[1] + Math.sin(a) * 23]], [10.4, 11.2, 7]); });
  const lead = soften([[-6, 4], [22, -17], [50, -31], [76, -33]], 9);
  return plumes.join('') + mass(covert, up ? SLATE : DOWN, { dx: -3, dy: -4 }) + mass([rope(lead, lead.map((_, i) => mix(10.5, 3, (i / (lead.length - 1)) ** 1.3)))], SLATE, { dx: -3, dy: -4 });
}
/** Its head without its eyes, turned as `v` says; each eye in every look it has. */
const bird = {
  skull(v: View, sides = [1, -1]): string {
    const cheek = [1, -1].map((d) => SKULL.decal([d * 0.52, 0.42, 0.72], oval(0, 0, 17, 13.5, 40), v, -0.3)), chin = SKULL.decal([0, 0.75, 0.6], oval(0, 0, 21, 15, 40), v, -0.3), nape = SKULL.decal([0.9, 0.35, -0.42], oval(0, 0, 8, 10, 30), v, -0.2);
    const beard = sides.map((d) => fill(SKULL.decal([d * 0.5, 0.36, 0.78], soften([[-4.5, -9], [4.5, -9], [5.6, 2], [d * 1.4, 13], [-5.6, 2]], 7), v, -0.1), DARK)).join('');
    return mass([SKULL.outline(v)], SLATE, { ...lit(round(SKULL, v, 0.36), 'cloth', SLATE, { k: 0.7 }), over: fill(cheek.join('') + chin, DOWN.c) + fill(nape, DOWN.c) + beard }) + bird.crown(v);
  },
  /** His own cloth and cord, small enough for it. */
  crown(v: View): string {
    const C = new Lathe(dome(-130.4, 20.4, 27.6, 27.4, 4, 6)), low = tufts(-111.5, 3.4, 9), ring: P2[] = [];
    for (let a = -180; a < 180; a += 6) if (C.face(a, -117, v) > -0.05) ring.push(v.at(C.pt(a, -117 + 1.6 * (0.4 - Math.cos((a * Math.PI) / 180)), 1.05)));
    ring.sort((a, b) => a[0] - b[0]);
    return mass([C.outline(v, undefined, low)], WHITE, { ...lit(round(C, v, 0.36), 'cloth', WHITE, { k: 0.6 }) }) + mass([rope(ring, ring.map(() => 3.1))], INKY, { dx: -1.4, dy: -1.6 });
  },
  beak(v: View): { up: string; low: string } {
    const up = tube([[0, -99, 31], [0, -100, 40], [0, -94, 47], [0, -84, 47.5]], [8, 7.6, 5.4, 1], v), cere = tube([[0, -99, 30], [0, -100.5, 37]], [8.6, 7.8], v), low = tube([[0, -90, 31], [0, -86, 38], [0, -84, 41]], [6, 4, 1.6], v), hole = [1, -1].map((d) => poly(oval(...v.at([d * 4.4, -101, 40]), 1.7, 1.5, 14))).join('');
    return { low: mass([low], HORN, { dx: -2, dy: -2 }), up: mass([up], HORN, { dx: -2.6, dy: -2.6 }) + mass([cere], YELLOW, { dx: -2, dy: -2.4 }) + fill(hole, '#8A4A18') };
  },
  /** `mood`: 0 awake, 1 half shut, 2 shut, 3 wide. */
  eye(d: 1 | -1, mood: number, v: View): string {
    const dir: P3 = [d * 0.66, -0.1, 0.75], fc = SKULL.face(dir, v); if (fc < 0.05) return '';
    const O = (rx: number, ry: number, x = 0, y = 0) => SKULL.decal(dir, oval(x, y, rx, ry, 48), v), k = mood === 3 ? 1.12 : 1, ring = O(12.4 * k, 12.4 * k), ball = O(10 * k, 10.2 * k);
    const look = -1.4, at = (y: number, x: number): P2 => { const p = SKULL.decal(dir, [[x, y], [x + 0.1, y], [x, y + 0.1]], v), [a, b] = p.slice(1).split('L')[0].split(',').map(Number); return [a, b]; };
    const lid = (y: number) => poly([at(-15, -15), at(-15, 15), ...Array.from({ length: 13 }, (_, i): P2 => at(y + 3.4 * Math.sin((i / 12) * Math.PI) + d * (i / 12 - 0.5) * -3, 15 - (i * 30) / 12))]);
    const brow = line(poly([at(-9.6 + (mood === 3 ? -4 : 0), -d * -12), at(-12.4 + (mood === 3 ? -4 : 0), 0), at(-8 + (mood === 3 ? -5 : 0), d * -12)], false), DARK, 5.2);
    const open = fill(ring, YELLOW.c) + fill(ball, '#4A2414') + inside(ball, fill(O(8, 5, look, 5.4), '#A85A26') + fill(O(6 * (mood === 3 ? 0.7 : 1), 6.4 * (mood === 3 ? 0.7 : 1), look, 0), INK) + fill(O(3.4, 3.6, look - 3.2, -4), '#FFFFFF') + fill(O(1.6, 1.6, look + 3.4, 3.6), '#FFFFFF', ' fill-opacity=".85"'));
    if (mood === 0 || mood === 3) return open + brow;
    if (mood === 2) return mass([ring], SLATE, { dx: -3, dy: -3 }) + line(poly(Array.from({ length: 13 }, (_, i): P2 => at(4 + 4.6 * Math.sin((i / 12) * Math.PI), -11 + (i * 22) / 12)), false), INK, 3.6) + brow;
    const L = lid(-1.5); return open + inside(ring, fill(L, SLATE.c) + line(L, INK, 3.2)) + line(poly([at(-7, -13), at(-7, 13)], false), DARK, 5.2);
  },
};
/** A folded wing, long and pointed, its small feathers laid like tiles. */
function folded(d: 1 | -1, v: View): string {
  const P: P3[] = [[d * 22, -76, 8], [d * 31, -54, 2], [d * 29, -28, -10], [d * 19, 6, -22], [d * 9, 34, -30]], out = tube(P, [8, 16.5, 16, 9.5, 1.4], v), q = (i: number, u: number, off: number): P2 => { const a = v.at(P[i]), b = v.at(P[i + 1]); return [mix(a[0], b[0], u) + off, mix(a[1], b[1], u)]; };
  const tiles = [0.15, 0.62].flatMap((u, r) => [-9, 0, 9].map((x) => { const [a, b] = q(1, u, (x + (r % 2) * 4.5) * 0.92); return `M${n(a - 4.6)},${n(b)}q4.6,8.6 9.2,0`; })).join(''), long = [[-6, 5], [1, 3], [7, 1]].map(([x, y]) => line(curve([q(2, 0.05, x), q(2, 0.6, x * 0.7), q(3, 0.35 + y * 0.03, x * 0.36)]), '#2F3C70', 2.6)).join('');
  return mass([out], SLATE, { dx: -5, dy: -6, over: line(tiles, '#8CA0C8', 2.6) + long });
}
/** The falcon in flight, seen from its side, its head to the right: its body, its tail. */
function gliding(): { body: string; head: string; tail: string } {
  const v = new View(66), spine = soften([[-44, 6], [-22, 5], [6, 0], [30, -6]], 9), D = rope(spine, spine.map((_, i) => { const t = i / (spine.length - 1); return mix(7, 20, soft(t * 1.5)); })), belly = rope(soften([[-34, 13], [-8, 16], [18, 13], [34, 6]], 8), Array.from({ length: 25 }, (_, i) => 5 + 6 * Math.sin((i / 24) * Math.PI)));
  const g = (s: string) => `<g transform="translate(38 78) rotate(8) scale(.94)">${s}</g>`, b = bird.beak(v), bars = [[-12, 17], [0, 19], [12, 17], [-4, 11], [8, 11]].map(([x, y]) => poly(oval(x, y, 3.4, 1.7, 16))).join('');
  const T = [[-88, -4], [-94, 8], [-90, 20]].map(([x, y]) => { const P = soften([[-34, 5], [(x - 34) / 2, (y + 5) / 2 + 1], [x, y]], 9); return mass([rope(P, P.map((_, i) => mix(4.5, 9, Math.min(1, (i / 18) * 1.4))))], SLATE, { dx: -1, dy: -4, over: fill(poly([[x - 12, y - 14], [x + 5, y - 14], [x + 5, y + 14], [x - 12, y + 14]]), DOWN.c) + fill(poly([[x + 11, y - 14], [x + 17, y - 14], [x + 17, y + 14], [x + 11, y + 14]]), DARK) }); }).join('');
  return { tail: T, body: mass([D], SLATE, { dx: -3, dy: -9, over: fill(belly, DOWN.c) + fill(bars, SLATE.c) }), head: g(b.low + bird.skull(v) + b.up + bird.eye(1, 0, v) + bird.eye(-1, 0, v)) };
}

/** Where it stands on the glove, and what that makes of its own places: `at`, its drawings: `put`, its depths: `deep`. */
const mulTurn = (R: ReturnType<typeof turned>, deg: number) => mul(R, turned(deg));
const nest = (F: Frame) => {
  const [, e, w] = F.arms[1], l = Math.hypot(w[0] - e[0], w[1] - e[1]), ux = (w[0] - e[0]) / l, uy = (w[1] - e[1]) / l, o: P2 = [w[0] + ux * 15, w[1] + uy * 15 - 14];
  return { o, at: (p: P3): V3 => { const [x, y] = BV.at(p); return [o[0] + x, o[1] + y, 0]; }, put: (s: string) => `<g transform="translate(${n(o[0])} ${n(o[1])})">${s}</g>`, deep: (d: (x: number, y: number) => number) => (x: number, y: number) => d(x - o[0], y - o[1]) };
};
/** Where it is drawn flying; its wings' roots there, near and far. */
const AIR: P2 = [10, 30], WING = 0.86, ROOT: P2[] = [[14, -10], [20, -15]], inAir = (s: string) => `<g transform="translate(${AIR.join(' ')})">${s}</g>`;

// ---------- the man
/** The great glove: thick leather up to the elbow, a gold star, a stitched rim. */
function gauntlet(k: Kit): Piece[] {
  const [, e, w] = k.F.arms[1], a = Math.atan2(w[1] - e[1], w[0] - e[0]), c = Math.cos(a), s = Math.sin(a), T = (l: number, x: number): P2 => [w[0] + c * l - s * x, w[1] + s * l + c * x], ring = (l: number, r: number, b: number) => Array.from({ length: 15 }, (_, i): P2 => { const x = -r + (2 * r * i) / 14; return T(l + b * (1 - (x / r) ** 2), x); });
  const W: [number, number][] = [[9, 14.5], [-6, 16.6], [-20, 21.5], [-32, 28.5]], side = (d: number, k1 = 1) => soften(W.map(([l, r]) => T(l, d * r * k1)), 7), D = poly([...side(-1).reverse(), ...ring(9, 14.5, 3), ...side(1), ...ring(-32, 28.5, -7).reverse()]), star = Array.from({ length: 16 }, (_, i): P2 => { const q = (i * Math.PI) / 8, r = i % 2 ? 4.8 : 10.4; return T(-10 + Math.cos(q) * r, -2 + Math.sin(q) * r); });
  const dark = poly([...side(1, 0.42), ...side(1, 1.4).reverse()]), rim = mass([poly([...ring(-26, 25.4, -6.4), ...ring(-34, 30, -7.4).reverse()])], BROWN, { dark: [dark], marks: stitches(poly(ring(-30, 26, -7), false), GOLD.c, 1.9) });
  return [{ name: 'gauntlet', svg: mass([D], TAN, { dark: [dark], shine: fill(leaf(side(-1, 0.62).slice(3, -4), 4.6, true), '#FFF1D8', ' fill-opacity=".8"'), marks: folds([[T(6, 13), T(2, 8), T(0, 2)], [T(-1, 15), T(-4, 11), T(-5, 6)]], TAN.ink!, 2.6), over: fill(poly(star), GOLD.c) }) + rim, on: 'fore1', cell: 14, placed: true }];
}
/** The end of his sleeve: three broad feathers standing out from his wrist, back along his arm like a small wing. */
function ruff(k: Kit, i: 0 | 1): Piece {
  const [, e, w] = k.F.arms[i], a = Math.atan2(w[1] - e[1], w[0] - e[0]), c = Math.cos(a), s = Math.sin(a), T = (l: number, x: number): P2 => [w[0] + c * l - s * x, w[1] + s * l + c * x];
  const row = (from: number, len: number, X: number[], width: number) => X.map((x) => feather([T(from, x * 0.86), T(from + len * 0.5, x * 1.04), T(from + len, x * 1.2)], width, TAWNY, TIP, { dusk: WARM })).join('');
  return { name: `ruff${i}`, svg: row(4, -27, [-13, 13, 0], 10), on: `fore${i}`, cell: 30, placed: true };
}
/** Round his shoulders: two rows of a falcon's own feathers, few and large, the longest lowest. */
function collar(k: Kit, f: import('../common').Fig): string {
  const v = k.F.view, cast = [headShade(f, v, k.F.pose, 2, 10), round(COLLAR, v, 0.36).dark];
  return mass([COLLAR.outline(v)], TAWNY, { cast, dusk: WARM }) + ring(COLLAR, v, { y: 52, len: 40, m: 13, w: 17.5, lift: 9, cast }) + ring(COLLAR, v, { y: 36, len: 35, m: 13, from: 0.5, w: 16.5, lift: 10, cast });
}
/** A boot as yellow as a falcon's foot: three fat toes, each with its dark claw, a soft shaft, and round the ankle the strap a falcon wears. */
function boot(k: Kit, i: 0 | 1): Piece[] {
  const v = k.F.view, H = k.F.pose, a = H.legs[i][2], yaw = (i ? 1 : -1) * H.feet![i].yaw, P = footAt(a, yaw, k.F.stance.ball ?? 17), body = new Egg(P(0, 203, 10), [24, 13, 27], -6, yaw), sole = new Egg(P(0, 212.6, 12), [25, 4.6, 33], 0, yaw), strap = new Lathe([[182, 22.6, 23.2, a[0], a[2]], [212, 23.4, 24, a[0], a[2]]]);
  const [hip, knee] = H.legs[i], to = (p: P3, q: P3, t: number): P3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t], shin = { pts: [knee, to(knee, a, 0.35), to(knee, a, 0.7), to(knee, a, 0.96)], w: [20, 20, 19.5, 20.5] }, breeches = { pts: [hip, to(hip, knee, 0.55), knee, to(knee, a, 0.3)], w: [25, 26, 25.5, 23] }, mix3 = (t: number, x: number): P3 => { const q = to(knee, a, 0.2 + t); return [q[0] + x, q[1], q[2] + 20]; };
  const near = (t: number) => Math.cos(((t + v.deg) * Math.PI) / 180), low = (y: number, d: number) => (t: number) => y + d * near(t), ring = v.at(strap.pt((i ? 34 : -30) - v.deg, 194, 1.02));
  const toes = [-15.5, 0, 15.5].map((x) => ({ x, z: v.z(P(x, 0, 30)) })).sort((p, q) => p.z - q.z).map(({ x }) => { const e = new Egg(P(x, 204.4 + Math.abs(x) * 0.06, 30 - Math.abs(x) * 0.3), [10.6, 10.6, 16], -8, yaw + x * 1.1); return mass([e.outline(v)], BOOT, { ...lit(round(e, v, 0.4), 'leather', BOOT, { k: 0.5 }) }) + mass([tube([P(x * 1.1, 201.6, 44 - Math.abs(x) * 0.34), P(x * 1.16, 206.4, 51 - Math.abs(x) * 0.34), P(x * 1.18, 213.4, 52.5 - Math.abs(x) * 0.34)], [5.4, 4.6, 0.9], v)], HORN, { dx: -1.6, dy: -1.8 }); }).join('');
  return [
    { name: `leg${i}`, svg: mass([tube(shin.pts, shin.w, v, 9)], BOOT, { ...lit(round(shin, v, 0.4), 'leather', BOOT, { k: 0.8 }), cast: [tube(breeches.pts.map(([x, y, z]): P3 => [x - 3, y + 7, z]), breeches.w, v, 9)] }) + mass([tube(breeches.pts, breeches.w, v, 9)], TROUSER, { ...lit(round(breeches, v, 0.36), 'cloth', TROUSER, { k: 0.8 }), marks: folds([[v.at(mix3(0.08, -13)), v.at(mix3(0.02, -3)), v.at(mix3(0.1, 8))]], TROUSER.ink!, 2.4) }), deep: deepEgg([a[0], 172, 4], [26, 60, 30], v), on: (p) => k.F.leg(i, p[0], p[1]), cell: 5 },
    k.foot(i, mass([sole.outline(v)], SOLE, { dx: -4, dy: -1 }) + mass([body.outline(v)], BOOT, lit(round(body, v, 0.4), 'leather', BOOT, { k: 0.9 })) + toes),
    { name: `strap${i}`, svg: mass([strap.outline(v, low(185, 3), low(194.5, 3.6))], BROWN, { dx: -3, dy: -1.6 }) + mass([poly(oval(ring[0], ring[1] - 1, 4.8, 5, 24))], GOLD, { dx: -1.6, dy: -1.8 }), on: `cuff${i}`, cell: 24 },
  ];
}
/** The robe with its spotted breast, a broad girdle, and over it the open coat, a row of long feathers coming out from under its hem. */
function robes(k: Kit, f: import('../common').Fig): { robe: string; hem: string; coat: string } {
  const v = k.F.view, gap = (y: number) => 23 + 9 * soft((y - 50) / 60) + 14 * soft((y - 116) / 66), rows = Array.from({ length: 48 }, (_, i) => 46 + i * 3.1), edge = (d: number, q: (y: number) => number) => rows.map((y): P2 => [d * (gap(y) + q(y) * (y > 178 ? Math.sqrt(Math.max(0, 1 - ((y - 178) / 14) ** 2)) : 1)), y]), head = headShade(f, v, k.F.pose, 3, 12), at = -v.deg;
  const open = COAT.patch([...edge(-1, () => 0), ...edge(1, () => 0).reverse()], v), openLow = HEMWOOL.patch([...edge(-1, () => 1).filter((q) => q[1] > 150), [-45, 196], [45, 196], ...edge(1, () => 1).filter((q) => q[1] > 150).reverse()], v);
  const drops = [[60, 0], [72, 1], [84, 0], [96, 1]].flatMap(([y, odd]) => (odd ? [-21, 0, 21] : [-10.5, 10.5]).map((t) => fill(ROBE.decal(t, y, drop(3.9, 6.6), v), '#8A4E7E'))).join('');
  const skirt = [[139, -17], [139, 17], [150, 0], [161, -21], [161, 21]].map(([y, t]) => fill(ROBE.decal(t, y, drop(4.2, 7.2), v), '#8A4E7E')).join('');
  const robeFold = [[-16, 172, -8], [10, 176, 4], [26, 170, 6]].map(([t, y, b]) => ROBE.fold([[t, 134], [t + b * 0.5, (134 + y) / 2], [t + b, y]], v, 7)), low = (y: number) => ROBE.ring(() => y, v);
  const m = v.at(GIRDLE.pt(0, 119, 1.02)), q = Math.max(0.6, GIRDLE.face(0, 119, v)), buckle = mass([poly(oval(m[0], m[1], 13 * q, 13, 40))], GOLD, { ...lit(round({ pts: [[0, 108, 40], [0, 132, 40]], w: [12, 12] }, v, 0.5), 'metal', GOLD, { k: 0.5 }), }) + mass([poly(oval(m[0], m[1], 7.6 * q, 8, 30))], { c: '#19A79E', sh: '#0B2E5E', op: 0.55, ink: '#5A2412' }, { dx: -2, dy: -2.4, over: fill(poly(oval(m[0] - 2.2 * q, m[1] - 2.8, 2.6 * q, 2, 16)), '#E4FFF8') });
  const girdle = mass([GIRDLE.outline(v, 109, 129)], BROWN, { ...lit(round(GIRDLE, v, 0.34), 'leather', BROWN, { k: 0.6 }), marks: stitches(GIRDLE.ring(() => 112.6, v), GOLD.c, 1.9) + stitches(GIRDLE.ring(() => 125.4, v), GOLD.c, 1.9) }) + buckle;
  const pleat = [[-96, 146, 178], [-70, 132, 176], [-50, 150, 178], [64, 136, 176], [92, 148, 178]].map(([t, y, z]) => COAT.fold([[at + t + 24, z], [at + t + 24, (z + y) / 2], [at + (t + 24) * 0.98, y]], v, 9));
  const shade = [head, round(HEMWOOL, v, 0.4).dark], out = (t: number) => { const u = ((t + 540) % 360) - 180; return Math.abs(u) > gap(182) - 2; };
  const hem = ring(HEMWOOL, v, { y: 150, len: 42, m: 15, w: 17, lift: 5, cast: shade, keep: out });
  // (down both edges of the opening, the lowest first, each pointing down and away from it)
  // (the two edges of the opening: a plain honey band with a dark line, so the feathers stay few)
  const strip = (d: number, a: number, b: number) => COAT.patch([...edge(d, () => a), ...edge(d, () => b).reverse()].filter((q) => q[1] < 172), v), lapel = [-1, 1].map((d) => mass([strip(d, -1.5, 9)], TAWNY, { cast: [head, round(COAT, v, 0.36).dark], dusk: WARM, over: fill(strip(d, 5.6, 9), TIP) })).join('');
  return {
    robe: mass([ROBE.outline(v)], CREAM, { ...lit(round(ROBE, v, 0.34), 'cloth', CREAM), cast: [head, ...robeFold], dusk: WARM, over: drops + skirt + line(low(175.4), PLUM.c, 5.4) }) + girdle,
    coat: mass([COAT.outline(v, undefined, 169)], PLUM, { ...lit(round(COAT, v, 0.36), 'cloth', PLUM), cut: open, cast: [head, ...pleat], over: line(COAT.ring(() => 163.4, v), TAWNY.c, 3.4) }) + lapel,
    hem,
  };
}
/** The two long points his coat ends in behind him, banded like its tail feathers. */
const TAILS: { at: P3[]; w: number }[] = [
  { at: [[14, 140, -40], [2, 164, -52], [-16, 184, -62], [-40, 199, -70], [-66, 205, -76]], w: 17 },
  { at: [[-20, 138, -40], [-42, 160, -50], [-66, 177, -58], [-92, 187, -64], [-118, 189, -68]], w: 18 },
];
function tail(v: View, { at, w }: (typeof TAILS)[number]): string {
  const P = soften(at.map((p) => v.at(p)), 12), m = P.length - 1, W = P.map((_, i) => { const t = i / m; return Math.max(0.4, w * (0.7 + 0.3 * Math.min(1, t * 2)) * (1 - Math.max(0, (t - 0.55) / 0.45) ** 1.8)); }), D = rope(P, W), part = (a: number, b: number) => { const L = P.slice(Math.round(a * m), Math.round(b * m) + 1), N = L.map((p, i): P2 => { const o = L[Math.max(0, i - 1)], q = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1; return [(-(q[1] - o[1]) / l) * w * 1.3, ((q[0] - o[0]) / l) * w * 1.3]; }); return poly([...L.map((p, i): P2 => [p[0] + N[i][0], p[1] + N[i][1]]), ...L.map((p, i): P2 => [p[0] - N[i][0], p[1] - N[i][1]]).reverse()]); };
  return mass([D], { ...PLUM, c: '#7A2566' }, { dark: [rope(P.map(([x, y]): P2 => [x + 1, y + w * 0.62]), W.map((x) => x * 0.9))], over: fill(part(0.56, 0.66), TAWNY.c) + fill(part(0.76, 1), INKY.c) });
}
/** The cloth over his head, held by two dark cords: a dome, falling open on both sides of his face; its long end flies behind him. */
const DRAPE = new Lathe([...dome(-79, 46, 58, 57, -6, -3), [-20, 62, 60, 0, -3], [6, 66, 61, 0, -5], [28, 66, 58, 0, -8], [42, 63, 54, 0, -10], [52, 57, 48, 0, -12]]), LINING = new Lathe([[-44, 52, 50, 0, -4], [-20, 60.4, 56, 0, -4], [6, 64.6, 58, 0, -5], [28, 64.8, 56, 0, -8], [44, 61.4, 52, 0, -10], [54, 56, 47, 0, -12]]), CORDS = [-49, -39.5];
/** One cord, laid round the dome, a little lower at the back. */
const cord = (y: number, v: View): P2[] => { const P: P2[] = []; for (let a = -180; a < 180; a += 5) { const p = DRAPE.pt(a, y + 5 * (0.4 - Math.cos((a * Math.PI) / 180)), 1.05), q = v.at(p); if (DRAPE.face(a, y, v) > -0.06) P.push(q); } return P.sort((a, b) => a[0] - b[0]); };
const END: P3[] = [[-26, 14, -50], [-50, 28, -56], [-71, 47, -56], [-86, 70, -52], [-95, 95, -46], [-99, 120, -40]];
/** Where it opens over his face: over the brow, then wide enough for his beard. */
const gape = (d: 1 | -1, q = 0) => soften([[0, -29], [22, -28], [42, -20], [54, -4], [62, 12], [74, 28], [92, 42], [118, 54]].map(([t, y]): P2 => [d * (t + q), y - q * 0.6]), 6);
function headcloth(v: View): { end: string; back: string; drape: string; cords: string } {
  const open = DRAPE.patch([...gape(1), ...gape(-1).reverse()], v), C = CORDS.map((y) => cord(y, v)), D = C.map((P) => rope(P, P.map(() => 5.1))), S = soften(END.map((p) => v.at(p)), 8), m = S.length - 1;
  const at = (t: number, side: number): P2 => { const i = Math.min(m - 0.001, t * m), k = Math.floor(i), f = i - k, a = S[k], b = S[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = mix(17, 32, soft(t * 1.1)) + 3 * Math.sin(t * 7 + side * 2) * t; return [mix(a[0], b[0], f) - ((b[1] - a[1]) / l) * w * side, mix(a[1], b[1], f) + ((b[0] - a[0]) / l) * w * side]; };
  const run = (side: number, from = 0, to = 1) => Array.from({ length: 22 }, (_, i) => at(mix(from, to, i / 21), side)), hem = (t: number) => Array.from({ length: 13 }, (_, i): P2 => { const u = -1 + i / 6, q = at(t, u), e = at(Math.max(0, t - 0.05), u); return [q[0] + (q[0] - e[0]) * 0.35 * Math.cos(u * 5), q[1] + (q[1] - e[1]) * 0.35 * Math.cos(u * 5)]; });
  const fall = poly([...run(-1), ...hem(1), ...run(1).reverse()]), knots = [-1, 1].map((d) => { const [x, y] = hem(1)[d < 0 ? 0 : 12]; return mass([leaf([[x, y], [x - 1, y + 10], [x - 3, y + 20]], 11)], PLUM, { dx: -2, dy: -1 }) + mass([poly(oval(x, y + 1, 5, 5, 24))], GOLD, { dx: -1.4, dy: -1.6 }); }).join('');
  const sides = [-1, 1].map((d) => [[78, -24, 22], [100, -28, 36], [126, -20, 46]].map(([t, y0, y1]) => DRAPE.fold([[d * (t + 12), y1], [d * (t + 4), (y0 + y1) / 2], [d * t, y0]], v, 8))).flat(), T = round(DRAPE, v, 0.3);
  return {
    end: knots + mass([fall], WHITE, { dx: -7, dy: -5, dusk: DIM, cast: [leaf(run(-0.36, 0.12, 0.9), 8, true), leaf(run(0.34, 0.2, 0.97), 7, true)], over: fill(poly([...hem(0.8), ...hem(0.9).reverse()]), PLUM.c) }),
    back: mass([LINING.outline(v)], { ...WHITE, c: '#A394C4', hi: '#B9ABD0' }, { dx: -9, dy: -6 }),
    drape: mass([DRAPE.outline(v)], WHITE, { ...lit(T, 'cloth', WHITE), cut: open, cast: [shift(D[0], 0, -4), shift(D[1], 0, 6), ...sides], dusk: DIM }) + [1, -1].map((d) => line(DRAPE.line(gape(d as 1 | -1, 0.5).filter(([t]) => Math.abs(t) < 104), v), WHITE.ink!, 2)).join(''),
    cords: [1, 0].map((i) => mass([D[i]], INKY, { dx: -3, dy: -2.6, over: C[i].filter((_, j) => j % 3 === 1).map(([x, y]) => line(`M${n(x - 1.6)},${n(y + 5)}L${n(x + 1.6)},${n(y - 5)}`, '#170A22', 1.5, ' stroke-opacity=".7"')).join('') })).join(''),
  };
}

// ---------- the scene
const O = 3.1, LOOP = 10.6, W = { front: 1.1, land: 1.74, sway: 1.94, home: 2.26, show: 2.42, back: 2.86, fold: O + 0.32, two: O + 1.04, sly: O + 2.14, flip: O + 3.04, gasp: O + 3.2, follow: O + 4.36, over: O + 5.46, save: O + 5.8, up: O + 6.08, stern: O + 6.96, laugh: O + 7.5, roar: O + 7.78, raise: O + 9.4 };
const beats: Move[] = [
  // ---- on his toes, the glove held up and far out; it comes from far behind him
  { at: -1.2, in: 0.01, feel: 'soft', to: { px: 12, py: -6, roll: 8, bend: -4, bend2: -4, tall: 1.06, hr: 1, hp: 9, a1: 12, b1: 334, a0: 172, u0: 52, b0: 156, f0: 44, w0: -10, pin0: 0, heel0: 26, heel1: 12, open: 0.9 } },
  { at: 0.28, in: 0.34, feel: 'soft', to: { hy: -12, hp: 12, roll: 3, px: 3, hr: -2 } },
  ...step(0, 0.6, -16, { in: 0.26, lift: 14 }), { at: 0.62, in: 0.3, feel: 'soft', to: { hy: -28, hr: -9, hp: 8, roll: -8, bend: -5, px: -18, py: 2, heel1: 0, a1: 26, b1: 344 } },
  // ---- it dives past behind his head, round in front of his chest, up, and there it is
  { at: W.front - 0.03, in: 0.13, feel: 'pop', to: { hy: -30, hp: -2, hr: -8, px: -8, py: 27, tall: 0.88, press: 0.05, roll: -2, bend: 9, bend2: 7, s0: -8, s1: -8, a0: 196, u0: 52, b0: 236, f0: 46, w0: -10, a1: 44, b1: 330 } },
  { at: 1.32, in: 0.2, feel: 'soft', to: { hy: -6, hp: -10, hr: 8, roll: 6, bend: 10, px: 6 } },
  ...step(1, 1.44, 18, { in: 0.2, lift: 15 }), { at: 1.5, in: 0.17, feel: 'pop', to: { hy: 2, hp: 10, hr: -4, roll: -4, px: 20, py: -5, tall: 1.1, bend: -6, bend2: -5, press: -0.02, s0: 0, s1: -9, a1: -6, b1: 300, heel0: 24 } },
  { at: W.land, in: 0.1, feel: 'snap', to: { a1: 46, b1: 336, roll: 16, px: 27, py: 24, tall: 0.88, press: 0.07, bend: 9, bend2: 7, hr: -13, hp: -8, hh: 8, s0: -8, s1: 4, a0: 212, b0: 238, f0: 50, heel0: 0, bdr: 12 }, lag: { hr: 0.03, hh: 0.03, a0: 0.03, b0: 0.05 } },
  { at: W.sway, in: 0.26, feel: 'pop', to: { roll: -15, px: -20, py: 3, bend: -10, bend2: -7, tall: 1.03, press: 0, a1: 6, b1: 302, hr: 11, hp: 2, hh: 0, a0: 178, b0: 206, f0: 48, heel1: 30, y1: -17, x1: 14, bdr: -8 } },
  { at: W.home, in: 0.26, feel: 'pop', to: 'rest', lag: { y1: -0.08, heel1: -0.06 } },
  // ---- did you see that?
  ...step(0, W.show, -12, { in: 0.2, lift: 13 }), { at: W.show, in: 0.2, feel: 'pop', to: { px: -14, hy: -27, hr: 8, hp: 5, py: -3, roll: -3, tall: 1.04, s0: -6, s1: -6, pin0: 0, a0: 172, u0: 52, b0: 196, f0: 44, w0: -20 } },
  ...step(0, W.back, 0, { in: 0.24, lift: 13 }), { at: W.back, in: 0.26, feel: 'soft', to: 'rest' },
  // ---- it folds itself up, shakes, stands like a judge
  { at: W.fold, in: 0.13, feel: 'soft', to: { open: 0, bdy: -3 } }, { at: W.fold + 0.2, in: 0.12, feel: 'pop', to: { bdh: 19, bdt: 0, bdy: -5 } }, { at: W.fold + 0.24, in: 0.26, feel: 'soft', to: { a1: 24, b1: 322, py: 5, bend: 3 } },
  // ---- he puts his head on one side: so does it. The other side: so does it
  { at: W.two - 0.12, in: 0.07, feel: 'pop', to: { bdh: -12 } },
  ...step(0, W.two - 0.03, -16, { in: 0.26, lift: 15 }), { at: W.two, in: 0.26, feel: 'pop', to: { px: -21, py: 9, roll: -10, bend: 5, bend2: 3, hr: -20, hx: -3, s0: -5, s1: 0, a1: 20, b1: 324, heel1: 20 }, lag: { hr: 0.05 } }, { at: W.two + 0.46, in: 0.07, feel: 'snap', to: { bdt: -38, bdx: -5 } },
  // ---- he has an idea, comes close, says it behind his hand
  ...step(0, W.sly, 6, { in: 0.3, lift: 14 }), { at: W.sly, in: 0.34, feel: 'soft', to: { px: 19, py: 14, roll: 13, bend: 6, bend2: 5, hr: 3, hy: 6, hx: 6, hp: 0, heel1: 0, tall: 0.96, s0: -4, s1: -4, a1: 18, b1: 322, pin0: 0, a0: 176, u0: 54, b0: 262, f0: 44, w0: 4 } }, { at: W.sly + 0.26, in: 0.07, feel: 'pop', to: { bdt: 0, bdx: 0, bdh: -14, bdy: -4 } },
  { at: W.sly + 0.56, in: 0.36, feel: 'drift', to: { hr: 9, hy: 2 } },
  // ---- it is there before him, all the way round
  { at: W.flip, in: 0.1, feel: 'snap', to: { bdt: 180, bdy: 2, bdh: 0 } },
  ...step(0, W.gasp, -20, { in: 0.2, lift: 18 }), ...step(1, W.gasp + 0.05, 4, { in: 0.2, lift: 15 }), { at: W.gasp, in: 0.16, feel: 'pop', to: { px: -22, roll: -12, bend: -8, bend2: -6, hr: -4, hy: 2, hx: -6, hh: -6, py: -9, tall: 1.1, s0: -10, s1: -9, a0: 198, u0: 52, b0: 252, f0: 48, w0: -14, a1: 10, b1: 304 } },
  { at: W.gasp + 0.24, in: 0.2, feel: 'soft', to: { py: 4, tall: 1.0, s0: -5, s1: -4, hh: 0, a0: 190, b0: 238 } },
  // ---- that he can do too; no, he cannot
  ...step(0, W.follow - 0.02, 0, { in: 0.28, lift: 14 }), { at: W.follow, in: 0.42, feel: 'soft', to: { hr: -31, roll: -11, bend: -10, bend2: -9, px: -6, hx: -5, hh: 3, py: 6, tall: 1.0, a1: 6, b1: 316, a0: 186, u0: 50, b0: 178, f0: 50, w0: 0, heel1: 30 }, lag: { roll: 0.06, heel1: 0.1 } },
  { at: W.over, in: 0.18, feel: 'soft', to: { hr: -37, roll: -25, px: -21, py: 5, y1: -32, x1: 22, heel1: -14, a0: 168, b0: 146, a1: -8, b1: 318 } },
  { at: W.save - 0.03, in: 0.09, feel: 'soft', to: { open: 1 } },
  { at: W.save + 0.04, in: 0.2, feel: 'pop', to: { hr: 12, roll: 15, px: 22, py: 19, tall: 0.92, press: 0.04, bend: 8, bend2: 6, hx: 0, hh: 4, y1: 0, x1: 22, heel1: 0, heel0: 28, a1: 28, b1: 330, a0: 204, b0: 226, f0: 46, s0: -4, s1: -8 }, lag: { hr: 0.06, y1: -0.05, x1: -0.05, heel1: 0 } },
  // ---- all the air goes out of him: that was close
  { at: W.up - 0.02, in: 0.1, feel: 'snap', to: { bdt: 0, bdy: -4 } },
  ...step(1, W.up, 0, { in: 0.24, lift: 13 }), { at: W.up, in: 0.26, feel: 'soft', to: { hr: 7, hp: -4, roll: 2, px: 4, py: 8, tall: 0.97, press: 0, a1: 20, b1: 322, u1: 44, f1: 46, a0: 152, u0: 60, b0: 124, f0: 48, w0: 10, bend: 5, bend2: 6, hh: 6, s0: 4, s1: 4, heel0: 0 } },
  { at: W.up + 0.22, in: 0.12, feel: 'soft', to: { open: 0 } }, { at: W.stern - 0.22, in: 0.08, feel: 'pop', to: { bdh: -15, bdt: -5 } }, { at: W.stern - 0.1, in: 0.2, feel: 'pop', to: { hr: -6, hy: -4, hp: 2, hh: -1, roll: -4, px: -5, py: 2, tall: 1.02, bend: -3, bend2: -2, s0: -7, s1: -2, a0: 206, u0: 56, b0: 318, f0: 54 }, lag: { hr: 0.05 } },
  // ---- he laughs: down with it first, then up and back; his arm shakes, its body with it, its head does not
  { at: W.laugh, in: 0.22, feel: 'soft', to: { px: 14, py: 18, roll: 11, bend: 12, bend2: 9, tall: 0.92, press: 0.03, hr: 10, hp: -12, hh: 8, hx: 4, s0: 3, s1: 0, a1: 28, b1: 330 } },
  ...step(0, W.roar - 0.02, -16, { in: 0.24, lift: 15 }), { at: W.roar, in: 0.24, feel: 'pop', to: { px: -20, py: -2, roll: -9, bend: -9, bend2: -7, tall: 1.06, press: 0, hr: -12, hp: 11, hh: -3, hx: -3, s0: -5, s1: -4, a0: 136, u0: 48, b0: 344, f0: 44, a1: 12, b1: 314, heel1: 18 } }, { at: W.roar + 0.5, in: 0.08, feel: 'pop', to: { bdh: 19, bdt: 0 } },
  { at: W.raise - 0.24, in: 0.2, feel: 'soft', to: { px: -6, py: 14, tall: 0.93, press: 0.04, roll: 4, bend: 6, a1: 42, b1: 332, hr: 3, hp: -4, hh: 3, heel1: 0 } },
  ...step(0, W.raise - 0.06, 0, { in: 0.24, lift: 14 }), { at: W.raise, in: 0.28, feel: 'pop', to: 'rest', near: true, lag: { open: 0.03, bdh: 0.05, x0: -0.1, y0: -0.1, heel0: -0.1 } },
];
/** The way it comes: [when, where, how big, how it is tipped], behind him and to the left; then in front, to the right. */
const PATH: number[][][] = [
  [[0, 262, -188, 0.3, 6], [0.36, 142, -182, 0.38, 2], [0.76, -28, -150, 0.52, -10], [1.12, -214, -84, 0.76, -26]],
  [[1.08, -232, -6, 0.96, 44], [1.32, -92, 112, 1.14, 26], [1.48, 22, 126, 1.12, -14], [1.62, 104, 66, 1.02, -56], [W.land + 0.02, 124, 4, 0.94, -72]],
];
/** A place on it: a smooth line through all of them, each passed at its own moment. */
function along(K: number[][], t: number): number[] {
  const n = K.length - 1, T = Math.min(K[n][0], Math.max(K[0][0], t)); let i = 0; while (i < n - 1 && T > K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], h = b[0] - a[0], u = (T - a[0]) / h, m = (j: number, c: number) => { const p = K[Math.max(0, j - 1)], q = K[Math.min(n, j + 1)]; return (q[c] - p[c]) / (q[0] - p[0]); };
  return [1, 2, 3, 4].map((c) => (2 * u ** 3 - 3 * u ** 2 + 1) * a[c] + (u ** 3 - 2 * u ** 2 + u) * h * m(i, c) + (3 * u ** 2 - 2 * u ** 3) * b[c] + (u ** 3 - u ** 2) * h * m(i + 1, c));
}
/** Where the falcon's head is staying, for each one playing. */
const HELD = new WeakMap<object, { at: number; x: number; y: number }>();
/** Its eyes: 0 awake, 1 half shut, 2 shut, 3 wide; and when it blinks. */
const EYES: [number, number][] = [[0, 0], [W.land, 3], [W.sway + 0.1, 0], [W.sly + 0.36, 1], [W.flip, 0], [W.save, 3], [W.up + 0.06, 0], [W.stern, 1], [W.laugh + 0.62, 1], [W.raise + 0.02, 0]], BLINK = [O + 0.2, W.fold + 0.7, W.two + 0.8, W.sly + 0.12, W.gasp + 0.62, W.follow + 0.62, W.roar + 0.96, W.raise - 0.3], CLAW = [W.two + 0.62, W.gasp + 0.74, W.follow + 0.66, W.roar + 1.08];
export const falconer2: Costume = {
  id: 'falconer2', who: { body: 0, skin: 3, hair: 1, head: 4, headC: 2, beard: 1 }, stance: STANCE, heads: [-30, 0], swaps: [-15],
  chains(F) {
    const B = (...p: P3[]) => F.body(...p).map(flat), N = nest(F), w = F.arms[1][2], j: P2 = [w[0] + 8, w[1] + 14];
    return {
      cloth: { on: 'head', s: { pts: F.inHead(...END).map(flat), firm: [20, 11], keep: 0.5, most: 0.36, weight: 260, broad: true } }, coat: { on: 'pelvis', s: { pts: B([0, 138, -40], [-22, 162, -51], [-42, 180, -60], [-68, 194, -66], [-94, 198, -72]), firm: [24, 11], keep: 0.5, most: 0.5 } }, hem: { on: 'pelvis', s: { pts: B([0, 126, 0], [0, 154, 0], [0, 186, 0]), firm: [22, 14], keep: 0.4, most: 0.3, turn: 0.3 } },
      rump: { on: 'bird', s: { pts: [[0, -14, -14], [0, 16, -26], [0, 46, -34]].map((p) => N.at(p as P3)), firm: [30, 18], keep: 0.45, most: 0.4 } }, jess: { on: 'hand1', s: { pts: [0, 12, 24, 36].map((y): V3 => [j[0] + y * 0.12, j[1] + y, 0]), firm: [10, 7], keep: 0.4, most: 0.9, weight: 500 } },
    };
  },
  own(F) {
    const N = nest(F), on = 'hand1', a = (p: V3) => ({ on, at: p }), W = (d: number) => N.at([d * 19, -72, 0]), out = (d: number, x: number, y: number): V3 => { const r = W(d); return [r[0] + d * x * WING, r[1] + y * WING, 0]; }, air = (x: number, y: number): V3 => [AIR[0] + x, AIR[1] + y, 0];
    return { bird: a(N.at([0, 0, 0])), claw: a(N.at([11, -6, 4])), bneck: a(N.at([0, -80, 4])), bskull: a(N.at([0, -98, 7])), bjaw: a(N.at([0, -92, 30])), fold0: a(N.at([-22, -74, 6])), fold1: a(N.at([22, -74, 6])), wing0: a(W(-1)), mid0: a(out(-1, 50, -30)), tip0: a(out(-1, 50, -30)), wing1: a(W(1)), mid1: a(out(1, 50, -30)), tip1: a(out(1, 50, -30)), air: a(air(0, 0)), airtail: a(air(-36, 5)), near: a(air(...ROOT[0])), neartip: a(air(ROOT[0][0] - 14, ROOT[0][1] - 50)), far: a(air(...ROOT[1])), fartip: a(air(ROOT[1][0] - 14, ROOT[1][1] - 50)) };
  },
  body(f, F, k) {
    const v = F.view, N = nest(F), W: [number, number, number] = [24, 21.5, 19], hang = partly(k, 'hem', F.robe(0.45), 134, 190), R = F.rests, on1 = { by: 'bird', is: 1 }, shut = { ...on1, and: { by: 'spread', is: 0 } }, Q = robes(k, f);
    const bend = (i: 0 | 1): 1 | -1 => { const [a, e, w] = F.arms[i]; return (e[0] - a[0]) * (w[1] - e[1]) - (e[1] - a[1]) * (w[0] - e[0]) > 0 ? 1 : -1; }, sleeve = (i: 0 | 1): Piece[] => [...inkArm(k, i, W, PLUM), k.arm(i, W, PLUM, { band: [2.6, 13] }), elbowFolds(k, i, 21, PLUM.ink!, bend(i)), ...cuffLine(k, i, 19, PLUM)];
    // ---- the falcon standing: its wings thrown open behind it, its own body on two bones so its neck can grow
    const BB = BODY.outline(BV), chest = BODY.patch([...Array.from({ length: 20 }, (_, i): P2 => [-70 + 14 * Math.max(0, Math.cos((i / 19) * Math.PI)) , -86 + i * 4.3]), ...Array.from({ length: 20 }, (_, i): P2 => [70 - 14 * Math.max(0, Math.cos((i / 19) * Math.PI)), -86 + i * 4.3]).reverse()], BV);
    const spots = [[-56, 0], [-42, 1], [-28, 0]].flatMap(([y, odd]) => (odd ? [-62, -21, 21, 62] : [-42, 0, 42]).map((t) => fill(BODY.decal(t, y, drop(4.4, 7), BV), '#6A5590'))).join('');
    const neck = (p: V3): Weights => { const s = soft((-54 - (p[1] - N.o[1])) / 24); return [['bird', 1 - s], ['bneck', s]]; }, dSkull = N.deep(deepEgg(SKULL.o, SKULL.r, BV)), beak = bird.beak(BV);
    // (the eye on the far side goes round behind the beak)
    const eyes = (d: 1 | -1) => [0, 1, 2, 3].map((m): Art => ({ name: `eye${d}${m}`, svg: N.put(bird.eye(d, m, BV)), on: 'bskull', deep: dSkull, cell: 8, placed: true, when: { ...on1, and: { by: 'beye', is: m } } }));
    // (feathered legs, narrow and ragged at the claws; no line at the top, where they grow out of its belly)
    const thigh = [-1, 1].map((d) => { const L = (pts: P2[]) => pts.map(([x, y]): P2 => BV.at([d * (12 + x), y, 5])), D = poly([...soften(L([[-4, -41], [-10.5, -33], [-10.6, -22], [-7.5, -11]]), 6), ...L([[-8.4, -2.5], [-4.6, -7.5], [-2.8, 0.6], [0.4, -6.6], [3.4, 0.2], [5, -7], [8.2, -3]]), ...soften(L([[7.5, -11], [9.8, -22], [9.4, -33], [3.4, -41]]), 6)]); return mass([D], DOWN, { dx: -3.4, dy: -3, over: ([[-4, -30], [4, -27], [-1, -19], [-5, -11.5], [4, -13]] as P2[]).map(([x, y]) => { const [a, b] = BV.at([d * (12 + x), y, 5]); return fill(leaf([[a, b - 4], [a + 0.4, b], [a, b + 4]], 1.9), '#6B5B80'); }).join('') }) + fill(poly(oval(...BV.at([d * 11.4, -40, 5]), 6.4, 5, 24)), DOWN.c); }).join('');
    const foot = [-1, 1].map((d) => [-8, 0, 8].map((x) => { const P: P3[] = [[d * 11, -5, 4], [d * 11 + x * 0.6, -4, 13], [d * 11 + x, 5, 17]]; return mass([tube(P, [4, 4.1, 3.4], BV)], YELLOW, { dx: -1.6, dy: -1.8 }) + fill(tube([[d * 11 + x, 5, 17], [d * 11 + x * 1.1, 11, 16.4]], [2.6, 0.5], BV), INK); }).join(''));
    const feather = (x: number, l: number) => { const P = soften([[x * 0.4, -14, -14], [x * 0.8, 16, -26], [x, l, -34]].map((p) => BV.at(p as P3)), 9), D = rope(P, P.map((_, i) => mix(5, 8, Math.min(1, i / 9)))), [ex, ey] = P[P.length - 1]; return mass([D], SLATE, { dx: -2.4, dy: -2, over: fill(`M${n(ex - 14)},${n(ey - 1)}h28v14h-28z`, DOWN.c) + fill(`M${n(ex - 14)},${n(ey - 9)}h28v5h-28z`, DARK) + fill(`M${n(ex - 14)},${n(ey - 24)}h28v5h-28z`, DARK) }); };
    // (its arm moves the wing; the farther a feather's place is from the arm, the more it belongs to what comes after)
    const fromArm = (x: number, y: number) => Math.min(...([[0, 0, 50, -30], [50, -30, 78, -34]] as const).map(([a, b, c, d]) => { const t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); return Math.hypot(x - a - (c - a) * t, y - b - (d - b) * t); }));
    const spread = (d: 1 | -1): Art => { const r = R[d > 0 ? 'wing1' : 'wing0'], i = d > 0 ? 1 : 0; return { name: `spread${i}`, svg: `<g transform="translate(${n(r[0])} ${n(r[1])}) scale(${d * WING} ${WING})">${wing(false)}</g>`, on: (p) => { const x = ((p[0] - r[0]) * d) / WING, y = (p[1] - r[1]) / WING, s = soft((x - 30) / 30), l = soft((fromArm(x, y) - 10) / 62); return [[`wing${i}`, (1 - s) * (1 - l)], [`mid${i}`, s * (1 - l)], [`tip${i}`, l]]; }, cell: 9, when: { ...on1, and: { by: 'spread', is: 1 } }, placed: true }; };
    // ---- and flying past, once behind him and once in front
    const G = gliding(), up = (r: P2, far = 0) => `<g transform="translate(${r[0]} ${r[1]}) rotate(${80 + far * 6}) scale(-0.9 0.9)">${wing(!far)}</g>`, fly = (is: number): Art[] => { const w = { by: 'bird', is }, sail = (b: string, r: P2) => (p: V3): Weights => { const s = soft((AIR[1] + r[1] - p[1] - 26) / 30); return [[b, 1 - s], [`${b}tip`, s]]; }; return [{ name: `farwing${is}`, svg: inAir(up(ROOT[1], 1)), on: sail('far', ROOT[1]), cell: 11 }, { name: `airtail${is}`, svg: inAir(G.tail), on: 'airtail', cell: 24 }, { name: `airbody${is}`, svg: inAir(G.body + G.head), on: 'air', cell: 24 }, { name: `nearwing${is}`, svg: inAir(up(ROOT[0])), on: sail('near', ROOT[0]), cell: 11 }].map((q) => ({ ...q, when: w, placed: true })); };
    const stand = (a: Art): Art => ({ when: on1, placed: true, ...a });
    const [jx, jy] = F.chains.jess.s.pts[0], strap = mass([rope(soften([[jx, jy - 6], [jx + 2, jy + 14], [jx + 4, jy + 34]], 9), Array.from({ length: 19 }, () => 3.2))], BROWN, { dx: -1.6, dy: -1 }) + mass([poly(oval(jx + 4.4, jy + 36, 5, 5, 26))], GOLD, { dx: -1.6, dy: -1.6 });
    return [
      ...fly(0), ...k.floor({ rx: 92 }), k.hang('cloth', headcloth(v).end, { cell: 8 }), k.hang('coat', TAILS.map((t) => tail(v, t)).join(''), { cell: 9 }), spread(-1), spread(1),
      stand(k.hang('rump', N.put(feather(-9, 40) + feather(9, 40) + feather(0, 46)), { cell: 9 })),
      k.hang('jess', strap, { placed: true }), ...k.hand(1, { k: 1.24, side: 1, tone: TAN }), ...sleeve(1), ...gauntlet(k),
      ...boot(k, 1), ...boot(k, 0),
      ...([['robe', Q.robe], ['hem', Q.hem], ['coat', Q.coat]] as const).map(([name, svg]): Art => ({ name, svg, on: hang, deep: deepLathe(COAT, v), morph: [k.breath()], cell: 8 })),
      ...k.hand(0, { side: 1, k: 1.06, tone: SKIN }), ...sleeve(0), ruff(k, 0),
      { name: 'collar', svg: collar(k, f), deep: (x) => 30 * (1 - (x / 95) ** 2), on: 'chest', cell: 14 },
      // (it comes round behind his head and out in front of his chest: never across his face)
      ...fly(2), HEAD,
      stand({ name: 'fold0', svg: N.put(folded(-1, BV)), on: 'fold0', cell: 10, when: shut }), stand({ name: 'body', svg: N.put(mass([BB], SLATE, { ...lit(round(BODY, BV, 0.34), 'cloth', SLATE), over: fill(chest, DOWN.c) + spots, cast: [shift(SKULL.outline(BV), 3, 9)] })), deep: N.deep(deepLathe(BODY, BV)), on: neck, cell: 6 }), stand({ name: 'fold1', svg: N.put(folded(1, BV)), on: 'fold1', cell: 10, when: shut }),
      stand({ name: 'claw0', svg: N.put(foot[0]), on: 'bird', cell: 30 }), stand({ name: 'claw1', svg: N.put(foot[1]), on: 'claw', cell: 30 }), stand({ name: 'thighs', svg: N.put(thigh), on: 'bird', cell: 30 }),
      stand({ name: 'jaw', svg: N.put(beak.low), on: 'bjaw', cell: 20, deep: () => 34 }), ...[0, 1].map((m) => stand({ name: `skull${m}`, svg: N.put(bird.skull(BV, m ? [1] : [1, -1])), on: 'bskull', deep: dSkull, cell: 7, when: { ...on1, and: { by: 'baway', is: m } } })), ...eyes(-1), stand({ name: 'beak', svg: N.put(beak.up), on: 'bskull', deep: () => 40, cell: 14 }),
      ...eyes(1),
    ];
  },
  head(f, v, k) {
    const q = headcloth(v), shade = `<g opacity=".3" transform="translate(1 8)">${line(poly(cord(CORDS[1] + 10, v), false), '#4A1626', 12)}</g>`, sway = (p: V3): Weights => { const l = soft((p[1] - 26) / 56); return [['head', 1 - l * 0.62], ['chest', l * 0.62]]; };
    return [
      { name: 'lining', svg: q.back, deep: (x, y) => 2 * v.z([LINING.at(y).x, y, LINING.at(y).z]) - deepLathe(LINING, v)(x, y), on: 'head', cell: 10 },
      { name: 'face', svg: (s) => bareFace(f, v, s, shade), deep: bareDeep(v), on: 'head', cell: 9 }, { name: 'drape', svg: q.drape, deep: deepLathe(DRAPE, v), on: sway, cell: 9 }, { name: 'cords', svg: q.cords, deep: deepLathe(DRAPE, v), on: 'head', cell: 12 },
    ];
  },
  play: {
    open: O, loop: LOOP, base: { bdr: 0, bdt: 0, bdh: 0, bdx: 0, bdy: 0, hold: 1, open: 1, fluff: 0 }, beats, lag: { hr: 0.02 }, breaths: 3,
    pins: [undefined, undefined],
    faces: {
      seek: { xp: 'happy', gaze: [0.8, -0.8], act: { mouth: 'part' } }, over: { xp: 'happy', gaze: [0, -0.95], act: { mouth: 'part' } }, left: { xp: 'happy', gaze: [-0.9, -0.4], act: { mouth: 'smile' } }, dive: { xp: 'wow', gaze: [-0.8, 0.4], act: { mouth: 'gasp' } }, low: { xp: 'wow', gaze: [0.2, 0.9], act: { mouth: 'oh' } }, rise: { xp: 'happy', gaze: [0.8, 0.1], act: { mouth: 'part' } },
      brace: { xp: 'happy', gaze: [0, 0], act: { mouth: 'grit', lids: { l: [0.86, 0.86], r: [0.86, 0.86], arch: -0.2, shut: true } } }, adore: { xp: 'happy', gaze: [0.62, -0.45] }, proud: { xp: 'happy', gaze: [0.7, -0.4], act: { mouth: 'cheer' } }, try2: { xp: 'happy', gaze: [0.85, -0.2], act: { mouth: 'part' } }, laugh0: { xp: 'happy', gaze: [0, 0], act: { mouth: 'grin', lids: { l: [0.86, 0.86], r: [0.86, 0.86], arch: 1, shut: true } } }, show: { xp: 'happy', gaze: [0, 0], act: { mouth: 'cheer' } },
      try: { xp: 'happy', gaze: [0.8, -0.35], act: { mouth: 'smile' } }, sly: { xp: 'happy', gaze: [0.85, -0.3], act: { mouth: 'smile', lids: { l: [0.1, 0.2], r: [0.1, 0.2] } } }, gasp: { xp: 'wow', gaze: [0.8, -0.35], act: { mouth: 'gasp' } }, will: { xp: 'happy', gaze: [0.85, -0.2], act: { mouth: 'grit', lids: { l: [0.3, 0.2], r: [0.3, 0.2] } } }, help: { xp: 'wow', gaze: [0.6, 0.8], act: { mouth: 'worry' } },
      phew: { xp: 'happy', gaze: [0, 0], act: { mouth: 'blow', lids: { l: [0.8, 0.8], r: [0.8, 0.8], arch: 0.3, shut: true } } }, caught: { xp: 'happy', gaze: [0.85, -0.3], act: { mouth: 'flat' } }, laugh: { xp: 'happy', gaze: [0, 0], act: { mouth: 'cheer', lids: { l: [0.86, 0.86], r: [0.86, 0.86], arch: 1, shut: true } } },
    },
    mood: [[0, 'seek'], [0.4, 'over'], [0.7, 'left'], [W.front, 'dive'], [1.34, 'low'], [1.52, 'rise'], [W.land, 'brace'], [W.home, 'adore'], [W.show + 0.05, 'show'], [W.back + 0.06, 'adore'], [W.fold + 0.4, 'try'], [W.two, 'try2'], [W.two + 0.5, 'proud'], [W.sly + 0.08, 'sly'], [W.gasp - 0.02, 'gasp'], [W.follow, 'will'], [W.over, 'help'], [W.save + 0.06, 'brace'], [W.up + 0.1, 'phew'], [W.stern - 0.1, 'caught'], [W.laugh, 'laugh0'], [W.roar, 'laugh'], [W.raise + 0.02, 'adore']],
    hands: [[[0, 'open'], [W.home + 0.1, 'fist'], [W.show, 'open'], [W.back + 0.12, 'fist'], [W.sly + 0.1, 'half'], [W.gasp - 0.04, 'open'], [W.up + 0.06, 'loose'], [W.stern - 0.04, 'half'], [W.roar + 0.06, 'hip'], [W.raise + 0.14, 'fist']], [[0, 'fist']]],
    play({ t, C, beats }) {
      const j = beats(W.roar + 0.2, 5, 0.17); C.hh += j * 2.4; C.s0 += j * 3; C.s1 += j * 2.4; C.a1 += j * 7; C.py += j * 2;
      const w = beats(W.over + 0.02, 2, 0.13); C.a0 += w * 16; C.roll += w * 3;
      // (it shakes itself once its wings are shut)
      const f = (t - W.fold - 0.36) / 0.4; if (f > 0 && f < 1) { C.fluff += Math.sin(f * Math.PI); C.bdr += 5 * Math.sin(f * 6 * Math.PI) * (1 - f); }
    },
    will(q) {
      const { P, F, C, K, t, now, beats } = q, R = F.rests, root = place(P.hand1, R.hand1, F.own.bird.at), body = turned(C.bdr), stand = (k: string): V3 => place(P.bird, R.bird, R[k]);
      P.bird = mat(grown(body, 1 + C.fluff * 0.13, 1 + C.fluff * 0.03), root);
      // ---- one foot lets go and takes hold again, twice, while the rest of it keeps still
      const claw = CLAW.reduce((s, c) => s + Math.max(0, Math.sin(Math.min(1, Math.max(0, (t - c) / 0.2)) * Math.PI)) + 0.6 * Math.max(0, Math.sin(Math.min(1, Math.max(0, (t - c - 0.24) / 0.17)) * Math.PI)), 0); P.claw = mat(turned(C.bdr - 13 * claw), add(stand('claw'), [claw * 1.6, claw * -5, 0]));
      // ---- its head keeps its place in the air while the glove goes up and down under it: the neck gives way
      const a = stand('bneck'), h = HELD.get(K) ?? { at: now, x: a[0], y: a[1] }, g = now < W.land || now < h.at || now - h.at > 0.2 ? 1 : 1 - Math.exp((h.at - now) / 0.34); h.x += (a[0] - h.x) * g; h.y += (a[1] - h.y) * g; h.at = now; HELD.set(K, h);
      const keep = (d: number, most = 24) => C.hold * most * Math.tanh(d / most), nk: V3 = [a[0] - keep(a[0] - h.x) + C.bdx, a[1] - keep(a[1] - h.y, a[1] > h.y ? 24 : 5) + C.bdy, 0], small = C.bdt * (Math.abs(C.bdt) > 40 ? 0.04 : 0.2);
      P.bneck = mat(turned(C.bdr * 0.4 + small), nk); const sk = add(nk, [R.bskull[0] - R.bneck[0], R.bskull[1] - R.bneck[1], 0]); P.bskull = mat(turned(C.bdt, C.bdh), sk); P.bjaw = mat(turned(C.bdt, C.bdh), place(P.bskull, R.bskull, R.bjaw));
      // ---- its wings: the arm first, then the hand, the ends of the feathers last
      const flap = (u: number) => { const T = t - u; let A = 30; for (const [at, n, each, k] of [[W.land + 0.03, 3, 0.2, 86], [W.save + 0.02, 3, 0.18, 92]]) { const x = (T - at) / each; if (x > 0 && x < n) A -= k * Math.sin((x % 1) * Math.PI) ** 1.3 * (1 - 0.22 * Math.floor(x)); } const r = (T - W.raise - 0.05) / 0.5; if (r > 0 && r < 1) A += 16 * Math.sin(r * Math.PI) * (1 - r); return A + 2.5 * Math.sin((T / LOOP) * 2 * Math.PI * 5); };
      const o = Math.min(1.06, Math.max(0, C.open)), A = flap(0), M = flap(0.045), E = flap(0.1), late = (x: number, most: number) => A + most * Math.tanh((x - A) / most), lie = (x: number) => mix(-66, x, o);
      for (const i of [0, 1]) { const d = i ? 1 : -1, w = stand(`wing${i}`), span = mix(0.5, 1, o); P[`fold${i}`] = mat(turned(C.bdr - d * o * 60), stand(`fold${i}`)); P[`wing${i}`] = mat(grown(turned(C.bdr - d * lie(A)), span, 1), w); const wr = place(P[`wing${i}`], R[`wing${i}`], R[`mid${i}`]); P[`mid${i}`] = mat(grown(turned(C.bdr - d * lie(late(M, 26))), span, 1), wr); P[`tip${i}`] = mat(grown(turned(C.bdr - d * lie(late(E + (E - A) * 0.35, 44))), span, 1), wr); }
      // ---- flying past
      if (t < O) {
        const front = t >= W.front, [x, y, s, tip] = along(PATH[front ? 1 : 0], t), m = front ? 1 : -1, L = turned(tip * m), beat = (u: number) => { const T = t - u; if (!front) return T < 0.78 ? 0.28 + 0.82 * Math.cos(T * 2 * Math.PI * 2.9) : mix(0.9, 0.7, soft((T - 0.78) / 0.3)); return mix(0.62, 1.12, soft((T - 1.4) / 0.2)); }, at: V3 = [x, y, 0], big = (f: number, back = 0) => grown(mulTurn(L, back * m), s * m, s * f);
        P.air = mat(big(1), at); P.airtail = mat(grown(turned(tip * m + (front ? 9 * soft((t - 1.4) / 0.2) : 0)), s * m, s), place(P.air, R.air, R.airtail));
        for (const [k, u] of [['near', 0], ['far', 0.03]] as const) { P[k] = mat(big(beat(u), front ? mix(-26, 16, soft((t - 1.4) / 0.22)) : 0), place(P.air, R.air, R[k])); P[`${k}tip`] = mat(big(beat(u + 0.05), front ? mix(-34, 8, soft((t - 1.44) / 0.22)) : 0), place(P[k], R[k], R[`${k}tip`])); }
      }
      // ---- the wind it makes, and the wind there is
      const gust = (at: number, n: number, k: number) => { const u = (t - at) / n; return u > 0 && u < 1 ? k * Math.sin(Math.min(1, u * 3.4) * Math.PI / 2) * (1 - u) ** 0.8 : 0; }, w = gust(W.front + 0.18, 0.5, 0.5) + gust(W.land + 0.04, 0.9, 1) + gust(W.save + 0.04, 0.85, 1) + gust(W.raise + 0.08, 0.6, 0.7), n5 = (k: number, i: number) => Math.sin((t / LOOP) * 2 * Math.PI * k - i * 0.75);
      for (let i = 1; i < 6; i++) K.cloth.bend[i] = [w * (0.1 + 0.05 * i) + 0.07 * n5(4, i) + w * 0.14 * Math.sin(t * 30 - i), 0];
      for (let i = 1; i < 3; i++) K.hem.bend[i] = [w * 0.09, 0]; void beats;
    },
    own({ p, C, t, K, F }) {
      // (the points of the coat meet the floor when he is low: they are pushed up along it, never through it)
      const links = K.coat.m, low = Math.max(...[-58, 0].map((z) => place(links[3], F.rests['coat.3'], F.body([-104, 204, z - 20])[0])[1])) - F.ground + 2;
      if (low > 0) [0.2, 0.5, 0.8, 1].forEach((k, i) => { links[i][10] -= low * k; });
      const blink = BLINK.some((b) => Math.abs(t - b) < 0.05); p.bird = t < W.front ? 0 : t < W.land ? 2 : 1; p.spread = C.open > 0.32 ? 1 : 0; p.baway = C.bdh < -8 ? 1 : 0; p.beye = blink ? 2 : since(EYES, t);
    },
  },
  film: { bg: '8CCDEB', at: [40, 14], high: 548 },
};
