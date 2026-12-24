// The Elephant (rare). Who: a big, gentle giant who cannot keep a straight face. Its one exaggerated feature: the trunk,
// which has a mind of its own, and two fan ears that flap with every feeling.
// Shape in plain black: a great round barrel on short pillar legs, a round head with two broad fans, a trunk curling out.
// Colour: dusty lilac-grey, a paler belly, one accent: rose inside the ears (and cream nails).
// Its opening: the trunk creeps down and tickles his beard; he holds the laugh in, squirming; it bursts out; the trunk rears
// up and trumpets and blows him backwards; he steadies, wipes a tear, and the trunk curls home.
import { Egg, Lathe, View, fill, hoodBase, inside, leaf, lock, mass, oval, pillarFoot, poly, rope, shift, soften, stack, animalEye, type Kit, type KitPose, type P2, type P3, type Tone, type Fig } from './kit';
import { deepEgg, deepLathe, type Face, type KitRigSpec } from './kitRig';
import { type Act, type Pose } from './kitAct';

const HIDE: Tone = { c: '#A99CC4', sh: '#4A3B78', op: 0.42, hi: '#CBC0E2' }, PALE: Tone = { c: '#D7CDE8', sh: '#6E5B9A', op: 0.36, hi: '#F1ECFA' };
const ROSE: Tone = { c: '#F2A3B4', sh: '#A44B6A', op: 0.4, hi: '#FFC9D4' }, DEEP: Tone = { c: '#8676AC', sh: '#35275E', op: 0.45, hi: '#A89AC9' }, NAIL = '#FFF3DE', INK = '#2A1E3A';
const WARM: P3 = [0.82, 0.76, 0.9];
export const TORSO = new Lathe([[50, 30, 28], [62, 44, 42, 0, 0], [80, 56, 54, 0, 2], [102, 63, 61, 0, 5], [124, 65, 63, 0, 6], [144, 61, 58, 0, 4], [160, 46, 44, 0, 2], [170, 0, 0]]);
export const HOOD = new Lathe([[-104, 0, 0, 0, -6], [-98, 40, 39, 0, -6], [-80, 68, 66, 0, -5], [-48, 82, 80, 0, -3], [-10, 85, 82, 0, -1], [24, 80, 74, 0, 2], [48, 68, 60, 0, 5], [64, 54, 47, 0, 5], [72, 38, 32, 0, 4]]);

/** A fan ear: a broad flat round, its rose inside, folded a little at its edge. */
const EARC = (d: number): P3 => [d * 96, -30, -18];
export const EARPTS = (d: number): P3[] => [[d * 66, -44, -8], [d * 96, -36, -16], [d * 126, -28, -22]];
function ear(v: View, d: number): string {
  const c = EARC(d), e = new Egg(c, [48, 60, 9], 0, d * 24, d * -8), inn = new Egg([c[0] + d * 4, c[1] + 4, c[2] + 6], [34, 46, 4], 0, d * 24, d * -8);
  const faces = Math.cos(((v.deg + d * 24) * Math.PI) / 180) > -0.1;
  const crease = lock(v, [[d * 74, -66, -6], [d * 84, -40, -4], [d * 80, -6, -6]], 4);
  return mass([e.outline(v)], HIDE, { dx: -7, dy: -6, inner: faces ? mass([inn.outline(v)], ROSE, { dx: -5, dy: -4, cast: [crease] }) : '' });
}
/** The trunk's middle line at rest, out of the brow, down past his cheek and curled up at its tip (head space). */
export const TRUNK: P3[] = [[0, -62, 70], [-8, -42, 92], [-22, -16, 104], [-40, 8, 104], [-56, 24, 94], [-68, 22, 80], [-72, 6, 70]];
const TW = [22, 20, 17, 14.5, 12.5, 11, 10.5];
export function trunkArt(P: P2[], W: number[]): string {
  const S = soften(P, 10), m = S.length - 1, ws = S.map((_, i) => { const t = (i / m) * (W.length - 1), k = Math.floor(t), u = t - k; return W[k] + (W[Math.min(W.length - 1, k + 1)] - W[k]) * u; });
  // (rings across it: short strokes, more towards the tip)
  let rings = '';
  for (let i = 6; i < m - 4; i += Math.max(3, Math.round(9 - i / 6))) { const a = S[i - 1], b = S[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = ws[i] * 0.78; rings += leaf([[S[i][0] - nx * w, S[i][1] - ny * w], [S[i][0] + nx * w * 0.1, S[i][1] + ny * w * 0.1 + 1.5], [S[i][0] + nx * w * 0.6, S[i][1] + ny * w * 0.6]], 2.2); }
  const e = S[m], a = S[m - 3], l = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1, ux = (e[0] - a[0]) / l, uy = (e[1] - a[1]) / l, tip = fill(poly(oval(e[0] - ux * 2, e[1] - uy * 2, ws[m] * 0.62, ws[m] * 0.4, 24, Math.atan2(uy, ux) + Math.PI / 2)), '#5B4A7E');
  return mass([rope(S, ws)], HIDE, { dx: -6, dy: -6, cast: [rings], over: tip });
}
const EYE = { o: [44, -76, 54] as P3, r: 14, dir: [0.42, 0.16, 0.9] as P3, iris: '#3C2A4C', tone: HIDE, lidC: '#9384B6', ink: INK, w: 16, h: 17 };

export function elephantHood(f: Fig, v: View, o: KitPose): { back: string; front: string } {
  const P = TRUNK.map((p) => v.at(p)), trunk = trunkArt(P, TW);
  const tusks = [-1, 1].map((d) => { const a = v.at([d * 20, -40, 86]), b = v.at([d * 30, -20, 98]), c = v.at([d * 26, -6, 104]); return [v.z([d * 20, 0, 90]), mass([leaf(soften([a, b, c], 6), 9)], { c: NAIL, sh: '#B79A7A', op: 0.4 }, { dx: -3, dy: -3 })] as [number, string]; });
  const base = hoodBase(f, v, o, HOOD, HIDE, { ...HIDE, c: '#BBAFD5', hi: '#DCD3EE' }, '#3A2B55', WARM, [64, 60, 55, 51.5, 6], [shift(trunk ? poly(P.slice(0, 3)) : '', 9, 12)]);
  const ears = [-1, 1].map((d) => [v.z(EARC(d)), ear(v, d)] as [number, string]);
  const eyes = [-1, 1].map((d) => animalEye(v, d, EYE, o.lid ?? 0.45, o.look ?? 0));
  const brow = HOOD.patch(soften([[-40, -66], [-20, -78], [0, -82], [20, -78], [40, -66], [20, -70], [0, -72], [-20, -70]], 6), v), wrinkle = fill(brow, DEEP.c, ' fill-opacity=".35"');
  if (o.rig) {
    Object.assign(o.rig, { ear0: ears[0][1], ear1: ears[1][1], trunk, tusk0: tusks[0][1], tusk1: tusks[1][1], brow: inside(base.HD, wrinkle) });
    for (const d of [-1, 1]) animalEye(v, d, EYE, 0.45, 0, o.rig);
    return { back: '', front: '' };
  }
  const s = ears.filter((e) => e[0] < 0).map((e) => e[1]).join('') + base.inHood(base.hole) + base.shell + inside(base.HD, wrinkle) + ears.filter((e) => e[0] >= 0).map((e) => e[1]).join('');
  return { back: s, front: stack([...eyes, ...tusks, [v.z([0, 0, 100]) + 60, trunk]]) };
}

const tailPts: P3[] = [[0, 150, -54], [0, 166, -70], [0, 182, -76], [0, 194, -74]];
function tail(v: View): string {
  const P = soften(tailPts.map((p) => v.at(p)), 10), m = P.length - 1, e = P[m];
  const tuft = [-1, 0, 1].map((k) => lock(v, [[0, 192, -74], [k * 4, 202, -76 + k * 4], [k * 7, 212, -78 + k * 7]], 4.5)).join('');
  void e;
  return mass([rope(P, P.map((_, i) => 5 - (i / m) * 1.6))], HIDE, { dx: -2, dy: -2 }) + mass([tuft], DEEP, { dx: -2, dy: -2 });
}
/** The barrel's own wrinkles at the elbow side and a few fold lines over the belly. */
export const ELEPHANT: Kit = {
  name: 'elephant', tone: HIDE, belly: PALE, dark: DEEP, warm: WARM, torso: TORSO,
  bellyPts: [[-40, 62], [-38, 84], [-52, 104], [-60, 126], [-52, 148], [-26, 162], [0, 166], [26, 162], [52, 148], [60, 126], [52, 104], [38, 84], [40, 62]],
  sleeve: [21, 18.5, 16.5], cuff: { r: 18, points: 1, len: 4, tone: DEEP }, leg: [31, 30.5, 29, 27.5, 27],
  foot: pillarFoot(HIDE, NAIL, 1.12), tail, hood: elephantHood, hand: 0.98,
};
export const ELEPHANT_STANCE: { deg: number; pose: KitPose } = { deg: -38, pose: {
  still: true, xp: 'happy', post: { hip: 6, chest: -8, hips: -0.08, shoulders: 0.06 },
  arms: [{ s: [-50, 78, 0], e: [-86, 108, -20], h: [-60, 132, -30], ang: 0.4 }, { s: [50, 74, 0], e: [80, 110, 30], h: [56, 128, 64], way: 'loose' }],
  legs: [[[-26, 152, 2], [-32, 176, 8], [-34, 198, 2]], [[28, 152, 0], [36, 176, 10], [40, 198, -4]]], feet: [{ yaw: 10 }, { yaw: 22 }],
  head: { x: 0, turn: 14, tilt: 5, gaze: [-0.4, 0.5] }, lid: 0.5, look: 1, ground: true,
} };

let VB: View | null = null;
const inBodyOf = (p: P3[]) => { VB ??= new View(ELEPHANT_STANCE.deg, ELEPHANT_STANCE.pose.post); return p.map((q): [number, number, number] => { const [x, y] = VB!.at(q); return [x, y, VB!.z(q)]; }); };
export const ELEPHANT_RIG: KitRigSpec = {
  kit: ELEPHANT, stance: ELEPHANT_STANCE, turn2: 30, hoodLathe: HOOD,
  chains: ({ inHead, across }) => ({
    tail: { on: 'pelvis', s: { pts: across(inBodyOf(tailPts)), firm: [20, 14], keep: 0.5, most: 0.5 } },
    ear0: { on: 'head', s: { pts: across(inHead(...EARPTS(-1))), firm: [30, 22], keep: 0.4, most: 0.4 } },
    ear1: { on: 'head', s: { pts: across(inHead(...EARPTS(1))), firm: [30, 22], keep: 0.4, most: 0.4 } },
    trunk: { on: 'head', s: { pts: across(inHead(...TRUNK)), firm: [44, 30], keep: 0.5, most: 0.5 } },
  }),
  headParts: (T) => {
    const { M, hang, v, faces, head } = T, eyeP = (i: number) => T.eye(i, EYE.o, EYE.r, EYE.dir, EYE.lidC, '#A99CC4', EYE.w, EYE.h);
    const earP = (i: number) => hang(`ear${i}`, v.z(EARC(i ? 1 : -1))), behind = [0, 1].filter((i) => v.z(EARC(i ? 1 : -1)) < 0);
    const order: [number, () => ReturnType<typeof M>][] = [[v.z([-44, 0, 54]), () => eyeP(0) as never], [v.z([44, 0, 54]), () => eyeP(1) as never], [v.z([-20, 0, 90]), () => M('tusk0', { deep: () => v.z([-24, 0, 96]), hold: head, cell: 8 })], [v.z([20, 0, 90]), () => M('tusk1', { deep: () => v.z([24, 0, 96]), hold: head, cell: 8 })]];
    return [...behind.flatMap(earP), ...M('well', { deep: () => 8, hold: head }), ...faces, ...M('hood', { deep: deepLathe(HOOD, v, 0.86), hold: head, cell: 9 }), ...M('brow', { deep: deepLathe(HOOD, v, 0.86), hold: head, cell: 10 }),
      ...[0, 1].filter((i) => !behind.includes(i)).flatMap(earP), ...order.sort((a, b) => a[0] - b[0]).flatMap((q) => q[1]()), ...hang('trunk', v.z([-30, 0, 100]) + 30)];
  },
};

// ---------- the opening
const T = { creep: 0.6, tickle: 1.55, squirm: 2.2, worse: 2.7, burst: 3.15, rear: 3.95, blow: 4.32, steady: 5.0, wipe: 5.55, home: 6.4 };
export const ELEPHANT_FACES: Face[] = [
  { head: 0, xp: 'happy', gaze: [-0.4, 0.5] }, // 0 content
  { head: 0, xp: 'think', gaze: [-0.6, 0.9], act: { lids: { l: [0.3, 0.2], r: [0.3, 0.2] } } }, // 1 watching the trunk come down
  { head: 0, xp: 'think', gaze: [-0.3, 0.8], act: { mouth: 'worry', lids: { l: [0.55, 0.62], r: [0.55, 0.62], arch: -0.25 } } }, // 2 holding it in
  { head: 0, xp: 'happy', gaze: [0, 0.5], act: { lids: { l: [0.75, 0.75], r: [0.75, 0.75], arch: -0.4, shut: true } } }, // 3 squeezed shut, lips pressed
  { head: 0, xp: 'excited', gaze: [0, 0.2], act: { mouth: 'cheer', lids: { l: [0.7, 0.7], r: [0.7, 0.7], arch: -0.45, shut: true } } }, // 4 burst laughing
  { head: 1, xp: 'excited', gaze: [0.2, -0.6], act: { mouth: 'cheer', lids: { l: [0.66, 0.66], r: [0.66, 0.66], arch: -0.4, shut: true } } }, // 5 laughing, turned
  { head: 1, xp: 'wow', gaze: [0.3, -0.9], act: { mouth: 'gasp', lids: { l: [0, 0], r: [0, 0], arch: 0.15 } } }, // 6 blown back
  { head: 0, xp: 'wow', gaze: [-0.3, -0.7], act: { mouth: 'oh' } }, // 7 steadying
  { head: 0, xp: 'happy', gaze: [-0.5, 0.2], act: { lids: { l: [0.45, 0.45], r: [0.45, 0.45], arch: -0.3 } } }, // 8 wiping a tear, warm
  { head: 0, xp: 'happy', gaze: [-0.4, 0.5], act: { lids: { l: [0.72, 0.72], r: [0.72, 0.72], shut: true } } }, // 9 blink
  { head: 1, xp: 'happy', gaze: [0.2, -0.3] }, // 10 content, turned
];
const WATCH: Pose = { hh: 3, hp: -6, hr: 4, q1: 0.55, lid: 0.55, life: 0.4 };
const HOLD: Pose = { q1: 1, s0: -5, s1: -6, hh: 6, hp: -8, hr: -3, roll: -3, bend: -2, tall: 0.98, a1: 76, b1: 70, w1: 20, lid: 0.8, ear: 0, q3: 0.25, life: 0.2 } as Pose;
const WORSE: Pose = { s0: -8, s1: -9, hr: 6, roll: 4, bend: 3, twist: 6, py: 4, a1: 70, b1: 40, q3: 0.4 };
const BURST: Pose = { q1: 0.2, px: -6, py: 12, roll: -8, bend: -9, bend2: -8, tall: 0.94, press: 0.03, s0: 0, s1: 0, hy: 6, hp: -14, hr: -8, hh: 8, a0: 104, b0: 40, pin0: 0, a1: 96, b1: 160, w1: 0, q3: 0.6, lid: 0.7 };
const REAR: Pose = { q1: -0.3, q2: 0.6, px: 4, py: 4, roll: 4, bend: 4, bend2: 3, tall: 1.0, press: 0, hy: 10, hp: 12, hr: 6, hh: -2, a0: 124, b0: 70, a1: 70, b1: 110, q3: 0.2, lid: 0.3 };
const BLOW: Pose = { q2: 1, px: 18, py: -6, roll: 16, bend: 10, bend2: 9, twist: 8, tall: 1.03, hy: 26, hp: 22, hr: 14, hh: -6, hx: 8, a0: 200, b0: 220, w0: 10, a1: -30, b1: -10, w1: -20, x0: 6, y0: -14, heel1: 28, q3: 1.2, lid: 0, wide: 0.3, brow: 1 };
const STEADY: Pose = { q2: 0.1, px: 4, py: 6, roll: -2, bend: -2, bend2: -2, twist: 0, tall: 0.97, hy: 4, hp: -2, hr: -4, hh: 2, hx: 0, a0: 128, b0: 60, a1: 54, b1: 60, w1: 0, x0: 0, y0: 0, heel1: 0, q3: -0.2, lid: 0.4, wide: 0, brow: 0.3 };
const WIPE: Pose = { a1: 96, b1: -128, w1: 34, hr: -8, hh: 3, q3: 0.1, roll: -3, lid: 0.5 };
const beats = [
  { at: T.creep, in: 0.9, feel: 'drift', to: WATCH },
  { at: T.tickle, in: 0.3, feel: 'soft', to: HOLD, lag: { q1: 0, s0: 0.06, s1: 0.05, hh: 0.08 } },
  { at: T.worse, in: 0.2, feel: 'pop', to: WORSE },
  { at: T.burst, in: 0.18, feel: 'snap', to: BURST, lag: { q1: 0, hp: 0, py: 0.02, bend: 0.03, a1: 0.05, a0: 0.06 } },
  { at: T.rear, in: 0.32, feel: 'soft', to: REAR, lag: { q2: 0, hp: 0.06 } },
  { at: T.blow, in: 0.14, feel: 'snap', to: BLOW, lag: { q2: 0, q3: 0, hp: 0.02, px: 0.04, roll: 0.05, a0: 0.06, a1: 0.06, y0: 0.08 } },
  { at: T.steady, in: 0.34, feel: 'pop', to: STEADY },
  { at: T.wipe, in: 0.3, feel: 'soft', to: WIPE },
  { at: T.home, in: 0.5, feel: 'soft', to: {} as Pose },
];
export function elephantAct(rest: Record<string, number>): Act {
  const keys = new Set(beats.flatMap((b) => Object.keys(b.to))), last = beats[beats.length - 1].to as Record<string, number>;
  for (const k of keys) if (k in rest) last[k] = rest[k];
  return {
    loop: 7.6, beats: beats as Act['beats'], faces: ELEPHANT_FACES,
    mood: [[0, 0], [0.45, 9], [0.52, 0], [T.creep + 0.2, 1], [T.tickle + 0.1, 2], [T.worse + 0.05, 3], [T.burst, 4], [T.rear + 0.1, 7], [T.blow, 6], [T.steady + 0.1, 7], [T.wipe + 0.1, 8], [T.home + 0.4, 0]],
    look: [[0, 1], [T.creep + 0.3, 0], [T.burst, 2], [T.blow, 3], [T.steady + 0.2, 1]],
    blink: [0.48, T.rear - 0.1, T.home + 0.7],
    hand0: [[0, 0], [T.burst, 1], [T.burst + 0.06, 3], [T.blow, 4], [T.steady + 0.1, 1], [T.home + 0.2, 0]],
    hand1: [[0, 2], [T.tickle, 1], [T.burst, 3], [T.blow, 4], [T.steady + 0.1, 2], [T.wipe, 3], [T.home + 0.2, 2]],
    other: (m, h) => (h ? (m === 4 ? 5 : m === 6 ? 6 : 10) : m === 5 ? 4 : m === 6 ? 7 : 0),
    shake: (t) => {
      // (the held laugh shakes his shoulders, faster as it gets worse; the burst bounces his whole body)
      const held = t > T.tickle + 0.2 && t < T.burst ? Math.sin(t * (t > T.worse ? 46 : 30)) * (t > T.worse ? 3.2 : 1.6) : 0;
      const laugh = t > T.burst && t < T.rear ? Math.sin((t - T.burst) * 34) * 3.5 * Math.min(1, (T.rear - t) * 3) : 0;
      const tremble = t > T.blow + 0.1 && t < T.steady ? Math.sin(t * 60) * 1.5 : 0;
      return { arm0: laugh * 2, arm1: held * 1.4 + laugh * 2.4, body: held + laugh * 0.6 + tremble };
    },
    drive: ({ t, C, K }) => {
      // trunk: q1 bends it in towards his chin (the tickle wiggles its tip), q2 rears it up and straight
      const wig = t > T.tickle && t < T.burst ? Math.sin(t * 28) * 0.18 : 0;
      for (let i = 1; i < 6; i++) {
        const tip = i / 5;
        K.trunk.bend[i] = [C.q1 * (0.05 + tip * 0.16) + wig * tip - C.q2 * (i < 3 ? 0.42 : 0.3) + 0.03 * Math.sin(t * 2.2 - i * 0.6), 0];
      }
      // ears flap: q3 out; a slow fan at rest, a quick flutter when he laughs
      const flap = 0.05 * Math.sin(t * 2.6) + (t > T.burst && t < T.rear ? 0.14 * Math.sin(t * 22) : 0);
      for (let i = 1; i < 2; i++) { K.ear0.bend[i] = [-(C.q3 * 0.55 + flap), 0]; K.ear1.bend[i] = [C.q3 * 0.55 + flap, 0]; }
      for (let i = 1; i < 3; i++) K.tail.bend[i] = [0.1 * Math.sin(t * 4 - i), 0];
    },
  };
}
