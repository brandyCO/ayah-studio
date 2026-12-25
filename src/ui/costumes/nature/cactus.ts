// The Cactus (rare), worn by a woman; "he" below is the cactus. Black outline: one tall stiff column with a round top, two thick arms bent straight
// up at the elbow like a desert saguaro, and the whole of it planted in a pink flowerpot, his short legs out underneath.
// Two colours: mint green, ribbed and spiny, and pink (the pot, the rim round his face, the flower). Nobody else in the set
// is stiff: his body never bends, all of him acts with his arms and his face.
// A yellow balloon drifts down and he wants it, but he is all spines and it only wants to go up. He reaches, freezes a hair
// from a spine, and with held breath takes it between his bare palms; it squeezes out, bonks the spines on his head and
// does not burst: a flower pops open under it and holds it up, until it floats away and he waves it goodbye.
// It arrives by being watered: a flowerpot with a little round cactus in it; a drop falls, it gulps and swells; another,
// bigger; one too many, it trembles, and he shoots up out of the pot, hops onto his feet, and out pop his arms, one, two.
import { Lathe, View, fill, mass, oval, poly, tube, type P2, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { mat, place, type V3 } from '../../rig/skeleton';
import { HEAD, deepLathe, type Art, type Costume, type Move, type Now, type Pose } from '../kit/build';
import { type Frame, type Stance, type SuitPose } from '../kit/frame';
import { Hood, legTube, padFoot, woolCuff, openTo } from '../kit/parts';

const MINT: Tone = { c: '#5FD3A2', sh: '#16735A', op: 0.46, hi: '#B4F4D6' }, RIB = '#2E9A78', SPINE = '#FFF8E8';
const POT: Tone = { c: '#C8215E', sh: '#6A0A2E', op: 0.5, hi: '#F0608E' }, RIM: Tone = { c: '#E64C84', sh: '#8A1240', op: 0.45, hi: '#FF96BC' };
const STOCK: Tone = { c: '#1E5A48', sh: '#0A2A20', op: 0.5, hi: '#2E7A62' }, SHOE: Tone = { c: '#8E1446', sh: '#40061E', op: 0.5, hi: '#C23A6E' };
const PETAL: Tone = { c: '#FF5C9A', sh: '#A3124E', op: 0.45, hi: '#FFC2DA' }, HEART = '#FFD23F', SOIL = '#4A2A1A';
const PAPER = '#F2A9CF', WATER: Tone = { c: '#7FD4F7', sh: '#2C7FC0', op: 0.45, hi: '#E9FBFF' };

/** The top of the column, round his face: a round dome, then straight down. */
const SHELL = new Lathe([[-114, 0, 0, 0, -4], [-110, 28, 26, 0, -4], [-98, 48, 45, 0, -3], [-78, 62, 58, 0, -2], [-50, 69, 64, 0, -1], [-10, 72, 67, 0, 0], [30, 72, 67, 0, 1], [62, 71, 66, 0, 2], [84, 71, 66, 0, 2], [104, 70, 65, 0, 2]]);
const HOOD = new Hood({ shell: SHELL, tone: MINT, open: [52, 53, 6], rim: [59, 60, 5], rimTone: RIM, lining: '#0E4A38', well: '#14604A', sh: [-22, -10] });
/** The rest of the column, straight down into the pot. */
const COL = new Lathe([[48, 64, 60], [60, 71, 66], [124, 71, 66], [132, 64, 60]]);
/** The pot: a thick rim, then sides that narrow to the bottom. */
/** The pot's rim alone: drawn again over his hood's lower edge, so the hood always tucks into the pot. */
const RIML = new Lathe([[106, 82, 76], [110, 86, 80], [124, 86, 80], [128, 78, 72]]);
const POTL = new Lathe([[106, 82, 76], [110, 86, 80], [124, 86, 80], [128, 78, 72], [184, 56, 52], [188, 0, 0]]);
const TRUNKV: V3 = [0, 176, 0];

/** How he stands: square, stiff, his arms bent up like a saguaro's (one higher), head tipped, smiling at you. */
const STANCE: Stance<SuitPose> = { deg: -20, kid: false, pose: {
  still: true, xp: 'happy', post: { hip: 2, chest: -2, hips: -0.03, shoulders: 0.04 },
  arms: [{ s: [-64, 72, 0], e: [-124, 88, 8], h: [-130, 26, 16], hand: 'palm' }, { s: [64, 70, 0], e: [122, 62, -6], h: [128, -2, 4], hand: 'palm' }],
  legs: [[[-20, 150, 2], [-24, 176, 6], [-26, 199, 4]], [[20, 150, 0], [26, 176, 8], [30, 199, 4]]], feet: [{ yaw: -12 }, { yaw: 22 }],
  head: { x: 0, turn: -8, tilt: 8, gaze: [0, -0.2] },
} };

/** A tuft of spines: three short pale strokes fanning out from one point, pointing `a` (radians). */
function tuft(x: number, y: number, a: number, s = 1): string {
  return [-0.55, 0, 0.55].map((d, i) => { const l = (i === 1 ? 8 : 6) * s; return `M${x.toFixed(1)},${y.toFixed(1)}l${(Math.cos(a + d) * l).toFixed(1)},${(Math.sin(a + d) * l).toFixed(1)}`; }).join('');
}
const spines = (d: string, w = 2.2) => `<path d="${d}" stroke="${SPINE}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
/** Ribs on a lathe as seen: grooves running down it, with spine tufts along them; and tufts poking out of its edges. */
function ribbed(L: Lathe, v: View, y0: number, y1: number, ths: number[]): string {
  let groove = '', lit = '', tf = '';
  for (const th of ths) {
    const pts: P2[] = []; for (let y = y0; y <= y1; y += 6) { const p = L.pt(th, y); if (v.z(p) > 4) pts.push(v.at(p)); }
    if (pts.length < 2) continue;
    groove += `M${pts.map((p) => p.map((n) => n.toFixed(1)).join(',')).join('L')}`;
    lit += `M${pts.map((p) => `${(p[0] + 3.5).toFixed(1)},${p[1].toFixed(1)}`).join('L')}`;
    for (let y = y0 + 12, j = 0; y < y1 - 4; y += 32, j++) { const p = L.pt(th, y + (Math.round(th) % 2 ? 11 : 0)); if (v.z(p) > 10) { const [x, yy] = v.at(p); tf += tuft(x, yy, -Math.PI / 2 + (th / 90) * 1.2, 1.25); } }
  }
  return `<path d="${groove}" stroke="${MINT.sh}" stroke-width="11" stroke-opacity=".16" fill="none" stroke-linecap="round"/><path d="${lit}" stroke="${MINT.hi}" stroke-width="4" stroke-opacity=".6" fill="none" stroke-linecap="round"/><path d="${groove}" stroke="${RIB}" stroke-width="3" fill="none" stroke-linecap="round"/>` + spines(tf, 2.8);
}
/** Tufts poking out past the outline, both sides, so the shape reads as spiny even small. */
function edgeTufts(L: Lathe, v: View, y0: number, y1: number, step = 30, inset = 2): string {
  let d = '';
  for (let y = y0; y <= y1; y += step) for (const s of [-1, 1]) { let best: P2 | null = null; for (let th = -100; th <= 100; th += 4) { const q = v.at(L.pt(th, y)); if (!best || q[0] * s > best[0] * s) best = q; } if (best) d += tuft(best[0] - s * inset, best[1], s > 0 ? -0.35 : Math.PI + 0.35, 1.05); }
  return spines(d, 2.4);
}
/** On each arm: three ribs along it and spine tufts on both edges (x 0 the shoulder to 108 the wrist, y across). */
function armRibs(): string {
  let tf = '';
  for (let x = 16; x < 100; x += 27) { tf += tuft(x, -19, -Math.PI / 2 - 0.3, 1.3) + tuft(x + 13, 19, Math.PI / 2 + 0.3, 1.3); }
  return `<path d="M4,-9L104,-7M4,7L104,6" stroke="${RIB}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M4,-6L104,-4" stroke="${MINT.hi}" stroke-width="2.4" stroke-opacity=".5" fill="none"/>` + spines(tf, 2.8);
}
/** The flower: a short stem, six round open petals, a yellow heart with dots. Drawn with its base at (0,0), up. */
function flowerArt(ox: number, oy: number): string { return `<g transform="translate(${ox} ${oy}) scale(1.5)">${flowerAt()}</g>`; }
function flowerAt(): string {
  const stem = `M-4,0Q-6,-14 -3,-26L3,-26Q6,-14 4,0Z`, cx = 0, cy = -38;
  const petals = Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2 + 0.3, x = cx + Math.cos(a) * 15, y = cy + Math.sin(a) * 13; return poly(oval(x, y, 13, 9, 20, (a * 180) / Math.PI)); });
  const leaf = `M2,-12C12,-22 24,-22 30,-16C22,-8 12,-6 2,-12Z`;
  return mass([leaf], MINT, { dx: 2, dy: 2 }) + mass([stem], { ...MINT, c: '#3FB888' }, { dx: 1, dy: 1 }) + mass(petals, PETAL, { dx: 3, dy: 4 })
    + fill(poly(oval(cx, cy, 9, 8, 20)), HEART) + fill(poly(oval(cx + 2, cy + 2, 6, 5, 16)), '#E89A14', ' fill-opacity=".6"')
    + [[-3, -3], [3, -2], [0, 3], [4, 3], [-4, 2]].map(([x, y]) => fill(poly(oval(cx + x, cy + y, 1.3, 1.3, 8)), '#8A4A08')).join('')
    + fill(poly(oval(cx - 10, cy - 8, 4, 2.4, 12, -30)), PETAL.hi!);
}

/** The little round cactus he was: a ball with ribs and spines, its foot in the soil at (0,0), about 100 units wide. */
function budArt(): string {
  const ball = poly(oval(0, -40, 50, 45, 60)), rib = (x: number) => `M${x * 0.45},-84Q${x * 1.7},-42 ${x * 0.7},4`;
  let tf = tuft(-7, -84, -Math.PI / 2 - 0.4, 1.4) + tuft(7, -84, -Math.PI / 2 + 0.4, 1.4);
  for (const [x, y] of [[-33, -52], [-16, -66], [2, -46], [19, -66], [34, -50], [-19, -28], [20, -26]]) tf += tuft(x, y, -Math.PI / 2 + x * 0.02, 1.1);
  for (const [x, y] of [[48, -52], [50, -32], [36, -72]]) tf += tuft(x, y, -0.35 - (y < -60 ? 0.5 : 0), 1.2) + tuft(-x, y, Math.PI + 0.35 + (y < -60 ? 0.5 : 0), 1.2);
  return mass([ball], MINT, { dx: -13, dy: -9, over: `<path d="${[-26, 0, 26].map(rib).join('')}" stroke="${RIB}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="${[-26, 0, 26].map((x) => rib(x + 2.4)).join('')}" stroke="${MINT.hi}" stroke-width="2.4" stroke-opacity=".5" fill="none"/>` }) + spines(tf, 2.6);
}
/** A drop of water, its round end at (0,0). */
const dropArt = () => mass(['M0,-62C8,-38 21,-24 21,-3A21,21 0 0 1 -21,-3C-21,-24 -8,-38 0,-62Z'], WATER, { dx: -6, dy: -4 }) + fill(poly(oval(-8, -5, 4.5, 8, 14, 20)), '#FFFFFF', ' fill-opacity=".9"');

/** The balloon: round, a little egg, a knot, its string hanging down; its middle at (0,0). */
const BR = 44, BALLOON: Tone = { c: '#FFD23F', sh: '#D98A0A', op: 0.5, hi: '#FFF3B8' };
const balloonArt = () => `<path d="M0,${BR + 8}C10,${BR + 34} 46,${BR + 46} 62,${BR + 84}" stroke="#7A5A3A" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
  + mass(['M0,' + -BR * 1.08 + 'C' + BR * 0.62 + ',' + -BR * 1.08 + ' ' + BR + ',' + -BR * 0.5 + ' ' + BR + ',0C' + BR + ',' + BR * 0.6 + ' ' + BR * 0.5 + ',' + BR * 0.98 + ' 0,' + BR * 0.98 + 'C' + -BR * 0.5 + ',' + BR * 0.98 + ' ' + -BR + ',' + BR * 0.6 + ' ' + -BR + ',0C' + -BR + ',' + -BR * 0.5 + ' ' + -BR * 0.62 + ',' + -BR * 1.08 + ' 0,' + -BR * 1.08 + 'Z', `M-7,${BR * 0.96}L7,${BR * 0.96}L4,${BR + 8}L-4,${BR + 8}Z`], BALLOON, { dx: -10, dy: -8 })
  + fill(poly(oval(-BR * 0.42, -BR * 0.5, 9, 14, 16, 30)), '#FFFFFF', ' fill-opacity=".85"') + fill(poly(oval(-BR * 0.12, -BR * 0.86, 3.5, 3.5, 10)), '#FFFFFF', ' fill-opacity=".8"');

const GROUND = 208, OPEN = 2.8, LOOP = 8;
/** The watering: when each drop lands, and how big he is after it (the last is one too many). */
const DROPS: [number, number][] = [[0.42, 0.78], [0.84, 1.06], [1.16, 1.34]], FALL = 0.26, SMALL = 0.52;
/** He shoots up inside the pot, takes it along onto his feet, lands. SUNK: how far the pot stands lower without his legs. */
const SHOOT = 1.44, HOP = 1.6, LAND = 1.86, ARM = [1.98, 2.26], SUNK = 18, BEADS: [number, number][] = [[-190, -190], [-80, -300], [88, -280], [200, -170]];
/** The round (see the top). */
const T = { spot: 0.1, drift: 0.15, reach: 1.15, freeze: 1.72, close: 2.42, caught: 3.3, slip: 4.25, bonk: 4.95, rest: 5.2, away: 6.55, duck: 7.2, back: 7.35 };
/** His arms at rest (the stance's angles). */
const R = { a0: 166.19250641437773, b0: 262.04463815838415, a1: -5.735238473368593, b1: 271.99228668652677 };
const REACH: Pose = { py: -6, tall: 1.03, heel0: 10, heel1: 10, hp: -12, hr: -4, a0: 206, b0: 252, a1: -26, b1: 290 };
const FREEZE: Pose = { py: 3, tall: 0.97, hp: -16, hr: 5, roll: -2, heel0: 0, heel1: 0, a0: 196, b0: 240, a1: -16, b1: 302 };
const CATCH: Pose = { py: -4, tall: 1.03, hp: -9, hr: 2, roll: 0, heel0: 8, heel1: 8, a0: 258, b0: 300, a1: -78, b1: 240 };
const APART: Pose = { py: -4, hp: -20, a0: 214, b0: 262, a1: -34, b1: 278 };
const beats: Move[] = [
  // (the opening: out of sight in the pot; up he shoots, long and thin; the pot comes along and he lands on his feet; out
  // pops one arm, then the other)
  { at: -0.05, in: 0.02, feel: 'soft', to: { up: -150, tall: 1.04, a0: 400, b0: 320, a1: -220, b1: 220 } },
  { at: SHOOT, in: 0.13, feel: 'drift', to: { up: -SUNK, tall: 1.2 } },
  { at: HOP, in: 0.13, feel: 'soft', to: { up: 34, tall: 1.06 } },
  { at: HOP + 0.13, in: 0.13, feel: 'drift', to: { up: 0, tall: 1.1 } },
  { at: LAND, in: 0.07, feel: 'soft', to: { tall: 0.84, py: 6, press: 0.07 } },
  { at: LAND + 0.07, in: 0.16, feel: 'soft', to: { tall: 1.05, py: -4, press: 0 } },
  { at: LAND + 0.23, in: 0.2, feel: 'soft', to: { tall: 1, py: 0 } },
  { at: ARM[0], in: 0.16, feel: 'pop', to: { a0: R.a0, b0: R.b0, px: 4, roll: 3 } },
  { at: ARM[1], in: 0.16, feel: 'pop', to: { a1: R.a1, b1: R.b1, px: -3, roll: -3 } },
  { at: 2.48, in: 0.3, feel: 'soft', to: { px: 0, roll: 0, hr: 0 } },
  // (the round)
  { at: OPEN + T.spot, in: 0.25, feel: 'soft', to: { hr: -8, hp: -8 } },
  { at: OPEN + T.reach, in: 0.34, feel: 'soft', to: REACH, lag: { a0: 0.03, a1: 0.05, b0: 0.06, b1: 0.08 } },
  // (a hair from a spine: stiff)
  { at: OPEN + T.freeze, in: 0.07, feel: 'soft', to: FREEZE },
  { at: OPEN + T.freeze + 0.07, in: 0.5, feel: 'soft', to: { py: 2, tall: 0.975 } },
  // (very slowly the palms close round it)
  { at: OPEN + T.close, in: 0.82, feel: 'soft', to: CATCH, lag: { b0: 0.06, b1: 0.06 } },
  { at: OPEN + T.caught, in: 0.1, feel: 'soft', to: { tall: 0.95, py: 4, hr: 6 } },
  { at: OPEN + T.caught + 0.1, in: 0.22, feel: 'soft', to: { tall: 1.03, py: -4, hr: -4 } },
  { at: OPEN + T.caught + 0.34, in: 0.3, feel: 'soft', to: { tall: 1, py: 0, hr: 4 } },
  { at: OPEN + T.caught + 0.66, in: 0.3, feel: 'soft', to: { hr: -3 } },
  // (it squeezes out upwards: his hands spring apart)
  { at: OPEN + T.slip, in: 0.08, feel: 'soft', to: APART },
  // (bonk: squashed from the top, then up)
  { at: OPEN + T.bonk, in: 0.06, feel: 'soft', to: { tall: 0.88, py: 9, hp: -6 } },
  { at: OPEN + T.bonk + 0.06, in: 0.2, feel: 'soft', to: { tall: 1.04, py: -3, hp: -14 } },
  { at: OPEN + T.bonk + 0.26, in: 0.22, feel: 'soft', to: { tall: 1, py: 0 } },
  { at: OPEN + T.rest + 0.3, in: 0.5, feel: 'soft', to: { a0: R.a0, b0: R.b0, a1: R.a1, b1: R.b1, hp: -16, hr: 2 } },
  // (it floats away; a little wave)
  { at: OPEN + T.away, in: 0.4, feel: 'soft', to: { hp: -20, hr: 8, a1: -40, b1: 255 } },
  { at: OPEN + T.away + 0.4, in: 0.16, feel: 'soft', to: { b1: 285 } },
  { at: OPEN + T.away + 0.56, in: 0.16, feel: 'soft', to: { b1: 255 } },
  { at: OPEN + T.away + 0.72, in: 0.16, feel: 'soft', to: { b1: 285 } },
  { at: OPEN + T.back, in: 0.6, feel: 'soft', to: 'rest' },
];
const ease = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
/** A spring from 0 that overshoots and settles at 1. */
const boing = (u: number) => (u <= 0 ? 0 : 1 - Math.exp(-u * 7) * Math.cos(u * 15));
/** The watering: the pot stands on the floor by itself and the ball in it drinks, until he takes the pot along. */
function watered({ t, p, P, F }: Now): void {
  const potted = t < SHOOT, alone = t < HOP, n = DROPS.filter(([at]) => t >= at).length, since = n ? t - DROPS[n - 1][0] : 9, before = n > 1 ? DROPS[n - 2][1] : SMALL;
  // (a gulp: squashed flat by the drop, then it springs up to its new size; after the last one it trembles)
  const hit = n ? Math.exp(-since * 9) * Math.cos(since * 24) : 0, size = n ? before + (DROPS[n - 1][1] - before) * boing(since * 1.5) : SMALL, full = n === DROPS.length ? ease((t - DROPS[2][0] - 0.1) / 0.14) : 0, shiver = full * Math.sin(t * 95);
  const kx = size * (1 + 0.2 * hit) + shiver * 0.02, ky = size * (1 - 0.26 * hit) * (1 - 0.1 * ease((t - SHOOT + 0.1) / 0.08)), lean = shiver * 0.03;
  Object.assign(p, { potted: potted ? 1 : 0, cut: potted ? -90 : alone ? 13 : 99 });
  P.bud = mat([kx, lean, 0, 0, ky, 0, 0, 0, 1], [0, 112 + SUNK, 0] as V3);
  // (the pot: on the floor, a little squashed by every gulp, stretched as he leaves; then it is his)
  const push = alone ? 1 - 0.035 * hit + (potted ? 0.012 * shiver : 0.07 * ease((t - SHOOT) / 0.1)) : 1;
  P.pot = alone ? mat([2 - push, 0, 0, 0, push, 0, 0, 0, 1], [TRUNKV[0], GROUND - (188 - TRUNKV[1]) * push, 0] as V3) : P.trunk;
  if (alone) for (const b of ['floor', 'sole0', 'sole1']) P[b] = mat([1, 0, 0, 0, 1, 0, 0, 0, 1], F.rests[b]);
  // (the next drop on its way, faster and longer; its splash on the ball's top)
  const next = DROPS.find(([at]) => t < at && t >= at - FALL), top = 112 + SUNK - 84 * ky;
  p.dropOn = next ? 1 : 0; const u = next ? 1 - (next[0] - t) / FALL : 0, long = 1 + 0.35 * u;
  P.drop = mat([1 / Math.sqrt(long), 0, 0, 0, long, 0, 0, 0, 1], [0, -330 + (112 + SUNK - 84 * size + 330) * u ** 1.6, 0] as V3);
  const w = since / 0.42; p.splash = n && w < 1 ? 1 : 0;
  BEADS.forEach(([vx, vy], i) => { const s = Math.max(0.05, 1 - w * w); P[`bd${i}`] = mat([s, 0, 0, 0, s, 0, 0, 0, 1], [vx * (0.15 + since), (n ? top : 0) + vy * since + 800 * since * since, 0] as V3); });
}
/** The motes the flower puffs out: sideways, up. */
const MOTES: [number, number][] = [[-40, -70], [30, -90], [-12, -110], [46, -60], [-50, -40]];

/** The balloon's way: down from the sky, hovering over his spines, between his palms, up onto his head, on the flower, away. */
function balloonAt({ P, F, p }: Now, L: number, inLoop: boolean, top: V3, up: number): void {
  const h = [0, 1].map((i) => place(P[`hand${i}`], F.rests[`hand${i}`], F.rests[`hand${i}`])), mid = [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2 - 62];
  const mix = (a: number, b: number, u: number) => a + (b - a) * u, H = [h[1][0] - 62, h[1][1] - 34], seat = top[1] - 10 - BR * 0.98 - 74 * up;
  let x = 0, y = -2000, a = 0, kx = 1, ky = 1;
  if (inLoop && L > T.drift && L < T.away + 1.2) {
    if (L < T.freeze) { const u = ease((L - T.drift) / (T.freeze - T.drift)); x = mix(top[0] - 230, H[0], u) + 22 * Math.sin(L * 3.2) * (1 - u); y = mix(top[1] - 620, H[1], u); a = 10 * Math.sin(L * 3.2) * (1 - u); }
    else if (L < T.close) { x = H[0]; y = H[1] - 5 * Math.sin((L - T.freeze) * 6); a = 2 * Math.sin((L - T.freeze) * 5); }
    else if (L < T.slip) { const u = ease((L - T.close) / (T.caught - T.close)); x = mix(H[0], mid[0], u); y = mix(H[1], mid[1], u); const sq = L > T.caught ? 0.12 * Math.exp(-(L - T.caught) * 5) : 0; kx = 1 - 0.1 * u - sq; ky = 1 + 0.06 * u + sq; }
    else if (L < T.bonk) { const u = (L - T.slip) / (T.bonk - T.slip); x = mix(mid[0], top[0], u) + 26 * Math.sin(u * Math.PI); y = mix(mid[1], top[1] - 6 - BR * 0.98, u * u) - 70 * Math.sin(Math.min(1, u * 1.6) * Math.PI) * (1 - u * 0.5); const sq = 0.14 * Math.exp(-u * 8); kx = 1 - sq; ky = 1 + sq; a = 10 * Math.sin(u * 5); }
    else if (L < T.away) { const u = L - T.bonk, sq = Math.exp(-u * 7) * Math.cos(u * 22); x = top[0]; y = seat - 4 * Math.sin(u * 3); kx = 1 + 0.18 * sq; ky = 1 - 0.2 * sq; a = 3 * Math.sin(u * 2.6); }
    else { const u = L - T.away; x = top[0] + 150 * u; y = seat - 700 * u + 180 * u * u; const sq = 0.16 * Math.exp(-u * 6); kx = 1 - sq; ky = 1 + sq; a = 14 * u; }
  }
  p.bOn = y > -1500 ? 1 : 0; const c = Math.cos((a * Math.PI) / 180), s = Math.sin((a * Math.PI) / 180);
  P.balloon = mat([c * kx, -s * ky, 0, s * kx, c * ky, 0, 0, 0, 1], [x, y, 0] as V3);
}

export const cactus: Costume = {
  id: 'cactus', who: { body: 1, skin: 4, hair: 0, beard: 0 }, stance: STANCE, heads: [0, 30], swaps: [15], film: { bg: PAPER.slice(1), at: [0, -40], high: 700 },
  own: (F) => { const [[tx, ty]] = F.inHead([0, -112, 0]); return { trunk: { on: 'pelvis', at: TRUNKV }, flower: { on: 'head', at: [tx, ty, 0] }, pot: { on: 'pelvis', at: TRUNKV }, bud: { on: 'world', at: [0, 0, 0] }, drop: { on: 'world', at: [0, 0, 0] }, balloon: { on: 'world', at: [0, 0, 0] }, ...Object.fromEntries(BEADS.map((_, i) => [`bd${i}`, { on: 'world', at: [0, 0, 0] }])), ...Object.fromEntries(MOTES.map((_, i) => [`mo${i}`, { on: 'world', at: [0, 0, 0] }])) }; },
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, L = legTube([15, 14, 13, 12, 12]), D = legs.map((q) => tube(L.pts(q), L.w, v, 9));
    const foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, SHOE, '#E46A96'));
    // (the column: ribbed and spiny; the pot: soil at its top behind the column, a thick rim, a band of shine)
    const col = mass([COL.outline(v)], MINT, { dx: -16, dy: -8, cast: [headShade(f, v, F.pose, 4, 12)], over: ribbed(COL, v, 50, 126, [-60, -30, 0, 30, 60]) });
    const soil = fill(poly(oval(v.x([0, 108, 0]), 108, 78, 9, 40)), SOIL);
    const pot = mass([POTL.outline(v)], POT, { dx: -14, dy: -4, over: `<path d="M-62,156Q0,166 62,156" stroke="${POT.hi}" stroke-width="5" stroke-opacity=".5" fill="none" stroke-linecap="round"/>` })
      + mass([new Lathe([[106, 82, 76], [110, 86, 80], [124, 86, 80], [128, 78, 72]]).outline(v)], RIM, { dx: -8, dy: -4 });
    const S = (i: 0 | 1) => F.arms[i][0];
    const socket = (i: 0 | 1) => fill(poly(oval(S(i)[0], S(i)[1], 16, 18, 24)), MINT.sh, ' fill-opacity=".35"');
    // (each arm twice: behind the column, tucked in, until it pops out; then in front)
    const arm = (i: 0 | 1, out: 0 | 1): Art[] => {
      const w = out ? { by: `out${i}`, is: 1 } : { by: `bh${i}`, is: 1 }, wa = { by: `out${i}`, is: out }, and = (a: Art, ww = w): Art => ({ ...a, name: a.name + (out ? '' : 'B'), when: a.when ? { ...a.when, and: ww } : ww });
      return [...k.hand(i).map((a) => and(a)), and({ ...(k.arm(i, [24, 22, 20], MINT) as Art) }, wa), and(k.onArm(i, armRibs(), [0, -28, 112, 56]) as Art, wa), and(woolCuff(k, i, MINT, { open: openTo(k, i), c: 21, points: 6, tip: 6 }) as Art)];
    };
    return [
      ...k.floor({ rx: 80, tint: '#7A2A52' }),
      { name: 'legFar', svg: mass([D[F.far]], STOCK, { dx: -6, dy: -4 }), on: (p) => F.leg(F.far, p[0], p[1]), cell: 7 }, foot(F.far),
      { name: 'legNear', svg: mass([D[F.near]], STOCK, { dx: -6, dy: -4 }), on: (p) => F.leg(F.near, p[0], p[1]), cell: 7 }, foot(F.near),
      ...arm(0, 0), ...arm(1, 0),
      { name: 'soil', svg: soil, on: 'pot', plain: true, cell: 12 },
      { name: 'bud', svg: budArt(), on: 'bud', placed: true, plain: true, cell: 9, box: [-68, -104, 136, 116], when: { by: 'potted', is: 1 } },
      { name: 'col', svg: col + edgeTufts(COL, v, 66, 120), deep: deepLathe(COL, v), on: 'trunk', cell: 8 },
      { name: 'pot', svg: pot, deep: deepLathe(POTL, v), on: 'pot', plain: true, cell: 8 },
      HEAD,
      { name: 'rim', svg: mass([RIML.outline(v)], POT, { dx: -14, dy: -4 }), deep: deepLathe(RIML, v), on: 'pot', plain: true, cell: 8 },
      { name: 'sock0', svg: socket(0), on: 'chest', cell: 10, when: { by: 'out0', is: 1 } }, { name: 'sock1', svg: socket(1), on: 'chest', cell: 10, when: { by: 'out1', is: 1 } },
      ...arm(0, 1), ...arm(1, 1),
      { name: 'flower', svg: flowerArt(F.own.flower.at[0], F.own.flower.at[1]), on: 'flower', placed: true, cell: 6, box: [F.own.flower.at[0] - 60, F.own.flower.at[1] - 104, 120, 110], when: { by: 'bloom', is: 1 } },
      { name: 'balloon', svg: balloonArt(), on: 'balloon', placed: true, plain: true, cell: 6, box: [-BR - 14, -BR - 14, 2 * BR + 28, 2 * BR + 130], when: { by: 'bOn', is: 1 } },
      ...MOTES.map((_, i): Art => ({ name: `mo${i}`, svg: fill(poly(oval(0, 0, 3.4, 3.4, 12)), HEART), on: `mo${i}`, placed: true, cell: 4, box: [-6, -6, 12, 12], when: { by: `mo${i}On`, is: 1 } })),
      // (the water: one drop used three times, and what splashes)
      { name: 'drop', svg: dropArt(), on: 'drop', placed: true, plain: true, cell: 8, box: [-26, -68, 52, 92], when: { by: 'dropOn', is: 1 } },
      ...BEADS.map((_, i): Art => ({ name: `bd${i}`, svg: mass([poly(oval(0, 0, 10, 10, 18))], WATER, { dx: -3, dy: -3 }), on: `bd${i}`, placed: true, plain: true, cell: 6, box: [-14, -14, 28, 28], when: { by: 'splash', is: 1 } })),
    ];
  },
  head(f, v) {
    const on = ribbed(SHELL, v, -96, 100, [-56, -28, 28, 56]) + edgeTufts(SHELL, v, -84, 98, 32, 9);
    const [well, face, hood] = HOOD.pieces(f, v, { on, cast: [headShade(f, v, { still: true, arms: [{}, {}] } as never, 4, 12)] });
    // (a tuft of spines on top)
    const [x, y] = v.at([0, -112, 0]);
    const top = { name: 'topTuft', svg: spines(tuft(x - 6, y + 2, -Math.PI / 2 - 0.4, 1.3) + tuft(x + 8, y + 3, -Math.PI / 2 + 0.4, 1.3), 2.6), on: 'head', deep: () => v.z([0, -112, 0]) + 20, cell: 12 };
    return [well, face, hood, top];
  },
  play: {
    open: OPEN, loop: LOOP, beats, lag: { hp: 0.04, hr: 0.03, roll: 0.03 },
    faces: {
      pop: { xp: 'wow', gaze: [0, -0.3], act: { mouth: 'oh' } }, hi: { xp: 'happy', gaze: [0.2, -0.2] },
      spot: { xp: 'excited', gaze: [-0.7, -0.8], act: { mouth: 'cheer' } }, want: { xp: 'happy', gaze: [-0.2, -0.95], act: { mouth: 'smile' } },
      stiff: { xp: 'wow', gaze: [-0.3, -0.9], act: { mouth: 'oh' } }, hush: { xp: 'wow', gaze: [-0.1, -0.9], act: { mouth: 'grit' } },
      got: { xp: 'happy', gaze: [0, -0.9], act: { mouth: 'cheer' } }, up: { xp: 'wow', gaze: [0, -0.95], act: { mouth: 'gasp' } },
      wince: { xp: 'peace', gaze: [0, 0], act: { mouth: 'grit' } }, joy: { xp: 'happy', gaze: [0, -0.95], act: { mouth: 'cheer' } },
      bye: { xp: 'happy', gaze: [0.6, -0.9], act: { mouth: 'smile' } },
    },
    mood: [[0, 'pop'], [ARM[1] + 0.02, 'hi'], [OPEN + T.spot + 0.01, 'spot'], [OPEN + T.reach + 0.2, 'want'], [OPEN + T.freeze + 0.01, 'stiff'], [OPEN + T.close + 0.1, 'hush'], [OPEN + T.caught + 0.01, 'got'], [OPEN + T.slip + 0.01, 'up'], [OPEN + T.bonk + 0.01, 'wince'], [OPEN + T.bonk + 0.42, 'joy'], [OPEN + T.away + 0.1, 'bye'], [OPEN + T.back + 0.4, 'hi']],
    hands: [[[0, 'open'], [OPEN + T.close, 'flat'], [OPEN + T.slip, 'open']], [[0, 'open'], [OPEN + T.close, 'flat'], [OPEN + T.slip, 'open']]],
    own(q: Now) {
      const { t, p, P, F, C } = q;
      const L = Math.round((((t - OPEN) % LOOP) + LOOP) % LOOP * 1e5) / 1e5, inLoop = t >= OPEN;
      // (the column and its pot: one stiff piece, only tipping with his hips, squashed and stretched from the floor)
      const rb = ((C.roll ?? 0) * 0.6 * Math.PI) / 180, tl = C.tall ?? 1, kx = 1 / Math.sqrt(tl), rc = Math.cos(rb), rs = Math.sin(rb);
      P.trunk = mat([rc * kx, -rs * tl, 0, rs * kx, rc * tl, 0, 0, 0, 1], place(P.pelvis, F.rests.pelvis, TRUNKV) as V3);
      // (the arms come out of hiding one at a time)
      for (const i of [0, 1]) { p[`out${i}`] = t > ARM[i] + 0.15 ? 1 : 0; p[`bh${i}`] = t > ARM[i] + 0.11 && !p[`out${i}`] ? 1 : 0; }
      watered(q);
      // (the flower: springs up out of his top, wobbling, stays while he is delighted, ducks back in)
      const kick = inLoop && L > T.away - 0.12 && L < T.away + 0.3 ? 0.35 * Math.sin(((L - T.away + 0.12) / 0.42) * Math.PI) : 0;
      const up = kick + (inLoop ? boing((L - T.bonk - 0.04) / 0.9) * (1 - ease((L - T.duck) / 0.18)) : 0), wob = inLoop && L > T.bonk ? Math.sin((L - T.bonk) * 11) * Math.exp(-(L - T.bonk) * 2.2) * 0.35 : 0;
      p.bloom = up > 0.04 ? 1 : 0; const top = place(P.head, F.rests.head, F.own.flower.at), sc = Math.max(0.04, up), wc = Math.cos(wob), ws = Math.sin(wob);
      P.flower = mat([wc * (0.7 + 0.3 * sc), -ws * sc, 0, ws * (0.7 + 0.3 * sc), wc * sc, 0, 0, 0, 1], top as V3);
      balloonAt(q, L, inLoop, top, up);
      // (a puff of pollen as it opens)
      MOTES.forEach(([vx, vy], i) => {
        const u = L - T.bonk - 0.1 - i * 0.03, on = inLoop && u > 0 && u < 0.9; p[`mo${i}On`] = on ? 1 : 0;
        const s = on ? 1 - u / 0.9 : 0.05; P[`mo${i}`] = mat([s, 0, 0, 0, s, 0, 0, 0, 1], [top[0] + vx * Math.max(0, u), top[1] - 30 + vy * Math.max(0, u) + 60 * Math.max(0, u) ** 2, 0] as V3);
      });
    },
  },
};
