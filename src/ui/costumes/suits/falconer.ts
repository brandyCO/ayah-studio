// The falconer: a robe, an open plum coat, a wound cloth with a long tail, and on his great glove a falcon as proud as he is.
// Its shape in plain black: a man with one arm out and a bird on it, its wings thrown open.
// His feeling: patience; he and his bird have all day. The joke: whatever he does with his head the falcon does too, until it
// does it first, and better than he ever could.
import { Egg, Lathe, View, curve, fill, inside, leaf, line, mass, oval, poly, rope, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { GOLD as OLD_GOLD, headShade } from '../common';
import type { V3 } from '../../rig/skeleton';
import type { Weights } from '../../rig/mesh';
import { mat, place } from '../../rig/skeleton';
import { since } from '../../rig/act';
import { HEAD, deepEgg, deepLathe, type Art, type Costume, type Kit, type Move, type Piece, type Pose } from '../kit/build';
import { add, flat, grown, mix, mul, soft, turned, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { bareDeep, bareFace, clothCuff, footAt, n2 as n, partly } from '../kit/parts';

const GOLD: Tone = { ...OLD_GOLD, hi: '#FFD766' }, CREAM: Tone = { c: '#FFF1D9', sh: '#C98A6E', op: 0.38, hi: '#FFFFFF' }, PLUM: Tone = { c: '#7A2F66', sh: '#2E0E3A', op: 0.46, hi: '#A04A86' }, CLOTH: Tone = { c: '#A33C6E', sh: '#4A1450', op: 0.46, hi: '#C95F8C' };
const WHITE: Tone = { c: '#FFF8EC', sh: '#7F78B4', op: 0.36, hi: '#FFFFFF' }, INKY: Tone = { c: '#3A1B44', sh: '#170A22', op: 0.5, hi: '#6B3A78' };
const TAN: Tone = { c: '#C98045', sh: '#6A2B22', op: 0.46, hi: '#E6A766' }, BROWN: Tone = { c: '#8A4B2E', sh: '#3B1620', op: 0.5, hi: '#B06A42' }, SOLE: Tone = { c: '#4C2A2A', sh: '#1B0C1E', op: 0.5 };
// (the falcon: slate, cream, and yellow where it is bare)
const SLATE: Tone = { c: '#50648F', sh: '#1B2450', op: 0.5, hi: '#7C93BE' }, DOWN: Tone = { c: '#FFF0D6', sh: '#B07F78', op: 0.42, hi: '#FFFFFF' }, FEATHER: Tone = { c: '#F3DFC2', sh: '#8E6C80', op: 0.5 }, YELLOW: Tone = { c: '#FFC22E', sh: '#C9641A', op: 0.6, hi: '#FFE07A' }, HORN: Tone = { c: '#3D4666', sh: '#141833', op: 0.55, hi: '#7381A6' }, DARK = '#28305A', INK = '#1C1430';

const ROBE = new Lathe([[46, 27, 25], [56, 36, 32], [70, 43, 37], [92, 43, 38], [120, 41, 37], [146, 47, 42], [172, 56, 50], [187, 60, 54]]);
const COAT = new Lathe([[50, 33, 29], [58, 41, 36], [70, 47.5, 41], [92, 47, 41], [120, 45, 40], [146, 52, 46], [170, 62, 55], [181, 66, 58]]);

const STANCE: Stance<SuitPose> = { deg: 24, pose: {
  still: true, xp: 'happy', post: { hip: -10, chest: 6, hips: 0.12, shoulders: -0.12 },
  arms: [{ s: [-42, 82, 0], e: [-80, 114, -10], h: [-94, 146, 12] }, { s: [42, 80, 0], e: [88, 92, 8], h: [118, 54, 36] }],
  legs: [[[-22, 142, 0], [-28, 170, 6], [-31, 199, 2]], [[22, 142, 0], [29, 169, 8], [32, 199, 6]]], feet: [{ yaw: 26 }, { yaw: 30 }],
  head: { turn: 4, tilt: -5, gaze: [0.62, -0.45] },
} };

// ---------- the falcon, in its own space: 0,0 where it stands, y down
/** How it stands on the glove; how it is seen flying past. */
const BV = new View(-26), BODY = new Lathe([[-86, 13, 13, 0, 5], [-76, 21, 20, 0, 5], [-58, 29, 28, 0, 6], [-38, 30, 29, 0, 4], [-18, 22, 22, 0, -2], [-5, 10, 11, 0, -7]]), SKULL = new Egg([0, -98, 7], [28, 25.5, 28], -4);
/** One wing, spread, from its shoulder at 0,0 out to the right: long feathers from the wrist, shorter ones along the arm, the small ones laid over them. `up`: seen from above. */
function wing(up: boolean): string {
  const W: P2 = [50, -30], R = Math.PI / 180, tone = up ? { ...SLATE, c: '#5C709C' } : FEATHER, tip = up ? '#2A3566' : '#5A6690', plumes: string[] = [];
  const one = (b: P2, deg: number, l: number, w: number, bend = 0) => { const P = soften([0, 0.35, 0.7, 1].map((t): P2 => { const a = (deg + bend * t * t) * R; return [b[0] + Math.cos(a) * l * t, b[1] + Math.sin(a) * l * t]; }), 8), D = rope(P, P.map((_, i) => { const t = i / (P.length - 1); return Math.max(0.6, w * Math.sin(Math.min(1, 0.35 + t * 1.6) * Math.PI / 2) * (1 - t ** 5) ** 0.5); })), end = P[P.length - 1], ux = Math.cos((deg + bend) * R), uy = Math.sin((deg + bend) * R);
    const band = (at: number, h: number) => poly([[-w * 1.4, at], [w * 1.4, at - 3], [w * 1.4, at + h - 3], [-w * 1.4, at + h]].map(([x, y]): P2 => [end[0] - ux * y - uy * x, end[1] - uy * y + ux * x])); return mass([D], tone, { dx: -2.4, dy: -3, over: fill(band(-2, l * 0.3), tip) + (up ? '' : fill(band(l * 0.46, 4.4), '#B79A9A') + fill(band(l * 0.68, 4.4), '#B79A9A')) }); };
  for (let i = 0; i < 6; i++) plumes.push(one([mix(6, 44, i / 5), mix(-2, -26, i / 5)], 104 - i * 5, 42 + i * 2.4, 8.6, -8));
  for (let i = 0; i < 6; i++) plumes.push(one([W[0] - 4 + i, W[1] + 3 - i], 66 - i * 14.6, 46 + i * 8.4, 8.4 - i * 0.35, 12 - i * 2));
  const covert = Array.from({ length: 9 }, (_, i) => { const t = i / 8, b: P2 = t < 0.6 ? [mix(2, 50, t / 0.6), mix(-4, -29, t / 0.6)] : [mix(50, 66, (t - 0.6) / 0.4), mix(-29, -31, (t - 0.6) / 0.4)], a = (100 - 78 * t ** 1.5) * R; return rope([b, [b[0] + Math.cos(a) * 12, b[1] + Math.sin(a) * 12], [b[0] + Math.cos(a) * 23, b[1] + Math.sin(a) * 23]], [7.2, 7.6, 4.4]); });
  const lead = soften([[-6, 4], [22, -17], [50, -31], [76, -33]], 9);
  return plumes.join('') + mass(covert, up ? SLATE : DOWN, { dx: -3, dy: -4 }) + mass([rope(lead, lead.map((_, i) => mix(10.5, 3, (i / (lead.length - 1)) ** 1.3)))], SLATE, { dx: -3, dy: -4 });
}
/** Its head without its eyes, turned as `v` says; each eye in every look it has. */
const bird = {
  skull(v: View): string {
    const cheek = [1, -1].map((d) => SKULL.decal([d * 0.52, 0.42, 0.72], oval(0, 0, 17, 13.5, 40), v, -0.3)), chin = SKULL.decal([0, 0.75, 0.6], oval(0, 0, 21, 15, 40), v, -0.3), nape = SKULL.decal([0.9, 0.35, -0.42], oval(0, 0, 8, 10, 30), v, -0.2);
    const beard = [1, -1].map((d) => fill(SKULL.decal([d * 0.5, 0.36, 0.78], soften([[-4.5, -9], [4.5, -9], [5.6, 2], [d * 1.4, 13], [-5.6, 2]], 7), v, -0.1), DARK)).join('');
    return mass([SKULL.outline(v)], SLATE, { dx: -9, dy: -7, over: fill(cheek.join('') + chin, DOWN.c) + fill(nape, DOWN.c) + beard });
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
/** The great glove: thick tan leather up to the elbow, a gold star, two seams. */
function gauntlet(k: Kit): Piece[] {
  const [, e, w] = k.F.arms[1], a = Math.atan2(w[1] - e[1], w[0] - e[0]), c = Math.cos(a), s = Math.sin(a), T = (l: number, x: number): P2 => [w[0] + c * l - s * x, w[1] + s * l + c * x], ring = (l: number, r: number, b: number) => Array.from({ length: 15 }, (_, i): P2 => { const x = -r + (2 * r * i) / 14; return T(l + b * (1 - (x / r) ** 2), x); });
  const side = (d: 1 | -1) => soften([[9, 14], [-6, 15.6], [-20, 19.5], [-31, 25]].map(([l, r]) => T(l, d * r)), 7), D = poly([...side(-1).reverse(), ...ring(9, 14, 3), ...side(1), ...ring(-31, 25, -6).reverse()]), star = Array.from({ length: 16 }, (_, i): P2 => { const q = (i * Math.PI) / 8, r = i % 2 ? 4.6 : 9.6; return T(-10 + Math.cos(q) * r, -1 + Math.sin(q) * r); });
  return [{ name: 'gauntlet', svg: mass([D], TAN, { dx: -4, dy: -6, over: fill(poly(star), GOLD.c) + line(poly(ring(-27, 24, -6), false), GOLD.c, 4.4) + line(poly(ring(5, 14, 3), false), BROWN.c, 3) }), on: 'fore1', cell: 14, placed: true }];
}
/** A boot: its shaft under the hem, a fold on top. */
function boot(k: Kit, i: 0 | 1): Piece[] {
  const v = k.F.view, H = k.F.pose, a = H.legs[i][2], yaw = (i ? 1 : -1) * H.feet![i].yaw, P = footAt(a, yaw, k.F.stance.ball ?? 17), e = new Egg(P(0, 203.6, 9), [20, 13.4, 30], -5, yaw), toe = new Egg(P(0, 200, 34), [11, 9, 13], -26, yaw), sole = new Egg(P(0, 212.2, 10), [21, 5, 33], 0, yaw), shaft = new Lathe([[170, 20, 21, a[0], a[2] - 2], [190, 19, 20, a[0], a[2] - 1], [204, 19, 20, a[0], a[2]]]).outline(v), band = new Lathe([[184, 21, 22, a[0], a[2] - 1], [193, 21, 22, a[0], a[2] - 1]]).outline(v);
  return [k.foot(i, mass([sole.outline(v)], SOLE, { dx: -4, dy: -1 }) + mass([e.outline(v), toe.outline(v)], TAN, { dx: -5, dy: -4 })), { name: `shaft${i}`, svg: mass([shaft], TAN, { dx: -6, dy: 0 }) + mass([band], GOLD, { dx: -5, dy: 0 }), on: `cuff${i}`, cell: 24 }];
}
/** The robe with the open coat over it, its edges in gold. */
function robes(k: Kit, f: import('../common').Fig): string {
  const v = k.F.view, gap = (y: number) => 15 + 15 * soft((y - 50) / 60) + 12 * soft((y - 120) / 66), edge = (d: number, q = 0) => Array.from({ length: 34 }, (_, i): P2 => { const y = 48 + i * 4.06; return [d * (gap(y) + q), y]; }), head = headShade(f, v, k.F.pose, 3, 12);
  const open = COAT.patch([...edge(-1), ...edge(1).reverse()], v), hem = (y: number) => ROBE.ring(() => y, v), folds = [[-14, 170, -10], [6, 178, 4], [20, 172, 8]].map(([t, y, b]) => ROBE.fold([[t, 142], [t + b * 0.5, (142 + y) / 2], [t + b, y]], v, 6));
  const pleat = [[-72, 150], [-48, 140], [62, 146], [84, 152]].map(([t, y]) => COAT.fold([[t, 182], [t * 0.99, (182 + y) / 2], [t * 0.97, y]], v, 7));
  return mass([ROBE.outline(v)], CREAM, { dx: -9, dy: -4, cast: [head, ...folds], over: line(hem(180), PLUM.hi!, 5) + line(hem(186), GOLD.c, 3) + [70, 84, 98].map((y) => fill(ROBE.decal(0, y, oval(0, 0, 2.8, 2.8, 18), v), GOLD.c)).join('') })
    + mass([COAT.outline(v)], PLUM, { dx: -14, dy: -6, cut: open, cast: [head, ...pleat], over: line(COAT.ring(() => 176.5, v), GOLD.c, 4.6) }) + [1, -1].map((d) => line(COAT.line(edge(d, 1.4), v), GOLD.c, 4.6)).join('');
}
/** A wide belt with a round buckle; a pouch hanging from it at his side. */
function belt(k: Kit): string {
  const v = k.F.view, R = new Lathe([[112, 47, 42.5], [122, 47.4, 43], [131, 49, 44.5]]), m = v.at(R.pt(4, 121.5, 1)), kf = R.face(4, 121, v), pouch = new Egg(R.pt(-62, 141, 9), [15, 15, 11], 0, -62), flap = pouch.decal([0, -0.42, 1], [[-14, -9], [14, -9], [13, 2], [0, 10], [-13, 2]], v);
  return mass([R.outline(v, 112, 131)], BROWN, { dx: -10, dy: -4, over: line(R.ring(() => 114.4, v), GOLD.c, 2.4) + line(R.ring(() => 128.8, v), GOLD.c, 2.4) }) + mass([pouch.outline(v)], TAN, { dx: -4, dy: -4, over: fill(flap, BROWN.c) + fill(pouch.decal([0, 0.05, 1], oval(0, 0, 2.6, 2.6, 16), v), GOLD.c) }) + mass([poly(oval(m[0], m[1], 11.5 * kf, 11.5, 40))], GOLD, { dx: -3, dy: -3, over: fill(poly(oval(m[0], m[1], 5.4 * kf, 5.6, 30)), '#2FA6A0') });
}
/** The cloth over his head, held by two dark cords: a dome, falling open on both sides of his face; its long end flies behind him. */
const DRAPE = new Lathe([[-78, 14, 14, 0, -6], [-73, 32, 32, 0, -5], [-62, 48, 47, 0, -4], [-44, 58, 57, 0, -3], [-20, 62, 60, 0, -3], [6, 66, 61, 0, -5], [34, 67, 59, 0, -9], [58, 69, 56, 0, -13], [78, 73, 54, 0, -16]]), CORDS = [-49, -39.5];
/** One cord, laid round the dome, a little lower at the back. */
const cord = (y: number, v: View): P2[] => { const P: P2[] = []; for (let a = -180; a < 180; a += 5) { const p = DRAPE.pt(a, y + 5 * (0.4 - Math.cos((a * Math.PI) / 180)), 1.05), q = v.at(p); if (DRAPE.face(a, y, v) > -0.06) P.push(q); } return P.sort((a, b) => a[0] - b[0]); };
const END: P3[] = [[-26, 14, -50], [-50, 28, -56], [-71, 47, -56], [-86, 70, -52], [-95, 95, -46], [-99, 120, -40]];
/** Where it opens over his face: over the brow, then wide enough for his beard. */
const gape = (d: 1 | -1, q = 0) => soften([[0, -29], [22, -28], [42, -20], [54, -2], [59, 24], [61, 52], [64, 82]].map(([t, y]): P2 => [d * (t + q), y - q * 0.6]), 6);
function headcloth(v: View): { back: string; drape: string; cords: string } {
  const open = DRAPE.patch([...gape(1), ...gape(-1).reverse()], v), C = CORDS.map((y) => cord(y, v)), D = C.map((P) => rope(P, P.map(() => 5.1))), S = soften(END.map((p) => v.at(p)), 8), m = S.length - 1;
  const at = (t: number, side: number): P2 => { const i = Math.min(m - 0.001, t * m), k = Math.floor(i), f = i - k, a = S[k], b = S[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = mix(17, 32, soft(t * 1.1)) + 3 * Math.sin(t * 7 + side * 2) * t; return [mix(a[0], b[0], f) - ((b[1] - a[1]) / l) * w * side, mix(a[1], b[1], f) + ((b[0] - a[0]) / l) * w * side]; };
  const run = (side: number, from = 0, to = 1) => Array.from({ length: 22 }, (_, i) => at(mix(from, to, i / 21), side)), hem = (t: number) => Array.from({ length: 13 }, (_, i): P2 => { const u = -1 + i / 6, q = at(t, u), e = at(Math.max(0, t - 0.05), u); return [q[0] + (q[0] - e[0]) * 0.35 * Math.cos(u * 5), q[1] + (q[1] - e[1]) * 0.35 * Math.cos(u * 5)]; });
  const fall = poly([...run(-1), ...hem(1), ...run(1).reverse()]), knots = [-1, 1].map((d) => { const [x, y] = hem(1)[d < 0 ? 0 : 12]; return mass([poly(oval(x, y + 1, 4.6, 4.6, 24)), leaf([[x, y + 2], [x - 1, y + 9], [x - 2, y + 17]], 9)], PLUM, { dx: -2, dy: -1 }); }).join('');
  const sides = [-1, 1].map((d) => [[104, -4, 74], [132, 10, 74]].map(([t, y0, y1]) => DRAPE.fold([[d * t, y0], [d * (t - 5), (y0 + y1) / 2], [d * (t - 4), y1]], v, 7))).flat();
  return {
    back: knots + mass([fall], WHITE, { dx: -7, dy: -5, cast: [leaf(run(-0.36, 0.12, 0.9), 8, true), leaf(run(0.34, 0.2, 0.97), 7, true)], over: line(poly(hem(0.955), false), PLUM.c, 4.6) + line(poly(hem(0.875), false), PLUM.c, 2.4) }) + mass([DRAPE.outline(v, -20, 78)], { ...WHITE, c: '#B9ABD0' }, { dx: -9, dy: -6 }),
    drape: mass([DRAPE.outline(v)], WHITE, { dx: -11, dy: -8, cut: open, cast: [shift(D[0], 0, -4), shift(D[1], 0, 5), ...sides], over: line(DRAPE.ring(() => 72, v), PLUM.c, 4.4) + line(DRAPE.ring(() => 64.5, v), PLUM.c, 2.2) }) + [1, -1].map((d) => line(DRAPE.line(gape(d as 1 | -1, 1), v), '#D8CBE6', 2.6)).join(''),
    cords: [1, 0].map((i) => mass([D[i]], INKY, { dx: -3, dy: -2.6, over: C[i].filter((_, j) => j % 3 === 1).map(([x, y]) => line(`M${n(x - 1.6)},${n(y + 5)}L${n(x + 1.6)},${n(y - 5)}`, '#170A22', 1.5, ' stroke-opacity=".7"')).join('') })).join(''),
  };
}

// ---------- the scene
const O = 3.1, LOOP = 8.8, W = { front: 1.1, land: 1.74, sway: 1.94, home: 2.24, show: 2.4, back: 2.86, fold: O + 0.4, one: O + 1.2, two: O + 2.05, sly: O + 2.95, start: O + 3.66, flip: O + 3.76, gasp: O + 3.98, follow: O + 4.62, over: O + 5.2, save: O + 5.5, up: O + 5.72, stern: O + 6.24, laugh: O + 6.62, raise: O + 7.86 };
const beats: Move[] = [
  // ---- the glove held out, on his toes; it comes from far behind him
  { at: 0.001, in: 0.01, feel: 'soft', to: { px: -3, py: -5, roll: 4, bend: -3, bend2: -3, tall: 1.04, hr: 3, hp: 8, a1: 22, b1: 334, a0: 168, b0: 160, f0: 34, heel0: 16, heel1: 10, open: 0.9 } },
  { at: 0.3, in: 0.34, feel: 'soft', to: { hy: -12, hp: 11, roll: 0, hr: -2 } },
  { at: 0.66, in: 0.32, feel: 'soft', to: { hy: -28, hr: -9, hp: 8, roll: -6, bend: -5, px: -6, a1: 26, b1: 344 } },
  // ---- it dives past behind his head, round in front of his chest, up, and there it is
  { at: W.front - 0.03, in: 0.13, feel: 'pop', to: { hy: -30, hp: -2, hr: -6, py: 12, tall: 0.93, press: 0.04, roll: -3, bend: 6, bend2: 4, s0: -7, s1: -7, a0: 196, u0: 52, b0: 236, f0: 46, w0: -10, a1: 40, b1: 330, heel0: 0, heel1: 0 } },
  { at: 1.34, in: 0.22, feel: 'soft', to: { hy: -6, hp: -9, hr: 7, roll: 5, bend: 8, px: 2 } },
  { at: 1.52, in: 0.17, feel: 'pop', to: { hy: 2, hp: 9, hr: -4, roll: -5, py: -3, tall: 1.06, bend: -5, bend2: -5, press: -0.02, s0: 0, s1: -8, a1: -4, b1: 302 } },
  { at: W.land, in: 0.1, feel: 'snap', to: { a1: 44, b1: 336, roll: 13, px: 8, py: 15, tall: 0.92, press: 0.06, bend: 7, bend2: 6, hr: -12, hp: -8, hh: 7, s0: -8, s1: 4, a0: 212, b0: 238, f0: 50, bdr: 12 }, lag: { hr: 0.03, hh: 0.03, a0: 0.03, b0: 0.05 } },
  { at: W.sway, in: 0.26, feel: 'pop', to: { roll: -13, px: -13, py: 3, bend: -9, bend2: -7, tall: 1.02, press: 0, a1: 6, b1: 302, hr: 10, hp: 2, hh: 0, a0: 178, b0: 206, f0: 48, heel1: 30, y1: -7, x1: 5, bdr: -8 } },
  { at: W.home, in: 0.3, feel: 'pop', to: 'rest' },
  // ---- did you see that?
  { at: W.show, in: 0.18, feel: 'soft', to: { hy: -27, hr: 7, hp: 5, py: -4, tall: 1.04, s0: -6, s1: -6, a0: 172, b0: 196, f0: 40, w0: -20 } },
  { at: W.back, in: 0.22, feel: 'soft', to: 'rest' },
  // ---- it folds itself up, shakes, stands like a judge
  { at: W.fold, in: 0.13, feel: 'soft', to: { open: 0, bdy: -3 } }, { at: W.fold + 0.2, in: 0.12, feel: 'pop', to: { bdh: 26, bdt: 0, bdy: -5 } },
  { at: W.fold + 0.24, in: 0.3, feel: 'soft', to: { a1: 24, b1: 322, py: 4, bend: 2 } },
  // ---- he puts his head on one side: so does it. The other side: so does it
  { at: W.one - 0.3, in: 0.26, feel: 'soft', to: { px: 1, roll: 3, bend: 4, hx: 2, hp: 1, hr: -4, a0: 140, b0: 116, f0: 24 } }, { at: W.one - 0.12, in: 0.07, feel: 'pop', to: { bdh: -12 } },
  { at: W.one, in: 0.18, feel: 'pop', to: { hr: 17, roll: 1, s1: -5, hx: 1, py: 2, px: -4, a1: 16, b1: 324, u1: 50, f1: 50 } }, { at: W.one + 0.42, in: 0.07, feel: 'snap', to: { bdt: 38, bdx: 5 } },
  { at: W.two, in: 0.2, feel: 'pop', to: { hr: -19, roll: -5, s0: -5, s1: 0, hx: -2, py: 5 } }, { at: W.two + 0.33, in: 0.07, feel: 'snap', to: { bdt: -38, bdx: -5 } },
  // ---- he has an idea, comes close, and very slowly begins
  { at: W.sly, in: 0.42, feel: 'soft', to: { px: 5, roll: 7, bend: 6, bend2: 5, hr: 1, hy: 4, hx: 5, a1: 20, b1: 324, hp: 0, py: 6, tall: 0.98, s0: -3, s1: -4, a0: 150, u0: 50, b0: 100, f0: 28 } }, { at: W.sly + 0.3, in: 0.07, feel: 'pop', to: { bdt: 0, bdx: 0, bdh: -18, bdy: -4 } },
  { at: W.start, in: 0.4, feel: 'drift', to: { hr: 8 } },
  // ---- it is there before him, all the way round
  { at: W.flip, in: 0.1, feel: 'snap', to: { bdt: 180, bdy: 2, bdh: 0 } },
  { at: W.gasp, in: 0.14, feel: 'pop', to: { px: -8, roll: -9, bend: -7, bend2: -5, hr: -5, hy: 0, hx: -5, hh: -5, py: -7, tall: 1.06, s0: -9, s1: -8, a0: 192, u0: 52, b0: 232, f0: 46, w0: -14, a1: 12, b1: 306 } },
  { at: W.gasp + 0.3, in: 0.24, feel: 'soft', to: { py: 2, tall: 1.0, s0: -3, s1: -3, hh: 0, a0: 176, b0: 206 } },
  // ---- that he can do too; no, he cannot
  { at: W.follow, in: 0.5, feel: 'soft', to: { hr: -31, roll: -13, bend: -10, bend2: -9, px: -5, hx: -5, hh: 3, py: 3, tall: 1.01, a1: 6, b1: 316, a0: 186, u0: 50, b0: 178, f0: 50, w0: 0, x1: 6, y1: -9, heel1: 20 }, lag: { roll: 0.06, y1: 0.16, x1: 0.16, heel1: 0.12 } },
  { at: W.over, in: 0.2, feel: 'soft', to: { hr: -37, roll: -24, px: -17, py: 5, y1: -26, x1: 18, heel1: -14, a0: 168, b0: 146, a1: -8, b1: 318 } },
  { at: W.save - 0.03, in: 0.09, feel: 'soft', to: { open: 1 } },
  { at: W.save + 0.06, in: 0.24, feel: 'pop', to: { hr: 11, roll: 11, px: 9, py: 5, bend: 6, bend2: 5, hx: 0, hh: 0, y1: 0, x1: 0, heel1: 0, a1: 24, b1: 326, a0: 204, b0: 226, f0: 46, s0: -4, s1: -8 }, lag: { hr: 0.06, y1: 0, x1: 0, heel1: 0 } },
  { at: W.up, in: 0.1, feel: 'snap', to: { bdt: 0, bdy: -4 } },
  { at: W.up + 0.14, in: 0.26, feel: 'pop', to: { hr: 6, roll: 2, px: 2, py: 5, tall: 0.97, a1: 20, b1: 322, u1: 44, f1: 46, a0: 150, b0: 118, f0: 26, bend: 2, bend2: 3, hh: 4, s0: 3, s1: 0 } },
  { at: W.up + 0.34, in: 0.12, feel: 'soft', to: { open: 0 } }, { at: W.stern, in: 0.08, feel: 'pop', to: { bdh: -22, bdt: -5 } },
  // ---- he laughs; his arm shakes, its body with it, its head does not
  { at: W.laugh, in: 0.2, feel: 'pop', to: { hr: -9, hp: 9, roll: -6, bend: -6, bend2: -4, tall: 1.04, py: -1, hh: -2, px: -3, s0: -5, s1: -4, a0: 164, b0: 134, f0: 28 } }, { at: W.laugh + 0.62, in: 0.08, feel: 'pop', to: { bdh: 26, bdt: 0 } },
  { at: W.raise - 0.24, in: 0.2, feel: 'soft', to: { py: 9, tall: 0.95, press: 0.03, roll: 3, bend: 4, a1: 40, b1: 332, hr: 2, hp: -3 } },
  { at: W.raise, in: 0.26, feel: 'pop', to: 'rest', lag: { open: 0.03, bdh: 0.05 } },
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
const EYES: [number, number][] = [[0, 0], [W.land, 3], [W.sway + 0.1, 0], [W.one + 0.42, 0], [W.sly + 0.36, 1], [W.flip, 0], [W.save, 3], [W.up + 0.06, 0], [W.stern, 1], [W.laugh + 0.62, 1], [W.raise + 0.02, 0]], BLINK = [O + 0.2, W.fold + 0.7, W.two - 0.1, W.sly + 0.12, W.gasp + 0.3, W.laugh + 0.4, W.raise - 0.3];
export const falconer: Costume = {
  id: 'falconer', who: { body: 0, skin: 3, hair: 1, head: 4, headC: 2, beard: 1 }, stance: STANCE, heads: [-30, 0], swaps: [-15],
  chains(F) {
    const B = (...p: P3[]) => F.body(...p).map(flat), N = nest(F), w = F.arms[1][2], j: P2 = [w[0] + 8, w[1] + 14];
    return {
      cloth: { on: 'head', s: { pts: F.inHead(...END).map(flat), firm: [20, 10], keep: 0.55, most: 0.5, weight: 260 } }, hem: { on: 'pelvis', s: { pts: B([0, 126, 0], [0, 154, 0], [0, 186, 0]), firm: [22, 14], keep: 0.4, most: 0.3, turn: 0.3 } },
      rump: { on: 'bird', s: { pts: [[0, -14, -14], [0, 16, -26], [0, 46, -34]].map((p) => N.at(p as P3)), firm: [30, 18], keep: 0.45, most: 0.4 } }, jess: { on: 'hand1', s: { pts: [0, 12, 24, 36].map((y): V3 => [j[0] + y * 0.12, j[1] + y, 0]), firm: [10, 7], keep: 0.4, most: 0.9, weight: 500 } },
    };
  },
  own(F) {
    const N = nest(F), on = 'hand1', a = (p: V3) => ({ on, at: p }), W = (d: number) => N.at([d * 19, -72, 0]), out = (d: number, x: number, y: number): V3 => { const r = W(d); return [r[0] + d * x * WING, r[1] + y * WING, 0]; }, air = (x: number, y: number): V3 => [AIR[0] + x, AIR[1] + y, 0];
    return { bird: a(N.at([0, 0, 0])), bneck: a(N.at([0, -80, 4])), bskull: a(N.at([0, -98, 7])), bjaw: a(N.at([0, -92, 30])), fold0: a(N.at([-22, -74, 6])), fold1: a(N.at([22, -74, 6])), wing0: a(W(-1)), mid0: a(out(-1, 50, -30)), tip0: a(out(-1, 50, -30)), wing1: a(W(1)), mid1: a(out(1, 50, -30)), tip1: a(out(1, 50, -30)), air: a(air(0, 0)), airtail: a(air(-36, 5)), near: a(air(...ROOT[0])), neartip: a(air(ROOT[0][0] - 14, ROOT[0][1] - 50)), far: a(air(...ROOT[1])), fartip: a(air(ROOT[1][0] - 14, ROOT[1][1] - 50)) };
  },
  body(f, F, k) {
    const v = F.view, N = nest(F), W: [number, number, number] = [19, 17, 14], hang = partly(k, 'hem', F.robe(0.45), 134, 190), R = F.rests, on1 = { by: 'bird', is: 1 }, shut = { ...on1, and: { by: 'spread', is: 0 } };
    const sleeveTop = (i: 0 | 1): Piece => k.onArm(i, mass([poly(soften([[-20, -25], [14, -24], [24, -21], [27, 0], [24, 21], [14, 24], [-20, 25], [-27, 0]], 6))], PLUM, { dx: -3, dy: -7 }) + line(curve([[23, -21], [26.5, 0], [23, 21]]), GOLD.c, 4.4), [-30, -28, 62, 56], { name: `top${i}` });
    // ---- the falcon standing: its wings thrown open behind it, its own body on two bones so its neck can grow
    const BB = BODY.outline(BV), chest = BODY.patch([...Array.from({ length: 20 }, (_, i): P2 => [-70 + 14 * Math.max(0, Math.cos((i / 19) * Math.PI)) , -86 + i * 4.3]), ...Array.from({ length: 20 }, (_, i): P2 => [70 - 14 * Math.max(0, Math.cos((i / 19) * Math.PI)), -86 + i * 4.3]).reverse()], BV);
    const spots = [[-58, 0, 1], [-46, 1, 1], [-35, 0, 1], [-24, 1, 1]].flatMap(([y, odd]) => (odd ? [-54, -18, 18, 54] : [-36, 0, 36]).map((t) => fill(BODY.decal(t, y, [[-3.6, -3], [0, -4.6], [3.6, -3], [2.2, 1.6], [0, 5], [-2.2, 1.6]], BV), '#6B5B80'))).join('');
    const neck = (p: V3): Weights => { const s = soft((-54 - (p[1] - N.o[1])) / 24); return [['bird', 1 - s], ['bneck', s]]; }, dSkull = N.deep(deepEgg(SKULL.o, SKULL.r, BV)), beak = bird.beak(BV);
    const thigh = [-1, 1].map((d) => mass([new Egg([d * 11, -14, 4], [11.5, 14.5, 11]).outline(BV)], DOWN, { dx: -4, dy: -4, over: [[-3, -4], [3, 2], [-2, 7]].map(([x, y]) => fill(new Egg([d * 11, -14, 4], [11.5, 14.5, 11]).decal([0.1 * x, 0.1 * y, 1], oval(0, 0, 2.6, 1.5, 14), BV), '#6B5B80')).join('') })).join('');
    const foot = [-1, 1].map((d) => [-8, 0, 8].map((x) => { const P: P3[] = [[d * 11, -5, 4], [d * 11 + x * 0.6, -4, 13], [d * 11 + x, 5, 17]]; return mass([tube(P, [4, 4.1, 3.4], BV)], YELLOW, { dx: -1.6, dy: -1.8 }) + fill(tube([[d * 11 + x, 5, 17], [d * 11 + x * 1.1, 11, 16.4]], [2.6, 0.5], BV), INK); }).join('')).join('');
    const feather = (x: number, l: number) => { const P = soften([[x * 0.4, -14, -14], [x * 0.8, 16, -26], [x, l, -34]].map((p) => BV.at(p as P3)), 9), D = rope(P, P.map((_, i) => mix(5, 8, Math.min(1, i / 9)))), [ex, ey] = P[P.length - 1]; return mass([D], SLATE, { dx: -2.4, dy: -2, over: fill(`M${n(ex - 14)},${n(ey - 1)}h28v14h-28z`, DOWN.c) + fill(`M${n(ex - 14)},${n(ey - 9)}h28v5h-28z`, DARK) + fill(`M${n(ex - 14)},${n(ey - 24)}h28v5h-28z`, DARK) }); };
    // (its arm moves the wing; the farther a feather's place is from the arm, the more it belongs to what comes after)
    const fromArm = (x: number, y: number) => Math.min(...([[0, 0, 50, -30], [50, -30, 78, -34]] as const).map(([a, b, c, d]) => { const t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); return Math.hypot(x - a - (c - a) * t, y - b - (d - b) * t); }));
    const spread = (d: 1 | -1): Art => { const r = R[d > 0 ? 'wing1' : 'wing0'], i = d > 0 ? 1 : 0; return { name: `spread${i}`, svg: `<g transform="translate(${n(r[0])} ${n(r[1])}) scale(${d * WING} ${WING})">${wing(false)}</g>`, on: (p) => { const x = ((p[0] - r[0]) * d) / WING, y = (p[1] - r[1]) / WING, s = soft((x - 30) / 30), l = soft((fromArm(x, y) - 10) / 62); return [[`wing${i}`, (1 - s) * (1 - l)], [`mid${i}`, s * (1 - l)], [`tip${i}`, l]]; }, cell: 9, when: { ...on1, and: { by: 'spread', is: 1 } }, placed: true }; };
    // ---- and flying past, once behind him and once in front
    const G = gliding(), up = (r: P2, far = 0) => `<g transform="translate(${r[0]} ${r[1]}) rotate(${80 + far * 6}) scale(-0.9 0.9)">${wing(!far)}</g>`, fly = (is: number): Art[] => { const w = { by: 'bird', is }, sail = (b: string, r: P2) => (p: V3): Weights => { const s = soft((AIR[1] + r[1] - p[1] - 26) / 30); return [[b, 1 - s], [`${b}tip`, s]]; }; return [{ name: `farwing${is}`, svg: inAir(up(ROOT[1], 1)), on: sail('far', ROOT[1]), cell: 11 }, { name: `airtail${is}`, svg: inAir(G.tail), on: 'airtail', cell: 24 }, { name: `airbody${is}`, svg: inAir(G.body + G.head), on: 'air', cell: 24 }, { name: `nearwing${is}`, svg: inAir(up(ROOT[0])), on: sail('near', ROOT[0]), cell: 11 }].map((q) => ({ ...q, when: w, placed: true })); };
    const stand = (a: Art): Art => ({ when: on1, placed: true, ...a });
    const [jx, jy] = F.chains.jess.s.pts[0], strap = mass([rope(soften([[jx, jy - 6], [jx + 2, jy + 14], [jx + 4, jy + 34]], 9), Array.from({ length: 19 }, () => 3.2))], BROWN, { dx: -1.6, dy: -1 }) + mass([poly(oval(jx + 4.4, jy + 36, 5, 5, 26))], GOLD, { dx: -1.6, dy: -1.6 });
    return [
      ...fly(0), ...k.floor({ rx: 88 }), spread(-1), spread(1),
      stand(k.hang('rump', N.put(feather(-9, 40) + feather(9, 40) + feather(0, 46)), { cell: 9 })),
      k.hang('jess', strap, { placed: true }), ...k.hand(1, { k: 1.24, side: 1, tone: TAN }), k.arm(1, W, CREAM), sleeveTop(1), ...gauntlet(k),
      ...boot(k, 1), ...boot(k, 0),
      { name: 'robe', svg: robes(k, f), on: hang, deep: deepLathe(COAT, v), morph: [k.breath()], cell: 8 },
      { name: 'belt', svg: belt(k), on: (p) => F.trunk(p[1]), deep: deepLathe(COAT, v), morph: [k.breath(0.02)], cell: 9 },
      // (it comes round behind his head and out in front of his chest: never across his face)
      ...fly(2), HEAD,
      stand({ name: 'fold0', svg: N.put(folded(-1, BV)), on: 'fold0', cell: 10, when: shut }), stand({ name: 'body', svg: N.put(mass([BB], SLATE, { dx: -9, dy: -6, over: fill(chest, DOWN.c) + spots, cast: [shift(SKULL.outline(BV), 3, 9)] })), deep: N.deep(deepLathe(BODY, BV)), on: neck, cell: 6 }), stand({ name: 'fold1', svg: N.put(folded(1, BV)), on: 'fold1', cell: 10, when: shut }),
      stand({ name: 'thighs', svg: N.put(foot + thigh), on: 'bird', cell: 30 }),
      stand({ name: 'jaw', svg: N.put(beak.low), on: 'bjaw', cell: 20, deep: () => 34 }), stand({ name: 'skull', svg: N.put(bird.skull(BV)), on: 'bskull', deep: dSkull, cell: 7 }), stand({ name: 'beak', svg: N.put(beak.up), on: 'bskull', deep: () => 40, cell: 14 }),
      ...[0, 1, 2, 3].map((m) => ({ name: `eyes${m}`, svg: N.put(bird.eye(-1, m, BV) + bird.eye(1, m, BV)), on: 'bskull', deep: dSkull, cell: 8, placed: true, when: { ...on1, and: { by: 'beye', is: m } } }) as Art),
      ...k.hand(0, { side: 1 }), k.arm(0, W, CREAM), sleeveTop(0), clothCuff(k, 0, { tone: CREAM, trim: GOLD.c, w: [15, 18.5], long: 9, band: { tone: PLUM, w: 16.6, long: 8 } }),
    ];
  },
  head(f, v, k) {
    const q = headcloth(v), shade = `<g opacity=".3" transform="translate(1 8)">${line(poly(cord(CORDS[1] + 10, v), false), '#4A1626', 12)}</g>`, sway = (p: V3): Weights => { const l = soft((p[1] - 26) / 56); return [['head', 1 - l * 0.62], ['chest', l * 0.62]]; };
    return [
      k.hang('cloth', q.back, { cell: 8, deep: () => -44 }),
      { name: 'face', svg: (s) => bareFace(f, v, s, shade), deep: bareDeep(v), on: 'head', cell: 9 }, { name: 'drape', svg: q.drape, deep: deepLathe(DRAPE, v), on: sway, cell: 9 }, { name: 'cords', svg: q.cords, deep: deepLathe(DRAPE, v), on: 'head', cell: 12 },
    ];
  },
  play: {
    open: O, loop: LOOP, base: { bdr: 0, bdt: 0, bdh: 0, bdx: 0, bdy: 0, hold: 1, open: 1, fluff: 0 }, beats, lag: { hr: 0.02 }, breaths: 3,
    pins: [undefined, undefined],
    faces: {
      seek: { xp: 'happy', gaze: [0.8, -0.8], act: { mouth: 'part' } }, over: { xp: 'happy', gaze: [0, -0.95], act: { mouth: 'part' } }, left: { xp: 'happy', gaze: [-0.9, -0.4], act: { mouth: 'smile' } }, dive: { xp: 'wow', gaze: [-0.8, 0.4], act: { mouth: 'gasp' } }, low: { xp: 'wow', gaze: [0.2, 0.9], act: { mouth: 'oh' } }, rise: { xp: 'happy', gaze: [0.8, 0.1], act: { mouth: 'part' } },
      brace: { xp: 'happy', gaze: [0, 0], act: { mouth: 'grit', lids: { l: [0.86, 0.86], r: [0.86, 0.86], arch: -0.2, shut: true } } }, adore: { xp: 'happy', gaze: [0.62, -0.45] }, show: { xp: 'happy', gaze: [0, 0], act: { mouth: 'cheer' } },
      try: { xp: 'happy', gaze: [0.8, -0.35], act: { mouth: 'smile' } }, sly: { xp: 'happy', gaze: [0.85, -0.3], act: { mouth: 'smile', lids: { l: [0.24, 0.16], r: [0.24, 0.16] } } }, gasp: { xp: 'wow', gaze: [0.8, -0.35], act: { mouth: 'gasp' } }, will: { xp: 'happy', gaze: [0.85, -0.2], act: { mouth: 'grit', lids: { l: [0.3, 0.2], r: [0.3, 0.2] } } }, help: { xp: 'wow', gaze: [0.6, 0.8], act: { mouth: 'worry' } },
      phew: { xp: 'happy', gaze: [0, 0], act: { mouth: 'blow', lids: { l: [0.8, 0.8], r: [0.8, 0.8], arch: 0.3, shut: true } } }, caught: { xp: 'happy', gaze: [0.85, -0.3], act: { mouth: 'flat' } }, laugh: { xp: 'happy', gaze: [0, 0], act: { mouth: 'cheer', lids: { l: [0.86, 0.86], r: [0.86, 0.86], arch: 1, shut: true } } },
    },
    mood: [[0, 'seek'], [0.4, 'over'], [0.7, 'left'], [W.front, 'dive'], [1.34, 'low'], [1.52, 'rise'], [W.land, 'brace'], [W.home, 'adore'], [W.show + 0.05, 'show'], [W.back + 0.06, 'adore'], [W.fold + 0.4, 'try'], [W.sly + 0.1, 'sly'], [W.gasp - 0.02, 'gasp'], [W.follow, 'will'], [W.over, 'help'], [W.save + 0.1, 'brace'], [W.up + 0.12, 'phew'], [W.stern + 0.04, 'caught'], [W.laugh, 'laugh'], [W.raise + 0.02, 'adore']],
    hands: [[[0, 'open']], [[0, 'fist']]],
    play({ t, C, beats }) {
      const j = beats(W.laugh + 0.14, 5, 0.17); C.hh += j * 2.4; C.s0 += j * 3; C.s1 += j * 2.4; C.a1 += j * 7; C.py += j * 2;
      const w = beats(W.over + 0.02, 2, 0.13); C.a0 += w * 16; C.roll += w * 3;
      // (it shakes itself once its wings are shut)
      const f = (t - W.fold - 0.36) / 0.4; if (f > 0 && f < 1) { C.fluff += Math.sin(f * Math.PI); C.bdr += 5 * Math.sin(f * 6 * Math.PI) * (1 - f); }
    },
    will(q) {
      const { P, F, C, K, t, now, beats } = q, R = F.rests, root = place(P.hand1, R.hand1, F.own.bird.at), body = turned(C.bdr), stand = (k: string): V3 => place(P.bird, R.bird, R[k]);
      P.bird = mat(grown(body, 1 + C.fluff * 0.13, 1 + C.fluff * 0.03), root);
      // ---- its head keeps its place in the air while the glove goes up and down under it: the neck gives way
      const a = stand('bneck'), h = HELD.get(K) ?? { at: now, x: a[0], y: a[1] }, g = now < W.land || now < h.at || now - h.at > 0.2 ? 1 : 1 - Math.exp((h.at - now) / 0.34); h.x += (a[0] - h.x) * g; h.y += (a[1] - h.y) * g; h.at = now; HELD.set(K, h);
      const keep = (d: number) => C.hold * 24 * Math.tanh(d / 24), nk: V3 = [a[0] - keep(a[0] - h.x) + C.bdx, a[1] - keep(a[1] - h.y) + C.bdy, 0], small = C.bdt * (Math.abs(C.bdt) > 40 ? 0.04 : 0.2);
      P.bneck = mat(turned(C.bdr * 0.4 + small), nk); const sk = add(nk, [R.bskull[0] - R.bneck[0], R.bskull[1] - R.bneck[1], 0]); P.bskull = mat(turned(C.bdt, C.bdh), sk); P.bjaw = mat(turned(C.bdt, C.bdh), place(P.bskull, R.bskull, R.bjaw));
      // ---- its wings: the arm first, then the hand, the ends of the feathers last
      const flap = (u: number) => { const T = t - u; let A = 30; for (const [at, n, each, k] of [[W.land + 0.03, 3, 0.2, 86], [W.save + 0.02, 3, 0.18, 92]]) { const x = (T - at) / each; if (x > 0 && x < n) A -= k * Math.sin((x % 1) * Math.PI) ** 1.3 * (1 - 0.22 * Math.floor(x)); } const r = (T - W.raise - 0.05) / 0.5; if (r > 0 && r < 1) A += 16 * Math.sin(r * Math.PI) * (1 - r); return A + 2.5 * Math.sin((T / LOOP) * 2 * Math.PI * 5); };
      const o = Math.min(1.06, Math.max(0, C.open)), A = flap(0), M = flap(0.045), E = flap(0.1), lie = (x: number) => mix(-66, x, o);
      for (const i of [0, 1]) { const d = i ? 1 : -1, w = stand(`wing${i}`), span = mix(0.5, 1, o); P[`fold${i}`] = mat(turned(C.bdr - d * o * 60), stand(`fold${i}`)); P[`wing${i}`] = mat(grown(turned(C.bdr - d * lie(A)), span, 1), w); const wr = place(P[`wing${i}`], R[`wing${i}`], R[`mid${i}`]); P[`mid${i}`] = mat(grown(turned(C.bdr - d * lie(M)), span, 1), wr); P[`tip${i}`] = mat(grown(turned(C.bdr - d * lie(E + (E - A) * 0.35)), span, 1), wr); }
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
    own({ p, C, t }) {
      const blink = BLINK.some((b) => Math.abs(t - b) < 0.05); p.bird = t < W.front ? 0 : t < W.land ? 2 : 1; p.spread = C.open > 0.32 ? 1 : 0; p.beye = blink ? 2 : since(EYES, t);
    },
  },
  film: { bg: '8CCDEB', at: [38, 20], high: 556 },
};
