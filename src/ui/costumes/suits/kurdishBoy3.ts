// The Kurdish boy, round two: his father's blue suit made small, and his father's turban, which nobody made small.
// Its shape in plain black: a mountain with a boy under it, and on the mountain a goat.
// His feeling: he has something on his head that somebody else wants to be on top of. The joke: the little mountain goat takes it
// for a mountain, and he is as good as one: he is climbed, he does not dare to move, he grows; and then he is only a boy again.
import { inside, line, mass, poly, rope, soften, type P2, type P3 } from '../../costume3d';
import { HEAD_D } from '../common';
import { HEAD, acting, deepLathe, mouthAt, type Art, type Costume, type Play, type Move, type Now, type Piece, type Pose } from '../kit/build';
import { Frame, bentTo, flat, joint, mul, soft, type Stance, type SuitPose } from '../kit/frame';
import { bareDeep, bareFace, clothCuff } from '../kit/parts';
import { cuffLine, elbowFolds, inkArm } from '../kit/stuff';
import { expR, mat, place, type Mat, type V3 } from '../../rig/skeleton';
import { reach, type Reach } from '../kit/real';
import { HANDS, type Shape } from '../kit/hand';
import { onFloor } from '../kit/steps';
import { EYELET, KNEE, LACE, LOOP_LONG, laceArt, loopArt, kneelAt, kneelBones, kneelLegs, sitAt, sitLegs, squatAt, squatBone, squatLegs } from './boyLegs';
import { goatPlays, goatShade, goatShadeBone, type GoatPart, type On, type Perch } from './boyGoat';
import { goatBones, goatPieces } from './goatKid';
import { BLUE, CHEST, CREAM, FELT, RED, SASH, SKIN, jacket, looseEnd, sash, sashEnd, shoe, shoeArt, trousers, vest, wound } from './kurdish2';

const STANCE: Stance<SuitPose> = { deg: 20, kid: true, pose: {
  still: true, xp: 'happy', post: { hip: -7, chest: 5, hips: 0.12, shoulders: -0.12 },
  arms: [{ s: [-42, 85, 0], e: [-86, 52, 14], h: [-84, 4, 40], hand: 'rest' }, { s: [42, 85, 0], e: [80, 111, -20], h: [82, 137, 16] }],
  legs: [[[-22, 138, 0], [-27, 168, 8], [-26, 199, 12]], [[22, 138, 0], [34, 168, 6], [40, 199, 4]]], feet: [{ yaw: 14 }, { yaw: 40 }],
  head: { turn: 4, tilt: 4, gaze: [0, 0] },
} };
const FRAME = new Frame(STANCE, [0], []), BODY0: Pose = { px: 0, py: 0, roll: 0, bend: 0, bend2: 0, tall: 1, press: 0, twist: 0, hr: 0, hy: 0, hp: 0, hx: 0, hh: 0, s0: 0, s1: 0 };
/** All of him in one pose: the trunk, his hands. */
const pose = (body: Pose, h0?: Reach, h1?: Reach): Pose => reach(FRAME, { ...BODY0, ...body } as Record<string, number>, [h0, h1]);
/** His father's turban, on him: how it is wound; its top is where the goat stands. */
const WOUND = { crown: [-101, [69, 46, 67], -5, 0], low: [-42, [70, 20, 68], -9, 1], one: [-60, [88, 25, 84], -7, 12], two: [-69, [88, 25, 84], -5, -11], top: [-94, [79, 22, 76], -8, 6] } as Parameters<typeof wound>[1];
const peak = (x: number) => -101 - 46 * Math.sqrt(Math.max(0, 1 - (x / 69) ** 2)) + 1, STANDS = { by: 'lg', is: 0 }, LEGS = { by: 'legs', is: 1 };
/** His cheeks, full of the breath he holds. */
const FULL = { by: 'full', d: (_p: V3, x: number, y: number): V3 => { const n = Math.exp(-(((y - 31) / 16) ** 2)); return [Math.sign(x) * 11 * n * soft((Math.abs(x) - 10) / 38), 0, 0]; } };
/** The line round his head: its own outline, a little larger, laid under it (nothing of his face is touched). */
const ringed = (face: string, by = 1.5) => `<defs><filter id="kb2ring" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="${by}"/><feGaussianBlur stdDeviation=".5"/><feComponentTransfer result="a"><feFuncA type="linear" slope="3" intercept="-1"/></feComponentTransfer><feFlood flood-color="${SKIN.ink}"/><feComposite operator="in" in2="a"/></filter></defs><g filter="url(#kb2ring)">${face}</g>`;
/** At his turban's edge: four fingers over the cloth, side by side, his thumb under it. */
const BRIM: Shape = { ...HANDS.on, tilt: 0, F: [[8.6, 17, 0.1, 6], [0, 20, 0.03, 6.2], [-8.8, 18.6, -0.05, 6], [-15.8, 13.6, -0.13, 5.2]], curl: 0.3, thumb: [[-11, 4], [-11, 13], [-12, 20], [-12, 27]], tw: [7, 5.6], press: 0.5 };
/** (all but his shoes come only once he stands up under it) */
const later = (list: Piece[]): Piece[] => list.map((p) => (p === HEAD || (p as Art).when ? p : { ...(p as Art), when: { by: 'seen', is: 1 } }));
/** From how far up a heel his foot is drawn standing on its toes. */
const TIP = 34;
/** How deep his turban is at a place of its drawing. */
const deepHat = (x: number, y: number) => 70 * (1 - (x / 104) ** 2 - ((y + 76) / 100) ** 2);
/** The end that hangs down behind his ear. */
const END: P3[] = [[-50, -44, -34], [-60, -28, -38], [-64, -10, -39], [-66, 6, -39], [-66, 22, -38]];

const O = 3.2, LOOP = 12.6, G = 183;
/** The opening: the mountain trots in on two little shoes with the goat on it, stops; the goat gets off to look at it; he comes up under it. */
const W = { stop: 1.05, off: 1.42, up: 2.24, home: 2.76 };
/** The round (seconds): his lace, the goat's three hops, he gets up under it, it turns round twice and he runs after his balance, it stamps, it
 *  demands, he obeys, it goes, he sits down with a bump, nose to nose, he laughs, a hoof on his shoulder (again), and it starts again. */
const T = { oh: O + 0.45, kneel: O + 1.05, one: O + 1.85, two: O + 2.85, three: O + 3.9, rise: O + 4.75, right: O + 5.3, left: O + 5.95, stamp: O + 6.65, demand: O + 7.05, obey: O + 7.55, leap: O + 8.35, bump: O + 8.9, lean: O + 9.4, pat: O + 9.85, laugh: O + 10.6, paw: O + 11.15, back: O + 11.8 };

// ---------- the goat
function spot({ P, F, C }: Now, [on, x, y = 0]: [On, number, number?]): P2 {
  if (on === 'floor') return [x, G + y];
  // (all of him is pressed down and drawn out against the floor, after his bones)
  const pressed = ([a, b]: ArrayLike<number> & Iterable<number>): V3 => [P.pelvis[9] + (a - P.pelvis[9]) * (1 + C.press * 0.7), G - C.up + (b - G + C.up) * (1 - C.press), 0];
  const hat = (u: number, v: number) => place(P.hat, F.rests.hat, [F.inHead([0, 0, 0])[0][0] + u, F.inHead([0, v, 0])[0][1], deepHat(u, v)]);
  if (on === 'knee') { const k = place(P.kneel, [0, 0, 0], [KNEE[0], KNEE[1], 0]); return [k[0] + x, k[1] + y]; }
  const at = pressed(on === 'top' ? hat(x, peak(x)) : place(P.upper1, F.rests.upper1, F.arms[1][0]));
  return on === 'top' ? [at[0], at[1] + y] : [at[0] + x, at[1] + y];
}
const PERCH: Perch[] = [
  // 0: on the floor beside him, looking up at it
  { way: -1, up: 4, neck: 24, head: 22, ears: [0.7, 0.7], tail: 10, eye: 'wide', body: [0, -45], hoof: [['floor', 116], ['floor', 108], ['floor', 144], ['floor', 137]] },
  // 1: up him: its hind legs on his knee, its front ones on his shoulder
  { way: -1, up: 44, arch: -6, neck: 6, head: -10, ears: [0.9, 0.9], tail: 30, eye: 'proud', body: [34, -34], hoof: [['shoulder', 36, -29], ['shoulder', 27, -30], ['knee', 15, 5], ['knee', -3, 3]] },
  // 2: at the very top, on its hind legs, for the view
  { way: 1, up: 66, arch: 4, neck: -20, head: 22, ears: [1, 1], tail: 30, eye: 'proud', body: [8, -48], hind: true, hoof: [['top', 56, -56], ['top', 50, -76], ['top', -6], ['top', 6]] },
  // 3: up there, all four on one spot, as if nobody were under it
  { way: -1, up: 0, arch: 8, neck: 12, head: 8, ears: [0.4, 0.4], tail: 20, eye: 'proud', body: [0, -47], hoof: [['top', -14], ['top', -21], ['top', 17], ['top', 10]] },
  // 4: beside him on the floor again, its nose at his
  { way: -1, up: 14, neck: 24, head: 12, ears: [0.9, 0.9], tail: 26, eye: 'open', body: [2, -48], hoof: [['floor', 132], ['floor', 124], ['floor', 160], ['floor', 152]] },
  // 5: on his knee, all four hooves on one round place, as they do on a rock; its back to him
  { way: 1, up: 3, arch: 8, neck: 16, head: 4, ears: [0.5, 0.5], tail: 20, eye: 'proud', body: [2, -46], hoof: [['knee', 17, 6], ['knee', 11, 3], ['knee', -10, 3], ['knee', -4, 1]] },
  // 6: where it lands, well away from him
  { way: 1, up: 2, neck: 14, head: 6, ears: [0.6, 0.6], tail: 20, eye: 'open', body: [0, -46], hoof: [['floor', 192], ['floor', 184], ['floor', 158], ['floor', 166]] },
  // 7: one hoof on his shoulder: again
  { way: -1, up: 20, neck: 18, head: 16, ears: [1, 1], tail: 34, eye: 'proud', body: [-14, -50], hind: true, hoof: [['shoulder', 52, -4], ['floor', 124], ['floor', 160], ['floor', 152]] },
];
const GOAT: GoatPart = {
  perch: PERCH, first: 3,
  hops: [
    { at: W.off, long: 0.36, to: 0, high: 62, tip: -16, hard: 0.9 },
    { at: T.one, long: 0.34, to: 5, high: 44, tip: 24 }, { at: T.two, long: 0.3, to: 1, high: 16, tip: 14, hard: 0.6 }, { at: T.three, long: 0.44, to: 3, high: 70, tip: 34, hard: 1.1 },
    { at: T.demand, long: 0.24, to: 2, hard: 0 }, { at: T.leap, long: 0.54, to: 6, high: 122, tip: -22, hard: 1.2 }, { at: T.lean - 0.12, long: 0.24, to: 4, high: 7, hard: 0.4 }, { at: T.paw, long: 0.24, to: 7 }, { at: T.back + 0.06, long: 0.26, to: 0 },
  ],
  airs: [
    // (off it: what is this thing? its head goes low, then all the way up)
    { at: W.off + 0.6, in: 0.12, neck: -20, head: -14, ears: [0.4, 0.6] }, { at: W.up - 0.02, in: 0.12, neck: 4, head: 6, ears: [0.5, 0.5], eye: 'wide' }, { at: W.home, in: 0.3 },
    { at: T.oh + 0.1, neck: -8, head: -12, ears: [0.3, -0.5] }, { at: T.kneel + 0.36, neck: -14, head: -8, ears: [0.4, 0.4], eye: 'open' }, { at: T.one - 0.02, in: 0.1 },
    { at: T.one + 0.44, neck: 9, head: 14, ears: [0.5, -0.3], eye: 'proud' }, { at: T.two - 0.2, in: 0.14 },
    { at: T.two + 0.42, neck: 10, head: 22, ears: [0.2, 0.3], eye: 'shut' }, { at: T.two + 0.64, neck: 6, head: 20, ears: [0.1, -0.3], eye: 'down' }, { at: T.three - 0.18, in: 0.14 },
    { at: T.stamp - 0.32, neck: -10, head: -18, eye: 'down' }, { at: T.stamp + 0.14, neck: 10, head: 16, eye: 'shut' }, { at: T.demand, in: 0.14 },
    { at: T.obey + 0.1, neck: 5, head: 8, ears: [0.1, 0.1], eye: 'proud' }, { at: T.obey + 0.5, neck: 2, head: 2, eye: 'glad' }, { at: T.leap - 0.1, in: 0.1, eye: 'wide' },
    { at: T.lean, in: 0.26, neck: -3, head: 1 }, { at: T.paw - 0.12, in: 0.14, neck: 2, head: 2, eye: 'open' }, { at: T.back + 0.1, in: 0.3 },
  ],
  turns: [W.stop + 0.12, W.off + 0.48, T.right - 0.12, T.left - 0.12], stamps: [T.stamp],
  wags: [[W.off + 0.36, W.off + 0.5], [T.one + 0.44, T.one + 0.78], [T.oh + 0.4, T.oh + 0.75], [T.obey + 0.35, T.obey + 0.8], [T.paw + 0.2, T.paw + 0.5]],
};

/** A foot up on its toes: his ankle is as high as the pose lifts it (y below 0), its toes stay on the floor. */
function tiptoe({ C, P, p, F }: Now, i: number): void {
  const on = C[`heel${i}`] > TIP; p[`tip${i}`] = on ? 1 : 0; if (on) P[`ball${i}`] = mat([1, 0, 0, 0, 1, 0, 0, 0, 1], [F.toe[i][0] + C[`x${i}`] + C.go, F.toe[i][1] - C.up, F.toe[i][2]]);
}
/** His turban is too big and too heavy to follow him at once: it stays behind when his head goes off, and goes on when it stops. */
const heavy = { t: -1, y: 0, r: 0, hy: 0, hr: 0, vy: 0, vr: 0 };
function lags(t: number, head: Mat): { y: number; r: number } {
  const h = heavy, y = head[10], r = (Math.atan2(head[3], head[0]) * 180) / Math.PI, dt = t - h.t;
  if (dt <= 0 || dt > 0.1 || t < W.up + 0.05) Object.assign(h, { y: 0, r: 0, vy: 0, vr: 0 });
  else { h.y += (h.hy - y) * 0.42; h.r += (h.hr - r) * 0.5; for (let n = Math.max(1, Math.round(dt * 240)), d = dt / n; n > 0; n--) { h.vy += (-330 * h.y - 17 * h.vy) * d; h.vr += (-260 * h.r - 14 * h.vr) * d; h.y += h.vy * d; h.r += h.vr * d; } }
  Object.assign(h, { t, hy: y, hr: r }); const most = (v: number, lo: number, hi: number) => (v > 0 ? hi * Math.tanh(v / hi) : -lo * Math.tanh(-v / lo));
  return { y: most(h.y, 13, 9), r: most(-h.r, 9, 9) };
}
/** How long after the bump his near knee comes up. */
const KNEE_IN = 0.24;
/** Which legs he has: 0 those he stands on, 1 on one knee, 2 sitting. Getting up he keeps the others until he is high enough for his own to reach the floor. */
function legsOf(t: number, C: Now['C']): number {
  const low = C.py > 17; return C.lg < -0.5 || (low && t > T.back && t < T.back + 0.5) ? 2 : C.lg > 0.5 || (low && t > T.rise && t < T.rise + 0.4) ? 1 : 0;
}
/** His hand never goes through the floor when he sinks: it stays on it, and his elbow gives. */
function handOnFloor({ P, C, F, L }: Now, i: number, above = 0): void {
  const [, e0, w0] = F.arms[i], l = Math.hypot(w0[0] - e0[0], w0[1] - e0[1]), tip = place(P[`hand${i}`], F.rests[`hand${i}`], [w0[0] + ((w0[0] - e0[0]) / l) * 24, w0[1] + ((w0[1] - e0[1]) / l) * 24, w0[2]]);
  const [S, e, w] = L[`arm${i}`], over = Math.max(tip[1] + 3, w[1] + 3) + 6 + above - (F.ground - C.up); if (over <= 0) return;
  const W: V3 = [w[0], w[1] - over, 0], far = (a: V3, b: V3) => Math.hypot(b[0] - a[0], b[1] - a[1]), E = joint(S, W, far(S, e), far(e, w), bentTo(S, e, w)), way = (a: V3, b: V3) => Math.atan2(b[1] - a[1], b[0] - a[0]);
  P[`hand${i}`] = mat(P[`hand${i}`].slice(0, 9), W); P[`fore${i}`] = mat(mul(expR([0, 0, way(E, W) - way(e, w)]), P[`fore${i}`].slice(0, 9)), W); P[`upper${i}`] = mat(mul(expR([0, 0, way(S, E) - way(S, e)]), P[`upper${i}`].slice(0, 9)), S); L[`arm${i}`] = [S, E, W];
}
/** His far hand holds the lace: it stays where it is on the shoe, whatever happens to the rest of him (`on`: how much). */
function keepsLace({ P, F, L }: Now, on: number, [x, y]: P2): void {
  if (on <= 0) return; const [S, e, w] = L.arm1, W: V3 = [w[0] + (x - w[0]) * on, w[1] + (y - w[1]) * on, 0], far = (a: V3, b: V3) => Math.hypot(b[0] - a[0], b[1] - a[1]), way = (a: V3, b: V3) => Math.atan2(b[1] - a[1], b[0] - a[0]), E = joint(S, W, Math.max(64, far(S, e)), Math.max(28, far(e, w)), bentTo([0, 0, 0], [60, 20, 0], [36, 54, 0])), R = F.arms[1];
  const to = (a: V3, b: V3, A: V3, B: V3) => expR([0, 0, way(a, b) - way(A, B)]); P.upper1 = mat(to(S, E, R[0], R[1]), S); P.fore1 = mat(to(E, W, R[1], R[2]), W); if (on > 0.5) P.hand1 = mat(expR([0, 0, 2.62 - way(R[1], R[2])]), W); L.arm1 = [S, E, W];
}
/** The two laces, from his shoe to his fingers; the near one he lets go of (`loose`: how far it has dropped) lies beside the shoe. */
const DROPPED: P2 = [54, 172];
function laces({ P, F, L }: Now, loose = 0): void {
  const HELD = [22, 26];
  const a = place(P.kneel, [0, 0, 0], [EYELET[0], EYELET[1], 0]);
  ([0, 1] as const).forEach((i) => { const [, e, w] = F.arms[i], l = Math.hypot(w[0] - e[0], w[1] - e[1]), b = place(P[`hand${i}`], F.rests[`hand${i}`], [w[0] + ((w[0] - e[0]) / l) * HELD[i], w[1] + ((w[1] - e[1]) / l) * HELD[i], w[2]]); if (!i) { b[0] += (DROPPED[0] - b[0]) * loose; b[1] += (DROPPED[1] - b[1]) * loose; } L[`lace${i}`] = Array.from({ length: 6 }, (_, j): V3 => { const u = j / 5; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 9 * Math.sin(Math.PI * u) * (1 - u), 0]; }); });
}
/** His waistcoat's shoulder, over an arm that reaches across him: its armhole, with the same worked border. */
const ARMHOLE = soften([[-17, 62], [-19, 76], [-27, 90], [-43, 101], [-66, 106]], 8);
const armCap = (vest: string) => inside(poly([...ARMHOLE, [-90, 104], [-90, 40], [-17, 40]]), vest) + line(poly(ARMHOLE, false), BLUE.ink!, 6.6) + line(poly(ARMHOLE, false), RED.c, 4);

/** A blink of his big eyes: his lids round, and lower at the outside (a straight edge across them looks cross); what he sees never above them. */
const blinking = (faces: Play['faces']): Play['faces'] => ({ ...faces, ...Object.fromEntries(Object.entries(faces).flatMap(([n, q]) => ([['half', [0.46, 0.7], { arch: 0.45 }], ['shut', [0.74, 0.82], { arch: -0.25, shut: true }]] as const).map(([way, lid, how]) => [`${n}/${way}`, { ...q, gaze: [q.gaze?.[0] ?? 0, Math.max(0.25, q.gaze?.[1] ?? 0)], act: { ...q.act, lids: { l: [...lid], r: [...lid], ...how } } }]))) as Play['faces'] });

// ---------- his poses
/** His lace is open: that foot comes up to be looked at. */
const LOOK: Pose = { ...pose({ px: -11, py: -1, tall: 1.03, roll: -7, bend: 4, bend2: 4, hr: 9, hy: 14, hp: -13, hh: 3 }, undefined, { at: [104, 92], z: 6, on: 'world', turn: -30 }), y1: -25, x1: 15, heel1: -16, hat: 5 };
/** On one knee, his lace in his hands. */
const KNEEL2: Pose = { ...pose({ px: -18, py: 26, roll: -1, bend: 5, bend2: 4, twist: 8, hr: -15, hy: 2, hx: -9, s1: 4 }, { at: [25, 146], z: 34, on: 'world', turn: 66 }), o1: 4, a1: 27, u1: 77, b1: 139, f1: 17, w1: 20, pin0: 0 };
/** The same, busy: his face down over it. */
const BUSY: Pose = { ...KNEEL2, roll: 2, bend: 10, bend2: 7, hr: -2, hy: 8, hp: -9, hx: -2, hh: 5, s1: 0, a1: 13 };
/** Something is on his knee: he goes back from it, his near hand up and open. */
const START: Pose = { ...KNEEL2, ...pose({ px: -14, py: 26, roll: -10, bend: -3, bend2: -2, twist: 4, hr: -3, hy: 8, hx: -4, hh: -3, s1: -4 }, { at: [-98, 78], z: 12, on: 'world', turn: -116, elbow: [0.6, 1, 0] }) };
/** (his hand on its way there: high, before his chest) */
const THROUGH: Pose = (({ a0, u0, b0, f0, w0 }) => ({ a0, u0, b0, f0, w0 }))(pose({ px: -10, py: 27, bend: 5 }, { at: [-34, 96], z: 40, on: 'world', turn: -60 }) as Record<string, number>);
/** And on his shoulder: that side gives way, his head goes off to the other, his arm out for balance. */
const BENT: Pose = { ...KNEEL2, ...pose({ px: -18, py: 28, roll: 4, bend: 3, bend2: 1, twist: 4, hr: -16, hy: 4, hx: -8, hh: 1, s1: 7 }, { at: [-104, 138], z: 10, on: 'world', turn: -168, elbow: [0.6, 0.6, 0] }) };
/** All of it on his head: he is half as high, a hand up to hold his turban. */
const UNDER: Pose = { ...KNEEL2, ...pose({ px: -10, py: 35, press: 0.04, roll: 2, bend: 5, bend2: 2, hr: -4, hx: -4, hh: 6, s0: -9, s1: -9 }), a0: 176, b0: 226, pin0: 1 };
/** Up, stiff as a post, his cheeks full. */
const POST: Pose = { ...pose({ py: -4, tall: 1.07, hr: -4, hh: -3, s0: 4, s1: 4, x0: 7, x1: -8 }, { at: [-86, 108], z: 16, on: 'world', turn: -62, elbow: [0.1, 0.1, 1] }, { at: [84, 106], z: 10, on: 'world', turn: -76, elbow: [0.1, 0.1, 1] }), o1: 0, pin0: 0 };
/** It turns round up there: he has to go after it, to the right on one foot. */
const RIGHT: Pose = { ...pose({ px: 40, py: 1, tall: 1.04, roll: 9, bend: 5, hr: -11, hh: 0 }, { at: [-74, 26], z: 12, on: 'world', turn: -120, elbow: [0.6, 1, 0.2] }, { at: [128, 122], z: 10, on: 'world', turn: -10, elbow: [0.4, 0.6, 0.4] }), x1: 46, x0: -2, y0: -24, heel0: 20, y1: 0, heel1: 0, pin0: 0 };
/** And back: to the left on the other. */
const LEFT: Pose = { ...pose({ px: -36, py: 1, tall: 1.04, roll: -13, bend: -3, hr: 9, hh: 0 }, { at: [-128, 118], z: 12, on: 'world', turn: -170, elbow: [0.4, 0.6, 0.4] }, { at: [76, 24], z: 10, on: 'world', turn: -60, elbow: [0.6, 1, 0.2] }), x0: -42, x1: -6, y1: -28, heel1: 20, y0: 0, heel0: 0, pin0: 0 };
/** It stamps its bed flat: he is down under it, his feet wide, his hands on his knees. */
const SQUAT: Pose = { ...pose({ py: 27, tall: 0.96, press: 0.04, bend: 4, hr: 0, hh: 8, s0: -8, s1: -8 }, { at: [-72, 140], z: 30, on: 'world', turn: -182, elbow: [1, -0.2, 0], way: [0, -1] }, { at: [84, 140], z: 24, on: 'world', turn: 6, elbow: [1, -0.2, 0] }), x0: -16, x1: 14, y0: 0, y1: 0, heel0: 0, heel1: 0, pin0: 0 };
/** As high as he goes. */
const PEAK: Pose = { ...pose({ px: 2, py: -21, tall: 1.13, press: -0.03, roll: 1, bend: -3, bend2: -3, hr: -4, hp: 14, hh: -6, s0: -8, s1: -8, x0: 8, x1: -6 }, { at: [-104, -38], z: 10, on: 'world' }, { at: [100, -34], z: 10, on: 'world' }), heel0: 56, heel1: 56, y0: -15, y1: -15, pin0: 0 };
/** Sat down, one knee up under his hand, his nose at the goat's. */
const SAT: Pose = { ...pose({ px: -6, py: 45, roll: 12, bend: 9, bend2: 6, hr: 2, hy: 14, hp: 2, hh: 6 }, { at: [-56, 116], z: 34, on: 'world', turn: -190, elbow: [1, -0.4, 0], way: [0, -1] }, { at: [78, 150], z: 14, on: 'world', turn: -66, elbow: [0.6, 0.2, 0.4] }), pin0: 0 };
/** Sat back a little, before he leans over to it. */
const BACK: Pose = { ...pose({ px: -12, py: 45, roll: -3, bend: -2, bend2: 2, hr: -5, hy: 4, hp: -2, hh: 5, s0: -6, s1: -6 }, { at: [-62, 142], z: 12, on: 'world', turn: -176, elbow: [1, 0.1, 0], way: [0, -1] }, { at: [72, 150], z: 14, on: 'world', turn: -66, elbow: [0.6, 0.2, 0.4] }), pin0: 0 };
/** Then his hand is on the knee he has drawn up. */
const HELD: Pose = { ...pose({ px: -12, py: 45, roll: -3, bend: -2, bend2: 2, hr: -5, hy: 4, hp: -2, hh: 5, s0: -6, s1: -6 }, { at: [-64, 118], z: 34, on: 'world', turn: -190, elbow: [1, -1, 0.4], way: [0, -1] }, { at: [72, 150], z: 14, on: 'world', turn: -66, elbow: [0.6, 0.2, 0.4] }), pin0: 0 };
/** He throws himself back and laughs, his hand on the floor behind him. */
const LAUGH: Pose = { ...pose({ px: -16, py: 45, roll: -16, bend: -7, bend2: -4, hr: -10, hy: 2, hp: 12, hh: -2, s0: 2, s1: -4 }, { at: [-130, 142], z: 6, on: 'world', turn: -160, elbow: [0.4, 0.8, 0] }, { at: [74, 104], z: 14, on: 'world', turn: -60, elbow: [0.6, 0.6, 0.2] }), pin0: 0 };

/** Where on its back his hand lies (as the goat is drawn), and his four fingers over it, seen from the front: they come over from behind. */
const PAT: V3 = [2, -91, 0];
const FINGERS = (() => { const K = 0.8, f = ([[-13, 0.3, 11], [-4.4, 0.1, 13.5], [4.4, -0.08, 13], [12.4, -0.26, 10.5]] as const).map(([x, a, l]) => rope([0, 0.35, 0.7, 1].map((u): P2 => [(x - Math.sin(a) * l * u) * K, (-5 + (l + 3) * u) * K]), [5.6, 5.5, 5.1, 4.6].map((w) => w * K))); return mass(f, SKIN, { dx: -1, dy: -2.4 }); })();

const beats: Move[] = [
  // up under it, and it is on his head: both hands to it, pushed home
  { at: W.up - 0.2, in: 0.05, feel: 'soft', to: { py: 20, tall: 0.84, press: 0.2, hh: 14, a0: 176, b0: 226, a1: 30, b1: -20 } },
  { at: W.up, in: 0.16, feel: 'pop', to: { py: -5, press: 0, hh: 0, tall: 1.07, a0: 176, b0: 206, a1: 4, b1: -26, heel0: 18, heel1: 18, s0: -4, s1: -4 } },
  { at: W.up + 0.17, in: 0.13, feel: 'soft', to: { py: 5, tall: 0.98, press: 0.03, heel0: 0, heel1: 0, roll: -4, hr: -9, bend: -2, hat: 12, pin0: 1 } },
  { at: W.home - 0.12, in: 0.12, feel: 'pop', to: { hat: -4, hatr: -3, py: -4, press: -0.02, tall: 1.05, bend: -4, bend2: -3, hr: -6, hp: 6, hh: -3, s0: -10, heel0: 10, heel1: 10 } },
  { at: W.home + 0.1, in: 0.34, feel: 'pop', to: 'rest', lag: { hat: 0.04, hatr: 0.08 } },
  // his lace
  { at: T.oh, in: 0.24, feel: 'pop', to: LOOK, lag: { hat: 0.05, hr: 0, hp: 0 } },
  { at: T.kneel - 0.14, in: 0.16, feel: 'soft', to: { py: -6, tall: 1.04, pin0: 0, s0: -4, s1: -4, a1: 24, b1: 112, f1: 24 } },
  { at: T.kneel, in: 0.32, feel: 'pop', to: { ...BUSY, y1: 0, x1: 0, heel1: 0, hat: 3, hatr: 3 }, lag: { hr: 0.05, hp: 0.05 } }, { at: T.kneel + 0.13, in: 0.02, feel: 'soft', to: { lg: 1 } },
  // one: something is on his knee. He does not breathe any more
  { at: T.one + 0.16, in: 0.14, feel: 'pop', to: { roll: -2, hr: -11, hx: -9, hp: -2, hy: 4 } }, { at: T.one + 0.33, in: 0.07, feel: 'soft', to: { ...THROUGH, py: 33, press: 0.03, hh: 7 } },
  { at: T.one + 0.4, in: 0.2, feel: 'pop', to: { ...START, press: 0, full: 0.7, life: 0, hatr: 0, hat: 0 }, lag: { a0: 0, b0: 0.03, w0: 0.08 } },
  // two: and on his shoulder, which gives way
  { at: T.two + 0.27, in: 0.09, feel: 'soft', to: { ...BENT, py: 34, s1: 14, full: 0.8 } },
  { at: T.two + 0.38, in: 0.24, feel: 'pop', to: { ...BENT, full: 0.8, life: 0 } },
  // three: it pushes off, he comes up; then all of it is on his head
  { at: T.three - 0.16, in: 0.12, feel: 'soft', to: { s1: 14, roll: 12, py: 33 } },
  { at: T.three + 0.02, in: 0.2, feel: 'pop', to: { s1: -4, roll: -4, py: 24, hr: -6, hp: 4, hh: -2, pin0: 1, a0: 176, b0: 206 } },
  { at: T.three + 0.42, in: 0.07, feel: 'soft', to: { ...UNDER, py: 39, press: 0.08, hh: 15, hp: -7, hat: 11, hats: 0.2, bend: 9, full: 1 } },
  { at: T.three + 0.5, in: 0.2, feel: 'pop', to: { ...UNDER, hp: 2, hats: 0, hat: 8 } },
  // so he gets up under it, very carefully and very straight
  { at: T.rise, in: 0.3, feel: 'pop', to: { ...POST, full: 1, life: 0, hat: 4, hatr: 0 }, lag: { a0: 0, a1: 0, b0: 0.07, b1: 0.05, w0: 0.14, w1: 0.12, x0: 0, x1: 0 } }, { at: T.rise + 0.1, in: 0.02, feel: 'soft', to: { lg: 0 } },
  // it turns round, and he runs after his balance: one way, the other way
  { at: T.right, in: 0.2, feel: 'pop', to: { ...RIGHT, hatr: 7 }, lag: { a0: 0, a1: 0, b0: 0.03, b1: 0.04, w0: 0.06, w1: 0.06, y0: 0, y1: 0, x0: 0, x1: 0, hatr: 0.03 } },
  { at: T.left - 0.1, in: 0.1, feel: 'soft', to: { px: 6, py: 6, roll: 2, x0: -14, y0: 0, heel0: 0, hatr: 2 } },
  { at: T.left, in: 0.2, feel: 'pop', to: { ...LEFT, hatr: -7 }, lag: { a0: 0, a1: 0, b0: 0.04, b1: 0.03, w0: 0.06, w1: 0.06, y0: 0, y1: 0, x0: 0, x1: 0, hatr: 0.03 } },
  // it makes its bed, and he is down under it
  { at: T.stamp - 0.14, in: 0.14, feel: 'soft', to: { px: -4, py: 4, roll: -2, bend: 0, hr: 0, x0: -16, x1: 14, y1: -4, heel1: 0, hatr: 0 } },
  { at: T.stamp, in: 0.08, feel: 'soft', to: { ...SQUAT, py: 27, press: 0.05, hats: 0.3, hat: 9, hh: 15, hp: -5 } },
  { at: T.stamp + 0.09, in: 0.24, feel: 'pop', to: { ...SQUAT, hats: 0, hat: 8, hatr: 0 } },
  // it stands up. Higher
  { at: T.demand + 0.14, in: 0.16, feel: 'pop', to: { hp: 6, hh: 2, hat: 3 } },
  { at: T.obey - 0.15, in: 0.13, feel: 'soft', to: { py: 29, press: 0.05, hh: 10, hp: 4, hat: 4, bend: 9 } },
  { at: T.obey, in: 0.17, feel: 'pop', to: { ...PEAK, full: 0.55, hat: 0, hatr: 0 }, lag: { a0: 0, a1: 0, b0: 0.04, b1: 0.04, w0: 0.08, w1: 0.08, x0: 0, x1: 0, hp: 0.05 } },
  // gone: and all of his breath with it
  { at: T.leap - 0.04, in: 0.08, feel: 'soft', to: { py: -26, hh: 5, hp: 2, tall: 1.12, hat: 9 } },
  { at: T.leap + 0.1, in: 0.2, feel: 'soft', to: { full: 0, roll: -7, bend: -6, bend2: -5, px: -6, hr: 5, hp: 8, a0: 168, b0: 214, a1: 6, b1: -34, tall: 1.06 } },
  { at: T.leap + 0.24, in: 0.3, feel: 'drift', to: { py: 46, heel0: 0, heel1: 0, y0: 0, y1: 0, px: -10 } }, { at: T.leap + 0.36, in: 0.02, feel: 'soft', to: { lg: -1 } },
  { at: T.bump, in: 0.07, feel: 'soft', to: { ...BACK, py: 54, tall: 0.93, press: 0.09, hh: 14, hp: -10, hats: 0.18, hat: 4, x0: 0, x1: 0, s0: -13, s1: -13 }, lag: { hat: 0, hats: 0.03, hp: 0.02 } },
  { at: T.bump + 0.09, in: 0.24, feel: 'pop', to: { ...BACK, hats: 0 } }, { at: T.bump + 0.16, in: 0.12, feel: 'pop', to: { hat: 13, hatr: -33 } }, { at: T.bump + KNEE_IN - 0.02, in: 0.16, feel: 'soft', to: { a0: HELD.a0, b0: HELD.b0, w0: HELD.w0, u0: HELD.u0, f0: HELD.f0 } as Pose },
  // nose to nose, and both keep still
  { at: T.lean, in: 0.34, feel: 'pop', to: { ...SAT }, lag: { hy: 0, hr: 0.05, a0: 0.05, a1: 0.05 } },
  // and his hand goes round behind it, and lies on its back
  { at: T.pat, in: 0.3, feel: 'soft', to: { pin1: 1, s1: -3, hr: 5 } },
  // it tickles: he throws himself back and laughs
  { at: T.laugh - 0.08, in: 0.08, feel: 'soft', to: { pin1: 0, roll: 15, bend: 11, hh: 9 } },
  { at: T.laugh, in: 0.24, feel: 'pop', to: { ...LAUGH, hat: 9, hatr: -12 }, lag: { a0: 0, a1: 0, hr: 0.03, hp: 0.05, hat: 0.05, hatr: 0.07 } },
  // a hoof on his shoulder: again
  { at: T.paw + 0.1, in: 0.2, feel: 'pop', to: { ...BACK, s1: 9, roll: 11, bend: 5, hatr: -22, hat: 9, hr: 6, hp: 5, hh: 3 } },
  { at: T.back, in: 0.12, feel: 'soft', to: { py: 50, press: 0.03, roll: 4, bend: 11, hat: 6 } }, { at: T.back + 0.22, in: 0.02, feel: 'soft', to: { lg: 0 } },
  { at: T.back + 0.12, in: 0.34, feel: 'pop', to: 'rest', lag: { hat: 0.06, hatr: 0.06, pin0: 0.2, life: 0 } },
];

export const kurdishBoy3: Costume = {
  id: 'kurdishBoy3', who: { body: 2, skin: 2, hair: 1, head: 0, beard: 0 }, stance: STANCE, heads: [0, 30], swaps: [15],
  chains(F) {
    const [[x, y]] = F.body(SASH.pt(50, 124, 3)), hang = (dx: number, len: number, lean: number): V3[] => [0, 0.25, 0.5, 0.75, 1].map((t) => [x + dx + lean * t * t, y + 3 + len * t, 0]);
    return {
      end: { on: 'hat', s: { pts: F.inHead(...END).map(flat), firm: [18, 12], keep: 0.4, most: 0.7, weight: 420, broad: true } },
      endA: { on: 'waist', s: { pts: hang(6, 30, 9), firm: [16, 9], keep: 0.32, most: 0.5, weight: 400, broad: true } },
      bags: { on: 'pelvis', swing: 'bags', s: { pts: F.body([0, 132, 30], [0, 172, 30]).map(flat), firm: [16, 16], keep: 0.24, most: 0.5, weight: 200 } },
    };
  },
  own: (F) => ({ hat: { on: 'head', at: F.inHead([0, -54, 0])[0] }, ...goatBones(), ...goatShadeBone, ...kneelBones, ...squatBone, pat: { on: 'world', at: [0, 0, 0] } }),
  body(f, F, k) {
    const v = F.view, t = trousers(k), [[kx, ky]] = F.body(SASH.pt(50, 124, 3)), dS = deepLathe(SASH, v), W: [number, number, number] = [18.5, 17, 15];
    const bend = (i: 0 | 1): 1 | -1 => { const [a, e, w] = F.arms[i]; return (e[0] - a[0]) * (w[1] - e[1]) - (e[1] - a[1]) * (w[0] - e[0]) > 0 ? 1 : -1; };
    // (an arm lies behind his waistcoat; on one knee it is drawn once more from above the elbow, over the leg it reaches across)
    const over = (is: 0 | 1, i: 0 | 1, L: (Piece | Art)[]): Piece[] => i ? L as Piece[] : L.map((p) => { const a = p as Art, by = { by: 'near', is }; return { ...a, name: is ? `${a.name}up` : a.name, when: a.when ? { ...a.when, and: by } : by } as Piece; });
    // (sitting, all of it is behind the waistcoat, and from the elbow on once more over his knee: a short piece in the light, a shade would begin at its cut)
    const sleeve = (i: 0 | 1, name = '', when?: Art['when'], from?: number): Piece[] => [...inkArm(k, i, W, BLUE, { name: `ink${i}${name}`, when, from }), k.arm(i, W, from ? { ...BLUE, op: 0 } : BLUE, { name: `arm${i}${name}`, when, from, band: [2.4, 10] })];
    // (up at his turban his hand and its cuff lie before it)
    const brim = (L: Art[]): Piece[] => L.map((a) => ({ ...a, name: `${a.name}on`, when: a.when ? { ...a.when, and: { by: 'brim', is: 1 } } : { by: 'brim', is: 1 } }));
    const cuff = (i: 0 | 1) => clothCuff(k, i, { tone: CREAM, trim: RED.c, w: [13.4, 16.6], long: 10, band: { tone: RED, w: 16, long: 6.5 } }) as Art;
    const arm = (i: 0 | 1, is: 0 | 1 = 0): Piece[] => [...(i ? k.hand(1, { side: 1, tone: SKIN }).map((a) => ({ ...a, when: { ...a.when!, and: { by: 'over', is: 0 } } })) : over(is, 0, k.hand(0, { side: 1, tone: SKIN }))), ...(i ? sleeve(1) : is ? [...sleeve(0, 'up', { by: 'reach', is: 1 }), ...sleeve(0, 'low', { by: 'reach', is: 2 }, 0.9)] : sleeve(0, '', { by: 'slung', is: 0 })), ...over(is, i, [{ ...elbowFolds(k, i, 13, BLUE.ink!, bend(i)) as Art, ...(is ? { when: { by: 'reach', is: 1 } } : i ? { when: { by: 'over', is: 0 } } : {}) }, ...cuffLine(k, i, 13, BLUE) as Art[], cuff(i)])];
    const down = kneelLegs(k, F, { by: 'lg', is: 1 }, false), up = (...L: Piece[]): Piece[] => L.map((p) => ({ ...(p as Art), when: (p as Art).name.startsWith('leg') ? { ...LEGS, and: { by: 'deep', is: 0 } } : LEGS }));
    // (his foot: flat, or up on its toes)
    const foot = (i: 0 | 1): Piece[] => { const by = `tip${i}`, H = F.pose; return [{ ...(shoe(k, i) as Art), when: { ...STANDS, and: { by, is: 0 } } }, ...(k.still ? [] : [{ name: by, svg: shoeArt(v, H.legs[i][2], (i ? 1 : -1) * (H.feet?.[i].yaw ?? 10), F.stance.ball ?? 17, RED.c, true), on: `ball${i}`, cell: 9, when: { ...STANDS, and: { by, is: 1 } } } as Art])]; };
    return [...k.floor({ rx: 88 }), ...(k.still ? [] : [goatShade]), ...later([ ...(k.still ? [] : [k.hang('end', looseEnd(END.map((p) => F.home.at(p)), [16, 25]), { cell: 6, placed: true })]), ...arm(1), ...arm(0), ...(k.still ? [] : [squatLegs(k, { by: 'deep', is: 1 })]), ...foot(t.far), ...up(t.leg(t.far), t.cuff(t.far)), ...foot(t.near), ...up(t.leg(t.near), t.cuff(t.near)), ...(k.still ? [] : down.back),
      { name: 'jacket', svg: jacket(k, f), on: (p) => F.trunk(p[1]), deep: deepLathe(CHEST, v), morph: [k.breath()], cell: 8 },
      { name: 'vest', svg: vest(k, f), on: (p) => F.trunk(p[1]), deep: deepLathe(FELT, v), morph: [k.breath()], cell: 8 },
      { name: 'sash', svg: sash(k), on: (p) => F.trunk(p[1]), deep: dS, morph: [k.breath(0.02)], cell: 9 },
      ...(k.still ? [] : [k.hang('endA', sashEnd([[kx + 6, ky + 3], [kx + 15, ky + 33]], [5, 11]), { when: { by: 'sat', is: 0, and: { by: 'lg', is: 0 } } }), ...sitLegs(F, { by: 'lg', is: 2 }), ...down.foot, k.ribbon('lace1', laceArt(), { long: LACE, wide: 7, n: 6, cols: 16, when: { by: 'tie', is: 1 }, always: true }), ...k.hand(1, { side: -1, k: 0.86, tone: SKIN }).map((a) => ({ ...a, name: `${a.name}up`, when: { ...a.when!, and: { by: 'over', is: 1 } } })), { ...cuff(1), name: 'cuff1up', when: { by: 'over', is: 1 } }, ...down.front, { name: 'sashup', svg: sash(k), on: (p: number[]) => F.trunk(p[1]), deep: dS, morph: [k.breath(0.02)], cell: 9, when: { by: 'lg', is: 1 } } as Art, k.ribbon('lace0', loopArt(), { long: LOOP_LONG, wide: 20, n: 6, cols: 16, when: { by: 'tie', is: 1 }, always: true }), ...arm(0, 1), { name: 'cap', svg: armCap(vest(k, f)), on: (p: number[]) => F.trunk(p[1]), deep: deepLathe(FELT, v), morph: [k.breath()], cell: 8, when: { by: 'reach', is: 1 } } as Art]),
      HEAD, ...(k.still ? [] : brim([clothCuff(k, 0, { tone: CREAM, trim: RED.c, w: [13.4, 16.6], long: 10, band: { tone: RED, w: 16, long: 6.5 } }) as Art, ...k.hand(0, { side: -1, tone: SKIN, shapes: { on: BRIM } })]))]), ...(k.still ? [] : [...goatPieces(), { name: 'fingers', svg: FINGERS, on: 'pat', cell: 5, placed: true, when: { by: 'pat', is: 1 } } as Art]),
    ];
  },
  head(f, v, k) {
    const q = wound(v, WOUND, 1.3);
    return [
      { name: 'faceInk', svg: ringed(bareFace(f, v, { xp: 'happy', gaze: [0, 0] })), deep: bareDeep(v), on: 'head', cell: 6, morph: [...acting(mouthAt(v.deg)), FULL], when: { by: 'seen', is: 1 } },
      { name: 'face', svg: (s) => bareFace(f, v, s), deep: bareDeep(v), on: 'head', cell: 6, morph: [...acting(mouthAt(v.deg)), FULL] },
      { name: 'shade', svg: `<g opacity=".3">${inside(HEAD_D, `<g transform="translate(3 9)">${q.edge}</g>`)}</g>`, deep: bareDeep(v), on: 'head', cell: 14, when: { by: 'seen', is: 1 } },
      { name: 'hat', svg: q.back, deep: deepHat, on: 'hat', cell: 14 },
    ] as Art[];
  },
  play: {
    open: O, loop: LOOP, base: { hat: 0, hatr: 0, hats: 0, lg: 0, full: 0, pin0: 1, pin1: 0 }, beats, lag: { hat: 0, hatr: 0.03, hats: 0, lg: 0, full: 0.03 }, breaths: 4, pins: [{ on: 'hat', at: [-68, -14, 0], grip: 17 }, { on: 'pat', at: [0, 0, 0], grip: 17 }],
    faces: blinking({
      warm: { xp: 'happy', gaze: [0.7, 0.1], act: { mouth: 'smile' } }, mine: { xp: 'happy', gaze: [0, -1], act: { mouth: 'smile' } }, lace: { xp: 'happy', gaze: [0.5, 1], act: { mouth: 'oh' } }, busy: { xp: 'happy', gaze: [0.35, 1], act: { mouth: 'side' } },
      press: { xp: 'happy', gaze: [0, 0], act: { mouth: 'flat', lids: { l: [0.86, 0.86], r: [0.86, 0.86], shut: true, tight: 'hard' } } },
      knee: { xp: 'happy', gaze: [1, 0.35], act: { mouth: 'flat' } }, side: { xp: 'happy', gaze: [1, -0.25], act: { mouth: 'flat' } }, ow: { xp: 'happy', gaze: [0, 0], act: { mouth: 'grit', lids: { l: [0.86, 0.86], r: [0.86, 0.86], shut: true, tight: 'hard' } } }, rock: { xp: 'happy', gaze: [0, -0.72], act: { mouth: 'flat' } },
      still: { xp: 'happy', gaze: [0.75, 0], act: { mouth: 'flat' } }, up: { xp: 'happy', gaze: [0.1, -1], act: { mouth: 'grin' } }, blow: { xp: 'happy', gaze: [0.8, 0.5], act: { mouth: 'blow' } }, nose: { xp: 'happy', gaze: [0.8, 0.1], act: { mouth: 'smile' } }, hoof: { xp: 'happy', gaze: [0.55, 1], act: { mouth: 'flat' } }, laugh: { xp: 'laugh' }, after: { xp: 'happy', gaze: [0.9, -0.72], act: { mouth: 'grit' } }, other: { xp: 'happy', gaze: [-0.9, -0.72], act: { mouth: 'oh' } }, again: { xp: 'happy', gaze: [0.2, -1], act: { mouth: 'oh' } },
    }),
    mood: [[0, 'warm'], [W.up, 'ow'], [W.up + 0.24, 'mine/half'], [W.up + 0.28, 'mine'], [O - 0.24, 'warm/half'], [O - 0.2, 'warm'], [T.oh - 0.02, 'warm/half'], [T.oh + 0.03, 'lace'], [T.kneel + 0.04, 'lace/half'], [T.kneel + 0.08, 'busy'], [T.one + 0.35, 'busy/half'], [T.one + 0.39, 'knee'], [T.one + 0.74, 'knee/shut'], [T.one + 0.79, 'knee'],
      [T.two + 0.3, 'side/shut'], [T.two + 0.36, 'side'], [T.two + 0.78, 'side/shut'], [T.two + 0.83, 'side'], [T.three + 0.1, 'rock'], [T.three + 0.42, 'press'], [T.three + 0.58, 'rock/half'], [T.three + 0.62, 'rock'], [T.rise + 0.28, 'still'], [T.right - 0.08, 'after'], [T.left - 0.1, 'other'], [T.stamp - 0.14, 'rock'], [T.stamp - 0.01, 'press'], [T.stamp + 0.13, 'rock/half'], [T.stamp + 0.17, 'rock'],
      [T.obey - 0.02, 'up'], [T.leap + 0.08, 'blow'], [T.bump, 'ow'], [T.bump + 0.16, 'still/half'], [T.bump + 0.22, 'still'], [T.lean + 0.02, 'nose/shut'], [T.lean + 0.08, 'nose'], [T.laugh, 'laugh'], [T.paw + 0.14, 'hoof'], [T.paw + 0.36, 'again/shut'], [T.paw + 0.41, 'again'], [T.back + 0.12, 'mine/shut'], [T.back + 0.18, 'mine'], [T.back + 0.66, 'warm/half'], [T.back + 0.7, 'warm']],
    hands: [[[0, 'on'], [T.kneel - 0.1, 'half'], [T.kneel + 0.06, 'fist'], [T.one + 0.36, 'open'], [T.two + 0.3, 'half'], [T.three + 0.1, 'on'], [T.rise, 'half'], [T.rise + 0.1, 'flat'], [T.right, 'open'], [T.stamp - 0.06, 'half'], [T.obey - 0.04, 'open'], [T.bump + 0.02, 'open'], [T.lean + 0.1, 'half'], [T.laugh, 'open'], [T.back + 0.2, 'on']], [[0, 'loose'], [W.up, 'open'], [W.home + 0.1, 'half'], [W.home + 0.2, 'loose'], [T.oh, 'open'], [T.kneel + 0.06, 'fist'], [T.rise, 'half'], [T.rise + 0.1, 'flat'], [T.right, 'open'], [T.stamp - 0.06, 'half'], [T.obey - 0.04, 'open'], [T.bump + 0.02, 'open'], [T.back + 0.06, 'half'], [T.back + 0.2, 'loose']]],
    play({ t, C, beats }) {
      // the mountain on its two shoes
      if (t < W.up) { const go = 300 * (1 - Math.min(1, t / W.stop)) ** 1.25, on = soft((W.stop - t) / 0.1); C.go = go * 1.15; for (const i of [0, 1] as const) { const p = t * 7.4 * Math.PI * 2 + i * Math.PI; C[`x${i}`] = -11 * Math.cos(p) * on; C[`y${i}`] = -Math.max(0, Math.sin(p)) * 13 * on; C[`heel${i}`] = 26 * Math.max(0, -Math.sin(p - 0.6)) * on; } }
      // he ties; he stands under it and it walks about; he trembles on his toes
      // (from his turban down to his shoe his forearm goes the long way, round the outside: the short one leads over his face)
      if (t > T.kneel && t < T.kneel + 0.32) C.b0 -= 360 * soft((t - T.kneel) / 0.3);
      if (t > T.kneel + 0.3 && t < T.one + 0.3) { const n = Math.sin((t - T.kneel) * 15) * Math.min(1, (t - T.kneel - 0.3) / 0.1, (T.one + 0.3 - t) / 0.1); C.b0 += 7 * n; C.b1 -= 4 * n; C.hr += n; }
      for (const a of [T.right + 0.04, T.left + 0.04]) { const g = t - a; if (g > 0 && g < 0.4) { const d = Math.exp(-g * 9) * Math.sin(g * 26); C.hh += 5 * d; C.py += 3 * d; C.hatr += 5 * d; C.hats += 0.06 * Math.max(0, d); } }
      const on = Math.min(1, Math.max(0, (t - T.obey - 0.3) / 0.35), Math.max(0, (T.leap - t) / 0.06)); if (on > 0) { const n = Math.sin((t - T.obey) * 41) * on; C.py += 1.5 * n; C.a0 += 2.4 * n; C.a1 -= 2.4 * n; C.roll += 1.6 * Math.sin((t - T.obey) * 9) * on; }
      C.hatr += beats(W.up + 0.18, 1, 0.3) * 5;
    },
    will(q) {
      const { t, C, P, F, K } = q; if (t >= W.up) { handOnFloor(q, 0); handOnFloor(q, 1, 5.5 * soft((t - T.kneel - 0.1) / 0.3) * soft((T.rise + 0.15 - t) / 0.15)); } // (on one knee: up on his shoe)
      { const n = Math.sin((t - T.kneel) * 15) * soft((t - T.kneel - 0.4) / 0.1) * soft((T.one + 0.3 - t) / 0.1); keepsLace(q, soft((t - T.kneel - 0.22) / 0.14) * soft((T.rise + 0.06 - t) / 0.1), [85 + 2 * n, 154 - 2.5 * n]); }
      const m = P.hat, a = (C.hatr * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), wide = 1 + C.hats * 0.55, high = 1 - C.hats;
      const R = [0, 1, 2].flatMap((i) => [(m[i * 3] * c + m[i * 3 + 1] * s) * wide, (-m[i * 3] * s + m[i * 3 + 1] * c) * high, m[i * 3 + 2]]), late = lags(t, P.head), h = C.hat + 40 * C.hats + late.y, on: V3 = [m[9] + m[1] * h, m[10] + m[4] * h, m[11]];
      // by itself: over its two shoes
      const w = 1 - soft((t - W.up + 0.09) / 0.13);
      if (w > 0) {
        const u = Math.min(1, t / W.stop), st = t * 7.4 * Math.PI * 2, run = soft((W.stop - t) / 0.12), after = Math.max(0, t - W.stop), off = Math.max(0, t - W.off), stir = soft((t - W.up + 0.3) / 0.08) * soft((W.up - 0.04 - t) / 0.06);
        const tilt = ((-7 * run + 2.4 * Math.sin(st) * run + (t > W.stop ? 11 * Math.exp(-after * 8) * Math.cos(after * 19) : 0) + (t > W.off ? 7 * Math.exp(-off * 8) * Math.sin(off * 24) : 0) + 5 * Math.sin(t * 52) * stir) * Math.PI) / 180, down = 9 * soft((t - W.up + 0.14) / 0.1) + 6 * soft((t - W.off + 0.2) / 0.14) * soft((W.off + 0.06 - t) / 0.06);
        const x = F.pelvis[0] + 345 * (1 - u) ** 1.25, y = F.ground - 74 - Math.abs(Math.sin(st)) * 7 * run + down, ct = Math.cos(tilt), sn = Math.sin(tilt), own = [ct, -sn, 0, sn, ct, 0, 0, 0, 1];
        for (let i = 0; i < 9; i++) R[i] += (own[i] - R[i]) * w; on[0] += (x - on[0]) * w; on[1] += (y - on[1]) * w;
      } else { const e = (late.r * Math.PI) / 180, ce = Math.cos(e), se = Math.sin(e); for (let i = 0; i < 3; i++) { const p = R[i * 3], q = R[i * 3 + 1]; R[i * 3] = p * ce + q * se; R[i * 3 + 1] = -p * se + q * ce; } }
      P.hat = mat(R, on); if (t < 0.05) K.end.reset();
    },
    own(q) {
      const { t, C, P, p, F } = q, here = t >= W.up; p.full = C.full; p.lg = legsOf(t, C); p.deep = here && p.lg === 0 && t > T.right && t < T.leap && C.py > 14 ? 1 : 0; squatAt(P); p.legs = here && p.lg === 0 ? 1 : 0; p.sat = !here ? -1 : p.lg === 2 ? 1 : 0; p.over = here ? (p.lg === 1 ? 1 : 0) : -1; p.near = p.over === 0 && ((t > T.rise && t < T.rise + 0.26) || p.lg === 2) ? 1 : p.over; p.seen = here ? 1 : 0; p.brim = here && C.pin0 > 0.7 ? 1 : 0; if (p.brim) p.near = 2; if (t > T.stamp && t < T.obey + 0.02) { p.near = 1; p.over = 1; } if (t > T.laugh + 0.1 && t < T.paw + 0.2) p.near = 0; p.reach = p.near === 1 ? (p.lg === 2 ? 2 : 1) : 0; p.slung = here ? (p.reach === 1 ? 1 : 0) : -1;
      if (!here) { p.mood = -1; p.hand0 = -1; p.hand1 = -1; }
      for (const i of [0, 1]) tiptoe(q, i);
      kneelAt(P);
      // (down he goes: both legs are thrown out to the goat's side, one higher; they come down one after the other, then he draws the near knee up)
      {
        const up = t < T.back ? Math.max(0, F.pelvis[1] + 45 - P.pelvis[10]) : 0, b = t - T.bump, on = t < T.back - 0.1, fly = (high: number, land: number) => (on ? high * (1 - soft((b - land) / 0.1)) * soft((t - T.leap - 0.2) / 0.16) - 3 * Math.exp(-(((b - land - 0.13) / 0.03) ** 2)) : 0), pull = soft((b - KNEE_IN + 0.08) / 0.08), rise = soft((b - KNEE_IN) / 0.13);
        p.kick = on && b < KNEE_IN ? 1 : 0; const gone = soft((t - T.back - 0.06) / 0.16);
        sitAt(P, up, [p.kick ? fly(11, 0.05) : 0, fly(41, 0.12)], [p.kick ? 1 - 0.42 * pull : (0.62 + 0.38 * rise + 0.07 * Math.sin(Math.PI * Math.min(1, Math.max(0, (b - KNEE_IN - 0.1) / 0.16)))), 1 - 0.36 * gone], !!p.kick);
      } p.dent = p.lg === 1 ? soft((t - T.one - 0.3) / 0.06) * soft((T.three + 0.1 - t) / 0.12) : 0; p.tie = p.lg === 1 && t > T.kneel + 0.27 ? 1 : 0; laces(q, soft((t - T.one - 0.36) / 0.12)); onFloor(q, 'endA', 1, 8); goatPlays(q, GOAT, (o) => spot(q, o));
      { const b = place(P.g_chest, F.rests.g_chest, PAT), on = Math.min(1, Math.max(0, (C.pin1 - 0.8) / 0.18)); p.pat = here && on > 0 ? 1 : 0; if (p.pat) p.over = 2; P.pat = mat([1, 0, 0, 0, 0.35 + 0.65 * on, 0, 0, 0, 1], b); }
    },
  },
  film: { bg: 'CFE59A', at: [30, -74], high: 582 },
};
