// The olive tree. A very old man in a very old tree: a twisted trunk, roots for feet, a shawl of moss, his white beard down
// to his belly, and a crown of leaves he wears like a hat. His feeling: nothing can hurry him, and he has manners.
// The joke, in one picture: he lifts his crown to greet you, and under it he is as good as bald: a cut stump with one sprout.
import { Egg, Lathe, View, fill, inside, leaf, line, mass, nid, oval, poly, rope, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import type { V3 } from '../../rig/skeleton';
import type { Weights } from '../../rig/mesh';
import { mat, place } from '../../rig/skeleton';
import { HEAD, deepEgg, deepLathe, type Art, type Costume, type Kit, type Piece } from '../kit/build';
import { D as RAD, flat, mix, soft, turned, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { Hood, footAt, legTube, partly } from '../kit/parts';
import { cuffLine, elbowFolds, fleece, inkArm, lit, turned as round } from '../kit/stuff';

const BARK: Tone = { c: '#9C6A5E', sh: '#2B0F45', op: 0.5, hi: '#DDAA8E', back: '#8E6488', ink: '#34152F' }, RIM: Tone = { c: '#E2B078', sh: '#7A3340', op: 0.5, hi: '#FFE2A8', back: '#C98A70', ink: '#4A1E2C' }, CUT: Tone = { c: '#FFDFA0', sh: '#B8603E', op: 0.42, hi: '#FFF3CC', ink: '#5A2A2C' }, GROOVE = '#5B2C46';
const LEAF: Tone = { c: '#6DAA84', sh: '#0D3A5C', op: 0.5, hi: '#C4E3B4', back: '#5B9FA0', ink: '#123247' }, DEEP: Tone = { c: '#2F7472', sh: '#0C2A50', op: 0.5, hi: '#4F9A86', ink: '#123247' }, SILVER: Tone = { c: '#D3EBD3', sh: '#4C8AA0', op: 0.46, hi: '#FFFFFF', ink: '#123247', inkW: 1 };
const MOSS: Tone = { c: '#A9C94B', sh: '#1E5A4A', op: 0.5, hi: '#E6F28C', back: '#7FB56A', ink: '#1F3B35' };
const OLIVE: Tone = { c: '#7B3A9A', sh: '#23093F', op: 0.55, hi: '#C68AE0', back: '#9A4E9C', ink: '#250B3A' }, GREEN: Tone = { c: '#CBD84A', sh: '#4F7A2A', op: 0.5, hi: '#F6FAAE', ink: '#2C4020' }, WHITE: Tone = { c: '#F5F2EC', sh: '#6C63B6', op: 0.4, hi: '#FFFFFF', back: '#D5CDF0', ink: '#3E3568' };
const SKIN: Tone = { c: '#E9B28A', sh: '#96404E', op: 0.48, hi: '#FFDDB8', back: '#D98873', ink: '#5A2230' }, STICK: Tone = { c: '#C98A48', sh: '#5E2036', op: 0.52, hi: '#FFD08A', ink: '#48182C' };

const TRUNK = new Lathe([[30, 46, 42], [52, 55, 50], [76, 53, 48, 0, 1], [100, 50, 46, 0, 2], [126, 53, 49, 0, 3], [150, 60, 55, 0, 2], [172, 66, 60], [186, 60, 54]]);
const SHELL = new Lathe([[-92, 0, 0], [-91.6, 60, 57], [-84, 62, 59], [-68, 58, 56], [-40, 60, 59], [-10, 66, 63], [20, 68, 63], [46, 62, 56, 0, 3], [66, 53, 47, 0, 4], [74, 28, 24, 0, 4]]);
const HOOD = new Hood({ shell: SHELL, tone: BARK, open: [53, 56, 6], rim: [61, 64, 6], rimTone: RIM, lining: '#2E1226', well: '#5E3040', sh: [-18, -8] });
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
/** One mass of leaves: a soft shape whose edge is bunches of slim leaves, three by three, with a deep notch between two bunches. `lie`: how they are all swept round. */
interface Clump { x: number; y: number; rx: number; ry: number; n: number; tall: number; lie: number; seed: number }
function clump(q: Clump, k = 1): string {
  const f = ([x, y]: P2) => `${x.toFixed(1)},${y.toFixed(1)}`, at = (a: number, r: number): P2 => [q.x + Math.cos(a) * (q.rx * k + r), q.y + Math.sin(a) * (q.ry * k + r)], cut = [0]; let d = '';
  for (let i = 0; i < q.n; i++) cut.push(cut[i] + 0.75 + 0.5 * any(i + q.seed));
  for (let i = 0; i < q.n; i++) {
    const a = (cut[i] / cut[q.n]) * 2 * Math.PI, w = ((cut[i + 1] - cut[i]) / cut[q.n]) * 2 * Math.PI, big = q.tall * (0.86 + 0.3 * any(i * 7 + q.seed)), sweep = (q.lie * RAD * big) / Math.min(q.rx, q.ry) / k;
    for (let j = 0; j < 3; j++) {
      const l = big * [0.78, 1, 0.7][j], u0 = a + (w * j) / 3, u1 = a + (w * (j + 1)) / 3, m = (u0 + u1) / 2, tip = at(m + sweep * [0.9, 1, 1.15][j] + (j - 1) * w * 0.12, l), low = (e: number) => at(e, j === 0 && e === u0 ? 0 : big * 0.22), p = low(u0), r = j === 2 ? at(u1, 0) : low(u1);
      const out = (from: P2, e: number, side: number): [P2, P2] => { const b = at(e + sweep * 0.3, l * 0.5), dx = tip[0] - from[0], dy = tip[1] - from[1]; return [[b[0] + side * dy * 0.15, b[1] - side * dx * 0.15], [tip[0] - dx * 0.3 + side * dy * 0.15, tip[1] - dy * 0.3 - side * dx * 0.15]]; };
      const [c1, c2] = out(p, u0, 1), [c4, c3] = out(r, u1, -1); d += `${d ? '' : `M${f(p)}`}C${f(c1)} ${f(c2)} ${f(tip)}C${f(c3)} ${f(c4)} ${f(r)}`;
    }
  }
  return `${d}Z`;
}
/** An olive on its stalk. */
const fruit = (x: number, y: number, t: Tone, k = 1, stalk = true) => (stalk ? line(`M${x + 2},${y - 17 * k}Q${x - 2},${y - 12 * k} ${x},${y - 7 * k}`, '#2E5148', 3) : '') + mass([poly(oval(x, y, 9.4 * k, 11.8 * k, 44))], t, { dx: -4 * k, dy: -4 * k, hi: 0 }) + fill(slim(x - 5.6 * k, y + 1 * k, -62, 9 * k, 0.42, -0.16), '#FFFFFF', ' fill-opacity=".85"');

// ---------- the crown, in its own space: 0,0 the middle of its brim, y down. It is a hat: a hollow in its lower side fits the stump
const LOBES: Clump[] = [
  { x: 68, y: -72, rx: 46, ry: 34, n: 5, tall: 28, lie: 12, seed: 11 }, { x: -12, y: -84, rx: 72, ry: 44, n: 7, tall: 31, lie: 12, seed: 3 },
  { x: -78, y: -34, rx: 34, ry: 27, n: 4, tall: 27, lie: 8, seed: 5 }, { x: 84, y: -26, rx: 36, ry: 27, n: 4, tall: 27, lie: 14, seed: 8 }, { x: 4, y: -30, rx: 60, ry: 32, n: 6, tall: 27, lie: 12, seed: 21 },
];
/** One of its masses: itself, the lighter leaves where the light falls, . */
function lobe(q: Clump): string {
  const D = clump(q), up = clump({ ...q, x: q.x - q.rx * 0.16, y: q.y - q.ry * 0.3, rx: q.rx * 0.62, ry: q.ry * 0.5, n: q.n, tall: q.tall * 0.6, seed: q.seed + 2 });
  return mass([D], LEAF, { dx: -q.rx * 0.16, dy: -q.ry * 0.34, hi: 0, inner: fill(up, '#93C792') });
}
/** Olive twigs that lie in the leaves: where, which way, how long, their olives. Behind the lobe of that number. */
const SPRIGS: { lobe: number; at: P2; deg: number; l: number; fruits: [number, number, number, Tone, number][] }[] = [
  { lobe: 1, at: [14, -118], deg: -62, l: 44, fruits: [] }, { lobe: 3, at: [98, -60], deg: -18, l: 48, fruits: [[0.42, 6, 18, OLIVE, 1.1]] },
  { lobe: 4, at: [-42, -54], deg: 140, l: 56, fruits: [[0.5, -4, 19, OLIVE, 1.24], [0.2, 15, 16, OLIVE, 1.06]] }, { lobe: 9, at: [26, -66], deg: 84, l: 46, fruits: [[0.3, 16, 13, OLIVE, 1.24], [0.45, -15, 18, GREEN, 1.02]] },
];
const sprig = (q: (typeof SPRIGS)[number], i: number) => { const c = Math.cos(q.deg * RAD), s = Math.sin(q.deg * RAD), at = (u: number, b: number): V3 => [q.at[0] + c * q.l * u - s * b, q.at[1] + s * q.l * u + c * b, 0]; return twig([at(0, 0), at(0.35, 3), at(0.7, 3), at(1, 0)], i * 7 + 2, q.fruits, 0.82) + (q.lobe > 4 ? mass(spray(q.at[0] + c * 5, q.at[1] + s * 5, q.deg + 180, 25, 3, 52), LEAF, { dx: -2.6, dy: -3, hi: 1.4 }) : ''); };
const crownDeep = () => 60;
/** Its back: the leaves on its far side and the dark of its hollow. */
const crownBack = () => mass([clump({ x: 0, y: -46, rx: 106, ry: 46, n: 10, tall: 22, lie: 24, seed: 31 })], DEEP, { dx: -14, dy: -16, hi: 0 });
/** Its hollow with a ring of wood in it, seen when he lifts it. */
const hollow = () => { const o = (x: number, y: number) => poly(oval(0, 5, x, y, 60)); return mass([o(74, 25)], RIM, { dx: 3, dy: 5, hi: 0 }) + fill(poly(oval(1, 8, 64, 19, 60)), '#1F1033') + fill(poly(oval(4, 14, 50, 11, 60)), '#3B1D4A'); };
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
/** A foot of roots: long toes that grip the floor, each its own, one behind. */
function rootFoot(k: Kit, i: 0 | 1, leg: string): string {
  const v = k.F.view, H = k.F.pose, a = H.legs[i][2], q = H.feet![i], P = footAt(a, (i ? 1 : -1) * q.yaw, k.F.stance.ball ?? 17, q.heel);
  const toe = (x: number, z: number, w: number): { pts: P3[]; w: number[] } => ({ pts: [P(x * 0.12, 190, -2), P(x * 0.5, 197, z * 0.42), P(x * 0.86, 206, z * 0.76), P(x * 1.04, 209, z * 0.95), P(x * 1.12, 206, z * 1.08)], w: [17, w * 1.3, w, w * 0.74, w * 0.34] });
  const all = [toe(-15, -34, 9), toe(-38, 16, 11), toe(36, 24, 11), toe(-14, 48, 11.5), toe(17, 50, 12)].map((t) => ({ t, z: v.z(t.pts[3]) })).sort((x, y) => x.z - y.z).map(({ t }) => ({ d: tube(t.pts, t.w, v, 9), t }));
  // (his leg runs out into them: no line between them, only a groove from each gap up into the leg)
  const [ax, ay] = v.at(P(0, 186, 6)), id = nid(), into = `<radialGradient id="${id}"><stop offset=".74" stop-color="${BARK.c}"/><stop offset="1" stop-color="${BARK.c}" stop-opacity="0"/></radialGradient><ellipse cx="${ax}" cy="${ay - 1}" rx="19" ry="22" fill="url(#${id})"/>`, gaps = all.slice(-3).sort((p, q) => v.at(p.t.pts[1])[0] - v.at(q.t.pts[1])[0]), between = gaps.slice(1).map((g, j) => { const p = v.at(gaps[j].t.pts[1]), q = v.at(g.t.pts[1]), x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2; return fill(leaf(soften([[x, y + 7], [mix(x, ax, 0.45), y - 9], [mix(x, ax, 0.6) - 2, y - 24]], 7), 4.6), GROOVE); }).join('');
  return all.map(({ d, t }, j) => mass([d], BARK, { dx: -4, dy: -7, hi: 2.6, cast: all.slice(j + 1).map((o) => shift(o.d, 5, 3)) })).join('') + inside(leg + all.map((q) => q.d).join(''), into) + between;
}
/** The stick, from its crook down: in the picture as he holds it. */
function grip(F: Frame, i: 0 | 1): V3 { const [, e, w] = F.arms[i], a = Math.atan2(w[1] - e[1], w[0] - e[0]); return [w[0] + Math.cos(a) * 25, w[1] + Math.sin(a) * 25, 0]; }
const stickLine = (F: Frame): P2[] => { const [x, y] = grip(F, 0); return [[x + 25, y - 14], [x + 22, y - 31], [x + 6, y - 37], [x - 5, y - 24], [x - 1, y], [x + 3, y + 26], [x - 4, y + 52], [x + 1, F.ground - 2]]; };

// ---------- the scene (seconds)
const O = 3, LOOP = 8, LIFT = 36;
/** Where the brim is held: in the crown's own space. */
const HOLD: P2 = [66, 8];

export const olive2: Costume = {
  id: 'olive2', who: { body: 0, skin: 2, hair: 0, hairC: 6, beard: 3, age: 0, brows: 2 }, stance: STANCE, heads: [0], swaps: [],
  chains(F) {
    const H = (...p: P3[]) => F.inHead(...p).map(flat);
    return {
      beard: { on: 'head', s: { pts: H([0, 58, 52], [2, 88, 58], [4, 116, 58], [6, 146, 54]), firm: [26, 14], keep: 0.5, most: 0.5 } }, sprout: { on: 'head', s: { pts: H([-6, -90, 4], [-3, -112, 4], [-9, -132, 4]), firm: [22, 12], keep: 0.45, most: 0.6 } },
      ...Object.fromEntries(TWIGS.map((t) => [t.id, { on: 'crown', s: { pts: t.pts.map(([x, y]): V3 => [t.from[0] + x, t.from[1] + y, 0]), firm: [20, 11] as [number, number], keep: 0.5, most: 0.7 } }])),
    };
  },
  own(F) { return { crown: { on: 'world', at: [0, 0, 0] }, stick: { on: 'hand0', at: grip(F, 0) } }; },
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, W: [number, number, number] = [25, 20, 17.5], L = legTube([33, 30, 24, 20, 20]), shin = legs.map((q): V3[] => [q[0], q[1], [q[2][0], q[2][1] - 9, q[2][2]]]);
    // (the trunk parts into his two legs: one picture, one shade; each place goes with the leg on its side)
    const mid = (F.hip[0][0] + F.hip[1][0]) / 2 + 2, split = (p: V3): Weights => { const u = soft((p[0] - mid) / 16 + 0.5), one = F.leg(0, p[0], p[1]), two = F.leg(1, p[0], p[1]); return [...one.map(([b, w]): [string, number] => [b, w * (1 - u)]), ...two.map(([b, w]): [string, number] => [b, w * u])]; };
    const bend = (i: 0 | 1): 1 | -1 => { const [a, e, w] = F.arms[i]; return (e[0] - a[0]) * (w[1] - e[1]) - (e[1] - a[1]) * (w[0] - e[0]) > 0 ? 1 : -1; }, sleeve = (i: 0 | 1): Piece[] => [...inkArm(k, i, W, BARK), k.arm(i, W, BARK, { band: [2.6, 12] }), elbowFolds(k, i, 21, GROOVE, bend(i)), ...cuffLine(k, i, 18, BARK)];
    const bumps = [new Egg([-52, 126, 16], [16, 20, 15]), new Egg([54, 156, 10], [18, 20, 15]), new Egg([50, 104, 4], [12, 14, 12])].map((e) => e.outline(v)), T = round(TRUNK, v, 0.34), slit = tube([[2, 176, 52], [3, 190, 48], [2, 206, 40]], [3, 7, 15], v, 8);
    const trunk = mass([TRUNK.outline(v), ...shin.map((q) => tube(L.pts(q), L.w, v, 9)), ...bumps], BARK, { ...lit(T, 'wood', BARK), over: furrow(TRUNK, v, [[-62, 84, 186, 9], [-34, 104, 190, 6], [-10, 96, 148, 7], [14, 112, 172, 6]], 0.42) + knot(TRUNK, v, -26, 142, 9) + fill(slit, GROOVE), cast: [shift(SHAWL.outline(v), 4, 9)] });
    // ---- a shawl of moss
    const S = SHAWL.outline(v, 40, Object.assign((th: number) => 96 + 8 * Math.sin((th + 20) * 0.052) + 3 * Math.sin(th * 0.13), { fine: 200 })), shawl = mass([fleece(S, 11, 4.6, 4)], MOSS, { ...lit(round(SHAWL, v, 0.3), 'wool', MOSS, { size: 1.05 }), cast: [headShade(f, v, F.pose, 3, 12)] });
    const shins = shin.map((q) => tube(L.pts(q), L.w.map((x) => x - 1.6), v, 9)), Q = stickLine(F), SQ = soften(Q, 10), stick = rope(SQ, SQ.map((_, i) => mix(6.6, 4.8, i / (SQ.length - 1)))), crown = (name: string, svg: string): Art => ({ name, svg, on: 'crown', placed: true, cell: 26, deep: crownDeep });
    return [
      ...k.floor({ rx: 96 }),
      ...sleeve(1),
      { name: 'body', svg: trunk, deep: deepLathe(TRUNK, v), on: split, morph: [k.breath(0.03)], cell: 7 }, k.foot(F.far, rootFoot(k, F.far, shins[F.far])), k.foot(F.near, rootFoot(k, F.near, shins[F.near])),
      ...k.hand(0, { part: 'back', tone: SKIN }), { name: 'stick', svg: mass([stick], STICK, { dx: -2.6, dy: -2 }), on: 'stick', placed: true, cell: 30 }, ...k.hand(0, { part: 'front', tone: SKIN }), ...sleeve(0), mossCuff(k, 0),
      { name: 'shawl', svg: shawl, deep: (x) => 30 * (1 - (x / 95) ** 2), on: 'chest', cell: 12 },
      crown('crownback', crownBack()), ...k.hand(1, { part: 'back', tone: SKIN }),
      HEAD,
      crown('hollow', hollow()), ...TWIGS.map((t, i) => k.hang(t.id, twig(F.chains[t.id].s.pts, i * 5 + 1, t.fruits), { placed: true, cell: 10 })), ...LOBES.map((q, i) => crown(`lobe${i}`, SPRIGS.map((t, j) => (t.lobe === i ? sprig(t, j) : '')).join('') + lobe(q))), crown('sprigs', SPRIGS.map((t, j) => (t.lobe > 4 ? sprig(t, j) : '')).join('')),
      ...k.hand(1, { part: 'front', tone: SKIN }), mossCuff(k, 1),
    ];
  },
  head(f, v, k) {
    const top0 = v.at([0, -91, 0]), T = round(SHELL, v, 0.34), knob = new Egg([60, -14, 4], [15, 18, 15]), stub: { pts: P3[]; w: number[] } = { pts: [[-50, -34, 6], [-68, -44, 8], [-82, -60, 8]], w: [14, 10.5, 8.5] };
    const [well, face, hood] = HOOD.pieces(f, v, { paint: { ...lit(T, 'wood', BARK), over: furrow(SHELL, v, [[-84, -76, 60, 9], [84, -70, 60, 8], [-40, -88, -58, 7], [36, -88, -60, 7], [2, -86, -64, 5]], 0.12) }, rimPaint: { dx: -4, dy: -5 }, outline: [SHELL.outline(v), knob.outline(v), new Egg([-60, 40, 8], [14, 16, 14]).outline(v)] });
    const ring = (rx: number, ry: number, x = 0, y = 0) => poly(oval(top0[0] + x, top0[1] + y, rx, ry, 64)), at = v.at.bind(v), hair = (q: P3[]) => soften(q.map(at), 7);
    // (one white fall round his mouth, in with his own beard, down to his belly, in locks that part at their ends)
    const fall = poly([...hair([[-45, -14, 34], [-54, 14, 38], [-56, 40, 43], [-54, 66, 52], [-46, 90, 59], [-49, 110, 60], [-66, 124, 57]]), ...hair([[-66, 124, 57], [-44, 126, 61], [-26, 112, 64]]), ...hair([[-26, 112, 64], [-22, 134, 64], [-30, 154, 62], [-50, 168, 57]]), ...hair([[-50, 168, 57], [-22, 168, 62], [4, 152, 63], [14, 124, 64]]), ...hair([[14, 124, 64], [19, 136, 62], [16, 148, 60], [6, 158, 56]]), ...hair([[6, 158, 56], [26, 152, 60], [41, 128, 59], [48, 92, 55], [51, 54, 46], [45, 16, 36], [36, 38, 48]]), ...hair([[25, 48, 55], [8, 53, 58], [-10, 52, 57], [-27, 45, 53], [-38, 30, 46]])]);
    const E = soften(([[45, 24, 40], [36, 38, 48], [25, 48, 55], [8, 53, 58], [-10, 52, 57], [-27, 45, 53], [-38, 30, 46], [-43, 14, 41], [-44, -4, 38]] as P3[]).map(at), 6), seam = fill(rope(E, E.map((_, i) => 3.4 * Math.min(1, 0.06 + 5 * Math.min(i, E.length - 1 - i) / E.length))), WHITE.c);
    const strands = [[[-38, 54, 55], [-38, 78, 60], [-32, 96, 62], [-36, 112, 61]], [[-14, 66, 60], [-18, 92, 63], [-8, 116, 64], [-14, 142, 62]], [[10, 68, 60], [8, 92, 63], [16, 110, 63]], [[33, 54, 54], [35, 80, 57], [30, 104, 60], [32, 126, 60]]].map((q) => fill(leaf(hair(q as P3[]), 4.4, true), '#A79FD2')).join('');
    const w = stub.pts.map(at), end = w[2];
    return [well, face,
      { name: 'stub', svg: mass([tube(stub.pts, stub.w, v, 8)], BARK, { dx: -4, dy: -4 }) + mass([poly(oval(end[0], end[1], 8.6, 5.4, 40).map(([x, y]): P2 => { const c = Math.cos(-0.62), s = Math.sin(-0.62), a = x - end[0], b = y - end[1]; return [end[0] + a * c - b * s, end[1] + a * s + b * c]; }))], CUT, { dx: -2, dy: -1.4 }), on: 'head', cell: 20 },
      hood,
      // (the cut: its bark round it, rings in it, a crack to its edge)
      { name: 'stump', svg: mass([ring(62, 18)], BARK, { dx: -5, dy: -4 }) + mass([ring(53, 14, 0, -0.8)], CUT, { dx: -7, dy: -3 }) + [[40, 10], [27, 6.6], [13, 3]].map(([a, b], i) => line(ring(a, b, 2 + i, -0.4), '#C97F4E', 2.1)).join('') + fill(leaf(soften([[top0[0] + 5, top0[1]], [top0[0] + 26, top0[1] + 5], [top0[0] + 46, top0[1] + 7]], 6), 3.4), '#7A3340'), on: 'head', cell: 20 },
      k.hang('sprout', sprout(v), { cell: 8 }),
      k.hang('beard', mass([fall], WHITE, { dx: -9, dy: -6, over: strands, cast: [] }) + seam, { cell: 8, deep: () => 50, on: partly(k, 'beard', () => [['head', 1]], 40, 76) }),
    ];
  },
  play: {
    open: O, loop: LOOP, base: { lift: 1 }, beats: [{ at: 0.01, in: 0.1, feel: 'soft', to: 'rest' }], breaths: 3,
    faces: { calm: { xp: 'happy', gaze: [-0.35, 0], act: { mouth: 'cheer', lids: { l: [0, 0.06], r: [0, 0.06], arch: 0.1 }, low: [0.22, 0.22] } } },
    mood: [[0, 'calm']], hands: [[[0, 'fist']], [[0, 'fist']]],
    will(q) {
      const { P, F, C } = q, R = F.rests, lean = Math.atan2(P.head[3], P.head[0]) / RAD, roll = mix(lean, LIFT, C.lift), c = Math.cos(roll * RAD), s = Math.sin(roll * RAD), h = place(P.hand1, R.hand1, grip(F, 1)), hat = place(P.head, R.head, F.inHead([0, -88, 0])[0]);
      P.stick = mat(turned(0), flat(place(P.hand0, R.hand0, R.stick)));
      P.crown = mat(turned(roll), [mix(hat[0], h[0] - HOLD[0] * c + HOLD[1] * s, C.lift), mix(hat[1], h[1] - HOLD[0] * s - HOLD[1] * c, C.lift), 0]);
    },
  },
  film: { bg: 'D9D0FA', at: [30, -20], high: 604 },
};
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
