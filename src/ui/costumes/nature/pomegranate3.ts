// The Pomegranate, round three, worn by a grown woman: the fruit as a wide, soft, quilted cape-dress from her shoulders to her
// shoes, pear-shaped with the weight low at the hem (a bell, never a belly), a scarf round her face with a wide edge over the
// shoulders, and a big crown of five soft points on top. Black outline: a small round head on a wide bell, the crown sticking up.
// Her feeling: she likes things in order, calmly. The joke: the crown always points at the same spot on the floor, like a compass
// needle, whatever she does to it. It turns out to be right: a seed has rolled away. She admits it with one look.
// (Stills first: pose 1, she presses the crown straight; pose 3, it springs up and pulls her onto her toes.)
import { Lathe, fill, mass, oval, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { COSTUME_KIT } from '../../figure';
import { HEAD, deepLathe, type Costume, type Move } from '../kit/build';
import { Frame, type Stance, type SuitPose } from '../kit/frame';
import { reach, type Reach } from '../kit/real';
import { Hood, clothCuff, legTube, padFoot } from '../kit/parts';
import { cuffLine, inkArm, lit, turned } from '../kit/stuff';
import { tube } from '../../costume3d';
import { mat, place } from '../../rig/skeleton';

const INK = '#3A0614';
const RUBY: Tone = { c: '#B8183A', sh: '#6A0A22', op: 0.48, hi: '#E2445E', back: '#8A1030', ink: INK, inkW: 2 };
const SLEEVE: Tone = { ...RUBY, c: '#A8163A', hi: '#D23A56' };
const SCARF: Tone = { c: '#F6EFD8', sh: '#B9AE86', op: 0.42, hi: '#FFFFFF', ink: '#6A5A34', inkW: 1.4 };
const MINT: Tone = { c: '#D6E8C8', sh: '#93AE80', op: 0.42, hi: '#F4FFEC', ink: '#4E6A40', inkW: 1.4 };
const CROWN: Tone = { c: '#9C1432', sh: '#560818', op: 0.5, hi: '#D8405A', ink: INK, inkW: 1.9 };
const STOCK: Tone = { c: '#5A1230', sh: '#2A0616', op: 0.5, ink: INK, inkW: 1.3 };
const SHOE: Tone = { c: '#F6EFD8', sh: '#B9AE86', op: 0.42, hi: '#FFFFFF', ink: '#6A5A34', inkW: 1.4 };
const PAPER = '#C4EBC0', SEED = '#E0244E', SEEDHI = '#FFC2CE', PITH = '#FFE6D2';

/** The cape-dress: narrow at her shoulders, then a soft bell that keeps widening down to the hem (pear, weight low), never a waist. */
const GOWN = new Lathe([[58, 24, 22], [61, 50, 47, 0, 0], [66, 72, 68, 0, 1], [74, 88, 83, 0, 2], [86, 99, 93, 0, 3], [100, 106, 100, 0, 3], [118, 110, 104, 0, 3], [136, 110, 104, 0, 3], [152, 106, 100, 0, 3], [166, 98, 92, 0, 2], [176, 88, 83, 0, 2], [184, 76, 72, 0, 1], [189, 62, 58, 0, 1], [192, 46, 43, 0, 0], [193, 0, 0]]);
/** Under the fruit a loose dark red skirt down to her shoes, so only the shoes ever show. */
const SKIRT = new Lathe([[150, 54, 50], [168, 62, 58, 0, 1], [186, 66, 61, 0, 1], [198, 67, 62, 0, 0], [199, 0, 0]]);
const UNDER: Tone = { c: '#7A1230', sh: '#3A0618', op: 0.5, ink: INK, inkW: 1.6 };
const SKIRT_DROP = { by: 'drop', d: (p: [number, number, number]): [number, number, number] => [0, 24 * ss((p[1] - 168) / 31), 0] };
/** The scarf round her face, and its wide edge lying over her shoulders like a short cape. */
const SHELL = new Lathe([[-72, 0, 0, 0, -4], [-68, 28, 27, 0, -4], [-56, 48, 46, 0, -3], [-36, 60, 57, 0, -2], [-14, 64, 60, 0, 0], [24, 62, 58, 0, 1], [46, 56, 52, 0, 2], [58, 48, 44, 0, 2], [64, 38, 34, 0, 2], [66, 28, 24, 0, 2]]);
const HOOD = new Hood({ shell: SHELL, tone: SCARF, open: [48, 46, 13], rim: [55, 53, 12], rimTone: MINT, lining: '#8A7A52', well: '#A8986A', sh: [-20, -10] });
const CAPE = new Lathe([[56, 20, 18], [62, 40, 34, 0, 0], [72, 56, 46, 0, 1], [84, 64, 52, 0, 2], [92, 66, 54, 0, 2], [96, 0, 0]]);

/** How she stands at rest: calm, weight on one foot, hands loosely together at the front, high under her chest. */
const STANCE: Stance<SuitPose> = { deg: -18, kid: false, pose: {
  still: true, xp: 'kind', post: { hip: 6, chest: 4, hips: 0.06, shoulders: -0.04 },
  arms: [{ s: [-34, 76, 0], e: [-60, 108, 16], h: [-30, 92, 44], hand: 'palm' }, { s: [34, 76, 0], e: [56, 110, 10], h: [28, 94, 40], hand: 'palm' }],
  legs: [[[-16, 150, 2], [-20, 174, 10], [-22, 199, 4]], [[16, 150, 0], [24, 174, 10], [30, 199, 2]]], feet: [{ yaw: -10 }, { yaw: 18, heel: 0.3 }],
  head: { x: 0, turn: -8, tilt: 6, gaze: [0, 0] },
} };

const ss = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
/** On her toes the dress still falls to her shoes (param `drop`). */
const DROP = { by: 'drop', d: (p: [number, number, number]): [number, number, number] => [0, 0, 0] };
/** Pressed down, the bell goes wide and low (param `wide`); pulled up, narrow and long (negative). */
const WIDE = { by: 'wide', d: (p: [number, number, number]): [number, number, number] => { const k = ss((p[1] - 70) / 110); return [p[0] * (p[0] > 0 ? 0.28 : 0.36) * k, 0, p[2] * 0.32 * k]; } };
/** The hem in a soft wave, never a lampshade edge. */
/** The seeds in the pouch jiggle. */
const JIG = { by: 'jig', d: (): [number, number, number] => [0, -5, 0] };
const WAVE = { by: 'wave', d: (p: [number, number, number]): [number, number, number] => { const k = ss((p[1] - 176) / 20), th = Math.atan2(p[2], p[0]); return [0, k * 2 * Math.sin(th * 2.6 + 0.4), 0]; } };
const GROUND = 199;

/** The crown: the fruit's own calyx, the second character. A short thick neck grows out of a soft ring on the top of her scarf and
 *  bends like a finger in one smooth arc (`a`, degrees on screen at its end, negative = towards our left); at its end the yellow tuft
 *  and five thick pointed leaves, always separate, opening like a star when upright and closing a little when it points. */
const K = 1.3;
function crownArt(a: number): string {
  const r = (deg: number) => (deg * Math.PI) / 180, f = (n: number) => (n * K).toFixed(1), P = (q: [number, number]) => `${f(q[0])},${f(q[1])}`;
  const n = 10, L = 13 + 15 * Math.min(1, Math.abs(a) / 120), c: [number, number][] = [[0, 2]], th: number[] = [0];
  for (let i = 1; i <= n; i++) { const t = (i - 0.5) / n, d = r(a * t * t); const [x, y] = c[i - 1]; c.push([x + Math.sin(d) * (L / n), y - Math.cos(d) * (L / n)]); th.push(a * (i / n) ** 2); }
  const w = (i: number) => 12.5 - 2 * (i / n) + 3 * Math.max(0, 1 - i / 3) ** 2;
  const side = (k: 1 | -1) => c.map((q, i) => { const d = r(th[i]); return [q[0] + Math.cos(d) * w(i) * k, q[1] + Math.sin(d) * w(i) * k] as [number, number]; });
  const R = side(1), Lf = side(-1).reverse();
  const neck = `M${P(Lf[Lf.length - 1])}` + [...R, ...Lf].map((q) => `L${P(q)}`).join('') + 'Z';
  const ring = `M${f(-19)},${f(4)}C${f(-19)},${f(-4)} ${f(19)},${f(-4)} ${f(19)},${f(4)}C${f(19)},${f(11)} ${f(-19)},${f(11)} ${f(-19)},${f(4)}Z`;
  const E = c[n], dE = r(a), ux = Math.sin(dE), uy = -Math.cos(dE), nx = -uy, ny = ux;
  // (pointing: the star turns its open face toward the seed, like a flower to the sun: leaves cupped forward, tuft showing)
  const open = 1 - 0.22 * Math.max(0, Math.min(1, (Math.abs(a) - 20) / 40)), cup = false;
  const leaf = (off: number, spread: number, len: number, wd: number, curl: number) => {
    const d = r(a + spread * open), lx = Math.sin(d), ly = -Math.cos(d), mx = -ly, my = lx, x = E[0] + nx * off, y = E[1] + ny * off;
    const cu = curl * open, tx = x + lx * len + mx * cu, ty = y + ly * len + my * cu;
    const q = (X: number, Y: number) => `${f(X)},${f(Y)}`;
    return `M${q(x + mx * wd, y + my * wd)}C${q(x + lx * len * 0.5 + mx * wd * 1.2, y + ly * len * 0.5 + my * wd * 1.2)} ${q(tx + mx * wd * 0.75 + lx * 1.5, ty + my * wd * 0.75 + ly * 1.5)} ${q(tx, ty)}C${q(tx - mx * wd * 0.75 + lx * 1.5, ty - my * wd * 0.75 + ly * 1.5)} ${q(x + lx * len * 0.5 - mx * wd * 1.0, y + ly * len * 0.5 - my * wd * 1.0)} ${q(x - mx * wd, y - my * wd)}Z`;
  };
  const MATTE: Tone = { ...CROWN, hi: '#C4304C' };
  const back = [leaf(0, 0, 25, 7.5, 0)];
  const front = [leaf(-7, -66, 23, 7.5, -7), leaf(-3.5, -30, 27, 8, -5), leaf(3.5, 30, 27, 8, 5), leaf(7, 66, 23, 7.5, 7)];
  const tw = Math.abs(a) > 30 ? 7 : 1.5, hx = E[0] + ux * tw, hy = E[1] + uy * tw;
  const hollow = `<ellipse cx="${f(hx)}" cy="${f(hy)}" rx="${f(9)}" ry="${f(3.6)}" transform="rotate(${a.toFixed(1)} ${f(hx)} ${f(hy)})" fill="#4A0616"/>`;
  const tuft = `<ellipse cx="${f(hx + ux * 2.5)}" cy="${f(hy + uy * 2.5)}" rx="${f(6.5)}" ry="${f(5)}" transform="rotate(${a.toFixed(1)} ${f(hx + ux * 2.5)} ${f(hy + uy * 2.5)})" fill="#F0B03E" stroke="#9A5A10" stroke-width=".9"/>` + [[-4, 3], [0, 5.2], [4, 3], [-2, 1.6], [2, 1.6], [0, 3]].map(([o, h]) => `<circle cx="${f(hx + nx * o + ux * (h + 1.5))}" cy="${f(hy + ny * o + uy * (h + 1.5))}" r="1.9" fill="#FFD86E" stroke="#9A5A10" stroke-width=".6"/>`).join('');
  const ringS = mass([ring], MATTE, { dx: 2, dy: 3 }), neckS = mass([neck], MATTE, { dx: 3, dy: 3 });
  return cup
    ? ringS + mass(back, { ...MATTE, c: '#7A0E26' }, { dx: 0, dy: 0 }) + mass(front, MATTE, { dx: 3, dy: 3 }) + neckS + hollow + tuft
    : Math.abs(a) > 30 ? ringS + mass(back, { ...MATTE, c: '#7A0E26' }, { dx: 0, dy: 0 }) + neckS + mass(front, MATTE, { dx: 3, dy: 3 }) + hollow + tuft
    : ringS + mass(back, { ...MATTE, c: '#7A0E26' }, { dx: 0, dy: 0 }) + neckS + hollow + tuft + mass(front, MATTE, { dx: 3, dy: 3 });
}
/** The tilts drawn: every 15 degrees from -120 (pointing down at the floor on her left) to +60. */
const CROWN_STEPS = Array.from({ length: 15 }, (_, i) => -150 + i * 15);
/** One seed: a ruby drop with a highlight. */
const seedSvg = (x: number, y: number, r: number, a = 0) => `<g transform="translate(${x},${y}) rotate(${a})"><path d="M0,${-r * 1.25}C${r * 0.9},${-r * 0.6} ${r},${r * 0.5} 0,${r}C${-r},${r * 0.5} ${-r * 0.9},${-r * 0.6} 0,${-r * 1.25}Z" fill="${SEED}" stroke="${INK}" stroke-width="1.4"/><ellipse cx="${-r * 0.3}" cy="${-r * 0.35}" rx="${r * 0.26}" ry="${r * 0.4}" fill="${SEEDHI}"/></g>`;
/** The lost seed on the floor, shining. */
const LOST: [number, number] = [-160, GROUND - 12];
const lostArt = () => `<g><radialGradient id="pgGlow" gradientUnits="userSpaceOnUse" cx="${LOST[0]}" cy="${LOST[1]}" r="24"><stop offset="0" stop-color="#FFF6C8" stop-opacity=".8"/><stop offset=".45" stop-color="#FFF6C8" stop-opacity=".32"/><stop offset="1" stop-color="#FFF6C8" stop-opacity="0"/></radialGradient><circle cx="${LOST[0]}" cy="${LOST[1]}" r="24" fill="url(#pgGlow)"/>${seedSvg(LOST[0], LOST[1], 13, 30)}<path d="M${LOST[0] + 9},${LOST[1] - 24}l2.2,5.6 5.6,2.2 -5.6,2.2 -2.2,5.6 -2.2,-5.6 -5.6,-2.2 5.6,-2.2z" fill="#FFFFFF" stroke="#FFE7A0" stroke-width=".8"/></g>`;

const OPEN = 0, LOOP = 9;
const FRAME = new Frame(STANCE, [-30, 0, 30], [-15, 15]);
type Raw = { body: Record<string, number>; hands: [Reach?, Reach?] };
/** 1: tilted, leaning away to her left, one hand pressing the crown straight (polite), the other out for balance.
 *  3: stretched, up on her toes, pulled up by the crown that springs up, one hand still holding it, the other trailing low. */
const RAW: Raw[] = [
  // 0 push: the far arm only, elbow out beside the hood, the flat palm on the outside of the crown's lean
  { body: { px: -10, py: 6, roll: -10, bend: -8, bend2: -4, hr: -8, hy: 4, tall: 0.97, x0: -26, x1: 20, heel1: 30 }, hands: [{ at: [-98, -40], on: 'world', z: 2 }, { at: [112, 112], on: 'world', z: -4 }] },
  // 1 squash: elbows out left and right, both hands laid on top of the crown, pressing it down
  { body: { px: 0, py: 18, roll: 0, bend: 4, bend2: 2, hr: 2, hy: 0, tall: 0.86, x0: -30, x1: 30, heel0: 0, heel1: 0, y0: 0, y1: 0 }, hands: [{ at: [-8, -50], on: 'world', z: 4, turn: 30 }, { at: [150, 70], on: 'world', z: -4 }] },
  // 2 spring: up on her toes, arms flung out
  { body: { px: -6, py: -36, roll: -6, bend: -6, bend2: -4, hr: -16, hy: -4, tall: 1.1, x0: -14, x1: 16, y0: -16, y1: -16, heel0: 60, heel1: 60 }, hands: [{ at: [-156, -36], on: 'world', z: 6 }, { at: [156, -26], on: 'world', z: -8 }] },
  // 3 reach: a tightrope reach on one leg, head up, the back leg high, the low hand well out in front
  { body: { px: -30, py: -38, roll: -24, bend: -4, bend2: -2, hr: -22, hy: -6, tall: 0.98, x0: -12, x1: 46, y0: 0, y1: -74, heel0: 24, heel1: 10 }, hands: [{ at: [-166, 136], on: 'world', z: 8 }, { at: [112, -36], on: 'world', z: -6 }] },
  // 4 pick: thumb and finger on the seed; the hem stays above the floor
  { body: { px: -30, py: -34, roll: -20, bend: -16, bend2: -4, hr: -20, hy: -6, tall: 0.97, x0: -12, x1: 46, y0: 0, y1: -62, heel0: 24, heel1: 10 }, hands: [{ at: [-166, 154], on: 'world', z: 8 }, { at: [112, -30], on: 'world', z: -6 }] },
  // 5 show: upright, the seed up between finger and thumb at her left shoulder, a proud look at it
  { body: { px: -4, py: 0, roll: -4, bend: -2, bend2: -2, hr: -4, hy: 4, tall: 1, x0: -20, x1: 22, y0: 0, y1: 0, heel0: 0, heel1: 20 }, hands: [{ at: [-168, 4], on: 'world', z: 14, elbow: [1, 0.3, 0.3], way: [0, 1] }, { at: [118, 96], on: 'world', z: -6 }] },
  // 6 pat: the near hand pats the pouch from outside, the far hand on the other side of the fruit, head tilted
  { body: { px: 2, py: 4, roll: 4, bend: 2, bend2: 0, hr: 4, hy: 8, tall: 0.98, x0: -22, x1: 22, y0: 0, y1: 0, heel0: 0, heel1: 0 }, hands: [{ at: [-62, 94], on: 'world', z: 24 }, { at: [82, 126], on: 'world', z: 14 }] },
  // 7 start: weight on one leg, the near hand on the strap, the far hand hanging loose, looking far off
  { body: { px: 6, py: 2, roll: 3, bend: 0, bend2: 0, hr: -2, hy: -4, tall: 1, x0: -18, x1: 26, y0: 0, y1: 0, heel0: 0, heel1: 28 }, hands: [{ at: [-96, 118], on: 'world', z: 0 }, { at: [10, 96], on: 'world', z: 18 }] },
  // 8 pat, hand lifted
  { body: { px: 2, py: 2, roll: 4, bend: 2, bend2: 0, hr: 4, hy: 8, tall: 0.99, x0: -22, x1: 22, y0: 0, y1: 0, heel0: 0, heel1: 0 }, hands: [{ at: [-62, 94], on: 'world', z: 24 }, { at: [84, 110], on: 'world', z: 14 }] },
  // 10 down: on the way to the reach the arm swings out wide past the fruit, the hand in sight
  { body: { px: -18, py: -20, roll: -18, bend: -4, bend2: -2, hr: -14, hy: -6, tall: 1.02, x0: -12, x1: 36, y0: 0, y1: -40, heel0: 30, heel1: 20 }, hands: [{ at: [-186, 50], on: 'world', z: 12, elbow: [1, 0.2, 0.3], way: [0, 1] }, { at: [118, -30], on: 'world', z: -6 }] },
  // 9 lift: the seed comes up along her side, never behind her
  { body: { px: -16, py: -16, roll: -14, bend: -6, bend2: -2, hr: -10, hy: 0, tall: 0.99, x0: -16, x1: 30, y0: 0, y1: -20, heel0: 10, heel1: 10 }, hands: [{ at: [-182, 100], on: 'world', z: 12, way: [0, 1] }, { at: [116, 40], on: 'world', z: -6 }] },
];
export const PG_POSES = RAW.map((r) => reach(FRAME, r.body, r.hands));
const P = PG_POSES, at = (a: number, t: number, to: Move['to'], feel: Move['feel'] = 'soft'): Move => ({ at: a, in: t, feel, to });
const beats: Move[] = [at(-1.2, 0.5, P[7]), at(0.85, 0.4, P[0]), at(2.05, 0.32, P[1]), at(3.2, 0.24, P[2]), at(3.98, 0.3, P[9]), at(4.42, 0.34, P[3]), at(5.05, 0.3, P[4]),
  at(5.42, 0.3, P[10]), at(5.72, 0.3, P[5]), at(6.62, 0.32, P[6]), at(7.02, 0.12, P[8]), at(7.16, 0.12, P[6]), at(7.32, 0.12, P[8]), at(7.46, 0.14, P[6]), at(8.3, 0.55, P[7])];
/** Where the crown points, degrees from straight up (positive: to her right, our left): 1 tipped to the seed though she presses; 3 straight up. */
const TIPS: [number, number][] = [[0, -135], [1.02, -135], [1.36, -75], [1.5, -80], [1.62, -72], [1.72, -78], [1.82, -150], [1.94, -128], [2.04, -138], [2.12, -135],
  [2.34, 0], [3.95, 0], [4.18, -150], [4.32, -128], [4.44, -138], [4.54, -135], [5.55, -135], [5.95, 62], [6.05, 52], [6.12, 60], [6.5, 60], [6.58, -12], [6.66, 12],
  [6.74, -10], [6.82, 8], [6.9, -5], [6.98, 3], [7.06, 0], [7.4, 0], [8.05, 60], [8.32, 60], [8.78, -140], [8.88, -132], [9, -135]];
/** squash of the crown: 1 pressed flat, below 0 stretched */
const SQS: [number, number][] = [[0, 0], [2.32, 0], [2.42, 1], [3.2, 1], [3.3, -0.45], [3.4, 0.2], [3.5, -0.12], [3.6, 0.05], [3.7, 0], [9, 0]];
const WIDES: [number, number][] = [[0, 0], [2.32, 0], [2.42, 1], [3.18, 1], [3.3, -0.25], [3.42, 0.12], [3.55, -0.05], [3.65, 0], [9, 0]];
/** after each stop the fruit wobbles */
const STOPS = [1.3, 4.95, 5.4, 6.0, 6.9, 7.18, 7.18, 7.48, 7.48];
const wob = (t: number) => STOPS.reduce((w, s) => (t > s ? w + 0.07 * Math.exp(-(t - s) / 0.22) * Math.sin((2 * Math.PI * (t - s)) / 0.26) : w), 0);
const inn = (t: number, a: number, b: number) => (t >= a && t < b ? 1 : 0);
/** the seed: on the floor; in her hand; flicked into the pouch (click); then it hops out and rolls back to its place */
const HANDT = 5.4, FLICK = 6.1, CLICK = 6.66, HOP = 8.35, BOUNCE = 8.62, ROLL = 8.76, LAND = 8.9;
const POUCH: [number, number] = [86, 136], PV: [number, number] = [4.9, 149.8];
let FLICKAT: [number, number] = [-114, 39];
const arc = (a: [number, number], b: [number, number], k: number, h: number): [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - h * 4 * k * (1 - k)];
const trk = (K: [number, number][], t: number) => { for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const [a, x] = K[i - 1], [b, y] = K[i]; return x + (y - x) * ss((t - a) / (b - a)); } return 0; };
const tipAt = (t: number) => trk(TIPS, t);
const lin = (K: [number, number][], t: number) => { for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const [a, x] = K[i - 1], [b, y] = K[i]; return x + (y - x) * ((t - a) / (b - a)); } return 0; };
const TOP: [number, number, number] = [-6, -62, 0];

export const pomegranate3: Costume = {
  own: () => ({ crownN: { on: 'world', at: [0, 0, 0] }, hopSh: { on: 'world', at: [0, 0, 0] }, lost: { on: 'world', at: [0, 0, 0] } }),
  id: 'pomegranate3', who: { body: 1, skin: 3, hair: 0, beard: 0 }, stance: STANCE, heads: [-30, 0, 30], swaps: [-15, 15], film: { bg: PAPER.slice(1), at: [-14, 40], high: 470 },
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, near = F.near, far = F.far, head = headShade(f, v, F.pose, 3, 13);
    const L = legTube([13, 12, 11, 10, 9.5]), leg = (i: 0 | 1) => ({ name: `leg${i}`, svg: mass([tube(L.pts(legs[i]), L.w, v, 9)], STOCK, { dx: -3, dy: -2 }), on: (p: number[]) => F.leg(i, p[0], p[1]), cell: 5 });
    const foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, SHOE, '#C8B88A', { toes: [[0, 15]] }));
    const B = turned(GOWN, v, 0.36);
    // (six soft segments down the fruit, light on each one, a warm yellow blush on one side, fine freckles, a deeper second shade
    //  under the belly and down the shade side)
    const ribs = [-150, -90, -30, 30, 90, 150].map((th) => GOWN.line([[th, 62], [th + 2, 80], [th + 3, 110], [th + 3, 150], [th + 2, 180], [th, 191]], v)).join('');
    const lights = [-120, -60, 0, 60].map((th) => GOWN.decal(th - 6, 96, oval(0, 0, 7, 24, 16, -8), v)).join('');
    const blush = GOWN.decal(-40, 118, oval(0, 0, 44, 50, 28, -12), v), blush2 = GOWN.decal(-46, 110, oval(0, 0, 24, 28, 24, -12), v);
    const freckles = [[-60, 100], [-30, 92], [-50, 140], [-18, 126], [12, 110], [-70, 128], [30, 150], [-36, 160], [52, 120], [6, 170], [-84, 150], [24, 84]].map(([th, y]) => GOWN.decal(th, y, oval(0, 0, 1.8, 1.4, 8), v)).join('');
    const deep2 = [GOWN.decal(30, 186, oval(0, 0, 120, 9, 28), v), GOWN.decal(118, 130, oval(0, 0, 26, 52, 24), v)];
    // (the pouch at her hip: half a pomegranate, open at the top, two rows of big seeds with one dark empty place; a wide cream strap)
    const PTH = 66, PY = 146, bowl = GOWN.decal(PTH, PY, Array.from({ length: 21 }, (_, i) => { const t = Math.PI * (i / 20); return [-40 * Math.cos(t), 32 * Math.sin(t)] as [number, number]; }), v);
    const pith = GOWN.decal(PTH, PY - 1, oval(0, 0, 40, 9, 28), v), inside = GOWN.decal(PTH, PY - 1, oval(0, 0, 35, 6.5, 28), v);
    const seedsAt: [number, number, boolean][] = [[-22, -5, true], [-8, -6, true], [6, -6, true], [20, -5, true], [-28, 0, true], [-14, 1, true], [0, 1, false], [14, 1, true], [28, 0, true]];
    const seedsOf = (all: boolean) => seedsAt.map(([x, y, on]) => all || on ? fill(GOWN.decal(PTH + x * 0.5, PY + y, oval(0, 0, 6, 7.5, 12), v), SEED, ` stroke="${INK}" stroke-width="1.3"`) + fill(GOWN.decal(PTH + x * 0.5 - 1, PY + y - 2.4, oval(0, 0, 2, 2.4, 8), v), SEEDHI) : fill(GOWN.decal(PTH + x * 0.5, PY + y, oval(0, 0, 6, 6, 12), v), '#3A0614')).join('');
    const strap = GOWN.line([[-62, 60], [-22, 76], [16, 102], [PTH - 10, PY - 8]], v);
    const over = fill(blush, '#F09A5A', ' fill-opacity=".34"') + fill(blush2, '#F6B866', ' fill-opacity=".24"') + fill(lights, '#FF8A9C', ' fill-opacity=".38"') + `<path d="${ribs}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-opacity=".55" stroke-linecap="round"/>` +
      fill(freckles, '#FFE2A0', ' fill-opacity=".75"') +
      `<path d="${strap}" fill="none" stroke="#6A5A34" stroke-width="11" stroke-linecap="round"/><path d="${strap}" fill="none" stroke="${SCARF.c}" stroke-width="8" stroke-linecap="round"/>` + mass([bowl], { ...RUBY, c: '#C8203E', hi: '#F2B84A' }, { dx: 2, dy: 3 }) + fill(pith, PITH, ` stroke="${INK}" stroke-width="1.4"`) + fill(inside, '#6A0A20');
    const gown = mass([GOWN.outline(v)], RUBY, { ...lit(B, 'cloth', RUBY, { k: 1 }), over, cast: [head], deep: deep2 });
    const S = turned(SKIRT, v, 0.36), skirt = mass([SKIRT.outline(v)], UNDER, { ...lit(S, 'cloth', UNDER, { k: 0.8 }) });
    const C = turned(CAPE, v, 0.36), cape = mass([CAPE.outline(v)], SCARF, { ...lit(C, 'cloth', SCARF, { k: 0.7 }), over: `<path d="${CAPE.line(Array.from({ length: 37 }, (_, i) => [-180 + i * 10, 90] as [number, number]), v)}" fill="none" stroke="${MINT.c}" stroke-width="6"/>` });
    const [skinC, skinS] = COSTUME_KIT.skin[f.skin], tone: Tone = { c: skinC, sh: skinS, op: 0.95, ink: '#7E3A2C', inkW: 1.5 };
    const W3: [number, number, number] = [21, 19, 16], sleeve = (i: 0 | 1) => [...inkArm(k, i, W3, SLEEVE), k.arm(i, W3, SLEEVE, { band: [2.6, 12] }), ...cuffLine(k, i, 10, SLEEVE, { name: `end${i}` })];
    const cuff = (i: 0 | 1) => clothCuff(k, i, { tone: SCARF, trim: MINT.c, w: [16, 18.5], long: 12, back: 9 });
    return [
      ...k.floor({ rx: 84, tint: '#6A1030' }),
      { name: 'lost', svg: lostArt(), on: 'lost', placed: true, cell: 6, box: [-260, 120, 200, 120] as [number, number, number, number], when: { by: 'seen', is: 1 } },
      leg(far), foot(far), leg(near), foot(near),
      { name: 'skirt', svg: skirt, on: (p) => F.trunk(p[1]), morph: [SKIRT_DROP], cell: 5 },
      { name: 'gown', svg: gown, deep: k.deep(deepLathe(GOWN, v)), on: (p) => F.trunk(p[1]), morph: [k.breath(), DROP, WIDE, WAVE], cell: 5 },
      { name: 'pseeds', svg: seedsOf(false), on: (p) => F.trunk(p[1]), morph: [k.breath(), DROP, WIDE, JIG], cell: 4, when: { by: 'full', is: 0 } },
      { name: 'pseedsF', svg: seedsOf(true), on: (p) => F.trunk(p[1]), morph: [k.breath(), DROP, WIDE, JIG], cell: 4, when: { by: 'full', is: 1 } },
      ...sleeve(far), ...k.hand(far, { k: 1, tone }), cuff(far),
      ...sleeve(near), ...k.hand(near, { k: 1, tone }), cuff(near),
      { name: 'cape', svg: cape, deep: k.deep(deepLathe(CAPE, v)), on: (p) => F.trunk(p[1]), cell: 5 },
      HEAD,
      // (the far hand again over the crown while it pushes the bent crown back: otherwise it is behind her hood)
      ...CROWN_STEPS.map((deg, i) => ({ name: `crown${i}`, svg: crownArt(deg), on: 'crownN', placed: true, cell: 5, box: [-110, -110, 220, 150] as [number, number, number, number], when: { by: 'ca', is: i } })),
      { name: 'lostF', svg: lostArt(), on: 'lost', placed: true, cell: 6, box: [-260, 120, 200, 120] as [number, number, number, number], when: { by: 'fly', is: 1 } },
      { name: 'hopSh', svg: `<ellipse cx="${LOST[0]}" cy="${GROUND - 1}" rx="11" ry="3.2" fill="#3A2A20" fill-opacity=".28"/>`, on: 'hopSh', placed: true, cell: 6, box: [-180, 190, 40, 20] as [number, number, number, number], when: { by: 'hop', is: 1 } },
      { name: 'hopS', svg: seedSvg(LOST[0], LOST[1], 13, 30), on: 'lost', placed: true, cell: 6, box: [-180, 160, 40, 50] as [number, number, number, number], when: { by: 'hop', is: 1 } },
      // (hands that press or push the crown are drawn again over it)
      ...([far, near] as const).flatMap((i) => ([...k.hand(i, { k: 1, tone }), cuff(i)].filter(Boolean) as any[]).map((h) => ({ ...h, name: `${h.name}O`, when: h.when ? { by: i === 0 ? 'hov0' : 'hov1', is: 1, and: h.when } : { by: i === 0 ? 'hov0' : 'hov1', is: 1 } }))),
    ];
  },
  head(f, v) {
    const T = turned(SHELL, v, 0.36);
    const [well, face, hood] = HOOD.pieces(f, v, { paint: lit(T, 'cloth', SCARF, { k: 0.8 }) as never, rimPaint: { dx: -3, dy: -3 } as never });
    return [well, face, hood];
  },
  play: { open: OPEN, loop: LOOP, base: {}, beats, lag: {}, own(q) {
    // (the crown sits on the head and turns with it, then by its own tip)
    const H = q.P.head;
    const t = q.t, sq = lin(SQS, t), sx = 1 + 0.55 * sq, sy = 1 - 0.5 * sq, R = Array.from(H).slice(0, 9);
    q.P.crownN = mat(R.map((v, i) => v * (i % 3 === 0 ? sx : i % 3 === 1 ? sy : 1)), place(H, q.F.rests.head, TOP));
    const H0 = Array.from(q.P.hand0), tip = [32, 0], h0 = [H0[9] + H0[0] * tip[0] + H0[1] * tip[1], H0[10] + H0[3] * tip[0] + H0[4] * tip[1]];
    const pv = Array.from(q.P.pelvis).slice(9) as number[], pouch: [number, number] = [POUCH[0] + pv[0] - PV[0], POUCH[1] + pv[1] - PV[1]];
    const floor1: [number, number] = [-34, LOST[1]], floor2: [number, number] = [-100, LOST[1]];
    const u = (a: number, b: number) => (t - a) / (b - a);
    const at2: [number, number] = t < HANDT || t >= LAND ? LOST : t < FLICK ? [h0[0] - 2, h0[1] + 2] : t < CLICK ? arc(FLICKAT, pouch, u(FLICK, CLICK), 240)
      : t < HOP ? pouch : t < BOUNCE ? arc(pouch, floor1, u(HOP, BOUNCE), 70) : t < ROLL ? arc(floor1, floor2, u(BOUNCE, ROLL), 16) : arc(floor2, LOST, 1 - (1 - u(ROLL, LAND)) ** 2, 0);
    q.P.lost = mat([1, 0, 0, 0, 1, 0, 0, 0, 1], [at2[0] - LOST[0], at2[1] - LOST[1], 0]);
    if (t >= FLICK - 0.1 && t < FLICK) FLICKAT = [h0[0] - 2, h0[1] + 2];
    q.p.seen = t < HANDT || t >= LAND ? 1 : 0; q.p.fly = t >= HANDT && t < CLICK ? 1 : 0; q.p.hop = t >= HOP && t < LAND ? 1 : 0;
    { const hgt = Math.max(0, LOST[1] - at2[1]), k = Math.max(0.45, 1 - hgt / 120); q.P.hopSh = mat([k, 0, 0, 0, k, 0, 0, 0, 1], [at2[0] - LOST[0] * k, (GROUND - 1) * (1 - k), 0]); } q.p.full = t >= CLICK && t < HOP ? 1 : 0;
    const bump = (c: number) => (t > c && t < c + 0.2 ? Math.sin((Math.PI * (t - c)) / 0.2) : 0);
    q.p.jig = bump(CLICK) + 0.7 * bump(HOP - 0.08) + 0.35 * (bump(7.08) + bump(7.38));
    q.p.hov0 = inn(t, 0.95, 1.9) || inn(t, 2.12, 3.3); q.p.hov1 = 0;
    q.p.ca = Math.max(0, Math.min(14, Math.round((tipAt(t) + 150) / 15))); q.p.wave = 1; q.p.drop = ss(-(q.C.py ?? 0) / 14); q.p.wide = trk(WIDES, t) + wob(t);
  }, faces: {
    kind: { xp: 'happy', gaze: [0, 0], act: { mouth: 'smile' } },
    far: { xp: 'happy', gaze: [0.75, -0.3], act: { mouth: 'smile' } },
    up: { xp: 'happy', gaze: [0.35, -1], act: { mouth: 'smile' } },
    follow: { xp: 'happy', gaze: [0.6, 0.5], act: { mouth: 'smile' } },
    look: { xp: 'think', gaze: [-0.55, -0.85], act: { mouth: 'side' } },
    push: { xp: 'think', gaze: [-0.6, -0.9], act: { mouth: 'flat' } },
    press: { xp: 'think', gaze: [0, -0.7], act: { mouth: 'flat', low: [0.6, 0.6] } },
    wow: { xp: 'wow', gaze: [0, -0.9], act: { mouth: 'oh' } },
    spot: { xp: 'wow', gaze: [-0.8, 0.5], act: { mouth: 'oh' } },
    reach: { xp: 'think', gaze: [-0.8, 0.6], act: { mouth: 'side' } },
    glad: { xp: 'happy', gaze: [-0.6, -0.2], act: { mouth: 'smile' } },
    rest: { xp: 'happy', gaze: [0, 0], act: { mouth: 'cheer', lids: { l: [0.7, 0.7], r: [0.7, 0.7], arch: 1, shut: true } } },
    peek: { xp: 'happy', gaze: [0.7, -0.7], act: { mouth: 'flat', lids: { l: [0.88, 0.88], r: [0.12, 0.28], shut: true } } },
    oops: { xp: 'wow', gaze: [-0.7, 0.4], act: { mouth: 'oh' } },
  }, mood: [[0, 'far'], [0.45, 'look'], [1.0, 'push'], [2.05, 'press'], [3.2, 'wow'], [4.3, 'spot'], [4.6, 'reach'], [5.42, 'glad'], [5.98, 'up'], [6.5, 'follow'], [6.7, 'rest'], [8.1, 'peek'], [8.4, 'oops'], [8.7, 'far']],
  hands: [[[0, 'loose'], [0.85, 'flat'], [2.0, 'flat'], [3.2, 'open'], [5.1, 'pinch'], [6.15, 'open'], [6.6, 'fist'], [8.35, 'flat']], [[0, 'flat'], [0.85, 'loose'], [2.0, 'fist'], [3.2, 'open'], [6.5, 'on'], [8.3, 'fist']]] },
};
