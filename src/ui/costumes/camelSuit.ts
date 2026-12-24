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
import { gripHand, hipHand } from './hands';

const SAND: Tone = { c: '#F4C077', sh: '#B24A1E', op: 0.38, hi: '#FFDC9E' }, CREAM: Tone = { c: '#FCE6BE', sh: '#C46A36', op: 0.38, hi: '#FFF8E6' };
const WOOL: Tone = { c: '#8E4B2A', sh: '#401712', op: 0.5, hi: '#B4693A' }, HOOF: Tone = { c: '#6E3A2A', sh: '#2A0F12', op: 0.5, hi: '#8F5038' };
const RED: Tone = { c: '#DB3B47', sh: '#690B38', op: 0.44, hi: '#F2656A' }, WARM: P3 = [0.85, 0.69, 0.6], INK = '#33191A', LINING = '#5A2420', MILK = '#FFF3DC';

const GOLD: Tone = { ...OLD_GOLD, hi: '#FFD766' };
export interface SuitPose extends StandPose {
  xp?: Xp; arms: [Limb, Limb];
  /** Hip, knee and ankle of each leg (his right, his left), and each foot: how far its toes turn out, its heel's lift. */
  legs: [[P3, P3, P3], [P3, P3, P3]]; feet?: [{ yaw: number; heel?: number }, { yaw: number; heel?: number }];
  lid?: number; look?: number; tail?: P3[]; head?: HeadPose; branch?: number;
}

const n = (x: number) => Math.round(x * 100) / 100;
const TORSO = new Lathe([[48, 24, 23], [62, 34, 31, 0, 0], [82, 39, 35, 0, 1], [101, 37, 35, 0, 4], [118, 43, 43, 0, 9], [132, 45, 45, 0, 8], [145, 39, 38, 0, 4], [154, 24, 24, 0, 1], [158, 0, 0]]);
const HOOD = new Lathe([[-105, 0, 0, 0, -8], [-99, 36, 35, 0, -8], [-80, 61, 61, 0, -7], [-50, 74, 75, 0, -5], [-12, 77, 76, 0, -3], [24, 74, 68, 0, 1], [48, 63, 56, 0, 5], [65, 52, 46, 0, 5], [71, 44, 39, 0, 4], [74, 24, 21, 0, 4]]);
const COLLAR = new Lathe([[52, 40, 38, 0, 3], [62, 51, 48, 0, 3], [76, 54, 51, 0, 2], [98, 50, 48, 0, 2]]);

/** Fur in big plain points, each a little to one side. */
const fur = (m: number, y: number, len: number, deg: number, from = 0): Edge => Object.assign((th: number) => {
  const q = ((((th + from) % 360) + 360) % 360) / 360 * m, i = Math.floor(q), t = 1 - (q - i);
  return y + len * (i % 2 ? 0.7 : 1) * (t < 0.6 ? (t / 0.6) ** 0.85 : ((1 - t) / 0.4) ** 0.85) * (0.3 + 0.7 * Math.abs(Math.cos(((th + deg) * Math.PI) / 180)));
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
    if (!i && o.branch !== undefined) {
      const at: P2 = [W[0] + ux * 23, W[1] + uy * 23], h = gripHand(at, Math.atan2(uy, ux), (o.branch * Math.PI) / 180, f.skin, 1.06);
      over = h.back + branchArt(at, o.branch) + h.front; H = h.d;
    } else { const a = l.ang ?? Math.atan2(uy, ux), at: P2 = [W[0] + ux * 9 + Math.cos(a) * 10, W[1] + uy * 9 + Math.sin(a) * 10], h = hipHand(at, a, f.skin, l.h[0] > 0 ? -1 : 1, 1.02); over = h.front; H = h.d; }
    if (s.open > -0.1) over += wool; else { under = over; over = wool; }
    return { ...s, hole: '', d0: i, under, over, top: !!l.over, all: [...(s.far ? [s.fore] : s.front), cuff, ...H], cuff, H, front: s.far ? [s.fore, cuff, ...H] : [] };
  }).sort((p, q) => p.z - q.z);
  const cast = (x: number, y: number) => A.filter((a) => !a.behind).flatMap((a) => a.all.map((d) => shift(d, x, y)));
  // ---- the legs: hip, knee, ankle; the thigh full, the shin slim, the knee's own bare pad
  const L = o.legs.map((j, i) => {
    const [h, k, a] = j, mid = (p: P3, q: P3, t: number) => p.map((x, m) => x + (q[m] - x) * t) as P3;
    const D = tube([h, mid(h, k, 0.55), k, mid(k, a, 0.5), a], [21, 20, 16.5, 14, 12.5], v);
    return { i, D, z: (v.z(k) + v.z(a)) / 2, a };
  }).sort((p, q) => p.z - q.z);
  const collarD = COLLAR.outline(v, undefined, fur(9, 78, 21, deg, 8));
  const torso = TORSO.outline(v), girthY = (th: number) => 106 - 12 * (1 - Math.cos((th * Math.PI) / 180)) / 2 * 1.6;
  const belly = TORSO.patch(soften([[-44, 52], [-46, 84], [-46, 104], [-62, 122], [-58, 138], [-24, 150], [24, 150], [58, 138], [62, 122], [46, 104], [46, 84], [44, 52]], 6), v);
  const feet = L.map((g) => footOf(g.i, g.a, o.feet?.[g.i] ?? { yaw: 10 }, v, deg));
  const leg = (g: (typeof L)[number], q: number) => {
    const near = q === 1, j = o.legs[g.i], K = v.at(j[1]), H = v.at(j[0]), an = v.at(j[2]), dx = an[0] - K[0], side = Math.sign(-dx || 1);
    // (the cloth pinched at the back of the knee)
    const pinch = [[1, 0.5]].map(([y, w]) => leaf(soften([[K[0] - side * 17, K[1] + y], [K[0] - side * 7, K[1] + y + 1.5], [K[0] + side * w * 4, K[1] + y - 1]], 7), 4.6));
    return mass([g.D], SAND, { dx: -10, dy: -6, cast: [shift(torso, 3, near ? 5 : 9), ...(near ? [] : [shift(L[1].D, -7, 4)]), ...pinch], lit: near ? [poly(oval(H[0], H[1], 24, 20))] : [] }) + feet[q].svg;
  };
  // ---- the hump and its saddle
  const hump = new Egg([0, 66, -84], [46, 56, 50], -20), humpSvg = saddle(hump, v);
  // ---- the tail, flung up behind him
  const tail = o.tail ?? [[0, 138, -34], [0, 166, -66], [0, 180, -112], [0, 162, -148]] as P3[], E = tail[tail.length - 1], tp = (x: number, y: number, z: number): P3 => [E[0] + x, E[1] + y, E[2] + z];
  const tailSvg = mass([tube(tail, [8.5, 6.6, 5.6, 5], v)], SAND, { dx: -3, dy: -2 }) + mass([brush(v, [tp(0, 8, 12), tp(0, 0, -4), tp(0, -16, -12), tp(0, -44, 4)], 12), brush(v, [tp(0, 8, 12), tp(0, 4, -6), tp(0, -6, -24), tp(0, -28, -36)], 12.4), poly(oval(...v.at(tp(0, -11, -14)), 7, 7, 24))], WOOL, { dx: -6, dy: -3 });
  // ---- together
  const h = hoodOf(f, hv, o), under = headShade(f, v, o, 4, 13), body = [torso, ...L.map((g) => g.D)];
  const girth = TORSO.ring(girthY, v), row = (q: number) => Array.from({ length: 41 }, (_, i): P2 => { const t = -deg - 90 + i * 4.5; return [t, girthY(t) + q]; }), strapShade = TORSO.patch([...row(4), ...row(10).reverse()], v), strap = line(girth, RED.c, 11);
  const bt = 24, bp = v.at(TORSO.pt(bt, girthY(bt), 1)), fb = Math.max(0.45, TORSO.face(bt, girthY(bt), v));
  const buckle = mass([poly(oval(bp[0], bp[1], 11.5 * fb, 12, 40))], GOLD, { dx: -3, dy: -3 }) + fill(poly(Array.from({ length: 16 }, (_, i): P2 => { const t = (i / 16) * 2 * Math.PI, q = i % 2 ? 4.6 : 7; return [bp[0] + q * fb * Math.sin(t), bp[1] - q * Math.cos(t)]; })), '#FFDE83');
  const torsoSvg = mass([torso], SAND, { dx: -15, dy: -7, cast: [shift(collarD, 5, 9), strapShade, ...cast(5, 7)], inner: mass([belly], CREAM, { dx: 0, dy: 0 }), over: strap, dusk: WARM });
  const arm = (a: (typeof A)[0], svg = a.svg) => a.under + svg + a.over;
  let s = tailSvg + humpSvg + A.filter((a) => a.far || a.behind).map((a) => arm(a)).join('') + L.map((g, q) => leg(g, q)).join('') + torsoSvg + buckle, over = '';
  for (const a of A) if (!a.behind || !a.far) { s += a.far ? arm(a, behindBody(a, body)) : arm(a); if (a.top) over += arm(a, both([a.fore], a.svg)); }
  s += mass([collarD], WOOL, { dx: -99, dy: 0, lit: [shift(COLLAR.outline(v), -24, 6)], cast: [under] });
  return posed(f, v, o, '', s, '', `${h.back}${h.front}`, over);
}

/** A camel's foot: two broad toes with a pale nail each, a roll of wool over the ankle. */
function footOf(i: number, a: P3, q: { yaw: number; heel?: number }, v: View, deg: number): { svg: string } {
  const d = i ? 1 : -1, yaw = d * q.yaw, c = Math.cos((yaw * Math.PI) / 180), s = Math.sin((yaw * Math.PI) / 180), up = ((q.heel ?? 0) * Math.PI) / 180;
  // (its heel lifted, it turns about the toes)
  const P = (x: number, y: number, z: number): P3 => { const Z = z - 22, Y = y - 214, z1 = Z * Math.cos(up) + Y * Math.sin(up) + 22, y1 = 214 + Z * Math.sin(up) + Y * Math.cos(up); return [a[0] + x * c + z1 * s, y1, a[2] - x * s + z1 * c]; };
  const lift = P(0, 200, 0)[1] - 200;
  const toe = [-1, 1].map((k) => new Egg(P(k * 9.5, 205, 16), [12.4, 11.2, 22], -(q.heel ?? 0), yaw + k * 8)).sort((p, r) => v.z(p.o) - v.z(r.o)), heel = new Egg(P(0, 205, -3), [16, 11.2, 16]);
  
  const roll = new Lathe([[174 + lift, 0, 0, a[0], a[2]], [175.5 + lift, 10, 10, a[0], a[2]], [181 + lift, 17, 17, a[0], a[2]], [191 + lift, 20, 20, a[0], a[2]], [208 + lift, 18, 18, a[0], a[2]]]), D = roll.outline(v, undefined, fur(8, 191 + lift, 10, deg, i ? 20 : 46));
  const flat = `M-260,0H260V${n(215 + a[1] - 200)}H-260Z`;
  return { svg: inside(flat, mass([heel.outline(v), ...toe.map((e) => e.outline(v))], HOOF, { dx: -6, dy: -2.4, cast: [shift(D, 2, 4), v.c > 0.2 ? leaf(soften([v.at(P(0, 214, 34)), v.at(P(0, 204, 34)), v.at(P(0, 197, 24))], 6), 4) : ''] })) + mass([D], WOOL, { dx: -99, dy: 0, lit: [shift(roll.outline(v, undefined, 216), -11, 0)] }) };
}

/** A leafy branch of acacia held at `at`: a bent stem, big leaves each with its dark half. */
export function branchArt(at: P2, a: number): string {
  const G: Tone = { c: '#5FBF4A', sh: '#15603A', op: 0.62 }, r = (a * Math.PI) / 180, T = (u: number, w: number): P2 => [at[0] + u * Math.cos(r) - w * Math.sin(r), at[1] + u * Math.sin(r) + w * Math.cos(r)], bend = (u: number) => -0.0028 * u * u;
  const lf = (u: number, q: number, L: number, w: number) => { const S = (x: number, y: number): P2 => { const c = Math.cos(q), n1 = Math.sin(q); return T(u + x * c - y * n1, bend(u) + x * n1 + y * c); }; return { d: curve([S(0, 0), S(L * 0.26, -w), S(L * 0.62, -w * 0.84), S(L, 0), S(L * 0.62, w * 0.84), S(L * 0.26, w), S(0, 0)]) + 'Z', dark: poly([S(0, 0), S(L, 0), S(L * 0.62, w * 1.3), S(L * 0.28, w * 1.5)]) }; };
  const P = Array.from({ length: 16 }, (_, i) => T(-27 + i * 6.2, bend(-27 + i * 6.2))), stem = fill(rope(P, P.map((_, i) => 3.2 - i * 0.12)), '#6B3A22');
  return stem + [lf(30, 1.0, 25, 8.5), lf(32, -1.0, 25, 8.5), lf(47, 0.72, 25, 8.5), lf(49, -0.9, 25, 8.5), lf(62, -0.12, 29, 9.5)].map((q) => mass([q.d], G, { dx: 0, dy: 0, cast: [q.dark] })).join('');
}

/** The woven cloth over the hump: red, one broad cream band, a gold edge, a few big tassels. */
function saddle(h: Egg, v: View): string {
  const at = (th: number, lat: number): P3 => { const c = Math.cos(lat), t = (th * Math.PI) / 180; return [c * Math.sin(t), -Math.sin(lat), c * Math.cos(t)]; };
  const ring = (lat: number) => { let d = '', run: P2[] = []; for (let t = -180; t <= 180; t += 6) { const q = at(t, lat); if (h.face(q, v) > 0.02) run.push(v.at(h.pt(q, 1.025))); else { if (run.length > 1) d += curve(run); run = []; } } return d + (run.length > 1 ? curve(run) : ''); };
  const low = -0.42, out = h.outline(v, 1.4);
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
  return mass([h.outline(v)], SAND, { dx: -14, dy: -8, cast: [h.outline(v)] }) + tassels + inside(cut, mass([out], RED, { dx: -14, dy: -8, over: woven, dusk: WARM }));
}

/** The camel's head worn as a hood. The opening is its mouth: the great upper lip hangs over his brow, the lower one is under
 *  his chin; round it a thick rolled rim, inside it the dark. */
function hoodOf(f: Fig, v: View, o: SuitPose): { back: string; front: string } {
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
  const back = v.s * 9, shade = [fill(HD, 'none'), ''].join('');
  const face = `<g transform="translate(${n(back)} 3)">${headOf(f, v.deg, o.xp, o.head)}</g>`, at = shift(HEAD_D, back, 3);
  const gloom = inside(at, `<path fill-rule="evenodd" d="M-260,-260H260V260H-260Z${shift(hole, 14, 23)}" fill="#8E2C2C" fill-opacity=".42"/>`);
  let s = (v.c > 0 ? crest : '') + shade + ears.filter((e) => e[0] < -6).map((e) => e[1]).join('');
  s += inside(hole, fill(HD, LINING) + inside(shift(at, -Math.sign(v.s) * 2.5, 0), face + gloom));
  s += mass([HD], SAND, { dx: -26, dy: -10, cut: hole, cast: [shift(lipD.join(''), 9, 13), shift(bridge.outline(v), 9, 11)], over: strapP, dusk: WARM })
    + mass([roll], { ...SAND, c: '#FFD596', hi: '#FFEBC4' }, { dx: -5, dy: -5, cut: hole, cast: [shift(lipD[0], 6, 13), shift(lipD[1], 6, 13)] }) + rings;
  s += ears.filter((e) => e[0] >= -6).map((e) => e[1]).join('');
  const parts: [number, string][] = [[v.z([0, 0, 0]), tuft], ...eyes, [v.z([0, 0, 50]) + 40, muzzle], [v.z([0, 0, 60]) + 42, foreSvg]];
  return { back: s, front: jawSvg + tassels(v) + stack(parts) };
}
function eye(v: View, d: number, lid: number, look: number): [number, string] {
  const o: P3 = [d * 53, -88, 22], ball = new Egg(o, [23, 23, 23]), z = v.z(o), dir: P3 = [d * 0.36, 0.12, 0.92], fc = ball.face(dir, v), D = ball.outline(v);
  let inner = '';
  if (fc > -0.3) {
    const c = ball.pt(dir), k = Math.max(0, fc), x = v.x(c), w = 17 * (0.3 + 0.7 * k), y = c[1] + 1, h = 16.5, ly = y - h + 2 * h * lid, white = poly(oval(x, y, w, h, 60));
    const ix = x + look * 7 * k, iris = poly(oval(ix, y + 3, w * 0.62, 11.5, 40));
    inner = inside(D, fill(white, '#FFF8EA') + inside(white, fill(iris, '#7A4527') + fill(poly(oval(ix, y + 3, w * 0.4, 8, 36)), '#2A1414') + fill(poly(oval(ix - w * 0.26, y - 1.5 + 4, 3.4 * k, 3.6, 24)), '#fff') + fill(`M${n(x - 40)},${n(y - 44)}H${n(x + 40)}V${n(ly - 4)}Q${n(x)},${n(ly + 14)} ${n(x - 40)},${n(ly - 4)}Z`, SAND.sh, ' fill-opacity=".34"'))
      + mass([`M${n(x - 44)},${n(y - 44)}H${n(x + 44)}V${n(ly - 9)}Q${n(x)},${n(ly + 9.5)} ${n(x - 44)},${n(ly - 9)}Z`], { ...SAND, c: '#DDA25C' }, { dx: -99, dy: 0, lit: [shift(D, -7, -4)] }));
    // the upper lid's line, thick in the middle, and its lashes
    const lashes = soften([[x - w * 1.12, ly - 4.4], [x, ly + 2.4], [x + w * 1.12, ly - 4.4]], 10);
    inner += v.s * d < 0.2 ? fill(leaf(lashes, 7.4, true), INK) : inside(D, fill(leaf(lashes, 7.4, true), INK));
    if (fc > 0.1 && v.s * d < 0.2) inner += [[0.8, -2.6, 1.28, -1.6, 1.72, -8.5], [0.5, 0, 1.02, 3.4, 1.46, 0.6]].map(([a, p, b, q, c1, e]) => fill(leaf(soften([[x + d * w * a, ly + p], [x + d * w * b, ly + q], [x + d * w * c1, ly + e]], 9), 6.4), INK)).join('');
  }
  return [z, mass([D], SAND, { dx: -8, dy: -7 }) + inner];
}
function noseband(e: Egg, v: View): string {
  const run: P2[] = [];
  for (let a = -110; a <= 110; a += 6) { const t = (a * Math.PI) / 180, q: P3 = [Math.sin(t), -Math.cos(t), 0.3]; if (e.face(q, v) > -0.25) { const p = e.pt(q, 1.03); run.push([v.x(p), p[1]]); } }
  return run.length > 2 ? line(curve(run), RED.c, 10) : '';
}
function tassels(v: View): string {
  return [-1, 1].map((d) => {
    const th = d * 72.5, y = 8, fc = HOOD.face(th, y, v);
    if (fc < 0.1) return '';
    const p = HOOD.pt(th, y, 3), x = v.x(p), w = 9 * Math.min(1, 0.5 + fc * 0.6);
    return mass([curve([[x - w * 0.5, y + 3], [x + w * 0.5, y + 3], [x + w * 1.05, y + 17], [x + w * 1.15, y + 34], [x + w * 0.55, y + 31], [x + w * 0.1, y + 37], [x - w * 0.5, y + 32], [x - w * 1.12, y + 34], [x - w * 1.05, y + 17]], true)], RED, { dx: -5, dy: -1.4 }) + mass([poly(oval(x, y, w, 9, 40))], GOLD, { dx: -3, dy: -3 });
  }).join('');
}

/** How he stands: the belly out, the shoulders back, the chin up. He holds out the leaves; the camel looks the other way. */
export const SUIT_STANCE: { deg: number; pose: SuitPose } = { deg: -54, pose: {
  still: true, xp: 'happy', post: { hip: -16, chest: 6, hips: 0.12, shoulders: -0.12 },
  arms: [{ s: [-34, 80, 0], e: [-76, 92, 18], h: [-108, 40, 54] }, { s: [34, 80, 0], e: [86, 107, -34], h: [62, 134, 2], ang: 2.85 }], branch: -68,
  legs: [[[-18, 140, 2], [-26, 168, 12], [-28, 199, 2]], [[20, 142, 0], [36, 170, 8], [46, 200, -12]]], feet: [{ yaw: 6 }, { yaw: 48 }],
  head: { x: 4, turn: 20, tilt: 8, gaze: [-0.4, -0.35] }, lid: 0.5, look: 1,
} };
