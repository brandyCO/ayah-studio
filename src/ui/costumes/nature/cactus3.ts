// The Cactus (rare), worn by a woman; "he" below is the cactus. Black outline: one tall stiff column with a round top, two thick arms bent straight
// up at the elbow like a desert saguaro, and the whole of it planted in a pink flowerpot, his short legs out underneath.
// Two colours: mint green, ribbed and spiny, and pink (the pot, the rim round his face, the flower). Nobody else in the set
// is stiff: his body never bends, all of him acts with his arms and his face.
// A yellow balloon drifts down and he wants it, but he is all spines and it only wants to go up. He reaches, freezes a hair
// from a spine, and with held breath takes it between his bare palms; it squeezes out, bonks the spines on his head and
// does not burst: a flower pops open under it and holds it up, until it floats away and he waves it goodbye.
// It arrives by being watered: a flowerpot with a little round cactus in it; a drop falls, it gulps and swells; another,
// bigger; one too many, it trembles, and he shoots up out of the pot, hops onto his feet, and out pop his arms, one, two.
import { Lathe, View, fill, leaf, mass, oval, poly, soften, tube, type P2, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { mat, place, type V3 } from '../../rig/skeleton';
import { HEAD, deepLathe, type Art, type Costume, type Move, type Now, type Pose } from '../kit/build';
import { type Frame, type Stance, type SuitPose } from '../kit/frame';
import { Hood, legTube, padFoot, woolCuff, openTo } from '../kit/parts';
import { inkArm } from '../kit/stuff';
import { COSTUME_KIT } from '../../figure';

const LINE = '#0B3B2E', MINT: Tone = { c: '#5FD3A2', sh: '#16735A', op: 0.46, hi: '#B4F4D6', ink: LINE, inkW: 1.4 }, RIB = '#2E9A78', SPINE = '#FFF8E8';
const POT: Tone = { c: '#C8215E', sh: '#6A0A2E', op: 0.5, hi: '#F0608E', ink: '#43061F', inkW: 1.5 }, RIM: Tone = { c: '#E64C84', sh: '#8A1240', op: 0.45, hi: '#FF96BC', ink: '#43061F', inkW: 1.5 };
const STOCK: Tone = { c: '#1E5A48', sh: '#0A2A20', op: 0.5, hi: '#2E7A62', ink: '#06201A' }, SHOE: Tone = { c: '#8E1446', sh: '#40061E', op: 0.5, hi: '#C23A6E', ink: '#30041A', inkW: 1.5 };
const PETAL: Tone = { c: '#FF5C9A', sh: '#A3124E', op: 0.45, hi: '#FFC2DA', ink: '#6A0A30', inkW: 1.5 }, HEART = '#FFD23F', SOIL = '#4A2A1A';
const PAPER = '#F2A9CF', WATER: Tone = { c: '#7FD4F7', sh: '#2C7FC0', op: 0.45, hi: '#E9FBFF', ink: '#1A4E80', inkW: 1.3 };

/** The top of the column, round his face: a round dome, then straight down. */
const SHELL = new Lathe([[-114, 0, 0, 0, -4], [-110, 28, 26, 0, -4], [-98, 48, 45, 0, -3], [-78, 62, 58, 0, -2], [-50, 69, 64, 0, -1], [-10, 72, 67, 0, 0], [30, 72, 67, 0, 1], [62, 71, 66, 0, 2], [84, 71, 66, 0, 2], [104, 70, 65, 0, 2]]);
const HOOD = new Hood({ shell: SHELL, tone: MINT, open: [52, 53, 6], rim: [59, 60, 5], rimTone: RIM, lining: '#0E4A38', well: '#14604A', sh: [-22, -10] });
/** The rest of the column, straight down into the pot. */
const COL = new Lathe([[48, 64, 60], [60, 71, 66], [84, 74, 69], [104, 79, 73], [114, 72, 67]]);
/** The pot: a thick rim, then sides that narrow to the bottom. */
/** The pot's rim alone: drawn again over his hood's lower edge, so the hood always tucks into the pot. */
const RIML = new Lathe([[106, 82, 76], [110, 86, 80], [124, 86, 80], [128, 78, 72]]);
const POTL = new Lathe([[106, 82, 76], [110, 86, 80], [124, 86, 80], [128, 78, 72], [184, 56, 52], [188, 0, 0]]);
const TRUNKV: V3 = [0, 176, 0];
/** The column's bow: per unit of `bow`, how far a point moves sideways; nothing inside the face's ring, most at the top. */
const BOWTOP = 1 / 1.0, BOW = { by: 'bow', d: (q: V3): V3 => { const u = q[1] - 6; return [u < -58 ? ((u + 58) / 60) ** 2 * BOWTOP : u > 60 ? ((u - 60) / 50) ** 2 * 0.3 : 0, 0, 0]; } };

/** How he stands: square, stiff, his arms bent up like a saguaro's (one higher), head tipped, smiling at you. */
const STANCE: Stance<SuitPose> = { deg: -8, kid: false, pose: {
  still: true, xp: 'happy', post: { hip: 2, chest: -2, hips: -0.03, shoulders: 0.04 },
  arms: [{ s: [-66, 76, -10], e: [-124, 88, 8], h: [-130, 26, 16], hand: 'palm' }, { s: [66, 74, -10], e: [122, 62, -6], h: [128, -2, 4], hand: 'palm' }],
  legs: [[[-20, 150, 2], [-24, 176, 6], [-26, 199, 4]], [[20, 150, 0], [26, 176, 8], [30, 199, 4]]], feet: [{ yaw: -12 }, { yaw: 22 }],
  head: { x: 0, turn: -2, tilt: 6, gaze: [0, -0.2] },
} };

/** A tuft of spines: three short pale strokes fanning out from one point, pointing `a` (radians). */
function tuft(x: number, y: number, a: number, s = 1): string {
  return [-0.42, 0.42].map((d) => { const l = 5.5 * s; return `M${x.toFixed(1)},${y.toFixed(1)}l${(Math.cos(a + d) * l).toFixed(1)},${(Math.sin(a + d) * l).toFixed(1)}`; }).join('');
}
const spines = (d: string, w = 2.2) => spinesW(d, Math.min(2.6, w));
const spinesW = (d: string, w: number) => `<path d="${d}" stroke="${SPINE}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
/** Ribs on a lathe as seen: grooves running down it, with spine tufts along them; and tufts poking out of its edges. */
function ribbed(L: Lathe, v: View, y0: number, y1: number, ths: number[], tuftsOnly = false): string {
  let groove = '', lit = '', tf = '';
  for (const th of ths) {
    const pts: P2[] = []; for (let y = y0; y <= y1; y += 6) { const p = L.pt(th, y); if (v.z(p) > 4) pts.push(v.at(p)); }
    if (pts.length < 2) continue;
    groove += `M${pts.map((p) => p.map((n) => n.toFixed(1)).join(',')).join('L')}`;
    lit += `M${pts.map((p) => `${(p[0] + 3.5).toFixed(1)},${p[1].toFixed(1)}`).join('L')}`;
    for (let y = y0 + 16, j = 0; y < y1 - 4; y += 46, j++) { const p = L.pt(th, y); if (v.z(p) > 10) { const [x, yy] = v.at(p); tf += tuft(x, yy, -Math.PI / 2 + (th / 90) * 0.9, 1.7); } }
  }
  if (tuftsOnly) return spines(tf, 2.8);
  return `<path d="${groove}" stroke="${MINT.sh}" stroke-width="11" stroke-opacity=".16" fill="none" stroke-linecap="round"/><path d="${lit}" stroke="${MINT.hi}" stroke-width="4" stroke-opacity=".6" fill="none" stroke-linecap="round"/><path d="${groove}" stroke="${RIB}" stroke-width="3" fill="none" stroke-linecap="round"/>` + spines(tf, 2.8);
}
/** The ribs as lobes of their own, each bulging out of the column (so the outline shows them), inked, back to front. */
function ribLobes(L: Lathe, v: View, y0: number, y1: number, cast: (string | undefined)[] = [], n = 8, bulge = 5): string {
  const ribs: [number, string][] = [];
  for (let r = 0; r < n; r++) {
    const thc = -180 + (r + 0.5) * (360 / n), hw = 180 / n, zc = v.z(L.pt(thc, (y0 + y1) / 2));
    if (zc < -20) continue;
    const left: P2[] = [], right: P2[] = [];
    for (let y = y0; y <= y1 + 0.01; y += 4) {
      const e = Math.min(1, (y - y0) / 14, (y1 - y) / 10), tp = 0.55 + 0.45 * Math.sqrt(Math.max(0, e));
      let lo: P2 | null = null, hi: P2 | null = null;
      for (let j = 0; j <= 8; j++) { const u = j / 8, th = thc + (u - 0.5) * 2 * hw * tp, q = v.at(L.pt(th, y, bulge * Math.sin(Math.PI * u) * tp)); if (v.z(L.pt(th, y)) < -2) continue; if (!lo || q[0] < lo[0]) lo = q; if (!hi || q[0] > hi[0]) hi = q; }
      if (lo && hi) { left.push(lo); right.push(hi); }
    }
    if (left.length < 3) continue;
    ribs.push([zc, mass([poly([...left, ...right.reverse()])], MINT, { dx: -5, dy: -2, cast, hi: 6 })]);
  }
  return ribs.sort((a, b) => a[0] - b[0]).map((r) => r[1]).join('');
}
/** Tufts poking out past the outline, both sides, so the shape reads as spiny even small. */
function edgeTufts(L: Lathe, v: View, y0: number, y1: number, step = 30, inset = 2): string {
  let d = '';
  for (let y = y0; y <= y1; y += step) for (const s of [-1, 1]) { let best: P2 | null = null; for (let th = -100; th <= 100; th += 4) { const q = v.at(L.pt(th, y)); if (!best || q[0] * s > best[0] * s) best = q; } if (best) d += tuft(best[0] - s * inset, best[1], s > 0 ? -0.35 : Math.PI + 0.35, 1.5); }
  return spines(d, 2.4);
}
/** On each arm: three ribs along it and spine tufts on both edges (x 0 the shoulder to 108 the wrist, y across). */
function armRibs(x0 = 4, bare = false): string {
  let tf = '';
  for (let x = Math.max(22, x0 + 14); x < 96; x += 38) { tf += tuft(x, -9, -Math.PI / 2 - 0.5, 1.5) + tuft(x + 19, 7, Math.PI / 2 + 0.5, 1.5); }
  if (bare) tf = '';
  return `<path d="M${x0},-9L104,-7M${x0},7L104,6" stroke="${RIB}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M${x0},-6L104,-4" stroke="${MINT.hi}" stroke-width="2.4" stroke-opacity=".5" fill="none"/>` + spines(tf, 2.8);
}
/** The flower: a short stem, six round open petals, a yellow heart with dots. Drawn with its base at (0,0), up. */
function flowerArt(ox: number, oy: number): string { return `<g transform="translate(${ox} ${oy}) scale(1.5)">${flowerAt()}</g>`; }
function flowerAt(): string {
  const stem = `M-4,0Q-6,-14 -3,-26L3,-26Q6,-14 4,0Z`, cx = 0, cy = -38;
  const petals = Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2 + 0.3, x = cx + Math.cos(a) * 15, y = cy + Math.sin(a) * 13; return poly(soften(oval(x, y, 13, 9, 48, (a * 180) / Math.PI), 6)); });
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
const BR = 39, BALLOON: Tone = { c: '#FFD23F', sh: '#D98A0A', op: 0.5, hi: '#FFF3B8', ink: '#7A4806', inkW: 1.5 };
const STRING = `<path d="M0,${BR + 8}C10,${BR + 34} 46,${BR + 46} 62,${BR + 84}" stroke="#7A5A3A" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
/** With a dent on its right side (`dent`), where a spine almost touches it. */
const balloonArt = (string = true, dent = false) => (string ? STRING : '')
  + mass([dent ? 'M0,' + -BR * 1.08 + 'C' + BR * 0.62 + ',' + -BR * 1.08 + ' ' + BR + ',' + -BR * 0.5 + ' ' + BR * 0.98 + ',' + -BR * 0.2 + 'Q' + BR * 0.62 + ',0 ' + BR * 0.98 + ',' + BR * 0.2 + 'C' + BR * 0.95 + ',' + BR * 0.62 + ' ' + BR * 0.5 + ',' + BR * 0.98 + ' 0,' + BR * 0.98 + 'C' + -BR * 0.5 + ',' + BR * 0.98 + ' ' + -BR + ',' + BR * 0.6 + ' ' + -BR + ',0C' + -BR + ',' + -BR * 0.5 + ' ' + -BR * 0.62 + ',' + -BR * 1.08 + ' 0,' + -BR * 1.08 + 'Z' : 'M0,' + -BR * 1.08 + 'C' + BR * 0.62 + ',' + -BR * 1.08 + ' ' + BR + ',' + -BR * 0.5 + ' ' + BR + ',0C' + BR + ',' + BR * 0.6 + ' ' + BR * 0.5 + ',' + BR * 0.98 + ' 0,' + BR * 0.98 + 'C' + -BR * 0.5 + ',' + BR * 0.98 + ' ' + -BR + ',' + BR * 0.6 + ' ' + -BR + ',0C' + -BR + ',' + -BR * 0.5 + ' ' + -BR * 0.62 + ',' + -BR * 1.08 + ' 0,' + -BR * 1.08 + 'Z', `M-7,${BR * 0.96}L7,${BR * 0.96}L4,${BR + 8}L-4,${BR + 8}Z`], BALLOON, { dx: -10, dy: -8 })
  + fill(poly(oval(-BR * 0.42, -BR * 0.5, 9, 14, 16, 30)), '#FFFFFF', ' fill-opacity=".85"') + fill(poly(oval(-BR * 0.12, -BR * 0.86, 3.5, 3.5, 10)), '#FFFFFF', ' fill-opacity=".8"');

/** Pressed against something on its right side: that side flat with a smooth hollow, the top and bottom bulging round it,
 *  the whole a little wider and shorter; its string from the knot in one curve to (sx, sy). */
const mixC = (a: string, b: string, u: number) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - u) + parseInt(b.slice(i, i + 2), 16) * u).toString(16).padStart(2, '0')).join('');
/** The knot under the balloon: a pinched neck and a little rolled lip; the string starts at its bottom (y = BR + KN). */
const KN = 11;
const knotArt = () => `<path d="M-6,${BR - 2}C-3,${BR + 2} -2.5,${BR + 4} -2.5,${BR + 6}L2.5,${BR + 6}C2.5,${BR + 4} 3,${BR + 2} 6,${BR - 2}Z" fill="${BALLOON.sh}" stroke="${BALLOON.ink}" stroke-width="1.4" stroke-linejoin="round"/>`
  + `<ellipse cx="0" cy="${BR + 8}" rx="5.5" ry="3" fill="${BALLOON.c}" stroke="${BALLOON.ink}" stroke-width="1.4"/>`;
const pressedArt = (sx: number, sy: number, round = false) => {
  const r = BR, f = (n: number) => (n * r).toFixed(1);
  const d = round ? `M0,${f(-1)}A${f(1)},${f(1)} 0 1 0 0.01,${f(-1)}Z`
    : `M${f(0.8)},${f(-0.6)}A${f(1)},${f(1)} 0 1 0 ${f(0.8)},${f(0.6)}C${f(0.82)},${f(0.5)} ${f(0.8)},${f(0.38)} ${f(0.78)},${f(0.28)}C${f(0.75)},${f(0.1)} ${f(0.75)},${f(-0.1)} ${f(0.78)},${f(-0.28)}C${f(0.8)},${f(-0.38)} ${f(0.82)},${f(-0.5)} ${f(0.8)},${f(-0.6)}Z`;
  const str = `<path d="M0,${f(1) + KN}C${f(0.2)},${f(1) + 36} ${(sx * 0.4).toFixed(1)},${(sy - 10).toFixed(1)} ${sx},${sy}" stroke="#7A5A3A" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  return (sx ? str : '') + mass([d], BALLOON, { dx: -9, dy: -7, hi: 3 }) + knotArt()
    + (round ? '' : `<path d="M${f(0.68)},${f(-0.3)}C${f(0.63)},${f(-0.1)} ${f(0.63)},${f(0.1)} ${f(0.68)},${f(0.3)}" stroke="${BALLOON.sh}" stroke-width="3" stroke-opacity=".3" fill="none" stroke-linecap="round"/>`)
    + fill(poly(oval(-r * 0.46, -r * 0.46, 8, 13, 16, 30)), '#FFFFFF', ' fill-opacity=".85"') + fill(poly(oval(-r * 0.2, -r * 0.82, 3, 3, 10)), '#FFFFFF', ' fill-opacity=".8"');
};
const SX = 0, SY = 0;
/** The string alone, behind him: from the knot to his hands behind his back. */
const leashArt = (sx: number, sy: number) => `<path d="M0,${(BR + KN).toFixed(1)}C${(sx * 0.25).toFixed(1)},${(BR + 37).toFixed(1)} ${(sx * 0.7).toFixed(1)},${(sy + 18).toFixed(1)} ${sx},${sy}" stroke="#7A5A3A" stroke-width="2" fill="none" stroke-linecap="round"/>`;

const GROUND = 208, OPEN = 2.8;
/** The watering: when each drop lands, and how big he is after it (the last is one too many). */
const DROPS: [number, number][] = [[0.42, 0.78], [0.84, 1.06], [1.16, 1.34]], FALL = 0.26, SMALL = 0.52;
/** He shoots up inside the pot, takes it along onto his feet, lands. SUNK: how far the pot stands lower without his legs. */
const SHOOT = 1.44, HOP = 1.6, LAND = 1.86, ARM = [1.98, 2.26], SUNK = 18, BEADS: [number, number][] = [[-190, -190], [-80, -300], [88, -280], [200, -170]];
/** The round (see the top): it peeks in and drifts down; two little hops; he reaches; a hair from a spine, stiff; slowly his
 * palms bring it in front of his chest; held breath; it squeezes out, up, bonk on his head; the flower holds it; hops of joy; its
 * string is caught on a spine, it pulls, hesitates, slips free and floats away; he droops; it peeks in again from above. */
const T = { spot: 0.1, hop: [0.32, 0.66], reach: 1.0, freeze: 1.58, close: 2.42, caught: 3.12, slip: 4.15, bonk: 4.75, rest: 4.95, joy: [5.3, 5.66], strain: 6.2, doubt: 6.72, away: 6.96, droop: 7.2, back: 7.55, nudge: 8.0, perk: 8.45, gust: 9.0, duck: 9.08 };
const R = { a0: 170.10332344549607, b0: 262.04463815838415, a1: -10.781276131512014, b1: 271.99228668652677 };
const REACH: Pose = { py: -6, tall: 1.06, roll: 16, bend: 14, bend2: 8, px: 10, y0: -16, heel0: 30, heel1: 0, hp: -12, hr: 10, a0: 206, b0: 252, a1: -26, b1: 290 };
const FREEZE: Pose = { py: 3, tall: 0.97, y0: 0, bend: 6, bend2: 4, px: 4, hp: -14, hr: 6, roll: -3, heel0: 4, heel1: 4, a0: 194, b0: 238, a1: -14, b1: 302 };
/** In front of his chest, just under his chin, between his palms, elbows wide. */
const CATCH: Pose = { py: 8, tall: 0.9, press: 0.04, hp: 4, hr: -8, roll: -4, bend: -4, px: -4, heel0: 0, heel1: 0, a0: 160, b0: 312, a1: 0, b1: 262 };
const APART: Pose = { py: -6, bend: 0, bend2: 0, press: 0, roll: 0, px: 0, hp: -20, hr: 0, heel0: 0, heel1: 0, a0: 214, b0: 262, a1: -34, b1: 278 };
const DROOP: Pose = { py: 10, tall: 0.88, press: 0.03, bend: 1, bend2: 1, roll: 13, hp: 14, hr: 8, a0: 172, b0: 100, a1: -2, b1: 462 };
/** A little hop: down, up and off the floor (the pot tips), down again, settle. */
const hop = (at: number, h: number, roll: number): Move[] => [
  { at, in: 0.08, feel: 'soft', to: { tall: 0.93, py: 4 } },
  { at: at + 0.08, in: 0.13, feel: 'soft', to: { up: h, tall: 1.06, py: -2, roll } },
  { at: at + 0.21, in: 0.12, feel: 'soft', to: { up: 0, tall: 0.92, py: 5, roll: -roll * 0.4 } },
  { at: at + 0.33, in: 0.18, feel: 'soft', to: { tall: 1, py: 0, roll: 0 } },
];
/** Stills for the story (cactus3 is the redesign): 2 = the balloon drifts into him and dents, he freezes leaning in on one
 *  leg; 5 = up on his toes, hands behind his back, cheek against the balloon. null = the scene. */
type Beat = 1 | 2 | 3 | 4 | 5;
const TEST: Beat | null = ((globalThis as { CAC?: number }).CAC ?? null) as Beat;
const B2: Pose = { py: 2, tall: 1.02, roll: -6, bend: 10, bend2: 8, px: -8, x0: -6, y0: 0, y1: -24, x1: 34, heel0: 18, hp: -2, hr: 14, a0: 204, b0: 238, a1: -26, b1: 300 };
const B5: Pose = { py: -30, tall: 1.12, roll: 4, bend: -10, bend2: -8, px: 8, y1: -26, x1: 16, heel1: 18, hp: -4, hr: -26, a0: 100, b0: 360, a1: 80, b1: 180 };
/** 1 = he sees it and opens his arms wide, one foot already stepping to it; 3 = it bobs right before him, he holds his breath
 *  and reaches one careful finger; 4 = he thinks it over, weight on one hip, a finger on his chin, looking at it sideways. */
const B1: Pose = { py: -4, tall: 1.06, roll: -10, bend: -8, bend2: -6, px: -6, x0: -40, y0: -20, heel0: 30, hp: -8, hr: -12, a0: 212, b0: 214, a1: -24, b1: 340 };
const B3: Pose = { py: 8, tall: 0.94, roll: -10, bend: -10, bend2: -8, px: 12, x0: -34, y0: 14, heel0: 0, x1: 12, y1: -14, heel1: 18, hp: 6, hr: -10, a0: 196, b0: 236, a1: -24, b1: 10 };
const B4: Pose = { py: 2, tall: 1, roll: 8, bend: 4, bend2: 3, px: 10, x1: 10, y1: -6, heel1: 12, hp: -4, hr: 10, a0: 232, b0: 70, a1: -2, b1: 250 };
/** For each still: its pose, the balloon (r round, p pressed on its right side), where it is (bone, x, y), the column's bow. */
const SHOTS: Record<Beat, { pose: Pose; ball: 'r' | 'p'; on: 'head' | 'chest'; at: [number, number]; bow: number; face: string; hands?: [string, string]; back?: (0 | 1)[] }> = {
  1: { pose: B1, ball: 'r', on: 'head', at: [-128, -60], bow: -14, face: 'yearn' },
  2: { pose: B2, ball: 'p', on: 'chest', at: [-60 - BR * 1.5 * 0.9, -4], bow: 22, face: 'squeak' },
  3: { pose: B3, ball: 'r', on: 'head', at: [-124, -4], bow: -10, face: 'hush3', hands: ['point', 'loose'] },
  4: { pose: B4, ball: 'r', on: 'head', at: [-150, -60], bow: 12, face: 'ponder', hands: ['hip', 'point'] },
  5: { pose: B5, ball: 'p', on: 'head', at: [-72 - BR * 1.5 * 0.78, 14], bow: -24, face: 'hug', back: [0, 1] },
};
/** The film (cactus3): the balloon comes to him by itself, presses into him (squeak) and bounces off offended; he creeps up,
 *  it slips away; he thinks it over; it comes back and he hugs it with his cheek; it drifts off and he waves. */
const F2 = { look: 0.15, reach: 0.55, touch: 1.3, squeak: 1.32, off: 2.5, creep: 3.15, dodge: 4.62, think: 5.0, back: 6.45, hug: 7.0, wig: 8.05, bye: 8.85, home: 9.75 }, LOOP2 = 10.6;
const MID: Pose = { py: 3, tall: 0.97, roll: -2, bend: 0, bend2: 0, px: 0, x1: 0, y1: 0, heel0: 0, heel1: 0, hp: -6, hr: -16, a0: 186, b0: 250, a1: -16, b1: 290, bow: 0 };
const SIDES: Pose = { a0: 180, b0: 100, a1: -4, b1: 104 };
/** Between rounds: weight on one foot, the far arm hanging loose, the near one already waving at the balloon outside the picture. */
const WAIT: Pose = { up: 0, tall: 1, press: 0, py: 2, roll: -6, bend: -3, bend2: -2, px: -8, x0: 0, y0: 0, x1: 10, y1: -4, heel0: 0, heel1: 16, hp: -8, hr: -12, a0: 214, b0: 216, a1: -4, b1: 104, bow: -4 };
const waveAt = (at: number): Move[] => [0, 1, 2].map((j) => ({ at: at + j * 0.2, in: 0.2, feel: 'soft' as const, to: { b0: j % 2 ? 216 : 240 } }));
const LOOP = LOOP2;
const beatsTest: Move[] = TEST ? [{ at: -0.05, in: 0.02, feel: 'soft', to: SHOTS[TEST].pose }] : [];
const beatsScene: Move[] = [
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
  { at: 2.36, in: 0.38, feel: 'soft', to: WAIT, lag: { a0: 0.04, b0: 0.08 } },
  // (the round, see FILM: the balloon has a will of its own; the bend runs up from the pot, the bow after it)
  ...waveAt(OPEN - 0.25), { at: OPEN + F2.look, in: 0.3, feel: 'soft', to: { hp: -10, hr: -12, bow: -4 } },
  { at: OPEN + F2.reach, in: 0.36, feel: 'soft', to: { ...B1, bow: -14 }, lag: { a0: 0.03, a1: 0.05, b0: 0.06, b1: 0.08, hp: 0.06 } },
  // (it drifts into him: squeak, he snaps back away from it, then nothing moves but his eyes)
  { at: OPEN + F2.squeak - 0.02, in: 0.09, feel: 'soft', to: { ...B2, x0: -6, y0: 0, y1: 0, x1: 0, heel0: 0, heel1: 0, tall: 0.94, py: 6, bow: 22 }, lag: { b0: 0.03, b1: 0.03 } },
  { at: OPEN + F2.squeak + 0.07, in: 0.12, feel: 'soft', to: { tall: 1.03, py: 0, bow: 25 } },
  { at: OPEN + F2.squeak + 0.19, in: 0.16, feel: 'soft', to: { tall: 1, py: -3, y1: -24, x1: 34, bow: 22 } },
  // (it bounces off, offended; he lets his breath out and puts his foot down)
  { at: OPEN + F2.off + 0.12, in: 0.4, feel: 'soft', to: MID, lag: { b0: 0.06, b1: 0.08 } },
  // (it bobs in front of him: he creeps up, one foot forward, one careful finger)
  { at: OPEN + F2.creep, in: 0.62, feel: 'soft', to: { ...B3, b1: 370, bow: -4 }, lag: { a0: 0.08, b0: 0.12, hp: 0.05 } },
  ...[0, 1, 2, 3, 4].map((j): Move => ({ at: OPEN + F2.creep + 0.75 + j * 0.12, in: 0.12, feel: 'soft', to: { px: 12 + (j % 2 ? -1.2 : 1.2) } })),
  // (it slips up and away: he flinches)
  { at: OPEN + F2.dodge, in: 0.07, feel: 'soft', to: { tall: 0.9, py: 12, bow: -4 } },
  { at: OPEN + F2.dodge + 0.07, in: 0.16, feel: 'soft', to: { tall: 0.98, py: 6 } },
  // (he thinks it over: hand on his hip at the rim, a finger at his temple, eyes on it)
  { at: OPEN + F2.think, in: 0.46, feel: 'soft', to: { ...B4, bow: 12 }, lag: { b0: 0.05, b1: 0.08 } },
  { at: OPEN + F2.think + 0.9, in: 0.45, feel: 'soft', to: { hr: 16, roll: 9 } },
  // (it comes back by itself: he lets his arms drop, slips them behind his back and rises to it, cheek first)
  { at: OPEN + F2.back, in: 0.3, feel: 'soft', to: { hp: -10, hr: -6 } },
  { at: OPEN + F2.hug - 0.008, in: 0.006, feel: 'soft', to: { a0: B5.a0, b0: B5.b0, a1: B5.a1, b1: B5.b1 }, lag: { a0: 0, b0: 0, a1: 0, b1: 0 } },
  { at: OPEN + F2.hug, in: 0.28, feel: 'soft', to: { ...B5, bow: -24 }, lag: { hr: 0.05 } },
  ...[0, 1, 2].map((j): Move => ({ at: OPEN + F2.hug + 0.4 + j * 0.5, in: 0.5, feel: 'soft', to: { roll: j % 2 ? 4 : 1, bow: j % 2 ? -24 : -20, hr: j % 2 ? -26 : -22 } })),
  { at: OPEN + F2.wig, in: 0.12, feel: 'soft', to: { x1: 24, heel1: 28 } }, { at: OPEN + F2.wig + 0.12, in: 0.16, feel: 'soft', to: { x1: 16, heel1: 18 } },
  // (it drifts away again; he stands, arms out from behind, and waves after it)
  { at: OPEN + F2.bye - 0.03, in: 0.008, feel: 'soft', to: { a0: 214, b0: 216, a1: -4, b1: 104 }, lag: { a0: 0, b0: 0, a1: 0, b1: 0 } },
  { at: OPEN + F2.bye, in: 0.3, feel: 'soft', to: { ...WAIT, py: -4, tall: 1.04, hp: -16, hr: -16 } },
  ...waveAt(OPEN + F2.bye + 0.3), { at: OPEN + F2.home, in: 0.6, feel: 'soft', to: WAIT },
];
const beats = TEST ? beatsTest : beatsScene;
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

/** The balloon's way in the film (see F2): its own will. Free, it bobs; pressed against him it rides his chest (the squeak)
 *  or his head (the cheek hug), flat on the side that touches. Positions in body coordinates; BS its size. */
const BS = 1.5, AT2 = [-60 - BR * BS * 0.9, -4] as const, AT3 = [-124, -4] as const, AT4 = [-150, -60] as const, AT5 = [-72 - BR * BS * 0.78, 14] as const;
function balloonFilm({ P, F, p }: Now, L: number, inLoop: boolean): void {
  const onH = (a: readonly [number, number]) => place(P.head, F.rests.head, [a[0], a[1], 0]), onC = (a: readonly [number, number]) => place(P.chest, F.rests.chest, [a[0], a[1], 0]);
  const mixP = (A: number[], B: number[], u: number) => [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u];
  const seg = (a: number, b: number) => ease((L - a) / (b - a)), OFF = [-330, -360], NEAR = [-190, -120], AWAY = [-200, -50];
  const bob = [3 * Math.sin(L * 2.3), 5 * Math.sin(L * 2.7)], tilt = 4 * Math.sin(L * 1.9);
  let x = 0, y = -3000, a = 0, kx = 1, ky = 1, m = 6, touch = 0;
  if (inLoop) {
    let q: number[];
    if (L < F2.reach + 0.35) { q = mixP(OFF, NEAR, seg(0, F2.reach + 0.35)); q = [q[0] + bob[0], q[1] + bob[1]]; a = tilt + 10 * (1 - seg(0, 0.9)); }
    else if (L < F2.touch) { const u = seg(F2.reach + 0.35, F2.touch); q = mixP([NEAR[0] + bob[0], NEAR[1] + bob[1]], onC(AT2), u * u); a = tilt * (1 - u); }
    else if (L < F2.off) { q = onC(AT2); m = 5; touch = 1; const u = L - F2.touch, sq = Math.exp(-u * 9) * Math.cos(u * 26); kx = 1 - 0.14 * sq; ky = 1 + 0.12 * sq; }
    else if (L < F2.creep + 0.6) {
      // (offended: it springs off him, turns its back a little, two small hops in the air, then hangs there sulking)
      const u = (L - F2.off) / (F2.creep + 0.6 - F2.off), e = 1 - (1 - Math.min(1, u * 1.6)) ** 3, hop = Math.abs(Math.sin(Math.min(1, u * 1.6) * Math.PI * 2)) * (1 - Math.min(1, u * 1.6)) * 26;
      q = mixP(onC(AT2), AWAY, e); q = [q[0] + bob[0] * u, q[1] - hop + bob[1] * u]; const sq = Math.exp(-(L - F2.off) * 7) * Math.cos((L - F2.off) * 22); kx = 1 + 0.16 * sq; ky = 1 - 0.14 * sq; a = -14 * Math.sin(Math.min(1, u * 1.4) * Math.PI * 0.5) + tilt * u;
    } else if (L < F2.dodge) { const u = seg(F2.creep + 0.6, F2.creep + 1.2); q = mixP([AWAY[0] + bob[0], AWAY[1] + bob[1]], onH(AT3), u); q = [q[0] + bob[0] * (1 - u) * 0.5, q[1] + bob[1] * 0.4]; a = -14 * (1 - u) + tilt * 0.5; }
    else if (L < F2.back) { const u = seg(F2.dodge, F2.dodge + 0.32), sq = L < F2.dodge + 0.4 ? Math.exp(-(L - F2.dodge) * 8) * Math.sin((L - F2.dodge) * 24) : 0; q = mixP(onH(AT3), onH(AT4), u); q = [q[0] + bob[0] * u, q[1] + bob[1] * u - 18 * Math.sin(u * Math.PI)]; kx = 1 - 0.12 * sq; ky = 1 + 0.12 * sq; a = 10 * Math.sin(u * Math.PI) + tilt * u; }
    else if (L < F2.hug + 0.06) { const u = seg(F2.back, F2.hug + 0.06); q = mixP([onH(AT4)[0] + bob[0], onH(AT4)[1] + bob[1]], onH(AT5), u); a = tilt * (1 - u); }
    else if (L < F2.bye) { q = onH(AT5); m = 5; touch = 1; const u = L - F2.hug - 0.06, sq = Math.exp(-u * 8) * Math.cos(u * 24); kx = 1 - 0.1 * sq; ky = 1 + 0.1 * sq; }
    else { const u = seg(F2.bye, LOOP - 0.25); q = mixP(onH(AT5), OFF, u * u); q = [q[0] + bob[0] * u, q[1] + bob[1] * u - 20 * Math.sin(u * Math.PI)]; a = 12 * Math.sin(u * Math.PI) + tilt * u; }
    if (L < LOOP - 0.25) { x = q[0]; y = q[1]; }
  }
  // (pressed: the head turns it with him; free, only its own tilt)
  p.bm = y > -1500 ? m : 0; p.str = 2; p.cheek = touch && L > F2.hug ? 1 : 0;
  const c = Math.cos((a * Math.PI) / 180), s = Math.sin((a * Math.PI) / 180);
  P.balloon = mat([c * kx * BS, -s * ky * BS, 0, s * kx * BS, c * ky * BS, 0, 0, 0, 1], [x, y, 0] as V3);
}
/** The flower nods after every stop: a small damped swing from each, periodic in the loop. */
const STOPS = [F2.reach + 0.36, F2.squeak + 0.1, F2.off + 0.52, F2.creep + 0.62, F2.dodge + 0.1, F2.think + 0.46, F2.hug + 0.28, F2.bye + 0.2, F2.home + 0.5];
const nod = (L: number) => STOPS.reduce((sum, at, i) => { const dt = (L - at + LOOP) % LOOP; return sum + (i % 2 ? -1 : 1) * 0.2 * Math.sin(dt * 13) * Math.exp(-dt * 4.2); }, 0);

export const cactus3: Costume = {
  id: 'cactus3', who: { body: 1, skin: 4, hair: 0, beard: 0 }, stance: STANCE, heads: [0, 30], swaps: [15], film: { bg: PAPER.slice(1), at: [0, -8], high: 556 },
  own: (F) => { const [[tx, ty]] = F.inHead([0, -112, 0]); return { trunk: { on: 'pelvis', at: TRUNKV }, flower: { on: 'head', at: [tx, ty, 0] }, pot: { on: 'pelvis', at: TRUNKV }, bud: { on: 'world', at: [0, 0, 0] }, drop: { on: 'world', at: [0, 0, 0] }, balloon: { on: 'world', at: [0, 0, 0] }, tether: { on: 'world', at: [0, 0, 0] }, ...Object.fromEntries(BEADS.map((_, i) => [`bd${i}`, { on: 'world', at: [0, 0, 0] }])), ...Object.fromEntries(MOTES.map((_, i) => [`mo${i}`, { on: 'world', at: [0, 0, 0] }])) }; },
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, L = legTube([15, 14, 13, 12, 12]), D = legs.map((q) => tube(L.pts(q), L.w, v, 9));
    const foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, SHOE, SHOE.sh));
    // (the column: ribbed and spiny; the pot: soil at its top behind the column, a thick rim, a band of shine)
    const hs = headShade(f, v, F.pose, 4, 12), col = mass([COL.outline(v)], MINT, { dx: -16, dy: -8, cast: [hs] }) + ribLobes(COL, v, 50, 112, [hs]) + ribbed(COL, v, 50, 110, [-67.5, -22.5, 22.5, 67.5], true);
    const soil = fill(poly(oval(v.x([0, 108, 0]), 108, 78, 9, 40)), SOIL);
    const pot = mass([POTL.outline(v)], POT, { dx: -14, dy: -4, over: `<path d="M-62,156Q0,166 62,156" stroke="${POT.hi}" stroke-width="5" stroke-opacity=".5" fill="none" stroke-linecap="round"/>` })
      + mass([new Lathe([[106, 82, 76], [110, 86, 80], [124, 86, 80], [128, 78, 72]]).outline(v)], RIM, { dx: -8, dy: -4 })

      + [[-40, 140], [-12, 168], [30, 150], [44, 176], [-30, 180]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#7A0F38" opacity=".45"/>`).join('');
    const [skinC, skinS] = COSTUME_KIT.skin[f.skin], skin: Tone = { c: skinC, sh: skinS, op: 0.95, ink: '#7E3A2C', inkW: 1.5 };
    const S = (i: 0 | 1) => F.arms[i][0];
    // (where an arm grows out of the column's side: a small crease)
    const socket = (i: 0 | 1) => { const [x, y] = S(i), q = i ? -1 : 1; return fill(leaf(soften([[x + q * 2, y - 18], [x + q * 9, y - 4], [x + q * 4, y + 12]], 8), 2.6), LINE, ' fill-opacity=".7"') + fill(poly(oval(x + q * 6, y, 9, 16, 20)), MINT.sh, ' fill-opacity=".22"'); };
    // (each arm: whole, behind the column (it grows out of the side); over the column only from a third of the way out,
    // or whole when it crosses the body; the hand and the cuff always in front)
    const W: [number, number, number] = [24, 22, 20], box: [number, number, number, number] = [0, -28, 112, 56];
    const sleeve = (i: 0 | 1, tag: string, by: string, from?: number): Art[] => [
      ...inkArm(k, i, W, MINT, { name: `${tag}ink${i}`, when: { by, is: 1 }, from }) as Art[],
      k.arm(i, W, MINT, { name: `${tag}arm${i}`, when: { by, is: 1 }, from }) as Art,
      k.onArm(i, armRibs(from ? 36 : 4, tag === 'b'), box, { name: `${tag}rib${i}`, when: { by, is: 1 } }) as Art,
    ];
    const arm = (i: 0 | 1, front: 0 | 1): Art[] => {
      if (!front) return sleeve(i, 'b', `bk${i}`);
      const w = { by: `out${i}`, is: 1 }, and = (a: Art): Art => ({ ...a, when: a.when ? { ...a.when, and: w } : w });
      return [...sleeve(i, 'p', `fp${i}`, 0.34), ...sleeve(i, 'c', `fc${i}`), ...k.hand(i, { tone: skin }).map(and), and(woolCuff(k, i, MINT, { open: openTo(k, i), c: 21, points: 3, tip: 2.5 }) as Art)];
    };
    return [
      ...k.floor({ rx: 80, tint: '#7A2A52' }),
      { name: 'legFar', svg: mass([D[F.far]], STOCK, { dx: -6, dy: -4 }), on: (p) => F.leg(F.far, p[0], p[1]), cell: 7 }, foot(F.far),
      { name: 'legNear', svg: mass([D[F.near]], STOCK, { dx: -6, dy: -4 }), on: (p) => F.leg(F.near, p[0], p[1]), cell: 7 }, foot(F.near),
      ...arm(0, 0), ...arm(1, 0),
      { name: 'leash', svg: leashArt(92, -22), on: 'balloon', placed: true, plain: true, cell: 6, box: [-10, -30, 120, 120], when: { by: 'str', is: 1 } },
      { name: 'hang', svg: `<path d="M0,${BR + KN}C6,${BR + 40} -14,${BR + 70} -6,${BR + 104}" stroke="#7A5A3A" stroke-width="2" fill="none" stroke-linecap="round"/>`, on: 'balloon', placed: true, plain: true, cell: 6, box: [-30, 0, 60, 2 * BR + 120], when: { by: 'str', is: 2 } },
      { name: 'soil', svg: soil, on: 'pot', plain: true, cell: 12 },
      { name: 'bud', svg: budArt(), on: 'bud', placed: true, plain: true, cell: 9, box: [-68, -104, 136, 116], when: { by: 'potted', is: 1 } },
      { name: 'col', svg: col + edgeTufts(COL, v, 70, 120, 44), deep: deepLathe(COL, v), on: 'trunk', cell: 8, morph: [BOW] },
      { name: 'pot', svg: pot, deep: deepLathe(POTL, v), on: 'pot', plain: true, cell: 8 },
      HEAD,
      { name: 'potOver', svg: pot, on: 'pot', plain: true, cell: 8 },
      { name: 'rim', svg: `<path d="M-84,108C-80,96 -64,93 -50,97C-30,92 -14,96 0,94C16,96 32,92 50,97C64,93 80,96 84,108Z" fill="#5A3322" stroke="#2A140C" stroke-width="1.4"/><path d="M-70,100C-52,97 -36,99 -22,97" stroke="#7A4C34" stroke-width="2" fill="none" stroke-linecap="round"/>`
        + [[-62, 100, 3.6], [-40, 99, 2.6], [-8, 98, 3], [26, 99, 2.4], [58, 100, 3.4], [44, 97, 2]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r * 1.4}" ry="${r}" fill="#9C7C64" stroke="#2A140C" stroke-width="1"/>`).join('')
        + mass([RIML.outline(v)], POT, { dx: -14, dy: -4 })
        + [[-50, 140], [-14, 152], [32, 138], [46, 160], [-40, 162], [10, 166], [-24, 132], [0, 144], [56, 146]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#6E0B32" opacity=".5"/>`).join(''), deep: deepLathe(RIML, v), on: 'pot', plain: true, cell: 8 },
      { name: 'sock0', svg: socket(0), on: 'chest', cell: 10, when: { by: 'out0', is: 1, and: { by: 'sockOn', is: 1 } } }, { name: 'sock1', svg: socket(1), on: 'chest', cell: 10, when: { by: 'out1', is: 1, and: { by: 'sockOn', is: 1 } } },
      { name: 'balloon', svg: balloonArt(), on: 'balloon', placed: true, plain: true, cell: 6, box: [-BR - 14, -BR - 14, 2 * BR + 90, 2 * BR + 120], when: { by: 'bm', is: 1 } },
      { name: 'balloonDent', svg: balloonArt(true, true), on: 'balloon', placed: true, plain: true, cell: 6, box: [-BR - 14, -BR - 14, 2 * BR + 90, 2 * BR + 120], when: { by: 'bm', is: 2 } },
      { name: 'balloonPress', svg: pressedArt(SX, SY), on: 'balloon', placed: true, plain: true, cell: 6, box: [-BR - 14, -BR - 14, 2 * BR + 90, 2 * BR + 120], when: { by: 'bm', is: 4 } },
      { name: 'balloonRound', svg: pressedArt(0, 0, true), on: 'balloon', placed: true, plain: true, cell: 6, box: [-BR - 14, -BR - 14, 2 * BR + 28, 2 * BR + 40], when: { by: 'bm', is: 6 } },
      { name: 'balloonLoose', svg: pressedArt(0, 0), on: 'balloon', placed: true, plain: true, cell: 6, box: [-BR - 40, -BR - 14, 2 * BR + 60, 2 * BR + 120], when: { by: 'bm', is: 5 } },
      { name: 'balloonTaut', svg: balloonArt(false), on: 'balloon', placed: true, plain: true, cell: 6, box: [-BR - 14, -BR - 14, 2 * BR + 90, 2 * BR + 120], when: { by: 'bm', is: 3 } },
      ...arm(0, 1), ...arm(1, 1),
      { name: 'flower', svg: flowerArt(F.own.flower.at[0], F.own.flower.at[1]), on: 'flower', placed: true, cell: 6, box: [F.own.flower.at[0] - 60, F.own.flower.at[1] - 104, 120, 110], when: { by: 'bloom', is: 1 } },
      { name: 'tether', svg: '<path d="M0,0L0,100" stroke="#7A5A3A" stroke-width="5" fill="none" stroke-linecap="round"/>', on: 'tether', placed: true, plain: true, cell: 10, box: [-6, -4, 12, 104], when: { by: 'bm', is: 3 } },
      ...MOTES.map((_, i): Art => ({ name: `mo${i}`, svg: fill(poly(oval(0, 0, 3.4, 3.4, 12)), HEART), on: `mo${i}`, placed: true, cell: 4, box: [-6, -6, 12, 12], when: { by: `mo${i}On`, is: 1 } })),
      // (the water: one drop used three times, and what splashes)
      { name: 'drop', svg: dropArt(), on: 'drop', placed: true, plain: true, cell: 8, box: [-26, -68, 52, 92], when: { by: 'dropOn', is: 1 } },
      ...BEADS.map((_, i): Art => ({ name: `bd${i}`, svg: mass([poly(oval(0, 0, 10, 10, 18))], WATER, { dx: -3, dy: -3 }), on: `bd${i}`, placed: true, plain: true, cell: 6, box: [-14, -14, 28, 28], when: { by: 'splash', is: 1 } })),
    ];
  },
  head(f, v) {
    const on = ribLobes(SHELL, v, -104, 104) + ribbed(SHELL, v, -96, 100, [-67.5, -22.5, 22.5, 67.5], true) + edgeTufts(SHELL, v, -80, 98, 44, 9);
    const [well, face, hood] = HOOD.pieces(f, v, { on, cast: [headShade(f, v, { still: true, arms: [{}, {}] } as never, 4, 12)] });
    // (a tuft of spines on top)
    const [x, y] = v.at([0, -112, 0]);
    const fshade = { name: 'flowerShade', svg: `<ellipse cx="${x + 8}" cy="${y + 9}" rx="22" ry="8" fill="#0B3B2E" opacity=".22"/>`, on: 'head', deep: () => v.z([0, -112, 0]) + 18, cell: 12, when: { by: 'bloom', is: 1 } };
    const top = { name: 'topTuft', svg: spines(tuft(x - 6, y + 2, -Math.PI / 2 - 0.4, 1.3) + tuft(x + 8, y + 3, -Math.PI / 2 + 0.4, 1.3), 2.6), on: 'head', deep: () => v.z([0, -112, 0]) + 20, cell: 12 };
    // (his cheek pressed by the balloon: it pushes out past the rim, a round bump, a little fold under the eye)
    const [sc, ss] = COSTUME_KIT.skin[f.skin], [cx, cy] = v.at([-50, 16, 40]);
    // (no outline of its own: skin of the face, only its outer curve inked and one small fold under the eye)
    const cheek = { name: 'cheek', svg: fill(poly(oval(cx - 4, cy, 16, 17, 30, -10)), sc) + fill(poly(oval(cx + 1, cy + 6, 9, 10, 20, -10)), ss, ' fill-opacity=".22"')
      + `<path d="M${cx + 2},${cy - 17}C${cx - 22},${cy - 13} ${cx - 22},${cy + 13} ${cx + 2},${cy + 17}" stroke="#7E3A2C" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
      + `<path d="M${cx + 1},${cy - 18}q6,-3 10,1" stroke="#7E3A2C" stroke-width="1.6" fill="none" stroke-linecap="round"/>`, on: 'head', deep: () => 200, cell: 9, when: { by: 'cheek', is: 1 } };
    return [{ ...(well as Art), morph: [BOW] }, face, { ...(hood as Art), morph: [BOW], cell: 6 }, { ...fshade, morph: [BOW] }, { ...top, morph: [BOW] }, cheek];
  },
  play: {
    open: OPEN, loop: LOOP, beats, lag: { hp: 0.04, hr: 0.03, roll: 0.03, bow: 0.07 },
    faces: {
      pop: { xp: 'wow', gaze: [0, -0.3], act: { mouth: 'oh' } }, hi: { xp: 'happy', gaze: [0.2, -0.2] },
      spot: { xp: 'excited', gaze: [-0.7, -0.8], act: { mouth: 'cheer' } }, want: { xp: 'happy', gaze: [0.4, -0.7], act: { mouth: 'smile' } },
      stiff: { xp: 'wow', gaze: [0.7, -0.5], act: { mouth: 'oh' } }, hush: { xp: 'wow', gaze: [0.95, -0.1], act: { mouth: 'blow', low: [0.45, 0.45] } },
      up: { xp: 'wow', gaze: [0, -0.95], act: { mouth: 'gasp' } }, wince: { xp: 'peace', gaze: [0, 0], act: { mouth: 'grit' } },
      joy: { xp: 'happy', gaze: [0, -0.95], act: { mouth: 'cheer' } }, pull: { xp: 'wow', gaze: [0.2, -0.95], act: { mouth: 'worry' } },
      bye: { xp: 'happy', gaze: [0.6, -0.9], act: { mouth: 'smile' } }, alone: { xp: 'kind', gaze: [0.5, -0.6], act: { mouth: 'pout' } },
      hope: { xp: 'wow', gaze: [-0.6, -0.8], act: { mouth: 'part' } },
      yearn: { xp: 'happy', gaze: [-1.8, -0.5], act: { mouth: 'smile' } }, hush3: { xp: 'kind', gaze: [-2, 1.1], act: { mouth: 'blow', low: [0.4, 0.4] } }, ponder: { xp: 'think', gaze: [-2, -0.9], act: { mouth: 'side' } },
      squeak: { xp: 'wow', gaze: [-2, 0.4], act: { mouth: 'grit' } }, eyesR: { xp: 'wow', gaze: [1.8, 0.2], act: { mouth: 'grit' } }, eyesD: { xp: 'wow', gaze: [-1.6, 1.4], act: { mouth: 'grit' } },
      oops: { xp: 'wow', gaze: [-2, -0.3], act: { mouth: 'oh' } }, up2: { xp: 'wow', gaze: [-1.6, -1.8], act: { mouth: 'gasp' } }, ponder2: { xp: 'think', gaze: [-1.8, -1.6], act: { mouth: 'side' } },
      hope2: { xp: 'wow', gaze: [-1.8, -0.6], act: { mouth: 'part' } }, bye2: { xp: 'happy', gaze: [-1.8, -1.8], act: { mouth: 'smile' } }, hug: { xp: 'happy', gaze: [0, 0], act: { mouth: 'grin', lids: { l: [0.85, 0.85], r: [0.85, 0.85], arch: 1, shut: true }, smooth: true } },
    },
    mood: TEST ? [[0, SHOTS[TEST].face]] : [[0, 'pop'], [ARM[1] + 0.02, 'hi'], ...([[F2.look, 'yearn'], [F2.squeak, 'squeak'], [F2.squeak + 0.5, 'eyesR'], [F2.squeak + 0.82, 'eyesD'], [F2.off, 'oops'], [F2.creep, 'hush3'], [F2.dodge, 'up2'], [F2.think, 'ponder'], [F2.think + 0.85, 'ponder2'], [F2.back, 'hope2'], [F2.hug + 0.05, 'hug'], [F2.bye + 0.05, 'bye2'], [F2.home + 0.25, 'hi']] as [number, string][]).map(([at, m]) => [OPEN + at, m])] as never,
    hands: TEST ? (SHOTS[TEST].hands ?? ['open', 'open']).map((h) => [[0, h]]) as never : [[[0, 'open'], [OPEN + F2.creep, 'point'], [OPEN + F2.think, 'hip'], [OPEN + F2.hug - 0.16, 'loose'], [OPEN + F2.bye - 0.02, 'open']], [[0, 'open'], [OPEN - 0.4, 'loose'], [OPEN + F2.creep, 'open'], [OPEN + F2.think, 'point'], [OPEN + F2.hug - 0.16, 'loose']]] as never,
    own(q: Now) {
      const { t, p, P, F, C } = q;
      const L = Math.round((((t - OPEN) % LOOP) + LOOP) % LOOP * 1e5) / 1e5, inLoop = t >= OPEN;
      // (the column and its pot: one stiff piece, only tipping with his hips, squashed and stretched from the floor)
      const rb = (((C.roll ?? 0) * 1.0 + Math.max(0, (C.bend ?? 0) + (C.bend2 ?? 0)) * 0.4) * Math.PI) / 180, tl = C.tall ?? 1, kx = 1 / Math.sqrt(tl), rc = Math.cos(rb), rs = Math.sin(rb);
      P.trunk = mat([rc * kx, -rs * tl, 0, rs * kx, rc * tl, 0, 0, 0, 1], place(P.pelvis, F.rests.pelvis, TRUNKV) as V3);
      // (the arms come out of hiding one at a time)
      for (const i of [0, 1]) { p[`out${i}`] = t > ARM[i] + 0.15 ? 1 : 0; p[`bh${i}`] = t > ARM[i] + 0.11 && !p[`out${i}`] ? 1 : 0; const cr = (C[`cr${i}`] ?? 0) > 0.5; p[`bk${i}`] = p[`out${i}`] || p[`bh${i}`] ? 1 : 0; p[`fp${i}`] = p[`out${i}`] && !cr ? 1 : 0; p[`fc${i}`] = p[`out${i}`] && cr ? 1 : 0; }
      watered(q); p.sockOn = 0;
      // (the flower: pops open at the end of the opening, rides the bowed top, nods after every stop)
      p.bow = C.bow ?? 0; const top = place(P.head, F.rests.head, F.own.flower.at), hx = [P.head[0], P.head[3]];
      const sc = inLoop ? 1 : Math.max(0.04, t < 2.3 ? 0 : boing((t - 2.3) / 0.5)), wob = inLoop ? nod(L) : 0, wc = Math.cos(wob), ws = Math.sin(wob);
      p.bloom = sc > 0.05 ? 1 : 0;
      P.flower = mat([wc * sc, -ws * sc, 0, ws * sc, wc * sc, 0, 0, 0, 1], [top[0] + hx[0] * p.bow * BOWTOP, top[1] + hx[1] * p.bow * BOWTOP, 0] as V3);
      balloonFilm(q, L, inLoop);
      // (behind his back for the hug)
      if (inLoop && L >= F2.hug - 0.008 && L < F2.bye - 0.02) for (const i of [0, 1]) { p[`out${i}`] = 0; p[`fp${i}`] = 0; p[`fc${i}`] = 0; p[`bk${i}`] = 1; p[`hand${i}`] = -1; }
      if (TEST) {
        const sh = SHOTS[TEST], at = sh.on === 'head' ? place(P.head, F.rests.head, [sh.at[0], sh.at[1], 0]) : place(P.chest, F.rests.chest, [sh.at[0], sh.at[1], 0]);
        p.bm = sh.ball === 'r' ? 6 : 5; p.str = TEST === 5 ? 1 : 2; p.bow = sh.bow; P.balloon = mat([BS, 0, 0, 0, BS, 0, 0, 0, 1], at as V3);
        // (his flower open on top, so his outline is unmistakable)
        // (the flower rides the bowed top: shifted along the head's own x by the bow at the top)
        p.bloom = 1; P.flower = mat([1, 0, 0, 0, 1, 0, 0, 0, 1], [top[0] + hx[0] * sh.bow * BOWTOP, top[1] + hx[1] * sh.bow * BOWTOP, 0] as V3);
        // (the pot rides a little higher, so both feet show)
        P.trunk[10] -= 14; P.pot = P.trunk;
        if (TEST === 5) p.cheek = 1;
        for (const i of sh.back ?? []) { p[`out${i}`] = 0; p[`fp${i}`] = 0; p[`fc${i}`] = 0; p[`bk${i}`] = 1; }
      }
      MOTES.forEach((_, i) => { p[`mo${i}On`] = 0; });
    },
  },
};
