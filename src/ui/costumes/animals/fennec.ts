// The Fennec (rare). Who: a small, quick desert fox who hears everything first. Its one exaggerated feature: two ears
// bigger than his head, which act on their own: they hear, they turn, and he follows.
// Shape in plain black: a small slim body on tiptoe under two huge ears, a big brush of a tail with a dark tip.
// Colour: pale apricot, cream (belly, ear fluff, cheek ruffs), one accent: a teal neckerchief.
// Its opening: the ears catch a sound and drag him round; again, the other way; both stand up tall; a tiny sound right behind
// him: ears flat, he jumps; nothing there. Sheepish, an ear flops; it springs back up.
import { Egg, Lathe, View, brush, fill, fur, hoodBase, inside, leaf, lock, mass, oval, pawFoot, poly, rope, shift, soften, stack, animalEye, type Kit, type KitPose, type P2, type P3, type Tone, type Fig } from './kit';
import { deepEgg, deepLathe, type Face, type KitRigSpec } from './kitRig';
import { type Act, type Pose } from './kitAct';

const FUR: Tone = { c: '#F3B878', sh: '#B8541F', op: 0.4, hi: '#FFD9A6' }, CREAM: Tone = { c: '#FFF2DE', sh: '#D08452', op: 0.36, hi: '#FFFFFF' };
const PINK: Tone = { c: '#F5AE9A', sh: '#B85A4E', op: 0.4 }, TEAL: Tone = { c: '#1FA39A', sh: '#0B4A55', op: 0.45, hi: '#57D2C4' }, INK = '#2E1A14', TIP: Tone = { c: '#6A3A26', sh: '#2A120C', op: 0.45, hi: '#8A5236' };
const WARM: P3 = [0.86, 0.7, 0.62];
export const TORSO = new Lathe([[50, 22, 21], [62, 30, 28, 0, 0], [82, 33, 31, 0, 1], [104, 34, 33, 0, 3], [124, 36, 36, 0, 4], [142, 35, 34, 0, 3], [155, 26, 24, 0, 1], [161, 0, 0]]);
export const HOOD = new Lathe([[-112, 0, 0, 0, -6], [-106, 34, 33, 0, -6], [-92, 56, 55, 0, -5], [-68, 68, 67, 0, -3], [-44, 71, 70, 0, -3], [-10, 71, 70, 0, -2], [24, 68, 63, 0, 1], [46, 58, 52, 0, 4], [62, 46, 41, 0, 4], [68, 32, 28, 0, 4]]);
const COLLAR = new Lathe([[54, 37, 35, 0, 3], [62, 46, 44, 0, 3], [72, 48, 46, 0, 2], [86, 44, 43, 0, 2]]);

/** An ear: a great pointed leaf on a plane leaning out from the top of the hood, its pink inside with cream fluff.
 *  `EAR(d)`: its middle line, base to tip (head space). */
const EU = (d: number): P3 => { const l = Math.hypot(0.5, 1, 0.12); return [(d * 0.5) / l, -1 / l, -0.12 / l]; };
const EA = (d: number): P3 => { const l = Math.hypot(1, 0.5); return [1 / l, (d * 0.5) / l, 0]; };
const EB = (d: number): P3 => [d * 34, -100, -10];
const onEar = (d: number, u: number, w: number, out = 0): P3 => { const U = EU(d), A = EA(d), B = EB(d), cup = 9 * (1 - Math.min(1, (u / 40) ** 2)) * Math.min(1, w / 40); return [B[0] + A[0] * u + U[0] * w, B[1] + A[1] * u + U[1] * w, B[2] + A[2] * u + U[2] * w - cup + out]; };
export const EAR = (d: number): P3[] => [0, 52, 104, 160].map((w) => onEar(d, 0, w));
const EDGE: P2[] = [[-31, 0], [-34, 22], [-31, 52], [-20, 88], [-7, 116], [0, 128], [8, 114], [21, 84], [31, 48], [32, 20], [29, 0], [0, -12]].map(([u, w]) => [u * 1.28, w * 1.3] as P2);
function ear(v: View, d: number): string {
  const ring = (k: number, dw: number, out: number) => poly(soften(EDGE.map(([u, w]): P2 => v.at(onEar(d, u * k, w * k + dw, out))), 5));
  const A = EA(d), U = EU(d), nz = v.z([A[1] * U[2] - A[2] * U[1], A[2] * U[0] - A[0] * U[2], A[0] * U[1] - A[1] * U[0]]), front = nz * -d < 0.05 || true;
  const fluff = [0, 1, 2].map((k) => lock(v, [onEar(d, (k - 1) * 14, 8, 7), onEar(d, (k - 1) * 17, 30 + k * 3, 7), onEar(d, (k - 1) * 15, 54 + k * 4, 7)], 8.4 - k * 0.7)).join('');
  const tip = poly(soften([onEar(d, -50, 112), onEar(d, 0, 104, 1), onEar(d, 50, 112), onEar(d, 0, 180)].map((p) => v.at(p)), 4));
  void front;
  return mass([ring(1, 0, 0)], FUR, { dx: -6, dy: -5, inner: inside(ring(1, 0, 0), fill(tip, TIP.c)) + mass([ring(0.66, 14, 2)], PINK, { dx: -4, dy: -4, inner: fill(fluff, CREAM.c) }) });
}
/** The cheeks: a soft ruff of cream fur each side of the opening. */
function ruff(v: View, d: number): string {
  // (three fat soft points of cream fur, out and down from beside the opening)
  const lobe = (y: number, out: number, r: number, tilt: number) => new Egg([d * (56 + out), y, 24 - out * 0.4], [r * 0.5, r, r * 0.45], 0, d * 30, d * tilt).outline(v);
  return mass([lobe(-4, 10, 15, -40), lobe(16, 16, 16, -30), lobe(36, 10, 14, -20)], CREAM, { dx: -4, dy: -4 });
}
/** The muzzle: a cone of eggs out of the brow, broad where it grows, narrow at the nose. */
const MUZZLE: [P3, P3][] = [[[0, -70, 50], [22, 17, 22]], [[0, -66, 72], [17, 13.5, 24]], [[0, -63, 94], [12, 10.5, 20]], [[0, -62, 111], [8.6, 8, 12]]];
const EYE = { o: [33, -82, 44] as P3, r: 18.5, dir: [0.3, 0.06, 0.95] as P3, iris: '#43261A', tone: FUR, lidC: '#E39E5C', ink: INK, w: 19.5, h: 20, slant: 0.05, rimW: 4.6 };

export function fennecHood(f: Fig, v: View, o: KitPose): { back: string; front: string } {
  const MZ = MUZZLE.map(([o, r]) => new Egg(o, r, 6)), chin = new Egg([0, -55, 80], [14, 8.5, 34], 2), nose = new Egg([0, -63, 121], [9, 7.4, 7], 4), snout = MZ[1];
  const mouth = v.c > -0.2 ? fill(leaf(soften([v.at([-10, -57, 104]), v.at([0, -55, 118]), v.at([10, -57, 104])], 7), 3, true), INK) : '';
  const muzzle = mass(MZ.map((e) => e.outline(v)), FUR, { dx: -7, dy: -7, inner: fill(chin.outline(v), CREAM.c) + mouth }) + mass([nose.outline(v)], { c: '#2B1B17', sh: '#000', op: 0.4, hi: '#6B4A40' }, { dx: -3, dy: -3 });
  const base = hoodBase(f, v, o, HOOD, FUR, { ...FUR, c: '#FFD49F', hi: '#FFE9C8' }, '#5E2A1C', WARM, [62, 58, 53, 50, 6], [shift(snout.outline(v), 9, 12)]);
  // (the dark streak from each eye, the fox's own mark)
  const streak = [-1, 1].map((d) => { const s = HOOD.patch(soften([[d * 22, -78], [d * 18, -66], [d * 13, -54], [d * 17, -60], [d * 25, -72]], 6), v); return fill(s, TIP.c, ' fill-opacity=".55"'); }).join('');
  const ears = [-1, 1].map((d) => [v.z([d * 50, 0, -13]), ear(v, d)] as [number, string]);
  const eyes = [-1, 1].map((d) => animalEye(v, d, EYE, o.lid ?? 0.4, o.look ?? 0));
  if (o.rig) {
    Object.assign(o.rig, { ear0: ears[0][1], ear1: ears[1][1], streak: inside(base.HD, streak), snout: muzzle, ruff0: ruff(v, -1), ruff1: ruff(v, 1) });
    for (const d of [-1, 1]) animalEye(v, d, EYE, 0.4, 0, o.rig);
    return { back: '', front: '' };
  }
  let s = ears.filter((e) => e[0] < -2).map((e) => e[1]).join('') + base.inHood(base.hole) + base.shell + inside(base.HD, streak) + ears.filter((e) => e[0] >= -2).map((e) => e[1]).join('');
  const parts: [number, string][] = [[v.z([-60, 0, 20]), ruff(v, -1)], [v.z([60, 0, 20]), ruff(v, 1)], ...eyes, [v.z([0, 0, 60]) + 40, muzzle]];
  return { back: s, front: stack(parts) };
}

const tailPts: P3[] = [[0, 142, -30], [0, 156, -62], [0, 148, -100], [0, 118, -130], [0, 80, -140], [0, 44, -128], [0, 22, -104]];
function tail(v: View): string {
  const P = soften(tailPts.map((p) => v.at(p)), 20), m = P.length - 1, W = P.map((_, i) => { const t = i / m; return Math.max(0.4, 33 * (0.28 + 0.72 * Math.sin(Math.min(1, t * 1.7) * Math.PI / 2)) * (1 - t ** 3.2)); });
  const k = Math.round(m * 0.74);
  return mass([rope(P, W)], FUR, { dx: -7, dy: -5, inner: fill(rope(P.slice(k), W.slice(k)), TIP.c) + fill(leaf(soften(P.slice(3, k - 4).map(([x, y]): P2 => [x + 9, y + 6]), 7), 11), CREAM.c, ' fill-opacity=".9"') });
}

export const FENNEC: Kit = {
  name: 'fennec', tone: FUR, belly: CREAM, dark: CREAM, warm: WARM, torso: TORSO,
  bellyPts: [[-30, 56], [-27, 76], [-38, 96], [-48, 116], [-42, 136], [-20, 150], [0, 153], [20, 150], [42, 136], [48, 116], [38, 96], [27, 76], [30, 56]],
  collar: { lathe: COLLAR, edge: (deg) => fur(3, 82, 30, deg, 40, 4), tone: TEAL },
  sleeve: [15, 12.5, 11], cuff: { r: 15.5, points: 4, len: 7, tone: CREAM }, leg: [21, 20, 16.5, 13.5, 12.5],
  foot: pawFoot(CREAM, '#E9B49C', 0.9), tail, hood: fennecHood, hand: 0.9,
};
export const FENNEC_STANCE: { deg: number; pose: KitPose } = { deg: -44, pose: {
  still: true, xp: 'wow', post: { hip: -10, chest: 8, hips: 0.1, shoulders: -0.1 },
  arms: [{ s: [-30, 80, 0], e: [-58, 108, 12], h: [-78, 84, 40], way: 'half' }, { s: [30, 76, 0], e: [70, 100, 10], h: [104, 62, 8], way: 'half' }],
  legs: [[[-17, 142, 2], [-24, 170, 14], [-24, 200, 2]], [[19, 142, 0], [34, 170, 18], [40, 200, -10]]], feet: [{ yaw: 8, heel: 22 }, { yaw: 34, heel: 30 }],
  head: { x: 2, turn: 16, tilt: -8, gaze: [-0.6, -0.4] }, lid: 0.04, look: 1, ground: true,
} };

// ---------- on bones
export const FENNEC_RIG: KitRigSpec = {
  kit: FENNEC, stance: FENNEC_STANCE, turn2: 34, hoodLathe: HOOD,
  chains: ({ inHead, across }) => ({
    tail: { on: 'pelvis', s: { pts: across(inBodyOf(tailPts)), firm: [22, 13], keep: 0.6, most: 0.32 } },
    ear0: { on: 'head', s: { pts: inHead(...EAR(-1)), firm: [40, 26], keep: 0.42, most: 0.35 } },
    ear1: { on: 'head', s: { pts: inHead(...EAR(1)), firm: [40, 26], keep: 0.42, most: 0.35 } },
  }),
  headParts: (T) => {
    const { M, hang, v, faces, head } = T, eyeP = (i: number) => T.eye(i, EYE.o, EYE.r, EYE.dir, EYE.lidC, '#F3B878', EYE.w, EYE.h, EYE.slant);
    const earP = (i: number) => hang(`ear${i}`, v.z([i ? 55 : -55, 0, -13])), behind = [0, 1].filter((i) => v.z([i ? 55 : -55, 0, -13]) < -2);
    const order: [number, () => ReturnType<typeof M>][] = [[v.z([-60, 0, 20]), () => M('ruff0', { deep: () => v.z([-60, 0, 22]), hold: head, cell: 9 })], [v.z([60, 0, 20]), () => M('ruff1', { deep: () => v.z([60, 0, 22]), hold: head, cell: 9 })], [v.z([-33, 0, 44]), () => eyeP(0) as never], [v.z([33, 0, 44]), () => eyeP(1) as never], [v.z([0, 0, 60]) + 40, () => M('snout', { deep: deepEgg([0, -66, 80], [22, 16, 44], v), hold: head, cell: 10 })]];
    return [...behind.flatMap(earP), ...M('well', { deep: () => 8, hold: head }), ...faces, ...M('hood', { deep: deepLathe(HOOD, v, 0.86), hold: head, cell: 9 }), ...M('streak', { deep: deepLathe(HOOD, v, 0.86), hold: head, cell: 9 }),
      ...[0, 1].filter((i) => !behind.includes(i)).flatMap(earP), ...order.sort((a, b) => a[0] - b[0]).flatMap((q) => q[1]())];
  },
};
let VIEWB: View | null = null;
const inBodyOf = (p: P3[]) => { VIEWB ??= new View(FENNEC_STANCE.deg, FENNEC_STANCE.pose.post); return p.map((q): [number, number, number] => { const [x, y] = VIEWB!.at(q); return [x, y, VIEWB!.z(q)]; }); };

// ---------- the opening
const T = { hear: 0.95, lean: 1.25, other: 2.55, whip: 2.7, tall: 3.35, behind: 4.15, jump: 4.28, land: 4.62, shy: 5.35, flop: 5.7, spring: 6.45, back: 6.75 };
export const FENNEC_FACES: Face[] = [
  { head: 0, xp: 'wow', gaze: [-0.6, -0.4] }, // 0 alert
  { head: 0, xp: 'think', gaze: [-1, -0.1], act: { lids: { l: [0.3, 0.2], r: [0.3, 0.2] } } }, // 1 listening, eyes to the side
  { head: 1, xp: 'think', gaze: [0.9, -0.2], act: { lids: { l: [0.36, 0.22], r: [0.36, 0.22] } } }, // 2 listening the other way
  { head: 1, xp: 'wow', gaze: [0.4, -0.7], act: { mouth: 'oh' } }, // 3 both ears up, wondering
  { head: 0, xp: 'wow', gaze: [-0.2, -0.9], act: { mouth: 'gasp', lids: { l: [0, 0], r: [0, 0], arch: 0.15 } } }, // 4 the jump
  { head: 0, xp: 'wow', gaze: [0.7, 0.3], act: { mouth: 'worry', lids: { l: [0.05, 0.3], r: [0.05, 0.3] } } }, // 5 crouched, looking back
  { head: 0, xp: 'happy', gaze: [-0.4, 0.2], act: { lids: { l: [0.35, 0.35], r: [0.35, 0.35], arch: -0.2 } } }, // 6 sheepish grin
  { head: 0, xp: 'excited', gaze: [-0.5, -0.5] }, // 7 springs back, delighted
  { head: 1, xp: 'wow', gaze: [0.3, -0.5], act: { mouth: 'gasp' } }, // 8 jump, other drawing
  { head: 0, xp: 'wow', gaze: [-0.6, -0.4], act: { lids: { l: [0.7, 0.7], r: [0.7, 0.7], shut: true } } }, // 9 blink
];
const ALERT: Pose = {};
const LEAN: Pose = { px: -12, py: 3, roll: -9, bend: -5, bend2: -4, twist: -6, hy: -6, hr: -14, hx: -6, a1: 70, b1: -62, w1: -30, heel0: 10, heel1: 34, q2: 1, lid: 0.55, life: 0.3 };
const WHIP: Pose = { px: 14, py: 2, roll: 10, bend: 6, bend2: 5, twist: 14, hy: 38, hr: 12, hx: 8, a1: 28, b1: -18, w1: 6, heel0: 30, heel1: 8, x0: -4, q2: -1, lid: 0.5, life: 0.3 };
const TALL: Pose = { px: 0, py: -10, roll: 2, bend: -2, bend2: -3, twist: 6, tall: 1.06, hy: 22, hr: 0, hp: 6, hx: 0, hh: -4, a1: 50, b1: -70, w1: -10, heel0: 42, heel1: 44, q1: 1, q2: 0, lid: 0.15, life: 0.1, brow: 1 };
const JUMP: Pose = { px: -4, py: -60, roll: -4, bend: -6, bend2: -6, twist: 0, tall: 1.08, hy: 0, hr: -4, hp: 10, hh: -6, a0: -128, b0: -104, w0: 10, pin0: 0, a1: -54, b1: -82, w1: -10, y0: -34, y1: -40, heel0: 26, heel1: 26, q1: -1.4, lid: 0, wide: 0.4, brow: 1 };
const LAND: Pose = { px: 6, py: 16, roll: 6, bend: 5, bend2: 4, tall: 0.94, press: 0.05, hy: 8, hr: 8, hp: -4, hh: 4, a0: 118, b0: 96, w0: 0, a1: 56, b1: 24, w1: 0, y0: 0, y1: 0, heel0: 0, heel1: 0, q1: -1.1, lid: 0.25, wide: 0, brow: 0.6 };
const SHY: Pose = { px: 2, py: 6, roll: -4, bend: -3, bend2: -4, tall: 0.97, press: 0.02, hy: -4, hr: -12, hp: -6, hh: 3, a1: 40, b1: -96, w1: -10, q1: -0.3, q3: 1, lid: 0.55, brow: 0 };
const beats = [
  { at: T.hear, in: 0.1, feel: 'snap', to: { q2: 1.2 } },
  { at: T.lean, in: 0.28, feel: 'pop', to: LEAN, lag: { q2: 0, hy: 0.02, hr: 0.04, px: 0.08, roll: 0.1, bend: 0.12, a1: 0.14 } },
  { at: T.other, in: 0.1, feel: 'snap', to: { q2: -1.3 } },
  { at: T.whip, in: 0.26, feel: 'snap', to: WHIP, lag: { hy: 0, hr: 0.02, px: 0.06, twist: 0.05, roll: 0.08, a1: 0.12, b1: 0.16 } },
  { at: T.tall, in: 0.24, feel: 'pop', to: TALL, lag: { q1: 0, hy: 0.05, py: 0.06, heel0: 0.08, heel1: 0.08 } },
  { at: T.behind - 0.06, in: 0.08, feel: 'snap', to: { q1: -0.3, lid: 0 } },
  { at: T.jump, in: 0.16, feel: 'pop', to: JUMP, lag: { q1: 0, py: 0, a0: 0.02, a1: 0.02, y0: 0.03, y1: 0.02 } },
  { at: T.land, in: 0.2, feel: 'pop', to: LAND, lag: { y0: 0, y1: 0.03, py: 0, a0: 0.04, a1: 0.05 } },
  { at: T.shy, in: 0.4, feel: 'soft', to: SHY },
  { at: T.flop, in: 0.3, feel: 'snap', to: { q3: 1.6, hr: -16 } },
  { at: T.spring, in: 0.14, feel: 'snap', to: { q3: 0, q1: 0.25, hr: -6, hh: -2, lid: 0.2 } },
  { at: T.back, in: 0.4, feel: 'pop', to: { ...Object.fromEntries(Object.keys({ ...LEAN, ...WHIP, ...TALL, ...JUMP, ...LAND, ...SHY }).map((k) => [k, NaN])), q1: 0, q2: 0, q3: 0 } },
];
export function fennecAct(rest: Record<string, number>): Act {
  // (the last beat goes back to the still: every channel any beat moved)
  const last = beats[beats.length - 1]; for (const k in last.to) if (Number.isNaN((last.to as Record<string, number>)[k])) (last.to as Record<string, number>)[k] = rest[k];
  return {
    loop: 7.6, beats: beats as Act['beats'], faces: FENNEC_FACES,
    mood: [[0, 0], [0.62, 9], [0.69, 0], [T.lean - 0.05, 1], [T.whip, 2], [T.tall + 0.06, 3], [T.jump - 0.02, 4], [T.land + 0.1, 5], [T.shy + 0.1, 6], [T.spring + 0.02, 7], [T.back + 0.5, 0]],
    look: [[0, 1], [T.hear + 0.03, 0], [T.other + 0.03, 3], [T.tall + 0.1, 2], [T.behind, 3], [T.land + 0.2, 3], [T.shy + 0.1, 1], [T.spring, 2], [T.back + 0.3, 1]],
    blink: [0.66, T.tall - 0.12, T.shy - 0.06, T.back + 0.6],
    hand0: [[0, 0], [T.jump - 0.02, 4], [T.land + 0.1, 3], [T.shy + 0.05, 1], [T.shy + 0.12, 0]],
    hand1: [[0, 3], [T.lean, 1], [T.whip, 4], [T.tall, 3], [T.jump, 4], [T.land + 0.08, 2], [T.shy, 1], [T.spring + 0.05, 4], [T.back + 0.2, 3]],
    other: (m, h) => (h ? (m === 4 ? 8 : 2) : m === 2 || m === 3 ? 0 : m === 8 ? 4 : 0),
    shake: (t) => ({ arm0: 0, arm1: Math.max(0, 1 - Math.abs(t - T.spring - 0.25) / 0.3) * Math.sin((t - T.spring) * 40) * 6, body: 0 }),
    drive: ({ t, C, K, beats: bt }) => {
      // ears: q1 up (tall) / flat (back), q2 one forward one back, q3 the far ear flops; a twitch now and then
      const tw = (a: number) => Math.max(0, bt(a, 0.5, 0.22)) * 0.35;
      for (let i = 1; i < 4; i++) {
        const w = i === 1 ? 1 : 0.4, flat = Math.min(0, C.q1), tall = Math.max(0, C.q1);
        K.ear1.bend[i] = [(flat * 0.55 - tall * 0.08 + C.q2 * 0.22 + tw(0.4)) * w, (flat * 0.3) * w];
        K.ear0.bend[i] = [(-flat * 0.55 + tall * 0.08 + C.q2 * 0.22 - tw(T.shy + 0.9) - C.q3 * (i === 1 ? 0.15 : 0.55)) * w, (flat * 0.3) * w];
      }
      for (let i = 1; i < 6; i++) K.tail.bend[i] = [C.tail * 0.1 + 0.07 * Math.sin((t / 7.6) * 6 * Math.PI - i * 0.6) * (0.5 + C.life) + (C.q1 < -0.5 ? 0.12 : 0), 0];
    },
  };
}
