// How the pearl diver moves in his film in the bold look (pearldiver5.ts draws it): the story of pearldiver4.ts, his poses pushed
// clearer: he leans on his pearl with one leg out, strains with his far fist clenched, runs with his knees up.
import type { Costume, Play, Pose } from '../kit/build';
import { Body3, LAG, GROUND, armsOf, freed, legsOf, grip, hopTimes, kick, put, trunkOf, without, type Foot, type Hold, type Hop, type Plan, type Put } from '../kit/body3';
import { arrive } from '../../rig/act';
import { Waves } from '../kit/dust';
import { Dangle } from '../kit/dangle';
import { mix, soft, turned } from '../kit/frame';
import { mat, type V3 } from '../../rig/skeleton';
import { pearldiver4 } from './pearldiver4';

// ---------- the pearl's middle in the picture, and how big it is
export const PC: V3 = [-118, 126, 0], R = 84;

// ---------- his poses
/** The loop, and its moments: the pearl gives, it is back and knocks at his head, he crouches for the jump. */
export const LOOP = 11.95, GIVE = 3.62, KNOCK = 5.06, CROUCH = 6.22;
const base = Body3.base({ face: -14 }), at = (o: Pose, ...h: [Put?, Put?]): Pose => { const C = { px: 0, py: 0, ...base, ...o } as Record<string, number>; return { ...o, ...(h[0] ? put(C, 0, h[0]) : {}), ...(h[1] ? put(C, 1, h[1]) : {}) }; };
/** ... and with feet of their own to place. */
const legs = (o: Pose, ...f: [Parameters<typeof kick>[2]?, Parameters<typeof kick>[2]?]): Pose => { const C = { px: 0, py: 0, ...base, ...o } as Record<string, number>; return { ...o, ...(f[0] ? kick(C, 0, f[0]) : { ok0: 0 }), ...(f[1] ? kick(C, 1, f[1]) : { ok1: 0 }) }; };
/** Legs in the air, each ankle told from the middle of his hips: how far ahead of him, how far down; `toes`: how far they point up (0 ahead, -90 at the floor). */
const strides = (o: Pose, ...f: [ahead: number, down: number, toes: number, apart?: number][]): Pose => {
  const C = { px: 0, py: 0, ...base, ...o } as Record<string, number>, y = (C.face * Math.PI) / 180, fw = [Math.sin(y), Math.cos(y)], out = [Math.cos(y), -Math.sin(y)], hip = 130 + C.py;
  return legs(o, ...(f.map(([a, d, toes, apart = 15], i) => { const q = (toes * Math.PI) / 180, w = (i ? 1 : -1) * apart, at: V3 = [C.px + fw[0] * a + out[0] * w, hip + d, C.pz + fw[1] * a + out[1] * w]; return { at, toes: [fw[0] * Math.cos(q), -Math.sin(q), fw[1] * Math.cos(q)] as V3, sole: [fw[0] * Math.sin(q), Math.cos(q), fw[1] * Math.sin(q)] as V3 }; }) as [Parameters<typeof kick>[2], Parameters<typeof kick>[2]]));
};
/** The pearl's middle in his space (behind him, so it stands a little higher in the picture); a place on it, seen from there. */
const DEEP = -54, MID = GROUND - R, onPearl = (X: number, x: number, y: number, z: number, over = 0): V3 => { const l = Math.hypot(x, y, z); return [X + (x / l) * (R + over), MID + (y / l) * (R + over), DEEP + (z / l) * (R + over)]; };
/** How high its top is under a foot at (x, z), and how it slopes down along that foot. */
const topAt = (X: number, x: number, z: number, yaw: number): { up: number; pitch: number } => { const u = (x - X) / R, w = (z - DEEP) / R, h = Math.sqrt(Math.max(0.05, 1 - u * u - w * w)), y = (yaw * Math.PI) / 180; return { up: R + R * h, pitch: (Math.atan2(u * Math.sin(y) + w * Math.cos(y), h) * 180) / Math.PI }; };
/** His near palm at rest on its shoulder, right on its edge, the fingers along its curve. */
const REST: V3 = [0.26, -0.9, 0.36], OWN: Put = { on: 'world', at: onPearl(-118, ...REST, 2.5), elbow: [-0.4, 1, 0.3], palm: [-REST[0], -REST[1], -REST[2]], fingers: [-1, -0.15, 0], grip: [0.13, 0.13, 0.14, 0.16, 0.8, 30, 4, 4] };
export const POSES: Record<string, Pose> = {
  // (it is his: one hand laid on it, the other in his side, his weight on the leg beside it)
  proud: at({ px: -8, py: 2, list: 11, side: -10, turn: 6, tip: 3, lean: -6 }, OWN, { at: [46, -20, 7], on: 'hips', elbow: [1, 0.2, -0.55], palm: [0.1, 0.55, -1], fingers: [-0.86, 0.5, 0.2], grip: 'fist' }),
  // (his back against it, his heels dug in, both legs driving; one hand flat on it behind him, the other braced on his knee)
  heave: at({ px: 20, py: 27, face: 62, tip: -30, lean: -46, turn: -6, list: 0, side: 0, kn0: 2, kn1: 6 }, { on: 'world', at: onPearl(-118, 0.58, 0.04, 0.8, 5), elbow: [-0.5, -0.8, 0.9], palm: [-0.58, -0.04, -0.8], fingers: [-0.35, 0.95, 0.2], grip: [0.02, 0, 0.02, 0.06, 1.5, 62, 4, 2] }, { on: 'world', at: [54, 150, -14], elbow: [0.6, -1, -0.3], palm: [-0.3, 1, 0], fingers: [1, 0.5, 0.3], grip: [0.3, 0.32, 0.36, 0.4, 0.8, 50, 14, 12] }),
  // (flat on his back, one knee up, the other leg just fallen; his arms where they dropped)
  lie: at({ px: 48, py: 66, pz: 6, face: 66, tip: -84, lean: -82, turn: -4, list: 0, side: 0, kn0: 2, kn1: 6 }, { on: 'world', at: [10, 209, 70], elbow: [-1, 0.5, 0.6], palm: [-0.1, -1, 0.35], fingers: [0.7, 0.1, 0.8], grip: 'soft' }, { on: 'world', at: [39, 167, -24], elbow: [1, 0.6, -0.8], palm: [0, 1, 0.3], fingers: [-1, 0.15, 0.35], grip: 'soft' }),
};
{ const X = 0, o = { px: X + 4, py: -2 * R + 6, pz: DEEP, face: -64, lean: 14, tip: 6, turn: 12, list: -4, side: 6 };
  POSES.run = legs(at(o, { at: [-50, -34, 24], elbow: [-1, 0.6, -0.4], palm: [0.2, 0.6, 1], fingers: [-0.8, -0.8, 0.2], grip: 'open' }, { at: [72, -20, -26], elbow: [0.4, 1, -0.6], palm: [0.3, 0.8, 0.6], fingers: [1, -0.4, -0.2], grip: 'open' }), undefined, { at: [X + 38, 0, DEEP + 14], toes: [0.05, 1, 0.1], sole: [1, -0.1, 0] });
  // (belly and cheek on it, both arms as far round it as they go, his legs hanging down behind)
  const h = { px: X + 26, py: 33 - 130, pz: -72, face: -37, tip: 80, lean: 92, turn: 0, list: 6, side: 0 };
  POSES.hug = legs(at(h, { on: 'world', at: onPearl(X, -0.8, -0.6, 0.12, 4), elbow: [-0.6, -0.6, 0.6], palm: [0.8, 0.6, -0.1], fingers: [-0.45, 0.8, 0.3], grip: 'open' }, { on: 'world', at: onPearl(X, 0.56, -0.5, 0.66, 4), elbow: [1, -0.5, 0.2], palm: [-0.56, 0.5, -0.66], fingers: [0.2, 0.9, 0.5], grip: 'open' }), { at: [X + 78, 52, -108], toes: [0.6, 0.5, -0.6], sole: [0.5, -0.8, -0.2] }, { at: [X + 92, 74, -86], toes: [0.8, 0.6, -0.3], sole: [0.6, -0.8, 0] }); }
// ---------- the pearl's way: it weighs more than he does, so it starts late, gives slowly, and rolls back out of its dish
/** He jumps as it comes and lands on it. */
const JUMP: Hop = { at: CROUCH, down: 0.36, deep: 40, toes: 42, air: 0.58, high: 204, rise: 2 * R, tuck: 0.3, land: 24, first: 1, spring: 3 }, { off: OFF, on: ON } = hopTimes(JUMP);
export { OFF, ON };
export const STOP = ON + 1.66, FREE = STOP + 0.76, DOWN = FREE + 0.74, DOWNIN = 0.5;
/** [when, how far along the floor, how fast]: between two of them a smooth way that has both ends' speed. The first try does nothing; the second gives late; then it comes back by itself, faster and faster. */
const LAND = 4, FAR = 2 * Math.PI * R - 118, WAY: V3[] = [[0, -118, 0], [1.62, -118, 0], [1.84, -119.4, 0], [2.06, -117.6, 0], [2.24, -118, 0], [2.86, -118, 0], [3.14, -120.5, 0], [3.3, -119.6, 0], [GIVE, -128, 90], [GIVE + 0.18, -156, 260], [GIVE + 0.84, -286, 0], [GIVE + 0.9, -286, 0], [KNOCK, -232, 165], [KNOCK + 0.1, -226, -60], [KNOCK + 0.62, -300, 0], [OFF, -156, 262], [ON, LAND, 288], [ON + 0.85, FAR - 170, 272], [STOP, FAR + 3, 0], [STOP + 0.25, FAR - 5, 0], [STOP + 0.51, FAR - 1, 0], [FREE, FAR + 3, 0], [FREE + 0.3, FAR - 3, 0], [FREE + 0.58, FAR - 1, 0], [FREE + 0.88, FAR - 5, 0], [FREE + 1.18, FAR, 0], [LOOP, FAR, 0]];
const along = (W: V3[], t: number): number => { let k = 0; while (k < W.length - 2 && t > W[k + 1][0]) k++; const [a, x, v] = W[k], [b, y, w] = W[k + 1], h = b - a, u = Math.max(0, Math.min(1, (t - a) / h)), q = u * u * (3 - 2 * u); return x + (y - x) * q + h * v * u * (1 - u) ** 2 - h * w * u * u * (1 - u); };
/** His hips from the crouch to the pearl: low over the foot he jumps from, past it, then over in one even flight. */
const DRIVE = 0.36, LEAVES = 90, LANDS = LAND - 4, FLIES = (LANDS - LEAVES) / JUMP.air, over = (t: number) => (t < OFF ? LEAVES - (FLIES * DRIVE) / 2 + (FLIES / 2 / DRIVE) * Math.max(0, t - OFF + DRIVE) ** 2 : LEAVES + FLIES * (t - OFF));
export const rolled = (t: number): number => along(WAY, t);
/** We go along with him while he runs, so it ends where it began: where the pearl is in the picture. */
const SEEN: V3[] = [[ON, LAND, 288], [ON + 0.28, LAND + 36, 0], [STOP, 20, -110], [DOWN - 0.1, -118, 0], [LOOP, -118, 0]], XS = (t: number) => (t < ON ? rolled(t) : along(SEEN, t));
/** The camera steps back as he falls, so all of him lying down is in the picture, and comes near again at the end. */
export const cam = (t: number) => ({ zoom: 1 - 0.23 * soft((t - GIVE - 0.06) / 0.74) * (1 - soft((t - DOWN + 0.31) / 0.9)), about: [-60, 240] as [number, number] });
/** How much of him it carries (0 on the floor, 1 on top); he slides down again. */
export const aboard = (t: number) => (t < OFF ? 0 : t < ON ? (t - OFF) / JUMP.air : 1 - arrive((t - DOWN) / DOWNIN, 'soft'));
/** (what comes down on it stays behind at first, then is carried along) */
const under = (t: number) => (t < ON ? XS(ON) : XS(t) - 288 * (t - ON) * Math.exp((ON - t) / 0.09));

// ---------- his feet: on the floor by a plan; on the pearl each one is carried back by it and steps forward again
const PLAN: Plan = { feet: [[-19, 6, -34], [38, 4, 48]], keep: [0, -26], open: 0, loop: LOOP, hops: [JUMP], steps: [
  { i: 0, up: 0.8, down: 1, x: 36, z: 14, yaw: 46 }, { i: 1, up: 1.02, down: 1.23, x: 76, z: -34, yaw: 72, keep: -24 }, { i: 0, up: 1.27, down: 1.45, x: 42, z: 24, yaw: 60 },
  // (now in earnest: one foot far out before him on its heel, the other flat under his knee)
  { i: 1, up: 2.5, down: 2.66, x: 88, z: -36, yaw: 74, keep: -30, push: 0.04 }, { i: 0, up: 2.68, down: 2.88, x: 38, z: 26, yaw: 62 }, { i: 0, up: GIVE - 0.01, down: GIVE + 0.18, x: 78, z: 26, yaw: 66, slide: true }, { i: 1, up: GIVE - 0.04, down: GIVE + 0.17, x: 100, z: -30, yaw: 74, slide: true },
  // (while he lies his legs are his own to place; these are where they come down again)
  { i: 0, up: GIVE + 0.36, down: GIVE + 0.46, x: 106, z: 24, yaw: 78 }, { i: 1, up: GIVE + 0.36, down: GIVE + 0.46, x: 156, z: -16, yaw: 74, keep: -62 }, { i: 0, up: KNOCK + 0.24, down: KNOCK + 0.34, x: 90, z: 22, yaw: 70 }, { i: 1, up: KNOCK + 0.24, down: KNOCK + 0.34, x: 106, z: -20, yaw: 76 },
  // (up, round to it as it comes, and one foot set far back to jump from)
  { i: 0, up: KNOCK + 0.72, down: KNOCK + 0.86, x: 104, z: 4, yaw: -10, push: 0.08, roll: 24 }, { i: 1, up: KNOCK + 0.88, down: KNOCK + 1.07, x: 156, z: 14, yaw: -46, push: 0.1, roll: 30 }, { i: 0, up: KNOCK + 0.94, down: KNOCK + 1.2, x: 108, z: -14, yaw: -64, slide: true },
  { i: 0, up: OFF + 0.01, down: ON - 0.02, x: 90, z: 22, yaw: -78, push: 0.01 }, { i: 1, up: OFF + 0.01, down: ON - 0.02, x: 106, z: -20, yaw: -80, push: 0.01 }, { i: 0, up: FREE + 0.28, down: FREE + 0.38, x: -19, z: 6, yaw: -34 }, { i: 1, up: FREE + 0.28, down: FREE + 0.38, x: 21, z: -6, yaw: 22 }, { i: 1, up: DOWN + 0.66, down: DOWN + 0.88, x: 38, z: 4, yaw: 48, keep: -26 }],
  // (in the air each foot turns from the floor it left to the place on the pearl it is going to)
  over: (t, i, f) => { if (t < OFF + 0.15 || t > FREE + 0.3) return f; const q = upon(t, i), k = soft((t - OFF - 0.15) / 0.24); return k >= 1 ? q : { ...q, x: mix(f.x, q.x, k), z: mix(f.z, q.z, k), yaw: mix(f.yaw, q.yaw, k), up: mix(f.up ?? 0, q.up ?? 0, k), pitch: mix(f.pitch ?? 0, q.pitch ?? 0, k) }; } };
/** How far it turns under him from one step to the next; each step's beginning (it comes slower as the pearl does). */
const STRIDE = 52, STEPS: number[] = [ON - 0.06]; for (let t = ON, d = rolled(ON); t < STOP - 0.07; t += 1 / 240) if (rolled(t) >= d + STRIDE * ([0, 0.75, 0.9, 1.15][STEPS.length] ?? 1)) { d = rolled(t); STEPS.push(t); }
/** Which foot a step lifts (he comes down on his left one, his right is already on its way forward). */
const lifts = (k: number) => (k % 2 ? 1 : 0);
/** Where a foot is on the pearl: carried back with it from where it came down, then lifted over and put down before him. */
function upon(t: number, i: 0 | 1): Foot {
  const z = DEEP + (i ? 11 : -9), yaw = i ? -76 : -82, on = (x: number, more: Partial<Foot> = {}): Foot => ({ x: XS(t) + x, z, yaw, roll: 0, air: 0, on: 1, ...topAt(0, x, z, yaw), mark: R * Math.asin(x / R) - rolled(t), ...more }), carried = (x: number, from: number, till = t) => R * Math.sin(Math.asin(x / R) + (rolled(till) - rolled(from)) / R), pace = (q: number) => (rolled(q + 0.01) - rolled(q - 0.01)) / 0.02;
  let at = i ? -15 : 4, since = i ? ON : ON - 0.06, ball = 0;
  for (const [k, up] of STEPS.entries()) if (lifts(k) === i && t >= up) {
    const next = STEPS[k + 1] ?? up + 0.3, down = up + (next - up) * 0.98, last = k >= STEPS.length - 2, to = last ? (i ? 12 : -12) : k ? (i ? -17 : -23) : -12;
    // (it leaves the pearl as fast as that carries it, swings round behind him and comes down already drawing back)
    if (t < down) {
      const T = down - up, u = Math.max(0, (t - up) / T), was = carried(at, since, up), [a, b] = [pace(up) * T, pace(down) * T], x = was * (2 * u ** 3 - 3 * u * u + 1) + a * (u ** 3 - 2 * u * u + u) + to * (3 * u * u - 2 * u ** 3) + b * (u ** 3 - u * u), high = (last ? 14 : 20) * mix(0.55, 1, soft((up - ON) / 0.4));
      return on(x, { on: 0.02, air: high * 16 * (u * (1 - u)) ** 2, roll: mix(58, k ? -8 : 15, soft((u - 0.1) / 0.8)) });
    }
    at = to; since = down; ball = k ? 0 : 15; // (out of the jump the second foot too comes down on its ball)
  }
  const lift = STEPS.find((q, k) => lifts(k) === i && q > t); return on(t < since ? at : carried(at, since), { roll: ball * (1 - soft((t - since) / 0.1)) + (lift ? 58 * soft((t - lift + 0.08) / 0.08) : 0) });
}
/** Where his hand pushes him off the floor. */
const PROP: V3 = [38, 205, 42];
/** Behind his back flat against it, the fingers up and away from him; its elbow. */
const SPREAD: V3 = [-0.78, -0.6, 0.12], BACKED: V3 = [-0.4, -0.75, 0.9];
/** Where it lies on it: at the first try, at the second. */
const n3 = (k: number): V3 => [mix(0.42, 0.47, k), mix(-0.06, 0.12, k), mix(0.9, 0.87, k)];
/** His near hand stays on it while he pushes, and while he slides down beside it. */
const pinned = (t: number): [Hold?, Hold?] => {
  // (it gives: the hand that was on it drops to the floor behind him, takes the first of the fall, and turns over beside him)
  if (t > GIVE && t < GIVE + 0.96) {
    const u = soft((t - GIVE) / 0.26), w = soft((t - GIVE - 0.34) / 0.24), way = (a: V3, b: V3, c: V3, by = 0): V3 => [0, 1, 2].map((k) => mix(mix(a[k], b[k], u), c[k], w) + (k ? 0 : by * Math.sin(Math.PI * w))) as V3;
    return [{ on: 'world', at: way(onPearl(XS(GIVE), ...n3(1), 5), [-52, 199, 42], [24, 209, 70]), elbow: way(BACKED, [-0.9, -0.5, 0.7], [-1, 0.5, 0.6]), palm: way([-0.47, -0.12, -0.87], [0, 1, -0.1], [-0.1, -1, 0.35], 0.9), fingers: way(SPREAD, [-0.9, 0.1, 0.5], [0.7, 0.1, 0.8]) }];
  }
  if (t > KNOCK && t < CROUCH) return [{ on: 'world', at: PROP, elbow: [-1, -0.3, 0.6], palm: [0, 1, -0.1], fingers: [-0.7, 0.1, 0.7] }];
  // (for the great push it takes a new hold, lower down)
  if (t > 1 && t <= GIVE) { const k = soft((t - 2.56) / 0.26), a = n3(k); return [{ on: 'world', at: onPearl(XS(t), ...a, 5 + 14 * k * (1 - k) * 4), elbow: BACKED, palm: [-a[0], -a[1], -a[2]], fingers: SPREAD }]; }
  return []; };
const body = new Body3(PLAN, pinned);
/** The rope: tied at his left side, its two ends hang over his skirt and his thighs by their own weight. */
const KNOT = 72, TIED: V3 = [Math.sin((KNOT * Math.PI) / 180) * 32, 9, Math.cos((KNOT * Math.PI) / 180) * 25 + 2];
export const ENDS = [[-3, 2], [3.5, 3]].map(([dx, joints], i) => new Dangle({ bones: Array.from({ length: joints }, (_, j) => `end${i}${j}`), long: 7.5, from: 'belly', at: [TIED[0] + dx * 0.4, TIED[1], TIED[2] - dx], r: 2.8, round: [{ bone: 'th0', r: 17, long: 34 }, { bone: 'th1', r: 17, long: 34 }, { bone: 'hips', wide: 34, deep: 27, y: [-16, 14] }, { bone: 'belly', wide: 34, deep: 26.5, y: [-12, 14] }], calm: 0.3 + 0.08 * i }));

/** The sand: under the heels that slip, where he sits down hard, where he jumps off and where he comes down from it. */
const dust = new Waves('dust', [{ at: GIVE - 0.02, x: 104, y: 220, wide: 34, high: 8, size: 1.1, long: 0.34, to: 1 }, { at: GIVE + 0.32, x: 50, y: 220, wide: 124, high: 24, size: 2.5, long: 0.62 }, { at: OFF - 0.02, x: 140, y: 220, wide: 70, high: 10, size: 1.7, long: 0.45, to: 0.35 }, { at: DOWN + 0.42, x: 0, y: 220, wide: 54, high: 6, size: 1.2, long: 0.36 }]);

// ---------- the acting
/** A pose on the pearl, its hips counted from the pearl's top. */
const top = (o: Pose): Pose => ({ ...o, py: (o.py as number) + 2 * R });
const HOME = { ...base, cheek: 0, ...POSES.proud, ok0: 0, ok1: 0, hy: 0, hr: 0, hh: 0, hp: 0, hx: 0 }, HEAVE = { hy: 46, hr: -4, hp: 12, hx: 2, hh: -8 };
const M = moves(), S = 'soft' as const, P = 'pop' as const, all = (at: number, dt: number, to: Pose, feel: 'soft' | 'pop' | 'snap' | 'drift' = S) => ({ at, in: dt, feel, to });
/** His arms thrown somewhere, each hand a moment behind its forearm: it hangs back while the arm starts and goes on when the arm has stopped. */
const thrown = (at: number, dt: number, to: Pose) => { const wrist = (k: string) => /^w[fd]/.test(k), part = (f: (k: string) => boolean): Pose => Object.fromEntries(Object.entries(to).filter(([k]) => f(k))); return [all(at, dt, part((k) => !wrist(k))), all(at + 0.05, dt, part(wrist))]; };
const BEATS: Play['beats'] = [
  // (he pats it: his)
  all(0.1, 0.16, { ...armsOf(M.pat, 0), hr: -4, hy: -14, hp: 4 }), all(0.27, 0.13, { ...armsOf(POSES.proud, 0), hp: 8 }, P), all(0.5, 0.2, { hy: 0, hr: 0, hp: 0 }),
  // (an idea: his eyes and head go first, then he turns his back to it)
  all(0.68, 0.2, { hy: 32, hr: 4 }), all(0.74, 0.34, trunkOf(M.turn)), all(0.78, 0.34, armsOf(M.turn)), all(1.08, 0.36, trunkOf(M.lean)), all(1.1, 0.3, { hy: 46, hr: 0, hx: 1, hh: -3 }), all(1.12, 0.32, { ...armsOf(M.lean), hold0: 1 }),
  // (a first try, only his shoulders and half his legs: nothing)
  all(1.46, 0.16, { ...M.dip, hp: 16, hr: 3, hh: 0 }), all(1.62, 0.2, { ...M.nudge, hy: 46, hr: -3, hp: 6 }), all(1.98, 0.3, { ...M.puzzled, ...armsOf(M.puzzled) }), all(1.96, 0.26, { hy: -24, hr: -9, hp: 6, hh: 0 }), all(2.26, 0.16, { hr: -3, hp: 10 }),
  // (then in earnest: his legs set wide, a breath, and all he has, slowly more and more, until it gives and there is nothing behind him any more)
  all(2.48, 0.38, { ...M.deep, hy: 46, hp: 26, hr: 5, hh: 2 }), all(2.84, 0.34, { ...M.heave, hy: 46, hr: 0, hp: 18, hx: 2, hh: -4 }), all(3.16, 0.46, { ...M.most, ...HEAVE }),
  all(GIVE + 0.58, 0.12, { hold0: 0 }), all(GIVE + 0.02, 0.36, without(trunkOf(M.fall), 'py')), all(GIVE - 0.03, 0.28, { py: 50 }), all(GIVE - 0.2, 0.14, grip(1, 'open')), all(GIVE + 0.01, 0.2, armsOf(M.flail, 1)), all(GIVE + 0.18, 0.16, armsOf(POSES.lie, 0)), all(GIVE + 0.06, 0.24, { hy: 48, hr: -34, hp: -8 }),
  // (seat, back, head; his legs go on up and drop, one after the other)
  all(GIVE + 0.28, 0.2, { ...trunkOf(POSES.lie), px: 62, hx: -4 }), all(GIVE + 0.32, 0.2, { hy: 50, hr: -90, hh: -13, hp: 0 }), ...freed(GIVE + 0.14, 0.3, M.legsup), all(GIVE + 0.34, 0.18, armsOf(POSES.lie, 1), P), all(GIVE + 0.56, 0.12, { hh: -18 }), all(GIVE + 0.68, 0.12, { hh: -12.5 }), all(GIVE + 0.62, 0.22, { ok0: 0 }), all(GIVE + 0.7, 0.24, { ok1: 0 }),
  // (it is back and knocks at his cap: his head is pushed onto his chest, he looks up past his own brow, and is on his feet)
  all(KNOCK - 0.01, 0.09, { hr: -78, hh: -17, hx: 6, px: 66 }), all(KNOCK + 0.09, 0.12, { hr: -88, hh: -15, hx: 2 }), all(KNOCK + 0.17, 0.14, { hr: -96, hh: -17, hp: -6 }), ...freed(KNOCK + 0.16, 0.24, M.tuck), all(KNOCK + 0.19, 0.2, { ...trunkOf(M.tuck), hh: -18 }), all(KNOCK, 0.17, armsOf(M.startled)), all(KNOCK + 0.17, 0.23, armsOf(M.tuck)),
  // (chin first; his legs come down as his back comes up; one hand pushes him off the floor and over his feet)
  all(KNOCK + 0.34, 0.24, { hr: -30, hh: -12, hp: 10, hy: 46 }), all(KNOCK + 0.36, 0.22, trunkOf(M.sit)), all(KNOCK + 0.3, 0.2, { ...armsOf(M.prop, 0), hold0: 1 }), ...thrown(KNOCK + 0.36, 0.24, armsOf(M.sit, 1)), all(KNOCK + 0.36, 0.2, { ok0: 0, ok1: 0 }),
  all(KNOCK + 0.52, 0.28, trunkOf(M.rise)), all(KNOCK + 0.54, 0.26, { hr: 12, hy: 30, hx: 0, hp: 12, hh: 0 }), all(KNOCK + 0.45, 0.18, { hold0: 0 }), ...thrown(KNOCK + 0.44, 0.26, armsOf(M.rise)), ...thrown(KNOCK + 0.78, 0.22, armsOf(M.see)),
  // (there it comes: his head is round first, then he, already leaning away from it)
  all(KNOCK + 0.74, 0.2, { hy: -34, hr: -4, hp: 0 }), all(KNOCK + 0.8, 0.3, trunkOf(M.see)),
  // (down over his back leg, wound up; then all of it goes off, one leg flung ahead, the other left behind)
  all(CROUCH - 0.08, 0.36, { ...trunkOf(M.wind), hy: -20, hr: 6, hp: 14 }), ...thrown(CROUCH - 0.1, 0.36, armsOf(M.wind)),
  ...thrown(OFF - 0.13, 0.24, armsOf(M.split)), all(OFF - 0.12, 0.22, { ...trunkOf(M.split), hp: -4, hr: -8, hy: -24 }), all(CROUCH, 0.01, { ...legsOf(M.pass), ok0: 0, ok1: 0 }), all(OFF - 0.22, 0.18, { ok1: 1 }), all(OFF - 0.1, 0.17, without(without(legsOf(M.through), 'ok0'), 'ok1')), all(OFF + 0.02, 0.26, without(without(legsOf(M.split), 'ok0'), 'ok1')), all(OFF - 0.12, 0.24, { ok0: 1 }),
  // (over the top his legs change: the first reaches for it, his arms go up)
  all(OFF + 0.26, 0.3, trunkOf(M.reach)), ...thrown(OFF + 0.27, 0.26, armsOf(M.reach)), all(OFF + 0.24, 0.22, { hy: -26, hp: 16, hr: 4 }), all(OFF + 0.27, 0.25, without(without(legsOf(M.down), 'ok0'), 'ok1')), all(OFF + 0.3, 0.22, { ok1: 0 }), all(OFF + 0.4, 0.2, { ok0: 0 }),
  ...thrown(ON - 0.03, 0.2, { ...M.land, hp: 16, hr: 4 }),
  // (his legs run by themselves; above them he fights for his balance)
  ...thrown(ON + 0.2, 0.26, { ...M.runs[0], hy: -28, hr: 10, hp: -4 }), all(ON + 0.2, 0.01, without(without(legsOf(M.fling), 'ok0'), 'ok1')), all(ON + 0.33, 0.22, { ok0: 1 }), all(ON + 0.44, 0.22, { ok0: 0 }), ...thrown(ON + 0.46, 0.27, { ...M.runs[1], hy: -30, hr: -10, hp: 14 }), ...thrown(ON + 0.74, 0.26, { ...M.runs[2], hy: -28, hr: 10, hp: 2 }), ...thrown(ON + 1, 0.32, { ...M.got, hy: -14, hr: -7, hp: -6 }), ...thrown(ON + 1.32, 0.26, { ...M.got2, hy: -16, hr: 6, hp: -6 }),
  ...thrown(STOP - 0.07, 0.26, { ...M.back, hy: -20, hr: 10, hp: -6 }), ...thrown(STOP + 0.19, 0.22, { ...M.forth, hy: -30, hr: -12, hp: 10 }), all(STOP + 0.31, 0.3, { ...armsOf(M.reachdown) }), all(STOP + 0.49, 0.24, { ...trunkOf(M.reachdown), hr: -26, hy: -26, hp: 10, hh: 2 }),
  // (his feet slip out behind him first, then he drops)
  ...freed(FREE - 0.06, 0.17, M.kicked), all(FREE + 0.03, 0.25, { ...trunkOf(M.hug), ...armsOf(M.hug) }, P), all(FREE + 0.06, 0.26, { hy: -20, hr: -78, hh: 11, hx: 20, hp: 0 }), all(FREE + 0.2, 0.12, { cheek: 1 }), all(FREE + 0.42, 0.2, { hr: -72 }), all(FREE + 0.6, 0.18, { hr: -78 }),
  // (down its side, toes first, and he stands there as if nothing had been)
  all(DOWN - 0.12, 0.2, { cheek: 0, hr: -40, hy: -16, hh: 0, hx: 6 }), all(DOWN, DOWNIN, { ...trunkOf(M.slid), hr: -6, hy: -8, hx: 0 }), all(DOWN, 0.4, armsOf(M.slid, 0)), ...thrown(DOWN - 0.04, 0.24, armsOf(M.glide, 1)), ...thrown(DOWN + 0.24, 0.3, armsOf(M.slid, 1)), all(DOWN + 0.26, 0.2, { ok0: 0 }), all(DOWN + 0.36, 0.2, { ok1: 0 }),
  all(DOWN + 0.62, 0.36, { ...trunkOf(HOME), ...legsOf(HOME) }), all(DOWN + 0.68, 0.34, armsOf(HOME), P)];
/** The poses between the great ones. */
function moves() {
  const N = (n: V3, X = -118): Put => ({ on: 'world', at: onPearl(X, ...n, 5), elbow: BACKED, palm: [-n[0], -n[1], -n[2]], fingers: SPREAD, grip: [0.02, 0, 0.02, 0.06, 1.5, 62, 4, 2] }), push = N(n3(0)), low = N(n3(1));
  const knee = (x: number, y: number): Put => ({ on: 'world', at: [x, y, -14], elbow: [0.6, -1, -0.3], palm: [-0.3, 1, 0], fingers: [1, 0.5, 0.3], grip: [0.3, 0.32, 0.36, 0.4, 0.8, 50, 14, 12] });
  // (all he has goes into his other fist)
  const fist = (x: number, y: number): Put => ({ on: 'world', at: [x, y, 2], elbow: [0.3, 1, -0.1], palm: [-0.35, 0, 0.94], fingers: [0.45, -0.88, 0.1], grip: 'fist' });
  const wide = (o: Pose, a: V3, b: V3): Pose => at(o, { at: a, elbow: [-0.7, 1, -0.3], palm: [0.6, 0.2, 0.7], fingers: [-0.3, -1, 0.2], grip: 'open' }, { at: b, elbow: [0.7, 1, -0.3], palm: [-0.6, 0.2, 0.7], fingers: [0.3, -1, 0.2], grip: 'open' });
  const X = 0, run = (o: Pose, a: V3, b: V3): Pose => top(at({ px: X + 4, py: -2 * R + 6, pz: DEEP, face: -64, lean: 14, tip: 6, turn: 0, list: 0, side: 0, ...o }, { at: a, elbow: [-1, 0.6, -0.4], palm: [0.2, 0.6, 1], fingers: [-0.8, -0.8, 0.2], grip: 'open' }, { at: b, elbow: [0.6, 1, -0.6], palm: [0.3, 0.8, 0.6], fingers: [1, -0.4, -0.2], grip: 'open' }));
  const tuck = { px: 60, py: 62, pz: 6, face: 66, tip: -112, lean: -74, turn: 0, list: 0, side: 0 }, up = { px: 60, py: 60, pz: 6, face: 66, tip: -100, lean: -84, turn: -2, list: 0, side: 0 }, squat = { px: 86, py: 5, pz: 0, face: 64, tip: 8, lean: 30, turn: 0, list: 0, side: 0, kn0: 6, kn1: 6 }, slid = { px: -4, py: 17, pz: -4, face: -26, tip: 13, lean: 12, turn: 2, list: 5, side: -7, kn0: 0, kn1: 0 };
  const fold: Put = { at: [30, 34, 34], elbow: [0.6, 1, 0], palm: [-1, 0.2, 0.2], fingers: [0.2, -0.2, 1], grip: 'half' };
  return {
    pat: at(POSES.proud, { on: 'world', at: onPearl(-118, 0.3, -0.9, 0.36, 24), elbow: [-0.4, 1, 0.3], palm: [-0.1, 0.95, -0.2], fingers: [-0.9, -0.5, 0], grip: 'open' }),
    turn: at({ px: 10, py: 5, pz: 0, face: 34, tip: 4, lean: 2, turn: 14, list: -4, side: 2, kn0: 0, kn1: 0 }, { at: [-56, 26, -16], elbow: [-0.8, 0.4, -0.8], palm: [0.6, 0.2, -1], fingers: [-0.4, 1, -0.2], grip: 'ease' }, { at: [64, 8, 22], elbow: [0.9, 0.7, -0.6], palm: [-0.8, 0.5, 0.2], fingers: [0.5, 0.5, 0.7], grip: 'ease' }),
    dip: at({ px: 24, py: 24, pz: 0, face: 62, tip: -16, lean: -28, turn: -4, list: 0, side: 0, kn0: 2, kn1: 6 }, push, knee(64, 147)),
    nudge: at({ px: 20, py: 19, pz: 0, face: 62, tip: -22, lean: -38, turn: -8, list: 0, side: 0, kn0: 2, kn1: 6 }, push, knee(62, 146)),
    puzzled: at({ px: 21, py: 18, pz: 0, face: 52, tip: -14, lean: -26, turn: -10, list: 0, side: 0, kn0: 2, kn1: 6 }, push, { at: [58, 34, 34], elbow: [0.9, 0.5, -0.5], palm: [0, -1, 0.5], fingers: [0.9, 0, 0.6], grip: 'open' }),
    lean: at({ px: 24, py: 18, pz: 0, face: 62, tip: -16, lean: -30, turn: -4, list: 0, side: 0, kn0: 2, kn1: 6 }, push, knee(66, 145)),
    deep: at({ px: 24, py: 28, pz: 0, face: 62, tip: -16, lean: -24, turn: -4, list: 0, side: 0, kn0: 2, kn1: 6 }, low, fist(84, 146)),
    heave: at({ px: 26, py: 23, pz: 0, face: 62, tip: -28, lean: -42, turn: -6, list: 0, side: 0, kn0: 2, kn1: 6 }, low, fist(82, 116)),
    most: at({ px: 31, py: 25, pz: 0, face: 62, tip: -40, lean: -58, turn: -8, list: 0, side: 0, kn0: 2, kn1: 6 }, low, fist(86, 112)),
    fall: at({ px: 38, py: 50, pz: 4, face: 64, tip: -50, lean: -64, turn: -4, list: 0, side: 0, kn0: 2, kn1: 6 }),
    flail: at({ px: 44, py: 48, pz: 4, face: 64, tip: -54, lean: -66 }, { on: 'world', at: [-20, 176, 44], elbow: [-0.6, -0.6, 1], palm: [-0.3, 1, 0], fingers: [-1, 0.2, 0.3], grip: 'open' }, { at: [54, -26, 40], elbow: [0.7, 1, -0.3], palm: [-0.6, 0.2, 0.7], fingers: [0.3, -1, 0.2], grip: 'open' }),
    legsup: legs(up, { at: [98, 134, 26], toes: [0.35, -1, 0.1], sole: [1, 0.3, 0] }, { at: [112, 158, -16], toes: [0.7, -0.8, -0.1], sole: [1, 0.7, 0] }),
    tuck: legs(at(tuck, { at: [-28, 40, 40], elbow: [-0.8, 0.6, -0.2], palm: [1, 0, 0.2], fingers: [0.1, 0.2, 1], grip: 'half' }, fold), { at: [78, 136, 24], toes: [0.5, -1, 0], sole: [1, 0.4, 0] }, { at: [88, 142, -14], toes: [0.6, -0.9, 0], sole: [1, 0.5, 0] }),
    sit: at({ px: 66, py: 60, pz: 4, face: 66, tip: -34, lean: 2, turn: 0, list: 0, side: 0, kn0: 4, kn1: 4 }, { at: [-44, -16, 62], elbow: [-0.7, 1, 0], palm: [0.3, 1, 0], fingers: [0.1, -0.1, 1], grip: 'open' }, { at: [42, -22, 60], elbow: [0.7, 1, 0], palm: [-0.3, 1, 0], fingers: [-0.1, -0.1, 1], grip: 'open' }),
    // (one arm swings back past his side, well out from him; the other fist stays up before his chest, wound up)
    swing: at(squat, { at: [-84, -14, 14], elbow: [-0.8, 0.9, -0.5], palm: [0.5, 0.9, 0], fingers: [-0.5, 0.5, 0.7], grip: 'half' }, { at: [58, -28, 46], elbow: [0.8, 0.9, -0.3], palm: [-0.7, 0.5, 0], fingers: [0.2, -0.4, 0.8], grip: 'half' }),
    squat: at(squat, { at: [-60, 16, -38], elbow: [-0.6, -0.2, -1], palm: [0.6, 0.3, 0.6], fingers: [-0.1, 1, -0.6], grip: 'half' }, { at: [48, -22, 40], elbow: [0.7, 1, -0.2], palm: [-0.9, 0.1, -0.2], fingers: [-0.1, -0.9, 0.5], grip: 'fist' }),
    // (up on both feet with one hand still at the floor; then he sees it, thrown back by it)
    prop: at({ px: 70, py: 54, pz: 4, face: 66, tip: -20, lean: 14 }, { on: 'world', at: PROP, elbow: [-1, -0.3, 0.6], palm: [0, 1, -0.1], fingers: [-0.7, 0.1, 0.7], grip: 'open' }),
    rise: at({ px: 92, py: 17, pz: 0, face: 62, tip: 16, lean: 40, turn: 0, list: 0, side: 0, kn0: 4, kn1: 4 }, { at: [-74, 20, 4], elbow: [-0.5, 0.2, -1], palm: [0.2, 1, 0.3], fingers: [-1, 0.4, 0.3], grip: 'open' }, { at: [74, 6, 4], elbow: [0.5, 0.2, -1], palm: [-0.2, 1, 0.3], fingers: [1, 0.2, 0.3], grip: 'open' }),
    see: at({ px: 120, py: 7, pz: 0, face: -44, tip: -10, lean: -22, turn: 0, list: 0, side: -4, kn0: 0, kn1: 0 }, { at: [-48, 4, 54], elbow: [-0.8, 0.9, 0.1], palm: [0.2, 0.2, 1], fingers: [-0.2, -1, 0.5], grip: 'open' }, { at: [66, 14, -34], elbow: [0.6, -0.3, -1], palm: [-0.5, 0.4, 0.6], fingers: [0.2, 0.1, -1], grip: 'open' }),
    // (low over his back leg, folded, the near arm far behind him, the far fist before his chest)
    wind: at({ px: 126, py: 4, pz: -2, face: -62, tip: 11, lean: 58, turn: 12, list: 0, side: 0, kn0: 4, kn1: 4 }, { at: [-46, -18, 46], elbow: [-0.7, 1, -0.2], palm: [0.9, 0.1, -0.2], fingers: [-0.1, -0.9, 0.5], grip: 'fist' }, { at: [60, 4, -54], elbow: [0.5, -0.4, -1], palm: [-0.6, 0.3, 0.6], fingers: [0.1, 0.8, -0.8], grip: 'open' }),
    split: strides(at({ px: 40, py: 4, pz: -14, face: -62, tip: 18, lean: 8, turn: 16, list: 0, side: 0, kn0: 0, kn1: 0 }, { at: [-46, -32, 56], elbow: [-0.8, 0.9, 0.1], palm: [0.5, 0.5, 0.5], fingers: [-0.2, -0.4, 1], grip: 'open' }, { at: [56, -2, -58], elbow: [0.6, -0.3, -1], palm: [-0.5, 0.4, 0.6], fingers: [0.2, 0.1, -1], grip: 'open' }), [-57, 34, -92], [63, 25, 0]),
    pass: strides({ px: 90, py: 0, pz: -8, face: -62, tip: 20, lean: 20 }, [-26, 58, -82], [-16, 32, -66]),
    through: strides({ px: 66, py: 0, pz: -10, face: -62, tip: 20, lean: 14 }, [-46, 46, -90], [34, 38, -24]),
    fling: strides({ px: X - 10, py: -2 * R + 9, pz: DEEP, face: -60, lean: -26, tip: -14 }, [52, 22, 34], [0, 60, 0]),
    down: strides({ px: 0, py: 0, pz: DEEP, face: -60, tip: 8, lean: 14 }, [-42, 42, -76], [12, 62, -26]),
    reach: top(at({ px: -4, py: -2 * R + 8, pz: DEEP, face: -58, tip: 4, lean: 10, turn: 0, list: 0, side: 0 }, { at: [-58, -34, 42], elbow: [-0.8, 0.9, 0.1], palm: [0.5, 0.5, 0.5], fingers: [-0.2, -0.4, 1], grip: 'open' }, { at: [62, -30, -44], elbow: [0.6, -0.3, -1], palm: [-0.5, 0.4, 0.6], fingers: [0.2, 0.1, -1], grip: 'open' })),
    land: top(at({ px: X - 5, py: -2 * R + 8, pz: DEEP, face: -62, lean: 60, tip: 22, turn: 8, list: 0, side: 0 }, { at: [-42, 22, 56], elbow: [-0.8, 0.9, 0.1], palm: [0.5, 0.5, 0.5], fingers: [-0.2, -0.4, 1], grip: 'open' }, { at: [56, -20, -54], elbow: [0.6, -0.3, -1], palm: [-0.5, 0.4, 0.6], fingers: [0.2, 0.1, -1], grip: 'open' })),
    // (it carries him away from where he looks, so he lies against it; each step throws him another way, and his arms the other)
    // (his far arm works before him, the near one behind his back, never two alike)
    // (thrown back, his belly ahead of him, one arm up before him; then over the other way, folded deep, the other arm up behind; then up, aslant)
    runs: [
      top(at({ pz: DEEP, face: -60, px: X - 10 + 4, py: -2 * R + 12, lean: -26, tip: -14, turn: -12, list: 4, side: -6 }, { at: [-56, -40, 44], elbow: [-0.8, 0.9, 0.1], palm: [0.5, 0.5, 0.5], fingers: [-0.2, -0.4, 1], grip: 'open' }, { at: [58, 6, -52], elbow: [0.6, -0.3, -1], palm: [-0.5, 0.4, 0.6], fingers: [0.2, 0.1, -1], grip: 'open' })),
      top(at({ pz: DEEP, face: -60, px: X - 2, py: -2 * R + 17, lean: 50, tip: 22, turn: 14, list: -6, side: 6 }, { at: [-44, 24, 54], elbow: [-0.8, 0.9, 0.1], palm: [0.5, 0.5, 0.5], fingers: [-0.2, -0.4, 1], grip: 'open' }, { at: [56, 8, -58], elbow: [0.6, -0.3, -1], palm: [-0.5, 0.4, 0.6], fingers: [0.2, 0.1, -1], grip: 'open' })),
      top(at({ pz: DEEP, face: -60, px: X - 7, py: -2 * R + 7, lean: -4, tip: -4, turn: -6, list: 9, side: -18 }, { at: [-70, 6, 34], elbow: [-0.8, 0.9, 0.1], palm: [0.5, 0.5, 0.5], fingers: [-0.2, -0.4, 1], grip: 'open' }, { at: [72, -22, -44], elbow: [0.6, -0.3, -1], palm: [-0.5, 0.4, 0.6], fingers: [0.2, 0.1, -1], grip: 'open' }))],
    // (and now he believes he has it)
    got: run({ py: -2 * R + 6, px: X, lean: -6, tip: -4, list: 4, side: -4, turn: 4, face: -44 }, [-90, -8, 20], [80, -64, -4]), got2: run({ py: -2 * R + 7, px: X, lean: -8, tip: -4, list: -5, side: 5, turn: -4, face: -44 }, [-78, -64, 16], [88, -6, -6]),
    back: run({ px: 7, py: -2 * R + 6, lean: -16, tip: -8, turn: 8, face: -58 }, [-60, -62, 30], [88, -4, -22]), forth: run({ px: -1, py: -2 * R + 10, lean: 30, tip: 14, turn: -8, face: -58 }, [-62, 8, 26], [66, -6, -34]),
    reachdown: top(at({ px: 8, py: -2 * R + 31, pz: DEEP - 8, face: -46, tip: 39, lean: 66, turn: 0, list: 2, side: 0 }, { on: 'world', at: onPearl(X, -0.72, -0.66, 0.2, 6), elbow: [-0.8, -0.4, 0.5], palm: [0.7, 0.66, -0.2], fingers: [-0.6, 0.8, 0.3], grip: 'open' }, { on: 'world', at: onPearl(X, 0.3, -0.7, 0.6, 6), elbow: [1, -0.3, 0.3], palm: [-0.3, 0.7, -0.6], fingers: [-0.3, 0.8, 0.6], grip: 'open' })),
    hug: top(POSES.hug), kicked: legs({ px: X + 8, py: -2 * R + 32, pz: DEEP - 8, face: -46, tip: 44, lean: 66 }, { at: [X + 34, 36, DEEP - 26], toes: [0.7, 0.7, -0.5], sole: [0.5, -0.8, -0.2] }, { at: [X + 50, 42, DEEP - 4], toes: [0.8, 0.6, -0.3], sole: [0.6, -0.8, 0] }),
    // (his free arm goes up and out for his balance while he slides)
    glide: at(slid, OWN, { at: [80, -36, 8], elbow: [0.7, 1, -0.3], palm: [-0.5, 0.4, 0.7], fingers: [0.6, -0.8, 0.2], grip: 'open' }),
    // (his arms fly up when it knocks at his cap)
    startled: at({ px: 62, py: 66, pz: 6, face: 66, tip: -84, lean: -82, turn: -4, list: 0, side: 0 }, { at: [-62, -14, 58], elbow: [-0.8, 1, -0.2], palm: [0.4, 0.3, 0.8], fingers: [-0.4, -0.7, 0.8], grip: 'open' }, { at: [66, -10, 54], elbow: [0.8, 1, -0.2], palm: [-0.4, 0.3, 0.8], fingers: [0.4, -0.7, 0.8], grip: 'open' }),
    slid: at(slid, OWN, { at: [68, 14, 4], elbow: [0.8, 0.6, -0.8], palm: [-0.3, 0.9, 0.2], fingers: [0.9, 0.3, 0.3], grip: 'open' }),
  };
}

/** For its check too (scripts/costume.mjs joints): the new way he moves, drawn as before. */
export const pearldiver5: Costume = {
  ...pearldiver4, id: 'pearldiver5', real: body,
  own: () => ({ ...Body3.own(), ...ENDS[0].own(), ...ENDS[1].own(), ...dust.own(), pearlB: { on: 'world', at: PC }, swirlB: { on: 'world', at: PC }, touchB: { on: 'world', at: [PC[0], PC[1] - R, 0] } }),
  play: {
    open: 0, loop: LOOP, base: HOME, beats: BEATS, breaths: 3,
    lag: LAG,
    faces: {
      proud: { xp: 'happy', gaze: [0.1, 0] }, look: { xp: 'happy', gaze: [-0.9, 0.2] }, plan: { xp: 'happy', gaze: [0.9, 0] }, try: { xp: 'happy', gaze: [0.6, 0.1] }, huh: { xp: 'think', gaze: [-0.9, 0.35], act: { mouth: 'side' } }, can: { xp: 'happy', gaze: [-0.5, 0.2] }, set: { xp: 'think', gaze: [0.5, 0.3], act: { mouth: 'flat' } }, push: { xp: 'wow', gaze: [0, 0], act: { mouth: 'grit', lids: { l: [1, 1], r: [1, 1], arch: 0, shut: true, tight: 'hard' } } }, blow: { xp: 'wow', gaze: [0.3, 0.5], act: { mouth: 'blow' } },
      whoa: { xp: 'wow', gaze: [0.8, -0.3], act: { mouth: 'gasp' } }, oof: { xp: 'wow', gaze: [0, 0], act: { mouth: 'part', lids: { l: [1, 1], r: [1, 1], arch: 0, shut: true, tight: 'hard' } } }, rest: { xp: 'think', gaze: [0, 0], act: { mouth: 'smile', lids: { l: [1, 1], r: [1, 1], arch: 1, shut: true } } }, pant: { xp: 'wow', gaze: [0, 0], act: { mouth: 'part', lids: { l: [1, 1], r: [1, 1], arch: 1, shut: true } } }, hear: { xp: 'think', gaze: [0, -1], act: { mouth: 'side' } }, sees: { xp: 'wow', gaze: [0, -1], act: { mouth: 'gasp' } },
      go: { xp: 'wow', gaze: [0.2, -0.4], act: { mouth: 'grit' } }, down: { xp: 'wow', gaze: [-0.2, 1], act: { mouth: 'oh' } }, run: { xp: 'wow', gaze: [-0.5, 0.8], act: { mouth: 'grit' } }, sway: { xp: 'think', gaze: [-0.4, 0.7], act: { mouth: 'wobble' } }, bliss: { xp: 'think', gaze: [0, 0], act: { mouth: 'smile', lids: { l: [1, 1], r: [1, 1], arch: 1, shut: true }, low: [1, 1] } },
    },
    mood: [[0, 'proud'], [0.12, 'look'], [0.5, 'proud'], [0.66, 'plan'], [1.62, 'try'], [1.98, 'huh'], [2.5, 'set'], [2.9, 'push'], [GIVE + 0.06, 'whoa'], [GIVE + 0.4, 'oof'], [GIVE + 0.76, 'pant'], [GIVE + 1.1, 'rest'], [KNOCK + 0.06, 'hear'], [KNOCK + 0.18, 'sees'], [KNOCK + 0.4, 'go'], [OFF + 0.22, 'down'], [ON + 0.1, 'run'], [ON + 1.02, 'can'], [STOP - 0.07, 'sway'], [STOP + 0.57, 'push'], [FREE + 0.24, 'bliss'], [DOWN - 0.06, 'plan'], [DOWN + 0.2, 'proud']],
    play({ t, C }) {
      // (he goes with it: first pushed back and forth against it, later on top of it)
      const k = aboard(t); C.px += k * under(t) + (rolled(t) + 118) * soft((t - 1.6) / 0.1) * (1 - soft((t - GIVE + 0.02) / 0.12)); if (t >= ON) { C.py -= 2 * R * k; C.px += FLIES * (t - ON) * Math.exp((ON - t) / 0.06); } else if (t > OFF - DRIVE - 0.2) C.px = mix(C.px, over(t), soft((t - OFF + DRIVE + 0.2) / 0.2));
      // (out of breath: three quick ones that heave his whole chest)
      C.pant = 5 * soft((t - GIVE - 0.56) / 0.2) * (1 - soft((t - KNOCK + 0.1) / 0.2)) * (0.5 - 0.5 * Math.cos(((t - GIVE - 0.56) / 0.3) * 2 * Math.PI)) + 3.4 * soft((t - 2.5) / 0.3) * (1 - soft((t - 2.84) / 0.2));
      // (all he has: it builds up slowly, his thighs shake with it, then his back and his head)
      const strain = soft((t - 2.96) / 0.62) * (1 - soft((t - GIVE) / 0.05)), w = t * 74; C.py += strain * 0.75 * Math.sin(w); C.kn0 += strain * 2.4 * Math.sin(w + 0.7); C.kn1 += strain * 2.4 * Math.sin(w + 2.4); C.lean += strain * 1.1 * Math.sin(w - 0.6); C.hr += strain * 1.6 * Math.sin(w + 1.2);
    },
    own(q) {
      body.step(q); body.joints.side.forEach((s, i) => { q.p[`tug${i}`] = soft((s.raise - 56) / 26); }); ENDS.forEach((e) => e.step(q)); dust.step(q); const { t } = q, cx = XS(t); q.P.pearlB = mat(turned(0), [cx, PC[1], 0]); q.P.swirlB = mat(turned((rolled(t) + 118) / R * 180 / Math.PI), [cx, PC[1], 0]);
      // (his shade on it: under his feet, wider when he lies on it, small under his palm)
      const there = soft((t - ON + 0.1) / 0.1) * (1 - soft((t - DOWN) / 0.3)), palm = Math.max(1 - soft((t - 0.72) / 0.14), soft((t - DOWN - 0.34) / 0.14)) * (1 - soft((t - 0.1) / 0.1) * (1 - soft((t - 0.3) / 0.08))), wide = Math.max(0.001, there * mix(0.55, 1.5, soft((t - FREE) / 0.2)), palm * 0.42), slip = t < 1 || t > DOWN + 0.32 ? 0.2 : Math.max(-0.5, Math.min(0.5, (q.P.pelvis[9] - cx) / R * 0.6)), [c, s] = [Math.cos(slip), Math.sin(slip)], g = Math.min(1, wide);
      q.P.touchB = mat([c * wide, -s * g, 0, s * wide, c * g, 0, 0, 0, 1], [cx + s * R, PC[1] - c * R, 0]);
    },
  },
  poses: POSES, film: { ...pearldiver4.film, cam },
};
