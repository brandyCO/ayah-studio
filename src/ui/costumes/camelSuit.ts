// The Camel (rare), second drawing (owner 2026-12-24: "Get to pokemon level … also in design of the character and
// building"). What the official art taught, and what this drawing is built from:
//  - one clear shape in plain black: the long drooping nose, the hump, the flung tail; everything else gives way to them;
//  - big against small: a great thick hood, a small body with a waist, short legs with knees, small feet, big hands;
//  - his face deep in the hood: a rolled rim, a dark lining, the hood's own shade over his brow;
//  - one line through the whole body: the belly pushed forward, the shoulders back, the chin up;
//  - two groups of colour, light suit and dark wool, and one accent (the red harness with its gold) that also makes the waist;
//  - one light from the top left, a shade that covers a third of every form.
// Its joke: he offers the leaves, hopeful; the camel on his head will not even look.
import { Egg, Lathe, View, both, curve, fill, inside, leaf, line, mass, oval, poly, rope, shift, soften, stack, tube, type Edge, type P2, type P3, type Tone } from '../costume3d';
import { GOLD as OLD_GOLD, HEAD_D, behindBody, headOf, headShade, posed, sleeve, type Fig, type HeadPose, type Limb, type StandPose, type Xp } from './common';
import { gripHand, hipHand, type HandWay } from './hands';
import { suitFace, type Acting } from './suitFace';

export const SAND: Tone = { c: '#F4C077', sh: '#B24A1E', op: 0.38, hi: '#FFDC9E' }, CREAM: Tone = { c: '#FCE6BE', sh: '#C46A36', op: 0.38, hi: '#FFF8E6' };
const WOOL: Tone = { c: '#8E4B2A', sh: '#401712', op: 0.5, hi: '#B4693A' }, HOOF: Tone = { c: '#6E3A2A', sh: '#2A0F12', op: 0.5, hi: '#8F5038' };
const RED: Tone = { c: '#DB3B47', sh: '#690B38', op: 0.44, hi: '#F2656A' }, WARM: P3 = [0.85, 0.69, 0.6], INK = '#33191A', LINING = '#5A2420', MILK = '#FFF3DC';

const GOLD: Tone = { ...OLD_GOLD, hi: '#FFD766' };
export interface SuitPose extends StandPose {
  xp?: Xp; arms: [Limb, Limb];
  /** Hip, knee and ankle of each leg (his right, his left), and each foot: how far its toes turn out, its heel's lift. */
  legs: [[P3, P3, P3], [P3, P3, P3]]; feet?: [{ yaw: number; heel?: number }, { yaw: number; heel?: number }];
  lid?: number; look?: number; tail?: P3[]; head?: HeadPose; branch?: number; act?: Acting;
  /** The shade his feet throw on the ground (a picture; on a stage the ground has its own). */
  ground?: boolean;
  /** Drawn for the skeleton (camelSuitRig.ts): every piece that moves by itself is put in here, under its name. */
  rig?: Record<string, string>;
}

const n = (x: number) => Math.round(x * 100) / 100;
export const TORSO = new Lathe([[48, 24, 23], [62, 34, 31, 0, 0], [82, 39, 36, 0, 1], [104, 41, 40, 0, 4], [124, 43, 43, 0, 6], [142, 42, 40, 0, 4], [155, 30, 28, 0, 1], [161, 0, 0]]);
export const HOOD = new Lathe([[-105, 0, 0, 0, -8], [-99, 36, 35, 0, -8], [-80, 61, 61, 0, -7], [-50, 74, 75, 0, -5], [-12, 77, 76, 0, -3], [24, 74, 68, 0, 1], [48, 63, 56, 0, 5], [65, 52, 46, 0, 5], [71, 44, 39, 0, 4], [74, 24, 21, 0, 4]]);
export const COLLAR = new Lathe([[52, 40, 38, 0, 3], [62, 51, 48, 0, 3], [76, 54, 51, 0, 2], [98, 50, 48, 0, 2]]);

const mid2 = (p: P2, q: P2) => (p[0] + q[0]) / 2;
export const HUMP = new Egg([0, 66, -84], [46, 56, 50], -20);
/** Where the cloth over it ends (how low, an angle), and how long its tassels are. */
export const HEM = -0.42;
/** Fur in big plain points, each a little to one side. */
const fur = (m: number, y: number, len: number, deg: number, from = 0, up = 0): Edge => Object.assign((th: number) => {
  const q = ((((th + from) % 360) + 360) % 360) / 360 * m, i = Math.floor(q), t = 1 - (q - i);
  const face = Math.abs(Math.cos(((th + deg) * Math.PI) / 180));
  return y - up * (1 - face) + len * (i % 2 ? 0.7 : 1) * (t < 0.6 ? (t / 0.6) ** 0.85 : ((1 - t) / 0.4) ** 0.85) * Math.max(0, 1.12 * face - 0.12);
}, { fine: 260 });
/** A lock in space, thick then running out to its tip. */
const lock = (v: View, pts: P3[], w: number) => { const P = soften(pts.map((p) => v.at(p)), 9), m = P.length - 1; return rope(P, P.map((_, i) => { const t = i / m; return Math.max(0.4, w * (0.8 + 0.4 * Math.min(1, t * 2.4)) * (1 - t ** 2.1)); })); };

/** The brush of a tail: thin where it grows, full, then to a point. */
const brush = (v: View, pts: P3[], w: number) => { const P = soften(pts.map((p) => v.at(p)), 20), m = P.length - 1; return rope(P, P.map((_, i) => { const t = i / m; return Math.max(0.15, w * (0.42 + 0.58 * Math.sin(Math.min(1, t * 2.3) * Math.PI / 2)) * (1 - t ** 2.6)); })); };

export function camelSuit(f: Fig, deg: number, o: SuitPose): string {
  const v = new View(deg, o.post), hv = new View(deg + (o.head?.turn ?? 0));
  // ---- the arms: slim sleeves out from under the wool, a big soft cuff, a hand
  const A = o.arms.map((l, i) => {
    const d = i ? 1 : -1, s = sleeve(v, d, l, SAND, { w: [17.5, 14, 12], hand: 15, sh: [-6, -8], plain: true });
    const [ux, uy] = s.dir, W = s.wrist, T = (a: number, w: number): P2 => [W[0] + ux * a - uy * w, W[1] + uy * a + ux * w];
    // (the cuff: a full roll of wool, its edge over the hand in three plain points)
    const c = 17.5, B = -s.open * c * 0.6, arc = (w: number) => B * (1 - (w / c) ** 2), low: P2[] = [];
    for (let q = 0; q <= 48; q++) { const w = c - (q / 48) * 2 * c, u = (q / 48) * 3, t = u - Math.floor(Math.min(u, 2.999)); low.push(T(5 + arc(w) + 8 * (t < 0.5 ? (t / 0.5) ** 0.8 : ((1 - t) / 0.5) ** 0.8), w * 1.02)); }
    const top = soften([T(6, -c), T(-3, -c * 1.12), T(-12, -c * 0.98), T(-16 + arc(0) * 0.5, 0), T(-12, c * 0.98), T(-3, c * 1.12), T(6, c)], 8), cuff = poly([...top, ...low]);
    const wool = mass([cuff], WOOL, { dx: -99, dy: 0, lit: [shift(poly([...top, T(16, c), T(16, -c)]), -10, -5)] });
    let under = '', over = '', H: string[] = [];
    if (o.rig) o.rig[`wool${i}`] = wool;
    if (!i && o.branch !== undefined) {
      const at: P2 = [W[0] + ux * 23, W[1] + uy * 23], h = gripHand(at, Math.atan2(uy, ux), (o.branch * Math.PI) / 180, f.skin, 1.06);
      over = h.back + branchArt(at, o.branch) + h.front; H = h.d;
      if (o.rig) Object.assign(o.rig, { palm: h.back, branch: branchArt(at, o.branch), grip: h.front });
    } else { const a = l.ang ?? Math.atan2(uy, ux), wr = Math.atan2(uy, ux), at: P2 = [W[0] + ux * 26 + Math.cos(a) * 9, W[1] + uy * 26 + Math.sin(a) * 9], q = Math.cos(a) > 0 ? 1 : -1, h = hipHand(at, a, wr, f.skin, q, 0.94); over = h.front; H = h.d;
      // (the same hand let loose, and thrown open: straight on from the arm)
      if (o.rig) { const at: P2 = [W[0] + ux * 35, W[1] + uy * 35], mid = wr + Math.atan2(Math.sin(a - wr), Math.cos(a - wr)) / 2, as = (w: HandWay, a = wr) => hipHand(at, a, wr, f.skin, q, 0.94, w).front; Object.assign(o.rig, { rest: h.front, ease: as('ease', mid), loose: as('loose'), half: as('half'), open: as('open') }); }
    }
    if (s.open > -0.1) over += wool; else { under = over; over = wool; }
    return { ...s, hole: '', d0: i, under, over, top: !!l.over, all: [...(s.far ? [s.fore] : s.front), cuff, ...H], cuff, H, front: s.far ? [s.fore, cuff, ...H] : [] };
  }).sort((p, q) => p.z - q.z);
  const cast = (x: number, y: number) => A.filter((a) => !a.behind).flatMap((a) => a.all.map((d) => shift(d, x, y)));
  // ---- the legs: hip, knee, ankle; the thigh full, the shin slim, the knee's own bare pad
  const L = o.legs.map((j, i) => {
    const [h, k, a] = j, mid = (p: P3, q: P3, t: number) => p.map((x, m) => x + (q[m] - x) * t) as P3;
    const D = tube([h, mid(h, k, 0.55), k, mid(k, a, 0.4), mid(k, a, 0.7)], [25, 24.5, 20.5, 17, 15.5], v, 9);
    return { i, D, z: (v.z(k) + v.z(a)) / 2, a };
  }).sort((p, q) => p.z - q.z);
  const collarD = COLLAR.outline(v, undefined, fur(9, 80, 22, deg, 8, 7));
  const torso = TORSO.outline(v);
  const belly = TORSO.patch(soften([[-34, 50], [-30, 74], [-46, 96], [-60, 118], [-52, 138], [-24, 152], [0, 155], [24, 152], [52, 138], [60, 118], [46, 96], [30, 74], [34, 50]], 7), v), bib = mass([belly], CREAM, { dx: -8, dy: -7, hi: 0 });
  // (where the light ends on him: one line down his side, over the hip and down the near leg)
  const day = ((): string => {
    const g = L[1], [h, k, a] = o.legs[g.i].map((p) => v.at(p)), side = [52, 72, 92, 112, 126].map((y): P2 => { const p = TORSO.pt(Math.round(-deg) + 33 + (y > 100 ? (y - 100) * 0.35 : 0), y); return [v.x(p), y]; });
    return poly([...soften([...side, [h[0] + 13, h[1] + 8], [k[0] + 9, k[1] - 2], [mid2(k, a) + 7, (k[1] + a[1]) / 2], [a[0] + 5, a[1] + 8]], 9), [-260, 240], [-260, 40]]);
  })();
  const feet = L.map((g) => footOf(g.i, g.a, o.feet?.[g.i] ?? { yaw: 10 }, v, deg));
  // (the cloth pinched at the back of the knee; the far leg stands in the body's shade, the near one is one form with it)
  const pinch = (g: (typeof L)[number]) => { const j = o.legs[g.i], K = v.at(j[1]), an = v.at(j[2]), q = Math.sign(K[0] - an[0] || 1); return leaf(soften([[K[0] - q * 29, K[1] - 1], [K[0] - q * 13, K[1] + 3], [K[0] + q * 2, K[1] - 0.5]], 7), 5.6); };
  const [far, near] = L, farLeg = mass([far.D], SAND, { dx: -10, dy: -6, cast: [shift(torso, 3, 9), shift(near.D, -7, 4), pinch(far)] }) + feet[0].svg + feet[0].wrap;
  // ---- the hump and its saddle
  const hump = HUMP, humpSvg = saddle(hump, v, o.rig);
  // ---- the tail, flung up behind him
  const tail = o.tail ?? [[0, 138, -34], [0, 166, -66], [0, 180, -112], [0, 162, -148]] as P3[], E = tail[tail.length - 1], tp = (x: number, y: number, z: number): P3 => [E[0] + x, E[1] + y, E[2] + z];
  const tailSvg = mass([tube(tail, [8.5, 6.6, 5.6, 5], v)], SAND, { dx: -3, dy: -2 }) + mass([brush(v, [tp(0, 9, 13), tp(0, 1, -3), tp(0, -16, -13), tp(0, -34, -10), tp(0, -53, 5)], 14), brush(v, [tp(0, 9, 13), tp(0, 1, -5), tp(0, -14, -21), tp(0, -31, -25)], 11), brush(v, [tp(0, 9, 13), tp(0, 1, 0), tp(0, -14, -4), tp(0, -34, 6)], 11)], WOOL, { dx: -6, dy: -3 });
  // ---- together
  const h = hoodOf(f, hv, o), under = headShade(f, v, o, 4, 13), body = [torso, ...L.map((g) => g.D)];
  // (the saddle's girth: from the medal on his chest round under his arm to the hump, its own thin shade under it)
  const girthY = (th: number) => 107 - 2.5 * (1 - Math.cos((th * Math.PI) / 180)), row = (q: number) => Array.from({ length: 41 }, (_, i): P2 => { const t = -deg - 90 + i * 4.5; return [t, girthY(t) + q]; });
  const strapShade = TORSO.patch([...row(4), ...row(9).reverse()], v), strap = line(TORSO.ring(girthY, v), RED.c, 11);
  const bt = 24, bp = v.at(TORSO.pt(bt, girthY(bt), 1)), fb = Math.max(0.45, TORSO.face(bt, girthY(bt), v));
  const buckle = mass([poly(oval(bp[0], bp[1], 11.5 * fb, 12, 40))], GOLD, { dx: -3, dy: -3 }) + fill(poly(Array.from({ length: 16 }, (_, i): P2 => { const t = (i / 16) * 2 * Math.PI, q = i % 2 ? 4.6 : 7; return [bp[0] + q * fb * Math.sin(t), bp[1] - q * Math.cos(t)]; })), '#FFDE83');
  const torsoSvg = mass([torso, near.D], SAND, { dx: -99, dy: 0, lit: [day], cast: [shift(collarD, 3, 8), pinch(near), strapShade, ...cast(5, 7)], inner: bib, over: strap, dusk: WARM }) + buckle + feet[1].svg + feet[1].wrap;
  // (the body and its near leg are one cloth; no arm's shade is painted on it: that comes and goes with the arm)
  if (o.rig) {
    Object.assign(o.rig, { tail: tailSvg, legFar: mass([far.D], SAND, { dx: -10, dy: -6, cast: [shift(torso, 3, 9), pinch(far)] }), footFar: feet[0].svg, footNear: feet[1].svg, wrapFar: feet[0].wrap, wrapNear: feet[1].wrap,
      body: mass([torso, near.D], SAND, { dx: -99, dy: 0, lit: [day], cast: [shift(collarD, 3, 8), pinch(near), strapShade], inner: bib, over: strap, dusk: WARM }) + buckle,
      collar: mass([collarD], WOOL, { dx: -99, dy: 0, lit: [shift(COLLAR.outline(v), -24, 6)], cast: [under] }) });
    return '';
  }
  const arm = (a: (typeof A)[0], svg = a.svg) => a.under + svg + a.over;
  // (dark where a sole presses down, a wide thin one under all of him)
  const low = (q: number, ...e: [number, number, number, number][]) => fill(e.map(([x, y, a, b]) => poly(oval(x, y, a, b, 60))).join(''), '#16243F', ` fill-opacity="${q}"`);
  const ground = o.ground ? low(0.13, [9, 217, 84, 10]) + low(0.25, ...L.map((g): [number, number, number, number] => [v.at([g.a[0], 0, g.a[2] + 12])[0] + 4, 215.5 + g.a[1] - 200, 32, 6])) : '';
  let s = ground + tailSvg + humpSvg + A.filter((a) => a.far || a.behind).map((a) => arm(a)).join('') + farLeg + torsoSvg, over = '';
  for (const a of A) if (!a.behind || !a.far) { s += a.far ? arm(a, behindBody(a, body)) : arm(a); if (a.top) over += arm(a, both([a.fore], a.svg)); }
  s += mass([collarD], WOOL, { dx: -99, dy: 0, lit: [shift(COLLAR.outline(v), -24, 6)], cast: [under] });
  return posed(f, v, o, '', s, '', `${h.back}${h.front}`, over);
}

/** A camel's foot: a rounded heel, a waist under the arch, two broad toes, all on one soft pale sole;
 *  a roll of wool over the ankle. Its heel lifted, it turns about the ball (`BALL` in front of the ankle), the toes stay. */
export const BALL = 17;
function footOf(i: number, a: P3, q: { yaw: number; heel?: number }, v: View, deg: number): { svg: string; wrap: string } {
  const d = i ? 1 : -1, yaw = d * q.yaw, c = Math.cos((yaw * Math.PI) / 180), s = Math.sin((yaw * Math.PI) / 180), up = ((q.heel ?? 0) * Math.PI) / 180;
  const P = (x: number, y: number, z: number): P3 => { const Z = z - BALL, Y = y - 214, t = up * Math.min(1, Math.max(0, (BALL + 5 - z) / 14)), z1 = Z * Math.cos(t) + Y * Math.sin(t) + BALL, y1 = 214 + Z * Math.sin(t) + Y * Math.cos(t); return [a[0] + x * c + z1 * s, y1, a[2] - x * s + z1 * c]; };
  const lift = P(0, 200, 0)[1] - 200, sorted = <T extends { o: P3 }>(l: T[]) => l.sort((p, r) => v.z(p.o) - v.z(r.o));
  const toe = sorted([-1, 1].map((k) => new Egg(P(k * 10.6, 203.4, 25), [13.4, 12.2, 19], 0, yaw + k * 9))), ball = new Egg(P(0, 201.5, 8), [18, 12.6, 19], -(q.heel ?? 0) * 0.6, yaw), heel = new Egg(P(0, 202, -11), [15.5, 13.6, 15], -(q.heel ?? 0), yaw);
  // (the sole: seen from the side, one pale band from the heel's round to the toes', thin under the arch)
  const at = (z: number, y: number) => v.at(P(0, y, z)), side = Math.abs(v.x([s, 0, c])), wide = Math.sqrt(1 - side * side) * 24, ends = [at(-27, 214), at(45, 214)].map((p) => p[0]).sort((p, r) => p - r), x0 = ends[0] - wide, x1 = ends[1] + wide;
  const sole = poly([...soften([[x0, 206.5], [x0 + (x1 - x0) * 0.2, 208.2], [x0 + (x1 - x0) * 0.62, 210.4], [x0 + (x1 - x0) * 0.8, 208.8], [x1, 207]], 8), [x1, 220], [x0, 220]]);
  const slab = rope(soften([-12, 2, 14, 26].map((z) => at(z, 208.4)), 5), Array(16).fill(5.6));
  const roll = new Lathe([[182 + lift, 0, 0, a[0], a[2]], [183 + lift, 13, 13, a[0], a[2]], [187 + lift, 20, 20, a[0], a[2]], [195 + lift, 22.5, 22.5, a[0], a[2]], [208 + lift, 20, 20, a[0], a[2]]]), D = roll.outline(v, undefined, fur(8, 196 + lift, 8, deg, i ? 20 : 46));
  const flat = `M-260,0H260V${n(215 + a[1] - 200)}H-260Z`, between = v.c > 0.2 ? leaf(soften([v.at(P(0, 214, 44)), v.at(P(0, 203, 44)), v.at(P(0, 194, 30))], 6), 3.6) : '';
  return { svg: inside(flat, mass([slab, heel.outline(v), ball.outline(v), ...toe.map((e) => e.outline(v))], HOOF, { dx: -6, dy: 0, inner: fill(sole, '#E0A469'), cast: [shift(D, 2, 4), between] })), wrap: mass([D], WOOL, { dx: -99, dy: 0, lit: [shift(roll.outline(v, undefined, 216), -11, 0)] }) };
}

/** A leafy branch of acacia held at `at`: a bent stem, big leaves each with its dark half. */
export function branchArt(at: P2, a: number): string {
  const G: Tone = { c: '#5FBF4A', sh: '#15603A', op: 0.62 }, r = (a * Math.PI) / 180, T = (u: number, w: number): P2 => [at[0] + u * Math.cos(r) - w * Math.sin(r), at[1] + u * Math.sin(r) + w * Math.cos(r)], bend = (u: number) => -0.0028 * u * u;
  const lf = (u: number, q: number, L: number, w: number) => { const S = (x: number, y: number): P2 => { const c = Math.cos(q), n1 = Math.sin(q); return T(u + x * c - y * n1, bend(u) + x * n1 + y * c); }; return { d: curve([S(0, 0), S(L * 0.26, -w), S(L * 0.62, -w * 0.84), S(L, 0), S(L * 0.62, w * 0.84), S(L * 0.26, w), S(0, 0)]) + 'Z', dark: poly([S(0, 0), S(L, 0), S(L * 0.62, w * 1.3), S(L * 0.28, w * 1.5)]) }; };
  const P = Array.from({ length: 16 }, (_, i) => T(-27 + i * 6.2, bend(-27 + i * 6.2))), stem = fill(rope(P, P.map((_, i) => 3.2 - i * 0.12)), '#6B3A22');
  return stem + [lf(30, 1.0, 25, 8.5), lf(32, -1.0, 25, 8.5), lf(47, 0.72, 25, 8.5), lf(49, -0.9, 25, 8.5), lf(62, -0.12, 29, 9.5)].map((q) => mass([q.d], G, { dx: 0, dy: 0, cast: [q.dark] })).join('');
}

/** The woven cloth over the hump: red, one broad cream band, a gold edge, a few big tassels. */
function saddle(h: Egg, v: View, rig?: Record<string, string>): string {
  const at = (th: number, lat: number): P3 => { const c = Math.cos(lat), t = (th * Math.PI) / 180; return [c * Math.sin(t), -Math.sin(lat), c * Math.cos(t)]; };
  const ring = (lat: number) => { let d = '', run: P2[] = []; for (let t = -180; t <= 180; t += 6) { const q = at(t, lat); if (h.face(q, v) > 0.02) run.push(v.at(h.pt(q, 1.025))); else { if (run.length > 1) d += curve(run); run = []; } } return d + (run.length > 1 ? curve(run) : ''); };
  const low = HEM, out = h.outline(v, 1.4);
  const near: P2[] = [];
  for (let t = -180; t < 180; t += 5) { const p = h.pt(at(t - v.deg, low), 1.02); if (v.z(p) - v.z(h.o) >= -1) near.push(v.at(p)); }
  // (only its near side: at the edge it turns back)
  const right = near.reduce((m, p, i) => (p[0] > near[m][0] ? i : m), 0), left = near.reduce((m, p, i) => (p[0] < near[m][0] ? i : m), 0);
  near.splice(right + 1); near.splice(0, left);
  if (near.length < 2) return '';
  const cut = `M-260,-260H260V${n(near[near.length - 1][1])}L${near.slice().reverse().map((p) => `${n(p[0])},${n(p[1])}`).join('L')}L-260,${n(near[0][1])}Z`;
  let dia = '';
  for (let t = -180; t < 180; t += 30) { const pt = (dt: number, dl: number): P2 => v.at(h.pt(at(t + dt, 0.12 + dl), 1.025)); if (h.face(at(t, 0.12), v) > 0.06) dia += fill(`M${[pt(-10, 0), pt(0, -0.13), pt(10, 0), pt(0, 0.13)].map((p) => `${n(p[0])},${n(p[1])}`).join('L')}Z`, RED.c); }
  const woven = line(ring(0.12), MILK, 19) + dia + line(ring(-0.34), GOLD.c, 6);
  let tassels = '';
  for (let t = -165; t < 195; t += 30) {
    const q = at(t, low), fc = h.face(q, v); if (fc < 0.08) continue;
    const [x, y] = v.at(h.pt(q, 1.03)), w = 5.4 * Math.min(1, 0.5 + fc);
    tassels += mass([curve([[x - w * 0.5, y - 3], [x + w * 0.5, y - 3], [x + w, y + 9], [x + w * 1.05, y + 16], [x, y + 18], [x - w * 1.05, y + 16], [x - w, y + 9]], true)], GOLD, { dx: -2.4, dy: -1 });
  }
  // (under the cloth and in his shade, deeper than any of his own, and darkest where it goes in behind him: what is in front of it stands clear)
  const ball = inside(h.outline(v), fill(h.outline(v), '#CE8149') + fill(poly(oval(v.x([0, 0, 0]) + 34, 92, 27, 40)), '#BE6C38')), cloth = inside(cut, mass([out], RED, { dx: -14, dy: -8, over: woven, dusk: WARM }));
  if (rig) Object.assign(rig, { hump: ball, fringe: tassels, cloth });
  return ball + tassels + cloth;
}

/** The camel's head worn as a hood. The opening is its mouth: the great upper lip hangs over his brow, the lower one is under
 *  his chin; round it a thick rolled rim, inside it the dark. */
export function hoodOf(f: Fig, v: View, o: SuitPose): { back: string; front: string } {
  const edge = (rx: number, ry: number, y0: number) => oval(0, y0, rx, ry, 120).map(([x, y]) => { const r = HOOD.at(y); return [(Math.asin(Math.max(-1, Math.min(1, x / r.a))) * 180) / Math.PI, y] as P2; });
  const rimO = edge(64, 60, 4), rimI = edge(55, 51.5, 6), hole = HOOD.patch(rimI, v), roll = HOOD.patch(rimO, v), HD = HOOD.outline(v);
  // ears, long and laid back
  const ears = [-1, 1].map((d) => {
    const m: P3 = [d * 70, -92, -26], e = new Egg(m, [24, 12.5, 9], 0, d * 20, d * -24), q = new Egg([m[0] + d * 2, m[1] + 1, -18], [15.5, 6.8, 5], 0, d * 20, d * -24);
    return [v.z(m), mass([e.outline(v)], SAND, { dx: -5, dy: -4, inner: fill(q.outline(v), '#D9826E') })] as [number, string];
  });
  // the long nose: the bridge falls from between the eyes and ends in the two great lips
  const bridge = new Egg([0, -72, 56], [37, 22, 58], 15), lips = [-1, 1].map((d) => new Egg([d * 20, -51, 106], [30, 23.5, 34], 20, d * 9, d * 7));
  const nose = [-1, 1].map((d) => { const e = lips[d < 0 ? 0 : 1]; return fill(e.decal([d * 0.16, -0.8, 0.52], oval(0, 0, 8, 3.7, 40, -18).map(([a, b]) => [a * -d, b + a * a * 0.03] as P2), v), INK); }).join('');
  const lipD = lips.map((e) => e.outline(v)), cl = [[-0.35, 0.72], [0.2, 0.84], [0.68, 0.62]].map(([y, z]) => { const p = lips[0].pt([0.7, y, z]); return [v.x([0, 0, p[2]]), p[1]] as P2; });
  const cleft = v.c > 0.2 ? fill(leaf(soften(cl.slice().reverse(), 8), 6), CREAM.sh, ' fill-opacity=".85"') : '';
  const muzzle = mass([bridge.outline(v)], SAND, { dx: -9, dy: -9, over: noseband(bridge, v), dusk: WARM }) + mass(lipD, CREAM, { dx: -9, dy: -9 }) + nose + cleft;
  const jaw = new Egg([0, 60, 46], [49, 20, 42], 8), jawD = jaw.outline(v);
  const jawSvg = mass([jawD], CREAM, { dx: -9, dy: -8, cut: roll });
  const eyes = [-1, 1].map((d) => eye(v, d, o.lid ?? 0.5, o.look ?? 0));
  // the wool: one forelock thrown over the brow, the mane down the neck behind
  const LK = (w: number, ...q: P3[]) => lock(v, q, w), fore = LK(15, [10, -92, -2], [4, -105, 16], [-14, -105, 36], [-42, -90, 44]);
  const curl = LK(17, [10, -94, -12], [16, -122, -16], [32, -138, -16], [56, -130, -12]), low = LK(14, [14, -94, -8], [32, -108, -8], [48, -110, -6], [64, -96, 0]);
  const tuft = mass([curl], WOOL, { dx: -6, dy: -5, cast: [shift(low, -2, -5)] }) + mass([low], WOOL, { dx: -7, dy: -5, cast: [shift(fore, 4, 6)] });
  const foreSvg = mass([fore], WOOL, { dx: -7, dy: -5 });
  const crest = mass([[-84, -58], [-52, -72], [-16, -76], [20, -68]].map(([y, z], i) => LK(18, [0, y - 14, z + 10], [0, y, z - 6], [0, y + 18, z - 12], [0, y + 38, z - 22 + i * 3])), WOOL, { dx: -9, dy: -4 });
  const strapP = [-1, 1].map((d) => fill(HOOD.patch([[d * 62, -58], [d * 71, -61], [d * 77, 8], [d * 68, 8]], v), RED.c)).join('');
  const rings = [-1, 1].map((d) => { const p = HOOD.pt(d * 67, -58, 1.5), fc = HOOD.face(d * 67, -58, v); return fc < 0.12 ? '' : mass([poly(oval(v.x(p), p[1], 9.5 * Math.min(1, 0.35 + fc), 9.5, 36))], GOLD, { dx: -3, dy: -3 }); }).join('');
  // his face, set back in the dark; the hood's edge and the great lip throw their shade on it
  const back = v.s * 14, shade = [fill(HD, 'none'), ''].join('');
  const at = shift(HEAD_D, back, 3), face = `<g transform="translate(${n(back)} 3)">${suitFace(headOf(f, v.deg, o.xp, o.head), f, v.deg, `M-260,-260H260V260H-260Z${shift(hole, 14 - back, 20)}`, o.act)}</g>`;
  const inHood = (window: string) => inside(window, fill(HD, LINING) + inside(shift(at, -Math.sign(v.s) * 2.5, 0), face));
  const shell = mass([HD], SAND, { dx: -26, dy: -10, cut: hole, cast: [shift(lipD.join(''), 9, 13), shift(bridge.outline(v), 9, 11)], over: strapP, dusk: WARM })
    + mass([roll], { ...SAND, c: '#FFD596', hi: '#FFEBC4' }, { dx: -5, dy: -5, cut: hole, cast: [shift(lipD[0], 6, 13), shift(lipD[1], 6, 13)] }) + rings;
  if (o.rig) {
    // (each thing that moves by itself; his face goes on under the rim, so the hood can turn round it)
    // (on the side he turns away from the rim is thin: there the dark ends with the opening, or it would look out past it)
    const w = Math.sign(v.s), dark = Math.abs(v.s) > 0.3 ? [w * -1.8, w * -6, w * -12].map((x) => shift(hole, x, 0)).join('') + shift(hole, w * -8, -5) + shift(hole, w * -8, 6) : roll;
    Object.assign(o.rig, { crest, well: fill(roll, '#DB9352') + fill(shift(roll, 0, 11), '#DB9352'), ear0: ears[0][1], ear1: ears[1][1], face: inside(roll, inHood(dark)), hood: shell, tuft, fore: foreSvg, jaw: jawSvg, tass0: tassel(v, -1), tass1: tassel(v, 1), bridge: mass([bridge.outline(v)], SAND, { dx: -9, dy: -9, over: noseband(bridge, v), dusk: WARM }), lips: mass(lipD, CREAM, { dx: -9, dy: -9 }) + nose + cleft });
    for (const d of [-1, 1]) eye(v, d, 0.5, 0, o.rig);
    return { back: '', front: '' };
  }
  let s = (v.c > 0 ? crest : '') + shade + ears.filter((e) => e[0] < -6).map((e) => e[1]).join('');
  s += inHood(hole) + shell;
  s += ears.filter((e) => e[0] >= -6).map((e) => e[1]).join('');
  const parts: [number, string][] = [[v.z([0, 0, 0]), tuft], ...eyes, [v.z([0, 0, 50]) + 40, muzzle], [v.z([0, 0, 60]) + 42, foreSvg]];
  return { back: s, front: jawSvg + tassel(v, -1) + tassel(v, 1) + stack(parts) };
}
/** One of its eyes; `rig`: the ball, what it looks out of (at four looks), the lid's own line. */
function eye(v: View, d: number, lid: number, look: number, rig?: Record<string, string>): [number, string] {
  const o: P3 = [d * 53, -88, 22], ball = new Egg(o, [23, 23, 23]), z = v.z(o), dir: P3 = [d * 0.36, 0.12, 0.92], fc = ball.face(dir, v), D = ball.outline(v), i = d < 0 ? 0 : 1;
  let inner = '';
  if (fc > -0.3) {
    const c = ball.pt(dir), k = Math.max(0, fc), x = v.x(c), w = 17 * (0.3 + 0.7 * k), y = c[1] + 1, h = 16.5, ly = y - h + 2 * h * lid, dr = d * 5 * k, white = poly(oval(x, y, w, h, 60));
    // (the lid's own shade on the eye goes no lower than a lid that is half down)
    const seen = (look: number) => { const ix = x + look * 7 * k, iris = poly(oval(ix, y + 3, w * 0.62, 11.5, 40)); return inside(D, fill(white, '#FFF8EA') + inside(white, fill(iris, '#7A4527') + fill(poly(oval(ix, y + 3, w * 0.4, 8, 36)), '#2A1414') + fill(poly(oval(ix - w * 0.26, y - 1.5 + 4, 3.4 * k, 3.6, 24)), '#fff') + fill(`M${n(x - 40)},${n(y - 44)}H${n(x + 40)}V${n(ly - 4 + dr * 2)}Q${n(x)},${n(ly + 14)} ${n(x - 40)},${n(ly - 4 - dr * 2)}Z`, SAND.sh, ' fill-opacity=".34"'))); };
    const drop = inside(D, mass([`M${n(x - 44)},${n(y - 44)}H${n(x + 44)}V${n(ly - 9 + dr * 2.4)}Q${n(x)},${n(ly + 9.5)} ${n(x - 44)},${n(ly - 9 - dr * 2.4)}Z`], { ...SAND, c: '#DDA25C' }, { dx: -99, dy: 0, lit: [shift(D, -7, -4)] }));
    // the upper lid's line, heavy in the middle
    const rim = fill(leaf(soften([[x - w * 1.12, ly - 4.4 - dr], [x, ly + 2.4], [x + w * 1.12, ly - 4.4 + dr]], 10), 7.4, true), INK);
    if (rig) { LOOKS.forEach((q, j) => { rig[`look${i}${j}`] = seen(q); }); rig[`rim${i}`] = rim; }
    inner = seen(look) + drop + (v.s * d < 0.2 ? rim : inside(D, rim));
  }
  const all = mass([D], SAND, { dx: -8, dy: -7 });
  if (rig) rig[`ball${i}`] = all;
  return [z, all + inner];
}
/** Where its eyes look, one drawing each: an eye does not glide, it jumps. */
export const LOOKS = [-0.95, -0.35, 0.3, 1];
function noseband(e: Egg, v: View): string {
  const run: P2[] = [];
  for (let a = -110; a <= 110; a += 6) { const t = (a * Math.PI) / 180, q: P3 = [Math.sin(t), -Math.cos(t), 0.3]; if (e.face(q, v) > -0.25) { const p = e.pt(q, 1.03); run.push([v.x(p), p[1]]); } }
  return run.length > 2 ? line(curve(run), RED.c, 10) : '';
}
function tassel(v: View, d: number): string {
  const th = d * 72.5, y = 8, fc = HOOD.face(th, y, v);
  if (fc < 0.1) return '';
  const p = HOOD.pt(th, y, 3), x = v.x(p), w = 9 * Math.min(1, 0.5 + fc * 0.6);
  return mass([curve([[x - w * 0.5, y + 3], [x + w * 0.5, y + 3], [x + w * 1.05, y + 17], [x + w * 1.15, y + 34], [x + w * 0.55, y + 31], [x + w * 0.1, y + 37], [x - w * 0.5, y + 32], [x - w * 1.12, y + 34], [x - w * 1.05, y + 17]], true)], RED, { dx: -5, dy: -1.4 }) + mass([poly(oval(x, y, w, 9, 40))], GOLD, { dx: -3, dy: -3 });
}

/** How he stands: the belly out, the shoulders back, the chin up. He holds out the leaves; the camel looks the other way. */
export const SUIT_STANCE: { deg: number; pose: SuitPose } = { deg: -54, pose: {
  still: true, xp: 'happy', post: { hip: -16, chest: 6, hips: 0.12, shoulders: -0.12 },
  arms: [{ s: [-34, 80, 0], e: [-80, 98, 28], h: [-117, 48, 63] }, { s: [34, 75, 0], e: [94, 90, -50], h: [49, 116, -36], ang: 3.05 }], branch: -74,
  legs: [[[-19, 140, 2], [-28, 167, 15], [-30, 199, 0]], [[21, 140, 0], [40, 167, 17], [48, 200, -14]]], feet: [{ yaw: 6 }, { yaw: 48 }],
  head: { x: 4, turn: 20, tilt: 8, gaze: [-0.4, -0.35] }, lid: 0.56, look: 1, ground: true,
} };
