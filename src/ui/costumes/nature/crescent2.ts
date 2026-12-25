// The Crescent Night (rare), worn by a girl. Black outline: a round hood with a big golden crescent curving up round it, on a
// little bell of night sky that flares to the floor. Two colours: deep indigo and moon gold; the stars on her are the accent.
// The moon on her head is very sleepy and has a will of its own: it nods off, and its weight tips her over.
// It arrives the way the moon does: it rises.
import { Lathe, View, fill, inside, mass, oval, poly, shift, tube, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { mat, place, type V3 } from '../../rig/skeleton';
import { HEAD, deepLathe, type Costume, type Move, type Now, type Pose } from '../kit/build';
import { type Stance, type SuitPose } from '../kit/frame';
import { Hood, fur, legTube, padFoot, woolCuff, openTo } from '../kit/parts';

const NIGHT: Tone = { c: '#3A3F8F', sh: '#15174A', op: 0.5, hi: '#5A64C4' }, GOLD: Tone = { c: '#F6C64F', sh: '#A8641A', op: 0.42, hi: '#FFE89A' }, MOON: Tone = { c: '#FFC93C', sh: '#C46A10', op: 0.38, hi: '#FFF1B8' };
const SLIPPER: Tone = { c: '#F6C64F', sh: '#A8641A', op: 0.42, hi: '#FFE89A' }, STOCK: Tone = { c: '#2A2E70', sh: '#101238', op: 0.5, hi: '#4650A8' };
const PAPER = '#D3EEF5', STAR = '#FFE38A', INK = '#2B2153';

/** The gown: a short neck, small shoulders, then one smooth bell of night down to just above her ankles. */
const GOWN = new Lathe([[62, 22, 20], [72, 32, 29, 0, 0], [86, 38, 34, 0, 1], [104, 46, 41, 0, 2], [126, 56, 50, 0, 3], [146, 70, 62, 0, 3], [162, 86, 76, 0, 3], [176, 96, 84, 0, 3], [188, 102, 88, 0, 2], [193, 0, 0]]);
/** The hood: round and snug round her face, so her face is big in it. */
const SHELL = new Lathe([[-104, 0, 0, 0, -4], [-100, 24, 23, 0, -4], [-86, 44, 42, 0, -3], [-60, 60, 58, 0, -2], [-20, 68, 64, 0, 0], [22, 68, 62, 0, 1], [46, 60, 54, 0, 2], [58, 50, 44, 0, 2], [64, 38, 34, 0, 2], [66, 26, 24, 0, 2]]);
/** Her collar: a ring of gold petals round the neck, its points falling over the gown. */
const COLLAR = new Lathe([[58, 26, 24, 0, 2], [66, 36, 33, 0, 2], [76, 40, 36, 0, 2], [84, 38, 34, 0, 2]]);
const HOOD = new Hood({ shell: SHELL, tone: NIGHT, open: [52, 52, 6], rim: [59, 59, 4], rimTone: GOLD, lining: '#1A1C52', well: '#262A6E', sh: [-22, -10] });

/** How she stands: sleepy, her weight on one foot, head tipped, hands loosely together at her side. */
const STANCE: Stance<SuitPose> = { deg: -18, kid: true, pose: {
  still: true, xp: 'sleepy', post: { hip: 22, chest: 34, hips: 0.2, shoulders: -0.2 },
  arms: [{ s: [-34, 80, 0], e: [-82, 64, 30], h: [-136, 30, 40], hand: 'palm' }, { s: [34, 80, 0], e: [-10, 140, 50], h: [-96, 156, 56], hand: 'palm' }],
  legs: [[[-14, 150, 2], [-30, 170, 26], [-38, 198, 20]], [[14, 150, 0], [0, 166, 30], [-10, 186, 34]]], feet: [{ yaw: -30, heel: 0.7 }, { yaw: 14, heel: 0.9 }],
  head: { x: -18, turn: 0, tilt: -18, gaze: [0, 0] },
} };

/** The crescent in her head's picture: its back rises behind her hood on the left, it curves over the top, its upper tip
 *  points up to the right. A, B: the tips; R: the outer curve; r: the inner one (flatter, so the back is thick). */
const MA: P2 = [-92, 22], MB: P2 = [112, -164], MR = 136, Mr = 420;
/** Where the moon is fixed to her hood (it nods about here) and where its face is, in her head's picture. */
const ROOT: P3 = [-30, -96, -20], MFACE: P2 = [-16, -150];
const moonD = (): string => `M${MA[0]},${MA[1]}A${MR},${MR} 0 0 1 ${MB[0]},${MB[1]}A${Mr},${Mr} 0 0 0 ${MA[0]},${MA[1]}Z`;
/** A soft four-pointed star. */
const star = (x: number, y: number, r: number) => `M${x},${y - r}Q${x + r * 0.18},${y - r * 0.18} ${x + r},${y}Q${x + r * 0.18},${y + r * 0.18} ${x},${y + r}Q${x - r * 0.18},${y + r * 0.18} ${x - r},${y}Q${x - r * 0.18},${y - r * 0.18} ${x},${y - r}Z`;
/** Its face: one sleepy eye on the thick of the moon and a small smile; `eye` 0 open, 1 heavy, 2 shut. */
function moonArt(at: (p: P2) => P2, eye: number): string {
  const tr = (d: string) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, a, b) => { const [x, y] = at([+a, +b]); return `${x.toFixed(2)},${y.toFixed(2)}`; });
  const D = tr(moonD()), inner = tr(`M${MA[0]},${MA[1]}A${Mr},${Mr} 0 0 1 ${MB[0]},${MB[1]}`), outer = tr(`M${MA[0]},${MA[1]}A${MR},${MR} 0 0 1 ${MB[0]},${MB[1]}`);
  const K = 1.35, [ex, ey] = at([MFACE[0] - 6, MFACE[1] + 8]), [mx, my] = at([MFACE[0] + 22, MFACE[1] + 26]);
  // (its glow: soft light all round it, so it shines like something precious against any sky)
  const halo = [[46, 0.1], [30, 0.14], [16, 0.22]].map(([w, o]) => `<path d="${D}" fill="none" stroke="#FFE9A0" stroke-opacity="${o}" stroke-width="${w}" stroke-linejoin="round"/>`).join('');
  let face = '';
  const lash = (x: number, y: number, dx: number) => `<path d="M${x},${y}l${dx},${7 * K}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
  if (eye === 0) face = fill(poly(oval(ex, ey, 16 * K, 20 * K, 30, -20)), INK) + fill(poly(oval(ex - 6, ey - 10, 7.5, 8, 16)), '#FFFFFF') + fill(poly(oval(ex + 7, ey + 10, 3.4, 3.4, 12)), '#FFFFFF');
  // (heavy: the eye half under its lid, the lid the moon's own gold with no seam)
  // (heavy: a white eye with its big pupil sunk low, the moon's gold lid over its top half, lashes on the lid's edge)
  else if (eye === 1) { const white = poly(oval(ex, ey, 15 * K, 19 * K, 30, -20)), lid = `M${ex - 34},${ey - 40}H${ex + 34}V${ey - 1}Q${ex},${ey - 6} ${ex - 34},${ey + 2}Z`;
    face = fill(white, '#FFFFFF') + inside(white, fill(poly(oval(ex + 2, ey + 11, 7.5 * K, 8.5 * K, 24)), INK) + fill(poly(oval(ex - 2, ey + 6, 3.6, 3.6, 14)), '#FFFFFF')) + `<path d="${white}" fill="none" stroke="${INK}" stroke-width="3"/>` + inside(poly(oval(ex, ey, 15 * K + 3, 19 * K + 3, 30, -20)), fill(lid, MOON.c)) + `<path d="M${ex - 21},${ey + 1}Q${ex},${ey - 5} ${ex + 21},${ey - 1.4}" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>` + lash(ex - 14, ey + 1, -3) + lash(ex - 4, ey - 1, -1.5); }
  else face = `<path d="M${ex - 22},${ey + 1}Q${ex},${ey + 17} ${ex + 22},${ey}" stroke="${INK}" stroke-width="5.4" fill="none" stroke-linecap="round"/>` + lash(ex - 13, ey + 8, -1.5) + lash(ex - 2, ey + 11, 0);
  face += fill(poly(oval(mx + 20, my - 18, 12, 8, 18)), '#FF8F6E', ' fill-opacity=".5"') + `<path d="M${mx - 12},${my}Q${mx},${my + 12} ${mx + 13},${my - 1}" stroke="${INK}" stroke-width="4.6" fill="none" stroke-linecap="round"/>`;
  // (polished gold: a pale glowing core along the inner edge, a white sheen on the outer curve, a warm shade under it)
  const rim = `<path d="${inner}" fill="none" stroke="#FFF6D2" stroke-width="10" stroke-opacity=".9"/>`, core = `<path d="${inner}" fill="none" stroke="#FFE27A" stroke-width="26" stroke-opacity=".7"/>`;
  const sheen = `<path d="${outer}" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-opacity=".75" stroke-dasharray="0 70 90 400" stroke-linecap="round"/>`;
  return halo + mass([D], MOON, { dx: -10, dy: -7, over: inside(D, core + rim + sheen) }) + inside(D, face);
}

/** The moon bed: a crescent nearly as tall as she is, curving behind her from above her head down to her hip; she leans
 *  back into its hollow. A, B: its tips; R the outer curve, r the inner one. Light in bands: a cool pale outer edge, a
 *  warm gold middle, a light core along the hollow. `face`: 0 none, 1 asleep (one closed curve). */
const BA: P2 = [-40, -190], BB: P2 = [-86, 150], BR = 205, Br = 175;
const arc = (r: number, back = false) => back ? `A${r},${r} 0 1 0 ${BA[0]},${BA[1]}` : `A${r},${r} 0 1 1 ${BB[0]},${BB[1]}`;
const band = (r1: number, r2: number) => `M${BA[0]},${BA[1]}${arc(r1)}${arc(r2, true)}Z`;
function bedArt(face: number): string {
  const D = band(BR, Br), A = (r: number, big: 0 | 1, sw: 0 | 1, to: P2) => `A${r},${r} 0 ${big} ${sw} ${to[0]},${to[1]}`;
  // (the far, outer side turns away from the light: a deep warm shade; the hollow's edge faces it: a pale gold line)
  const shade = `M${BA}${A(BR, 1, 1, BB)}${A(190, 1, 0, BA)}Z`, edge = `M${BA}${A(Br, 1, 1, BB)}${A(178, 1, 0, BA)}Z`;
  const BED: Tone = { c: '#FFC845', sh: '#B85E0C', op: 0.0, ink: '#B86A10', inkW: 1.6 };
  let s = mass([D], BED, { dx: 0, dy: 0, over: inside(D, fill(shade, '#D47A16') + fill(edge, '#FFF4CC')) });
  if (face) { const [x, y] = [128, -44]; s += `<path d="M${x - 22},${y}Q${x},${y + 15} ${x + 20},${y - 1}" stroke="${INK}" stroke-width="5.4" fill="none" stroke-linecap="round"/>` + `<path d="M${x - 6},${y + 34}Q${x + 4},${y + 42} ${x + 14},${y + 33}" stroke="${INK}" stroke-width="4.4" fill="none" stroke-linecap="round"/>` + fill(poly(oval(x + 18, y + 20, 10, 6, 18)), '#FF8F6E', ' fill-opacity=".45"'); s = s.replace(/$/, ''); }
  return s;
}

/** The moon pillow: a soft stuffed crescent of gold cloth, taller than she is, standing at her side. She hugs it round its
 *  fat middle (its outline gives way where her arm presses), its lower tip has flopped onto the floor and drags, a stitched
 *  seam runs along its middle and two tucks dimple it. A toy and a bed, never more. */
const PILLOW: Tone = { c: '#F4C24E', sh: '#C0701C', op: 0.42, hi: '#FFE7A0', ink: '#9A5410', inkW: 2.2 };
const PILL_D = 'M-36,-104C-12,-100 -14,-78 -34,-70C-78,-52 -104,-6 -110,58C-116,120 -96,160 -58,176C-38,184 -28,196 -40,204'
  + 'C-56,211 -120,211 -146,197C-178,180 -188,142 -184,114C-180,106 -180,98 -186,90C-198,40 -182,-30 -140,-76C-112,-102 -64,-110 -36,-104Z';
const PX = 52;
function pillowArt(): string {
  const D = PILL_D;
  // (soft stuffed light: a pale glow along the upper back, a warm shade in the hollow and under the arm, a deeper one where it sits on the floor)
  const glow = `<path d="M-150,-60Q-184,10 -176,80" stroke="#FFF1C2" stroke-width="16" stroke-opacity=".75" fill="none" stroke-linecap="round"/>`;
  const hollow = `<path d="M-40,-82Q-96,-40 -102,60Q-104,130 -60,170" stroke="#D88A26" stroke-width="20" stroke-opacity=".55" fill="none" stroke-linecap="round"/>`;
  const floor = fill('M-150,196Q-100,186 -44,198L-40,214L-150,214Z', '#B8661A', ' fill-opacity=".5"');
  // (where her arm presses it in: two soft creases fanning out from the dent)
  const dent = [[-180, 100, -150, 92], [-180, 104, -152, 118]].map(([a, b, c, d]) => `<path d="M${a},${b}Q${(a + c) / 2},${(b + d) / 2 - 3} ${c},${d}" stroke="#B8661A" stroke-width="3" stroke-opacity=".7" fill="none" stroke-linecap="round"/>`).join('');
  // (the seam: a stitched line along its middle, with a pale edge beside it so it reads as cloth sewn together)
  const mid = 'M-40,-88C-92,-74 -140,-20 -148,50C-152,110 -132,160 -92,190';
  const seam = `<path d="${mid}" stroke="#FFE6A0" stroke-width="4" fill="none" transform="translate(2 2)"/><path d="${mid}" stroke="#A85E12" stroke-width="2.6" stroke-dasharray="7 6" stroke-linecap="round" fill="none"/>`;
  // (two tucks on the seam, as on a quilted cushion)
  const tuck = (x: number, y: number) => `<path d="M${x - 7},${y - 3}Q${x},${y + 4} ${x + 7},${y - 3}" stroke="#A85E12" stroke-width="2.6" fill="none" stroke-linecap="round"/>` + fill(poly(oval(x, y + 1, 3, 3, 10)), '#A85E12');
  // (two little embroidered stars, pale thread)
  const st = [[-162, 14, 8], [-122, 150, 6]].map(([x, y, r]) => fill(star(x, y, r), '#FFF3C8')).join('');
  return `<g transform="translate(${PX} 0)">` + mass([D], PILLOW, { dx: -10, dy: -6, over: inside(D, glow + hollow + floor + dent + seam + tuck(-118, -30) + tuck(-144, 92) + st) }) + '</g>';
}
const FACE = Number((globalThis as any).location?.search?.match(/bedface=(\d)/)?.[1] ?? 0);
const OPEN = 2.2, LOOP = 8, GROUND = 208;
/** The round: the moon gets heavier, nods off and tips her over; she staggers, shoves it up, it wakes with a start; it settles. */
const T = { droop: 0.9, nod: 1.6, deep: 2.2, shove: 2.95, wake: 3.4, phew: 4.2, look: 4.9, heavy: 6.2, back: 7.0 };
const NOD: Pose = { px: -8, py: 4, roll: -5, bend: 5, bend2: 0, hr: -8, hp: -2, s1: -4, a0: 168, b0: 160, a1: -24, b1: -60, w1: 0, heel0: 0, heel1: 14, tip: -18, wake: -1 };
const DEEP: Pose = { px: -34, py: 6, roll: -22, bend: 14, bend2: 0, hr: -18, hp: -4, hh: 3, s0: 6, s1: -8, a0: 196, b0: 186, a1: -52, b1: -104, w1: 0, heel0: 0, x1: 56, y1: -38, heel1: 40, tip: -32, wake: -1 };
const SHOVE: Pose = { px: -20, py: 10, roll: -8, bend: 8, bend2: 0, tall: 0.96, press: 0.04, hr: -10, hp: -2, hh: 2, s0: -6, s1: 6, a0: 198, b0: 218, w0: 0, a1: -14, b1: 36, w1: 0, x1: 0, y1: 0, heel0: 0, heel1: 18, tip: -22, wake: -1 };
const SNAP: Pose = { px: -4, py: -4, roll: 4, bend: -4, bend2: 0, tall: 1.04, press: 0, hr: 6, hp: 8, s0: -6, s1: -6, a0: 194, b0: 206, a1: -26, b1: -50, heel1: 0, tip: 5, wake: 1 };
const PHEW: Pose = { px: 2, py: 5, roll: 2, bend: 6, bend2: 0, tall: 0.98, hr: 4, hp: -4, s0: 2, s1: 2, a0: 154, b0: 140, w0: 0, a1: -8, b1: -24, heel0: 0, heel1: 0, tip: 0, wake: 1 };
const LOOK: Pose = { px: 4, py: 0, roll: 3, bend: 0, bend2: 0, tall: 1, hr: -6, hp: 8, a1: -2, b1: -30, tip: 4, wake: 1 };
const beats: Move[] = [
  // (the opening: she rises in an arc the way the moon does, asleep, and settles)
  { at: -0.05, in: 0.02, feel: 'soft', to: { up: -640, px: -110, roll: -14, tip: -10, wake: -1 } },
  { at: 0.15, in: 1.25, feel: 'soft', to: { up: 18, px: -10, roll: 4, tip: 6 } },
  { at: 1.4, in: 0.3, feel: 'soft', to: { up: 0, px: 0, roll: 0, py: 5, tall: 0.97, tip: -2 } },
  { at: 1.7, in: 0.4, feel: 'pop', to: { py: 0, tall: 1, tip: 0, wake: 0 } },
  // (the round)
  { at: OPEN + T.droop, in: 0.5, feel: 'soft', to: { tip: -6, hr: -4, px: -3 } },
  { at: OPEN + T.nod, in: 0.36, feel: 'soft', to: NOD, lag: { a1: 0.06, b1: 0.1 } },
  { at: OPEN + T.deep, in: 0.3, feel: 'soft', to: DEEP, lag: { a1: 0.05, b1: 0.09, a0: 0.04 } },
  { at: OPEN + T.shove, in: 0.22, feel: 'soft', to: SHOVE },
  { at: OPEN + T.wake, in: 0.1, feel: 'snap', to: SNAP, lag: { tip: 0.03 } },
  { at: OPEN + T.wake + 0.16, in: 0.16, feel: 'soft', to: { tip: -5 } },
  { at: OPEN + T.wake + 0.34, in: 0.18, feel: 'soft', to: { tip: 3 } },
  { at: OPEN + T.wake + 0.54, in: 0.22, feel: 'soft', to: { tip: 0 } },
  { at: OPEN + T.phew, in: 0.4, feel: 'soft', to: PHEW },
  { at: OPEN + T.look, in: 0.5, feel: 'soft', to: LOOK },
  { at: OPEN + T.heavy, in: 0.6, feel: 'soft', to: { tip: -4, wake: 0, hp: 2, hr: -2 } },
  { at: OPEN + T.back, in: 0.6, feel: 'soft', to: 'rest' },
];

export const crescent2: Costume = {
  id: 'crescent2', who: { body: 3, skin: 1, hair: 4, hairC: 0, head: 0, beard: 0 }, stance: STANCE, heads: [0, 30], swaps: [15], film: { bg: '7A72C8', at: [-40, 0], high: 520 },
  own: (F) => ({ moon: { on: 'head', at: F.inHead(ROOT)[0] }, bed: { on: 'world', at: [0, 0, 0] } }),
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, L = legTube([13, 12, 11, 10, 10]), D = legs.map((q) => tube(L.pts(q), L.w, v, 9)), hemAt = (th: number) => 188 - 7 * Math.max(0, Math.cos(((th + v.deg - 50) * Math.PI) / 180)) + 3 * Math.sin((3 * (th + v.deg) * Math.PI) / 180), gown = GOWN.outline(v, undefined, hemAt);
    // (stars on the night of her gown, a gold hem)
    const stars = [[-30, 112, 15], [28, 148, 10], [6, 94, 5.5], [-46, 150, 7]].map(([x, y, r]) => fill(star(x, y, r), STAR)).join('');
    const light = fill(poly(oval(40, 96, 22, 40, 30, -16)), '#6E78D8', ' fill-opacity=".8"');
    const folds = [[-28, 108, -42, 192], [18, 112, 32, 194], [52, 128, 74, 192]].map(([x0, y0, x1, y1]) => `<path d="M${x0},${y0}Q${x0 - 2},${(y0 + y1) / 2} ${x1},${y1}" stroke="${NIGHT.sh}" stroke-opacity=".75" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('');
    const hem = `<path d="${GOWN.ring((th) => hemAt(th) - 7, v)}" stroke="${GOLD.c}" stroke-width="7" fill="none"/>`;
    const far = F.far, near = F.near, foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, SLIPPER, '#C8841E', { toes: [[0, 15]] }));
    // (the moon: drawn as it stands on her head; it moves on a bone of its own)
    const home = (p: P2): P2 => { const q = F.inHead([p[0], p[1], -20])[0]; return [q[0], q[1]]; };
    const mb = (() => { const P = [MA, MB, [MFACE[0] - 60, MFACE[1] - 50] as P2, [10, -190] as P2].map(home), xs = P.map((p) => p[0]), ys = P.map((p) => p[1]); return [Math.min(...xs) - 50, Math.min(...ys) - 50, Math.max(...xs) - Math.min(...xs) + 100, Math.max(...ys) - Math.min(...ys) + 100] as [number, number, number, number]; })();
    return [
      { name: 'under', svg: `<rect x="-400" y="${GROUND + 3}" width="800" height="700" fill="${PAPER}"/>`, box: [-400, GROUND + 3, 800, 700], on: 'world', cell: 200, placed: true, when: { by: 'born', is: 0 } },
      { name: 'pillow', svg: pillowArt(), on: 'bed', placed: true, cell: 10, box: [-190, -120, 230, 340] },
      ...k.floor({ rx: 64, tint: '#2B2153' }).map((a) => ({ ...a, when: { by: 'born', is: 1 } })),
      { name: 'legFar', svg: mass([D[far]], STOCK, { dx: -6, dy: -4 }), on: (p) => F.leg(far, p[0], p[1]), cell: 7 }, foot(far),
      { name: 'legNear', svg: mass([D[near]], STOCK, { dx: -6, dy: -4 }), on: (p) => F.leg(near, p[0], p[1]), cell: 7 }, foot(near),
      { name: 'gown', svg: mass([gown], NIGHT, { dx: -16, dy: -6, cast: [headShade(f, v, F.pose, 4, 12)], over: light + folds + stars + hem }), deep: deepLathe(GOWN, v), on: (p) => F.trunk(p[1]), morph: [k.breath()], cell: 7 },
      { name: 'collar', svg: mass([COLLAR.outline(v, undefined, fur(9, 84, 10, v.deg, 10))], GOLD, { dx: -8, dy: -5, cast: [headShade(f, v, F.pose, 4, 12)] }) + fill(star(v.x(COLLAR.pt(-v.deg, 70)), 72, 7), '#FFF4C8'), deep: deepLathe(COLLAR, v), on: 'neck', cell: 10 },
      HEAD,
      ...k.hand(0), k.arm(0, [18, 20, 26], NIGHT), woolCuff(k, 0, GOLD, { open: openTo(k, 0), points: 5, tip: 6 }),
      ...k.hand(1), k.arm(1, [18, 20, 26], NIGHT), woolCuff(k, 1, GOLD, { open: openTo(k, 1), points: 5, tip: 6 }),
    ];
  },
  head(f, v) {
    const hs = [[-36, -62, 12], [30, -22, 5]].map(([th, y, r]) => { const p = SHELL.pt(th - v.deg, y); return SHELL.face(th - v.deg, y, v) > 0.5 ? fill(star(v.x(p), y, r), STAR) : ''; }).join('');
    // (the moon's light on her hood: one clear pale-blue plane along the side that faces it, following the hood's form)
    const o = SHELL.outline(v), ev = ' fill-rule="evenodd"';
    const glow = inside(shift(o, 12, 4), fill(o + shift(o, 38, 14), '#93A6F2', ev) + fill(o + shift(o, 20, 8), '#C9D6FF', ev));
    const [well, face, hood] = HOOD.pieces(f, v, { on: glow + hs });
    return [well, face, hood];
  },
  play: {
    open: OPEN, loop: LOOP, base: { y1: -18, heel1: 40 }, beats, lag: { tip: 0.05, roll: 0.03 },
    faces: { calm: { xp: 'calm', gaze: [0, 0] }, dream: { xp: 'sleepy', gaze: [0, 0], act: { mouth: 'smile' } }, kind: { xp: 'kind', gaze: [0, 0] }, peace: { xp: 'peace', gaze: [0, 0] }, relief: { xp: 'relief', gaze: [0, 0] }, listen: { xp: 'listen', gaze: [0, 0] }, shy: { xp: 'shy', gaze: [0, 0] }, yawn: { xp: 'yawn', gaze: [0, 0] }, happy: { xp: 'happy', gaze: [0, 0] }, wow: { xp: 'wow', gaze: [-0.4, -0.8], act: { mouth: 'oh' } }, oops: { xp: 'wow', gaze: [-0.6, -0.6], act: { mouth: 'gasp' } }, push: { xp: 'set', gaze: [0, -0.9], act: { mouth: 'grit' } }, soft: { xp: 'happy', gaze: [-0.5, -0.9], act: { mouth: 'smile' } } },
    mood: [[0, 'peace'], [1.75, 'kind'], [2.0, 'soft'], [OPEN + T.nod + 0.1, 'wow'], [OPEN + T.deep + 0.08, 'oops'], [OPEN + T.shove, 'push'], [OPEN + T.wake + 0.06, 'wow'], [OPEN + T.phew, 'relief'], [OPEN + T.look, 'soft'], [OPEN + T.back + 0.3, 'dream']],
    hands: [[[0, 'pinch'], [OPEN + T.nod, 'open'], [OPEN + T.shove, 'flat'], [OPEN + T.wake + 0.2, 'open'], [OPEN + T.phew + 0.1, 'pinch'], [OPEN + T.back, 'loose']], [[0, 'open'], [OPEN + T.shove, 'flat'], [OPEN + T.wake + 0.2, 'open'], [OPEN + T.back, 'on']]],
    own(q: Now) {
      const { t, p, P, F, C } = q;
      p.born = t >= 1.45 ? 1 : 0; p.moonEye = (C.wake ?? 0) > 0.5 ? 0 : (C.wake ?? 0) < -0.5 ? 2 : 1; p.moonTip = C.tip ?? 0;
      const at = place(P.head, F.rests.head, F.own.moon.at); const a = (-q.p.moonTip * Math.PI) / 180, c = Math.cos(a), sn = Math.sin(a); P.moon = mat([c, -sn, 0, sn, c, 0, 0, 0, 1], at as V3); P.bed = mat([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0]); p.bedFace = FACE;
    },
  },
};
void View; void shift;
