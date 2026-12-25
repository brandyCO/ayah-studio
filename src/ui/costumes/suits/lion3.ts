// The great lion. He wants to be a huge, terrible lion; each time he has got it right his own tail taps him on the shoulder.
// He turns: there it stands behind him, stiff as a stick, and only we see it. So he hunts whoever did it, leaps, and catches
// himself. And as he sits there his tail's tuft comes to lie under his nose: a moustache, and at last he is the great lion.
import { step } from '../kit/steps';
import { Egg, Lathe, type View, curve, fill, inside, leaf, line, mass, nid, oval, poly, rope, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import type { V3 } from '../../rig/skeleton';
import type { Weights } from '../../rig/mesh';
import { mat, place } from '../../rig/skeleton';
import { HANDS, handArt, type HandName, type Shape } from '../kit/hand';
import { HEAD, deepEgg, deepLathe, type Art, type Costume, type Kit, type Move, type Now, type Piece, type Pose, type Track } from '../kit/build';
import { cuffLine, inkArm, lit, strandArt, turned as round } from '../kit/stuff';
import { D as RAD, Frame, add, flat, folded, grown, mix, mul, soft, trailing, turned, type Stance, type SuitPose } from '../kit/frame';
import { Hood, footAt, hoodEye, lock, openTo, watch, woolCuff, type EyeSpec } from '../kit/parts';
import { reach, type Reach } from '../kit/real';

const GOLD: Tone = { c: '#FBB43E', sh: '#8A2A1C', op: 0.5, hi: '#FFE09A', back: '#E88A4E', ink: '#4A1420' }, CREAM: Tone = { c: '#FFEFD2', sh: '#B5605A', op: 0.42, hi: '#FFFDF6', back: '#F2C3A4', ink: '#5E2430' }, NOSE: Tone = { c: '#7A2036', sh: '#2A0A1E', op: 0.6, hi: '#D26A7E', back: '#9A4460', ink: '#2A0A1A' };
const DARK: Tone = { c: '#A03036', sh: '#3A0A2C', op: 0.55, hi: '#E2645A', back: '#8A3A62', ink: '#2E0A1E' }, RUST: Tone = { c: '#E2552B', sh: '#6A0F30', op: 0.52, hi: '#FF9A62', back: '#B8445A', ink: '#450E20' }, FLAME: Tone = { c: '#FF9A35', sh: '#A02A24', op: 0.5, hi: '#FFD083', back: '#E06A4A', ink: '#5C161E' }, INK = '#2E0E1A', WARM: P3 = [0.8, 0.6, 0.64];
const SKIN: Tone = { c: '#F5B092', sh: '#B4566A', op: 0.55, hi: '#FFD9C2', back: '#EE9C8C', ink: '#6B2A2C' };

const TORSO = new Lathe([[50, 20, 18], [62, 30, 27, 0, 1], [82, 37, 35, 0, 3], [104, 41, 41, 0, 5], [124, 41, 42, 0, 5], [138, 34, 35, 0, 3], [146, 20, 20], [150, 0, 0]]);
const SHELL = new Lathe([[-114, 0, 0, 0, -6], [-111, 22, 24, 0, -6], [-103, 41, 43, 0, -5], [-88, 55, 56, 0, -4], [-60, 65, 64, 0, -2], [-20, 69, 68, 0, 0], [20, 68, 65, 0, 1], [48, 60, 55, 0, 4], [64, 51, 46, 0, 5], [71, 42, 38, 0, 4], [74, 24, 21, 0, 4]]);
const HOOD = new Hood({ shell: SHELL, tone: GOLD, open: [51, 46, 12], rim: [59, 54, 12], rimTone: CREAM, lining: '#3A0C22', well: '#8E3A2A', deep: '#5A1230', dusk: WARM, sh: [-20, -9] });
const EYE: EyeSpec = { at: [-29, -79, 47], r: 18.5, dir: [-0.24, 0.05, 0.96], w: 14, h: 15.5, iris: '#8A4A16', ball: GOLD, lid: '#E9A03A', lit: '#FFCB73', ink: INK, slant: 4, on: 'crown' };

/** His hands are in the lion's own paws: four fat toes and a thumb, soft pads under them, claws that come out when they are spread. */
const PAWS: Record<string, Shape> = (() => {
  const palm: P2[] = [[-9, -17], [2, -20.5], [10, -12], [11.5, 0], [10, 11], [2, 19], [-10, 16.5]], F = (len: number, fan: number, w = 1): Shape['F'] => [[14.6, 11.5 * len, 0.36 * fan, 8.4 * w], [5, 14.5 * len, 0.12 * fan, 8.9 * w], [-5.4, 14 * len, -0.12 * fan, 8.8 * w], [-14.8, 10.5 * len, -0.36 * fan, 8.1 * w]];
  const paw: Shape = { ...HANDS.loose, out: [21, 9], F: F(1, 1), from: 5, curl: 0.9, bend: 0.2, thin: 0.2, palm, wrist: [13.4, 15, 0.35], thumb: [[-12, 9], [-7, 17], [-1, 22], [7, 22.5]], tw: [7.6, 7], web: 0, shade: [-2.4, -3.4] };
  return { claw: { ...paw, F: F(1.12, 1.5), curl: -0.1, thumb: [[-12, 9], [-9, 18], [-6, 25], [-1, 31]] }, open: { ...paw, F: F(1.16, 1.75), curl: -0.25, thumb: [[-12, 9], [-10, 18], [-8, 25], [-4, 32]] }, loose: paw, fist: { ...paw, out: [20, 7], F: F(0.62, 0.7), curl: 0.3, thumb: [[-10, 10], [0, 17], [9, 15], [16, 8]], over: true } };
})();
/** A paw: the kit's hand in the lion's gold, on it the pads (seen when it is held open towards us), the claws out of the toes' ends. */
function pawArt(S: Shape, w: P2, wr: number, side: 1 | -1, k: number): { back: string; front: string } {
  const h = handArt(S, w, wr, GOLD, side, k), a = wr - S.tilt * side, c = Math.cos(a), s = Math.sin(a), T = (x: number, y: number): P2 => [h.at[0] + (x * c + y * side * s) * k, h.at[1] + (x * s - y * side * c) * k];
  const wide = Math.max(0, Math.min(1, (0.75 - S.curl) / 0.7)) * (S.over ? 0 : 1), on = (i: number, u: number): P2 => { const [y, l, f] = S.F[i], b = f - S.curl * Math.max(0, u - S.bend); return [S.from + l * u * Math.cos(b), y + l * u * Math.sin(b)]; };
  const claws = S.F.map(([, , f, fw], i) => { const [x, y] = on(i, 1), b = f - S.curl * (1 - S.bend), at = (q: number, e: number) => T(x + q * Math.cos(b) - e * Math.sin(b), y + q * Math.sin(b) + e * Math.cos(b)), L = fw * 0.72 + 9 * wide; return curve([at(fw * 0.3, -3.6), at(fw * 0.8, -3.4), at(L, -0.6), at(L + 0.6, 0.9), at(fw * 0.8, 3.4), at(fw * 0.3, 3.6)], true); });
  if (wide < 0.3) return { back: h.back, front: h.front };
  const z = k * Math.min(1, wide * 1.2), pad = (x: number, y: number, rx: number, ry: number, rot: number) => { const [X, Y] = T(x, y); return poly(oval(X, Y, rx * z, ry * z, 28, a + (side < 0 ? rot : -rot))); }, toes = S.F.map(([, , f], i) => { const [x, y] = on(i, 0.86); return pad(x, y, 5.6, 4.7, f); });
  const mid = curve([T(5, 0), T(3, 8.5), T(-4, 11.5), T(-9, 7), T(-8.4, 0), T(-9, -7), T(-4, -11.5), T(3, -8.5)].map(([x, y]) => [x, y] as P2), true);
  return { back: h.back + mass(claws, CLAWS, { dx: -1.6, dy: -1.6 }), front: h.front + mass([mid, ...toes], PADS, { dx: -1.6, dy: -2 }) };
}
const CLAWS: Tone = { c: '#FFF7E6', sh: '#B5606A', op: 0.45, hi: '#FFFFFF', ink: '#4A1420', inkW: 1 }, PADS: Tone = { c: '#E8776A', sh: '#8E2348', op: 0.5, hi: '#FFB7A0', ink: '#7A2038', inkW: 0.8 };
const STANCE: Stance<SuitPose> = { deg: 16, kid: 0.9, spine: [134, 116, 94, 66], pose: {
  still: true, xp: 'happy', post: { hip: 5, chest: -5, hips: -0.1, shoulders: 0.14 },
  arms: [{ s: [-35, 84, 0], e: [-92, 122, 22], h: [-142, 124, 56], hand: 'rest' }, { s: [35, 82, 0], e: [100, 90, 14], h: [126, 10, 48], hand: 'rest' }],
  legs: [[[-19, 129, 0], [-32, 163, 12], [-32, 199, 6]], [[19, 129, 0], [36, 162, 12], [44, 199, -6]]], feet: [{ yaw: 24 }, { yaw: 40 }],
  head: { turn: -8, tilt: -4, gaze: [0, 0] },
} };
const FRAME = new Frame(STANCE);

// ---------- the tail: the second one in this scene
/** How many links it has and how long each is; how wide it is at its root and at its end. */
const LINKS = 12, LINK = 28, LONG = LINKS * LINK, ROOT: P3 = [0, 126, -30];
/** A way for it, given as places it passes (from its root, in the picture): which way each of its links lies (degrees, clockwise from the right) and how much of its length it takes. */
export function tail(...P: P2[]): Pose {
  const Q = soften([[0, 0], ...P], 14), far = [0]; for (let i = 1; i < Q.length; i++) far.push(far[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]));
  const all = far[far.length - 1], at = (d: number): P2 => { let i = 1; while (i < far.length - 1 && far[i] < d) i++; const u = (d - far[i - 1]) / (far[i] - far[i - 1] || 1); return [mix(Q[i - 1][0], Q[i][0], u), mix(Q[i - 1][1], Q[i][1], u)]; }, out: Pose = { gl: all / LONG };
  let was = 0; for (let i = 0; i < LINKS; i++) { const [a, b] = [at((all * i) / LINKS), at((all * (i + 1)) / LINKS)]; let g = Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD; g += 360 * Math.round((was - g) / 360); out[`g${i}`] = was = g; }
  return out;
}

// ---------- the mane
/** One lock: which ring it is in, which way it points (degrees, clockwise from the right), where it grows from on the hood's edge, how long and how wide it is. */
interface Lock { id: string; ring: number; deg: number; out: number; len: number; w: number }
const RINGS = [{ to: 130, w: 34, z: -26, tone: DARK }, { to: 111, w: 30, z: -14, tone: RUST }, { to: 93, w: 26, z: -4, tone: FLAME }];
const MID: P3 = [0, -18, 0], way = (deg: number): P2 => [Math.cos(deg * RAD), Math.sin(deg * RAD)], any = (i: number) => { const q = Math.sin(i * 127.1) * 43758.5; return q - Math.floor(q); };
/** How far out the hood's edge is that way, and the ring: high above him, a third less at his sides, so his shoulders stay free. */
const edge = (deg: number) => { const [c, s] = way(deg); return 1 / Math.hypot(c / 66, s / (s < 0 ? 94 : 88)); }, wide = (deg: number) => { const [c, s] = way(deg); return s > 0 ? 0.82 - 0.1 * s : 0.82 + 0.28 * (-s) ** 1.4 + 0.07 * c * -s; };
/** The rings of the mane: which way each lock points. It goes round behind his head from one ear's height to the other; under his cheeks only the front ring has a few short ones, a ruff. */
const WAYS = [[-184, -160, -137, -114, -91, -68, -45, -21, 3], [-172, -148, -125.5, -102.5, -79.5, -57, -33, -9], [-186, -163, -139, -115, -92, -69, -45, -21, 5]], RUFF = [32, 58, 122, 148];
const LOCKS: Lock[] = [...WAYS.flatMap((L, ring) => L.map((deg, i): Lock => { const out = edge(deg) * 0.9; return { id: `m${ring}x${i}`, ring, deg: deg + 5 * (any(i + ring * 31) - 0.5), out, len: Math.max(24, RINGS[ring].to * wide(deg) * (0.93 + 0.13 * ((i + ring) % 2) + 0.05 * any(i * 3 + ring * 7)) - out), w: RINGS[ring].w * (0.95 + 0.1 * any(i * 5 + ring)) }; })), ...RUFF.map((deg, i): Lock => ({ id: `m2r${i}`, ring: 2, deg, out: edge(deg) * 0.86, len: 27, w: 17 }))];
/** Where a lock grows from, in the picture. */
const root = (F: Frame, { deg, out }: Lock): V3 => { const [m] = F.inHead(MID), [c, s] = way(deg); return [m[0] + c * out, m[1] + s * out, 0]; };
/** Its picture: a flame of hair. Full near its root, drawn out to a point that swings down on its own side, a smaller point under it; a light on its back, two hairs drawn into it. */
function lockArt(F: Frame, q: Lock, over: boolean): string {
  const o = root(F, q), [c, s] = way(q.deg), fall = Math.tanh(c * 2.4 + 0.45), at = (x: number, y: number): P2 => [o[0] + c * x - s * y, o[1] + s * x + c * y], L = q.len, [M] = F.inHead(MID), f = fall < 0 ? -1 : 1;
  const P = soften([at(-20, 0), at(0, -L * 0.05 * fall), at(L * 0.36, -L * 0.1 * fall), at(L * 0.7, L * 0.02 * fall), at(L * 1.02, L * 0.32 * fall)], Math.max(4, Math.round(L / 6))), m = P.length - 1, W = P.map((_, i) => { const u = i / m; return Math.max(0.5, q.w * (u < 0.36 ? 0.86 + 0.14 * Math.sin(((u / 0.36) * Math.PI) / 2) : Math.max(0, 1 - ((u - 0.36) / 0.64) ** 1.28))); }), D = rope(P, W);
  const G = soften([at(L * 0.12, q.w * 0.3 * f), at(L * 0.42, q.w * 0.5 * f), at(L * 0.68, q.w * 0.86 * f), at(L * 0.82, q.w * 1.36 * f)], 10), g = G.length - 1, E = rope(G, G.map((_, i) => Math.max(0.5, q.w * 0.5 * Math.max(0, 1 - (i / g) ** 1.4)))), T = RINGS[q.ring].tone, next = RINGS[q.ring + 1];
  const along = (k: number, a: number, b: number, w: number) => leaf(P.slice(Math.round(m * a), Math.round(m * b) + 1).map((p, i, Q): P2 => { const [x0, y0] = Q[Math.max(0, i - 1)], [x1, y1] = Q[Math.min(Q.length - 1, i + 1)], l = Math.hypot(x1 - x0, y1 - y0) || 1, e = k * q.w * (1 - (i / (Q.length - 1)) * 0.75); return [p[0] - ((y1 - y0) / l) * e, p[1] + ((x1 - x0) / l) * e]; }), w, true);
  /** One strand: it runs with the lock from its root towards its points, in its own lane (as parts of the lock's half width), never down its middle like a leaf's vein. */
  const strand = (lane: number[], a: number, b: number, w: number) => { const Q = P.slice(Math.round(m * a), Math.round(m * b) + 1), n = Q.length - 1; return fill(leaf(Q.map((p, i): P2 => { const [x0, y0] = Q[Math.max(0, i - 1)], [x1, y1] = Q[Math.min(n, i + 1)], l = Math.hypot(x1 - x0, y1 - y0) || 1, t = (i / n) * 3, j = Math.min(2, Math.floor(t)), e = f * q.w * (lane[j] + (lane[j + 1] - lane[j]) * (t - j)); return [p[0] - ((y1 - y0) / l) * e, p[1] + ((x1 - x0) / l) * e]; }), w, true), T.ink!, ' fill-opacity=".7"'); };
  // (folded over the bud its light still comes from the same side)
  const up = (over ? -1 : 1) * (c * 0.7 + s * 0.7 > 0 ? 1 : 1), hair = strand([0.3, 0.42, 0.62, 0.8], 0.16, 0.7, 1.9) + strand([-0.3, -0.34, -0.3, -0.16], 0.1, 0.62, 1.6) + strand([-0.02, 0.02, 0.12, 0.2], 0.58, 0.95, 1.4), shine = fill(along(-0.55 * f * up, 0.42, 0.8, 3.4), T.hi!, ' fill-opacity=".85"');
  if (over) { const d = -10 * (c + s); return mass([D, E], T, { dx: -7 - d * c, dy: -7 - d * s, hi: 0, marks: hair }); }
  const under = poly(Array.from({ length: 72 }, (_, i): P2 => { const a = i * 5, r = next ? next.to * wide(a) * 0.95 : edge(a) + 7, [x, y] = way(a); return [M[0] + x * r + 6, M[1] + y * r + 9]; }));
  return mass([D, E], T, { dx: -8, dy: -9, hi: 2, cast: [under], marks: hair, shine });
}
/** How a place of its picture goes: with its root, or later, with its tip. */
const alongLock = (F: Frame, q: Lock) => { const o = root(F, q), [c, s] = way(q.deg); return (p: V3): Weights => { const u = soft((((p[0] - o[0]) * c + (p[1] - o[1]) * s) / q.len - 0.12) / 0.62); return [[q.id, 1 - u], [`${q.id}t`, u]]; }; };

// ---------- his poses
/** Where the tail begins in the picture as he stands, and its way given in places of that picture. */
const FROM = FRAME.body(ROOT)[0], way4 = (...P: P2[]) => tail(...P.map(([x, y]): P2 => [x - FROM[0], y - FROM[1]]));
const pose = (body: Pose, hands: [Reach?, Reach?], t: Pose): Pose => ({ ...reach(FRAME, body as Record<string, number>, hands.map((h) => h && { on: 'world', ...h }) as [Reach?, Reach?]), ...t });
/** Every channel a pose may leave alone, at rest: the next pose never inherits what the last one did. */
const AT: Pose = { px: 0, py: 0, up: 0, go: 0, roll: 0, bend: 0, bend2: 0, twist: 0, tall: 1, press: 0, hr: 0, hy: 0, hp: 0, hx: 0, hh: 0, x0: 0, y0: 0, heel0: 0, x1: 0, y1: 0, heel1: 0, crown: 0, ears: 0, brow: 0, lid: 0, jaw: 0, pull: 0, sag: 0, over: 0, hold: 0, fly: 0, seat: 0, tuft: 0, curl0: 0, curl1: 0 };
const POSES = {
  great: pose({ ...AT, py: -14, tall: 1.12, roll: -4, bend: -5, bend2: -3, hr: -2, hp: 7, hh: -4, x0: -16, heel0: 32, x1: 10, heel1: 32, pull: -0.2 }, [{ at: [-148, 40], z: 26, turn: 104 }, { at: [118, 122], z: 30, turn: 34 }], way4([64, 128], [130, 118], [184, 76], [208, 10], [206, -60], [186, -108], [160, -96])),
  who: pose({ ...AT, px: -8, py: -6, tall: 1.08, roll: 8, bend: -8, bend2: -6, twist: 34, hy: 30, hr: 6, x0: 6, heel0: 26, x1: 26, y1: -44, heel1: 24, fly: -22 }, [{ at: [-96, 138], z: 6, turn: -44 }, { at: [142, 46], z: 10, turn: -50 }], way4([-54, 158], [-116, 160], [-150, 124], [-152, 50], [-152, -50], [-152, -140])),
  hunt: pose({ ...AT, px: 0, py: 28, tall: 1.02, roll: 22, bend: 20, bend2: 8, twist: 18, hy: 18, hr: -28, hp: 6, hx: 16, hh: 0, pull: 0.55, x0: -56, heel0: 40, x1: 36, heel1: 18 }, [{ at: [132, 126], z: 40, turn: 150 }, { at: [176, 66], z: 10, turn: -30 }], way4([-46, 128], [-100, 116], [-136, 66], [-142, -20], [-146, -100], [-136, -142], [-116, -158])),
  leap: pose({ ...AT, up: 58, px: -4, roll: -34, bend: -18, bend2: -10, twist: -24, hr: 16, hy: -8, tall: 1.06, x0: 34, y0: -14, x1: 84, y1: -52, over: 1 }, [{ at: [-152, -10], z: 30, turn: 60 }, { at: [-138, 40], z: 50, turn: -70 }], way4([-30, 150], [-90, 156], [-134, 116], [-142, 40], [-152, -20], [-168, -80], [-160, -130])),
  stone: pose({ ...AT, py: 33, tall: 1.2, bend: -2, bend2: -2, hp: 3, hh: -12, x0: -34, x1: 28, over: 1, hold: 1, seat: 1, curl0: 1 }, [{ at: [-74, 136], z: 78, turn: -92, elbow: [0.7, 1, 0] }, { at: [80, 137], z: 78, turn: 132, elbow: [0.7, 1, 0] }], way4([70, 146], [146, 132], [172, 70], [140, 10], [84, -8], [14, -8])),
};
const KEYS = Object.values(POSES), beats: Move[] = [...KEYS.map((to, i): Move => ({ at: i + 0.001, in: 0.01, feel: 'soft', to })), { at: 5.2, in: 0.3, feel: 'soft', to: 'rest' }];

/** The body and legs as one simple shape: how the light goes round them (one soft edge down his side, never a band across his hips). */
const LIGHT = new Lathe([[50, 22, 20], [64, 34, 31], [86, 43, 41], [112, 51, 50], [136, 58, 52], [170, 66, 54], [230, 70, 54]]);
/** A lion's foot: three fat toes, each with a claw, a round heel; the fur of his leg lies over its top. */
function pawFoot(k: Kit, i: 0 | 1): string {
  const v = k.F.view, q = k.F.pose.feet![i], yaw = (i ? 1 : -1) * q.yaw, P = footAt(k.F.pose.legs[i][2], yaw, k.F.stance.ball ?? 17, q.heel);
  const egg = (x: number, y: number, z: number, r: P3, turn = 0) => ({ d: new Egg(P(x, y, z), r, 0, yaw + turn).outline(v), z: v.z(P(x, y, z)) }), heel = egg(0, 199, -7, [20, 15, 17]);
  // (a claw is always seen whole: its root at the toe's front, never thinner than a claw)
  const claw = (x: number, z: number, turn: number) => { const c = Math.cos(turn * RAD), s = Math.sin(turn * RAD), at = (e: number, y: number, f: number) => v.at(P(x + e * c + f * s, y, z - e * s + f * c)), [rx, ry] = at(0, 203.4, 15.5), [tx, ty] = at(0, 212.4, 22), w = Math.max(2.7, Math.abs(at(4, 204, 15)[0] - rx)); return curve([[rx - w, ry + 0.6], [rx, ry - 1.8], [rx + w, ry + 0.6], [(rx + tx) / 2 + w * 0.62, (ry + ty) / 2 + 1], [tx, ty], [(rx + tx) / 2 - w * 0.62, (ry + ty) / 2 + 1]], true); };
  const toes = ([[-16.5, 17, -14], [16.5, 17, 14], [0, 22, 0]] as const).map(([x, z, turn]) => ({ ...egg(x, 202, z, [12.8, 12, 17], turn), claw: claw(x, z, turn) })).sort((p, r) => p.z - r.z);
  return mass([heel.d], GOLD, { dx: -5, dy: -6, hi: 0 }) + toes.map((t, j) => mass([t.d], GOLD, { dx: -4, dy: -6, hi: 2.6, cast: toes.slice(j + 1).map((o) => shift(o.d, 5, 2)) }) + mass([t.claw], CLAWS, { dx: -1.4, dy: -1.6 })).join('');
}
/** The end of his tail: a flame like the locks of his mane. */
function tuftArt(v: View, tip: P3[]): string {
  const P = soften(tip.map((p) => v.at(p)), 12), n = P.length - 1, off = (k: number, a: number, b: number, w: number) => leaf(P.slice(Math.round(n * a), Math.round(n * b)).map((p, i, Q): P2 => { const [x0, y0] = Q[Math.max(0, i - 1)], [x1, y1] = Q[Math.min(Q.length - 1, i + 1)], l = Math.hypot(x1 - x0, y1 - y0) || 1; return [p[0] - ((y1 - y0) / l) * k, p[1] + ((x1 - x0) / l) * k]; }), w, true);
  return mass([rope(P, P.map((_, i) => { const t = i / n; return Math.max(0.15, 25 * (0.24 + 0.76 * Math.sin((Math.min(1, t * 2) * Math.PI) / 2) ** 1.4) * (1 - t ** 2.6)); }))], DARK, { dx: -7, dy: -6, marks: fill(off(-6, 0.04, 0.62, 1.6), DARK.ink!, ' fill-opacity=".7"') + fill(off(7, 0.1, 0.8, 1.7), DARK.ink!, ' fill-opacity=".7"'), shine: fill(off(-12, 0.3, 0.7, 3.2), DARK.hi!, ' fill-opacity=".85"') });
}
/** A bone turned in the picture about its own joint. */
const turn = (q: Now, k: string, on: string, deg: number) => { const H = q.P[on]; q.P[k] = mat(mul(H, turned(deg)), place(H, q.F.rests[on], q.F.own[k].at)); };

/** The tail drawn straight, its root at 0; its soft light along the upper side. */
const tailArt = (from: number) => { const half = LONG / 2, w = (x: number) => mix(10, 7.4, (x + half) / LONG), P = Array.from({ length: 41 }, (_, i): P2 => [from - half + ((LONG + 4 - from) * i) / 40, 0]); return `<g transform="translate(${half} 0)">${mass([rope(P, P.map(([x]) => w(x)))], GOLD, { dx: 0, dy: -5.5, hi: 1.8 })}</g>`; };
/** How long its tuft is, and each half of it when it lies under his nose. */
const TUFT = 96, HALF = 104, HAIRS = 12;

export const lion3: Costume = {
  id: 'lion3', who: { body: 2, skin: 2, hair: 1, head: 4, headC: 2, beard: 0 }, stance: STANCE, heads: [0, 32], swaps: [16],
  chains(F) {
    const H = (...p: P3[]) => F.inHead(...p).map(flat);
    return { fore: { on: 'crown', s: { pts: H([0, -116, 6], [2, -112, 34], [4, -98, 52]), firm: [64, 46], keep: 0.35, most: 0.16 } } };
  },
  own(F) {
    const h = (p: P3) => flat(F.inHead(p)[0]), a = (on: string, at: V3) => ({ on, at });
    return {
      crown: a('head', h([0, -44, 0])), jaw: a('head', h([0, 58, 20])), ear0: a('crown', h([-46, -92, -4])), ear1: a('crown', h([46, -92, -4])), brow0: a('crown', h([-27, -98, 48])), brow1: a('crown', h([27, -98, 48])),
      lip: a('head', h([0, 37, 60])),
      ...Object.fromEntries(LOCKS.flatMap((q) => { const o = root(F, q), [c, s] = way(q.deg), k = q.len * 0.42; return [[q.id, a('head', o)], [`${q.id}t`, a('head', [o[0] + c * k, o[1] + s * k, 0])]]; })),
    };
  },
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, near = F.near, far = F.far, W3: [number, number, number] = [19.5, 18.5, 17.5], TT = round(LIGHT, v, 0.34);
    const sleeve = (i: 0 | 1, o: { name?: string; from?: number; when?: Art['when'] } = {}): Piece[] => [...inkArm(k, i, W3, GOLD, { ...o, name: `${o.name ?? 'arm'}ink${i}` }), k.arm(i, W3, GOLD, { ...o, band: [2.8, 13] }), ...cuffLine(k, i, 14, GOLD, { name: `${o.name ?? ''}end${i}`, when: o.when })];
    // (his body parts into his two legs: one picture, one line round it; each leg runs thin into its foot, so no corner of it shows however low he goes, and holds to the same bones)
    const Y = (y: number) => 52 + (y - 52) * F.k, trunk = (y: number): Weights => { const c = 1 - soft((y - Y(76)) / 34), h = soft((y - Y(104)) / 28); return [['chest', c * (1 - h)], ['waist', (1 - c) * (1 - h)], ['pelvis', h]]; };
    // (his legs are strips like his sleeves: as thick as they are however he steps, crouches or kicks; their line lies behind his body, their fur runs into its fur)
    const legs2 = (i: 0 | 1, what: 'ink' | 'fur', from?: number): Piece[] => (what === 'ink' ? inkArm(k, i, WL, GOLD, { from }) : [k.arm(i, WL, GOLD, { band: [2.8, 13] })]).map((x) => ({ ...x, name: `leg${what}${from ?? ''}${i}`, line: `leg${i}` }) as Piece), WL: [number, number, number] = [22, 19.5, 15.5];
    const foot = (i: 0 | 1): Art => k.foot(i, pawFoot(k, i));
    const haunch = legs.map((q, i) => { const d = i ? 1 : -1, [x, y, z] = q[0]; return fill(leaf(soften([v.at([x - d * 7, y + 20, z + 25]), v.at([x + d * 3, y + 10, z + 28]), v.at([x + d * 14, y + 6, z + 26])], 8), 3, true), GOLD.ink!); }).join('');
    const hide = (tone: Tone) => mass([TORSO.outline(v), new Egg([0, 136, 3], [27, 14, 20]).outline(v)], tone, { ...lit(TT, 'coat', GOLD, { k: 0.7 }), marks: tone.ink ? haunch : '', over: fill(belly, CREAM.c), cast: [headShade(f, v, F.pose, 2, 2)], dusk: WARM });
    const belly = TORSO.patch(Array.from({ length: 156 }, (_, i): P2 => { const u = (i / 156) * 2 * Math.PI; const e = 1 + 0.05 * Math.max(0, -Math.cos(u)) * (1 - Math.abs(Math.sin(u * 3.5))); return [Math.sin(u) * 30 * e, 108 - Math.cos(u) * 34 * e]; }), v), cuff = (i: 0 | 1) => woolCuff(k, i, CREAM, { c: 23, open: openTo(k, i), long: 14, down: 5, tip: 9 });
    const mane = (ring: number): Art[] => LOCKS.filter((q) => q.ring === ring).map((q) => ({ name: q.id, svg: lockArt(F, q, false), on: alongLock(F, q), cell: 19, placed: true }));
    const ribbon = (name: string, from: number, when: Art['when']): Piece => ({ kind: 'strip', name, pic: { svg: tailArt(from), box: [from - (from ? 0 : 14), -14, LONG + 8 - from + (from ? 0 : 14), 28] }, line: 'tail', at: Array.from({ length: LINKS * 3 + 1 }, (_, j) => (j * LINK) / 3), round: 0, cols: 96, rows: 3, when });
    const lock1 = (name: string, line: string, svg: string, long: number, when: Art['when']): Piece => ({ ...k.ribbon(line, svg, { long, wide: 84, n: line === 'tuft' ? 6 : HAIRS + 1, cols: 40, when }), name }), flame = (long: number, w: number, belly: number, gloss?: [number, number], fine = 1.7, from = 0.28, side: 1 | -1 = 1) => { const P = Array.from({ length: 41 }, (_, i): P2 => [(long * i) / 40, 0]); return strandArt(P, P.map((_, i) => { const t = i / 40; return Math.max(0.3, w * (t < belly ? from + (1 - from) * Math.sin(((t / belly) * Math.PI) / 2) ** 1.3 : Math.max(0, 1 - ((t - belly) / (1 - belly)) ** fine) ** 0.9)); }), DARK, { side, gloss }); };
    const tuft = (name: string, over: number): Piece => lock1(name, 'tuft', flame(TUFT, 25, 0.42), TUFT, { by: 'over', is: over });
    // (under his nose the tuft is parted like a brush pressed on his lip: a moustache, each half a lock of its own that can curl)
    const stache = ([1, 0] as const).map((i): Piece => lock1(`stache${i}`, `stache${i}`, flame(HALF, 21, 0.3, [0.14, 0.46], 1.15, 0.55, i ? 1 : -1), HALF, { by: 'over', is: 2 }));
    return [
      ...k.floor({ rx: 78 }), ribbon('tail', 0, undefined), tuft('tuft', 0), ...mane(0), ...mane(1),
      ...legs2(far, 'ink'), ...legs2(near, 'ink'), { name: 'body', svg: hide(GOLD), deep: deepLathe(TORSO, v), on: (p) => trunk(p[1]), morph: [k.breath(0.04)], cell: 5 },
      foot(far), ...legs2(far, 'fur'), ...legs2(near, 'ink', 0.45), foot(near), ...legs2(near, 'fur'),
      ...sleeve(far), ...sleeve(near), ...mane(2), HEAD, ribbon('tailover', LONG * 0.42, { by: 'tail', is: 1 }), tuft('tuftover', 1), ...stache,
      ...([0, 1] as const).flatMap((i): Piece[] => [...sleeve(i, { name: 'over', from: 1.05 }), ...k.hand(i, { shapes: PAWS, art: (s, w, wr, sd) => pawArt(s, w, wr, sd, 1.16 * F.k) }), cuff(i) as Art]),
    ];
  },
  head(f, v, k, s) {
    const at = v.at.bind(v), z = (p: P3) => v.z(p), up = (p: V3): Weights => { const a = soft((-12 - p[1]) / 22); return [['head', 1 - a], ['crown', a]]; };
    const pads = [-1, 1].map((d) => new Egg([d * 16.5, -45, 64], [21.5, 16, 18.5], 0, d * 14).outline(v)), nose = new Egg([0, -62, 77], [17, 11.5, 10], 14), bridge = new Egg([0, -78, 50], [19, 27, 24], 24), J = new Egg([0, 68, 38], [25, 13, 17], -10);
    const ear = (i: number): Art => { const d = i ? 1 : -1, e = new Egg([d * 51, -105, -4], [23, 22.5, 11], 0, d * 16), n = new Egg([d * 50, -102, 5], [13.5, 14, 5], 0, d * 16); return { name: `ear${i}`, svg: mass([e.outline(v)], GOLD, { dx: -4, dy: -4, inner: fill(n.outline(v), '#C65A3A') + inside(n.outline(v), fill(shift(n.outline(v), 5, 9), '#E07A52') + [[-6, 9, 12], [0, 12, 15], [6, 9, 12]].map(([x, h, l]) => fill(leaf(soften([v.at([d * 50 + x, -84, 9]), v.at([d * 50 + x * 1.25, -84 - h, 10]), v.at([d * 50 + x * 1.7, -84 - l - 5, 9])], 6), 4.4, true), CREAM.c)).join('')) }), on: `ear${i}`, deep: () => z([d * 47, 0, -4]), cell: 12 }; };
    const brow = (i: number): Art => { const d = i ? 1 : -1; return { name: `brow${i}`, svg: mass([lock(v, [[d * 9, -93, 58], [d * 20, -101, 54], [d * 33, -103, 46], [d * 45, -97, 34]], 6.6)], RUST, { dx: -2, dy: -2 }), on: `brow${i}`, deep: () => z([d * 28, 0, 52]), cell: 12 }; };
    const fang = (d: number) => { const [x, y] = at([d * 19, -35, 66]); return mass([curve([[x - 7, y - 4], [x + 7, y - 4], [x + 2.4, y + 10], [x, y + 14], [x - 2.4, y + 10]], true)], CLAWS, { dx: -2, dy: 0 }); };
    const dots = [-1, 1].flatMap((d) => [[13, -47], [21, -44], [18, -51]].map(([x, y]) => fill(poly(oval(...(at([d * x, y, 78]) as P2), 1.7, 1.7, 14)), '#C98A5A'))).join(''), split = line(curve([at([0, -54, 82]), at([0, -47, 81]), at([0, -42, 79])]), INK, 2.6);
    const [well, face, hood] = HOOD.pieces(f, v, { cast: [shift(pads.join(''), 3, 10), shift(bridge.outline(v), 6, 4)], rimCast: [shift(pads.join(''), 3, 12)], paint: { ...lit(round(SHELL, v, 0.36), 'coat', GOLD, { k: 0.42 }) }, rimPaint: { dx: -5, dy: -6 } });
    const eyes = [0, 1].flatMap((i) => hoodEye(EYE, i as 0 | 1, v, k, s));
    const flame = (pts: P3[], w: number) => { const P = soften(pts.map(at), 10), n = P.length - 1; return { d: rope(P, P.map((_, i) => { const u = i / n; return Math.max(0.4, w * Math.min(1, (u / 0.34) ** 0.7) * Math.max(0, 1 - Math.max(0, (u - 0.4) / 0.6) ** 1.6)); })), hair: [[-0.34, 0.08, 0.62], [0.3, 0.16, 0.86]].map(([lane, a, b]) => leaf(P.slice(Math.round(n * a), Math.round(n * b)).map(([x, y]): P2 => [x + lane * w, y]), 1.4, true)).join('') }; };
    const tuft = [flame([[-2, -128, -6], [-14, -127, 18], [-24, -112, 40], [-25, -98, 52]], 11), flame([[2, -128, -6], [16, -128, 16], [28, -116, 36], [33, -101, 46]], 11.5), flame([[0, -134, -4], [3, -132, 26], [2, -112, 50], [8, -88, 61]], 13.5)];
    return [
      { ...(well as Art), svg: HOOD.well(v) + fill(shift(HOOD.roll(v), 0, -20), '#8E3A2A'), on: up }, face, { ...(hood as Art), on: up }, ear(0), ear(1),
      { name: 'bridge', svg: mass([bridge.outline(v)], { ...GOLD, c: '#FFC766' }, { dx: -4, dy: -5 }), deep: deepEgg([0, -78, 50], [19, 27, 24], v), on: 'crown', cell: 9 }, ...eyes,
      { name: 'fangs', svg: fang(-1) + fang(1), deep: () => z([0, -35, 66]), on: 'crown', cell: 14 },
      { name: 'pads', svg: mass(pads, CREAM, { dx: -4, dy: -4 }) + dots + split + mass([nose.outline(v)], NOSE, { dx: -4, dy: -5, shine: fill(poly(oval(...(at([-5, -66, 86]) as P2), 5, 2.6, 20, -0.3)), '#FFD3D6', ' fill-opacity=".9"') }), deep: deepEgg([0, -50, 62], [36, 22, 22], v), on: 'crown', cell: 9 },
      brow(0), brow(1), k.hang('fore', tuft.map((q, i) => mass([q.d], RUST, { dx: -4, dy: -4, cast: tuft.slice(i + 1).map((o) => shift(o.d, 4, 3)), marks: fill(q.hair, RUST.ink!, ' fill-opacity=".7"') })).join(''), { deep: () => z([0, 0, 44]) }),
      { name: 'jaw', svg: mass([lock(v, [[-7, 72, 46], [-9, 84, 48], [-4, 96, 50]], 8), lock(v, [[6, 73, 46], [9, 86, 48], [12, 98, 50]], 8.6)], RUST, { dx: -3, dy: -3, cast: [shift(J.outline(v), 1, 5)] }) + mass([J.outline(v)], CREAM, { dx: -4, dy: -5 }), deep: deepEgg([0, 68, 38], [25, 20, 17], v), on: 'jaw', cell: 9 },
    ];
  },
  play: {
    open: 0, loop: 6, base: { gl: 1 }, beats, lag: { crown: 0.02, ears: 0.04 }, breaths: 2, pins: [undefined, undefined],
    faces: {
      great: { xp: 'happy', gaze: [0, 0], act: { mouth: 'grit', lids: { l: [0.22, 0.14], r: [0.22, 0.14] } } }, who: { xp: 'wow', gaze: [0.9, -0.1], act: { mouth: 'oh' } }, hunt: { xp: 'think', gaze: [0.8, 0], act: { mouth: 'flat', lids: { l: [0.3, 0.2], r: [0.3, 0.2] } } }, leap: { xp: 'excited', gaze: [-0.7, -0.6], act: { mouth: 'cheer' } }, stone: { xp: 'happy', gaze: [0, 0], act: { mouth: 'flat', lids: { l: [0.24, 0.16], r: [0.24, 0.16] } } },
    },
    mood: [[0, 'great'], [1, 'who'], [2, 'hunt'], [3, 'leap'], [4, 'stone'], [5.2, 'great']],
    hands: [[[0, 'claw'], [1, 'loose'], [2, 'claw'], [3, 'fist'], [4, 'loose'], [5.2, 'claw']], [[0, 'claw'], [1, 'claw'], [3, 'fist'], [4, 'loose'], [5.2, 'claw']]],
    will(q) {
      const { t, P, F, C, K, now } = q, R = F.rests, H = P.head, LOOP = 6, go = (n: number, h = 0) => Math.sin(((t * 2 * Math.PI) / LOOP) * n + h);
      // ---- the lion on his head: its brow and nose go back and up when it roars, its jaw drops
      P.crown = mat(mul(H, turned(0, 0, C.crown)), add(place(H, R.head, R.crown), [0, -0.55 * Math.max(0, C.crown), 0])); P.jaw = mat(mul(H, turned(0, 0, -C.jaw * 14)), place(H, R.head, add(R.jaw, [0, C.jaw * 9, 0])));
      ([0, 1] as const).forEach((i) => { const d = i ? 1 : -1; turn(q, `ear${i}`, 'crown', d * (C.ears < 0 ? -C.ears * 34 : -C.ears * 10)); const b = add(R[`brow${i}`], [0, C.brow * 6, 0]); P[`brow${i}`] = mat(mul(P.crown, turned(-d * C.brow * 13)), place(P.crown, R.crown, b)); });
      // ---- the mane: each ring hangs on behind the head on a spring of its own, the longest last
      const back = trailing(K, now, [H[9], H[10], Math.atan2(H[3], H[0]) / RAD], RINGS.map((_, j) => 15 + j * 4)), lean = Math.atan2(H[3], H[0]) / RAD;
      for (const l of LOCKS) {
        const o = R[l.id], j = l.ring, c = way(l.deg)[0], side = Math.tanh(c * 3), snore = 0.022 * go(2, -j * 0.8), a = Math.cos(C.pull * (1.45 + 0.1 * j)) + snore - (C.pull < 0 ? C.pull * 0.8 : 0), b = Math.cos(C.pull * (1.6 + 0.1 * j)) + snore * 1.4 - (C.pull < 0 ? C.pull : 0);
        const [x, y, r] = back[j], sway = 1.3 * go(2, l.deg * 0.02 - j), g = lean + C.sag * side * 17 + C.fly * 0.6 + sway + r * 0.35, h = g + C.sag * side * 21 + C.fly + sway + r * 0.9, wide = 1 + 0.12 * Math.sqrt(Math.max(0, 1 - Math.min(1, a * a))), T = place(P[l.id] = mat(folded(l.deg, Math.max(0.36, a), wide, g), place(H, R.head, [o[0], o[1], 0])), o, R[`${l.id}t`]);
        P[`${l.id}t`] = mat(folded(l.deg, Math.max(0.36, b), wide, h), add(T, [x * 0.8, y * 0.8, 0]));
      }
      // ---- the tail: from behind his hips, each link the way his pose (or its own will) says; its end goes where it is held
      const J: V3[] = [place(P.pelvis, F.pelvis, FROM)], len = LINK * C.gl; J[0][2] = 0;
      for (let i = 0; i < LINKS; i++) J.push(add(J[i], [Math.cos(C[`g${i}`] * RAD) * len, Math.sin(C[`g${i}`] * RAD) * len, 0]));
      const nose = place(H, R.head, R.lip); if (C.hold > 0) { const d = [nose[0] - J[LINKS][0], nose[1] - J[LINKS][1]]; J.forEach((q, i) => { const u = C.hold * soft(i / LINKS); q[0] += d[0] * u; q[1] += d[1] * u; }); }
      const run = (from: V3, long: number, g: number[]) => g.reduce((L: V3[], a) => [...L, add(L[L.length - 1], [(Math.cos(a * RAD) * long) / g.length, (Math.sin(a * RAD) * long) / g.length, 0])], [from]);
      const e = C[`g${LINKS - 1}`], w = e - C[`g${LINKS - 3}`]; q.L.tail = J.flatMap((q, i): V3[] => { if (i === LINKS) return [q]; const a = J[Math.max(0, i - 1)], b = J[i + 1], c = J[Math.min(LINKS, i + 2)], at = (u: number): V3 => [0, 1].map((n) => 0.5 * (2 * q[n] + (b[n] - a[n]) * u + (2 * a[n] - 5 * q[n] + 4 * b[n] - c[n]) * u * u + (3 * q[n] - a[n] - 3 * b[n] + c[n]) * u ** 3)).concat(0) as V3; return [q, at(1 / 3), at(2 / 3)]; }); q.L.tuft = run(J[LINKS], TUFT, [1, 2, 3, 4, 5].map((i) => e + w * 0.14 * i + C.tuft * i * 9));
      // (each half of the moustache: out and a little down, its point lifting; curled, its last half rolls up and in like a shaving)
      const half = (i: 0 | 1, k: number) => { const d = i ? 1 : -1; return run([nose[0] - d * 5, nose[1], 0], HALF, Array.from({ length: HAIRS }, (_, j) => { const u = (j + 0.5) / HAIRS, a = 20 - 44 * u - k * 420 * Math.max(0, u - 0.42) ** 1.25; return lean + (i ? a : 180 - a); })); }; q.L.stache0 = half(0, C.curl0); q.L.stache1 = half(1, C.curl1);
      for (const i of [0, 1] as const) q.L[`leg${i}`] = (([h, n, a]: V3[]): V3[] => { const l = Math.hypot(a[0] - n[0], a[1] - n[1]) || 1; return [h, n, [a[0] - ((a[0] - n[0]) / l) * 4, a[1] - ((a[1] - n[1]) / l) * 4, 0]]; })([place(P.pelvis, F.pelvis, F.hip[i]), ...[P[`knee${i}`], P[`cuff${i}`]].map((m): V3 => [m[9], m[10], 0])]);
      // (sitting: his knees stand up and apart on either side of him, feet under them)
      if (C.seat > 0) for (const i of [0, 1] as const) { const L = q.L[`leg${i}`], d = i ? 1 : -1, to: V3[] = [[L[0][0] + d * 6, L[0][1] + 8, 0], [L[0][0] + d * 52, L[0][1] - 8, 0], L[2]]; q.L[`leg${i}`] = L.map((p, j): V3 => [p[0] + (to[j][0] - p[0]) * C.seat, p[1] + (to[j][1] - p[1]) * C.seat, 0]); }
    },
    own(q) { q.p.tail = q.C.over > 0.5 ? 1 : 0; q.p.over = q.C.hold > 0.9 ? 2 : q.C.over > 0.5 ? 1 : 0; watch(q, [[0, 1]], [], q.C.lid); },
  },
  film: { bg: 'A6DDB0', at: [4, -10], high: 600 },
};
