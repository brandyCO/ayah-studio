// ROUND 2, redrawn from the start on the newest kit (beside turtleD.ts, the hiker Marwan saw and turned down): the same hiker, a
// boy in a sand suit carrying a huge shell on his back like a pack that is too big for him. Built the way a real hiker stands under
// a heavy pack: the trunk leans forward over the hips, the knees stay bent, the steps are short, both hands hold the shoulder straps
// in front of his chest, the head is pushed forward and up to see ahead. The shell is one round dome with a clean cream rim at every
// angle (its outline is the convex hull of the real shape, so it can never tear), held on by two shoulder straps and a chest strap
// that are seen on his front, so it reads as worn and heavy.
import { Lathe, View, fill, line, mass, oval, poly, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { HEAD, deepLathe, type Costume, type Move, type Pose } from '../kit/build';
import { Frame, grown, mix, mul, soft, turned, type Stance, type SuitPose } from '../kit/frame';
import { mat, type V3 } from '../../rig/skeleton';
import { inkArm, lit, turned as shadeOf } from '../kit/stuff';
import { HANDS, type Shape } from '../kit/hand';
import { Hood, clothCuff, legTube, padFoot, pinch, watch } from '../kit/parts';
import { step, strides } from '../kit/steps';
import { reach } from '../kit/real';
import { COSTUME_KIT } from '../../figure';

// ---------- colours: a warm sand suit, a cream front, a deep blue shell with a cream rim, brown leather straps
const SAND: Tone = { c: '#A8C47C', sh: '#3E5A3A', op: 0.42, hi: '#E4F2BC', back: '#8BA866', ink: '#26341E', inkW: 1.5 };
const CREAM: Tone = { c: '#FBE7C4', sh: '#BA7058', op: 0.36, hi: '#FFF8EA', back: '#EDC29A', ink: '#6A3428', inkW: 1.4 };
const SHELL: Tone = { c: '#4B70B0', sh: '#1A1F5C', op: 0.5, hi: '#A9CBF6', back: '#3E5E9E', ink: '#141A44', inkW: 2 };
const RIM: Tone = { c: '#F6E4B8', sh: '#A8745C', op: 0.42, hi: '#FFFAEA', back: '#DDB890', ink: '#4E2E26', inkW: 1.8 };
const STRAP: Tone = { c: '#8A5236', sh: '#3A1820', op: 0.5, hi: '#C08660', back: '#7A4436', ink: '#2E1016', inkW: 1.3 };
const BRASS: Tone = { c: '#E8B84A', sh: '#7A4A18', op: 0.5, hi: '#FFEBA0', ink: '#4A2A10', inkW: 1.1 };
const WARM: P3 = [0.84, 0.66, 0.62], GROOVE = '#1B2A62';

const TORSO = new Lathe([[48, 23, 22], [62, 33, 30, 0, 0], [82, 36, 33, 0, 2], [100, 37, 35, 0, 4], [116, 38, 36, 0, 4], [130, 36, 33, 0, 3], [141, 24, 22, 0, 1], [146, 0, 0]]);
/** The hood: a round crown like the camel's, a little smaller. */
const SKULL = new Lathe([[-100, 0, 0, 0, -8], [-94, 34, 33, 0, -8], [-76, 58, 58, 0, -7], [-47, 70, 71, 0, -5], [-11, 73, 72, 0, -3], [22, 70, 64, 0, 1], [45, 60, 53, 0, 5], [61, 49, 43, 0, 5], [67, 41, 36, 0, 4], [70, 23, 20, 0, 4]]);
const COLLAR = new Lathe([[50, 38, 36, 0, 3], [60, 47, 45, 0, 3], [72, 49, 47, 0, 2], [86, 45, 43, 0, 2]]);
const HOOD = new Hood({ shell: SKULL, tone: SAND, open: [53, 50, 6], rim: [61, 58, 4], rimTone: { ...CREAM, c: '#FCE6BC' }, lining: '#6A2E26', well: '#D49A5C', dusk: WARM });

// ---------- the shell: an egg cut in half at its rim, the rim lying against his back
/** Its middle (on the rim's plane), how wide, how deep (out behind him), how tall. */
const SR: P3 = [130, 100, 108];
/** A place on the dome: `u` round its rim (0 at the top, going round to his left), `lat` from the rim (0) to the top of the dome (-1). */
/** How far its dome is turned towards his left (degrees): seen from in front at three quarters it shows its round back and plates,
 *  not its open side, as a pack sits a little to the side a drawing shows. */
const SY = 55, SP = -24;
/** How the shell is turned now (yaw round the up axis, then pitch round the across one) and where its middle is: the worn shell, or the
 *  lid it becomes when it rolls over him. */
let TR = { cy: Math.cos((SY * Math.PI) / 180), sy: Math.sin((SY * Math.PI) / 180), cp: 1, sp: 0 }, SO: P3 = [2, 44, -30];
const yaw = (q: P3): P3 => { const a: P3 = [q[0] * TR.cy - q[2] * TR.sy, q[1], q[0] * TR.sy + q[2] * TR.cy]; return [a[0], a[1] * TR.cp - a[2] * TR.sp, a[1] * TR.sp + a[2] * TR.cp]; };
const turnShell = (yd: number, pd: number, at: P3) => { TR = { cy: Math.cos((yd * Math.PI) / 180), sy: Math.sin((yd * Math.PI) / 180), cp: Math.cos((pd * Math.PI) / 180), sp: Math.sin((pd * Math.PI) / 180) }; SO = at; };
const dome = (u: number, lat: number, out = 1): P3 => { const c = Math.sqrt(Math.max(0, 1 - lat * lat)), q = yaw([Math.sin(u) * c * SR[0] * out, -Math.cos(u) * c * SR[2] * out, lat * SR[1] * out]); return [SO[0] + q[0], SO[1] + q[1], SO[2] + q[2]]; };
/** The way the dome faces there (for what is seen). */
const normal = (u: number, lat: number): P3 => { const c = Math.sqrt(Math.max(0, 1 - lat * lat)), n: P3 = [(Math.sin(u) * c) / SR[0], (-Math.cos(u) * c) / SR[2], lat / SR[1]], l = Math.hypot(...n); return yaw(n.map((x) => x / l) as P3); };
/** The convex hull of some points, in order round it. */
function hull(pts: P2[]): P2[] {
  const P = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), x = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo: P2[] = [], up: P2[] = [];
  for (const p of P) { while (lo.length > 1 && x(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of [...P].reverse()) { while (up.length > 1 && x(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
}
/** The outline of all those points as one smooth closed curve (rounded corners, never a dent). */
const outlineOf = (pts: P2[]) => { const H = hull(pts), out: P2[] = []; for (let i = 0; i < H.length; i++) { const a = H[i], b = H[(i + 1) % H.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / 4)); for (let j = 0; j < n; j++) out.push([a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n]); } return poly(soften(out, 8)); };
const N = 160, LATS = [0, -0.1, -0.2, -0.3, -0.4, -0.5, -0.6, -0.7, -0.78, -0.85, -0.91, -0.95, -0.98, -1];
/** The dome seen. One shell, only ever turned: a wide oval dome, two thirds as deep as it is tall. On it a row of three large six-sided plates
 *  down the middle, two beside them on each side, and small plates round the edge; a thick rounded cream rim; a cream plate inside toward
 *  his back. Drawn in the right order for the side we see: rim under the dome when the open side faces away, on top when it faces us. */
export function shellArt(v: View) {
  const D: P2[] = [];
  for (let i = 0; i < N; i++) { const u = (i / N) * 2 * Math.PI; for (const l of LATS) D.push(v.at(dome(u, l))); }
  const domeD = outlineOf(D);
  // (a point of the dome from where it lies seen from straight above its top: a across, b along, both -1..1)
  const disc = (a: number, b: number, out = 1.004): P3 => { const r = Math.hypot(a, b), k = r > 0.995 ? 0.995 / r : 1, x = a * k, y = b * k, q = yaw([x * SR[0] * out, y * SR[2] * out, -Math.sqrt(Math.max(0, 1 - x * x - y * y)) * SR[1] * out]); return [SO[0] + q[0], SO[1] + q[1], SO[2] + q[2]]; };
  const nrm = (a: number, b: number): P3 => { const z = -Math.sqrt(Math.max(0.0004, 1 - a * a - b * b)), n: P3 = [a / SR[0], b / SR[2], z / SR[1]], l = Math.hypot(...n); return yaw(n.map((c) => c / l) as P3); };
  const faces = (a: number, b: number) => v.z(nrm(a, b));
  const groove = (P: P2[]) => { let d = '', run: P2[] = []; for (const [a, b] of P) { if (faces(a, b) > 0.03) run.push(v.at(disc(a, b))); else { if (run.length > 1) d += poly(soften(run, 2), false); run = []; } } return d + (run.length > 1 ? poly(soften(run, 2), false) : ''); };
  const seg = (p: P2, q: P2, n = 10) => Array.from({ length: n + 1 }, (_, i): P2 => [p[0] + ((q[0] - p[0]) * i) / n, p[1] + ((q[1] - p[1]) * i) / n]);
  // (the plates: flat-topped six-sided ones in a honeycomb: the middle row of three, two beside on each side)
  const R6 = 0.27, H6 = R6 * Math.sqrt(3), C6: P2[] = [[0, -H6], [0, 0], [0, H6], [-1.5 * R6, -H6 / 2], [-1.5 * R6, H6 / 2], [1.5 * R6, -H6 / 2], [1.5 * R6, H6 / 2]];
  const hexPts = (c: P2, k: number): P2[] => Array.from({ length: 6 }, (_, i): P2 => [c[0] + Math.cos((i * Math.PI) / 3) * R6 * k, c[1] + Math.sin((i * Math.PI) / 3) * R6 * k]);
  const edgeLoop = (P: P2[]) => P.flatMap((p, i) => seg(p, P[(i + 1) % P.length], 8));
  let lines = C6.map((c) => groove(edgeLoop(hexPts(c, 1)))).join('');
  // (the small plates round the edge: a ring just inside the rim, cut in sixteen, and short spokes from the honeycomb out to it)
  const RM = 0.8, ringPts = (r: number) => Array.from({ length: 97 }, (_, i): P2 => [Math.sin((i / 96) * 2 * Math.PI) * r, -Math.cos((i / 96) * 2 * Math.PI) * r]);
  lines += groove(ringPts(RM));
  for (let i = 0; i < 16; i++) { const t = ((i + 0.5) / 16) * 2 * Math.PI; lines += groove(seg([Math.sin(t) * RM, -Math.cos(t) * RM], [Math.sin(t) * 0.995, -Math.cos(t) * 0.995], 6)); }
  // (the honeycomb's outer corners joined to the edge ring, so no plate is left open)
  const corners = C6.flatMap((c) => hexPts(c, 1)).filter((p, i, A) => Math.hypot(...p) > 0.62 && A.findIndex((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.01) === i);
  for (const p of corners) { const r = Math.hypot(...p); if (r < RM - 0.02) lines += groove(seg(p, [(p[0] / r) * RM, (p[1] / r) * RM], 5)); }
  // (each plate raised: a light bevel round its edge, lit from the upper left; only plates facing us)
  const lightOf = (a: number, b: number) => { const n = nrm(a, b); return Math.max(0, Math.min(1, 0.45 + 0.7 * (-n[0] * 0.55 - n[1] * 0.7 + n[2] * 0.4))); };
  const shape = (P: P2[]) => poly(soften(P.map((p) => v.at(disc(p[0], p[1], 1.006))), 2));
  let lights = '';
  for (const c of C6) { if (faces(c[0], c[1]) < 0.15) continue; const L = lightOf(c[0], c[1]), o = shape(edgeLoop(hexPts(c, 0.88))), i = shape(edgeLoop(hexPts(c, 0.62))); lights += fill(o + i, '#A9CBF6', ` fill-rule="evenodd" fill-opacity="${(0.15 + 0.5 * L).toFixed(2)}"`) + fill(i, '#22337A', ` fill-opacity="${(0.16 * (1 - L)).toFixed(2)}"`); }
  for (let i = 0; i < 16; i++) { const t0 = (i / 16) * 2 * Math.PI + 0.05, t1 = ((i + 1) / 16) * 2 * Math.PI - 0.05, tm = (t0 + t1) / 2, cx = Math.sin(tm) * 0.9, cy = -Math.cos(tm) * 0.9; if (faces(cx, cy) < 0.15) continue; const P: P2[] = []; for (let j = 0; j <= 6; j++) { const t = t0 + ((t1 - t0) * j) / 6; P.push([Math.sin(t) * 0.83, -Math.cos(t) * 0.83]); } for (let j = 6; j >= 0; j--) { const t = t0 + ((t1 - t0) * j) / 6; P.push([Math.sin(t) * 0.96, -Math.cos(t) * 0.96]); } lights += fill(shape(P), '#A9CBF6', ` fill-opacity="${(0.08 + 0.3 * lightOf(cx, cy)).toFixed(2)}"`); }
  const lipD = outlineOf([...D, ...Array.from({ length: N }, (_, i): P2 => { const u = (i / N) * 2 * Math.PI, top = Math.max(0, Math.cos(u)) ** 2, q = v.at(dome(u, 0, 1.12 + 0.1 * top)); return [q[0], q[1] - 10 * top]; })]), rimPts = Array.from({ length: N }, (_, i) => v.at(dome((i / N) * 2 * Math.PI, 0, 1.05))), innerD = poly(soften(rimPts, 3)), ringD = poly(soften(rimPts, 3), true), open = v.z(yaw([0, 0, 1])) > 0;
  const art = (lights ? `<g>${lights}</g>` : '') + line(lines, GROOVE, 4.2) + line(lines, '#7FA4DC', 1.1, ' stroke-opacity=".45" transform="translate(-1.6 -1.4)"');
  return { domeD, lipD, innerD, ringD, open, art };
}
/** The whole shell picture at its turn: rim, dome with its plates, and the cream plate inside when its open side faces us. */
function shellPic(S: ReturnType<typeof shellArt>, extra: Parameters<typeof mass>[2] = {}) {
  const rim = line(S.ringD, '#4E2E26', 30) + line(S.ringD, RIM.c, 24) + line(S.ringD, '#FFF6DE', 5, ' stroke-opacity=".75" transform="translate(-1.5 -2.5)"') + line(S.ringD, '#C9A672', 4, ' stroke-opacity=".6" transform="translate(1.5 3)"');
  const dome = mass([S.domeD], SHELL, { dx: -16, dy: -14, ...extra, over: S.art });
  return S.open ? mass([S.lipD], SHELL, { dx: -16, dy: -14, ...extra }) + fill(S.innerD, '#EBCB93') + line(S.innerD, '#C99E62', 9, ' stroke-opacity=".55"') + rim : rim + dome;
}

/** A strap laid on his body: a band given in (degrees round from his front, height) on the torso. */
const band = (v: View, P: P2[], w: number) => {
  const L = soften(P, 6), m = L.length - 1, side = (k: number) => L.map((p, i): P2 => { const a = L[Math.max(0, i - 1)], b = L[Math.min(m, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx * 0.6, dy) || 1; return [p[0] - (dy / l) * w * k * 1.6, p[1] + ((dx * 0.6) / l) * w * k]; });
  return TORSO.patch([...side(1), ...side(-1).reverse()], v);
};

// ---------- how he holds the straps: four fingers round the strap, the thumb over it
const GRIP: Shape = { ...HANDS.fist, tilt: 0.1, F: [[10.6, 14.5, -0.05, 6.4], [1.6, 16.5, -0.02, 6.6], [-7.4, 15, 0, 6.3], [-15.2, 11.4, 0.04, 5.5]], from: 5, curl: 0.35, bend: 0.4, thin: 0.4, thumb: [[-10, 9], [-3, 20], [7, 25], [18, 22]], tw: [7.2, 6.2], over: true };

/** At rest: the hiker under his load: trunk over the hips, knees bent, the front foot flat, the back one on its toes, both hands on the
 *  straps in front of his chest, his head forward and up. */
const STANCE: Stance<SuitPose> = { deg: -40, kid: false, spine: [128, 110, 90, 62], pose: {
  still: true, xp: 'happy', post: { hip: -4, chest: 6, hips: 0.05, shoulders: -0.03 },
  arms: [{ s: [-30, 78, 0], e: [-36, 114, -14], h: [-20, 100, 26] }, { s: [30, 76, 0], e: [38, 116, -12], h: [24, 102, 32] }],
  legs: [[[-17, 126, 4], [-20, 164, 22], [-21, 199, 8]], [[18, 126, 0], [23, 165, -6], [26, 199, -26]]], feet: [{ yaw: 6 }, { yaw: 12, heel: 18 }],
  head: { x: 2, turn: 0, tilt: 0, gaze: [-0.5, -0.35] },
} };

// ---------- the scene (stills first: each key pose held, so it can be looked at)
const OPEN = 2.4, LOOP = 9.4;
/** Standing tall, the shell turns its back plates to us (a wall behind him). */
const WALLY = SY;
/** The lid: the shell rolled over him as he folds (yaw, pitch, middle): its plates up, its opening down over his back. */
const LIDT: [number, number, P3] = [0, -97, [40, 178, -10]];
const FRAME = new Frame(STANCE, [0], []);
/** A pad foot seen from behind: the heel and the cream sole under it. */
const heelArt = (v: View, a: P3) => { const [x, y] = v.at([a[0], 202, a[2]]); return mass([poly(oval(x, y, 18, 13, 24))], SAND, { dx: -3, dy: -4 }) + mass([poly(oval(x, y + 9, 15, 4.5, 20))], CREAM, { dx: 0, dy: -1 }); };
const spring = (u: number, k = 1) => (u <= 0 ? 0 : Math.exp(-u * 9) * Math.sin(u * 30) * k);
/** The dust the lid throws out as it lands: soft puffs either side of its rim. */
const dustArt = (cx: number, gy: number) => [[-150, -8, 16], [-124, -18, 11], [-104, -6, 13], [104, -6, 13], [126, -17, 11], [150, -8, 16]].map(([x, y, r]) => fill(poly(oval(cx + x, gy + y, r, r * 0.7, 16)), '#F4EBD6', ' fill-opacity=".9"')).join('');
/** Under the load: the trunk forward, the hips down. */
const HIKE: Pose = { lid: 0, roll: -22, bend: -8, bend2: -9, px: -8, py: 15, tall: 0.93, press: 0.05, hp: 14, hh: -8 };
// The story: he wants to march on like a proud hiker; the shell weighs more than he does and wants to lie down. It tips him back, drags him
// down as he grabs for balance, sinks over him like a lid; he heaves it up on his toes and stands proud, and it stands behind him like a wall.
/** Tipped onto his back: hips ahead, a foot kicked up, both hands open in the air. */
const TIP: Pose = reach(FRAME, { roll: 20, bend: 10, bend2: 12, px: 26, py: -4, tall: 1.04, y0: -46, x0: -34, hp: 18, pin0: 0, pin1: 0 }, [{ at: [-92, 58], z: 40 }, { at: [78, 40], z: 24 }]);
/** The catch: a long lunge forward, the front hand open reaching for anything, the other clinging to its strap. */
const CATCH: Pose = reach(FRAME, { roll: -26, bend: -14, bend2: -12, px: -44, py: 30, tall: 0.9, x0: -56, x1: 26, pin0: 0, hp: 8 }, [{ at: [-100, 30], z: 36 }]);
/** The lid: folded right down, knees bent, the shell over him: only his face, two hands and his feet stick out. */
const LID: Pose = reach(FRAME, { lid: 1, roll: -52, bend: -24, bend2: -16, px: -4, py: 56, tall: 0.86, x0: -6, x1: 46, pin0: 0, pin1: 0, hp: -16, hh: 10, hx: -10 }, [{ at: [-116, 168], z: 60, on: 'world' }, { at: [-82, 174], z: 70, on: 'world' }]);
/** The heave: legs straight, up on his toes, back arched, both fists pulling the straps tight. */
const HEAVE: Pose = reach(FRAME, { lid: 0, wall: 1, roll: 34, bend: 22, bend2: 24, px: 24, py: -40, tall: 1.24, hp: 6, x0: -16, x1: 16, heel0: 44, heel1: 44, press: -0.04, pin0: 0, pin1: 0 }, [{ at: [-8, 126], z: 34, on: 'chest' }, { at: [28, 116], z: 30, on: 'chest' }]);
/** Proud: both feet down, the hip out, chin high, thumbs in the straps. */
const PROUD: Pose = reach(FRAME, { wall: 1, roll: -16, bend: -8, bend2: -6, px: -16, py: -8, tall: 1.08, hp: -24, x0: -52, x1: 14, hy: -8, pin0: 1, pin1: 1 }, [{ at: [-36, 92], z: 30, on: 'world' }, { at: [14, 88], z: -6, on: 'world' }]);
/** The glance: head and shoulders turn back to the shell, knees already giving. */
const GLANCE: Pose = reach(FRAME, { wall: 1, roll: 10, bend: 14, bend2: 18, px: 4, py: 22, tall: 0.9, hp: 4, x0: -24, x1: 18, hy: -24, hr: -6, twist: -16, pin0: 0, pin1: 0 }, [{ at: [-8, 118], z: 34, on: 'chest' }, { at: [28, 112], z: 30, on: 'chest' }]);
const O = OPEN, T = { tip: O + 0.1, catch: O + 1.2, wob: O + 2.15, lean: O + 2.75, flump: O + 3.45, look: O + 3.65, heave: O + 4.5, proud: O + 5.8, glance: O + 6.8, march: O + 7.7, yank: O + 8.85 };
/** Halfway into the lid: folding forward, the shell tipping over his head. */
const LEAN: Pose = reach(FRAME, { lid: 0, roll: -44, bend: -20, bend2: -14, px: -20, py: 42, tall: 0.88, x0: -30, x1: 34, pin0: 0, pin1: 0, hp: -4, hh: 6 }, [{ at: [-96, 40], z: 40 }, { at: [74, 26], z: 20 }]);
const beats: Move[] = [
  // ---- the opening: he walks in under it (strides in play), then stands under the load
  ...step(1, T.tip - 0.04, 14, { in: 0.14, lift: 16, strike: 4 }), { at: T.tip, in: 0.36, feel: 'soft', to: TIP, lag: { hp: 0.06, hy: 0.06, hr: 0.06, hh: 0.06, hx: 0.06 } },
  ...step(0, T.catch - 0.06, -56, { in: 0.16, lift: 16, strike: 8 }), { at: T.catch, in: 0.4, feel: 'pop', to: CATCH, lag: { hp: 0.07, hy: 0.07, hr: 0.07, hh: 0.07, hx: 0.07 } },
  // ---- it slides over him: he wobbles, leans slowly, then flump
  { at: T.wob, in: 0.18, feel: 'soft', to: { roll: -12, bend: -6, px: -26, py: 18, tall: 0.94, pin0: 1 } },
  { at: T.wob + 0.2, in: 0.2, feel: 'soft', to: { roll: -32, bend: -14, px: -34 } },
  { at: T.wob + 0.42, in: 0.18, feel: 'soft', to: { roll: -18, bend: -8, px: -28 } },
  { at: T.lean, in: 0.62, feel: 'soft', to: LEAN },
  ...step(1, T.flump - 0.1, 46, { in: 0.14, lift: 10, strike: 4 }), { at: T.flump, in: 0.1, feel: 'snap', to: LID },
  { at: T.look + 0.3, in: 0.25, feel: 'soft', to: { hy: 10 } },
  ...step(1, T.heave - 0.06, 18, { in: 0.16, lift: 18, strike: 6 }), { at: T.heave, in: 0.52, feel: 'soft', to: HEAVE, lag: { hp: 0.07, hy: 0.07, hr: 0.07, hh: 0.07, hx: 0.07 } },
  ...step(0, T.proud - 0.06, -22, { in: 0.16, lift: 16, strike: 6 }), { at: T.proud, in: 0.36, feel: 'pop', to: PROUD, lag: { hp: 0.07, hy: 0.07, hr: 0.07, hh: 0.07, hx: 0.07 } },
  ...step(1, T.glance - 0.04, 12, { in: 0.14, lift: 12, strike: 4 }), { at: T.glance, in: 0.28, feel: 'soft', to: GLANCE, lag: { hp: 0.07, hy: 0.07, hr: 0.07, hh: 0.07, hx: 0.07 } },
  { at: T.glance + 0.55, in: 0.3, feel: 'soft', to: PROUD, lag: { hp: 0.07, hy: 0.07, hr: 0.07, hh: 0.07, hx: 0.07 } },
  // ---- he turns to march off: the whole shell and his small feet going away
  { at: T.march - 0.14, in: 0.14, feel: 'soft', to: { py: 12, press: 0.05 } },
  { at: T.march, in: 0.005, feel: 'snap', to: { spn: 9.99 } }, { at: T.march, in: 0.3, feel: 'soft', to: { spn: 8.6, py: 0, press: 0 } },
  // (the shell bumps him: one hop forward, a stumble, and he marches on)
  { at: T.march + 0.5, in: 0.08, feel: 'snap', to: { py: 10, press: 0.06 } }, { at: T.march + 0.58, in: 0.12, feel: 'pop', to: { py: -22, press: -0.05 } }, { at: T.march + 0.72, in: 0.14, feel: 'soft', to: { py: 4, press: 0.04 } }, { at: T.march + 0.88, in: 0.14, feel: 'soft', to: { py: 0, press: 0 } },
  // ---- the weight pulls him back round and over, into the tip again
  { at: T.yank, in: 0.2, feel: 'pop', to: { spn: 9.99 } },
  { at: T.yank + 0.2, in: 0.005, feel: 'snap', to: { spn: -1 } },
  { at: T.yank, in: 0.24, feel: 'soft', to: { ...HIKE, roll: 2, bend: 2, bend2: 2, px: 10, py: 6, wall: 0, x0: 0, x1: 0, y0: 0, y1: 0, heel0: 0, heel1: 0, hy: 0, twist: 0, hr: 0, hx: 0, pin0: 1, pin1: 1 } },
  { at: T.yank + 0.28, in: 0.24, feel: 'soft', to: 'rest' },
];

export const turtleE: Costume = {
  id: 'turtleE', who: { body: 2, skin: 3, hair: 1, eyes: 2, brows: 3 }, stance: STANCE, heads: [0], swaps: [],
  film: { bg: 'CFEDEA', at: [30, 70], high: 510 },
  spin: { n: 12, face: 'effort', hands: ['hold', 'hold'], pose: { head: { x: 0, turn: 20, tilt: 0, gaze: [0.99, 0] } } },
  own: (F) => ({ wsh: { on: 'chest', at: F.rests.chest }, lidb: { on: 'world', at: LIDT[2] }, dust: { on: 'world', at: [LIDT[2][0], F.ground, 0] } }),
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, L = legTube([24, 23, 19, 16, 15]), D = legs.map((q) => tube(L.pts(q), L.w, v, 9)), torso = TORSO.outline(v), collarD = COLLAR.outline(v);
    const [skinC, skinS] = COSTUME_KIT.skin[f.skin] as unknown as [string, string], tone: Tone = { c: skinC, sh: skinS, op: 0.95, ink: '#7E3A2C', inkW: 1.5 };
    const trunkDeep = deepLathe(TORSO, v, 0.84), far = F.far, near = F.near, home = F.pose.head?.gaze?.[0] !== 0.99;
    // ---- the shell, standing off his back: the rim, then the dome over it
    turnShell(LIDT[0], LIDT[1], LIDT[2]); const SL = shellArt(v); const lidArt = shellPic(SL);
    turnShell(WALLY, SP, [2, 44, -30]); const SW = shellArt(v); const wallArt = shellPic(SW);
    turnShell(SY, SP, [2, 44, -30]); const S = shellArt(v), BL = lit(shadeOf({ pts: [dome(0, -0.5), dome(Math.PI, -0.5)], w: [SR[0], SR[0]] }, v, 0.3), 'horn', SHELL, { k: 0.7 });
    const shell = shellPic(S, { glow: BL.glow, shine: BL.shine });
    // ---- his front: the cream plate with two soft seams
    const plate = TORSO.patch(soften([[-30, 64], [-34, 92], [-35, 118], [-28, 132], [-14, 138], [0, 139], [14, 138], [28, 132], [35, 118], [34, 92], [30, 64]], 7), v);
    const seams = [104, 132].map((y) => TORSO.patch([[-34, y - 1.2], [34, y - 1.2], [34, y + 1.2], [-34, y + 1.2]], v)).join('');
    const belly = mass([plate], CREAM, { dx: -8, dy: -7, hi: 0, over: fill(seams, '#D9A878', ' fill-opacity=".7"') });
    // ---- the straps: over each shoulder from the shell's top, down his front to the waist, round under the arm back to the shell; a chest
    // strap across with a buckle. Their shade lies on him.
    const shoulder = (d: number) => band(v, [[d * 150, 64], [d * 110, 52], [d * 70, 49], [d * 40, 54], [d * 26, 70], [d * 24, 96], [d * 26, 122]], 9);
    const hip = (d: number) => band(v, [[d * 26, 122], [d * 50, 128], [d * 80, 132], [d * 112, 130]], 7);
    const chestStrap = band(v, [[-24, 92], [-10, 93], [10, 93], [24, 92]], 2.6);
    const bp = v.at(TORSO.pt(0, 93, 2)), fb = Math.max(0.35, TORSO.face(0, 93, v)), buckle = fb > 0.2 ? mass([poly(oval(bp[0], bp[1], 8 * fb, 6, 28))], BRASS, { dx: -2, dy: -2 }) : '';
    const straps = [-1, 1].map((d) => mass([hip(d)], STRAP, { dx: -3, dy: -3 })).join('') + mass([chestStrap], STRAP, { dx: -2, dy: -2 }) + buckle;
    const strapShade = [-1, 1].map((d) => shoulder(d)).join('');
    // (the near strap over his shoulder, seen over his sleeve: from the shell's top edge over the shoulder, down his chest into his hand)
    const over = (d: number): P3[] => [[d * 27, 56, 6], [d * 26, 70, 26], [d * 25, 90, 35], [d * 25, 110, 38], [d * 27, 126, 35]];
    const overStrap = (d: number) => mass([tube(over(d), [7.4, 7.4, 7, 6.6, 6.2, 6], v, 10)], STRAP, { dx: -2.6, dy: -2.6, shine: line(poly([...over(d)].map((p) => v.at(p)).map(([x, y]) => [x - 2, y - 1.5] as P2), false), '#C98E66', 1.6, ' stroke-opacity=".8"') });
    const TL = lit(shadeOf(TORSO, v, 0.34), 'coat', SAND, { k: 0.45 });
    const foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, SAND, '#F4E2B4', { long: 1.05, toes: [[-14, 9.6], [0, 10.6], [14, 9.6]] }));
    const W3: [number, number, number] = [16.5, 14, 12], sleeve = (i: 0 | 1) => [...inkArm(k, i, W3, SAND), k.arm(i, W3, SAND, { band: [2.4, 12] })];
    const cuff = (i: 0 | 1) => clothCuff(k, i, { tone: CREAM, trim: '#D9A878', w: [13.6, 16.4], long: 14, back: 11 });
    // (turned away: the dome is nearest us, over his back and most of him)
    const away = v.z([0, 0, 100]) - v.z([0, 0, 0]) < -20, shellPc = { name: 'shell', svg: shell, deep: () => (away ? 90 : -60), on: 'wsh', cell: 8, ...(home ? { fade: 'shn' } : {}) };
    return [
      ...k.floor(),
      ...(away ? [] : [shellPc]),
      ...(home ? [{ name: 'shellW', svg: wallArt, deep: () => -60, on: 'wsh', cell: 8, fade: 'shw' }] : []),
      ...(away ? [] : [...k.hand(far, { k: 0.96, tone, shapes: { hold: GRIP } }), ...sleeve(far), cuff(far)]),
      // (walking away: his legs as their own pieces, seen while the turned drawing (which has none) stands over them; heels to us)
      ...(home ? ([0, 1] as const).map((i) => ({ name: `bkLeg${i}`, svg: mass([D[i]], SAND, { dx: -10, dy: -6 }) + heelArt(v, legs[i][2]), on: (p: number[]) => (p[1] > 196 ? ([[`foot${i}`, 1]] as [string, number][]) : F.leg(i, p[0], p[1])), cell: 7, always: true, fade: 'bk' })) : []),
      ...(home ? [{ name: 'legFar', svg: mass([D[far]], SAND, { dx: -10, dy: -6, cast: [shift(torso, 3, 9), pinch(v, legs[far])] }), on: (p: number[]) => F.leg(far, p[0], p[1]), cell: 7 }, foot(far)] : []),
      { name: 'body', svg: mass(home ? [torso, D[near]] : [torso], SAND, { dx: -99, dy: 0, cast: [pinch(v, legs[near]), shift(strapShade, 2.5, 3.5)], dark: TL.dark, glow: TL.glow, shine: TL.shine, dusk: WARM, inner: belly }), deep: trunkDeep, on: (p) => (p[1] < 122 ? F.trunk(p[1]) : F.leg(near, p[0], p[1])), morph: [k.breath()], cell: 6.5 }, ...(home ? [foot(near)] : []),
      { name: 'straps', svg: straps, deep: (x, y) => trunkDeep(x, y) + 3, on: (p) => F.trunk(p[1]), cell: 7 },
      { name: 'collar', svg: mass([collarD], CREAM, { dx: -99, dy: 0, lit: [shift(COLLAR.outline(v), -22, 6)], cast: [headShade(f, v, F.pose, 4, 13)] }), deep: deepLathe(COLLAR, v), on: 'chest', cell: 10 },
      { name: 'strapF', svg: overStrap(-1) + overStrap(1), deep: (x, y) => trunkDeep(x, y) + 6, on: (p) => F.trunk(p[1]), cell: 7 },
      HEAD,
      ...(away ? [shellPc] : [...sleeve(near), ...k.hand(near, { k: 1, tone, shapes: { hold: GRIP } }), cuff(near)]),
      ...(home ? [{ name: 'lid', svg: lidArt, deep: () => 80, on: 'lidb', cell: 8, fade: 'shl' }, { name: 'dust', svg: dustArt(LIDT[2][0], F.ground), on: 'dust', placed: true, cell: 40, fade: 'dst' }] : []),
    ];
  },
  head(f, v) {
    const all = HOOD.pieces(f, v, { paint: { ...lit(shadeOf(SKULL, v, 0.36), 'coat', SAND, { k: 0.4 }) }, rimPaint: { dx: -5, dy: -6 } });
    // (turned away, marching off: only the back of the hood)
    const z = (p: P3) => v.z(p); if (z([0, 0, 100]) - z([0, 0, 0]) < -20) return all.slice(-1);
    return all;
  },
  play: {
    open: OPEN, loop: LOOP, base: { lid: 0.1, pin0: 1, pin1: 1, ...HIKE, wall: 0, spn: -1 }, beats,
    faces: {
      effort: { xp: 'excited', gaze: [-0.6, -0.3], act: { mouth: 'cheer' } },
      shock: { xp: 'wow', gaze: [0, -0.7], act: { mouth: 'gasp' } },
      panic: { xp: 'wow', gaze: [-0.8, 0.2], act: { mouth: 'worry' } },
      fedup: { xp: 'think', gaze: [0, 0], act: { smooth: true, mouth: 'flat', lids: { l: [0.42, 0.42], r: [0.42, 0.42], arch: 0.05 } } },
      teeth: { xp: 'excited', gaze: [0, -0.6], act: { mouth: 'grit' } },
      beam: { xp: 'excited', gaze: [-0.2, -0.4], act: { mouth: 'grin' } },
      worry: { xp: 'wow', gaze: [0.9, 0], act: { mouth: 'worry' } },
      shut: { xp: 'happy', gaze: [0, 0.3], act: { mouth: 'blow', lids: { l: [0.7, 0.7], r: [0.7, 0.7], arch: 0.2, shut: true } } },
      wobbly: { xp: 'wow', gaze: [0.6, -0.5], act: { mouth: 'wobble' } },
    },
    mood: [[0, 'effort'], [T.tip - 0.11, 'effort/half'], [T.tip - 0.06, 'shock'], [T.catch - 0.04, 'panic'], [T.wob, 'wobbly'], [T.flump, 'shut'], [T.look, 'fedup'], [T.heave - 0.13, 'fedup/half'], [T.heave - 0.08, 'teeth'], [T.proud - 0.01, 'teeth/half'], [T.proud + 0.04, 'beam'], [T.glance - 0.04, 'worry'], [T.glance + 0.55, 'beam'], [T.yank, 'shock'], [T.yank + 0.3, 'effort']],
    hands: [[[0, 'hold'], [T.tip, 'open'], [T.catch + 0.6, 'hold'], [T.lean, 'open'], [T.flump, 'loose'], [T.heave - 0.1, 'hold']], [[0, 'hold'], [T.tip, 'open'], [T.catch - 0.1, 'hold'], [T.lean, 'open'], [T.flump, 'loose'], [T.heave - 0.1, 'hold']]],
    pins: (t) => (t > T.heave - 0.25 && t < T.march ? (t < T.proud - 0.25 ? [{ on: 'chest', at: [-26, 140, 38] }, { on: 'chest', at: [30, 132, 38] }] : t > T.glance - 0.2 && t < T.glance + 0.6 ? [{ on: 'chest', at: [-26, 116, 38] }, { on: 'chest', at: [30, 110, 38] }] : [{ on: 'chest', at: [-26, 116, 38] }, { on: 'chest', at: [30, 110, 38] }]) : [{ on: 'chest', at: [-20, 98, 24] }, { on: 'chest', at: [24, 100, 30] }]),
    play({ t, C }) {
      // (the walk in: small heavy steps, each one sinking him a little)
      if (t < 2.1) { const u = Math.min(1, t / 2.0); strides(t, C, -320 * (1 - u) ** 1.3, [[-300, [0.05, 0.4, -200], [0.75, 1.1, -96], [1.45, 1.8, 0]], [-250, [0.4, 0.75, -150], [1.1, 1.45, -40], [1.8, 2.05, 0]]], 16); C.py += 9 * Math.abs(Math.sin((t / 0.35) * Math.PI)) * (1 - u * 0.6); }
      // (marching off: going away, bobbing on each small step, rocking side to side)
      const a = T.march + 0.25, m = t - a;
      if (m > 0 && t < T.yank) { const go = Math.min(1, m / 1.2) * 80; strides(t, C, go, [[0, [a, a + 0.36, 52], [a + 0.78, a + 1.14, 92]], [0, [a + 0.39, a + 0.75, 52]]], 22); const r = m < 0.38 ? 1 : m < 0.77 ? -1 : 1; C.roll += 6 * r * Math.sin(Math.min(1, ((m % 0.39) / 0.39)) * Math.PI); C.py += 5 * Math.abs(Math.sin((m / 0.39) * Math.PI)); }
      const y = (t - T.yank) / 0.4; if (y >= 0 && y < 1) { const b = T.yank; strides(t, C, 80 * (1 - y) ** 2, [[92, [b + 0.05, b + 0.32, 0]], [52, [b + 0.1, b + 0.36, 0]]], 14); }
    },
    own(q) {
      const lidOn = (q.C.lid ?? 0) > 0.5, wallOn = !lidOn && (q.C.wall ?? 0) > 0.5; q.p.shl = lidOn ? 1 : 0; q.p.shw = wallOn ? 1 : 0; q.p.shn = lidOn || wallOn ? 0 : 1;
      q.p.spin = (q.C.spn ?? -1) >= 0 ? Math.floor(q.C.spn) % 12 : -1; q.p.bk = (q.p.spin >= 7 && q.p.spin <= 11) ? 1 : 0;
      const { P, t, F } = q;
      // (the lid lands: a small bounce, the dust puffs out under its rim)
      const b = t - T.flump - 0.08; if (lidOn && b > 0) { const L = P.lidb; P.lidb = Float64Array.from(L, (x, i) => (i === 10 ? x - spring(b, 7) : i < 9 && i % 4 === 0 ? x * (1 + spring(b, 0.04)) : x)); }
      const g = (t - T.flump - 0.06) / 0.5; q.p.dst = g > 0 && g < 1 ? Math.min(1, g * 6) * (1 - g * g) : 0; P.dust = mat(grown(turned(0), 0.6 + Math.max(0, g) * 0.9, 0.7 + Math.max(0, g) * 0.4), [LIDT[2][0], F.ground, 0] as V3);
      // (the shell swings late against each step of the walk in)
      if (t < 2.3) { const a = 4 * Math.sin(((t - 0.12) / 0.35) * Math.PI) * Math.max(0, 1 - t / 2.3), c = Math.cos((a * Math.PI) / 180), s = Math.sin((a * Math.PI) / 180), M = P.wsh; P.wsh = Float64Array.from(M, (x, i) => (i < 3 ? c * x - s * M[i + 3] : i < 6 ? s * M[i - 3] + c * x : x)); }
      void mix; void mul; void soft;
      watch(q, [[0, 0]], [T.catch + 0.6, T.look + 0.3, T.proud + 0.6]);
    },
  },
};
/** The same at other turns, to choose the one that shows the shell on his back best. */
export const turtleEb: Costume = { ...turtleE, id: 'turtleE.turtleEb', stance: { ...STANCE, deg: -96 } };
export type { Frame, V3 };
/** Test only (to show the person under the suit): grey blocks on the same bones, no costume. Removed before merging. */
const BLK: Tone = { c: '#AEB6C0', sh: '#8A939E', op: 1, ink: '#232B36', inkW: 2.2 }, JNT = '#E0493C';
export const turtleEx: Costume = {
  ...turtleE, id: 'turtleE.turtleEx',
  body(f, F, k) {
    void f;
    const v = F.view, legs = F.pose.legs, L = legTube([15, 14, 12, 11, 11]), D = legs.map((q) => tube(L.pts(q), L.w, v, 9));
    const trunk = new Lathe([[50, 14, 12], [58, 26, 20], [76, 30, 24], [104, 27, 22], [128, 25, 21], [146, 27, 22], [156, 15, 12], [160, 0, 0]]).outline(v);
    const dots = (i: 0 | 1) => legs[i].map((p) => { const [x, y] = v.at(p as P3); return poly(oval(x, y, 4.2, 4.2, 14)); }).join('');
    const W: [number, number, number] = [9, 8, 7], arm = (i: 0 | 1) => k.arm(i, W, BLK, { name: `blkArm${i}` });
    const far = F.far, near = F.near;
    return [
      ...k.floor(),
      ...k.hand(far, { k: 0.8, tone: BLK, shapes: { hold: GRIP } }), arm(far),
      { name: 'blkLegF', svg: mass([D[far]], BLK, { dx: -99, dy: 0 }) + fill(dots(far), JNT), on: (p) => F.leg(far, p[0], p[1]), cell: 7 },
      { name: 'blkBody', svg: mass([trunk, D[near]], BLK, { dx: -99, dy: 0 }) + fill(dots(near), JNT), deep: () => 0, on: (p) => (p[1] < 122 ? F.trunk(p[1]) : F.leg(near, p[0], p[1])), cell: 6.5 },
      HEAD,
      arm(near), ...k.hand(near, { k: 0.8, tone: BLK, shapes: { hold: GRIP } }),
    ];
  },
  head(f, v) {
    void f;
    const c = v.at([0, -15, 0] as P3), n = v.at([0, -10, 66] as P3);
    return [{ name: 'blkHead', svg: mass([poly(oval(c[0], c[1], 62, 70, 30))], BLK, { dx: -99, dy: 0 }) + fill(poly(oval(n[0], n[1], 9, 9, 12)), JNT), deep: () => 0, on: 'head', cell: 9 }];
  },
};
/** Test only: the shell alone on the plain figure, standing straight, at five turns. Removed before merging. */
const shellAt = (deg: number, tag: string): Costume => ({
  ...turtleEx, id: `turtleE.turtleS${tag}`, stance: { ...STANCE, deg },
  play: { ...turtleE.play, beats: [], base: { ...turtleE.play.base, roll: 0, bend: 0, bend2: 0, px: 0, py: 0, tall: 1, press: 0, hp: 0, hh: 0, wall: 0, lid: 0 } },
  body(f, F, k) { const all = turtleEx.body(f, F, k), mine = turtleE.body(f, F, k).filter((q) => (q as { name?: string }).name === 'shell'); return Math.abs(deg) > 100 ? [...all, ...mine] : [...all.slice(0, 1), ...mine, ...all.slice(1)]; },
});
export const turtleS1 = shellAt(0, '1'), turtleS2 = shellAt(-40, '2'), turtleS3 = shellAt(-90, '3'), turtleS4 = shellAt(-140, '4'), turtleS5 = shellAt(180, '5');
/** Test only (fennec round 2 story beats): the plain figure with block ears that have a will of their own. Removed before merging. */
const EARS = ['up', 'swivel', 'flat', 'pop'] as const;
const earBlock = (v: View, side: -1 | 1, bx: number, by: number, deg: number, len: number, wid: number, z = -8): string => {
  const r = (deg * Math.PI) / 180, ux = Math.sin(r) * side, uy = -Math.cos(r), nx = -uy, ny = ux, pts: P2[] = [];
  for (let i = 0; i <= 16; i++) { const s = (i / 16) * 0.96, w = wid * Math.sin(Math.PI * Math.min(1, s * 1.15)) ** 0.7 * (1 - 0.55 * s); pts.push(v.at([bx * side + ux * len * s + nx * w, by + uy * len * s + ny * w, z] as P3) as unknown as P2); }
  for (let i = 16; i >= 0; i--) { const s = (i / 16) * 0.96, w = wid * Math.sin(Math.PI * Math.min(1, s * 1.15)) ** 0.7 * (1 - 0.55 * s); pts.push(v.at([bx * side + ux * len * s - nx * w, by + uy * len * s - ny * w, z] as P3) as unknown as P2); }
  return poly(pts);
};
const EAR_AT: Record<(typeof EARS)[number], [number, number, number, number][]> = {
  // side -1 then +1: angle out from straight up, length, width (head units)
  up: [[18, 0, 130, 32], [18, 0, 130, 32]],
  swivel: [[-6, 0, 130, 40], [40, 0, 124, 30]],
  flat: [[96, 0, 120, 26], [96, 0, 120, 26]],
  pop: [[6, 0, 140, 32], [6, 0, 140, 32]],
};
const FB: [number, number][] = [[0.6, 0], [2.2, 1], [3.8, 2], [5.4, 3], [7.0, 3]];
export const fennecSt: Costume = {
  ...turtleEx, id: 'turtleE.fennecSt', stance: { ...STANCE, deg: -30 },
  head(f, v) {
    const base = turtleEx.head(f, v);
    const ears = EARS.flatMap((e) => ([-1, 1] as const).map((s, i) => { const [deg, , len, wid] = EAR_AT[e][i]; return { name: `ear${e}${i}`, svg: mass([earBlock(v, s, 30, -62, deg, len, wid)], BLK, { dx: -99, dy: 0 }), deep: () => -1, on: 'head', cell: 9, fade: `e${e}` }; }));
    return [...ears, ...base];
  },
  play: {
    ...turtleE.play, open: 0, loop: 8.6,
    base: { ...turtleE.play.base, roll: 0, bend: 0, bend2: 0, px: 0, py: 0, tall: 1, press: 0, hp: 0, hh: 0, wall: 0, lid: 0, pin0: 0, pin1: 0 },
    beats: [
      // 1 hide: a deep squat, small and round, arms round the knees
      { at: 0.2, in: 0.4, feel: 'soft', to: reach(FRAME, { roll: 6, bend: 26, bend2: 22, px: -6, py: 62, tall: 0.8, press: 0.12, hp: 14, x0: -18, x1: 18, pin0: 0, pin1: 0 }, [{ at: [-66, 168], z: 40, on: 'world' }, { at: [64, 168], z: 40, on: 'world' }]) },
      // 2 betrayed: the ears turn to us; he looks up at them, hips slid over, one heel up
      { at: 1.8, in: 0.3, feel: 'pop', to: reach(FRAME, { roll: -14, bend: 14, bend2: 8, px: 20, py: 52, tall: 0.84, press: 0.08, hp: -24, hy: -10, x0: -26, x1: 22, heel1: 30, pin0: 0, pin1: 0 }, [{ at: [-84, 130], z: 30, on: 'world' }, { at: [66, 166], z: 40, on: 'world' }]) },
      // 3 press: both hands on top of his head pushing the ears flat, knees wide, one foot shuffled out
      { at: 3.4, in: 0.3, feel: 'snap', to: reach(FRAME, { roll: 4, bend: 18, bend2: 14, px: -10, py: 58, tall: 0.82, press: 0.14, hp: 18, x0: -46, x1: 34, heel0: 10, pin0: 0, pin1: 0 }, [{ at: [-34, -70], z: 10, on: 'head' }, { at: [34, -70], z: 10, on: 'head' }]) },
      // 4 sprung: the ears spring up out of his hands and pull him up onto his toes, arms flung out
      { at: 5.0, in: 0.18, feel: 'snap', to: reach(FRAME, { roll: -6, bend: -12, bend2: -14, px: 6, py: 6, tall: 1.1, press: -0.04, hp: -18, x0: -10, x1: 12, heel0: 50, heel1: 50, pin0: 0, pin1: 0 }, [{ at: [-130, 60], z: 20, on: 'world' }, { at: [124, 50], z: 20, on: 'world' }]) },
      // 5 found me: a leap, both feet off the ground, arms and ears high
      { at: 6.6, in: 0.24, feel: 'pop', to: reach(FRAME, { roll: 8, bend: -16, bend2: -18, px: -8, py: -4, tall: 1.04, press: -0.06, hp: -12, x0: -34, y0: -60, x1: 30, y1: -40, heel0: 30, heel1: 30, pin0: 0, pin1: 0 }, [{ at: [-120, -40], z: 20, on: 'world' }, { at: [116, -50], z: 20, on: 'world' }]) },
      { at: 8.0, in: 0.5, feel: 'soft', to: 'rest' },
    ],
    play() {},
    own(q) { const u = q.t % 8.6; let k = 0; for (const [at, e] of FB) if (u >= at - 0.1) k = e; EARS.forEach((e, i) => { q.p[`e${e}`] = i === k ? 1 : 0; }); },
  },
};
