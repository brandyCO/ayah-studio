// The Somali dirac and garbasaar (outfit, woman). One shape in plain black: a tall slim column of a dress and, off one side
// of it, a great sail of shawl, held up and out by one hand at its corner, the wind in it. Light turquoise voile, a sunset
// orange shawl with a deep red border and a gold edge; in the other hand a little clay dabqaad, its incense rising.
// It arrives the way a garbasaar settles: the shawl floats down out of the sky first, and she is under it.
// Its joke: she wafts the incense up into the shawl, the way the clothes are scented at home; the smoke fills it, the sail
// swells, and lifts her up on her toes, higher, almost off the ground, until she lets a little out and comes down laughing.
import { Egg, Lathe, View, curve, fill, inside, leaf, line, mass, oval, poly, shift, soften, type P2, type P3, type Tone } from '../../costume3d';
import { HEAD_D, headShade } from '../common';
import { COSTUME_KIT } from '../../figure';
import { mat, type V3 } from '../../rig/skeleton';
import { HEAD, deepLathe, type Costume, type Move, type Now, type Piece, type Pose } from '../kit/build';
import { grown, mix, soft, turned, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { leads } from '../kit/mover';
import { bareDeep, bareFace, clothCuff } from '../kit/parts';

const VOILE: Tone = { c: '#36B9B1', sh: '#0E5C66', op: 0.48, hi: '#7FDCD3' }, SHAWL: Tone = { c: '#F58A2C', sh: '#A8331C', op: 0.46, hi: '#FFB55E' };
const BORDER: Tone = { c: '#B7263A', sh: '#5E0B22', op: 0.5, hi: '#DC4A55' }, GOLD = '#FFD25A', CLAY: Tone = { c: '#C8693E', sh: '#6A2412', op: 0.5, hi: '#E89062' };
const SLEEVE: Tone = { c: '#36B9B1', sh: '#0E5C66', op: 0.48 }, SOLE: Tone = { c: '#7A3A22', sh: '#3A160A', op: 0.4 };
const n = (x: number) => Math.round(x * 100) / 100, SKIN_I = 6, SKIN: Tone = { c: COSTUME_KIT.skin[SKIN_I][0], sh: COSTUME_KIT.skin[SKIN_I][1], op: 0.8 };

/** The dirac: narrow at the shoulders, falling straight and long, a little wider at the hem, to the ankles. */
const DIRAC = new Lathe([[48, 26, 24], [58, 38, 33], [72, 45, 38], [92, 44, 37], [110, 41, 35], [130, 44, 37], [160, 46, 39], [188, 50, 42], [201, 52, 43], [204, 49, 41]]);
const HEM = 201, DEG = 10;
/** The shawl over her head, round her face, under her chin. */
const HOOD = new Lathe([[-80, 0, 0], [-76, 27, 28, 0, -2], [-62, 49, 51, 0, -2], [-36, 61, 61, 0, -2], [0, 63, 60, 0, -2], [26, 60, 56, 0, -1], [44, 54, 50], [58, 47, 44], [70, 44, 41], [80, 47, 43]]);
const OPEN = oval(2, 4, 47, 47, 80), RIM = OPEN.map(([x, y]) => [(Math.asin(Math.max(-1, Math.min(1, x / HOOD.at(y).a))) * 180) / Math.PI, y] as P2);

/** How she stands: tall and light, the weight on one foot, the other toe back; one arm up and out holding the shawl's corner
 *  to the wind, the incense held low and out to the other side. */
const STANCE: Stance<SuitPose> = { deg: DEG, pose: {
  still: true, xp: 'happy', post: { hip: 10, chest: -7, hips: -0.08, shoulders: 0.1 },
  arms: [{ s: [-36, 84, 0], e: [-76, 48, -8], h: [-100, -6, -10] }, { s: [36, 84, 0], e: [60, 114, 10], h: [88, 132, 22] }],
  legs: [[[-14, 138, 0], [-12, 168, 8], [-8, 199, 12]], [[14, 138, 0], [17, 168, 4], [20, 199, 2]]], feet: [{ yaw: 14 }, { yaw: 6 }],
  head: { turn: 12, tilt: -7, gaze: [-0.3, -0.1] },
} };

/** The sail: from behind her head out to her hand, down past her hip, in to her back. Picture points, from the frame. */
function sailPts(F: Frame) {
  const h = F.arms[0][2], s = F.arms[0][0], head = F.inHead([-34, -40, -30])[0], back = F.inHead([-46, 30, -30])[0];
  const tip: P2 = [h[0] + 2, h[1] + 2], low: P2 = [h[0] - 64, 156], hip: P2 = [s[0] + 4, 150];
  return { tip, low, hip, head: [head[0], head[1]] as P2, back: [back[0], back[1]] as P2 };
}
/** A curve from a to b bowed out by k, with w waves of size r along it. */
function wavy(a: P2, b: P2, k: number, w: number, r: number, m = 24): P2[] {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  return Array.from({ length: m + 1 }, (_, i) => { const u = i / m, o = k * 4 * u * (1 - u) + r * Math.sin(u * Math.PI * w * 2) * Math.sin(u * Math.PI); return [a[0] + dx * u + nx * o, a[1] + dy * u + ny * o] as P2; });
}
/** The sail's picture: a wide soft shawl pulled out from the fist at its corner, its free edge rippling, a red border with
 *  gold dots and a fringe along the bottom, folds fanning from the grip. */
function sailArt(F: Frame) {
  const P = sailPts(F), top = wavy(P.head, P.tip, -14, 0, 0, 12), free = wavy(P.tip, P.low, 30, 1.5, 6), hem = wavy(P.low, P.hip, 12, 1.5, 5), back = wavy(P.hip, P.back, 4, 0, 0, 8);
  const out = poly([...top, ...free.slice(1), ...hem.slice(1), ...back.slice(1)]);
  const lift = (Q: P2[], k: number): P2[] => Q.map(([x, y], i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x + ((b[1] - a[1]) / l) * k, y - ((b[0] - a[0]) / l) * k]; });
  const edge = [...free, ...hem.slice(1)], band = poly([...edge, ...lift(edge, 13).reverse()]);
  const folds = [0.25, 0.45, 0.65, 0.85].map((u) => { const e = edge[Math.round(u * (edge.length - 1))], g: P2 = [P.tip[0] + 8, P.tip[1] + 10], m: P2 = [mix(g[0], e[0], 0.55) + 10, mix(g[1], e[1], 0.55) + 4]; return leaf(soften([g, m, e], 6), 6.5 + u * 2); });
  const dots = lift(edge, 6.5).filter((_, i) => i % 3 === 1).map(([x, y]) => `<circle cx="${n(x)}" cy="${n(y)}" r="2.3" fill="${GOLD}"/>`).join('');
  const fringe = hem.filter((_, i) => i % 2 === 0).map(([x, y], i) => { const a = hem[Math.min(hem.length - 1, i * 2 + 1)]; void a; return `M${n(x)},${n(y)}l${n(-1.5)},${n(9)}`; }).join('');
  return line(fringe, GOLD, 3.2) + mass([out], SHAWL, { dx: -10, dy: -4, cast: folds, over: mass([band], BORDER, { dx: -3, dy: -2, over: dots }) + line(curve(edge), GOLD, 2.6) });
}

/** The top of the dabqaad's bowl, where the smoke leaves it. */
function potTop(F: Frame): V3 { const [, e1, w1] = F.arms[1], a1 = Math.atan2(w1[1] - e1[1], w1[0] - e1[0]); return [w1[0] + Math.cos(a1) * 30, w1[1] + Math.sin(a1) * 30 - 2 - 56, 0]; }
const RIB = 10, RIB_L = 360, SHEET: P2 = [0, 120], TENT: P2 = [0, 168];
/** The smoke: one soft curling ribbon, thin where it leaves the bowl, widening as it goes, a pale strand twisting in it. */
function ribbonArt() {
  // (billows along its length, thin at the bowl; flat shapes only, no lines, like every other drawing in the set)
  const m = 64, wd = (u: number) => (3 + 15 * Math.pow(u, 0.7)) * (1 + 0.28 * Math.sin(u * Math.PI * 9) * u) * Math.sqrt(Math.min(1, (1.0001 - u) / 0.1));
  const mid = (u: number) => Math.sin(u * Math.PI * 4) * 4 * u, band = (k: number, sh = 0) => poly([...Array.from({ length: m + 1 }, (_, i) => { const u = i / m; return [u * RIB_L, mid(u) + sh * wd(u) - k * wd(u)] as P2; }), ...Array.from({ length: m + 1 }, (_, i) => { const u = 1 - i / m; return [u * RIB_L, mid(u) + sh * wd(u) + k * wd(u)] as P2; })]);
    // (no lines: two flat overlapping bands, the lighter one curling the other way inside the first)
  const inner = (u: number) => mid(u) + Math.sin(u * Math.PI * 5 + 1) * 0.35 * wd(u), band2 = poly([...Array.from({ length: m + 1 }, (_, i) => { const u = i / m; return [u * RIB_L, inner(u) - 0.42 * wd(u)] as P2; }), ...Array.from({ length: m + 1 }, (_, i) => { const u = 1 - i / m; return [u * RIB_L, inner(u) + 0.42 * wd(u)] as P2; })]);
  return { svg: `<path d="${band(1)}" fill="#93A3C2" fill-opacity=".55"/><path d="${band2}" fill="#C6D0E4" fill-opacity=".6"/>`, box: [-6, -34, RIB_L + 12, 68] as [number, number, number, number] };
}
/** The garbasaar on its own, falling: a long shawl in the air, its border and fringe, waving as it comes down. */
function sheetArt() {
  // (soft rounded corners, each end curling over on itself so its underside shows, three folds that the wave moves)
  const [cx, cy] = SHEET, top = wavy([cx - 104, cy - 28], [cx + 104, cy - 30], -12, 1, 5), bot = wavy([cx + 108, cy + 28], [cx - 108, cy + 30], -12, 1, 5);
  const out = poly(soften([[cx - 116, cy - 6], ...top, [cx + 118, cy - 4], ...bot], 14)), band = poly([...bot, ...bot.map(([x, y]) => [x, y - 12] as P2).reverse()]);
  const curl = (d: number) => mass([poly(soften([[cx + d * 92, cy - 30], [cx + d * 120, cy - 20], [cx + d * 124, cy + 4], [cx + d * 112, cy + 22], [cx + d * 100, cy + 4], [cx + d * 98, cy - 16]], 6))], { c: '#D9692A', sh: '#8A2A16', op: 0.4 }, { dx: d * 3, dy: -2, over: line(curve(soften([[cx + d * 120, cy - 18], [cx + d * 122, cy + 6], [cx + d * 110, cy + 20]], 4)), BORDER.c, 4) });
  const fringe = bot.filter((_, i) => i % 2 === 0 && i > 1 && i < bot.length - 2).map(([x, y]) => `M${n(x)},${n(y)}l0,9`).join('');
  const folds = [-62, -14, 40].map((x, i) => leaf(soften([[cx + x, cy - 26], [cx + x + (i - 1) * 10, cy], [cx + x - 4, cy + 22]], 6), 7));
  return line(fringe, GOLD, 3.2) + mass([out], SHAWL, { dx: -6, dy: -6, cast: folds, over: mass([band], BORDER, { dx: -2, dy: -2, over: bot.filter((_, i) => i % 3 === 1).map(([x, y]) => `<circle cx="${n(x)}" cy="${n(y - 6)}" r="2.3" fill="${GOLD}"/>`).join('') }) + line(curve(bot), GOLD, 2.4) }) + curl(-1) + curl(1);
}
/** Landed: the shawl lies over her like a little tent, a red border and fringe round its foot on the ground. */
function tentArt() {
  const [cx] = TENT, foot = 212, P: P2[] = soften([[cx - 112, foot], [cx - 96, foot - 40], [cx - 64, foot - 92], [cx - 20, foot - 116], [cx + 24, foot - 114], [cx + 66, foot - 88], [cx + 96, foot - 38], [cx + 114, foot]], 10);
  const rim = wavy([cx + 114, foot], [cx - 112, foot], 6, 2, 3), band = poly([...rim, ...rim.map(([x, y]) => [x, y - 13] as P2).reverse()]);
  const fringe = rim.filter((_, i) => i % 2 === 0).map(([x, y]) => `M${n(x)},${n(y)}l0,8`).join('');
  const folds = [[-50, -0.5], [0, 0], [48, 0.5]].map(([x, k]) => leaf(soften([[cx + x * 0.3, foot - 110], [cx + x * 0.8 + k * 6, foot - 60], [cx + x * 1.1, foot - 10]], 6), 7));
  return `<ellipse cx="${cx}" cy="${foot + 2}" rx="120" ry="10" fill="#000" fill-opacity=".12"/>` + line(fringe, GOLD, 3.2) + mass([poly([...P, ...rim])], SHAWL, { dx: -10, dy: -6, cast: folds, over: mass([band], BORDER, { dx: -2, dy: -2, over: rim.filter((_, i) => i % 3 === 1).map(([x, y]) => `<circle cx="${n(x)}" cy="${n(y - 6.5)}" r="2.3" fill="${GOLD}"/>`).join('') }) + line(curve(rim), GOLD, 2.4) });
}
/** How the sail moves: it fills round (the free edge out to a circle about its middle, the edge at her back and the corner in
 *  her fist stay), and a ripple runs along it (two waves a quarter apart, so the play can turn them into one that travels). */
function sailMoves(F: Frame) {
  const P = sailPts(F), c: P2 = [mix(mix(P.tip[0], P.low[0], 0.5), P.hip[0], 0.3), mix(mix(P.tip[1], P.low[1], 0.5), P.hip[1], 0.3)];
  const free = [...wavy(P.tip, P.low, 30, 0, 0), ...wavy(P.low, P.hip, 12, 0, 0).slice(1)], R = Math.max(...free.map(([x, y]) => Math.hypot(x - c[0], y - c[1]))) * 1.04;
  // (the edge's distance from the middle, by direction: the sail's own shape, to be pushed out to a circle)
  const edgeAt = (a: number) => { let best = 1e9, r = R * 0.6; for (const [x, y] of free) { const b = Math.atan2(y - c[1], x - c[0]), d = Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a))); if (d < best) { best = d; r = Math.hypot(x - c[0], y - c[1]); } } return r; };
  const back = [P.head, P.back, P.hip], segD = (x: number, y: number) => Math.min(...back.slice(1).map((b, i) => { const a = back[i], dx = b[0] - a[0], dy = b[1] - a[1], u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - a[0] - dx * u, y - a[1] - dy * u); }));
  const w = (x: number, y: number) => soft((segD(x, y) - 6) / 46) * soft((Math.hypot(x - P.tip[0], y - P.tip[1]) - 8) / 34);
  const fill = { by: 'fill', d: (_p: V3, x: number, y: number): V3 => { const a = Math.atan2(y - c[1], x - c[0]), k = R / Math.max(20, edgeAt(a)) - 1; return [(x - c[0]) * (k + 0.16) * w(x, y), (y - c[1]) * k * 0.92 * w(x, y) - 10 * w(x, y), 0]; } };
  const rip = (by: string, ph: number) => ({ by, d: (_p: V3, x: number, y: number): V3 => { const a = Math.atan2(y - c[1], x - c[0]), r = Math.hypot(x - c[0], y - c[1]) / R, q = 7 * Math.sin(a * 3 + ph) * w(x, y) * r; return [Math.cos(a) * q, Math.sin(a) * q, 0]; } });
  // (the smoke inside it: soft pale clouds in the shawl's middle, seen through the voile of it)
  const haze = `<defs><radialGradient id="smz"><stop offset="0" stop-color="#FFF4E0" stop-opacity=".55"/><stop offset="1" stop-color="#FFF4E0" stop-opacity="0"/></radialGradient></defs><ellipse cx="${n(c[0] - 6)}" cy="${n(c[1] + 4)}" rx="${n(R * 0.62)}" ry="${n(R * 0.5)}" fill="url(#smz)"/>`;
  const E: P2 = [P.tip[0] - 40, P.tip[1] + 50], enter = { by: 'enter', d: (_p: V3, x: number, y: number): V3 => { const k = Math.exp(-((Math.hypot(x - E[0], y - E[1]) / 60) ** 2)) * w(x, y), a = Math.atan2(y - c[1], x - c[0]); return [Math.cos(a) * 16 * k, Math.sin(a) * 16 * k - 5 * k, 0]; } };
  return { morph: [fill, rip('ripA', 0), rip('ripB', Math.PI / 2), enter], haze, mid: c, R };
}

// ---------- the scene
const LOOP = 8.4, O = 2.4;
/** Its moments. */
const T = { land: 1.1, wig: 1.32, pop: 1.86, home: 2.25, idea: O + 0.9, waft: O + 1.45, puff1: O + 1.9, puff2: O + 2.4, puff3: O + 2.9, lift: O + 3.45, high: O + 4.1, let: O + 4.75, down: O + 5.15, touch: O + 6.05, laugh: O + 6.3, back: O + 7.3 };
/** The idea: a sly look down at the dabqaad, the head tipped to it. */
const IDEA: Pose = { a1: 40, b1: 34, w1: -15, hy: -16, hr: 10, hp: -8, hh: 4, bend: 2, roll: 2, px: 2 };
/** Wafting: the dabqaad up high and out, swirled like a call: come, come into the shawl. */
const up1 = (a: number, b: number): Pose => ({ a1: a, b1: b, w1: 19.23 - b });
const WAFT: Pose = { ...up1(-30, -64), f1: 32, s1: -12, hy: 10, hr: -10, hp: 10, hh: -6, bend: -3, bend2: -5, roll: -3, px: -2 };
/** Lift-off: up and away, toes stretched long, the sail a full round over her, the incense flung out for balance, eyes wide. */
const LIFT: Pose = { a0: 236, b0: 256, f0: 46, s0: -18, ...up1(-6, -24), f1: 32, s1: -16, fill: 1, hp: 16, hr: -6, hy: 4, hh: -9, tall: 1.1, py: -6, press: -0.03, bend: -6, bend2: -8, heel0: 56, heel1: 64, x0: -8, x1: 10, roll: -4 };
/** Laughing on the ground again: folded a little, the head down, shoulders up. */
const LAUGH: Pose = { a1: 40, b1: 50, w1: -30, s0: -6, s1: -8, hp: -10, hr: 8, hy: 6, hh: 6, bend: 6, bend2: 6, tall: 0.97, py: 4, press: 0.02, roll: 3 };
const R0 = { a0: 224.18605099703805, b0: 246.96359613142454, f0: 45.739221279991426 };

const beats: Move[] = [
  // ---- the opening: the garbasaar floats down out of the sky alone and settles like a little tent; it twitches; she pops
  //      up out from under it and it flies up into her hand, full of air, then settles round her
  { at: 0, in: 0.001, feel: 'soft', to: { press: 0.1, tall: 0.85, py: 14, fill: 1 } },
  { at: T.pop - 0.01, in: 0.001, feel: 'soft', to: { press: 0.08, tall: 0.86, py: 12, fill: 1, hp: -8, hh: 8 } },
  { at: T.pop, in: 0.14, feel: 'snap', to: { press: -0.04, tall: 1.12, py: -12, up: 26, heel0: 30, heel1: 36, hp: 14, hh: -8, s0: -14, s1: -10 } },
  { at: T.pop + 0.2, in: 0.18, feel: 'soft', to: { up: 0, press: 0.05, tall: 0.96, py: 8, heel0: 0, heel1: 0, hp: -4, hh: 4 } },
  { at: T.pop + 0.3, in: 0.4, feel: 'soft', to: { fill: 0 } },
  { at: T.home, in: 0.3, feel: 'pop', to: 'rest', lag: leads(0.03, 0, 0.05) },
  // ---- the round: the incense goes up into the shawl
  { at: T.idea, in: 0.3, feel: 'pop', to: IDEA, lag: leads(0.06, 0, 0) },
  { at: T.waft, in: 0.3, feel: 'pop', to: WAFT, lag: leads(0, 0.03, 0.05) },
  ...[0, 1, 2, 3].map((j): Move => ({ at: T.waft + 0.32 + j * 0.26, in: 0.24, feel: 'soft', to: j % 2 ? up1(-30, -64) : up1(-14, -86) })),
  // (it fills in steps, and with each she goes up a little more on her toes, and looks up at it)
  { at: T.puff1, in: 0.16, feel: 'pop', to: { fill: 0.3, heel0: 10, heel1: 14, tall: 1.02, py: -2 } },
  { at: T.puff2, in: 0.16, feel: 'pop', to: { fill: 0.58, heel0: 20, heel1: 26, tall: 1.04, py: -4, hy: 18, hr: -14, a0: 230 } },
  { at: T.puff3, in: 0.16, feel: 'pop', to: { fill: 0.82, heel0: 32, heel1: 40, tall: 1.06, py: -6, s0: -10, a0: 234, b0: 254 } },
  { at: T.lift - 0.12, in: 0.1, feel: 'soft', to: { tall: 0.97, py: 3, heel0: 24, heel1: 30 } },
  { at: T.lift, in: 0.26, feel: 'snap', to: { ...LIFT, up: 70 }, lag: leads(0, 0.02, 0.04) },
  { at: T.high, in: 0.55, feel: 'soft', to: { up: 96, ...up1(4, -10), hy: -4, hr: 6 } },
  // (she lets a little out at the corner: a puff of smoke escapes, the sail sags, and down she floats like a leaf)
  { at: T.let, in: 0.18, feel: 'pop', to: { fill: 0.6, a0: 230, s0: -6, hy: -18, hr: -8, hp: 4 } },
  { at: T.down, in: 0.9, feel: 'soft', to: { up: 0 } },
  { at: T.down, in: 0.45, feel: 'soft', to: { px: 8, roll: 5, hr: 8, x0: 4, x1: -4 } }, { at: T.down + 0.45, in: 0.45, feel: 'soft', to: { px: -6, roll: -4, hr: -6, x0: -4, x1: 6 } },
  { at: T.touch, in: 0.12, feel: 'snap', to: { press: 0.05, py: 9, heel0: 0, heel1: 0, x0: 0, x1: 0, px: 0, tall: 0.95, fill: 0.2 } },
  { at: T.laugh, in: 0.3, feel: 'pop', to: { ...LAUGH, fill: 0, ...R0, s0: -6 }, lag: leads(0.03, 0, 0.04) },
  { at: T.back, in: 0.4, feel: 'soft', to: 'rest', lag: leads(0.03, 0, 0.05) },
];

export const somali: Costume = {
  id: 'somali', who: { body: 1, skin: SKIN_I, hair: 0, beard: 0 }, stance: STANCE, heads: [0, 30], swaps: [15],
  film: { bg: 'F5E0D6', at: [-10, 20], high: 540 },
  own(F) {
    const tp = sailPts(F).tip, pt = potTop(F), o: Record<string, { on: string; at: V3 }> = { whiffB: { on: 'hand0', at: [tp[0], tp[1], 0] }, midB: { on: 'chest', at: [sailMoves(F).mid[0], sailMoves(F).mid[1], 0] }, topB: { on: 'head', at: F.inHead([-10, -250, 0])[0] }, sheetB: { on: 'world', at: [SHEET[0], SHEET[1], 0] }, tentB: { on: 'world', at: [TENT[0], TENT[1], 0] } };
    o.potB = { on: 'hand1', at: pt }; const P0 = sailPts(F); o.inB = { on: 'hand0', at: [P0.tip[0] - 40, P0.tip[1] + 46, 0] };
    return o;
  },
  body(f, F, k) {
    const v = F.view, B = DIRAC, bodyD = B.outline(v, 48, HEM), deepB = deepLathe(B, v), shade = headShade(f, v, F.pose, 2, 10), legs = F.pose.legs;
    // ---- under the hem only her sandals
    const foot = (i: 0 | 1) => {
      const a = legs[i][2], yaw = ((i ? 1 : -1) * (F.pose.feet?.[i].yaw ?? 8) * Math.PI) / 180, c = Math.cos(yaw), q = Math.sin(yaw), Pp = (x: number, y: number, z: number): P3 => [a[0] + x * c + z * q, y, a[2] + 3 - x * q + z * c], yd = (yaw * 180) / Math.PI;
      return mass([new Egg(Pp(0, 210, 12), [13.5, 4.5, 24], 0, yd).outline(v)], SOLE) + mass([new Egg(Pp(0, 206, 16), [12, 6, 18], -3, yd).outline(v)], { c: SKIN.c, sh: SKIN.sh, op: 0.5 }, { dx: -2, dy: -2 });
    };
    // ---- aloft: the feet hang, toes stretched down, a sandal strap over each
    const pointed = (i: 0 | 1) => { const x = legs[i][2][0] + (i ? 3 : -3), d = i ? 4 : -2, SK = { c: SKIN.c, sh: SKIN.sh, op: 0.5 }; const P: P2[] = soften([[x - 7, 192], [x + 6, 192], [x + 7, 200], [x + 9 + d * 0.5, 208], [x + 7 + d, 217], [x + 2 + d, 221], [x - 3 + d * 0.6, 218], [x - 6, 210], [x - 9, 202]], 5), sole: P2[] = soften([[x + 9 + d * 0.5, 210], [x + 7 + d, 218], [x + 2 + d, 222], [x - 3 + d * 0.6, 219]], 4); return mass([poly(P)], SK, { dx: -2, dy: -1 }) + line(curve(sole), SOLE.c, 3.2) + line(curve(soften([[x - 6, 207], [x + 1, 204], [x + 8, 205]], 3)), SOLE.c, 3.4) + `<circle cx="${n(x + 1)}" cy="${n(204.5)}" r="2.2" fill="${GOLD}"/>`; };
    // ---- the dirac: voile, gold round the neck, three big pale blossoms near the hem, soft folds where it falls
    const neck = (y: number): P2[] => Array.from({ length: 37 }, (_, q) => { const t = -180 + q * 10; return [t, y + 3 * Math.cos((t * Math.PI) / 180)]; });
    const band = B.patch([...neck(50), ...neck(56).reverse()], v);
    const bloom = (th: number, y: number, r: number) => [0, 72, 144, 216, 288].map((a) => fill(B.decal(th, y, oval(Math.cos((a * Math.PI) / 180) * r * 0.55, Math.sin((a * Math.PI) / 180) * r * 0.55, r * 0.5, r * 0.32, 18, a), v), VOILE.hi!)).join('') + fill(B.decal(th, y, oval(0, 0, r * 0.22, r * 0.22, 12), v), GOLD);
    const blooms = bloom(-30, 176, 15) + bloom(18, 168, 13) + bloom(60, 180, 14) + bloom(-70, 160, 11);
    const folds = [[-40, 140, 196, -6], [-8, 144, 198, 3], [26, 140, 196, 5], [56, 138, 194, 8]].map(([t, y0, y1, b]) => B.fold([[t, y0], [t + b * 0.5, (y0 + y1) / 2], [t + b, y1]], v, 5));
    const chainP = Array.from({ length: 19 }, (_, q): P2 => { const t = -60 + q * (120 / 18); return [t, 72 + 14 * Math.cos((t * Math.PI) / 120)]; });
    const coins = chainP.filter((_, q) => q % 3 === 0).map(([t, y], q) => fill(B.decal(t, y + 5, oval(0, 0, q === 3 ? 6.5 : 4, q === 3 ? 7.5 : 4.6, 16), v), GOLD) + fill(B.decal(t, y + 5, oval(-1, -1, q === 3 ? 2.6 : 1.6, q === 3 ? 3 : 1.8, 10), v), '#FFF1B8')).join('');
    const necklace = line(B.line(chainP, v), GOLD, 2.6) + coins;
    const dress = mass([bodyD], VOILE, { dx: -14, dy: -5, cast: [shade, ...folds], over: blooms + necklace + mass([band], { c: GOLD, sh: '#B07A1A', op: 0.4 }, { dx: -1, dy: -1 }) + line(B.ring(() => 197, v), GOLD, 3) });
    // ---- the dabqaad: a clay goblet, a carved band, embers in the bowl, a thread of smoke
    const [, e1, w1] = F.arms[1], a1 = Math.atan2(w1[1] - e1[1], w1[0] - e1[0]), hc: P2 = [w1[0] + Math.cos(a1) * 30, w1[1] + Math.sin(a1) * 30 - 2], D = (x: number, y: number): P2 => [hc[0] + x, hc[1] + y];
    const pot = poly(soften([D(-20, -52), D(-17, -39), D(-7, -32), D(-4, -14), D(-4, 10), D(-14, 18), D(-15, 24), D(15, 24), D(14, 18), D(4, 10), D(4, -14), D(7, -32), D(17, -39), D(20, -52)], 3));
    const carve = [-12, -4, 4, 12].map((x) => `<path d="M${n(D(x - 3.4, -47)[0])},${n(D(x, -47)[1])}L${n(D(x, -40)[0])},${n(D(x, -40)[1])}L${n(D(x + 3.4, -47)[0])},${n(D(x, -47)[1])}Z" fill="#F4E2C8"/>`).join('');
    const dab = mass([pot], CLAY, { dx: -3, dy: -2, over: carve + line(poly([D(-14, 18), D(14, 18)], false), '#F4E2C8', 2.4) + `<path d="${poly(oval(D(0, -52)[0], D(0, -52)[1], 20, 5, 22))}" fill="#3A160A"/><path d="${poly(oval(D(-2, -53)[0], D(-2, -53)[1], 10, 2.6, 16))}" fill="#FF7A2A"/><circle cx="${n(D(5, -53)[0])}" cy="${n(D(5, -53)[1])}" r="2.4" fill="#FFD25A"/>` });
    const smoke = [[-6, 0], [5, 1], [0, 2]].map(([x, q]) => { const c = D(x, -58), pts = soften([c, [c[0] - 9, c[1] - 16], [c[0] + 7, c[1] - 32], [c[0] - 8, c[1] - 50], [c[0] + 4, c[1] - 66 - q * 8]], 6); return `<path d="${leaf(pts, 6.5 - q * 1.5, true)}" fill="#E8E4F0" fill-opacity="${0.75 - q * 0.15}"/>`; }).join('');
    const cuff = (i: 0 | 1) => clothCuff(k, i, { tone: VOILE, trim: GOLD, w: [10.5, 13], long: 10 });
    const W: [number, number, number] = [14, 12.5, 11], far = F.far, near = F.near;
    const arm = (i: 0 | 1): Piece[] => [...k.hand(i, { part: 'back' }), ...(i === 1 ? [{ name: 'dab', svg: dab + smoke, on: 'hand1', cell: 40, placed: true }] : []), ...k.hand(i, { part: 'front' }), ...(i === 0 ? [{ name: 'tuft', svg: tuft, on: 'hand0', cell: 40, placed: true }] : []), k.arm(i, W, SLEEVE), cuff(i)];
    const s0 = F.arms[0][0], drapeP: P2[] = soften([[-46, 46], [-24, 58], [-14, 76], [-12, 100], [-20, 124], [-30, 140], [s0[0] - 16, 142], [s0[0] - 18, 110], [s0[0] - 14, 80], [-54, 54]], 8);
    const drapeEdge = soften([[-24, 58], [-14, 76], [-12, 100], [-20, 124], [-30, 140]], 8), drapeIn = drapeEdge.map(([x, y]) => [x - 9, y + 1] as P2);
    const drape = mass([poly(drapeP)], SHAWL, { dx: -6, dy: -4, cast: [leaf(soften([[-50, 60], [-34, 92], [-40, 132]], 6), 7), leaf(soften([[-30, 64], [-22, 96], [-28, 128]], 6), 5)], over: mass([poly([...drapeEdge, ...drapeIn.reverse()])], BORDER, { dx: -2, dy: -1 }) + line(curve(drapeEdge), GOLD, 2.4) });
    const tuft = (() => { const [, e0, w0] = F.arms[0], a = Math.atan2(w0[1] - e0[1], w0[0] - e0[0]), c: P2 = [w0[0] + Math.cos(a) * 24, w0[1] + Math.sin(a) * 24 - 16]; const T: P2[] = soften([[c[0] - 12, c[1] + 6], [c[0] - 6, c[1] - 6], [c[0] + 4, c[1] - 12], [c[0] + 18, c[1] - 4], [c[0] + 22, c[1] + 12], [c[0] + 10, c[1] + 8], [c[0] + 2, c[1] + 10]], 4), E: P2[] = soften([[c[0] + 4, c[1] - 12], [c[0] + 18, c[1] - 4], [c[0] + 22, c[1] + 12]], 4); return mass([poly(T)], SHAWL, { dx: -3, dy: -3, over: line(poly(E, false), BORDER.c, 4) + E.filter((_, i) => i % 3 === 1).map(([x, y]) => `<path d="M${n(x)},${n(y)}l2,7" stroke="${GOLD}" stroke-width="2.4" stroke-linecap="round"/>`).join('') }); })();
    const SM = sailMoves(F), tp = sailPts(F).tip, WHIFF = [[0, -6, 9], [10, -14, 7], [-6, -18, 6], [4, -26, 5]].map(([x, y, r]) => `<circle cx="${n(tp[0] + x)}" cy="${n(tp[1] + y)}" r="${r}" fill="#F2EEF6" fill-opacity=".85"/>`).join('');
    const sailOn = (p: V3) => { const h = F.arms[0][2], d = Math.hypot(p[0] - h[0], p[1] - h[1]), u = Math.exp(-((d / 70) ** 2)); return [['hand0', u], ['chest', 1 - u]] as [string, number][]; };
    return [
      { kind: 'strip', name: 'smoke', pic: ribbonArt(), line: 'smoke', at: Array.from({ length: RIB }, (_, i) => (i / (RIB - 1)) * RIB_L), round: 0, cols: 60, rows: 4, when: { by: 'smokeOn', is: 1 } } as Piece,
      { name: 'sheet', svg: sheetArt(), on: 'sheetB', cell: 12, placed: true, morph: [{ by: 'sw', d: (_p: V3, x: number, y: number): V3 => [3 * Math.cos((x - SHEET[0]) / 30), 14 * Math.sin((x - SHEET[0]) / 34) + 0.06 * (y - SHEET[1]) * Math.cos((x - SHEET[0]) / 34), 0] }, { by: 'sw2', d: (_p: V3, x: number, y: number): V3 => [-3 * Math.sin((x - SHEET[0]) / 30), 14 * Math.cos((x - SHEET[0]) / 34) - 0.1 * (y - SHEET[1]) * Math.sin((x - SHEET[0]) / 40), 0] }], when: { by: 'stage', is: 1 } },
      { name: 'tent', svg: tentArt(), on: 'tentB', cell: 10, placed: true, morph: [{ by: 'bump', d: (_p: V3, x: number, y: number): V3 => { const k = Math.exp(-(((x - 6) / 34) ** 2)) * soft((200 - y) / 60); return [0, -22 * k, 0]; } }, { by: 'sq', d: (_p: V3, x: number, y: number): V3 => [x * 0.12, (212 - y) * 0.2, 0] }], when: { by: 'stage', is: 2 } },
      ...k.floor({ rx: 70 }),
      { name: 'sail', svg: sailArt(F), on: sailOn, cell: 10, placed: true, morph: SM.morph },
      { name: 'haze', svg: SM.haze, on: sailOn, cell: 10, placed: true, morph: SM.morph, fade: 'haze' },
      { name: 'whiff', svg: WHIFF, on: 'whiffB', cell: 40, placed: true },
      ...(far === 1 ? arm(1) : []), ...(far === 0 ? arm(0) : []),
      { ...k.foot(far, foot(far)), when: { by: 'aloft', is: 0 } }, { ...k.foot(near, foot(near)), when: { by: 'aloft', is: 0 } },
      ...([far, near] as const).map((i): Piece => ({ name: `point${i}`, svg: pointed(i), on: `cuff${i}`, cell: 6, placed: true, when: { by: 'aloft', is: 1 } })),
      { name: 'neck', svg: fill(new Lathe([[40, 18, 18], [60, 20, 19]]).outline(v), SKIN.c), on: 'neck', cell: 40 },
      { name: 'dress', svg: dress, on: F.robe(0.25), deep: deepB, cell: 8, morph: [k.breath(0.02)] },
      { name: 'drape', svg: drape, on: (p: V3) => F.trunk(p[1]), cell: 8 },
      HEAD,
      ...(near === 1 ? arm(1) : []), ...(near === 0 ? arm(0) : []),
    ];
  },
  head(f, v) {
    const hole = HOOD.patch(RIM, v), cloth = HOOD.outline(v), shows = v.c > -0.3;
    const under = `<g opacity=".28"><path fill-rule="evenodd" d="M-200,-200H200V200H-200Z${shift(hole, 3, 6)}" fill="#8A2A1C"/></g>`;
    const folds = [[[-66, -14], [-64, 18], [-48, 44], [-16, 58], [14, 62]], [[64, 26], [48, 44], [26, 54]], [[150, -14], [156, 20], [150, 54]]].map((p) => HOOD.fold(p as P2[], v, 6));
    const edge = HOOD.patch([...RIM, ...RIM.map(([t, y]) => [t * 1.12, y * 1.08 + 1] as P2).reverse()], v);
    return [
      { name: 'well', svg: fill(curve(RIM.map(([t, y]) => { const p = HOOD.pt(t, y); return [v.x(p), y] as P2; }), true), '#C9663E'), deep: () => 20, on: 'head' },
      { name: 'face', svg: (q) => `<g transform="translate(${n(v.s * 5)} 0)">${inside(HEAD_D, bareFace(f, v, q, under))}</g>`, deep: bareDeep(v), on: 'head', cell: 9 },
      { name: 'lit', svg: (() => { const at = (x: number, y: number, z: number) => { const [X, Y] = v.at([x, y, z]); return [n(X + v.s * 5), n(Y)]; }; const [cx, cy] = at(-25, 26, 40), [nx, ny] = at(7, 13, 54);
        // (two flat, clean-edged lit shapes in a warmer, lighter brown: a soft round patch low on the near cheek and a drop on the nose tip)
        return `<ellipse cx="${cx}" cy="${cy}" rx="12" ry="7" transform="rotate(-12 ${cx} ${cy})" fill="#A0633C"/><ellipse cx="${nx}" cy="${ny}" rx="3.2" ry="4" fill="#A9693F"/>`; })(), deep: (x: number, y: number) => bareDeep(v)(x, y) + 1, on: 'head', cell: 9 },
      { name: 'hood', svg: mass([cloth], SHAWL, { dx: -9, dy: -7, cut: shows ? hole : undefined, cast: folds, over: shows && edge ? mass([edge], BORDER, { dx: -2, dy: -2 }) : '' }), deep: (x: number, y: number) => deepLathe(HOOD, v)(x, Math.max(y, -58)), on: 'head', cell: 9 },
    ];
  },
  play: {
    open: O, loop: LOOP, base: { fill: 0, haze: 0 }, beats, lag: { fill: 0.03, haze: 0 },
    faces: {
      warm: { xp: 'happy', gaze: [-0.3, -0.1] }, part: { xp: 'happy', act: { mouth: 'part' } }, oh: { xp: 'wow', act: { mouth: 'oh' } },
      dome: { xp: 'happy', gaze: [-0.4, -0.7], act: { mouth: 'part' } },
      sly: { xp: 'aside', gaze: [0.8, 0.6], act: { mouth: 'side', lids: { l: [0.35, 0.15], r: [0.35, 0.15] } } },
      waft: { xp: 'happy', gaze: [-0.7, -0.6], act: { mouth: 'side' } }, look: { xp: 'wow', gaze: [-0.8, -0.8], act: { mouth: 'oh' } },
      wide: { xp: 'excited', gaze: [0.2, 0.7], act: { mouth: 'oh', lids: { l: [0, 0], r: [0, 0] } } }, wideL: { xp: 'excited', gaze: [-0.6, 0.8], act: { mouth: 'gasp', lids: { l: [0, 0], r: [0, 0] } } }, glee: { xp: 'excited', gaze: [0.5, 0.3], act: { mouth: 'cheer', lids: { l: [0.12, 0.12], r: [0.12, 0.12], arch: 1 } } },
      oops: { xp: 'wow', gaze: [-0.8, -0.7], act: { mouth: 'oh', lids: { l: [0.1, 0.1], r: [0.1, 0.1] } } },
      laugh: { xp: 'excited', act: { mouth: 'cheer', lids: { l: [0.7, 0.7], r: [0.7, 0.7], arch: 1, shut: true } } },
    },
    mood: [[0, 'dome'], [0.6, 'dome/half'], [0.66, 'dome'], [T.land - 0.04, 'oh'], [T.land + 0.08, 'laugh'], [T.home + 0.1, 'warm/half'], [T.home + 0.16, 'warm'],
      [O, 'warm'], [O + 0.5, 'warm/half'], [O + 0.55, 'warm'], [T.idea, 'part'], [T.idea + 0.05, 'sly'], [T.waft, 'waft'], [T.puff2, 'look'], [T.lift - 0.04, 'oh'], [T.lift + 0.02, 'wide'], [T.lift + 0.32, 'wideL'], [T.lift + 0.56, 'wide'],
      [T.high, 'glee'], [T.let, 'oops'], [T.down + 0.3, 'glee'], [T.touch, 'oh'], [T.laugh, 'laugh'], [T.back, 'warm/half'], [T.back + 0.06, 'warm']],
    hands: [[[0, 'fist']], [[0, 'fist']]],
    play({ t, C }) {
      // (aloft: she bobs on it)
      const kick = soft((t - T.lift) / 0.1) * (1 - soft((t - T.high) / 0.2)); C.x0 += Math.sin(t * 15) * 10 * kick; C.x1 -= Math.sin(t * 15) * 10 * kick; C.heel0 += Math.sin(t * 15 + 1) * 14 * kick; C.heel1 -= Math.sin(t * 15 + 1) * 14 * kick; C.b1 += Math.sin(t * 11) * 14 * kick; C.w1 -= Math.sin(t * 11) * 14 * kick;
      const air = soft((t - T.lift) / 0.3) * (1 - soft((t - T.touch + 0.3) / 0.3)); C.up += Math.sin((t - T.lift) * 5.2) * 5 * air; C.heel0 += Math.sin((t - T.lift) * 4.1) * 5 * air; C.heel1 += Math.sin((t - T.lift) * 4.1 + 1.4) * 5 * air;
      C.haze = Math.min(1, Math.max(0, C.fill * 1.3));
    },
    own(q: Now) {
      const { t, C, P, p, L } = q, set = (k: string, s: number, dx = 0, dy = 0) => { const M = P[k]; P[k] = mat(grown(Array.from(M).slice(0, 9), Math.max(0.001, s), Math.max(0.001, s)), [M[9] + dx, M[10] + dy, M[11]]); };
      if (Math.abs(C.up) > 1) { set('sole0', 0); set('sole1', 0); }
      p.aloft = C.up > 14 ? 1 : 0;
      // (the opening: the shawl alone falls like a leaf, side to side, turning; it lands and is a tent; it twitches twice;
      //  she is under it, unseen, until it pops)
      p.stage = t < T.land ? 1 : t < T.pop + 0.1 ? 2 : 0;
      // (as she pops up the tent whips up off her, towards her hand, and is the sail)
      if (t >= T.pop && t < T.pop + 0.1) { const u = (t - T.pop) / 0.1; p.bump = 0; p.sq = -0.3 * u; P.tentB = mat(grown(turned(-24 * u), 0.82 - 0.4 * u, 1.55 + 0.3 * u), [TENT[0] - 60 * u, TENT[1] + (212 - TENT[1]) * -0.55 - 110 * u, 0]); }
      if (t < T.pop) {
        p.hand0 = -1; p.hand1 = -1;
        for (const a of ['arm0', 'arm1']) L[a] = [[0, 200, 0], [0, 200.01, 0], [0, 200.02, 0]];
        for (const k in P) if (k !== 'sheetB' && k !== 'tentB' && k !== 'world') P[k] = mat(grown(turned(0), 0.001, 0.001), [0, 200, 0]);
        const u = Math.min(1, t / T.land), e = 1 - (1 - u) * (1 - u) * (1 - u) * 0.4 - (1 - u) * 0.6, sway = Math.sin(u * Math.PI * 2.5) * (1 - u);
        P.sheetB = mat(grown(turned(sway * 16), 1 - 0.25 * Math.abs(sway), 1), [SHEET[0] + sway * 60, -360 + (TENT[1] + 10 - -360) * e, 0]);
        p.sw = Math.sin(t * 7) * (1 - u * 0.4); p.sw2 = Math.cos(t * 7) * (1 - u * 0.4);
        const w = t - T.land, land = Math.max(0, 1 - w / 0.12), wg = (a: number) => Math.max(0, Math.sin(Math.min(1, Math.max(0, (t - a) / 0.2)) * Math.PI));
        p.sq = t >= T.land ? land * 0.5 - wg(T.wig) * 0.15 : 0; p.bump = wg(T.wig) + wg(T.wig + 0.26) * 1.2;
        const st = soft((t - T.pop + 0.16) / 0.14), sy = 1 + 0.55 * st, sx = 1 - 0.18 * st;
        P.tentB = mat(grown(turned(Math.sin(t * 30) * wg(T.wig + 0.26) * 2), sx, sy), [TENT[0], TENT[1] + (212 - TENT[1]) * (1 - sy), 0]); if (st > 0.01) p.bump = 0.4 * st;
      }
      // (the ripple runs along the free edge all the time, smaller as the sail goes taut)
      const w = 2 * Math.PI * Math.round(LOOP / 1.4) / LOOP, slack = 1 - 0.75 * Math.min(1, C.fill);
      p.ripA = Math.sin((t - O) * w) * slack; p.ripB = Math.cos((t - O) * w) * slack; p.fill = C.fill; p.haze = C.haze;
      // (the smoke: one ribbon from the bowl, up over her head and down into the shawl's top where it gathers it in;
      //  it grows out of the bowl, curls as it goes, and when the sail is full its tail leaves the bowl and follows)
      const pot = P.potB, ent = P.inB, head = soft((t - T.waft - 0.1) / 0.55), tail = soft((t - T.lift + 0.45) / 0.4), on = head > 0.01 && tail < 0.99;
      p.smokeOn = on ? 1 : 0; const c1 = [pot[9] - 4, pot[10] - 170], c2 = [ent[9] - 30, ent[10] - 200];
      const at = (u: number): V3 => { const a = 1 - u, x = a * a * a * pot[9] + 3 * a * a * u * c1[0] + 3 * a * u * u * c2[0] + u * u * u * ent[9], y = a * a * a * pot[10] + 3 * a * a * u * c1[1] + 3 * a * u * u * c2[1] + u * u * u * ent[10], k = Math.sin(u * Math.PI * 3 - t * 5) * 12 * Math.sin(Math.PI * u); return [x + k, y + k * 0.4, 0]; };
      L.smoke = Array.from({ length: RIB }, (_, i) => at(tail + ((head - tail) * i) / (RIB - 1) + i * 1e-4));
      p.enter = on ? soft((head - 0.85) / 0.15) * (0.6 + 0.4 * Math.sin(t * 6)) : 0;
      // (the whiff of smoke let out at the corner: it puffs out, rises and goes)
      const u = (t - T.let) / 0.8; set('whiffB', u > 0 && u < 1 ? Math.sin(Math.PI * Math.min(1, u * 1.3)) * (0.6 + u) : 0, -u * 26, -u * 30);
    },
  },
};
