// The olive tree. A very old man in a very old tree: a twisted trunk, roots for feet, a shawl of moss, his white beard down
// to his belly, and a crown of leaves he wears like a hat. His feeling: nothing can hurry him, and he has manners.
// The joke, in one picture: he lifts his crown to greet you, and under it he is as good as bald: a cut stump with one sprout.
import { Egg, Lathe, View, fill, inside, leaf, line, mass, nid, oval, poly, rope, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import type { V3 } from '../../rig/skeleton';
import type { Weights } from '../../rig/mesh';
import { mat, place } from '../../rig/skeleton';
import { HEAD, deepEgg, deepLathe, type Art, type Costume, type Kit, type Move, type Now, type Piece } from '../kit/build';
import { D as RAD, flat, grown, mix, soft, trailing, turned, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { HANDS, type Shape } from '../kit/hand';
import { Hood, footAt, legTube, partly } from '../kit/parts';
import { step } from '../kit/steps';
import { cuffLine, elbowFolds, fleece, inkArm, lit, turned as round } from '../kit/stuff';

const BARK: Tone = { c: '#9C6A5E', sh: '#2B0F45', op: 0.5, hi: '#DDAA8E', back: '#8E6488', ink: '#34152F' }, RIM: Tone = { c: '#E2B078', sh: '#7A3340', op: 0.5, hi: '#FFE2A8', back: '#C98A70', ink: '#4A1E2C' }, CUT: Tone = { c: '#FFDFA0', sh: '#B8603E', op: 0.42, hi: '#FFF3CC', ink: '#5A2A2C' }, GROOVE = '#5B2C46';
const LEAF: Tone = { c: '#6DAA84', sh: '#0D3A5C', op: 0.5, hi: '#C4E3B4', back: '#5B9FA0', ink: '#123247' }, DEEP: Tone = { c: '#2F7472', sh: '#0C2A50', op: 0.5, hi: '#4F9A86', ink: '#123247' }, SILVER: Tone = { c: '#D3EBD3', sh: '#4C8AA0', op: 0.46, hi: '#FFFFFF', ink: '#123247', inkW: 1 };
const MOSS: Tone = { c: '#A9C94B', sh: '#1E5A4A', op: 0.5, hi: '#E6F28C', back: '#7FB56A', ink: '#1F3B35' };
const OLIVE: Tone = { c: '#7B3A9A', sh: '#23093F', op: 0.55, hi: '#C68AE0', back: '#9A4E9C', ink: '#250B3A' }, GREEN: Tone = { c: '#CBD84A', sh: '#4F7A2A', op: 0.5, hi: '#F6FAAE', ink: '#2C4020' }, WHITE: Tone = { c: '#F5F2EC', sh: '#6C63B6', op: 0.4, hi: '#FFFFFF', back: '#D5CDF0', ink: '#3E3568' };
const SKIN: Tone = { c: '#E9B28A', sh: '#96404E', op: 0.48, hi: '#FFDDB8', back: '#D98873', ink: '#5A2230' }, STICK: Tone = { c: '#C98A48', sh: '#5E2036', op: 0.52, hi: '#FFD08A', ink: '#48182C' };

const TRUNK = new Lathe([[30, 46, 42], [52, 55, 50], [76, 53, 48, 0, 1], [100, 50, 46, 0, 2], [126, 53, 49, 0, 3], [150, 59, 54, 0, 2], [172, 62, 57], [186, 58, 52]]);
const SHELL = new Lathe([[-92, 0, 0], [-91.6, 60, 57], [-84, 62, 59], [-68, 58, 56], [-40, 60, 59], [-10, 66, 63], [20, 68, 63], [46, 62, 56, 0, 3], [66, 53, 47, 0, 4], [74, 28, 24, 0, 4]]);
const HOOD = new Hood({ shell: SHELL, tone: BARK, open: [53, 56, 6], rim: [61, 64, 6], rimTone: RIM, lining: '#2E1226', well: '#5E3040', sh: [-18, -8], deep: '#4A1238' });
const SHAWL = new Lathe([[40, 52, 44], [48, 64, 54], [60, 74, 62], [76, 77, 65], [92, 72, 61], [104, 62, 54]]);

const STANCE: Stance<SuitPose> = { deg: 16, pose: {
  still: true, xp: 'happy', post: { hip: -13, chest: 11, hips: 0.14, shoulders: -0.2 },
  arms: [{ s: [-44, 88, 0], e: [-92, 116, 6], h: [-130, 112, 26], hand: 'grip' }, { s: [44, 82, 0], e: [100, 50, 0], h: [130, -18, 22], hand: 'grip' }],
  legs: [[[-22, 146, 0], [-46, 168, 8], [-62, 199, 8]], [[22, 146, 0], [40, 172, 4], [30, 196, -14]]], feet: [{ yaw: 34 }, { yaw: 18, heel: 30 }],
  head: { turn: -2, tilt: -12, gaze: [0.1, 0] },
} };

// ---------- leaves
const any = (i: number) => { const q = Math.sin(i * 91.7) * 43758.5; return q - Math.floor(q); };
/** A slim leaf, pointed at both ends, from its stalk on. */
const slim = (x: number, y: number, deg: number, l: number, w = 0.3, bend = 0.14) => { const at = (u: number, q: number): P2 => { const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD); return [x + c * l * u - s * l * q, y + s * l * u + c * l * q]; }; return leaf(soften([at(0, 0), at(0.5, bend), at(1, 0)], 9), l * w, true); };
/** A few leaves from one point, like the fingers of a hand. */
const spray = (x: number, y: number, deg: number, l: number, n = 3, open = 34) => Array.from({ length: n }, (_, i) => { const u = n > 1 ? i - (n - 1) / 2 : 0; return slim(x, y, deg + u * open, l * (1 - 0.14 * Math.abs(u)), 0.3, u < 0 ? -0.1 : 0.1); });
/** One mass of leaves: a soft uneven round, tufts of slim leaves out of its edge, swept one way (`lie`), with calm edge between
 *  them; here and there a leaf shows its pale underside. */
interface Clump { x: number; y: number; rx: number; ry: number; n: number; tall: number; lie: number; seed: number; /** No tufts on its lower side: a brim is there. */ flat?: boolean }
const mound = (q: Clump, k = 1) => poly(Array.from({ length: 72 }, (_, i): P2 => { const a = (i / 72) * 2 * Math.PI, r = k * (1 + 0.035 * Math.sin(a * 5 + q.seed) + 0.025 * Math.sin(a * 3 + q.seed * 2)); return [q.x + Math.cos(a) * q.rx * r, q.y + Math.sin(a) * q.ry * r]; }));
/** Three leaves from one point, the middle one the longest. */
const tuft = (x: number, y: number, way: number, l: number, open = 32) => [slim(x, y, way - open, l * 0.8, 0.29, -0.1), slim(x, y, way + open * 0.9, l * 0.74, 0.3, 0.12), slim(x, y, way, l, 0.28, 0.08)];
/** Its tufts: green ones, and pale leaves that look out from under them. */
function tufts(q: Clump): { green: string[]; pale: string[] } {
  const green: string[] = [], pale: string[] = [];
  for (let i = 0; i < q.n; i++) {
    const a = ((i + 0.42 * (any(i + q.seed) - 0.5)) / q.n) * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), way = Math.atan2(s / q.ry, c / q.rx) / RAD + q.lie + 14 * (any(i * 3 + q.seed) - 0.5), l = q.tall * (0.84 + 0.34 * any(i * 7 + q.seed)), x = q.x + c * q.rx * 0.82, y = q.y + s * q.ry * 0.8;
    if (q.flat && s > 0.3) continue;
    green.push(...tuft(x, y, way, l)); if (any(i * 5 + q.seed) > 0.4) pale.push(slim(x - s * 6, y + c * 6, way + 56, l * 0.92, 0.28, 0.1)); if (any(i * 11 + q.seed) > 0.62) pale.push(slim(x + s * 6, y - c * 6, way - 60, l * 0.86, 0.28, -0.1));
  }
  return { green, pale };
}
/** An olive on its stalk. */
const fruit = (x: number, y: number, t: Tone, k = 1, stalk = true) => (stalk ? line(`M${x + 2},${y - 17 * k}Q${x - 2},${y - 12 * k} ${x},${y - 7 * k}`, '#2E5148', 3) : '') + mass([poly(oval(x, y, 9.4 * k, 11.8 * k, 44))], t, { dx: -4 * k, dy: -4 * k, hi: 0 }) + fill(slim(x - 5.6 * k, y + 1 * k, -62, 9 * k, 0.42, -0.16), '#FFFFFF', ' fill-opacity=".85"');

// ---------- the crown, in its own space: 0,0 the middle of its brim, y down. It is a hat: a hollow in its lower side fits the stump
const LOBES: Clump[] = [
  { x: 66, y: -76, rx: 50, ry: 38, n: 7, tall: 44, lie: 30, seed: 11 }, { x: -12, y: -88, rx: 78, ry: 50, n: 9, tall: 46, lie: 30, seed: 3 },
  { x: -78, y: -38, rx: 39, ry: 31, n: 6, tall: 40, lie: -26, seed: 5, flat: true }, { x: 84, y: -50, rx: 40, ry: 30, n: 6, tall: 38, lie: -34, seed: 8 }, { x: -4, y: -54, rx: 66, ry: 34, n: 8, tall: 38, lie: 28, seed: 21, flat: true },
];
/** One of its masses: pale undersides behind, the green ones, the light on its upper left, and a few leaves on the leaves. */
function lobe(q: Clump): string {
  const up: Clump = { ...q, x: q.x - q.rx * 0.17, y: q.y - q.ry * 0.27, rx: q.rx * 0.66, ry: q.ry * 0.56 }, E = tufts(q), at = (list: [number, number, number][], k: number) => list.map(([x, y, way]) => fill(tuft(q.x + x * q.rx, q.y + y * q.ry, way + q.lie * 0.5, q.tall * k, 34).join(''), 'currentColor')).join('');
  const light = `<g color="#93C792">${fill(mound(up), '#93C792')}${at([[0.3, -0.42, 10], [0.34, -0.02, 44], [-0.08, 0.2, 78], [-0.56, 0.04, 140]], 0.56)}</g>`, dim = `<g color="#4F9380">${at([[0.62, 0.02, 30]], 0.5)}</g>`;
  return mass(E.pale, SILVER, { dx: -2.4, dy: -3, hi: 0 }) + mass([mound(q), ...E.green], LEAF, { dx: -q.rx * 0.15, dy: -q.ry * 0.3, hi: 0, inner: light + dim });
}
/** Olive twigs that lie in the leaves: where, which way, how long, their olives. Behind the lobe of that number. */
const SPRIGS: { lobe: number; at: P2; deg: number; l: number; fruits: [number, number, number, Tone, number][] }[] = [
  { lobe: 1, at: [14, -118], deg: -62, l: 44, fruits: [] }, { lobe: 3, at: [98, -60], deg: -18, l: 48, fruits: [[0.42, 6, 18, OLIVE, 1.1]] },
  { lobe: 4, at: [-42, -54], deg: 140, l: 56, fruits: [[0.5, -4, 19, OLIVE, 1.24], [0.2, 15, 16, OLIVE, 1.06]] }, { lobe: 9, at: [0, -84], deg: 96, l: 46, fruits: [[0.3, 16, 13, OLIVE, 1.24], [0.45, -15, 18, GREEN, 1.02]] },
];
const sprig = (q: (typeof SPRIGS)[number], i: number) => { const c = Math.cos(q.deg * RAD), s = Math.sin(q.deg * RAD), at = (u: number, b: number): V3 => [q.at[0] + c * q.l * u - s * b, q.at[1] + s * q.l * u + c * b, 0]; return twig([at(0, 0), at(0.35, 3), at(0.7, 3), at(1, 0)], i * 7 + 2, q.fruits, 0.82) + (q.lobe > 4 ? mass(spray(q.at[0] + c * 5, q.at[1] + s * 5, q.deg + 180, 25, 3, 52), LEAF, { dx: -2.6, dy: -3, hi: 1.4 }) : ''); };
const crownDeep = () => 60;
/** Its back: the leaves on its far side and the dark of its hollow. */
const BEHIND: Clump = { x: 0, y: -46, rx: 104, ry: 44, n: 13, tall: 34, lie: 22, seed: 31 };
const crownBack = () => mass([mound(BEHIND), ...tufts(BEHIND).green], DEEP, { dx: -14, dy: -16, hi: 0 });
/** Its brim, a ring of wood: seen from below with the dark in it when he lifts it (`hollow`, and its near side `lip`, which he holds); from the front on his head (`band`). */
const RING = { y: 5, rx: 76, ry: 26 }, brim = (from: number, to: number, ry = RING.ry, y = RING.y): P2[] => Array.from({ length: 33 }, (_, i) => { const a = (from + ((to - from) * i) / 32) * RAD; return [Math.cos(a) * (RING.rx - 4), y + Math.sin(a) * (ry - 4)]; });
const hollow = () => { const o = (x: number, y: number) => poly(oval(0, RING.y, x, y, 60)); return mass([o(RING.rx, RING.ry)], RIM, { dx: 3, dy: 5, hi: 0 }) + fill(poly(oval(1, 8, 66, 20, 60)), '#1F1033') + fill(poly(oval(4, 14, 52, 11, 60)), '#3B1D4A'); };
const lip = () => { const P = brim(-178, 12); return mass([rope(P, P.map((_, i) => mix(2.6, 7, Math.min(1, 2.4 * Math.sin((i / 32) * Math.PI)))))], RIM, { dx: -2, dy: -3, hi: 1.6 }); };
const FILL: Clump = { x: 0, y: -20, rx: 80, ry: 30, n: 9, tall: 24, lie: 0, seed: 14 };
const band = () => { const P = brim(184, -4, 17, -2); return mass([mound(FILL)], DEEP, { dx: -8, dy: -10, hi: 0 }) + mass([rope(P, P.map((_, i) => mix(4, 7.4, Math.min(1, 3 * Math.sin((i / 32) * Math.PI)))))], RIM, { dx: -3, dy: -3, hi: 1.6 }); };
/** Leaves that hang over the brim. */
const over = () => mass([slim(-34, -30, 98, 38, 0.28, -0.1)], SILVER, { dx: -2.4, dy: -3, hi: 0 }) + mass([...tuft(-66, -22, 112, 38), ...tuft(-24, -34, 82, 40)], LEAF, { dx: -2.6, dy: -4, hi: 1.4 });
/** Twigs that hang from its brim: pairs of slim leaves, olives where they part. */
function twig(P: V3[], seed: number, fruits: [number, number, number, Tone, number][], size = 1): string {
  const S = soften(P.map((p): P2 => [p[0], p[1]]), 8), m = S.length - 1, at = (u: number) => { const i = Math.min(m - 1, Math.floor(u * m)); return { p: S[i], deg: Math.atan2(S[i + 1][1] - S[i][1], S[i + 1][0] - S[i][0]) / RAD }; }, under: string[] = [], over: string[] = [];
  [0.12, 0.36, 0.6, 0.82].forEach((u, i) => { const { p, deg } = at(u), l = (33 - i * 2.6) * size; (i % 2 ? over : under).push(slim(p[0], p[1], deg - 50 + 10 * any(i + seed), l, 0.31)); (i % 2 ? under : over).push(slim(p[0], p[1], deg + 50 - 10 * any(i + seed + 4), l, 0.31, -0.12)); });
  const e = at(0.99);
  return mass(under, SILVER, { dx: -2.6, dy: -3, hi: 0 }) + line(`M${S.map((q) => q.map((x) => x.toFixed(1)).join(',')).join('L')}`, LEAF.ink!, 5) + line(`M${S.map((q) => q.map((x) => x.toFixed(1)).join(',')).join('L')}`, '#7C6A58', 2.6) + fruits.map(([u, x, y, t, k]) => { const { p } = at(u); return fruit(p[0] + x, p[1] + y, t, k); }).join('') + mass([...over, slim(e.p[0], e.p[1], e.deg, 30 * size, 0.31)], LEAF, { dx: -2.6, dy: -3, hi: 1.6 });
}
const TWIGS: { id: string; from: P2; pts: P2[]; fruits: [number, number, number, Tone, number][] }[] = [
  { id: 't1', from: [106, -12], pts: [[4, 0], [14, 24], [17, 52], [11, 80]], fruits: [[0.22, -15, 22, OLIVE, 1.3], [0.42, 15, 21, OLIVE, 1.16], [0.5, -9, 26, GREEN, 1.02]] },
];

// ---------- the trunk
/** A furrow in the bark, and the ridge beside it in the light. */
const furrow = (L: Lathe, v: View, list: [th: number, y0: number, y1: number, w: number][], twist = 0.5) => list.map(([th, y0, y1, w]) => { const P: P2[] = []; for (let j = 0; j <= 16; j++) { const y = y0 + ((y1 - y0) * j) / 16, a = th + (y - y0) * twist + Math.min(5, (y1 - y0) * 0.055) * Math.sin(j * Math.min(0.9, (y1 - y0) * 0.011) + th); if (L.face(a, y, v) > 0.04) P.push(v.at(L.pt(a, y))); } return P.length > 3 ? fill(leaf(P.map(([x, y]): P2 => [x + w * 0.62, y + 0.6]), w * 0.6, true), '#D09C84') + fill(leaf(P, w, true), GROOVE) : ''; }).join('');
/** A knot in it: rings round a dark eye. */
const knot = (L: Lathe, v: View, th: number, y: number, r: number) => { const at = (k: number, dy = 0) => poly(oval(0, 0, r * k, r * 1.3 * k, 40).map(([x, d]) => v.at(L.pt(th + (x / L.at(y + d).a) * 57.3, y + d + dy)))); return fill(at(1.28, 1), GROOVE) + fill(at(1.04), '#B98570') + fill(at(0.72, 0.6), GROOVE) + fill(at(0.42), '#2E1230'); };
/** A foot of roots: long toes that grip the floor, each its own. */
function rootFoot(k: Kit, i: 0 | 1, leg: string): string {
  const v = k.F.view, H = k.F.pose, a = H.legs[i][2], q = H.feet![i], P = footAt(a, (i ? 1 : -1) * q.yaw, k.F.stance.ball ?? 17, q.heel);
  const toe = (x: number, z: number, w: number): { pts: P3[]; w: number[] } => ({ pts: [P(x * 0.12, 190, -2), P(x * 0.5, 197, z * 0.42), P(x * 0.86, 206, z * 0.76), P(x * 1.04, 209, z * 0.95), P(x * 1.12, 206, z * 1.08)], w: [17, w * 1.3, w, w * 0.74, w * 0.34] });
  const all = [toe(-38, 16, 11), toe(36, 24, 11), toe(-14, 48, 11.5), toe(17, 50, 12)].map((t) => ({ t, z: v.z(t.pts[3]) })).sort((x, y) => x.z - y.z).map(({ t }) => ({ d: tube(t.pts, t.w, v, 9), t }));
  // (his leg runs out into them: no line between them, only a groove from each gap up into the leg)
  const [ax, ay] = v.at(P(0, 186, 6)), id = nid(), into = `<radialGradient id="${id}"><stop offset=".74" stop-color="${BARK.c}"/><stop offset="1" stop-color="${BARK.c}" stop-opacity="0"/></radialGradient><ellipse cx="${ax}" cy="${ay - 1}" rx="19" ry="22" fill="url(#${id})"/>`, gaps = all.slice(-3).sort((p, q) => v.at(p.t.pts[1])[0] - v.at(q.t.pts[1])[0]), between = gaps.slice(1).map((g, j) => { const p = v.at(gaps[j].t.pts[1]), q = v.at(g.t.pts[1]), x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2; return fill(leaf(soften([[x, y + 7], [mix(x, ax, 0.45), y - 9], [mix(x, ax, 0.6) - 2, y - 24]], 7), 4.6), GROOVE); }).join('');
  return all.map(({ d, t }, j) => mass([d], BARK, { dx: -4, dy: -7, hi: 2.6, cast: all.slice(j + 1).map((o) => shift(o.d, 5, 3)) })).join('') + inside(leg + all.map((q) => q.d).join(''), into) + between;
}
/** The stick, from its crook down: in the picture as he holds it. */
function grip(F: Frame, i: 0 | 1, far = 25, up = 0): V3 { const [, e, w] = F.arms[i], a = Math.atan2(w[1] - e[1], w[0] - e[0]), c = Math.cos(a), s = Math.sin(a); return [w[0] + c * far + s * up, w[1] + s * far - c * up, 0]; }
const stickLine = (F: Frame): P2[] => { const [x, y] = grip(F, 0); return [[x + 25, y - 14], [x + 22, y - 31], [x + 6, y - 37], [x - 5, y - 24], [x - 1, y], [x + 3, y + 26], [x - 4, y + 52], [x + 1, F.ground - 2]]; };

// ---------- the scene (seconds)
const O = 3.1, LOOP = 8.8, LIFT = 36, L = (x: number) => O + x;
const W = {
  // (an old tree, nothing else; an olive drops, and a hand has it; one eye; well then: his hat up, his roots out, good day)
  drop: 0.4, catch: 0.82, peek: 1.34, flick: 1.7, crouch: 1.86, pop: 2.02, stick: 2.24, bow: 2.62,
  // (the round: the wind has his hat, he goes along with it; gone; what is left is one sprout; it comes down on his stick, he keeps it there; up, and on: over his eyes; the crook helps; good day)
  gust: L(0.62), pull: L(1.0), hop: L(1.3), off: L(1.86), look: L(2.12), feel: L(2.74), up: L(3.5), land: L(3.86), left: L(4.24), right: L(4.68), still: L(5.1), dip: L(5.66), toss: L(5.82), plop: L(6.26), hook: L(7.02), eyes: L(7.2), take: L(7.6), tip: L(7.94),
};
/** Where the olive comes out of the leaves and how far down it is caught. */
const FALL = [188, -8, 92];
/** Where the stick is when his hat comes down on it: it falls to that place, whatever the stick still does. */
const LANDS: P2 = [-92, -138];
/** Leaves on their own in the air. */
const LOOSE = Array.from({ length: 11 }, (_, i) => `l${i}`);
const beats: Move[] = [
  // ---- a tree: two boughs up into its leaves, his hat over his face
  { at: -1.2, in: 0.01, feel: 'soft', to: { life: 0.25, lift: 0, low: 1.3, big: 0.16, raise: 1, a0: 212, u0: 56, b0: 292, f0: 52, a1: -30, u1: 58, b1: 252, f1: 52, s0: -4, s1: -4, hr: 11, hh: 6, x0: 20, x1: -10, heel1: 0, tall: 0.98 } },
  // ---- his hand is there before it is
  { at: W.catch - 0.12, in: 0.08, feel: 'snap', to: { a1: 14, u1: 66, b1: 372, f1: 56, s1: -2 } }, { at: W.catch + 0.05, in: 0.09, feel: 'soft', to: { a1: 18, b1: 378 } }, { at: W.catch + 0.16, in: 0.14, feel: 'soft', to: { a1: 15, b1: 373 } },
  // ---- did they see that? One eye
  { at: W.peek, in: 0.2, feel: 'soft', to: { slip: -21, low: 0.64, hr: 16 } },
  { at: W.flick, in: 0.1, feel: 'soft', to: { a1: 22, b1: 384, slip: -14 } }, { at: W.flick + 0.08, in: 0.09, feel: 'snap', to: { a1: 4, b1: 338 } },
  // ---- well then
  { at: W.crouch, in: 0.16, feel: 'soft', to: { py: 17, tall: 0.9, press: 0.05, low: 1.1, slip: 0, hr: 4, a1: -2, u1: 74, b1: 296, f1: 66 } },
  { at: W.pop, in: 0.13, feel: 'pop', to: { py: -8, tall: 1.09, press: -0.02, low: 0, big: 0, hh: -4, hp: 6, hr: 2, a1: -34, u1: 76, b1: 268, f1: 70, a0: 176, u0: 58, b0: 200, f0: 34, s0: -6, s1: -8, life: 1 } },
  ...step(0, W.pop + 0.08, 0, { in: 0.24, lift: 17, strike: 3 }), ...step(1, W.pop + 0.3, 0, { in: 0.24, lift: 17, heel: 6, flat: 0.01, strike: 3 }),
  { at: W.stick + 0.02, in: 0.07, feel: 'snap', to: { py: 6, tall: 0.97, raise: 0, a0: 167, u0: 62, b0: 186, f0: 19, s0: 0 } },
  { at: W.bow - 0.02, in: 0.22, feel: 'pop', to: 'rest', lag: { lift: -0.04 } },
  // ---- the wind: it pulls at his hat, and he goes along with it, he will not let go
  { at: W.gust, in: 0.3, feel: 'soft', to: { gust: 0.7, tip: 8, px: -16, py: 11, tall: 0.95, roll: -7, bend: -4, hr: 9, hy: 12, hp: 2, a1: -34, u1: 80, b1: 312, f1: 74, a0: 176, b0: 200, tilt: -6, heel1: 8 } },
  { at: W.pull, in: 0.14, feel: 'pop', to: { gust: 1.4, tip: 14, px: 10, py: -9, roll: 15, bend: 6, bend2: 5, tall: 1.12, hr: -9, hh: -3, hy: 8, s1: -14, a1: -52, u1: 82, b1: 312, f1: 76, raise: 1, tilt: 16, a0: 172, u0: 62, b0: 152, f0: 44, s0: 4, heel0: 34, heel1: 0 } },
  ...step(0, W.hop, 28, { in: 0.2, lift: 19, strike: 3 }), { at: W.hop, in: 0.18, feel: 'pop', to: { px: 25, py: 8, tall: 0.95, roll: 9, a1: -44, b1: 306, tip: 4, a0: 186, b0: 176, tilt: 4 } },
  ...step(1, W.hop + 0.24, 46, { in: 0.2, lift: 18, heel: 6, flat: 0.01, strike: 3 }), { at: W.hop + 0.26, in: 0.18, feel: 'pop', to: { px: 42, py: -13, tall: 1.17, roll: 18, bend: 9, hr: -11, a1: -60, u1: 84, b1: 306, f1: 78, tip: 18, a0: 178, b0: 144, tilt: 22, heel0: 34 } },
  // ---- gone: he sits back on his heels
  { at: W.off, in: 0.09, feel: 'snap', to: { gust: 0.7, px: 16, py: 29, tall: 0.85, press: 0.05, roll: -11, bend: -7, bend2: -5, hr: 8, hh: 6, a1: -10, u1: 62, b1: 330, f1: 50, s1: 2, a0: 196, u0: 58, b0: 204, f0: 46, tilt: -14, heel0: 0, heel1: 0 } },
  { at: W.look, in: 0.24, feel: 'soft', to: { gust: 0.15, px: 34, py: 2, tall: 1.04, press: 0, roll: -4, bend: -5, bend2: -5, hr: 14, hp: 13, hy: 10, hh: -3, a1: 12, u1: 60, b1: 344, f1: 50, s1: -4, a0: 164, u0: 60, b0: 188, f0: 30, tilt: 0, raise: 0 } },
  // ---- and on his head? One finger goes to look
  ...step(0, W.feel - 0.04, 22, { in: 0.28, lift: 14, strike: 3 }), { at: W.feel - 0.12, in: 0.24, feel: 'soft', to: { gust: 0, px: 30, py: 9, roll: 6, bend: 4, bend2: 4, hr: 23, hp: -4, hy: 0, hh: 3, a1: -46, u1: 84, b1: 250, f1: 80, w1: 0, s1: -13, a0: 158, u0: 60, b0: 176, f0: 26, tall: 0.98 } },
  { at: W.feel + 0.2, in: 0.08, feel: 'snap', to: { b1: 242, hh: 5 } }, { at: W.feel + 0.3, in: 0.12, feel: 'soft', to: { b1: 253, hh: 2 } }, { at: W.feel + 0.44, in: 0.08, feel: 'snap', to: { b1: 242, hh: 5 } }, { at: W.feel + 0.54, in: 0.12, feel: 'soft', to: { b1: 256, hh: 1 } },
  // ---- there it comes: his stick up, under it
  ...step(0, W.up, 34, { in: 0.24, lift: 16, strike: 3 }), ...step(1, W.up + 0.2, 42, { in: 0.2, lift: 14, heel: 6, flat: 0.01, strike: 3 }), { at: W.up, in: 0.2, feel: 'pop', to: { px: 46, py: -7, tall: 1.08, roll: 4, bend: -2, bend2: -2, hr: 8, hp: 12, hy: -8, hh: 0, a0: 186, u0: 80, b0: 256, f0: 74, s0: -10, tilt: -6, raise: 1, slide: 80, a1: 14, u1: 62, b1: 372, f1: 50, s1: 0 }, lag: { tilt: -0.04, slide: -0.06 } },
  { at: W.land, in: 0.07, feel: 'snap', to: { py: 29, tall: 0.86, press: 0.06, roll: 5, a0: 172, u0: 80, b0: 242, f0: 58, hh: 6, hp: 6, a1: 26, b1: 384 } },
  // ---- his weight under it: to the left, further, to the right, and there
  ...step(0, W.left - 0.04, -24, { in: 0.24, lift: 18, strike: 3 }), { at: W.left, in: 0.24, feel: 'pop', to: { px: 14, py: 5, tall: 1.02, press: 0, roll: 13, bend: 6, a0: 188, u0: 82, b0: 240, f0: 74, tilt: -13, sway: 14, hr: 12, hp: 10, hh: 0, a1: -14, u1: 70, b1: 330, f1: 58, heel1: 0 } },
  ...step(0, W.right - 0.02, 66, { in: 0.26, lift: 19, strike: 3 }), { at: W.right, in: 0.24, feel: 'pop', to: { px: 76, py: 11, tall: 0.92, roll: 9, bend: 7, bend2: 5, a0: 186, u0: 82, b0: 274, f0: 74, tilt: 10, sway: -13, hr: 14, hp: 11, a1: 34, u1: 60, b1: 392, f1: 50, heel1: 0 } },
  ...step(1, W.right + 0.22, 60, { in: 0.2, lift: 6, heel: 6, flat: 0.01, strike: 3 }),
  { at: W.still, in: 0.18, feel: 'pop', to: { px: 52, py: -7, tall: 1.09, roll: 5, bend: 2, bend2: 0, a0: 184, u0: 82, b0: 252, f0: 76, tilt: -4, sway: 0, hr: 6, hp: 2, hy: 8, a1: 4, u1: 64, b1: 356, f1: 56, s1: -5, heel0: 24, heel1: 8 } },
  // ---- up with it, and two steps to be under it
  { at: W.dip, in: 0.17, feel: 'soft', to: { py: 27, tall: 0.86, press: 0.05, a0: 164, u0: 72, b0: 238, f0: 54, hp: 8, hy: -4, heel0: 0, heel1: 0, hh: 5, a1: 24, b1: 380 } },
  { at: W.toss, in: 0.09, feel: 'snap', to: { py: -14, tall: 1.13, press: -0.03, a0: 198, u0: 82, b0: 264, f0: 76, hh: -4, hp: 14, heel0: 28, heel1: 4 } },
  ...step(0, W.toss + 0.2, -8, { in: 0.18, lift: 16, strike: 3 }), ...step(1, W.plop - 0.03, 0, { in: 0.18, lift: 15, heel: 6, flat: 0.01, strike: 3 }), { at: W.toss + 0.12, in: 0.3, feel: 'soft', to: { px: -4, py: 3, tall: 1.02, press: 0, roll: -3, bend: 0, a0: 172, u0: 60, b0: 196, f0: 46, s0: 0, slide: 0, raise: 0, tilt: -10, a1: 6, u1: 62, b1: 350, f1: 50, hp: 13, hr: -2, hy: 0 } },
  { at: W.plop - 0.05, in: 0.01, feel: 'soft', to: { low: 0.94, slip: -13, lift: 0 } },
  // ---- on. Quite far on. He stands there; is somebody there?
  { at: W.plop, in: 0.07, feel: 'snap', to: { py: 32, tall: 0.84, press: 0.08, roll: 0, hh: 11, hp: -4, hr: 3, a1: 30, b1: 372, a0: 160, b0: 172, tilt: 6, heel1: 0, s0: 5, s1: 5 } },
  { at: W.plop + 0.08, in: 0.22, feel: 'pop', to: { py: 2, tall: 1.0, press: 0, hh: 1, hp: 0, hr: 6, a1: 14, u1: 58, b1: 348, f1: 46, a0: 168, u0: 58, b0: 190, f0: 44, tilt: -4, s0: -3, s1: -3 } },
  { at: W.plop + 0.44, in: 0.14, feel: 'soft', to: { px: 8, roll: 4, hr: -6, hy: 6, a1: -8, u1: 72, b1: 352, f1: 64 } }, { at: W.plop + 0.58, in: 0.1, feel: 'soft', to: { b1: 368, a1: -2 } }, { at: W.plop + 0.68, in: 0.1, feel: 'soft', to: { b1: 348, a1: -8 } },
  // ---- the crook knows what to do
  { at: W.hook - 0.12, in: 0.16, feel: 'soft', to: { py: 12, tall: 0.95, px: 2, roll: 0, a0: 152, u0: 62, b0: 200, f0: 46, tilt: 48, slide: 30, raise: 1, hr: 0, a1: 20, b1: 366 } },
  { at: W.eyes, in: 0.1, feel: 'pop', to: { low: 0.1, slip: 13, a0: 180, u0: 68, b0: 240, f0: 62, tilt: 36, slide: 40, py: -6, tall: 1.07, hh: -3, hp: 5, hr: 4, a1: -4, b1: 334 } },
  // ---- he laughs, takes it by the brim, and: good day
  { at: W.eyes + 0.2, in: 0.16, feel: 'soft', to: { py: 8, tall: 0.96, hp: -2, hr: -4, roll: 3, slide: 0, raise: 0, a0: 176, u0: 60, b0: 190, f0: 40, tilt: -4 } },
  { at: W.take, in: 0.24, feel: 'soft', to: { py: 11, tall: 0.95, roll: -4, px: -10, a1: -42, u1: 80, b1: 276, f1: 74, s1: -8, slip: 4, low: 0, hr: 2, raise: 0 } },
  ...step(0, W.tip - 0.1, 0, { in: 0.24, lift: 15, strike: 3 }), { at: W.tip, in: 0.26, feel: 'pop', to: 'rest', lag: { lift: -0.06, x0: -0.1, y0: -0.1, heel0: -0.1 } },
];
/** Where the brim is held: in the crown's own space. */
const HOLD: P2 = [50, -9], REACH = 40;
/** A hand on a brim: four fingers over it, close together, the thumb under it. */
const GRIPS: Record<string, Shape> = { brim: { ...HANDS.loose, F: [[9.4, 18, 0.06, 6.1], [0.4, 20.4, 0, 6.4], [-8.6, 19, -0.04, 6.1], [-16.4, 14.6, -0.1, 5.4]], from: 4, curl: 0.5, bend: 0.3, thin: 0.5, thumb: [[-10, 6], [0, 17], [11, 21], [22, 17]], tw: [7.4, 6], web: 0, behind: true, press: 0.8 } };

export const olive2: Costume = {
  id: 'olive2', who: { body: 0, skin: 2, hair: 0, hairC: 6, beard: 3, age: 0, brows: 2 }, stance: STANCE, heads: [0], swaps: [],
  chains(F) {
    const H = (...p: P3[]) => F.inHead(...p).map(flat);
    return {
      beard: { on: 'head', s: { pts: H([0, 58, 52], [2, 88, 58], [4, 116, 58], [6, 146, 54]), firm: [26, 14], keep: 0.5, most: 0.5 } }, sprout: { on: 'head', s: { pts: H([-6, -90, 4], [-3, -112, 4], [-9, -132, 4]), firm: [22, 12], keep: 0.45, most: 0.6 } },
      ...Object.fromEntries(TWIGS.map((t) => [t.id, { on: 'crown', s: { pts: t.pts.map(([x, y]): V3 => [t.from[0] + x, t.from[1] + y, 0]), firm: [20, 11] as [number, number], keep: 0.5, most: 0.7 } }])),
    };
  },
  own(F) { const w = (x = 0, y = 0) => ({ on: 'world', at: [x, y, 0] as V3 }); return { crown: w(), stick: { on: 'hand0', at: grip(F, 0) }, olive: w(), ...Object.fromEntries([...LOBES.map((q, i) => [`b${i}`, w(q.x * 0.7, q.y * 0.7)]), ...LOOSE.map((id) => [id, w()])]) }; },
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, W: [number, number, number] = [25, 20, 17.5], L = legTube([33, 30, 24, 20, 20]), shin = legs.map((q): V3[] => [q[0], q[1], [q[2][0], q[2][1] - 17, q[2][2]]]);
    // (the trunk parts into his two legs: one picture, one shade; each place goes with the leg on its side)
    // (and its lower end goes with his roots, theirs with it: at every place both hold to the same bones, so no line opens where they meet)
    const into = (i: 0 | 1, p: V3, toes = false): Weights => { const u = soft((p[1] - 174) / 22); return [...F.leg(i, p[0], p[1]).map(([b, w]): [string, number] => [b, w * (1 - u)]), ...(toes ? F.foot(i)(p) : [[`foot${i}`, 1]] as Weights).map(([b, w]): [string, number] => [b, w * u])]; }, root = (i: 0 | 1): Art => ({ ...k.foot(i, rootFoot(k, i, shins[i])), on: (p) => into(i, p, true) });
    const seen = (is: number) => ({ by: 'under', is }), mid = (F.hip[0][0] + F.hip[1][0]) / 2 + 2, split = (p: V3): Weights => { const u = soft((p[0] - mid) / 16 + 0.5), one = into(0, p), two = into(1, p); return [...one.map(([b, w]): [string, number] => [b, w * (1 - u)]), ...two.map(([b, w]): [string, number] => [b, w * u])]; };
    const bend = (i: 0 | 1): 1 | -1 => { const [a, e, w] = F.arms[i]; return (e[0] - a[0]) * (w[1] - e[1]) - (e[1] - a[1]) * (w[0] - e[0]) > 0 ? 1 : -1; }, sleeve = (i: 0 | 1): Piece[] => [...inkArm(k, i, W, BARK), k.arm(i, W, BARK, { band: [2.6, 12] }), elbowFolds(k, i, 21, GROOVE, bend(i)), ...cuffLine(k, i, 18, BARK)];
    const bumps = [new Egg([-52, 126, 16], [16, 20, 15]), new Egg([54, 156, 10], [18, 20, 15]), new Egg([50, 104, 4], [12, 14, 12])].map((e) => e.outline(v)), T = round(TRUNK, v, 0.34), slit = tube([[2, 176, 52], [3, 190, 48], [2, 206, 40]], [3, 7, 15], v, 8);
    const trunk = mass([TRUNK.outline(v), ...shin.map((q) => tube(L.pts(q), L.w, v, 9)), ...bumps], BARK, { ...lit(T, 'wood', BARK), over: furrow(TRUNK, v, [[-62, 84, 186, 9], [-34, 104, 190, 6], [-10, 96, 148, 7], [14, 112, 172, 6]], 0.42) + knot(TRUNK, v, -26, 142, 9) + fill(slit, GROOVE), cast: [shift(SHAWL.outline(v), 4, 9)] });
    // ---- a shawl of moss
    const S = SHAWL.outline(v, 40, Object.assign((th: number) => 96 + 8 * Math.sin((th + 20) * 0.052) + 3 * Math.sin(th * 0.13), { fine: 200 })), shawl = mass([fleece(S, 11, 4.6, 4)], MOSS, { ...lit(round(SHAWL, v, 0.3), 'wool', MOSS, { size: 1.05 }), cast: [headShade(f, v, F.pose, 3, 12)] });
    const shins = shin.map((q) => tube(L.pts(q), L.w.map((x) => x - 1.6), v, 9)), Q = stickLine(F), SQ = soften(Q, 10), stick = rope(SQ, SQ.map((_, i) => mix(6.6, 4.8, i / (SQ.length - 1)))), crown = (name: string, svg: string): Art => ({ name, svg, on: 'crown', placed: true, cell: 26, deep: crownDeep });
    return [
      ...k.floor({ rx: 96 }),
      ...sleeve(1),
      { name: 'body', svg: trunk, deep: deepLathe(TRUNK, v), on: split, morph: [k.breath(0.03)], cell: 7 }, root(F.far), root(F.near),
      ...k.hand(0, { part: 'back', tone: SKIN }), { name: 'stick', svg: mass([stick], STICK, { dx: -2.6, dy: -2 }), on: 'stick', placed: true, cell: 30, when: { by: 'stick', is: 1 } }, ...k.hand(0, { part: 'front', tone: SKIN }), ...sleeve(0), mossCuff(k, 0),
      { name: 'shawl', svg: shawl, deep: (x) => 30 * (1 - (x / 95) ** 2), on: 'chest', cell: 12 },
      crown('crownback', crownBack()),
      HEAD,
      { ...crown('hollow', hollow()), when: seen(1) }, ...k.hand(1, { part: 'back', tone: SKIN, shapes: GRIPS }), ...TWIGS.map((t, i) => k.hang(t.id, twig(F.chains[t.id].s.pts, i * 5 + 1, t.fruits), { placed: true, cell: 10 })), { ...crown('band', band()), when: seen(0) }, ...LOBES.map((q, i) => ({ ...crown(`lobe${i}`, SPRIGS.map((t, j) => (t.lobe === i ? sprig(t, j) : '')).join('') + lobe(q)), on: `b${i}` })), { ...crown('lip', lip()), when: seen(1) }, crown('over', over()), crown('sprigs', SPRIGS.map((t, j) => (t.lobe > 4 ? sprig(t, j) : '')).join('')),
      { name: 'olive', svg: fruit(0, 0, OLIVE, 1.5, false), on: 'olive', placed: true, cell: 20 }, ...k.hand(1, { part: 'front', tone: SKIN, shapes: GRIPS }), { ...(mossCuff(k, 1) as Art), when: { by: 'cuff', is: 1 } },
      ...LOOSE.map((id, i): Piece => ({ name: id, svg: mass([slim(-15, 0, 0, 31, 0.32, i % 2 ? 0.14 : -0.14)], [LEAF, SILVER, DEEP][i % 3], { dx: -2, dy: -3 }), on: id, placed: true, cell: 16 })),
    ];
  },
  head(f, v, k) {
    const top0 = v.at([0, -91, 0]), T = round(SHELL, v, 0.34), knob = new Egg([60, -14, 4], [15, 18, 15]), stub: { pts: P3[]; w: number[] } = { pts: [[-50, -34, 6], [-68, -44, 8], [-82, -60, 8]], w: [14, 10.5, 8.5] };
    const [well, face, hood] = HOOD.pieces(f, v, { paint: { ...lit(T, 'wood', BARK), over: furrow(SHELL, v, [[-84, -76, 60, 9], [84, -70, 60, 8], [-40, -88, -58, 7], [36, -88, -60, 7], [2, -86, -64, 5]], 0.12) }, rimPaint: { dx: -4, dy: -5 }, outline: [SHELL.outline(v), knob.outline(v), new Egg([-60, 40, 8], [14, 16, 14]).outline(v)] });
    const ring = (rx: number, ry: number, x = 0, y = 0) => poly(oval(top0[0] + x, top0[1] + y, rx, ry, 64)), at = v.at.bind(v), hair = (q: P3[]) => soften(q.map(at), 7);
    // (one white fall round his mouth, in with his own beard, down to his belly, in locks that part at their ends)
    const fall = poly([...hair([[-45, -14, 34], [-54, 14, 38], [-56, 40, 43], [-54, 66, 52], [-46, 90, 59], [-49, 110, 60], [-66, 124, 57]]), ...hair([[-66, 124, 57], [-44, 126, 61], [-26, 112, 64]]), ...hair([[-26, 112, 64], [-22, 134, 64], [-30, 154, 62], [-50, 168, 57]]), ...hair([[-50, 168, 57], [-22, 168, 62], [4, 152, 63], [14, 124, 64]]), ...hair([[14, 124, 64], [19, 136, 62], [16, 148, 60], [6, 158, 56]]), ...hair([[6, 158, 56], [26, 152, 60], [41, 128, 59], [48, 92, 55], [51, 54, 46], [46, 4, 34], [40, 14, 40], [34, 38, 48]]), ...hair([[25, 48, 55], [8, 53, 58], [-10, 52, 57], [-27, 45, 53], [-37, 30, 46], [-38, 10, 44], [-41, -8, 38]])]);
    const E = soften(([[43, 14, 40], [34, 38, 48], [25, 48, 55], [8, 53, 58], [-10, 52, 57], [-27, 45, 53], [-37, 30, 46], [-40, 12, 43], [-43, -4, 38]] as P3[]).map(at), 6), seam = fill(rope(E, E.map((_, i) => 3.4 * Math.min(1, 0.06 + 5 * Math.min(i, E.length - 1 - i) / E.length))), WHITE.c);
    const strands = [[[-38, 54, 55], [-38, 78, 60], [-32, 96, 62], [-36, 112, 61]], [[-14, 66, 60], [-18, 92, 63], [-8, 116, 64], [-14, 142, 62]], [[10, 68, 60], [8, 92, 63], [16, 110, 63]], [[33, 54, 54], [35, 80, 57], [30, 104, 60], [32, 126, 60]]].map((q) => fill(leaf(hair(q as P3[]), 4.4, true), '#A79FD2')).join('');
    const w = stub.pts.map(at), end = w[2];
    return [well, face,
      { name: 'stub', svg: mass([tube(stub.pts, stub.w, v, 8)], BARK, { dx: -4, dy: -4 }) + mass([poly(oval(end[0], end[1], 8.6, 5.4, 40).map(([x, y]): P2 => { const c = Math.cos(-0.62), s = Math.sin(-0.62), a = x - end[0], b = y - end[1]; return [end[0] + a * c - b * s, end[1] + a * s + b * c]; }))], CUT, { dx: -2, dy: -1.4 }), on: 'head', cell: 20 },
      hood,
      // (the cut: its bark round it, rings in it, a crack to its edge)
      { name: 'stump', svg: mass([ring(62, 18)], BARK, { dx: -5, dy: -4 }) + mass([ring(53, 14, 0, -0.8)], CUT, { dx: -7, dy: -3 }) + [[40, 10], [27, 6.6], [13, 3]].map(([a, b], i) => line(ring(a, b, 2 + i, -0.4), '#C97F4E', 2.1)).join('') + fill(leaf(soften([[top0[0] + 5, top0[1]], [top0[0] + 26, top0[1] + 5], [top0[0] + 46, top0[1] + 7]], 6), 3.4), '#7A3340'), on: 'head', cell: 20 },
      k.hang('sprout', sprout(v), { cell: 8 }),
      k.hang('beard', mass([fall], WHITE, { dx: -9, dy: -6, over: strands, cast: [] }) + seam, { when: { by: 'beard', is: 1 }, cell: 8, deep: () => 50, on: partly(k, 'beard', () => [['head', 1]], 40, 76) }),
    ];
  },
  play: {
    open: O, loop: LOOP, base: { lift: 1 }, beats, breaths: 3,
    faces: {
      calm: { xp: 'happy', gaze: [-0.35, 0], act: { mouth: 'cheer', lids: { l: [0, 0.06], r: [0, 0.06], arch: 0.1 }, low: [0.22, 0.22] } }, bliss: { xp: 'happy', gaze: [0, 0], act: { mouth: 'cheer', lids: { l: [0.85, 0.85], r: [0.85, 0.85], arch: 1, shut: true }, low: [0.3, 0.3] } },
      wind: { xp: 'wow', gaze: [0.9, -0.7], act: { mouth: 'part' } }, pull: { xp: 'happy', gaze: [0, 0], act: { mouth: 'grit', lids: { l: [0.75, 0.75], r: [0.75, 0.75], arch: -0.4, shut: true } } }, whoa: { xp: 'wow', gaze: [0.85, -0.85], act: { mouth: 'gasp' } }, gone: { xp: 'wow', gaze: [0.5, -0.98], act: { mouth: 'oh' } },
      feel: { xp: 'think', gaze: [0.45, -0.98], act: { mouth: 'wobble' } }, there: { xp: 'happy', gaze: [-0.8, -0.95], act: { mouth: 'part' } }, work: { xp: 'happy', gaze: [-0.75, -0.95], act: { mouth: 'grit' } }, left: { xp: 'wow', gaze: [-0.8, -0.95], act: { mouth: 'worry' } }, proud: { xp: 'happy', gaze: [0.1, 0], act: { mouth: 'cheer', low: [0.2, 0.2] } }, up: { xp: 'wow', gaze: [-0.3, -0.98], act: { mouth: 'oh' } },
      dark: { xp: 'happy', gaze: [0, 0], act: { mouth: 'flat' } }, hm: { xp: 'happy', gaze: [0, 0], act: { mouth: 'side' } }, eyes: { xp: 'wow', gaze: [0, 0], act: { mouth: 'part' } }, peep: { xp: 'wow', gaze: [0, 0], act: { mouth: 'flat' } },
    },
    mood: [[0, 'dark'], [W.peek - 0.06, 'peep'], [W.crouch, 'dark'], [W.pop, 'calm'], [W.bow - 0.1, 'bliss'], [W.bow + 0.26, 'calm/half'], [W.bow + 0.32, 'calm'], [L(0.3), 'calm/shut'], [L(0.37), 'calm'], [W.gust + 0.1, 'wind'], [W.pull + 0.02, 'pull'], [W.hop + 0.26, 'whoa'], [W.off + 0.02, 'pull'], [W.off + 0.16, 'gone'], [W.look + 0.36, 'gone/shut'], [W.look + 0.42, 'gone'], [W.feel, 'feel'], [W.feel + 0.62, 'feel/shut'], [W.up - 0.06, 'there'], [W.land, 'pull'], [W.land + 0.16, 'work'], [W.left + 0.1, 'left'], [W.right - 0.06, 'left/shut'], [W.right, 'left'], [W.right + 0.22, 'work'], [W.still, 'proud/shut'], [W.still + 0.06, 'proud'], [W.toss, 'up'], [W.plop, 'dark'], [W.plop + 0.44, 'hm'], [W.eyes - 0.02, 'eyes'], [W.eyes + 0.26, 'bliss'], [W.take + 0.14, 'calm/half'], [W.take + 0.2, 'calm']],
    hands: [
      [[0, 'fist'], [W.plop + 0.04, 'fist']],
      [[0, 'half'], [W.catch - 0.04, 'flat'], [W.catch + 0.05, 'pinch'], [W.flick + 0.08, 'open'], [W.crouch, 'half'], [W.bow - 0.2, 'brim'], [W.off, 'open'], [W.look + 0.1, 'loose'], [W.feel - 0.12, 'point'], [W.up, 'open'], [W.still, 'half'], [W.toss, 'open'], [W.plop + 0.2, 'open'], [W.eyes + 0.2, 'half'], [W.take - 0.04, 'brim']],
    ],
    play({ t, C }) {
      // ---- the wind shakes him; his arm trembles with the weight on the stick
      const go = (n: number, h = 0) => Math.sin(((t - O) / LOOP) * 2 * Math.PI * n + h), g = Math.max(0, C.gust - 0.4) * (t > O ? 1 : 0); C.px += g * go(86) * 1.6; C.hr += g * go(104, 1) * 1.6; C.b1 += g * go(76) * 2.4;
      if (t > W.land && t < W.toss) { const u = t - W.land; C.py += 7 * Math.exp(-5 * u) * Math.sin(u * 19); C.b0 += 1.6 * go(94) * Math.min(1, u * 3) * (t > W.still ? 0.3 : 1); }
    },
    will: crownAndAll,
    own({ p, P, t }) {
      // ---- while he is a tree he has no hands, no stick, no beard; then it rolls down
      p.stick = t < W.stick - 0.1 ? 0 : 1; p.beard = t < W.pop + 0.02 ? 0 : 1; if (t < W.stick - 0.1) p.hand0 = -1; p.cuff = 1; if (t < W.catch - 0.07) p.hand1 = p.cuff = -1;
      const u = t - W.pop - 0.02; if (u > 0 && u < 0.6) { const k = 1 - Math.exp(-9 * u) * Math.cos(u * 17), y0 = P.head[10] + 8; for (const b in P) if (/^beard/.test(b)) { const M = P[b]; M[3] *= k; M[4] *= k; M[5] *= k; M[10] = y0 + (M[10] - y0) * k; } }
    },
  },
  film: { bg: 'D9D0FA', at: [31, -52], high: 668 },
};
/** Where his hat was last, in his hand and on the stick, for each one playing. */
const LAST = new WeakMap<object, { hand: number[]; stick: number[] }>();
/** His hat, his stick, what flies about, and what hangs. */
function crownAndAll(q: Now): void {
  const { t, now, P, F, C, K, p } = q, R = F.rests, go = (n: number, h = 0) => Math.sin(((t - O) / LOOP) * 2 * Math.PI * n + h), wind = t > O ? C.gust : 0, rot = (deg: number, x: number, y: number): P2 => { const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD); return [x * c - y * s, x * s + y * c]; };
  // ---- the stick: its foot on the floor and through his hand, or free in it (`raise`, leaning `tilt`)
  const S = stickLine(F), G0 = R.stick, foot = S[S.length - 1], g = place(P.hand0, R.hand0, G0), r = Math.min(1, Math.max(0, C.raise)), pd = (Math.atan2(g[1] - foot[1], g[0] - foot[0]) - Math.atan2(G0[1] - foot[1], G0[0] - foot[0])) / RAD, [sx, sy] = rot(pd, G0[0] - foot[0], G0[1] - foot[1]), deg = mix(pd, C.tilt, r), sat: P2 = [mix(foot[0] + sx, g[0], r), mix(foot[1] + sy, g[1], r)];
  // (it comes out of his sleeve, down to the floor)
  sat[0] += C.slide * Math.sin(deg * RAD) * r; sat[1] -= C.slide * Math.cos(deg * RAD) * r; const out = t < W.stick + 0.02 ? soft((t - W.stick + 0.1) / 0.1) : 1; P.stick = mat(grown(turned(deg), 1, Math.max(0.02, out)), [sat[0], sat[1], 0]); const [kx, ky] = rot(deg, S[2][0] - G0[0], S[2][1] - G0[1] - 4), tip: P2 = [sat[0] + kx, sat[1] + ky];
  // ---- the hat: on his head, in his hand, on the stick, in the air
  const lean = Math.atan2(P.head[3], P.head[0]) / RAD, z = 1 + C.big, worn = (): number[] => { const w = place(P.head, R.head, F.inHead([0, -90, 0])[0]), a = lean + C.slip, [x, y] = rot(lean, 0, C.low * 104); return [w[0] + x, w[1] + y, a]; };
  const held = (): number[] => { const h = place(P.hand1, R.hand1, grip(F, 1, REACH)), a = LIFT + C.tip + (Math.atan2(P.hand1[3], P.hand1[0]) / RAD) * 0.5, [x, y] = rot(a, ...HOLD); return [h[0] - x, h[1] - y, a]; };
  const was = LAST.get(K) ?? { hand: held(), stick: [tip[0], tip[1], 0] }, wob = (u: number) => 10 * Math.exp(-2.2 * u) * Math.sin(u * 10), onStick = (): number[] => { const a = C.sway + C.tilt * 0.6 + wob(t - W.land), [x, y] = rot(a, 0, 17); return [tip[0] + x, tip[1] + y, a]; };
  let at: number[], under = 0, wide = 1;
  if (t >= W.off && t < W.land) { const u = t - W.off, v = W.land - t; if (u < 0.8) { const [x, y, a] = was.hand; at = [x + 70 * (1 - Math.exp(-3 * u)), y - 430 * u - 900 * u * u, a + 150 * u]; under = u < 0.3 ? 1 : 0; } else { const m = soft((0.07 - v) / 0.07); at = [mix(LANDS[0], tip[0], m) + 44 * Math.sin(v * 6.4), mix(LANDS[1], tip[1] + 17, m) - 860 * v, 15 * Math.sin(v * 6.4 + 0.7)]; } }
  else if (t >= W.land && t < W.toss) { at = onStick(); was.stick = at; wide = 1 + 0.16 * Math.exp(-9 * (t - W.land)) * Math.cos((t - W.land) * 26); }
  else if (t >= W.toss && t < W.plop) { const u = (t - W.toss) / (W.plop - W.toss), a = was.stick, b = worn(); at = [mix(a[0], b[0], soft(u)), mix(a[1], b[1], u) - 460 * u * (1 - u), mix(a[2], b[2], u) + 26 * Math.sin(u * Math.PI)]; }
  else { const k = Math.min(1.2, Math.max(0, C.lift)), a = worn(), b = held(); at = a.map((x, i) => mix(x, b[i], k)); under = k > 0.3 ? 1 : 0; if (k > 0.99) was.hand = b; if (t > W.plop) wide = 1 + 0.2 * Math.exp(-8 * (t - W.plop)) * Math.cos((t - W.plop) * 24); }
  LAST.set(K, was); p.under = under; P.crown = mat(grown(turned(at[2]), z * wide, z * (2 - wide)), [at[0], at[1], 0]);
  // (every mass of its leaves is a little behind, each in its own time; the wind goes through them from left to right)
  const back = trailing(K, now, [at[0], at[1], at[2]], LOBES.map((_, i) => [17, 14, 20, 19, 23][i]), [15, 17, 12]);
  LOBES.forEach((b, i) => { const c = R[`b${i}`], w = place(P.crown, [0, 0, 0], c), [x, y, d] = back[i]; P[`b${i}`] = mat(grown(turned(at[2] + d * 0.8 + 1.2 * go(3, i * 1.7) + wind * (3 + 4 * go(34, -b.x / 50 - i)), 0), z * wide, z * (2 - wide)), [w[0] + x * 0.7, w[1] + y * 0.7 + 1.2 * go(4, i * 2.1), 0]); });
  // ---- his beard, the sprout, the twig: late, and with the wind
  const flick = (u: number) => (u > 0 ? Math.exp(-4 * u) * Math.sin(u * 24) : 0), tap = flick(t - W.feel - 0.2) + flick(t - W.feel - 0.44);
  for (let i = 1; i < 4; i++) K.beard.bend[i] = [-(wind * (0.2 + 0.05 * i) + wind * 0.1 * go(30, -i * 0.9) + 0.025 * go(3, -i * 0.8)), 0];
  for (let i = 1; i < 3; i++) K.sprout.bend[i] = [0.1 * go(5, -i) + wind * (0.34 + 0.14 * go(36, -i)) + 0.7 * tap, 0];
  for (let i = 1; i < 4; i++) K.t1.bend[i] = [-(wind * (0.24 + 0.12 * go(28, -i)) + 0.05 * go(4, -i)), 0];
  // ---- the olive: out of the leaves, into his hand, back up into the leaves
  const palm = place(P.hand1, R.hand1, grip(F, 1, 62, 12)), put = (id: string, x: number, y: number, d: number, k: number) => { P[id] = mat(grown(turned(d), Math.max(0.001, k), Math.max(0.001, k)), [x, y, 0]); };
  if (t < W.drop || t > W.flick + 0.44) put('olive', 0, 0, 0, 0); else if (t < W.catch) { const u = (t - W.drop) / (W.catch - W.drop); put('olive', mix(FALL[0], FALL[0] + 38, u), mix(FALL[1], FALL[2], u * u), 40 * u, Math.min(1, u * 8)); } else if (t < W.flick + 0.08) put('olive', palm[0], palm[1], 40, 1); else { const u = (t - W.flick - 0.08) / 0.34; put('olive', mix(palm[0], 70, u), mix(palm[1], -40, u) - 420 * u * (1 - u), 40 + 400 * u, u < 1 ? 1 : 0); }
  // ---- single leaves: thrown off when it is pulled, when it lands, when it goes on his head
  LOOSE.forEach((id, i) => {
    const e = any(i + 3), f = any(i * 7 + 1), hits: [number, number, number, number, number][] = [[W.catch + 0.1, 40, 0, 20, 3], [W.pop, 0, -110, 0, 9], [W.pull + 0.1 + 0.05 * i, at[0], at[1] - 40, 520, 6], [W.off, was.hand[0], was.hand[1] - 40, 300, 11], [W.land, was.stick[0], was.stick[1] - 40, 0, 8], [W.plop, -20, -70, 0, 11]], hit = hits.filter(([a, , , , n]) => t >= a && t < a + 0.95 && i < n).pop();
    if (!hit) { put(id, 0, 0, 0, 0); return; }
    const u = t - hit[0], vx = hit[3] + (e - 0.5) * 420, vy = hit[3] ? -160 * f - 40 : -90 - 150 * f, x0 = hit[1] + (e - 0.5) * 170, y0 = hit[2] + (f - 0.5) * 60; put(id, x0 + (vx / 2.6) * (1 - Math.exp(-2.6 * u)) + 9 * Math.sin(u * 7 + i), y0 + (vy / 3) * (1 - Math.exp(-3 * u)) + 130 * u * u, u * (260 + 300 * e) * (i % 2 ? 1 : -1) + 80 * i, Math.min(1, u * 14) * (1 - soft((u - 0.7) / 0.25)));
  });
}
/** The one thing that still grows on his head. */
function sprout(v: View): string {
  const [a, b, c] = ([[-6, -90, 4], [-3, -112, 4], [-9, -132, 4]] as P3[]).map((p) => v.at(p)), S = soften([a, b, c], 8);
  return mass([rope(S, S.map(() => 3.4))], { ...MOSS, c: '#8CC152' }, { dx: -1, dy: -1 }) + mass([leaf(soften([c, [c[0] + 13, c[1] - 19], [c[0] + 40, c[1] - 18]], 9), 19, true)], { ...MOSS, c: '#A5DB52' }, { dx: -3, dy: -4 }) + mass([leaf(soften([c, [c[0] - 12, c[1] - 17], [c[0] - 34, c[1] - 11]], 9), 16, true)], { ...MOSS, c: '#A5DB52' }, { dx: -3, dy: -3 });
}
/** Moss round a wrist. */
function mossCuff(k: Kit, i: 0 | 1): Piece {
  const [, e, w] = k.F.arms[i], a = Math.atan2(w[1] - e[1], w[0] - e[0]), c = Math.cos(a), s = Math.sin(a), T = (l: number, x: number): P2 => [w[0] + c * l - s * x, w[1] + s * l + c * x], D = poly(soften([T(-13, -17), T(-6, -23), T(3, -21), T(7, -10), T(8, 0), T(7, 10), T(3, 21), T(-6, 23), T(-13, 17), T(-15, 0), T(-13, -17)], 5));
  return { name: `moss${i}`, svg: mass([fleece(D, 9.5, 4, 7 + i)], MOSS, { dx: -4, dy: -5, hi: 0, inner: fill(poly(oval(...T(-6, -9 * (i ? -1 : 1)), 6.5, 5.5, 30)), MOSS.hi!, ' fill-opacity=".6"') + fill(poly(oval(...T(1, 3 * (i ? -1 : 1)), 4.4, 3.8, 30)), MOSS.hi!, ' fill-opacity=".6"') }), on: `fore${i}`, cell: 30, placed: true };
}
