// The Sheep (rare), worn by a boy: an Awassi, the sheep of our own region. One clear shape: a lumpy cloud of cream wool from
// the neck to the knees, on thin chestnut legs that knock at the knees; a chestnut face hood with a curved nose, a paler
// muzzle, long soft ears hanging down, a tuft of wool on top, and behind him the broad fat tail that wobbles a beat late. Its feeling: embarrassed. Its joke: he gets the hiccups, and each hiccup puffs
// his wool bigger until only his eyes show. It arrives: a ball of wool alone; four thin dark legs drop out of it.
import { Egg, Lathe, View, fill, mass, oval, poly, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { deepEgg, deepLathe, type Costume, type Move, type Pose } from '../kit/build';
import { grown, turned, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { mat, type Mat, type V3 } from '../../rig/skeleton';
import { Hood, hoodEye, legTube, openTo, padFoot, pinch, watch, woolCuff, type EyeSpec } from '../kit/parts';

const WOOL: Tone = { c: '#F7EDD6', sh: '#9E8460', op: 0.34, hi: '#FFFAEC' }, COAL: Tone = { c: '#93502C', sh: '#40190A', op: 0.44, hi: '#C27E55' };
const INK = '#2A140A', PINK = '#C98468', HOOF = '#3A2418', WARM: P3 = [0.96, 0.88, 0.78];

/** Thin under the wool: the cloud is what you see. */
const TORSO = new Lathe([[50, 22, 21], [64, 30, 28, 0, 0], [86, 34, 32, 0, 2], [108, 36, 35, 0, 3], [128, 36, 35, 0, 3], [146, 33, 31, 0, 2], [158, 24, 22, 0, 1], [164, 0, 0]]);
const SKULL = new Lathe([[-92, 0, 0, 0, -2], [-86, 40, 40, 0, -2], [-72, 63, 61, 0, -1], [-48, 76, 72, 0, 0], [-14, 78, 74, 0, 2], [18, 73, 68, 0, 3], [42, 62, 56, 0, 4], [58, 49, 43, 0, 4], [66, 34, 29, 0, 3]]);
const HOOD = new Hood({ shell: SKULL, tone: COAL, open: [50, 49, 9], rim: [62, 61, 7], rimTone: { ...WOOL, hi: '#FFFFFF' }, lining: '#2A1206', well: '#5A2C14', dusk: WARM });
const EYE: EyeSpec = { at: [42, -42, 58], r: 13, dir: [0.62, 0.02, 0.78], w: 10, h: 11, iris: '#2B1A10', ball: { ...COAL, sh: '#2A1206' }, lid: '#A0603A', lit: '#B06C44', ink: INK, open: { glow: '#7A4A2A', pupil: '#0A0604' }, pupil: [0.36, 0.42] };

/** A cloud: round puffs laid over an egg, the ones facing us last; each puff its own small lit face. */
function cloud(e: Egg, v: View, rows: number, r: number, puff = 1): string {
  const S: [number, string][] = [];
  for (let i = 0; i < rows; i++) {
    const lat = -0.92 + (1.84 * i) / Math.max(1, rows - 1), c = Math.sqrt(Math.max(0.03, 1 - lat * lat)), m = Math.max(3, Math.round(3 + 6 * c));
    for (let j = 0; j < m; j++) {
      const t = ((j + (i % 2) * 0.5) / m) * Math.PI * 2, d: P3 = [c * Math.sin(t), lat, c * Math.cos(t)], p = e.pt(d, 0.96);
      if (v.z(d) < -0.35) continue;
      const [x, y] = v.at(p), k = r * puff * (0.86 + 0.14 * Math.sin(i * 5.1 + j * 2.3)), o = poly(soften(oval(x, y, k, k * 0.92, 14), 3));
      const curl = (i * 7 + j * 3) % 5 !== 1 ? '' : `<path d="M${(x - k * 0.35).toFixed(1)},${(y + k * 0.1).toFixed(1)} q${(k * 0.15).toFixed(1)},${(-k * 0.45).toFixed(1)} ${(k * 0.5).toFixed(1)},${(-k * 0.25).toFixed(1)} q${(k * 0.2).toFixed(1)},${(k * 0.2).toFixed(1)} ${(-k * 0.1).toFixed(1)},${(k * 0.32).toFixed(1)}" fill="none" stroke="#D9C59E" stroke-width="${(k * 0.08).toFixed(1)}" stroke-linecap="round"/>`;
      S.push([v.z(p), mass([o], WOOL, { dx: -k * 0.42, dy: -k * 0.42 }) + curl]);
    }
  }
  return S.sort((a, b) => a[0] - b[0]).map((q) => q[1]).join('');
}
const MUZZLE = new Egg([0, -56, 80], [19, 40, 23], 30);
/** A sheep's eye seated in the head: dark, round, a heavy sleepy lid over its top half. */
function sheepEye(v: View, at: P3): string {
  const [x, y] = v.at(at), w = 10, h = 9.5, ball = poly(oval(x, y, w, h, 18)), lidY = y - h * 0.05;
  const lid = `M${(x - w - 1).toFixed(1)},${lidY.toFixed(1)} A${w + 1},${h + 1} 0 0 1 ${(x + w + 1).toFixed(1)},${lidY.toFixed(1)} Z`;
  return fill(ball, '#1E120A') + fill(poly(oval(x + 1.5, y + 2, 5, 4.6, 12)), '#6A4428') + fill(poly(oval(x - 2.5, y + 1, 2.4, 2, 8)), '#FFFFFF', ' fill-opacity=".85"')
    + `<path d="${lid}" fill="#A0603A"/><path d="M${(x - w - 1.5).toFixed(1)},${lidY.toFixed(1)} Q${x.toFixed(1)},${(lidY + 2.5).toFixed(1)} ${(x + w + 1.5).toFixed(1)},${lidY.toFixed(1)}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
}
/** The cream stripe down the long nose and the pale nose tip. */
function blaze(onM: (p: P3) => P2): string {
  const C = [-0.28, -0.05, 0.18, 0.38, 0.55].map((y) => [y, Math.sqrt(Math.max(0, 1 - y * y))]);
  const L = C.map(([y, z], i): P2 => onM([-0.2 * (0.55 + i * 0.16), y, z])), R = C.map(([y, z], i): P2 => onM([0.2 * (0.55 + i * 0.16), y, z]));
  const tip = onM([0, 0.6, 0.8]);
  return fill(poly(soften([...L, ...R.reverse()], 5)), '#F3DDBA') + fill(poly(soften(oval(tip[0], tip[1], 21, 13, 20), 2)), '#EBC6A6');
}
/** Each hiccup flaps the hanging ears up about their roots, a beat late (`ef`). */
const EAR_FLAP = { by: 'ef', d: (_: V3, x: number, y: number): V3 => { const d = Math.sign(x) || 1, a = 0.75 * Math.max(0, Math.min(1, (Math.abs(x) - 50) / 20)); return [d * (y - 14) * a * 0.6, -d * (x - d * 60) * a, 0]; } };
const FLEECE = new Egg([0, 98, -6], [80, 50, 62]);
const TUFT = new Egg([0, -80, 2], [76, 35, 72]);
/** The fat tail: a broad soft cushion of wool hanging behind the hips, below the fleece. */
const FAT_TOP: P3 = [0, 126, -48], LOBES = [-1, 1].map((d) => new Egg([d * 24, 152, -46], [32, 30, 22]));
/** Two smooth lobes with a crease between them, a little warmer than the fleece, so it reads as its own shape. */
function fatTail(v: View): string {
  const [x0, y0] = v.at([0, 128, -40]), [x1, y1] = v.at([0, 176, -40]);
  return mass(LOBES.map((e) => e.outline(v, 18)), { c: '#EEDDB6', sh: '#9E7E52', op: 0.36, hi: '#FFF6DE' }, { dx: -8, dy: -8, inner: `<path d="M${x0.toFixed(1)},${y0.toFixed(1)} Q${(x0 + 3).toFixed(1)},${((y0 + y1) / 2).toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}" fill="none" stroke="#B8955F" stroke-width="3" stroke-linecap="round" stroke-opacity=".7"/>` });
}

/** Embarrassed: knees knocked in, toes turned in, one hand rubbing the back of his neck, the other tugging at his wool. */
const STANCE: Stance<SuitPose> = { deg: -22, kid: true, pose: {
  still: true, xp: 'happy', post: { hip: -4, chest: 6, hips: -0.06, shoulders: 0.1 },
  arms: [{ s: [-30, 78, 0], e: [-76, 112, -4], h: [-62, 96, 46] }, { s: [30, 78, 0], e: [56, 94, -26], h: [42, 100, -50] }],
  legs: [[[-20, 146, 2], [-4, 174, 12], [-30, 199, 2]], [[20, 146, 0], [4, 174, 12], [30, 199, 0]]], feet: [{ yaw: -18 }, { yaw: -14 }],
  head: { x: 0, turn: -4, tilt: 12, gaze: [-0.7, -0.55] },
} };

// The ball he arrives in (a sphere of the same wool) and the wool that puffs up with each hiccup (the fleece again, swelling
// from its bottom, drawn over his face). Both are pictures moved by world bones; `carry` takes a picture point along with
// his chest.
const BALL = new Egg([0, 22, 4], [126, 126, 116]), BR = 126, PUFF_AT: P3 = [0, 104, -6];
const BG = '#7DB8E8';
const spot = (F: Frame) => { const a = F.ankle; return [(a[0][0] + a[1][0]) / 2, F.ground] as P2; };
function carry(P: Record<string, Mat>, F: Frame, a: P2): V3 {
  const M = P.chest, r = F.rests.chest;
  return [M[0] * (a[0] - r[0]) + M[1] * (a[1] - r[1]) + M[9], M[3] * (a[0] - r[0]) + M[4] * (a[1] - r[1]) + M[10], 0];
}
const ballSvg = (v: View) => mass([BALL.outline(v, 20)], WOOL, { dx: -24, dy: -20 }) + cloud(BALL, v, 5, 40);
const puffSvg = (v: View) => mass([FLEECE.outline(v, 18)], WOOL, { dx: -20, dy: -14 }) + cloud(new Egg(FLEECE.o, [FLEECE.r[0], FLEECE.r[1], FLEECE.r[2] + 30]), v, 4, 36);

const OPEN = 2.6, LOOP = 9.0;
/** On four thin legs under the ball: crouched, arms straight down as front legs. */
const FOUR: Pose = { up: 0, py: 14, press: 0.04, tall: 0.95, hp: -20, a0: 141, b0: 266, a1: 28, b1: 144 };
const H1 = 3.0, H2 = 4.1, H3 = 5.2, PFF = 6.75, TINY = 8.2;
const wob = (at: number, k: number): Move[] => [{ at, in: 0.09, feel: 'snap', to: { tw: k } }, { at: at + 0.11, in: 0.12, feel: 'snap', to: { tw: -0.7 * k } }, { at: at + 0.25, in: 0.14, feel: 'snap', to: { tw: 0.4 * k } }, { at: at + 0.41, in: 0.3, feel: 'pop', to: { tw: 0 } }];
const hic = (at: number, up: number, fp: number, fpw = 1, hold = 0): Move[] => [
  ...wob(at + 0.16 + hold, 1),
  { at: at + 0.06, in: 0.12, feel: 'snap', to: { ef: 1 } }, { at: at + 0.22 + hold, in: 0.3, feel: 'pop', to: { ef: -0.18 } }, { at: at + 0.6 + hold, in: 0.35, feel: 'soft', to: { ef: 0 } },
  { at, in: 0.07, feel: 'snap', to: { up, press: -0.1, tall: 1.08, hp: -12, hr: -4, s0: -8, s1: -8, a0: 128, b0: 210, a1: -32, b1: 300, heel0: 22, heel1: 22, fp, fpw } },
  { at: at + 0.1 + hold, in: 0.22, feel: 'soft', to: { up: 0, heel0: 0, heel1: 0 } },
  { at: at + 0.3 + hold, in: 0.08, feel: 'snap', to: { press: 0.07, tall: 0.95, hp: 4, s0: 4, s1: 4 } },
  { at: at + 0.38 + hold, in: 0.2, feel: 'pop', to: { press: 0, tall: 1, hp: 0, hr: 0, s0: 0, s1: 0 } },
];
const shiver = (at: number, n: number, k: number): Move[] => Array.from({ length: n + 1 }, (_, i) => ({ at: at + i * 0.05, in: 0.05, feel: 'snap', to: i === n ? { hr: 0, twist: 0 } : { hr: (i % 2 ? -1 : 1) * k, twist: (i % 2 ? -1 : 1) * k * 0.7 } }) as Move);
const beats: Move[] = [
  // (the ball falls in alone; he waits under the floor)
  { at: -0.05, in: 0.01, feel: 'snap', to: { ...FOUR, up: -120, wbf: 1, skf: 1, wck: 0, wbx: 0, wby: 760, wbs: 1, wsq: 1, fp: 1, fpw: 1 } },
  ...[0.25, 0.5, 0.75, 1].map((f, i) => ({ at: i * 0.075, in: 0.075, feel: 'snap', to: { wby: 760 - (760 - BR) * f * f, wsq: 1 + 0.08 * f } }) as Move),
  { at: 0.3, in: 0.05, feel: 'snap', to: { wsq: 0.7 } }, { at: 0.35, in: 0.14, feel: 'snap', to: { wsq: 1.1, wby: BR + 70 } },
  { at: 0.49, in: 0.13, feel: 'soft', to: { wby: BR, wsq: 1 } }, { at: 0.62, in: 0.05, feel: 'snap', to: { wsq: 0.84 } }, { at: 0.67, in: 0.18, feel: 'pop', to: { wsq: 1 } },
  { at: 0.9, in: 0.08, feel: 'snap', to: { wsq: 1.04 } }, { at: 0.98, in: 0.1, feel: 'pop', to: { wsq: 0.96 } },
  // (it gathers itself, hops, and comes down on four thin legs)
  { at: 1.12, in: 0.1, feel: 'snap', to: { wsq: 0.84 } }, { at: 1.22, in: 0.14, feel: 'snap', to: { wsq: 1.06, wby: BR + 120 } },
  { at: 1.36, in: 0.005, feel: 'snap', to: { skf: 0, up: 0, wck: 1, py: -40, wsq: 1 } },
  { at: 1.37, in: 0.16, feel: 'soft', to: { py: 14 } },
  { at: 1.53, in: 0.07, feel: 'snap', to: { press: 0.14, tall: 0.86, wsq: 0.9 } }, { at: 1.6, in: 0.2, feel: 'pop', to: { press: 0.04, tall: 0.95, wsq: 1 } },
  ...shiver(1.7, 6, 3),
  // (he stands up out of it; the ball shrinks to his fleece and his head pops out of the top)
  { at: 2.05, in: 0.16, feel: 'snap', to: { py: -8, bend: 0, press: -0.05, tall: 1.05, hp: 6, wbs: 0.6 } },
  { at: 2.2, in: 0.005, feel: 'snap', to: { wbf: 0 } },
  { at: 2.2, in: 0.34, feel: 'pop', to: 'rest', lag: { a1: 0.06, b1: 0.06 } },
  // the hiccups: each one jolts him off the floor, higher each time, and puffs his wool bigger
  ...hic(H1, 10, 1.03),
  { at: H1 + 0.6, in: 0.3, feel: 'soft', to: 'rest' },
  ...hic(H2, 20, 1.13),
  { at: H2 + 0.6, in: 0.3, feel: 'soft', to: 'rest' },
  ...hic(H3, 50, 1.13, 1.45, 0.3),
  { at: H3 + 0.92, in: 0.3, feel: 'soft', to: { a0: 141, b0: 266, a1: 28, b1: 144 } },
  // only his eyes show... then the air goes out with a shiver
  { at: PFF, in: 0.2, feel: 'snap', to: { fp: 1, fpw: 1, press: 0.08, tall: 0.94 } }, ...shiver(PFF, 5, 4),
  { at: PFF + 0.3, in: 0.24, feel: 'pop', to: { press: 0, tall: 1, s0: -7, s1: -7 } },
  { at: PFF + 0.85, in: 0.3, feel: 'soft', to: { s0: 0, s1: 0 } },
  // ...and one tiny one more: a little jump, a little puff, then he catches it and smiles
  { at: TINY, in: 0.05, feel: 'snap', to: { up: 3, press: -0.04, tall: 1.03, fp: 1.03, hp: -5 } },
  { at: TINY + 0.08, in: 0.16, feel: 'soft', to: { up: 0, press: 0, tall: 1, fp: 1, hp: 0 } },
  { at: LOOP - 0.3, in: 0.25, feel: 'soft', to: 'rest' },
];

export const sheep: Costume = {
  own: (F) => { const [cx, gy] = spot(F), [bx, by] = F.view.at(BALL.o), [px, py] = F.view.at(PUFF_AT), [tx, ty] = F.view.at(FAT_TOP); return { ft: { on: 'world', at: [tx, ty, 0] }, wb: { on: 'world', at: [bx, by, 0] }, wsh: { on: 'world', at: [cx, gy, 0] }, low: { on: 'world', at: [cx, gy, 0] }, pf: { on: 'world', at: [px, py, 0] } }; },
  id: 'sheep', who: { body: 2, skin: 1, hair: 1, eyes: 2, brows: 0, cheeks: 1 }, stance: STANCE, heads: [0], swaps: [],
  film: { bg: '7DB8E8', at: [0, -10], high: 440 },
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, L = legTube([15, 14, 11.5, 10.5, 10]), D = legs.map((q) => tube(L.pts(q), L.w, v, 9)), torso = TORSO.outline(v);
    const far = F.far, near = F.near, trunkDeep = deepLathe(TORSO, v), fleece = cloud(FLEECE, v, 4, 36);
    const [cx, gy] = spot(F);
    const foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, COAL, HOOF, { toes: [[-6, 9], [6, 9]], long: 0.8 }));
    const cuff = (i: 0 | 1) => woolCuff(k, i, WOOL, { c: 15, open: openTo(k, i), points: 6, down: 10 });
    return [
      ...k.floor({ rx: 80 }),
      { name: 'ballShadow', svg: fill(poly(oval(cx, gy + 2, 100, 14, 24)), '#5E8FC0', ' fill-opacity=".55"'), on: 'wsh', placed: true, cell: 20, fade: 'wbf', box: [cx - 110, gy - 16, 220, 34] as [number, number, number, number] },
      ...k.hand(1), k.arm(1, [12, 10.5, 9.5], COAL), cuff(1),
      { name: 'legFar', svg: mass([D[far]], COAL, { dx: -6, dy: -4, cast: [pinch(v, legs[far])] }), on: (p) => F.leg(far, p[0], p[1]), cell: 7 }, foot(far),
      { name: 'legNear', svg: mass([D[near]], COAL, { dx: -6, dy: -4, cast: [pinch(v, legs[near])] }), on: (p) => F.leg(near, p[0], p[1]), cell: 7 }, foot(near),
      { name: 'body', svg: mass([torso], COAL, { dx: -99, dy: 0 }), deep: trunkDeep, on: (p) => F.trunk(Math.min(160, p[1])), cell: 8 },
      { name: 'fleece', svg: mass([FLEECE.outline(v, 18)], WOOL, { dx: -20, dy: -14, cast: [headShade(f, v, F.pose, 4, 13)] }) + fleece, deep: deepEgg(FLEECE.o, FLEECE.r, v), on: (p) => F.trunk(Math.min(160, Math.max(60, p[1]))), morph: [k.breath()], cell: 7, fade: 'flv', box: [-200, -40, 400, 300] },
      'head',
      ...k.hand(0), k.arm(0, [12, 10.5, 9.5], COAL), cuff(0),
      { name: 'puff', svg: puffSvg(v), on: 'pf', placed: true, cell: 9, fade: 'pfv', box: [-260, -200, 520, 420] },
      { name: 'skirt', svg: fill(`M${cx - 300},${gy - 420}H${cx + 300}V${gy + 300}H${cx - 300}Z`, BG), on: 'low', placed: true, cell: 60, fade: 'skf', box: [cx - 302, gy - 422, 604, 724] as [number, number, number, number] },
      { name: 'ball', svg: ballSvg(v), on: 'wb', placed: true, cell: 12, fade: 'wbf', box: [-300, -260, 600, 520] },
    ];
  },
  head(f, v, k, s) {
    const z = (p: P3) => v.z(p);
    const ears = [-1, 1].map((d) => { const e = new Egg([d * 96, 34, 4], [46, 16, 10], 0, d * -22, d * 38); return [z(e.o), mass([e.outline(v)], COAL, { dx: -4, dy: -3, inner: fill(new Egg([e.o[0] + d * 2, e.o[1] + 1, e.o[2] + 4], [32, 7, 3], 0, d * -22, d * 38).outline(v), PINK) })] as [number, string]; });
    const [well, face, hood] = HOOD.pieces(f, v, {});
    const tuft = { name: 'tuft', on: 'head', svg: cloud(TUFT, v, 3, 25), deep: deepEgg(TUFT.o, TUFT.r, v), cell: 8, box: [-200, -220, 400, 260] as [number, number, number, number] };
    const back = ears.filter((e) => e[0] < 0).map((e) => e[1]).join(''), front = ears.filter((e) => e[0] >= 0).map((e) => e[1]).join('');
    const EYES: P3[] = [[-40, -64, 62], [40, -64, 62]], seen = EYES.filter((e) => z([e[0] * 1.6, e[1], e[2]]) > z([0, e[1], 0]) - 40);
    const onM = (p: P3) => v.at(MUZZLE.pt(p, 1)), [nx, ny] = onM([0, 0.72, 0.69]);
    const nostrils = [-1, 1].map((d) => { const [x, y] = onM([d * 0.34, 0.62, 0.7]); return fill(poly(soften(oval(x, y, 3.6, 2.4, 10), 1)), '#3A1A0C'); }).join('');
    const mouth = `<path d="M${(nx - 7).toFixed(1)},${(ny + 7).toFixed(1)} Q${nx.toFixed(1)},${(ny + 10).toFixed(1)} ${(nx + 7).toFixed(1)},${(ny + 7).toFixed(1)}" fill="none" stroke="#121117" stroke-width="2.4" stroke-linecap="round"/>`;
    const facing = z([0, 0, 100]) - z([0, 0, 0]) > -20;
    const muzzle = { name: 'muzzle', on: 'head', svg: mass([MUZZLE.outline(v, 18)], { c: '#A8653E', sh: '#5A2A12', op: 0.42, hi: '#D69A70' }, { dx: -7, dy: -7 }) + (facing ? blaze(onM) + nostrils + mouth : ''), deep: deepEgg(MUZZLE.o, MUZZLE.r, v), cell: 8 };
    const eyeP = { name: 'sheepEyes', on: 'head', svg: seen.map((e) => sheepEye(v, e)).join(''), cell: 8 };
    return [{ name: 'earsBack', on: 'head', svg: back, cell: 10, box: [-230, -160, 460, 320], morph: [EAR_FLAP] }, well, face, hood, tuft, muzzle, eyeP, { name: 'earsFront', on: 'head', svg: front, cell: 10, box: [-230, -160, 460, 320], morph: [EAR_FLAP] }];
  },
  play: {
    open: OPEN, loop: LOOP, base: { ef: 0, lid: 0.1, tw: 0, wbf: 0, skf: 0, wck: 0, wbx: 0, wby: BR, wbs: 1, wsq: 1, fp: 1, fpw: 1 }, beats,
    faces: {
      shy: { xp: 'happy', gaze: [-0.7, 0.4], act: { mouth: 'smile' } },
      pop: { xp: 'wow', gaze: [0.2, 0.3], act: { mouth: 'oh' } },
      hic: { xp: 'wow', gaze: [0, 0.6], act: { mouth: 'oh' } },
      down: { xp: 'wow', gaze: [0.1, -0.8], act: { mouth: 'worry' } },
      side: { xp: 'wow', gaze: [-0.9, 0.1], act: { mouth: 'worry' } },
      side2: { xp: 'wow', gaze: [0.9, 0.1], act: { mouth: 'worry' } },
      us: { xp: 'wow', gaze: [0, 0], act: { mouth: 'worry' } },
      phew: { xp: 'happy', gaze: [-0.6, 0.2], act: { mouth: 'smile' } },
    },
    mood: [[0, 'shy'], [2.2, 'pop'], [2.6, 'shy'], [H1, 'hic'], [H1 + 0.45, 'down'], [H1 + 0.9, 'shy'], [H2, 'hic'], [H2 + 0.45, 'down'], [H2 + 0.95, 'us'], [H3, 'hic'], [H3 + 0.5, 'side'], [H3 + 0.85, 'side2'], [H3 + 1.2, 'us'], [PFF + 0.25, 'phew'], [TINY, 'hic'], [TINY + 0.3, 'phew']],
    hands: [[[0, 'fist'], [2.2, 'pinch'], [H1, 'open'], [H1 + 0.6, 'pinch'], [H2, 'open'], [H2 + 0.6, 'pinch'], [H3, 'open'], [H3 + 0.6, 'pinch']], [[0, 'fist'], [H1, 'open'], [H1 + 0.6, 'fist'], [H2, 'open'], [H2 + 0.6, 'fist'], [H3, 'open'], [H3 + 1.0, 'fist']]],
    own(q) {
      const { P, F, C } = q, [cx, gy] = spot(F), [bx, by] = F.view.at(BALL.o), [px, py] = F.view.at(PUFF_AT);
      const free: V3 = [cx + C.wbx, gy - C.wby * C.wsq, 0], held = carry(P, F, [bx, by - 6]), k = Math.max(0, Math.min(1, C.wck));
      const at: V3 = [free[0] + (held[0] - free[0]) * k, free[1] + (held[1] - free[1]) * k, 0], sx = C.wbs * (2 - C.wsq), sy = C.wbs * C.wsq;
      P.wb = mat(grown(turned(0), sx, sy), at);
      P.wsh = mat(grown(turned(0), (1 - k) * Math.max(0.3, 1 - (C.wby - BR) / 500) + k, 1), [at[0], gy, 0] as V3);
      { const [tx, ty] = F.view.at(FAT_TOP), w = C.tw, fs = C.fp * (1 + (C.fpw - 1) * 0.6); P.ft = mat(grown(turned(w * 7), fs * (1 + 0.07 * w), fs * (1 - 0.09 * w)), carry(P, F, [tx, ty])); }
      P.low = mat(grown(turned(0), 1, 1), [cx, gy, 0] as V3);
      P.pf = mat(grown(turned(0), C.fp * C.fpw, C.fp * (1 - (C.fpw - 1) * 0.3)), carry(P, F, [px, py + 30 * (C.fpw - 1)]));
      q.p.ef = C.ef; q.p.wbf = C.wbf > 0.5 ? 1 : 0; q.p.flv = q.p.wbf && C.wbs > 0.95 ? 0 : 1; q.p.skf = C.skf > 0.5 ? 1 : 0; q.p.pfv = C.fp > 1.01 ? 1 : 0;
      watch(q, [[0, 2], [H1, 1], [H3 + 0.5, 1]], [2.9, 7.6]);
    },
  },
};
export type { Pose };
void shift;
