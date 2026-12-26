// A body that moves like a real one (owner 2026-12-25: "Did you study how each bone in human body works"). Everything is
// worked out in space, from the hips out, as angles of joints that only go where a person's go (`LIMIT`, docs/costume-recipe.md
// 19): the shoulder rides on its blade, the elbow and the knee are hinges, the forearm rolls, the wrist and the fingers follow
// late with a weight of their own, and a foot comes down on its heel, rolls over its ball and leaves from its toes.
//
// Its places: x to the right of the picture, y down, z towards us; the floor at y = GROUND. A costume's own bones carry it, so
// the shared mover (mover.ts) still gives the head, the faces and the time. Side 0 is his right (left on the screen).
//
// Its channels (degrees and units; `pose` below gives an arm's from where the hand is):
//   px py pz  the hips to the right, down, towards us; face  which way they look (0 at us, below 0 to the left)
//   list  the hips' right side of the picture down; tip  their front down; lean side turn  the chest forward, over to the right, turned to the right on the hips
//   ax0 ay0 az0  the upper arm; el0 the elbow; fr0 the forearm rolled (palm forward above 0); wf0 wd0 the wrist bent to the palm, to the thumb; sg0 the shoulder pulled up
//   k01 k02 k03 k04  each finger closed (0..1, the forefinger first); sp0 apart; to0 tp0 tk0 the thumb out, across the palm, bent; hold0 the hand on its place (`Hold`)
//   kn0  the knee out; ok0 the foot is his own to place (`kick`), ox0 oy0 oz0 its ankle from the hip, oa0 ob0 oc0 how it is turned; and 1 for his left
import type { Now, Play, Pose } from './build';
import { mat, type Mat, type V3, expR, logR } from '../../rig/skeleton';
import { D, mix, mul, soft, turned } from './frame';

/** How far a joint goes: the medical tables' ranges for healthy people, drawn in to what acting uses. */
export const LIMIT = { elbow: [0, 146], roll: [-82, 84], wrist: [-68, 72], side: [-32, 22], knee: [2, 148], ankle: [-50, 24], toes: [-20, 62], hip: [-28, 118], raise: [0, 176], finger: [-0.12, 1.06] } as const;
export const GROUND = 216;
/** Its measures: half the shoulders, half the hips, the arm's two bones, the leg's two, the ankle over the floor. */
export const SIZE = { shoulder: 35, hip: 18, upper: 35, fore: 33, thigh: 34, shin: 34, ankle: 17, heel: -15, ball: 17, waist: 18, chest: 22, neck: 25 };
/** The hand's: its fingers' roots (along the palm, across it towards the thumb), the length of each one's two bones. */
export const HAND = { root: [[15.6, 8], [16.8, 2.8], [16, -2.5], [13.8, -7.4]], long: [[8.8, 8.2], [9.8, 8.8], [9.2, 8.4], [7.4, 7]], thumb: [[5, 6.6], [10.5, 8]] };
export const TILT = -7; // (we look a little down on him, so what is nearer stands lower)

// ---------- turns about a bone's own three ways, and frames
const RX = (a: number) => { const c = Math.cos(a * D), s = Math.sin(a * D); return [1, 0, 0, 0, c, -s, 0, s, c]; }, RY = (a: number) => { const c = Math.cos(a * D), s = Math.sin(a * D); return [c, 0, s, 0, 1, 0, -s, 0, c]; }, RZ = (a: number) => { const c = Math.cos(a * D), s = Math.sin(a * D); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
const of = (R: ArrayLike<number>, p: V3): V3 => [R[0] * p[0] + R[1] * p[1] + R[2] * p[2], R[3] * p[0] + R[4] * p[1] + R[5] * p[2], R[6] * p[0] + R[7] * p[1] + R[8] * p[2]], back = (R: ArrayLike<number>) => [R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]];
const plus = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], less = (a: V3, b: V3) => plus(a, b, -1), dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], size = (a: V3) => Math.hypot(...a), unit = (a: V3): V3 => { const l = size(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** A bone's frame: it runs along y, its front is z (as near to `front` as it can be). */
const along = (y: V3, front: V3) => { let z = plus(front, y, -dot(front, y)); if (size(z) < 1e-4) z = plus([0, 1, 0], y, -y[1]); z = unit(z); const x = cross(y, z); return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; };
const within = (x: number, [lo, hi]: readonly [number, number], s = 6) => (x < lo + s ? lo + s - s * (1 - Math.exp((x - lo - s) / s)) : x > hi - s ? hi - s + s * (1 - Math.exp((hi - s - x) / s)) : x);
const SIDE = [-1, 1] as const;
/** The upper arm's turns are counted from here (out, down and forward), so no pose lies more than half a turn off. */
const HOME = SIDE.map((s) => along(unit([s * 0.62, 0.66, 0.42]), [0, -0.3, 1])), /** An arm that hangs. */ HANG = SIDE.map((s) => along(unit([s * 0.05, 1, 0]), [0, 0, 1]));

// ---------- the parts of one moment
export interface Hold { /** What it lies on: his hips, his chest, his head, or the picture. */ on: 'hips' | 'ribs' | 'world'; at: V3; elbow: V3; palm: V3; fingers: V3 }
interface Trunk { hips: Mat; belly: Mat; ribs: Mat }
const w0 = (T: Trunk): V3 => [T.belly[9], T.belly[10], T.belly[11]];
const spot = (M: Mat, p: V3): V3 => plus(of(M, p), [M[9], M[10], M[11]]);
function trunk(C: Record<string, number>, sway = 0): Trunk {
  const f = C.face, H = mul(RY(f), mul(RX(-C.tip), RZ(C.list))), h: V3 = [C.px + sway, GROUND - SIZE.ankle - SIZE.thigh - SIZE.shin - 3 + 2 + C.py, C.pz], R = mul(RY(f + C.turn), mul(RX(-C.lean), RZ(C.side))), B = mul(RY(f + C.turn * 0.45), mul(RX(-mix(C.tip, C.lean, 0.5)), RZ(mix(C.list, C.side, 0.5))));
  const w = plus(h, of(H, [0, -SIZE.waist, 0])); return { hips: mat(H, h), belly: mat(B, w), ribs: mat(R, plus(w, of(B, [0, -SIZE.chest, 0]))) };
}
/** Where a shoulder is on the chest when its upper arm runs that way: the blade turns with it, one part to the joint's two, once the arm is past 30 degrees; reaching out takes it forward. */
function shoulder(i: 0 | 1, u: V3, up = 0): V3 { const raise = Math.acos(Math.max(-1, Math.min(1, u[1]))) / D, k = soft((raise - 22) / 135); return [SIDE[i] * (SIZE.shoulder - 6 * soft((raise - 60) / 110) - 3 * Math.max(0, u[2])), -12 - 13 * k - up, 5 * u[2] * (0.4 + 0.6 * soft(raise / 70))]; }
/** An arm's joints for a hand at a place (both in the chest's own frame): `elbow` which way it points, `palm` what the palm looks at, `fingers` where they point. */
function solve(i: 0 | 1, at: V3, elbow: V3, palm: V3, fingers: V3, up = 0) {
  const { upper: a, fore: b } = SIZE; let S = shoulder(i, unit([SIDE[i], 1, 0.4]), up), U: number[] = [], el = 0;
  for (let n = 0; n < 6; n++) {
    const q = less(at, S), d = Math.min(a + b - 0.05, Math.max(Math.abs(a - b) + 9, size(q))), w = unit(q), pole = unit(plus(elbow, w, -dot(elbow, w))), c = (a * a + d * d - b * b) / (2 * a * d), E = plus(plus([0, 0, 0], w, a * c), pole, a * Math.sqrt(Math.max(0, 1 - c * c))), y = unit(E), f = unit(less(plus([0, 0, 0], w, d), E));
    U = along(y, size(cross(y, f)) > 0.03 ? f : [-pole[0], -pole[1], -pole[2]]); el = Math.acos(Math.max(-1, Math.min(1, dot(y, f)))) / D; S = shoulder(i, y, up);
  }
  // (the hand on the end of it: rolled by the forearm, then bent at the wrist)
  const s = SIDE[i], y = unit(fingers), n = unit(plus(palm, y, -dot(palm, y))), x: V3 = [-s * n[0], -s * n[1], -s * n[2]], z = cross(x, y), H = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]], Q = mul(back(mul(U, RX(el))), H), r = logR(mat(mul(U, back(HOME[i])), [0, 0, 0]));
  return { U, el, r: [r[0] / D, r[1] / D, r[2] / D], wf: (s * Math.asin(Math.max(-1, Math.min(1, Q[3])))) / D, fr: (s * Math.atan2(-Q[6], Q[0])) / D, wd: Math.atan2(-Q[5], Q[4]) / D };
}

// ---------- what a hand does with its fingers
export type Grip = [number, number, number, number, /** apart, the thumb out, across, bent */ number, number, number, number];
export const GRIPS = {
  /** Hanging: each finger a little more bent than the one before. */ ease: [0.2, 0.3, 0.38, 0.46, 0.2, 34, 22, 18], open: [0.05, 0, 0.05, 0.15, 1.3, 62, 4, 2], soft: [0.08, 0.13, 0.19, 0.27, 0.5, 48, 14, 12], fist: [0.98, 1, 1, 0.98, 0, 26, 66, 46],
  thumb: [1, 1, 1, 0.98, 0, 84, 4, -8], point: [0.03, 0.86, 0.94, 0.96, 0, 30, 58, 40], hip: [0.1, 0.12, 0.16, 0.2, 0.25, 62, 10, 6], half: [0.42, 0.5, 0.56, 0.6, 0.15, 38, 30, 26], shut: [0.06, 0.05, 0.07, 0.1, 0, 24, 14, 12],
} satisfies Record<string, Grip>;
const KEYS = ['k#1', 'k#2', 'k#3', 'k#4', 'sp#', 'to#', 'tp#', 'tk#'];
export const grip = (i: 0 | 1, g: keyof typeof GRIPS | Grip): Pose => Object.fromEntries(KEYS.map((k, n) => [k.replace('#', `${i}`), (typeof g === 'string' ? GRIPS[g] : g)[n]]));
/** A hand put somewhere: where its wrist is (units from the middle of `on`), or the arm's angles themselves. */
export interface Put { at: V3; on?: 'ribs' | 'hips' | 'world'; elbow: V3; palm: V3; fingers: V3; grip?: keyof typeof GRIPS | Grip; up?: number }
/** An arm's channels for a hand put there, the body standing as `C` says. Ways (`elbow`, `palm`, `fingers`) are the picture's for `world`, else his own: x to his left, y down, z forward. */
export function put(C: Record<string, number>, i: 0 | 1, q: Put): Pose {
  const T = trunk(C), M = q.on === 'hips' ? T.hips : T.ribs, R = back(T.ribs), way = (p: V3): V3 => (q.on === 'world' ? of(R, p) : q.on === 'hips' ? of(R, of(M, p)) : p), at = q.on && q.on !== 'ribs' ? of(R, less(q.on === 'world' ? q.at : spot(M, q.at), [T.ribs[9], T.ribs[10], T.ribs[11]])) : q.at;
  const a = solve(i, at, way(q.elbow), way(q.palm), way(q.fingers), q.up); return { [`ax${i}`]: a.r[0], [`ay${i}`]: a.r[1], [`az${i}`]: a.r[2], [`el${i}`]: a.el, [`fr${i}`]: within(a.fr, LIMIT.roll), [`wf${i}`]: within(a.wf, LIMIT.wrist), [`wd${i}`]: within(a.wd, LIMIT.side, 3), [`sg${i}`]: q.up ?? 0, ...(q.grip ? grip(i, q.grip) : {}) };
}

/** A pose's arms, and all but its arms: the ones start before the others. */
const ofArm = (k: string) => /^((ax|ay|az|el|fr|wf|wd|sg|hold|sp|to|tp|tk)[01]|k[01][1-4])$/.test(k);
export const armsOf = (o: Pose, i?: 0 | 1): Pose => Object.fromEntries(Object.entries(o).filter(([k]) => ofArm(k) && (i === undefined || k.replace(/^k(\d)\d$/, 'k$1').endsWith(`${i}`))));
const ofLeg = (k: string) => /^o[kxyzabc][01]$/.test(k);
/** (without his free feet: those go by `legsOf` or `freed`, at a time of their own) */
export const trunkOf = (o: Pose): Pose => Object.fromEntries(Object.entries(o).filter(([k]) => !ofArm(k) && !ofLeg(k)));
export const legsOf = (o: Pose): Pose => Object.fromEntries(Object.entries(o).filter(([k]) => ofLeg(k)));
/** The pose without one of its channels: a move of the hips that must not touch `py` while a hop has it. */
export function without(o: Pose, k: string): Pose { const q = { ...o }; delete q[k]; return q; }

/** A foot put somewhere of its own (in the air, on his other leg): its ankle in the picture's space, where its toes point, what its sole looks at. `free` 0 gives it back to the plan. */
export function kick(C: Record<string, number>, i: 0 | 1, q: { at: V3; toes: V3; sole: V3; free?: number }): Pose {
  const H = spot(trunk(C).hips, [SIDE[i] * SIZE.hip, 2, 0]), d = less(q.at, H), y = unit(plus(q.sole, unit(q.toes), -dot(q.sole, unit(q.toes)))), z = unit(q.toes), x = cross(y, z), r = logR(mat([x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]], [0, 0, 0]));
  return { [`ok${i}`]: q.free ?? 1, [`ox${i}`]: d[0], [`oy${i}`]: d[1], [`oz${i}`]: d[2], [`oa${i}`]: r[0] / D, [`ob${i}`]: r[1] / D, [`oc${i}`]: r[2] / D };
}
/** The beats that take his feet from the floor to where `to` has them (made with `kick`), from `t` on for `dt` seconds: their place is set while the floor still holds them, then they go over. */
export function freed(t: number, dt: number, to: Pose): Play['beats'] { const { ok0, ok1, ...place } = legsOf(to); return [{ at: t - 0.03, in: 0.01, feel: 'soft', to: place }, { at: t, in: dt, feel: 'soft', to: { ok0, ok1 } }]; }

// ---------- the feet: a plan of steps, so a foot that stands never slides
/** Foot `i` leaves the floor at `up` and is down again at `down`: at (x, z), its toes turned `yaw` (as the picture sees it, 0 at us). */
export interface Step { i: 0 | 1; up: number; down: number; x: number; z: number; yaw: number; /** How high it is carried; how it comes down (below 0 on its heel, by so many degrees). */ high?: number; roll?: number; /** How long before `up` its heel lifts. */ push?: number; /** It never leaves the floor: it slips. */ slide?: boolean; /** How it stays there (below 0 on its heel, by so many degrees). */ keep?: number }
/** Off the floor with both feet: he goes down from `at` for `down` seconds, is in the air for `air`, `high` over where he stands. */
export interface Hop { at: number; down: number; deep: number; air: number; high: number; /** How far his legs come up under him (0..1; the one that lands first less than the other), how deep he lands; the foot that meets the floor first (the other one two drawings later). */ tuck?: number; land?: number; /** How far he goes up on his toes as he leaves (40). */ toes?: number; first?: 0 | 1; /** He comes down on something this much higher than where he left (`high` counts from there): from then on his `py` has to have it. */ rise?: number; /** How he pushes off: 1.3 at once, 2 evenly over the whole push (a high jump: what lifts him takes longer, nothing jerks). */ spring?: number }
export interface Plan { /** Where his feet are at the start (his right, his left): x, z, yaw. */ feet: [[number, number, number], [number, number, number]]; /** How each stands there (below 0 on its heel, by so many degrees). */ keep?: [number, number]; steps?: Step[]; hops?: Hop[]; /** A foot that only helps him keep his balance: its heel is up by so many degrees from one moment to another. */ tips?: { i: 0 | 1; from: number; to: number; by: number }[]; /** The loop's first moment: from then on, steps before it are over. */ open: number; loop: number; /** Where a foot stands on something else than the floor (`up` over it, sloping down to its toes by `pitch` degrees), or goes its own way for a while. */ over?: (t: number, i: 0 | 1, f: Foot) => Foot }
export interface Foot { x: number; z: number; yaw: number; roll: number; air: number; /** Its share of his weight. */ on: number; up?: number; pitch?: number; /** Which spot of a thing that moves it stands on (the same number as long as it stands): its check holds it to that. */ mark?: number }
export function footAt(P: Plan, i: 0 | 1, t: number): Foot {
  let [x, z, yaw] = P.feet[i], stay = P.keep?.[i] ?? 0, roll = stay, air = 0, on = 1;
  for (const s of P.steps ?? []) {
    if (s.i !== i) continue; if (s.slide) { if (t < s.up) break; const e = soft((t - s.up) / (s.down - s.up)); x = mix(x, s.x, e); z = mix(z, s.z, e); yaw = mix(yaw, s.yaw, e); if (t < s.down) break; continue; } const push = s.push ?? 0.16, off = stay < 0 ? stay : 38, end = s.roll ?? -17; if (t < s.up - push) break;
    if (t < s.up) { const u = (t - s.up + push) / push; roll = mix(stay, off, u * u * (1.6 - 0.6 * u)); on = 1 - 0.98 * soft((t - s.up + 0.1) / 0.1); break; }
    if (t < s.down) {
      const u = (t - s.up) / (s.down - s.up), go = soft(u * 0.92 + 0.04), e = (go - soft(0.04)) / (soft(0.96) - soft(0.04)); x = mix(x, s.x, e); z = mix(z, s.z, e); yaw = mix(yaw, s.yaw, soft(u)); on = 0.02;
      // (its toes hang a moment longer, then come up before the heel meets the floor)
      roll = u < 0.3 ? mix(off, off * 0.86, u / 0.3) : mix(off * 0.86, end, soft((u - 0.3) / 0.62)); air = (s.high ?? 7) * Math.sin(Math.PI * u) * (1.25 - 0.5 * u); break;
    }
    x = s.x; z = s.z; yaw = s.yaw; const u = (t - s.down) / 0.075; stay = s.keep ?? 0; roll = u < 1 ? mix(end, stay, soft(u)) : stay; on = 0.02 + 0.98 * soft((t - s.down) / 0.1);
  }
  for (const h of P.tips ?? []) if (h.i === i) { const k = soft((t - h.from) / 0.2) * (1 - soft((t - h.to) / 0.2)); if (k > 0 && air === 0) { roll = Math.max(roll, h.by * k); on *= 1 - 0.8 * k; } }
  const f = { x, z, yaw, roll, air, on }; return P.over?.(t, i, f) ?? f;
}
/** How far down his hips are in a hop (below 0 up), and how far his feet are off the floor's hold (0: they stand). */
/** How a jump goes off (sharper than an even push: official figures leave the floor in 3 to 6 pictures) and how it is taken up again. */
const SPRING = 1.3, SOAK = 1.6, TOP = 7;
/** When he leaves the floor, when he is back on it, when his knees have taken it up. */
export function hopTimes(h: Hop) { const g = 2 * ((Math.sqrt(h.high) + Math.sqrt(Math.max(0, h.high - (h.rise ?? 0)))) / h.air) ** 2, v = Math.sqrt(2 * g * h.high), hit = g * h.air - v, off = h.at + h.down + ((h.spring ?? SPRING) * (h.deep + TOP)) / v, on = off + h.air; return { v, g, off, on, low: on + (SOAK * ((h.land ?? h.deep * 0.8) + TOP)) / hit }; }
function hopAt(P: Plan, t: number) {
  for (const h of P.hops ?? []) {
    const { v, g, off, on, low } = hopTimes(h), top = TOP, push = off - h.at - h.down, land = h.land ?? h.deep * 0.8, soak = low - on; if (t < h.at || t > on + soak + 0.9) continue;
    if (t < h.at + h.down) return { py: h.deep * soft((t - h.at) / (h.down * 0.86)), air: 0, u: -1, h, off };
    if (t < off) { const u = (t - h.at - h.down) / push; return { py: h.deep - (h.deep + top) * u ** (h.spring ?? SPRING), air: 0, u: -1, h, off }; }
    if (t < on) { const q = t - off; return { py: -top - v * q + (g / 2) * q * q, air: 1, u: q / h.air, h, off }; }
    if (t < on + soak) { const u = (t - on) / soak; return { py: -top + (land + top) * (1 - (1 - u) ** SOAK), air: 0, u: 2, h, off }; }
    const q = (t - on - soak) / 0.9; return { py: land * Math.exp(-q * 6.2) * (Math.cos(q * 7.4) + 0.84 * Math.sin(q * 7.4)) * (1 - soft((q - 0.7) / 0.3)), air: 0, u: 2, h, off };
  }
  return null;
}

/** Part of the way from one direction to another. */
const between = (A: number[], B: number[], k: number) => { if (k <= 0) return A; if (k >= 1) return B; const q = logR(mat(mul(B, back(A)), [0, 0, 0])); return mul(expR([q[0] * k, q[1] * k, q[2] * k]), A); };

// ---------- the bones a costume gives him, and their moment
const DIGITS = [0, 1, 2, 3];
export const BONES3 = ['hips', 'hem', 'belly', 'ribs', ...[0, 1].flatMap((i) => [`sh${i}`, `ua${i}`, `fa${i}`, `wr${i}`, `pa${i}`, ...DIGITS.flatMap((n) => [`fi${i}${n}`, `fj${i}${n}`]), `ta${i}`, `tb${i}`, `th${i}`, `sn${i}`, `ft${i}`, `tt${i}`])];
/** What its check reads (scripts/costume.mjs joints): every joint's angle at this moment. */
export interface Joints { t: number; /** Which way each foot looks (0 at us). */ yaw: [number, number]; side: { raise: number; elbow: number; roll: number; wrist: number; tilt: number; fingers: number[]; hip: number; knee: number; ankle: number; toes: number; /** Which part of the foot is on the floor. */ foot: 'heel' | 'flat' | 'ball' | 'air'; /** The foot is his own to place, not the floor's. */ free: boolean; /** Where it stands on a thing that moves (Foot.mark). */ mark?: number; /** His hand rests on something that bears him. */ held: boolean; sole: V3; heel: V3; stretch: number }[]; places: Record<string, V3> }
interface Spring { x: number; v: number }
export class Body3 {
  joints!: Joints; private last = -1; private fore: (number[] | null)[] = [null, null]; private palm: (number[] | null)[] = [null, null]; private wrist: Spring[][] = []; private digits: Spring[][] = []; private nod: Spring = { x: 0, v: 0 }; /** How far each foot was rolled up when it was last on the floor; how far his legs held his hips down. */ private rolled = [0, 0]; private held = 0; private chest: Spring[] = []; private hem: Spring[] = []; private was: V3[] = [];
  constructor(public plan: Plan, public holds?: (t: number) => [Hold?, Hold?], /** He walks: how far his arms swing (0..1) at a moment. */ public swing: (t: number) => number = () => 0, /** All of him below his head this much smaller (a boy or a girl 0.82, a woman 0.94); every place in his plan and poses stays the grown man's. */ readonly small = 1) { this.still(); }
  private still() { const s = (): Spring => ({ x: 0, v: 0 }); this.rolled = [40, 40]; this.held = 0; this.fore = [null, null]; this.palm = [null, null]; this.wrist = [0, 1].map(() => [s(), s()]); this.digits = [0, 1].map(() => [0, 1, 2, 3, 4].map(s)); this.nod = s(); this.chest = [s(), s()]; this.hem = [s(), s(), s()]; this.was = []; }
  static own = () => Object.fromEntries(BONES3.map((k) => [k, { on: 'world', at: [0, 0, 0] as V3 }]));
  static base = (o: Pose = {}): Pose => ({ pz: 0, face: 0, list: 0, tip: 0, lean: 0, side: 0, turn: 0, ...Object.fromEntries([0, 1].flatMap((i) => ['ax', 'ay', 'az', 'el', 'fr', 'wf', 'wd', 'sg', 'hold', 'kn', 'ok', 'ox', 'oy', 'oz', 'oa', 'ob', 'oc'].map((k) => [`${k}${i}`, 0]))), ...grip(0, 'ease'), ...grip(1, 'ease'), ...o });
  /** Which leg is forward as he goes (-1 his right .. 1 his left), a little ago. */
  private stride(t: number) { const [a, b] = [footAt(this.plan, 0, t), footAt(this.plan, 1, t)], y = ((a.yaw + b.yaw) / 2) * D; return Math.max(-1.2, Math.min(1.2, ((b.x - a.x) * Math.sin(y) + (b.z - a.z) * Math.cos(y)) / 44)); }
  /** After the mover has done its part: sets every bone of his (`Play.own`). */
  step(n: Now) {
    const { t, C: C0, P, p, now } = n, C = { ...C0 }, plan = this.plan, dt = this.last < 0 ? 0 : now - this.last; if (dt < 0 || dt > 0.2) this.still(); this.last = now; const h = Math.max(0, Math.min(0.05, dt)), run = (s: Spring, push: number, w: number, z: number) => { for (let k = 0; k < 4; k++) { const q = h / 4; s.v += (-w * w * s.x - 2 * z * w * s.v) * q + push / 4; s.x += s.v * q; } return s.x; };
    // ---- walking: the hips turn with the leg that goes forward, sink to the side that swings, ride over the foot that stands; the chest turns the other way
    const go = this.swing(t), st = go ? this.stride(t - 0.02) : 0, F = [footAt(plan, 0, t), footAt(plan, 1, t)], hop = hopAt(plan, t);
    // (springing up, his ankles straighten last: the heels leave the floor while the knees still push; he comes down on the balls of his feet)
    if (hop && !hop.air) { const r = hop.u === -1 ? (hop.h.spring ? Math.max(0, Math.min(1, (t - hop.off) / Math.max(0.1, hop.h.spring * 0.05) + 1)) ** 1.8 : soft((t - hop.off + 0.1) / 0.11)) : 1 - soft((t - hop.off - hop.h.air) / (hop.h.spring ? 0.12 : 0.09)); for (const i of [0, 1] as const) { const late = i !== (hop.h.first ?? 0), f = F[i], on = t - hop.off - hop.h.air; f.roll = Math.max(f.roll, (hop.u === -1 ? hop.h.toes ?? 40 : 40) * (hop.u !== -1 && late ? 1 - soft((on - 0.035) / 0.09) : r)); if (late && hop.u === 2 && on < 0.035) { f.air = Math.max(f.air, 6 * (1 - on / 0.035)); f.on = 0.02; } if (!late && hop.u === -1 && t > hop.off - 0.03) { f.air = 4 * (1 - (hop.off - t) / 0.03); f.on = 0.02; } } }
    const load = F[0].on / (F[0].on + F[1].on + 1e-6); C.py += hop?.py ?? 0;
    C.face -= st * 12 * go; C.turn += st * 23 * go; C.list += (load - 0.5) * 12 * go; C.side += (0.5 - load) * 6 * go;
    { const y = C.face * D, k = (0.5 - load) * 9 * go; C.px += Math.cos(y) * k; C.pz -= Math.sin(y) * k; }
    // (a foot that is his own to place hangs from his hip; in between, part of the one and part of the other)
    const own = (i: 0 | 1, q: ReturnType<Body3['foot']>, H: V3) => { const k = Math.min(1, C[`ok${i}`]); if (k < 0.001) return q; const o: V3 = [C[`ox${i}`], C[`oy${i}`], C[`oz${i}`]], A = plus(H, o, Math.min(1, ((SIZE.thigh + SIZE.shin) * 0.997) / (size(o) || 1))), R = expR([C[`oa${i}`] * D, C[`ob${i}`] * D, C[`oc${i}`] * D]), Q = between(q.R, R, k), bend = q.bend * (1 - k) + 8 * k; return { A: [mix(q.A[0], A[0], k), mix(q.A[1], A[1], k), mix(q.A[2], A[2], k)] as V3, R: Q, toe: mul(Q, RX(bend)), bend }; };
    // ---- his hips no higher than his legs let them, whatever stands
    const sway = P.pelvis[9] - n.F.pelvis[0] - C0.px - C0.go, reachOf = (T: Trunk, i: 0 | 1, roll: number) => { const H = spot(T.hips, [SIDE[i] * SIZE.hip, 2, 0]); return { H, ...own(i, this.foot(F[i], roll), H) }; }, most = (SIZE.thigh + SIZE.shin) * 0.9985;
    const free = C.py; let T = trunk(C, sway); const lift: [number, number] = [0, 0];
    if (!hop?.air) for (let k = 0; k < 5; k++) {
      let low = 0;
      for (const i of [0, 1] as const) { const reach = (r: number) => { const q = reachOf(T, i, F[i].roll + r); return size(less(q.A, q.H)); }, q0 = reachOf(T, i, F[i].roll), yw = F[i].yaw * D, trail = (q0.H[0] - q0.A[0]) * Math.sin(yw) + (q0.H[2] - q0.A[2]) * Math.cos(yw);
        // (too far for a flat foot: the heel of the one behind him comes up; before him it stays, and he goes down)
        let a = 0, b = F[i].roll < 0 || C[`ok${i}`] > 0.999 ? 0 : Math.max(0, 58 - F[i].roll) * (hop ? 1 : (1 - soft(F[i].air / 5)) * soft((trail + 4) / 12)); if (reach(0) > most) { let best = 0; for (let m = 1; m <= 8; m++) if (reach((b * m) / 8) < reach(best)) best = (b * m) / 8; b = best; /* (past some angle a heel that rises carries the ankle away again) */ for (let m = 0; m < 14; m++) { const c = (a + b) / 2; if (reach(c) > most) a = c; else b = c; } lift[i] = b; const q = reachOf(T, i, F[i].roll + b), over = reach(b) - most; if (over > 0.05 && q.A[1] > q.H[1] + 6) low = Math.max(low, (over * size(less(q.A, q.H))) / Math.max(20, q.A[1] - q.H[1])); } else lift[i] = 0; }
      if (!low) break; C.py += low; T = trunk(C, sway);
    }
    // (a leg that gives him back his height does not let go of him at once)
    { const need = C.py - free; this.held = need > this.held ? need : need + (this.held - need) * Math.exp(-h * 14); C.py = free + this.held; T = trunk(C, sway); }
    // ---- what is above goes on when the hips stop (and stays when they start)
    const hp: V3 = [T.hips[9], T.hips[10], T.hips[11]], v: V3 = this.was[0] && h ? [(hp[0] - this.was[0][0]) / h, (hp[1] - this.was[0][1]) / h, (hp[2] - this.was[0][2]) / h] : [0, 0, 0], acc: V3 = this.was[1] && h ? less(v, this.was[1]) : [0, 0, 0]; this.was = [hp, v];
    const y = C.face * D, ahead = acc[0] * Math.sin(y) + acc[2] * Math.cos(y), aside = acc[0] * Math.cos(y) - acc[2] * Math.sin(y); C.lean += run(this.chest[0], -ahead * 1.3 + acc[1] * -0.5, 17, 0.5); C.side += run(this.chest[1], -aside * 0.9, 17, 0.5); const nod = run(this.nod, -acc[1] * 0.9 - ahead * 0.8, 21, 0.45);
    T = trunk(C, sway);
    // ---- everything seen from a little above
    const cam = RX(TILT), O: V3 = [0, GROUND, 0], k1 = this.small, show = (R: ArrayLike<number>, at: V3): Mat => mat((k1 === 1 ? mul(cam, R as number[]) : mul(cam, R as number[]).map((x) => x * k1)), plus(O, of(cam, less(at, O)), k1)), set = (k: string, R: ArrayLike<number>, at: V3) => { P[k] = show(R, at); }, put3 = (M: Mat): [number[], V3] => [Array.from(M).slice(0, 9), [M[9], M[10], M[11]]], places: Record<string, V3> = {};
    set('hips', ...put3(T.hips)); set('belly', ...put3(T.belly)); const br = n.breath + (C.pant ?? 0); set('ribs', ...put3(T.ribs)); for (const [M, by] of [[P.ribs, 1], [P.belly, 0.8 * (C.pant ?? 0) / (br || 1)]] as [Mat, number][]) for (const j of [0, 3, 6]) { M[j] *= 1 + 0.018 * br * by; M[j + 2] *= 1 + 0.035 * br * by; }
    // ---- the hem of what he wears hangs from his waist: it stays behind when he goes, swings past when he stops, and flies up as he falls
    { const a = run(this.hem[0], ahead * 1.5, 15, 0.34), b = run(this.hem[1], aside * 1.5, 15, 0.34), up = Math.max(-1.5, Math.min(5, run(this.hem[2], Math.max(0, v[1] - 60) * 0.9, 19, 0.5))), cap = (x: number) => 13 * Math.tanh(x / 13), M = mul(RY(C.face + C.turn * 0.2), mul(RX(-mix(C.tip, C.lean, 0.25) + cap(a)), RZ(mix(C.list, C.side, 0.2) - cap(b)))); set('hem', M, plus(plus(w0(T), of(M, [0, SIZE.waist, 0])), [0, -up, 0])); }
    // ---- the head on its neck
    const nk = spot(T.ribs, [0, -SIZE.neck - br * 0.8, 1]), top = show(RX(0), nk), Fr = n.F, tilt = Fr.tilt + C.hr + C.side * 0.3, dip = C.hp - nod; P.head = mat(turned(tilt, C.hy, dip), [top[9] + C.hx + Math.sin(tilt * D) * 9 - Math.sin(C.face * D) * 10, top[10] - (11 - 3 * Math.abs(Math.sin(C.face * D))) * Math.cos(Math.max(0, Math.abs(tilt) - 30) * D) + C.hh + dip * (dip > 0 ? 0.42 : 0.3), 0]); // (it turns on the neck under it, not round its own middle: a nod brings the whole head down and the chin onto the chest; seen from the side the neck is under the ear, not under the face)
    places.pelvis = hp; places.chest = [T.ribs[9], T.ribs[10], T.ribs[11]]; places.head = [P.head[9], P.head[10], 0];
    const side: Joints['side'] = [];
    for (const i of [0, 1] as const) {
      const s = SIDE[i], e = (k: string) => C[`${k}${i}`], Rr = Array.from(T.ribs).slice(0, 9);
      // ---- the arm, from the chest out
      let r: V3 = [e('ax') * D, e('ay') * D, e('az') * D], U = mul(expR(r), HOME[i]), el = e('el'), fr = e('fr'), wf = e('wf'), wd = e('wd');
      if (go) { const h = logR(mat(mul(U, back(HANG[i])), [0, 0, 0])), k = 1 - go, w = this.stride(t - 0.05) * (i ? -1 : 1), w2 = this.stride(t - 0.1) * (i ? -1 : 1); U = mul(expR([h[0] * k, h[1] * k, h[2] * k]), HANG[i]); U = mul(RX((w * (w > 0 ? 22 : 32) - 4) * go), mul(RZ(-s * (11 * go + 64 * go * (1 - go))), U)); el = mix(el, 24 + 20 * Math.max(-0.8, w2), go); fr = mix(fr, 6, go * 0.85); wf = mix(wf, 2, go * 0.85); wd = mix(wd, 0, go * 0.85); } // (walking, they hang from the shoulders and swing; turning to us, both arms are carried outwards; walking, the palms look at his sides and the wrists are loose, whatever the pose at the end asks)
      const hold = this.holds?.(t)[i], on = Math.max(0, Math.min(1, e('hold')));
      if (hold && on > 0.001) {
        const B = hold.on === 'world' ? null : hold.on === 'ribs' ? T.ribs : T.hips, RB = back(Rr), way = (q: V3): V3 => of(RB, B ? of(B, q) : q), a = solve(i, of(RB, less(B ? spot(B, hold.at) : hold.at, places.chest)), way(hold.elbow), way(hold.palm), way(hold.fingers), e('sg'));
        const d = logR(mat(mul(a.U, back(U)), [0, 0, 0])); U = mul(expR([d[0] * on, d[1] * on, d[2] * on]), U); el = mix(el, a.el, on); fr = mix(fr, within(a.fr, LIMIT.roll), on); wf = mix(wf, within(a.wf, LIMIT.wrist), on); wd = mix(wd, within(a.wd, LIMIT.side, 3), on);
      }
      el = Math.max(LIMIT.elbow[0] + 3, within(el, LIMIT.elbow, 3)); const u: V3 = [U[1], U[4], U[7]], S = spot(T.ribs, shoulder(i, u, e('sg') + br * 0.9)), UW = mul(Rr, U), E = plus(S, of(UW, [0, SIZE.upper, 0])), A = mul(UW, RX(el)), W = plus(E, of(A, [0, SIZE.fore, 0])), AR = mul(A, RY(s * fr));
      // ---- the wrist: the hand has a weight, it stays where it was while the forearm goes, then comes after it and a little past
      const f0 = this.fore[i]; this.fore[i] = AR; const w: V3 = f0 && h ? logR(mat(mul(back(f0), AR), [0, 0, 0])) : [0, 0, 0], [a, b] = this.wrist[i]; const free = 1 - on * 0.92;
      run(a, (-w[2] / D) * s * (0.95 - 0.4 * go) * free * 26, 24, 0.5); run(b, (-w[0] / D) * (0.6 - 0.45 * go) * free * 26, 26, 0.55);
      wf = within(wf + Math.max(-75, Math.min(75, a.x)), LIMIT.wrist, 14); wd = within(wd + Math.max(-28, Math.min(28, b.x)), LIMIT.side, 5);
      const H = mul(AR, mul(RZ(s * wf), RX(wd)));
      set(`sh${i}`, Rr, S); set(`ua${i}`, UW, S); set(`fa${i}`, A, E); set(`wr${i}`, mul(A, RY(s * fr * 0.85)), W); set(`pa${i}`, H, W);
      // ---- the fingers: later still, the little one last; the wrist bent back closes them, bent in opens them
      const h0 = this.palm[i]; this.palm[i] = H; const g: V3 = h0 && h ? logR(mat(mul(back(h0), H), [0, 0, 0])) : [0, 0, 0], curls: number[] = [], ten = (-wf / 60) * 0.2;
      for (const n of DIGITS) {
        const q = run(this.digits[i][n], (-g[2] / D) * s * 0.0085 * free * (22 - n * 1.6), 23 - n * 1.7, 0.45), k0 = mix(C[`k${i}${n + 1}`], 0.13 + 0.05 * n, go * 0.9), k = Math.max(LIMIT.finger[0], Math.min(LIMIT.finger[1], k0 + (1 - Math.abs(k0 * 2 - 1) * 0.5) * (ten * (1 - k0) + Math.max(-0.45, Math.min(0.45, q))))); curls.push(k);
        const [ry, rz] = HAND.root[n], K = mul(H, mul(RX((1.35 - n) * 9 * e('sp') * (1 - Math.max(0, k)) + (n - 1.35) * 2.2 * Math.max(0, k)), RZ(s * 84 * k))), at = plus(W, of(H, [0, ry, rz])), J = mul(K, RZ(s * (k > 0 ? 96 * k ** 0.85 : 20 * k)));
        set(`fi${i}${n}`, K, at); set(`fj${i}${n}`, J, plus(at, of(K, [0, HAND.long[n][0], 0])));
      }
      { const q = run(this.digits[i][4], (-g[2] / D) * s * 0.35 * free, 24, 0.55), [[ty, tz], [l]] = HAND.thumb, K = mul(H, mul(RY(-s * (e('tp') + Math.max(-20, Math.min(20, q)))), RX(e('to')))), at = plus(W, of(H, [-s * 1.5, ty, tz])); set(`ta${i}`, K, at); set(`tb${i}`, mul(K, mul(RX(-e('tk') * 0.75), RZ(s * e('tk') * 0.5))), plus(at, of(K, [0, l, 0]))); }
      places[`palm${i}`] = plus(W, of(H, [0, 16, 0])); places[`shoulder${i}`] = S; places[`elbow${i}`] = E; places[`wrist${i}`] = W; places[`tip${i}`] = [P[`fj${i}1`][9], P[`fj${i}1`][10], P[`fj${i}1`][11]];
      // ---- the leg: its foot first, then the knee between, always to the front
      const Hj = spot(T.hips, [s * SIZE.hip, 2, 0]); let q = this.foot(F[i], F[i].roll + lift[i]), bend = 0; const hung = C[`ok${i}`], stands = !hop?.air && hung < 0.999; if (!stands && !hop?.air) q = own(i, q, Hj);
      // (the leg drawn up turns out as it comes, so its knee shows from the front)
      if (hop?.air && i !== (hop.h.first ?? 0)) F[i] = { ...F[i], yaw: F[i].yaw + s * 34 * (hop.h.tuck ?? 0.5) * Math.sin(Math.PI * hop.u) };
      if (hop?.air) {
        // (off the floor they hang from the hips: long and pointed as he leaves it, drawn up in the middle, reaching down again)
        const u = hop.u, tuck = hop.h.tuck ?? 0.5, far = i === (hop.h.first ?? 0), out = far ? 5 : 20, len = 1 - (far ? 0.07 : 0.12 + 0.42 * tuck) * Math.sin(Math.PI * Math.min(1, u * 1.08)) ** 1.2, base: V3 = [SIDE[i] * SIZE.hip * Math.cos(C.face * D), 0, -SIDE[i] * SIZE.hip * Math.sin(C.face * D)], v = plus(plus([(F[i].x - C.px - base[0]) * 0.9, 0, (F[i].z - C.pz - base[2]) * 0.9], [Math.cos(C.face * D), 0, -Math.sin(C.face * D)], SIDE[i] * out * tuck * Math.sin(Math.PI * u)), [0, 1, 0], 60), way = mul(RY(F[i].yaw), RX(-(50 - 24 * Math.sin(Math.PI * u)))), A = plus(Hj, unit(v), Math.min(most, size(v)) * len), toeUp = 16 * Math.sin(Math.PI * u) * tuck * (far ? 0.4 : 1);
        A[0] -= Math.sin(F[i].yaw * D) * toeUp; A[2] -= Math.cos(F[i].yaw * D) * toeUp;
        // (leaving, a foot still trails where the floor had it; coming down it already reaches for where it will stand)
        const off = u < 0.5, w = off ? 1 - soft(u / 0.3) : soft((u - 0.72) / 0.28), g = this.foot({ ...F[i], air: off ? (far ? 4 : 0) : Math.max(far ? 0 : 6, F[i].pitch === undefined ? 0 : F[i].air) }, off ? this.rolled[i] : 40), to = less(g.A, Hj), GA = plus(Hj, unit(to), Math.min(most * 0.995, size(to))), R = between(way, g.R, w), bent = mix(-10, g.bend, w);
        q = own(i, { A: [mix(A[0], GA[0], w), mix(A[1], GA[1], w), mix(A[2], GA[2], w)], R, toe: mul(R, RX(bent)), bend: bent }, Hj); // (or where he wants them himself: a leap with one leg flung ahead)
      }
      const leg = () => {
        const d0 = less(q.A, Hj), d = Math.min(most, size(d0)), w = unit(d0), yw = (F[i].yaw * 0.62 + C.face * 0.38 + s * e('kn')) * D, /* (a leg of his own to place bends about the hips' own axle: hanging its knee looks ahead, flung ahead it looks up, left behind it looks down) */ fr3 = unit(cross(of(T.hips, [Math.cos(e('kn') * D), 0, -Math.sin(s * e('kn') * D)]), w)), lie = Math.max(Math.min(1, C[`ok${i}`]), soft((-C.tip - 30) / 30)), ahead3: V3 = [mix(Math.sin(yw), fr3[0], lie), mix(-0.25, fr3[1], lie), mix(Math.cos(yw), fr3[2], lie)], pole = unit(plus(ahead3, w, -dot(ahead3, w))), /* (a knee never locks: the last bit of a long leg is shared out over its bones, a fiftieth at most, else it snaps as it lets go) */ from = most * 0.95, soft1 = d > from ? from + (most - from) * (1 - Math.exp((from - d) / (most - from))) : d, a = (SIZE.thigh * d) / soft1, b = (SIZE.shin * d) / soft1, c = Math.min(1, (a * a + d * d - b * b) / (2 * a * d)), K = plus(plus(Hj, w, a * c), pole, a * Math.sqrt(Math.max(0, 1 - c * c)));
        const y1 = unit(less(K, Hj)), y2 = unit(less(q.A, K)), R1 = along(y1, pole), x: V3 = [R1[0], R1[3], R1[6]], z2 = cross(x, y2); return { K, R1, R2: [x[0], y2[0], z2[0], x[1], y2[1], z2[1], x[2], y2[2], z2[2]], knee: Math.acos(Math.max(-1, Math.min(1, dot(y1, y2)))) / D, y2, over: size(d0) / most };
      };
      let L = leg(); const front = (R: number[]): V3 => [R[2], R[5], R[8]], up = () => 90 - Math.acos(Math.max(-1, Math.min(1, dot([-L.y2[0], -L.y2[1], -L.y2[2]], front(q.R))))) / D;
      // (in the air the toes hang down as far as the ankle asks)
      if (hop?.air) { const x = up() - LIMIT.ankle[1] + 6; if (x > 0) { const R = mul(q.R, RX(-x)); q = { ...q, R, toe: mul(R, RX(10)) }; } }
      // (his shin leans over his foot only so far: then the heel leaves the floor)
      if (stands && F[i].air > 0.01) for (let k = 0; k < 5; k++) { const x = Math.max(0, up() - LIMIT.ankle[1] + 4) + Math.min(0, up() - LIMIT.ankle[0] - 4); if (!x) break; bend += x * 0.8; q = this.foot(F[i], F[i].roll + lift[i] + bend); L = leg(); }
      if (stands && F[i].air < 0.01) for (let k = 0; k < 7; k++) { const low = Math.min(0, up() - LIMIT.ankle[0] - 3), x = 1.5 * Math.log(1 + Math.exp((up() - LIMIT.ankle[1] + 0.5) / 1.5)) + (F[i].roll + lift[i] + bend > 0 ? Math.max(low, -(F[i].roll + lift[i] + bend)) : 0); if (!x) break; bend += x * 0.8; q = this.foot(F[i], F[i].roll + lift[i] + bend); L = leg(); }
      if (!hop?.air) this.rolled[i] = F[i].roll + lift[i] + bend;
      // (let go of the floor: from how it stood there, heel and all, over to where he holds it)
      if (stands && hung > 0.001) { q = own(i, q, Hj); L = leg(); }
      // (a foot in the air is held by its ankle too: it points and draws up only as far as an ankle goes)
      if (hung > 0.001 || hop?.air) for (let k = 0; k < 3; k++) { const a = up(), x = (Math.max(0, a - LIMIT.ankle[1] + 2) + Math.min(0, a - LIMIT.ankle[0] - 2)) * (hop?.air ? 1 : Math.min(1, hung * 4)); if (!x) break; { const R = mul(q.R, RX(-x)); q = { ...q, R, toe: mul(R, RX(q.bend)) }; } }
      set(`th${i}`, L.R1, Hj); set(`sn${i}`, L.R2, L.K); set(`ft${i}`, q.R, q.A); const ball = plus(q.A, of(q.R, [0, SIZE.ankle, SIZE.ball])), heel = plus(q.A, of(q.R, [0, SIZE.ankle, SIZE.heel])); set(`tt${i}`, q.toe, ball);
      places[`hip${i}`] = Hj; places[`knee${i}`] = L.K; places[`ankle${i}`] = q.A; const y1 = [L.R1[1], L.R1[4], L.R1[7]] as V3, Hf = of(back(T.hips), y1), floor3 = GROUND - (F[i].up ?? 0), high = floor3 - Math.max(ball[1], heel[1]);
      side.push({ raise: Math.acos(Math.max(-1, Math.min(1, u[1]))) / D, elbow: el, roll: fr, wrist: wf, tilt: wd, fingers: curls, hip: Math.atan2(Hf[2], Hf[1]) / D, knee: L.knee, ankle: up(), toes: q.bend, foot: hop?.air || F[i].air > 0 || (high > 0.8 && F[i].pitch === undefined) || hung > 0.3 ? 'air' : F[i].pitch !== undefined ? (this.rolled[i] > 8 ? 'ball' : this.rolled[i] < -9 ? 'heel' : 'flat') : heel[1] > GROUND - 0.8 ? (ball[1] > GROUND - 0.8 ? 'flat' : 'heel') : 'ball', free: hung > 0.001, mark: F[i].mark, held: Math.abs(C[`hold${i}`]) > 0.5 && !!this.holds?.(t)[i], sole: ball, heel, stretch: L.over });
      p[`kneebend${i}`] = soft((L.knee - 28) / 30); p[`kneeball${i}`] = soft((Math.abs(L.R2[7]) - 0.62) / 0.12); p[`hipbend${i}`] = soft((side[i].hip - 32) / 30); p[`elbowbend${i}`] = soft((el - 50) / 40);
      // ---- the shade under it
      const ground = show(RX(0), [mix(ball[0], heel[0], 0.4), floor3, mix(ball[2], heel[2], 0.4)]), k = Math.max(0.001, 1 - Math.max(0, high) * 0.034 - Math.min(1, Math.min(1, e('ok')) + (F[i].pitch === undefined ? 0 : 1)) * 0.999);
      // (no shade on the floor under a foot that hangs or stands on something: a costume draws that one itself)
      P[`sole${i}`] = mat([k, 0, 0, 0, k, 0, 0, 0, 1], [ground[9], ground[10] - 1, 0]);
    }
    // ---- his shirt: pressed together on the side he bends to, pulled from under an arm he lifts
    // (they start in his outline, so they are only there while his front looks at us)
    const front = soft((Math.cos((C.face + C.turn * 0.7) * D) - 0.66) / 0.2); for (const i of [0, 1]) { p[`waist${i}`] = front * (1 - soft((C.lean - C.tip - 16) / 14)) * soft(((i ? 1 : -1) * (C.side - C.list) - 9) / 14); p[`pull${i}`] = front * soft((side[i].raise - 96) / 22); }
    // (two feet close together: their shades do not lie on each other, that would be a dark spot between them)
    const gap = Math.abs(P.sole0[9] - P.sole1[9]), slim = Math.max(0.7, Math.min(1, gap / 56)); if (Math.abs(P.sole0[10] - P.sole1[10]) < 9) for (const m of [P.sole0, P.sole1]) m[0] *= slim;
    const high = Math.max(0, Math.min(...side.map((q) => GROUND - Math.max(q.sole[1], q.heel[1])))), k = Math.max(0.35, 1 - high * 0.009) * (1 - 0.999 * soft(((F[0].up ?? 0) + (F[1].up ?? 0)) / 60)) * (1 + 0.45 * soft((Math.abs(C.tip) - 30) / 40)), mid = show(RX(0), [(F[0].x + F[1].x) / 2, GROUND, (F[0].z + F[1].z) / 2]); P.floor = mat([k, 0, 0, 0, k, 0, 0, 0, 1], [mix(mid[9], hp[0], 0.4), mid[10], 0]);
    p.spin = -1; this.joints = { t: now, yaw: [F[0].yaw, F[1].yaw], side, places };
  }
  /** A foot standing at its place, its heel up by `roll` over its ball (below 0: its toes up over its heel): the ankle, its turn, its toes'. */
  private foot(f: Foot, roll: number): { A: V3; R: number[]; toe: number[]; bend: number } {
    const S = f.pitch ? mul(RY(f.yaw), RX(-f.pitch)) : RY(f.yaw), piv: V3 = [0, SIZE.ankle, roll > 0 ? SIZE.ball : SIZE.heel], at = plus([f.x, GROUND - (f.up ?? 0) - f.air, f.z], of(S, [0, 0, piv[2]])), R = mul(S, RX(-roll)), bend = roll > 0 ? Math.min(LIMIT.toes[1], roll) * (1 - 0.8 * soft(f.air / 6)) : 0;
    return { A: less(at, of(R, piv)), R, toe: mul(R, RX(bend)), bend };
  }
}

/** Each joint a little after the one above it, 1 to 2 drawings, as measured on official clips (`Play.lag`): the hips first, the fingers last. */
export const LAG: Record<string, number> = { px: 0, py: 0, list: 0, tip: 0, lean: 0.02, side: 0.03, turn: 0.03, ...Object.fromEntries([0, 1].flatMap((i) => ([['sg', 0.03], ['ax', 0.04], ['ay', 0.04], ['az', 0.04], ['el', 0.075], ['fr', 0.1], ['wf', 0.11], ['wd', 0.11], ['k#1', 0.13], ['k#2', 0.14], ['k#3', 0.15], ['k#4', 0.16], ['sp', 0.14], ['to', 0.14], ['tp', 0.14], ['tk', 0.15]] as [string, number][]).map(([k, v]) => [k.includes('#') ? k.replace('#', `${i}`) : `${k}${i}`, v]))) };

/** His positions one by one, before there is a scene: position n is there at n + 0.8 seconds. `feet`: where he stands in it. Give the plan to
 *  the body and the rest to `play`; look at them with `costume.mjs look ID OUT 0.8,1.8,2.8`. */
export function stills(L: { to: Pose; feet: Plan['feet'] }[]): { plan: Plan; open: number; loop: number; beats: { at: number; in: number; to: Pose }[] } {
  const steps = L.flatMap(({ feet }, n) => (n ? ([0, 1] as const).map((i): Step => ({ i, up: n + i * 0.12, down: n + 0.12 + i * 0.12, x: feet[i][0], z: feet[i][1], yaw: feet[i][2], high: 2, push: 0 })) : []));
  return { plan: { feet: L[0].feet, steps, open: L.length, loop: 2 }, open: L.length, loop: 2, beats: L.map(({ to }, n) => ({ at: n ? n : -2, in: 0.4, to })) };
}

// ---------- a walk from one place to another
export interface Stroll { /** The first step comes down at `at`, one every `each` seconds. */ at: number; each: number; /** From one foot to the other. */ stride: number; /** Which way he goes (-90 to the left of the picture). */ way: number; steps: number; /** Where his feet end: his right, his left (x, z, yaw); the last step only brings its foot beside the other. */ end: Plan['feet']; /** Which foot steps last. */ last?: 0 | 1; /** Which way his body looks as he goes (0 at us); how far his feet are apart. */ face: number; wide?: number; high?: number }
/** The steps of a walk (heel first, over the ball, off the toes: six tenths of the time on the floor, four in the air) and, for its moment, what the hips do: they go on evenly over the feet, sink into each foot that lands and rise over it. */
export function stroll(w: Stroll): { feet: Plan['feet']; steps: Step[]; done: number; hips(t: number): { x: number; z: number; py: number; face: number; go: number } } {
  const yaw = w.way, d = [Math.sin(yaw * D), Math.cos(yaw * D)], left = [d[1], -d[0]], half = (w.wide ?? 14) / 2, swing = w.each * 0.8, n = w.steps, last = w.last ?? 1, stop = w.end[1 - last], mid = [stop[0] + left[0] * (last ? half : -half), stop[1] + left[1] * (last ? half : -half)];
  // (his right is to the left of the picture when he looks at us)
  const spotOf = (k: number, i: 0 | 1): [number, number, number] => { const l = (n - 2 - k) * w.stride, s = i ? half : -half; return [mid[0] - d[0] * l + left[0] * s, mid[1] - d[1] * l + left[1] * s, yaw + (i ? 7 : -7)]; }, whose = (k: number) => (((n - 1 - k) % 2 === 0 ? last : 1 - last) as 0 | 1);
  const feet = [0, 1].map((i) => { const k = whose(-1) === i ? -1 : -2; return spotOf(k, i as 0 | 1); }) as Plan['feet'], steps: Step[] = [], land: { t: number; p: [number, number, number] }[] = [];
  for (let k = 0; k < n; k++) { const i = whose(k), p = k >= n - 2 ? w.end[i] : spotOf(k, i), down = w.at + k * w.each; steps.push({ i, up: down - swing, down, x: p[0], z: p[1], yaw: p[2], high: w.high ?? 7, roll: k === n - 1 ? -6 : -17 }); land.push({ t: down, p }); }
  // (at each landing the hips are half way between the two feet)
  const before = [feet[whose(-2)], feet[whose(-1)]], all = [...before, ...land.map((q) => q.p)], keys = all.slice(1).map((p, k) => ({ t: w.at + (k - 1) * w.each, x: (p[0] + all[k][0]) / 2, z: (p[1] + all[k][1]) / 2 })), done = w.at + (n - 1) * w.each; { const a = keys[keys.length - 2], b = keys[keys.length - 1]; b.t += w.each * 0.4; keys.splice(-1, 0, { t: a.t + w.each * 0.55, x: mix((a.x + b.x) / 2, stop[0], 0.55), z: mix((a.z + b.z) / 2, stop[1], 0.55) }); } // (he stops over the foot that holds him, then comes back between the two)
  const at = (t: number, c: 'x' | 'z') => {
    const m = keys.length; if (t <= keys[0].t) return keys[0][c] - ((keys[1][c] - keys[0][c]) * (keys[0].t - t)) / w.each; if (t >= keys[m - 1].t) return keys[m - 1][c];
    let k = 0; while (t > keys[k + 1].t) k++; const a = keys[k], b = keys[k + 1], h = b.t - a.t, u = (t - a.t) / h, slope = (j: number) => (j <= 0 ? (keys[1][c] - keys[0][c]) / (keys[1].t - keys[0].t) : j >= m - 1 ? 0 : (keys[j + 1][c] - keys[j - 1][c]) / (keys[j + 1].t - keys[j - 1].t)), u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * a[c] + (u3 - 2 * u2 + u) * h * slope(k) + (3 * u2 - 2 * u3) * b[c] + (u3 - u2) * h * slope(k + 1);
  };
  return { feet, steps, done, hips(t) { const go = 1 - soft((t - done + w.each * 0.9) / (w.each * 1.1)); let py = 0; for (const q of land) { const u = (t - q.t) / w.each; if (u > -0.05 && u < 1.6) py += (q.t === done ? 8 : 4.5) * (u < 0 ? 0 : (u / 0.3) ** 1.5 * Math.exp(1.5 - (1.5 * u) / 0.3)); } return { x: at(t, 'x'), z: at(t, 'z'), py, face: w.face * go, go }; } };
}
