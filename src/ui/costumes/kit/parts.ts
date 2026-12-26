// Things more than one costume wears: a hood with his face deep in it, its eyes, fur, cuffs, feet, tassels. Every one takes
// its sizes and colours from the costume, so two hoods made with it need not look alike.
import { Egg, Lathe, View, curve, fill, inside, leaf, line, mass, oval, poly, rope, shift, soften, type Edge, type P2, type P3, type Tone } from '../../costume3d';
import { HEAD_D, headOf, type Fig } from '../common';
import { suitFace } from '../suitFace';
import { SWATCH } from '../../figure';
import { skin, type Weights } from '../../rig/mesh';
import type { V3 } from '../../rig/skeleton';
import { since } from '../../rig/act';
import { deepEgg, deepLathe, type Face, type Kit, type Now, type Piece, type Track } from './build';
import { mix, soft } from './frame';

export const n2 = (x: number) => Math.round(x * 100) / 100;
/** Fur along a hem in big plain points, each a little to one side: `m` of them round it, at height `y`, `len` long. */
export const fur = (m: number, y: number, len: number, deg: number, from = 0, up = 0): Edge => Object.assign((th: number) => {
  const q = ((((th + from) % 360) + 360) % 360) / 360 * m, i = Math.floor(q), t = 1 - (q - i), face = Math.abs(Math.cos(((th + deg) * Math.PI) / 180));
  return y - up * (1 - face) + len * (i % 2 ? 0.7 : 1) * (t < 0.6 ? (t / 0.6) ** 0.85 : ((1 - t) / 0.4) ** 0.85) * Math.max(0, 1.12 * face - 0.12);
}, { fine: 260 });
/** A lock of hair or fur in space: thick, then running out to its tip. */
export const lock = (v: View, pts: P3[], w: number) => { const P = soften(pts.map((p) => v.at(p)), 9), m = P.length - 1; return rope(P, P.map((_, i) => { const t = i / m; return Math.max(0.4, w * (0.8 + 0.4 * Math.min(1, t * 2.4)) * (1 - t ** 2.1)); })); };
/** The brush of a tail: thin where it grows, full, then to a point. */
export const brush = (v: View, pts: P3[], w: number) => { const P = soften(pts.map((p) => v.at(p)), 20), m = P.length - 1; return rope(P, P.map((_, i) => { const t = i / m; return Math.max(0.15, w * (0.42 + 0.58 * Math.sin(Math.min(1, t * 2.3) * Math.PI / 2)) * (1 - t ** 2.6)); })); };
/** A tassel hanging at a place: its knot, its threads. */
export const tasselArt = (x: number, y: number, w: number, t: Tone, knot: Tone, k = 1) => mass([curve([[x - w * 0.5, y + 3 * k], [x + w * 0.5, y + 3 * k], [x + w * 1.05, y + 17 * k], [x + w * 1.15, y + 34 * k], [x + w * 0.55, y + 31 * k], [x + w * 0.1, y + 37 * k], [x - w * 0.5, y + 32 * k], [x - w * 1.12, y + 34 * k], [x - w * 1.05, y + 17 * k]], true)], t, { dx: -5 * k, dy: -1.4 }) + mass([poly(oval(x, y, w, 9 * k, 40))], knot, { dx: -3, dy: -3 });

// ---------- a hood
export interface HoodSpec {
  /** Its shape. */ shell: Lathe; tone: Tone; /** The opening: half its width, half its height, how high its middle is; the rolled rim round it. */ open: [number, number, number]; rim: [number, number, number]; rimTone: Tone;
  /** The dark inside, and what shows behind that. */ lining: string; well: string; /** How patterns on it darken. */ dusk?: P3; /** How broad its shade is. */ sh?: P2; /** The colour of a deeper shade on his forehead, right under its edge. */ deep?: string;
}
/** A creature or a thing worn as a hood: a thick rolled rim, inside it the dark, in the dark his face. */
export class Hood {
  constructor(public q: HoodSpec) {}
  private edge([rx, ry, y0]: [number, number, number], v: View) { return this.q.shell.patch(oval(0, y0, rx, ry, 120).map(([x, y]): P2 => { const r = this.q.shell.at(y); return [(Math.asin(Math.max(-1, Math.min(1, x / r.a))) * 180) / Math.PI, y]; }), v); }
  hole(v: View) { return this.edge(this.q.open, v); } roll(v: View) { return this.edge(this.q.rim, v); }
  /** His face, set back in the dark, the hood's own shade on it; it goes on under the rim, so the hood can turn round it. */
  face(f: Fig, v: View, q: Face): string {
    const back = v.s * 14, hole = this.hole(v), roll = this.roll(v), w = Math.sign(v.s), at = shift(HEAD_D, back, 3), art = `<g transform="translate(${n2(back)} 3)">${suitFace(headOf(f, v.deg, q.xp, { gaze: q.gaze, look: q.lid === undefined ? undefined : { lid: q.lid } }), f, v.deg, `M-260,-260H260V260H-260Z${shift(hole, 14 - back, 20)}`, q.act)}</g>`;
    // (on the side he turns away from the rim is thin: there the dark ends with the opening, or it would look out past it)
    const dark = Math.abs(v.s) > 0.3 ? [-1.8, -6, -12].map((x) => shift(hole, w * x, 0)).join('') + shift(hole, w * -8, -5) + shift(hole, w * -8, 6) : roll;
    return inside(roll, inside(dark, fill(this.q.shell.outline(v), this.q.lining) + inside(shift(at, -w * 2.5, 0), art + this.under(hole, back))));
  }
  /** Right under its edge the shade is deeper, and softer the further in. */
  private under(hole: string, back: number): string { const { deep } = this.q; return deep ? [15, 10, 6].map((d) => `<path d="M-260,-260H260V260H-260Z${shift(hole, 12 - back, d)}" fill="${deep}" fill-opacity=".17" fill-rule="evenodd"/>`).join('') : ''; }
  /** The cloth behind the opening: a turn never looks past it. */
  well(v: View) { const roll = this.roll(v); return fill(roll, this.q.well) + fill(shift(roll, 0, 11), this.q.well); }
  /** The hood itself and its rim. `cast`: what throws its shade on it; `on`: what is painted on it; `outline`: another shape than the shell's. */
  art(v: View, o: { cast?: (string | undefined)[]; rimCast?: (string | undefined)[]; on?: string; outline?: (string | undefined)[]; lit?: (string | undefined)[]; /** How its material takes the light (stuff.ts `lit`), instead of a shade `sh` broad; the same for its rim. */ paint?: Parameters<typeof mass>[2]; rimPaint?: Parameters<typeof mass>[2] } = {}): string {
    const { q } = this, hole = this.hole(v), [dx, dy] = q.sh ?? [-26, -10];
    return mass(o.outline ?? [q.shell.outline(v)], q.tone, { dx, dy, cut: hole, cast: o.cast, over: o.on, dusk: q.dusk, lit: o.lit, ...o.paint }) + mass([this.roll(v)], q.rimTone, { dx: -5, dy: -5, cut: hole, cast: o.rimCast ?? o.cast, ...o.rimPaint });
  }
  deep(v: View) { return deepLathe(this.q.shell, v, 0.86); }
  /** What a hood is made of, from behind to in front: the dark behind, his face, the hood. */
  pieces(f: Fig, v: View, o: Parameters<Hood['art']>[1] = {}): [Piece, Piece, Piece] {
    const deep = this.deep(v), nums = (this.hole(v).match(/-?\d*\.?\d+/g) ?? []).map(Number), xs = nums.filter((_, i) => i % 2 === 0), ys = nums.filter((_, i) => i % 2), [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    // (the dark is far back in its middle and fast to the rim at its edge: however he turns, nothing looks through between them)
    const back = (x: number, y: number) => { const r = Math.hypot((2 * x - x0 - x1) / Math.max(1, x1 - x0), (2 * y - y0 - y1) / Math.max(1, y1 - y0)), k = Math.min(1, Math.max(0, (r - 0.62) / 0.38)); return 8 + (deep(x, y) - 1 - 8) * k; };
    return [{ name: 'well', svg: this.well(v), deep: back, on: 'head', cell: 9 }, { name: 'face', svg: (q) => this.face(f, v, q), deep: (x, y) => deep(x, y) - 14, on: 'head', cell: 9 }, { name: 'hood', svg: this.art(v, o), deep, on: 'head', cell: 9 }];
  }
}

/** The wearer's own head without a hood, acted (a scarf or a hat is drawn after it): `{ name: 'face', svg: (q) => bareFace(f, v, q), deep: bareDeep(v), on: 'head', cell: 9 }`.
 *  `under`: what a hat or a scarf lays on it, its shade. */
export function bareFace(f: Fig, v: View, q: Face, under = ''): string {
  // (turned a good part of the way, his far temple shows under his hair: the figure's own drawing leaves that open)
  const far = f.head === 0 && Math.abs(v.deg) > 24 && Math.abs(v.deg) < 64 ? `<path d="M-44,-44L-53,-38C-55,-31 -55.4,-24 -54.6,-19C-53.4,-13 -50,-8 -45,-4Z" fill="${SWATCH.skin[f.skin][0]}"${v.deg > 0 ? ' transform="scale(-1 1)"' : ''}/>` : '';
  const deg = Math.abs(v.deg) < 0.6 ? 0.6 : v.deg, art = far + suitFace(headOf(f, deg, q.xp, { gaze: q.gaze, look: q.lid === undefined ? undefined : { lid: q.lid } }), f, deg, '', q.act);
  return under ? art + inside(HEAD_D, under) : art;
}
export const bareDeep = (v: View) => deepEgg([0, -4, 0], [51, 70, 48], v, 1e-4);
/** The same for a head that nods deep: it rounds off gently to its rim, so the line of his hair stays smooth however far he bends it. */
export const nodDeep = (v: View) => { const at = v.at([0, -4, 0])[0], z = v.z([0, -4, 0]); return (x: number, y: number) => z + 46 * Math.max(0, 1 - ((x - at) / 54) ** 2 - ((y + 4) / 73) ** 2) ** 1.25; };

// ---------- a creature's eyes on a hood
export interface EyeSpec {
  /** Set into the head it belongs to: moves with that when it turns, not as a ball of its own. */ deep?: (x: number, y: number) => number; /** Where (its right one: x below 0), how big its ball is, which way it looks out. */ at: P3; r: number; dir: P3; /** The eye in it: half its width and height, its iris, its pupil as parts of that. */ w: number; h: number; iris: string; ball: Tone; lid: string; /** Its lid's lit part. */ lit: string; ink: string; white?: string; pupil?: P2; slant?: number; /** Wide awake instead of heavy-lidded: a large iris (its lower glow, its pupil), two lights, one lash line that runs out to a point. */ open?: { glow: string; pupil: string }; /** The bone it is on, when the creature's head moves by itself. */ on?: string }
/** Where eyes look, one drawing each: an eye does not glide, it jumps. */
export const LOOKS = [-0.95, -0.35, 0.3, 1];
/** Param `look` (0..3) and channel `lid` (0 open, 1 shut) move them: `watch`. */
export function hoodEye(e: EyeSpec, i: 0 | 1, v: View, k: Kit, s: number): Piece[] {
  const on = e.on ?? 'head';
  const d = i ? 1 : -1, o: P3 = [d * Math.abs(e.at[0]), e.at[1], e.at[2]], ball = new Egg(o, [e.r, e.r, e.r]), dir: P3 = [d * e.dir[0], e.dir[1], e.dir[2]], fc = ball.face(dir, v), D = ball.outline(v), deep = e.deep ?? deepEgg(o, [e.r, e.r, e.r], v), u = e.r / 23, sl = e.slant ?? 5;
  const c = ball.pt(dir), q = Math.max(0, fc), x = v.x(c), w = e.w * (0.3 + 0.7 * q), y = c[1] + 1 * u, h = e.h, dr = d * sl * q, white = poly(oval(x, y, w, h, 60)), [pw, ph] = e.pupil ?? [0.4, 0.48];
  const parts: Piece[] = [{ name: `ball${i}`, svg: mass([D], e.ball, { dx: -8 * u, dy: -7 * u }), deep, on }];
  if (fc <= -0.3) return parts;
  const ly = y, seen = (look: number) => { const ix = x + look * 7 * u * q, iris = poly(oval(ix, y + 3 * u, w * 0.62, h * 0.7, 40)); return inside(D, fill(white, e.white ?? '#FFF8EA') + inside(white, fill(iris, e.iris) + fill(poly(oval(ix, y + 3 * u, w * pw, h * ph, 36)), '#2A1414') + fill(poly(oval(ix - w * 0.26, y + 2.5 * u, 3.4 * u * q, 3.6 * u, 24)), '#fff') + fill(`M${n2(x - 40)},${n2(y - 44)}H${n2(x + 40)}V${n2(ly - 4 + dr * 2)}Q${n2(x)},${n2(ly + 14 * u)} ${n2(x - 40)},${n2(ly - 4 - dr * 2)}Z`, e.ball.sh, ' fill-opacity=".34"'))); };
  const out = Math.sign(v.x([d, 0, 0]) || d), wq = e.w * (0.35 + 0.65 * q), X0 = (k: number) => x + out * k * wq, awake = (look: number) => {
    const X = (k: number) => x + k * wq, ix = x + look * 5 * u * q, iy = y + 0.5 * u, D1 = poly(soften([[X(-1), y + 1], [X(-0.7), y - h * 0.86], [X(out * 0.1), y - h * 1.04], [X(0.74), y - h * 0.8], [X(1), y + 0.5], [X(0.66), y + h * 0.86], [x, y + h], [X(-0.66), y + h * 0.84]], 7));
    const dot = (c: string, a: number, b: number, dx: number, dy: number, o = '') => fill(poly(oval(ix + dx, iy + dy, a, b, 36)), c, o), lash = fill(leaf(soften([[X(-out), y + 2 * u], [X(-out * 0.72), y - h * 0.9], [X(out * 0.15), y - h * 1.06], [X(out * 0.84), y - h * 0.74], [X(out * 1.1), y - h * 0.22]], 10), 5.4 * u * (0.55 + 0.45 * q), true), e.ink);
    return inside(D, fill(D1, e.white ?? '#FFF9EE') + inside(D1, dot(e.iris, wq * 0.78, h * 0.84, 0, 0) + dot(e.open!.glow, wq * 0.6, h * 0.36, 0, h * 0.32) + dot(e.open!.pupil, wq * 0.42, h * 0.5, 0, 0) + dot('#FFFFFF', 4.6 * u * (0.5 + 0.5 * q), 5 * u, -wq * 0.3, -h * 0.34) + dot('#FFFFFF', 2 * u, 2.2 * u, wq * 0.32, h * 0.3, ' fill-opacity=".85"')) + lash);
  };
  LOOKS.forEach((l, j) => parts.push({ name: `look${i}${j}`, svg: (e.open ? awake : seen)(l), deep, on, cell: 12, when: { by: `look${s}`, is: j } }));
  // (its lid: a cloth that comes down over the ball, its edge a soft curve)
  const ox = v.x(o), R = e.r + 0.4, edge = (X: number, lid: number) => { const t = (X - x + 44 * u) / (88 * u), a = y - h + 2 * h * lid - 9 * u, m = dr * 2.4; return (1 - t) ** 2 * (a - m) + 2 * t * (1 - t) * (a + 18.5 * u) + t * t * (a + m); };
  parts.push(skin(`lid${i}@${s}`, { svg: `<rect x="-1" y="-1" width="22" height="22" fill="${e.lid}"/><rect x="-1" y="-1" width="9" height="22" fill="${e.lit}"/>`, box: [0, 0, 20, 20] }, k.F.bones, new View(k.F.turns[s]), { cols: 30, rows: 3, deep, hold: () => [[on, 1]], when: k.F.heads.length > 1 ? { by: 'head', is: s } : undefined, keys: { by: 'lid', at: Array.from({ length: 14 }, (_, j) => j / 13), to: (t, a, b) => { const X = ox - R + 2 * R * a, Y = Math.sqrt(Math.max(0, R * R - (X - ox) ** 2)), top = o[1] - Y, low = Math.max(top, Math.min(o[1] + Y, edge(X, t))); return [X, top + (low - top) * b]; } } }));
  // (shut: the lashes of the closed lid, a curve that hangs)
  parts.push({ name: `shut${i}`, svg: inside(D, fill(leaf(soften([[X0(-1.06), y + h * 0.16], [X0(-0.5), y + h * 0.62], [X0(0.3), y + h * 0.68], [X0(1.1), y + h * 0.1]], 10), 5 * u * (0.55 + 0.45 * q), true), e.ink)), deep, on, cell: 12, when: { by: `shut${s}`, is: 1 } });
  if (e.open) return parts;
  const rim = fill(leaf(soften([[x - w * 1.12, ly - 4.4 * u - dr], [x, ly + 2.4 * u], [x + w * 1.12, ly - 4.4 * u + dr]], 10), 7.4 * u, true), e.ink);
  parts.push({ name: `rim${i}`, svg: rim, deep, on, morph: [{ by: 'rim', d: () => [0, 2 * h, 0] }], cell: 12 });
  return parts;
}
/** Where its eyes look and when they blink (a costume's `own` calls it). */
export function watch(q: Now, looks: Track<number>, blinks: number[], lid = q.C.lid ?? 0) {
  const { t, p, F } = q, shut = Math.max(0, ...blinks.map((b) => 1 - Math.min(1, Math.abs(t - b) / 0.07))), l = Math.min(1, Math.max(0, mix(lid, 1, shut ** 0.6))), look = since(looks, t);
  F.heads.forEach((_, s) => { p[`look${s}`] = s === p.head ? look : -1; p[`shut${s}`] = s === p.head && l > 0.9 ? 1 : 0; }); p.lid = l; p.rim = l - 0.5;
}

// ---------- cuffs and feet
/** A full roll of wool or fur round a wrist, its edge over the hand in plain points. */
export function woolCuff(k: Kit, i: 0 | 1, t: Tone, o: { c?: number; open?: number; points?: number; long?: number; tip?: number; /** So far further down over the hand (10 closes a bare wrist). */ down?: number } = {}): Piece {
  const [, e, W1] = k.F.arms[i], q = k.F.k, a = Math.atan2(W1[1] - e[1], W1[0] - e[0]), ux = Math.cos(a), uy = Math.sin(a), W0 = [W1[0] + ux * (o.down ?? 0) * q, W1[1] + uy * (o.down ?? 0) * q], c = (o.c ?? 17.5) * q, L = (o.long ?? 16) * q, m = o.points ?? 3, tip = (o.tip ?? 8) * q, B = -(o.open ?? 0) * c * 0.6, T = (l: number, w: number): P2 => [W0[0] + ux * l - uy * w, W0[1] + uy * l + ux * w], arc = (w: number) => B * (1 - (w / c) ** 2), low: P2[] = [];
  for (let j = 0; j <= 16 * m; j++) { const w = c - (j / (16 * m)) * 2 * c, u = (j / (16 * m)) * m, t = u - Math.floor(Math.min(u, m - 0.001)); low.push(T(5 * q + arc(w) + tip * (t < 0.5 ? (t / 0.5) ** 0.8 : ((1 - t) / 0.5) ** 0.8), w * 1.02)); }
  const top = soften([T(6 * q, -c), T(-3 * q, -c * 1.12), T(-L * 0.75, -c * 0.98), T(-L + arc(0) * 0.5, 0), T(-L * 0.75, c * 0.98), T(-3 * q, c * 1.12), T(6 * q, c)], 8);
  return { name: `wool${i}`, svg: mass([poly([...top, ...low])], t, { dx: -99, dy: 0, lit: [shift(poly([...top, T(16 * q, c), T(16 * q, -c)]), -10 * q, -5 * q)] }), on: `fore${i}`, cell: 40, placed: true };
}
/** A cloth cuff: a band on the sleeve's end, a wider cuff standing out of it with its own trim along the edge, the hand coming out under it. */
export function clothCuff(k: Kit, i: 0 | 1, o: { tone: Tone; trim: string; w: [number, number]; long: number; back?: number; band?: { tone: Tone; w: number; long: number }; name?: string }): Piece {
  const [, e, W0] = k.F.arms[i], q = k.F.k, a = Math.atan2(W0[1] - e[1], W0[0] - e[0]), ux = Math.cos(a), uy = Math.sin(a), op = openTo(k, i), T = (l: number, w: number): P2 => [W0[0] + (ux * l - uy * w) * q, W0[1] + (uy * l + ux * w) * q];
  const ring = (l: number, w: number) => Array.from({ length: 13 }, (_, j): P2 => { const y = -w + (2 * w * j) / 12; return T(l - op * w * 0.62 * (1 - (y / w) ** 2), y); }), tube1 = (l0: number, l1: number, w0: number, w1: number) => poly([...ring(l0, w0), ...ring(l1, w1).reverse()]), b = o.band, from = b ? b.long - 2 : 0, c = tube1(from - (o.back ?? 2), from + o.long, o.w[0], o.w[1]), B = b ? tube1(-3, b.long, b.w * 0.97, b.w) : '';
  return { name: o.name ?? `cuff${i}`, svg: mass([c], o.tone, { dx: -3.4, dy: -3.4, cast: [shift(B, ux * 3, uy * 3)] }) + line(poly(ring(from + o.long - 1.3, o.w[1] - 0.6), false), o.trim, 3 * q) + (b ? mass([B], b.tone, { dx: -3.4, dy: -3.2 }) : ''), on: `fore${i}`, cell: 40, placed: true };
}
/** How open to us a sleeve's end is: whether its hole is seen (above 0) or its hand comes over it. */
export const openTo = (k: Kit, i: 0 | 1) => { const { e, h } = k.F.pose.arms[i], l = Math.hypot(h[0] - e[0], h[1] - e[1], h[2] - e[2]); return (k.F.view.z(h) - k.F.view.z(e)) / l; };

/** The two ends of a foot turned about its ball (the still's own heel, before any bone): a place of it by x across, y, z forward. */
export const footAt = (a: P3, yaw: number, ball: number, heel = 0) => { const c = Math.cos((yaw * Math.PI) / 180), s = Math.sin((yaw * Math.PI) / 180), up = (heel * Math.PI) / 180; return (x: number, y: number, z: number): P3 => { const Z = z - ball, Y = y - 214, t = up * Math.min(1, Math.max(0, (ball + 5 - z) / 14)), z1 = Z * Math.cos(t) + Y * Math.sin(t) + ball, y1 = 214 + Z * Math.sin(t) + Y * Math.cos(t); return [a[0] + x * c + z1 * s, y1, a[2] - x * s + z1 * c]; }; };
/** A big soft animal foot: a rounded heel, a waist under the arch, broad toes, all on one pale sole. `toes`: where each is across it, how wide. */
export function padFoot(k: Kit, i: 0 | 1, t: Tone, sole: string, o: { toes?: [number, number][]; long?: number; cast?: (string | undefined)[] } = {}): string {
  const v = k.F.view, H = k.F.pose, a = H.legs[i][2], q = H.feet?.[i] ?? { yaw: 10 }, yaw = (i ? 1 : -1) * q.yaw, L = o.long ?? 1, P = footAt(a, yaw, k.F.stance.ball ?? 17, q.heel), hl = q.heel ?? 0;
  const toe = (o.toes ?? [[-10.6, 13.4], [10.6, 13.4]]).map(([x, w]) => new Egg(P(x, 203.4, 25 * L), [w, 12.2, 19], 0, yaw + Math.sign(x) * 9)).sort((p, r) => v.z(p.o) - v.z(r.o)), ball = new Egg(P(0, 201.5, 8), [18, 12.6, 19], -hl * 0.6, yaw), heel = new Egg(P(0, 202, -11), [15.5, 13.6, 15], -hl, yaw);
  // (the sole: seen from the side, one pale band from the heel's round to the toes', thin under the arch)
  const at = (z: number, y: number) => v.at(P(0, y, z)), s = Math.sin((yaw * Math.PI) / 180), c = Math.cos((yaw * Math.PI) / 180), side = Math.abs(v.x([s, 0, c])), wide = Math.sqrt(1 - side * side) * 24, ends = [at(-27, 214), at(26 + 19 * L, 214)].map((p) => p[0]).sort((p, r) => p - r), x0 = ends[0] - wide, x1 = ends[1] + wide, X = (u: number) => x0 + (x1 - x0) * u;
  const pale = poly([...soften([[x0, 206.5], [X(0.2), 208.2], [X(0.62), 210.4], [X(0.8), 208.8], [x1, 207]], 8), [x1, 220], [x0, 220]]), slab = rope(soften([-12, 2, 14, 26 * L].map((z) => at(z, 208.4)), 5), Array(16).fill(5.6));
  const parts = v.c > 0.2 && toe.length > 1 ? toe.slice(1).map((_, j) => { const x = ((o.toes ?? [[-10.6, 0], [10.6, 0]])[j][0] + (o.toes ?? [[-10.6, 0], [10.6, 0]])[j + 1][0]) / 2; return leaf(soften([v.at(P(x, 214, 44 * L)), v.at(P(x, 203, 44 * L)), v.at(P(x, 194, 30 * L))], 6), 3.6); }) : [];
  return inside(`M-260,0H260V${n2(215 + a[1] - 200)}H-260Z`, mass([slab, heel.outline(v), ball.outline(v), ...toe.map((e) => e.outline(v))], t, { dx: -6, dy: 0, inner: fill(pale, sole), cast: [...(o.cast ?? []), ...parts] }));
}
/** The smallest shape round some places. */
export function hull(P: P2[]): P2[] { const S = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = (Q: P2[]) => { const h: P2[] = []; for (const p of Q) { while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (p[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (p[0] - h[h.length - 2][0]) <= 0) h.pop(); h.push(p); } h.pop(); return h; }; return [...half(S), ...half(S.reverse())]; }
/** A hoof: a little cone, wider where it stands, cut straight, `pale` its lower edge; and the outline of the stocking over it (`sock`).
 *  `long`: how much longer than wide; `split`: the colour of the line between its two toes. */
export function hoof(k: Kit, i: 0 | 1, t: Tone, pale: string, o: { long?: number; split?: string; /** How big (1). */ size?: number; /** Polished: a hard light on its front. */ shine?: boolean; /** Rounded at its toe and its rim, instead of cut off sharp. */ round?: boolean } = {}): { foot: string; sock: string; D: string; /** A place on the stocking: degrees round (0 in front), height. */ at: (deg: number, y: number) => P2 } {
  const v = k.F.view, a = k.F.pose.legs[i][2], q = k.F.pose.feet![i], L = o.long ?? 1.12, z0 = o.size ?? 1, P = footAt(a, (i ? 1 : -1) * q.yaw, k.F.stance.ball ?? 17, q.heel), ring = (y: number, r: number, z: number, f = L) => Array.from({ length: 40 }, (_, j) => { const u = (j / 40) * 2 * Math.PI; return v.at(P(Math.cos(u) * r * z0, y, (z + Math.sin(u) * r * f) * z0)); });
  const low = ring(214, 21, 6), up = ring(191, 14.5, 0), D = poly(hull(o.round ? ([[188, 14, -0.5], [195, 16, 1], [203, 18.6, 3.6], [209, 20.6, 5.6], [212.4, 21, 6], [214.6, 20.2, 6], [215.6, 18, 5.6]] as P3[]).flatMap(([y, w, z]) => ring(y, w, z)) : [...low, ...up])), sock = poly(hull([...ring(166, 13.5, -4, 1), ...ring(186, 15, -1), ...ring(194, 19.5, 1, 1.05)])), rim = poly(hull([...low, ...ring(210.5, 20.6, 6)]));
  const cleft = o.split ? fill(leaf(soften([[0, 216, 6 + 21 * L], [0, 206, 5 + 19.4 * L], [0, 194, 1 + 15.5 * L]].map((p) => v.at(P(p[0], p[1], p[2]))), 6), 5), o.split) : '';
  const s = [low, up].map((R) => R.reduce((a, p) => [a[0] + p[0] / 40, a[1] + p[1] / 40], [0, 0])), wide = (R: P2[]) => Math.max(...R.map((p) => p[0])) - Math.min(...R.map((p) => p[0])), gl = o.shine ? fill(leaf(soften([[s[1][0] - wide(up) * 0.2, s[1][1] + 1], [s[0][0] - wide(low) * 0.24, (s[0][1] + s[1][1]) / 2], [s[0][0] - wide(low) * 0.27, s[0][1] - 5]], 6), 5.4, true), '#fff', ' fill-opacity=".6"') : '';
  return { D, foot: mass([D], t, { dx: 7, dy: -4, inner: fill(rim, pale) + cleft + gl, cast: [shift(sock, -2, 4)] }), sock, at: (deg, y) => { const u = (deg * Math.PI) / 180, r = (13.5 + 6 * Math.max(0, (y - 166) / 28) ** 1.6) * z0; return v.at(P(Math.sin(u) * r, y, -4 + ((y - 166) / 28) * 5 + Math.cos(u) * r)); } };
}
/** A roll of wool or fur over an ankle. */
export function ankleWool(k: Kit, i: 0 | 1, t: Tone, o: { w?: number; points?: number; len?: number; from?: number } = {}): { D: string; svg: string } {
  const v = k.F.view, a = k.F.pose.legs[i][2], q = k.F.pose.feet?.[i] ?? { yaw: 10 }, w = o.w ?? 22.5, lift = footAt(a, (i ? 1 : -1) * q.yaw, k.F.stance.ball ?? 17, q.heel)(0, 200, 0)[1] - 200;
  const roll = new Lathe([[182 + lift, 0, 0, a[0], a[2]], [183 + lift, w * 0.58, w * 0.58, a[0], a[2]], [187 + lift, w * 0.89, w * 0.89, a[0], a[2]], [195 + lift, w, w, a[0], a[2]], [208 + lift, w * 0.89, w * 0.89, a[0], a[2]]]), D = roll.outline(v, undefined, fur(o.points ?? 8, 196 + lift, o.len ?? 8, v.deg, o.from ?? (i ? 20 : 46)));
  return { D, svg: mass([D], t, { dx: -99, dy: 0, lit: [shift(roll.outline(v, undefined, 216), -11, 0)] }) };
}
/** A long skirt or robe as its wearer goes down (param `low`, units): its hem stays on the floor, the cloth above folds shorter and wider. `top`: where it hangs from, `hem`: its lower edge, `x`: its middle (heights as on a grown one). */
export const settles = (k: Kit, top: number, hem: number, x = k.F.pelvis[0]) => { const [[, a], [, b]] = k.F.body([0, top, 0], [0, hem, 0]); return { by: 'low', d: (p: V3): V3 => { const u = Math.max(0, (p[1] - a) / (b - a)); return [(p[0] - x) * 0.011 * soft(u * 1.2), -u, 0]; } }; };
/** Its hem running round in waves: params `wave0`, `wave1` (a sine and a cosine of the same going on), `n` waves across it, `up` units high. */
export const ripples = (k: Kit, top: number, hem: number, n: number, up: number, x = k.F.pelvis[0]) => { const [[, a], [, b]] = k.F.body([0, top, 0], [0, hem, 0]), at = (p: V3) => ((p[0] - x) / (80 * k.F.k)) * Math.PI * n * 0.5, s = (p: V3) => up * Math.max(0, (p[1] - a) / (b - a)) ** 2; return [{ by: 'wave0', d: (p: V3): V3 => [Math.cos(at(p)) * s(p) * 0.5, Math.sin(at(p)) * s(p), 0] }, { by: 'wave1', d: (p: V3): V3 => [-Math.sin(at(p)) * s(p) * 0.5, Math.cos(at(p)) * s(p), 0] }]; };
/** Legs as one soft tube each: the thigh full, the shin slim. */
export const legTube = (w: number[] = [25, 24.5, 20.5, 17, 15.5]) => { const mid = (p: P3, q: P3, t: number) => p.map((x, m) => x + (q[m] - x) * t) as P3; return { pts: ([h, k, a]: P3[]): P3[] => [h, mid(h, k, 0.55), k, mid(k, a, 0.4), mid(k, a, 0.7)], w }; };
/** The round top of a cap or a cloth, as rings for a Lathe: from its crown at `y` down over a height of `h` to its full width, never a flat top with corners. */
export const dome = (y: number, h: number, rx: number, rz: number, z0 = 0, z1 = z0) => [4, 16, 28, 40, 52, 64, 77, 90].map((deg): [number, number, number, number, number] => { const a = (deg * Math.PI) / 180, s = Math.sin(a), u = 1 - Math.cos(a); return [y + h * u, rx * s, rz * s, 0, z0 + (z1 - z0) * u]; });
/** Cloth pinched at the back of a knee. */
export const pinch = (v: View, [, k, a]: P3[], w = 5.6) => { const K = v.at(k), an = v.at(a), q = Math.sign(K[0] - an[0] || 1); return leaf(soften([[K[0] - q * 29, K[1] - 1], [K[0] - q * 13, K[1] + 3], [K[0] + q * 2, K[1] - 0.5]], 7), w); };
/** A place's share of a hanging thing and of what it hangs from: more of the chain the further down (`from` to `to`, a height). */
export const partly = (k: Kit, chain: string, base: (p: V3) => Weights, from: number, to: number) => (p: V3): Weights => { const u = Math.max(0, Math.min(1, (p[1] - from) / (to - from))), s = u * u * (3 - 2 * u); return [...base(p).map(([b, w]): [string, number] => [b, w * (1 - s)]), ...k.F.onChain(chain, p).map(([b, w]): [string, number] => [b, w * s])]; };
export { line };
