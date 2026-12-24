// The Camel (rare): a whole suit, not a robe with a hat. The hood is the camel's own head, unimpressed under its heavy
// lids, and the wearer looks out from under its big split lip; two legs on two-toed feet, a hump with its woven saddle
// cloth, a rope tail. Its joke: he smiles, the camel does not.
import { Egg, Lathe, View, curve, fill, inside, leaf, line, mass, oval, poly, rope, shift, soften, stack, tube, both, type Edge, type P2, type P3, type Tone } from '../costume3d';
import { GOLD, HEAD_D, behindBody, bodyFit, handOf, headOf, headShade, holdHand, posed, sleeve, type Fig, type HeadPose, type Limb, type Sleeve, type StandPose, type Xp } from './common';

const SAND: Tone = { c: '#EDBE79', sh: '#B0571F', op: 0.36 }, MUZ: Tone = { c: '#F9E2B8', sh: '#C0702E', op: 0.34 };
const BELLY: Tone = { c: '#FBEBCB', sh: '#C0702E', op: 0.32 }, WOOL: Tone = { c: '#A8692F', sh: '#5A240F', op: 0.46 }, HOOF: Tone = { c: '#7D4F33', sh: '#35140B', op: 0.45 };
const RED: Tone = { c: '#D63F47', sh: '#6B0F38', op: 0.42 }, CREAM = '#FFF3DC', INK = '#3A2320';
const LINING = '#8A4A2C', LIP = '#C4705A';

export interface CamelPose extends StandPose {
  xp?: Xp; arms?: [Limb, Limb];
  /** The camel's lids: 0 open, 1 shut; `chew` moves its lip sideways (-1..1), `lip` lifts it (0..1). */
  lid?: number; chew?: number; lip?: number; look?: number; ear?: number;
  /** The tail's swing (-1..1) and the hump's wobble (units). */
  tail?: number; hump?: number;
  /** Its lips blown out, one after the other (-1..1); the tassels' swing (-1..1). */
  flap?: number; tass?: number;
  /** The green twig between its lips: how far it is swung up or down (degrees); none when left out. */
  twig?: number;
  /** A leafy branch in his right hand: the way it points (degrees on the screen, -90 up). */
  branch?: number;
  /** The body's height against its rest, pressed or stretched from the soles; the head's own place, tilt and turn on it. */
  sq?: number; head?: HeadPose;
  /** Each foot moved from where it stands (his right, his left), and how far its toes turn out (degrees). */
  feet?: [P3, P3]; toes?: [number, number];
  /** Drawn for cutting (camelAlive.ts): every piece that moves by itself in a group of its own, `data-l` its name and
   *  `data-o` the place it turns about. The picture is the same.
   *  'face': only his face in the hood, for another look on it. */
  cut?: boolean | 'face' | 'rig';
}
/** A piece that moves by itself, named for the cut. */
const piece = (on: CamelPose['cut'], k: string, svg: string, at?: P2) => (on && svg ? `<g data-l="${k}"${at ? ` data-o="${at.map((q) => Math.round(q * 100) / 100).join(',')}"` : ''}>${svg}</g>` : svg);
export const CAMEL_REST: [Limb, Limb] = [
  { s: [-44, 88, 0], e: [-77, 118, -2], h: [-84, 158, 16] },
  { s: [44, 88, 0], e: [77, 118, -2], h: [84, 158, 16] },
];

const BODY = new Lathe([[52, 38, 34], [74, 52, 46], [98, 60, 54], [122, 67, 60], [142, 69, 61], [157, 62, 55], [167, 48, 43], [174, 28, 26], [178, 0, 0]]);
const legOf = (d: number, [x, y, z]: P3) => new Lathe(([[126, 30, 38, d * 39, 0], [148, 36, 41, d * 37, 0], [165, 35, 36, d * 38.5, 0], [178, 28, 29, d * 41, 0], [186, 24, 24, d * 42, 1], [191, 22, 22, d * 42, 2]] as [number, number, number, number, number][])
  .map(([h, a, b, X, Z]) => { const k = Math.min(1, Math.max(0, (h - 130) / 56)); return [h + y * k, a, b, X + x * k, Z + z * k]; }));
const HOOD = new Lathe([[-90, 0, 0], [-85, 30, 30, 0, -2], [-70, 52, 52, 0, -2], [-44, 64, 62, 0, -1], [-10, 66, 62], [20, 63, 56, 0, 4], [44, 55, 47, 0, 8], [66, 48, 42, 0, 6]]);
/** The ruff of wool round the neck. */
const RUFF = new Lathe([[38, 47, 46, 0, 3], [50, 60, 56, 0, 3], [66, 69, 62, 0, 2], [84, 70, 62], [110, 66, 58]]);
/** One curl of wool along an edge (t 0..1 across it, the tip at `c`): full on its way out, hollow on its way back. */
const curl = (t: number, c = 0.68) => (t < c ? Math.sin(((t / c) * Math.PI) / 2) ** 0.85 : ((1 - t) / (1 - c)) ** 1.25);
/** An edge of wool: `m` curls round a body, sweeping out from the middle to both sides, every other one shorter, valleys
 *  at height y. Towards the edges of the view (`deg`) they are shorter: seen from the side a long one would be a thread. */
const locks = (m: number, y: number, len: number, deg: number, from = 0): Edge => Object.assign((th: number) => {
  const T = ((th + from + 540) % 360) - 180, q = (Math.abs(T) / 360) * m, i = Math.floor(q);
  return y + len * (i % 2 ? 0.76 : 1) * curl(q - i) * (0.1 + 0.9 * Math.abs(Math.cos(((th + deg) * Math.PI) / 180)));
}, { fine: 220 });
/** One lock of wool in space: thick, then running out to a tip. */
const lock = (v: View, pts: P3[], w: number) => { const P = soften(pts.map((p) => v.at(p)), 9), m = P.length - 1; return rope(P, P.map((_, i) => { const t = i / m; return Math.max(0.4, w * (0.84 + 0.32 * Math.min(1, t * 2.4)) * (1 - t ** 2.3)); })); };

export function camel(f: Fig, deg: number, o: CamelPose = {}): string {
  const v = new View(deg, o.post), hv = new View(deg + (o.head?.turn ?? 0)), front = v.c;
  const G = (k: string, svg: string, at?: P2) => piece(o.cut, k, svg, at);
  const chew = (o.chew ?? 0) * 9, lift = (o.lip ?? 0) * 7, foot = o.feet ?? [[0, 0, 0], [0, 0, 0]] as [P3, P3], toe = o.toes ?? [9, 9];
  if (o.cut === 'face') return posed(f, v, o, '', '', '', hoodOf(f, hv, o, chew, lift).back);
  // ---- his arms first: the suit's own cloth from under the ruff to the wrist, one line, ending in wool
  const A = (o.arms ?? CAMEL_REST).map((l, i) => {
    const d = i ? 1 : -1, s0 = v.at(l.s), s = sleeve(v, d, l, SAND, { w: [24, 21.5, 16.5], hand: 17, lit: [poly(oval(s0[0], s0[1] - 4, 25, 25, 28))] });
    const w = woolHand(v, f, d, l, s, i ? undefined : o.branch, o.cut);
    return { ...s, hole: '', front: s.far ? [s.fore, ...w.d] : [], under: w.under, over: w.over, top: !!l.over, all: [...(s.far ? [s.fore] : s.front), ...w.d], near: !s.far, d, k: `arm${i}`, joint: s0, d0: i };
  }).sort((p, q) => p.z - q.z);
  // ('rig': for the skeleton. Every piece whole and by itself, nothing hidden or shaded by another that will move)
  const rig = o.cut === 'rig', cast = (x: number, y: number) => (rig ? [] : A).filter((a) => !a.behind).flatMap((a) => a.all.map((d) => shift(d, x, y)));
  // ---- the body and legs, one mass
  const legL = [-1, 1].map((d, i) => legOf(d, foot[i])), legs = legL.map((l) => l.outline(v)), body = BODY.outline(v);
  const bib = BODY.patch(soften([[-34, 60], [-43, 84], [-47, 112], [-44, 138], [-30, 155], [0, 161], [30, 155], [44, 138], [47, 112], [43, 84], [34, 60]], 6), v);
  // (folds where the cloth is pinched: at the top of each leg)
  const folds = [[-72, 146, -50, 158, -30, 164], [72, 146, 50, 158, 30, 164]].map(([a, y0, b, y1, c, y2]) => BODY.fold([[a, y0], [b, y1], [c, y2]], v, 5)).filter((_, i) => BODY.face(i ? 52 : -52, 158, v) > 0.35);
  // ---- the feet: two broad toes, the wool of the leg falling over them in locks
  const feet = [-1, 1].map((d, i) => {
    const [X, Y, Z] = foot[i], yaw = d * toe[i], c = Math.cos((yaw * Math.PI) / 180), q = Math.sin((yaw * Math.PI) / 180), P = (x: number, y: number, z: number): P3 => [d * 42 + X + x * c + z * q, y + Y, 3 + Z - x * q + z * c];
    const toes = [-1, 1].map((k) => new Egg(P(k * 12, 204.5, 10), [16.5, 12.5, 28], Math.min(34, -Y * 1.3), yaw + k * 9)).sort((a, b) => v.z(a.o) - v.z(b.o));
    const heel = new Egg(P(0, 202.5, -3), [25, 14, 24]), spat = new Lathe([[176 + Y, 28, 29, d * 41.6 + X, 1 + Z], [190 + Y, 31, 31, d * 42 + X, 2 + Z], [204 + Y, 31, 32, d * 42 + X, 3 + Z], [214 + Y, 29, 30, d * 42 + X, 3 + Z]]);
    const low = locks(8, 193 + Y, 13, deg), D = spat.outline(v, (th) => 180 + Y + 2.4 * Math.cos(((th + deg) * Math.PI) / 180), low);
    return { i, at: v.at(P(0, 214, 24)), z: v.z([d * 43 + X, 0, 6 + Z]), D, svg: mass([heel.outline(v), ...toes.map((e) => e.outline(v))], HOOF, { dx: -3.4, dy: -4, cast: [shift(D, 1, 4), v.c > 0.3 ? leaf(soften([v.at(P(0, 213, 33)), v.at(P(0, 205, 33)), v.at(P(0, 199, 26))]), 3.6) : ''] }) + mass([D], WOOL, { dx: -99, dy: 0, lit: [shift(spat.outline(v), -9, 0)], cast: [-90, 0, 90].map((t) => spat.fold([[t, 194 + Y], [t, 188 + Y], [t + 3, 183 + Y]], v, 4)) }) };
  }).sort((a, b) => a.z - b.z);
  // ---- the hump and its saddle cloth
  const hw = o.hump ?? 0, hump = new Egg([0, 88 - hw, -62 + hw * 0.4], [46, 56 + hw, 44], -14), humpNear = v.z([0, 0, -52]) >= 6;
  const humpSvg = saddle(hump, v);
  // ---- the tail, a rope of cloth with three locks at its end
  const tw = (o.tail ?? 0) * 16, tail: P3[] = [[0, 146, -46], [34, 163 - tw * 0.2, -78], [80 + tw * 0.4, 152 - tw * 0.6, -86], [100 + tw * 0.5, 118 - tw, -74]];
  const T = tail[3], tip = (x: number, y: number, z: number): P3 => [T[0] + x, T[1] + y, T[2] + z];
  const tailSvg = mass([tube(tail, [10, 8, 7, 6], v)], SAND, { dx: -2, dy: -3 }) + mass([lock(v, [tip(-1, 6, 0), tip(8, -10, 1), tip(10, -26, 0), tip(-3, -50, 0)], 13), lock(v, [tip(2, 4, 0), tip(18, -6, 2), tip(25, -20, 0), tip(17, -40, 0)], 10.5), lock(v, [tip(-2, 4, 0), tip(-7, -6, 0), tip(-11, -15, 0), tip(-24, -24, 0)], 9)], WOOL, { dx: -5, dy: -2 });
  const tailZ = v.z([20, 0, -66]);
  // ---- the ruff: two rows of big locks, the upper one lying over the lower
  const up = locks(10, 0, 9, deg, 18), ruffTop: Edge = (th) => { const m = Math.max(0, Math.cos((th * Math.PI) / 180)) ** 2.5; return 50 - up(th) * (1 - m) + 13 * m; };
  ruffTop.fine = 160;
  const lowD = RUFF.outline(v, ruffTop, locks(10, 84, 27, deg, 180)), upD = RUFF.outline(v, ruffTop, locks(10, 64, 25, deg)), under = hv.c > 0.1 ? headShade(f, v, o, 2, 16) : '';
  // (one shade down the side away from the light, not one on every lock)
  const side = [shift(RUFF.outline(v), -11, 0)];
  const ruff = mass([lowD], WOOL, { dx: -99, dy: 0, lit: side, cast: [shift(upD, 2, 6)] })
    + mass([upD], { ...WOOL, c: '#BC7B3B' }, { dx: -99, dy: 0, lit: side, cast: [under, ...[0, 72, 144, 216, 288].map((t) => RUFF.fold([[t, 66], [t, 59], [t + (t > 180 ? -5 : 5), 52]], v, 4.6))] });
  // ---- together, the farthest first
  const h = hoodOf(f, hv, o, chew, lift), bodyParts = [body, ...legs], shade = [shift(lowD, 3, 8), ...cast(4, 6), ...cast(-3, 5)];
  // (cut, the hand that holds the branch is in pieces of its own: its palm, the branch, its fingers)
  const own = (a: (typeof A)[0]) => o.cut && !a.d0 && o.branch !== undefined;
  const arm = (a: (typeof A)[0], svg = a.svg) => (own(a) ? G(a.k, a.under + svg, a.joint) + a.over : G(a.k, a.under + svg + a.over, a.joint));
  const parts = (list: typeof A) => list.map((a) => arm(a)).join('');
  const tailG = G('tail', tailSvg, v.at(tail[0])), humpG = G('hump', humpSvg, v.at([0, 130, -52]));
  let s = tailZ < 0 ? tailG : '';
  if (!humpNear) s += humpG;
  s += parts(A.filter((a) => a.far || a.behind));
  const feetSvg = feet.map((q) => G(`foot${q.i}`, q.svg, q.at)).join('');
  s += G('torso', mass([...legs, body], SAND, { dx: -9, dy: -5, cast: [...shade, ...folds], lit: [poly(oval(...v.at([0, 180, 0]), 34, 18))], inner: mass([bib], BELLY, { dx: 0, dy: 0 }) })) + feetSvg;
  if (rig) {
    const leg = (i: number) => G(`leg${i}`, mass([legs[i]], SAND, { dx: -9, dy: -5, cast: [shift(body, 1, 7)] })), [far, near] = v.s < 0 ? [0, 1] : [1, 0];
    const arms = A.map((a) => G(`arm${a.d0}`, a.svg, a.joint) + (a.d0 ? G('hand1', a.under + a.over) : a.under + a.over)).join('');
    s = tailG + humpG + leg(far) + leg(near) + G('torso', mass([body], SAND, { dx: -9, dy: -5, cast: shade, inner: mass([bib], BELLY, { dx: 0, dy: 0 }) })) + feetSvg + arms;
    return posed(f, v, o, '', s, '', h.back, '', { far: h.far, mid: G('ruff', ruff), front: h.front });
  }
  if (tailZ >= 0 && !humpNear) s += tailG;
  let over = '';
  for (const a of A) if (!a.behind || !a.far) {
    // (cut, an arm drawn over the head is drawn there only: under it lies nothing but its shoulder)
    s += a.top && o.cut ? G(`${a.k}-up`, a.svg, a.joint) : a.far ? arm(a, behindBody(a, bodyParts)) : arm(a);
    if (a.top) over += arm(a, both([a.fore], a.svg));
  }
  if (humpNear) s += tailG + humpG;
  return posed(f, v, o, '', s, '', h.back, over, { far: h.far, mid: G('ruff', ruff), front: h.front });
}

/** The end of a sleeve: the hand, and the suit's wool falling over its wrist in three locks. With a `branch`, the hand holds it. */
function woolHand(v: View, f: Fig, d: number, l: Limb, s: Sleeve, branch?: number, cut?: CamelPose['cut']): { under: string; over: string; d: string[] } {
  const [ux, uy] = s.dir, W = s.wrist, T = (a: number, w: number): P2 => [W[0] + ux * a - uy * w, W[1] + uy * a + ux * w], c = 19.5, bulge = -s.open * c * 0.8;
  // (its upper edge a soft ring, its lower one the locks: pointed, bulging, the middle one the longest)
  const top = Array.from({ length: 11 }, (_, i): P2 => { const w = -c + (i / 10) * 2 * c; return T(-13 + (cut === 'rig' ? -7 : bulge) * (1 - (w / c) ** 2), w * (cut === 'rig' ? 0.88 : 0.95)); }), low: P2[] = [];
  const L: [number, number, boolean][] = [[0.3, 7, true], [0.4, 13, d > 0], [0.3, 7, false]]; let at = c;
  for (const [w, len, back] of L) { const b = at - w * 2 * c; for (let i = 0; i <= 14; i++) { const t = i / 14, x = at + (b - at) * t; low.push(T(7 + bulge * (1 - (x / c) ** 2) + len * curl(back ? 1 - t : t, 0.6) - 3 * Math.abs(x / c) ** 3, x)); } at = b; }
  const D = poly([...top, ...low]), wool = mass([D], { ...WOOL, c: '#BC7B3B' }, { dx: -4, dy: -2, cast: [0.4, -0.4].map((q) => tube2(T(9, q * c), T(1, q * c * 0.94), T(-8, q * c * 0.7))) });
  let hand: string, H: string[], grip = '';
  if (branch !== undefined) {
    const at2: P2 = [W[0] + ux * 17, W[1] + uy * 17], a = (branch * Math.PI) / 180, h = holdHand(at2, Math.atan2(uy, ux), a, f.skin);
    hand = piece(cut, 'palm', h.back) + piece(cut, 'branch', branchArt(at2, branch), at2); grip = h.front; H = h.d;
  } else { const h = handOf(v, f, d, l, s, BODY); hand = h.svg; H = h.d; }
  return s.open > -0.1 ? { under: '', over: hand + (cut === 'rig' && grip ? piece(cut, 'grip', grip) + piece(cut, 'wool0', wool) : grip ? piece(cut, 'grip', grip + wool) : wool), d: [D, ...H] } : { under: hand + grip, over: wool, d: [D, ...H] };
}
const tube2 = (a: P2, b: P2, c: P2) => { const p = soften([a, b, c]); const m = p.length - 1; return poly([...p.map(([x, y], i): P2 => { const [q, r] = [p[Math.max(0, i - 1)], p[Math.min(m, i + 1)]], l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1, w = 2 * (1 - i / m) ** 0.7; return [x - ((r[1] - q[1]) / l) * w, y + ((r[0] - q[0]) / l) * w]; }), ...p.map(([x, y], i): P2 => { const [q, r] = [p[Math.max(0, i - 1)], p[Math.min(m, i + 1)]], l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1, w = 2 * (1 - i / m) ** 0.7; return [x + ((r[1] - q[1]) / l) * w, y - ((r[0] - q[0]) / l) * w]; }).reverse()]); };
/** A leafy branch of acacia held at `at`: its stem runs both ways out of the hand, big leaves in pairs above it. */
export function branchArt(at: P2, a: number): string {
  const G: Tone = { c: '#5DB848', sh: '#1E6A3A', op: 0.6 }, r = (a * Math.PI) / 180, T = (u: number, w: number): P2 => [at[0] + u * Math.cos(r) - w * Math.sin(r), at[1] + u * Math.sin(r) + w * Math.cos(r)], bend = (u: number) => 0.0022 * u * u;
  const lf = (u: number, q: number, L: number, w: number) => { const S = (x: number, y: number): P2 => { const c = Math.cos(q), n1 = Math.sin(q); return T(u + x * c - y * n1, bend(u) + x * n1 + y * c); }; return { d: curve([S(0, 0), S(L * 0.28, -w), S(L * 0.62, -w * 0.86), S(L, 0), S(L * 0.62, w * 0.86), S(L * 0.28, w), S(0, 0)]) + 'Z', dark: poly([S(0, 0), S(L, 0), S(L * 0.62, w * 1.2), S(L * 0.28, w * 1.4)]) }; };
  const stem = line(poly(Array.from({ length: 12 }, (_, i) => T(-20 + i * 6.6, bend(-20 + i * 6.6))), false), '#7A4A24', 4.6);
  const leaves = [lf(22, 0.95, 21, 7), lf(24, -0.95, 21, 7), lf(36, 0.8, 21, 7), lf(38, -0.8, 21, 7), lf(50, 0.02, 24, 8)];
  return stem + leaves.map((q) => mass([q.d], G, { dx: 0, dy: 0, cast: [q.dark] })).join('');
}

const n = (x: number) => Math.round(x * 100) / 100;
const arc = (a: number, b: number, y: (t: number) => number, k = 12): P2[] => Array.from({ length: k + 1 }, (_, i) => { const t = i / k; return [a + (b - a) * t, y(t * 2 - 1)] as P2; });

/** The woven cloth over the hump: red, a cream and black band, tassels along its edge. */
function saddle(h: Egg, v: View): string {
  // (a ring round the hump at each latitude; the cloth hangs from the crown to the second)
  const at = (th: number, lat: number): P3 => { const c = Math.cos(lat), t = (th * Math.PI) / 180; return [c * Math.sin(t), -Math.sin(lat), c * Math.cos(t)]; };
  const ring = (lat: number) => { let d = '', run: P2[] = []; for (let t = -180; t <= 180; t += 6) { const q = at(t, lat); if (h.face(q, v) > 0.02) { run.push(v.at(h.pt(q, 1.012))); } else { if (run.length > 1) d += curve(run); run = []; } } return d + (run.length > 1 ? curve(run) : ''); };
  const low = -0.34;
  // the cloth's outline: the hump's own, down to its lower ring
  const out = h.outline(v, 2.5);
  let near: P2[] = [];
  for (let t = -180; t < 180; t += 5) { const q = at(t + v.deg * -1, low); const p = h.pt(q, 1.02); if (v.z(p) - v.z(h.o) >= -1) near.push(v.at(p)); }
  near = near.sort((a, b) => a[0] - b[0]);
  if (near.length < 2) return '';
  const cut = `M-260,-260H260V${n(near[near.length - 1][1])}L${near.slice().reverse().map((p) => `${n(p[0])},${n(p[1])}`).join('L')}L-260,${n(near[0][1])}Z`;
  const woven = line(ring(-0.17), GOLD.c, 3) + [0.12].map((q) => line(ring(q), INK, 17) + line(ring(q), CREAM, 12.6) + diamonds(h, v, at, q)).join('') + line(ring(0.42), GOLD.c, 3);
  let tassels = '';
  for (let t = -170; t < 190; t += 20) {
    const q = at(t, low), fc = h.face(q, v);
    if (fc < 0.06) continue;
    const [x, y0] = v.at(h.pt(q, 1.03)), w = 3.4 * Math.min(1, 0.45 + fc);
    tassels += fill(`M${n(x - w * 0.6)},${n(y0 - 1)}L${n(x + w * 0.6)},${n(y0 - 1)}L${n(x + w * 1.2)},${n(y0 + 12)}Q${n(x)},${n(y0 + 15)} ${n(x - w * 1.2)},${n(y0 + 12)}Z`, t % 40 === 10 || t % 40 === -30 ? GOLD.c : INK);
  }
  return mass([h.outline(v)], SAND, { dx: -5, dy: -5 }) + tassels + inside(cut, mass([out], RED, { dx: -5, dy: -5, inner: woven }));
}
function diamonds(h: Egg, v: View, at: (th: number, lat: number) => P3, la: number): string {
  let s = '';
  for (let t = -180; t < 180; t += 18) {
    const pt = (dt: number, dl: number): P2 => v.at(h.pt(at(t + dt, la + dl), 1.012));
    if (h.face(at(t, la), v) < 0.08) continue;
    s += fill(`M${[pt(-6, 0), pt(0, -0.09), pt(6, 0), pt(0, 0.09)].map((p) => `${n(p[0])},${n(p[1])}`).join('L')}Z`, RED.c);
  }
  return s;
}

/** The camel's head, worn as a hood: what goes under the woolly collar, and what hangs over it (the lip, the crest). */
function hoodOf(f: Fig, v: View, o: CamelPose, chew: number, lift: number): { far: string; back: string; front: string } {
  // The opening: the wearer's face from brow to chin (degrees round the hood, height).
  const open: P2[] = oval(0, 8, 45, 47.5, 120), rim = open.map(([x, y]) => { const r = HOOD.at(y); return [deg((x / r.a)), y] as P2; });
  const hole = HOOD.patch(rim, v), loop = rim.map(([t, y]) => { const p = HOOD.pt(t, y); return [v.x(p), y] as P2; });
  const shows = v.c > -0.35;
  // (its pieces, when it is cut)
  const G = (k: string, svg: string, at?: P2) => piece(o.cut, k, svg, at);
  // ears, small and set back, out to the sides
  const ear = [-1, 1].map((d) => {
    const flick = d > 0 ? (o.ear ?? 0) * 14 : 0, roll = d * -32 - d * flick, m: P3 = [d * (o.cut === 'rig' ? 61 : 66), -78 - flick * 0.5, -20];
    const e = new Egg(m, [19, 11.5, 9], 0, 0, roll), q = new Egg([m[0] + d, m[1], -14], [12, 6, 5], 0, 0, roll);
    return [v.z(m), G(d < 0 ? 'ear0' : 'ear1', (v.z(m) > 0 && o.cut !== 'rig' ? inside(HOOD.outline(v), fill(shift(e.outline(v), 4, 5), SAND.sh, ' fill-opacity=".3"')) : '') + mass([e.outline(v)], SAND, { dx: -3, dy: -3, inner: v.c > 0.2 ? fill(q.outline(v), '#E89A84') : '' }), v.at([d * 54, -70, -18]))] as [number, string];
  });
  // the long nose, the two great lips hanging over his brow, the lower lip under his chin
  const bridge = new Egg([0, -61, 44], [35, 19, 44], 12), fl = o.flap ?? 0, lips = [-1, 1].map((d) => new Egg([d * 18.5 + chew * 0.8, -45 - lift - fl * d * 7 + chew * d * 0.35, 80 - lift * 0.4 + Math.abs(fl) * 5], [26.5, 18 + fl * d * 3, 27], 14, d * 9, d * 8 + fl * 10 + chew * 0.8));
  const jaw = new Egg([-chew * 1.15, 57 + Math.abs(chew) * 0.6 + lift * 0.3, 40], [43, 21, 36], 6, 0, -chew * 0.8); // (a camel's jaw slides across, against the lip)
  const nose = [-1, 1].map((d) => fill(lips[d < 0 ? 0 : 1].decal([d * 0.12, -0.78, 0.6], oval(0, 0, 6.6, 3.1, 44, -16).map(([a, b]) => [a * -d, b + (a * a) * 0.03] as P2), v), INK));
  let cleft = '';
  if (v.c > 0.2) {
    const q = [[-0.2, 0.75], [0.25, 0.8], [0.7, 0.55]].map(([y, z]) => { const p = lips[0].pt([0.72, y, z]); return [v.x([chew * 0.8, 0, p[2]]), p[1]] as P2; });
    cleft = line(curve(q), SAND.sh, 3.4, ' stroke-opacity=".75"');
  }
  const dots = [-1, 1].map((d) => [[0.5, 0.05, 0.85], [0.75, 0.2, 0.62], [0.42, 0.36, 0.86]].map((q) => { const e = lips[d < 0 ? 0 : 1], w: P3 = [d * q[0], q[1], q[2]]; if (e.face(w, v) < 0.25) return ''; const p = e.pt(w); return `<circle cx="${n(v.x(p))}" cy="${n(p[1])}" r="1.9" fill="${SAND.sh}" fill-opacity=".5"/>`; }).join(''));
  // (the twig it chews sticks out at one side: what makes the chewing show from far away)
  let twig = '';
  if (o.twig !== undefined && nosyOf(v)) {
    const p = lips[0].pt([-0.42, 0.62, 0.62]), x = v.x(p), dx = v.x([-0.8, 0, 0.6]);
    twig = twigArt(x, p[1], Math.sign(dx || -1) * Math.max(0.35, Math.abs(dx)), o.twig, 1.15);
  }
  const muzzle = G('twig', twig) + G('bridge', mass([bridge.outline(v)], SAND, { dx: -4, dy: -4 }) + noseband(bridge, v)) + (o.cut
    ? lips.map((e, i) => G(`lip${i}`, mass([e.outline(v)], MUZ, { dx: -5, dy: -5 }) + nose[i] + dots[i], v.at([i ? 6 : -6, -56, 70]))).join('') + G('cleft', cleft) // (each half chews on its own)
    : mass(lips.map((e) => e.outline(v)), MUZ, { dx: -5, dy: -5 }) + nose.join('') + cleft + dots.join(''));
  // (the lower lip: a crescent hanging round the chin, cut by the opening's own edge)
  const jawSvg = mass([jaw.outline(v)], MUZ, { dx: -5, dy: -6, cut: shows ? hole : undefined,
    inner: (shows ? line(HOOD.line([...rim, rim[0]], v), LIP, 9 * Math.min(1, Math.max(0, v.c * 2.2)) + 0.01) : '') });
  const eyes = [-1, 1].map((d) => eye(v, d, o.lid ?? 0.36, o.look ?? 0, o.cut));
  // the wool on its crown, running down the back of the neck
  const L3 = (w: number, ...q: P3[]) => lock(v, q, w), fore = L3(11, [4, -88, 14], [11, -99, 26], [5, -92, 44], [-16, -76, 56]), LIGHT: Tone = { ...WOOL, c: '#BC7B3B' };
  const tuft = mass([L3(12, [-4, -82, -8], [-14, -95, -8], [-27, -98, -10], [-42, -90, -12]), L3(11, [10, -82, -8], [20, -93, -8], [28, -103, -10], [27, -116, -10])], WOOL, { dx: -4, dy: -3 })
    + mass([L3(13, [1, -82, 4], [-5, -98, 6], [0, -110, 4], [16, -119, 2]), L3(11, [8, -84, 12], [20, -92, 20], [30, -87, 30], [35, -74, 34])], LIGHT, { dx: -4, dy: -3, cast: [shift(fore, 2, 5)] }), foreSvg = mass([fore], LIGHT, { dx: -4, dy: -3 });
  const crest = mass([[-76, -46], [-52, -58], [-26, -62], [0, -61], [24, -54]].map(([y, z], i) => L3(16 - i * 0.5, [0, y - 14, z + 8], [i % 2 ? 7 : -7, y, z - 2], [i % 2 ? 12 : -12, y + 14, z - 6], [i % 2 ? 9 : -9, y + 30, z - 14])), WOOL, { dx: -4, dy: -3 });
  const strap = [-1, 1].map((d) => fill(HOOD.patch([[d * 58, -52], [d * 67, -56], [d * 71, 14], [d * 63, 14]], v), RED.c)).join('');
  const poll = fill(HOOD.patch([...arc(62, 298, (t) => -64 + 11 * t * t, 24), ...arc(298, 62, (t) => -55 + 11 * t * t, 24)], v), RED.c);
  const rings = [-1, 1].map((d) => { const p = HOOD.pt(d * 63, -53, 1.5), fc = HOOD.face(d * 63, -53, v); return fc < 0.12 ? '' : mass([`M${n(v.x(p) - 7.5 * Math.min(1, 0.35 + fc))},${n(p[1])}a${n(7.5 * Math.min(1, 0.35 + fc))},7.5 0 1 0 ${n(15 * Math.min(1, 0.35 + fc))},0a${n(7.5 * Math.min(1, 0.35 + fc))},7.5 0 1 0 ${n(-15 * Math.min(1, 0.35 + fc))},0Z`], GOLD, { dx: -2, dy: -2 }); }).join('');
  const farEar = ear.filter((e) => e[0] < -4).map((e) => e[1]).join(''), nearEar = ear.filter((e) => e[0] >= -4).map((e) => e[1]).join('');
  const nosy = v.c > -0.25;
  let s = (v.c > 0 ? G('crest', crest) : '') + farEar + (nosy ? '' : muzzle);
  let shade = '';
  if (o.cut === 'face') s = '';
  if (shows) {
    const mid = [v.x(HOOD.pt(0, 8)), 8], room = loop.map(([x, y]): P2 => [mid[0] + (x - mid[0]) * 1.09, mid[1] + (y - mid[1]) * 1.07]); // (for the skeleton: no more of his face than can ever show)
    s += G('face', (o.cut === 'rig' ? (q: string) => inside(curve(room, true), q) : (q: string) => q)(fill(curve(loop, true), LINING) + line(curve(loop, true), LINING, 7) + `<g transform="translate(${n(v.s * 7)} 3)">${both([shift(HOOD.outline(v), -v.s * 7, -3), Math.abs(v.s) > (f.body % 2 ? 0.82 : 0.6) ? `M0,-40H${v.s > 0 ? 80 : -80}V50H0Z` : ''], headOf(f, v.deg, o.xp, o.head))}</g>`));
    if (o.cut === 'face') return { far: '', back: s, front: '' };
    // the hood's edge and the great lip lay their shade on his face
    if (hole) shade = inside(hole, inside(shift(HEAD_D, v.s * (7 - 9 * v.s ** 4), 3), `<path fill-rule="evenodd" d="M-200,-200H200V200H-200Z${shift(hole, 6, 9)}" fill="${LINING}" fill-opacity=".34"/>` + inside(shift(hole, 6, 9), fill(lips.map((e) => shift(e.outline(v), 3, 12)).join(''), LINING, ' fill-opacity=".34"'))));
  }
  s += G('hood', shade + mass([HOOD.outline(v)], SAND, { dx: -8, dy: -6, cut: shows ? hole : undefined, inner: strap + poll }) + (shows ? line(HOOD.line([...rim, rim[0]], v), WOOL.c, 5) : '') + rings);
  if (v.c <= 0) s += G('crest', crest);
  s += nearEar;
  const parts: [number, string][] = [[v.z([0, 0, 10]), G('tuft', tuft, v.at([4, -80, 6]))], ...eyes];
  if (nosy) parts.push([v.z([0, 0, 50]) + (v.c > 0 ? 30 : 0), muzzle]);
  parts.push([v.z([0, 0, 60]) + (v.c > 0 ? 32 : 0), G('fore', foreSvg, v.at([4, -84, 10]))]);
  return { far: nosy ? '' : jawSvg, back: s, front: (nosy ? G('jaw', jawSvg) : '') + tassels(v, o.tass ?? 0, o.cut) + stack(parts) };
}
const nosyOf = (v: View) => v.c > -0.25;
/** A twig of acacia, its foot at (x, y), pointing out along `dir` (-1 left … 1 right, shorter as it turns away), swung `a` degrees. */
export function twigArt(x: number, y: number, dir: number, a: number, k = 1): string {
  const G: Tone = { c: '#6CC04A', sh: '#2F7D32', op: 0.75 }, leaf = (u: number, w: number, L: number, B: number, r: number) => {
    const c = Math.cos(r), q = Math.sin(r), P = (i: number, j: number) => `${n(u + i * c - j * q)},${n(w + i * q + j * c)}`;
    return `<path d="M${P(0, 0)}Q${P(L * 0.45, -B)} ${P(L, 0)}Q${P(L * 0.45, B)} ${P(0, 0)}Z" fill="${G.c}"/><path d="M${P(0, 0)}Q${P(L * 0.45, B)} ${P(L, 0)}Z" fill="${G.sh}"/>`;
  };
  const leaves = [[17, 0.9], [17, -0.9], [29, 0.8], [29, -0.8], [40, 0]].map(([u, t], i) => leaf(u, 0, i === 4 ? 19 : 17, i === 4 ? 10 : 9.5, t)).join('');
  return `<g transform="translate(${n(x)} ${n(y)}) scale(${n(dir * k)} ${n(k)}) rotate(${n(a)})"><path d="M-8,0Q18,3 42,0" fill="none" stroke="#6B4423" stroke-width="4.4" stroke-linecap="round"/>${leaves}</g>`;
}
const deg = (sin: number) => (Math.asin(Math.max(-1, Math.min(1, sin))) * 180) / Math.PI;

function eye(v: View, d: number, lid: number, look: number, cut?: CamelPose['cut']): [number, string] {
  const o: P3 = [d * 45, -78, 18], ball = new Egg(o, [20, 20, 20]), z = v.z(o), dir: P3 = [d * 0.36, 0.1, 0.92], fc = ball.face(dir, v);
  const D = ball.outline(v), e = d < 0 ? 0 : 1, at = v.at(o), G = (k: string, svg: string) => piece(cut, `${k}${e}`, svg, at);
  let inner = '';
  if (fc > -0.3) {
    const c = ball.pt(dir), x = v.x(c) + look * 3 * Math.max(0, fc), k = Math.max(0, fc), w = 14.5 * (0.3 + 0.7 * k), y = c[1] + 1, h = 14.5;
    const white = `M${n(x - w)},${n(y)}a${n(w)},${h} 0 1 0 ${n(2 * w)},0a${n(w)},${h} 0 1 0 ${n(-2 * w)},0Z`, ly = y - h + 2 * h * lid;
    inner = G('iris', fill(white, '#3E2620') + inside(white, `<ellipse cx="${n(x)}" cy="${n(y + 12)}" rx="${n(w * 0.8)}" ry="9" fill="#8A5A3C"/>`)
      + inside(white, `<ellipse cx="${n(x - w * 0.34)}" cy="${n(Math.min(ly + 7.5, y + 7.5))}" rx="${n(3.6 * Math.min(1, w / 14))}" ry="${n(4 * Math.min(1, (1.2 - lid) * 1.5))}" fill="#fff"/><circle cx="${n(x + w * 0.36)}" cy="${n(y + 8.5)}" r="1.9" fill="#fff"/>`))
      // (cut, the lid is whole: the round eye itself is the window it slides in)
      + G('lid', (cut ? (q: string) => q : (q: string) => inside(D, q))(fill(`M${n(x - 40)},${n(y - 44)}H${n(x + 40)}V${n(ly - 9)}Q${n(x)},${n(ly + 9.5)} ${n(x - 40)},${n(ly - 9)}Z`, '#D49A52')));
    let lash = line(`M${n(x - w * 0.98)},${n(ly - 2.6)}Q${n(x)},${n(ly + 3.6)} ${n(x + w * 0.98)},${n(ly - 2.6)}`, INK, 3.8);
    // the lashes sweep out past the lid
    if (fc > 0.1 && v.s * d < 0.2) lash += line([0, 1].map((q) => `M${n(x + d * w * (0.95 - q * 0.45))},${n(ly - 2.6 + q * 1.8)}q${n(d * 4)},${n(0.5 + q * 1.5)} ${n(d * (8 - q * 2.5))},${n(-1.5 + q * 5)}`).join(''), INK, 2.7);
    inner += G('lash', lash);
  }
  return [z, G('ball', mass([D], SAND, { dx: -4, dy: -4 })) + inner];
}
function noseband(e: Egg, v: View): string {
  const run: P2[] = [];
  for (let a = -110; a <= 110; a += 6) { const t = (a * Math.PI) / 180, q: P3 = [Math.sin(t), -Math.cos(t), 0.42]; if (e.face(q, v) > -0.02) { const p = e.pt(q, 1.03); run.push([v.x(p), p[1]]); } }
  return run.length > 2 ? line(curve(run), RED.c, 8) + line(curve(run), CREAM, 2.4, ' stroke-dasharray="0.1 7"') : '';
}
function tassels(v: View, sw: number, cut?: CamelPose['cut']): string {
  let s = '';
  for (const d of [-1, 1]) {
    const th = d * 67, y = 14, fc = HOOD.face(th, y, v);
    if (fc < 0.12) continue;
    const p = HOOD.pt(th, y, 3), x = v.x(p), w = 7 * Math.min(1, 0.5 + fc * 0.6);
    // (three threads below a red bell, like the sash's fringe; a gold ball over them)
    const threads = [-0.62, 0, 0.62].map((e) => `M${n(x + e * w * 1.1)},${y + 22}l${n(e * 1.4)},9`).join('');
    s += piece(cut, d < 0 ? 'tass0' : 'tass1', `<g transform="rotate(${n(sw * 26)} ${n(x)} ${y})">` + line(threads, RED.c, 4.8 * Math.min(1, w / 7)) + mass([curve([[x - w * 0.5, y + 3], [x + w * 0.5, y + 3], [x + w * 1.05, y + 13], [x + w * 1.12, y + 23], [x, y + 25.5], [x - w * 1.12, y + 23], [x - w * 1.05, y + 13]], true)], RED, { dx: -3, dy: -1.4 })
      + mass([poly(oval(x, y, w, 7, 40))], GOLD, { dx: -2, dy: -2 }) + '</g>', [x, y]);
  }
  return s;
}
