// The Honeycomb (rare), worn by a boy. Black outline: a fat six-sided barrel of comb with honey brimming over its rim
// and running down in thick drips, a round hood with honey poured over its crown. Two materials: pale wax comb and deep
// glossy honey (slow, sticky, shiny: nobody else in the set has it).
// He is greedy and the honey has a will of its own: a drip stretches down towards his mouth, and snaps back onto his nose.
// It arrives the way honey does: poured from above, and it sets into shape.
import { Lathe, View, fill, inside, mass, oval, poly, tube, type P2, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { mat, place, type V3 } from '../../rig/skeleton';
import { HEAD, type Costume, type Move, type Now, type Pose } from '../kit/build';
import { type Frame, type Stance, type SuitPose } from '../kit/frame';
import { gripHand } from '../hands';
import { Hood, legTube, padFoot, woolCuff, openTo } from '../kit/parts';

const WAX: Tone = { c: '#F8CF5E', sh: '#B8741A', op: 0.42, hi: '#FFEBA8' }, HONEY: Tone = { c: '#EE8A0C', sh: '#8E3A04', op: 0.5, hi: '#FFE7A6' }, GLOW = '#FFC23A', DEEP = '#B45204';
const SLEEVE: Tone = { c: '#F6C04A', sh: '#A8641A', op: 0.42, hi: '#FFE38A' }, STOCK: Tone = { c: '#7A4318', sh: '#3E1E08', op: 0.5, hi: '#9C5A26' };
const BOOT: Tone = { c: '#5C3214', sh: '#2A1406', op: 0.5, hi: '#8A5630' };
const PAPER = '#9BE0DA', CELL = '#D9952A', SHINE = '#FFF6D8', CREAM: Tone = { c: '#FCE7AE', sh: '#C98A22', op: 0.4, hi: '#FFF6D8' };
const WOOD: Tone = { c: '#9A5B2A', sh: '#4E2A10', op: 0.55, hi: '#C98A52' }, DIP = -118;
/** Where the dipper is held, and which way the forearm goes there. */
const held = (F: Frame) => { const [, e, w] = F.arms[0], a = Math.atan2(w[1] - e[1], w[0] - e[0]); return { a, at: [w[0] + Math.cos(a) * 21, w[1] + Math.sin(a) * 21] as P2 }; };
/** Where the honey leaves the dipper. */
const dipTip = (at: P2, deg: number): P2 => { const r = (deg * Math.PI) / 180, K = 1.3, u = 68, w = -15; return [at[0] + (u * Math.cos(r) - w * Math.sin(r)) * K, at[1] + (u * Math.sin(r) + w * Math.cos(r)) * K]; };
/** The wooden honey dipper: a handle, then the grooved knob, coated, a thread of honey running off it. */
function dipperArt(at: P2, deg: number): string {
  const r = (deg * Math.PI) / 180, K = 1.3, T = (u: number, w: number): P2 => [at[0] + (u * Math.cos(r) - w * Math.sin(r)) * K, at[1] + (u * Math.sin(r) + w * Math.cos(r)) * K];
  const P = (q: [number, number][]) => `M${q.map(([u, w]) => T(u, w).map((n) => n.toFixed(1)).join(',')).join('L')}Z`;
  const handle = P([[-24, -3.4], [44, -3.8], [44, 3.8], [-24, 3.4]]), end = poly(oval(...T(-24, 0), 4.6, 4.6, 20));
  const ell = (u0: number, ru: number, rw: number) => `M${Array.from({ length: 24 }, (_, j) => { const a = (j / 24) * 2 * Math.PI; return T(u0 + Math.cos(a) * ru, Math.sin(a) * rw).map((n) => n.toFixed(1)).join(','); }).join('L')}Z`;
  const knob = [0, 1, 2, 3].map((i) => ell(48 + i * 9, 6.5, 10.5 + (i === 1 || i === 2 ? 2 : 0))).join('') + P([[40, -4.2], [52, -6], [52, 6], [40, 4.2]]);
  const coat = `M${T(46, -2).join(',')}Q${T(48, -15).join(' ')} ${T(62, -15).join(' ')}Q${T(74, -17).join(' ')} ${T(84, -12).join(' ')}Q${T(90, -4).join(' ')} ${T(84, 1).join(' ')}Q${T(66, 4).join(' ')} ${T(46, -2).join(' ')}Z`;
  const g = T(56, -10), g2 = T(78, -11);
  const grooves = [0, 1, 2].map((i) => { const a = T(56.5 + i * 9, -11), b = T(56.5 + i * 9, 11); return `M${a[0]},${a[1]}L${b[0]},${b[1]}`; }).join('');
  return mass([handle, end], WOOD, { dx: 3, dy: 3 }) + mass([knob], WOOD, { dx: 3, dy: 3 }) + `<path d="${grooves}" stroke="${WOOD.sh}" stroke-width="2.4" stroke-opacity=".7"/>` + mass([coat], HONEY, { dx: 3, dy: 4 })
    + `<path d="M${g[0]},${g[1]}L${g2[0]},${g2[1]}" stroke="${SHINE}" stroke-width="3.6" stroke-linecap="round"/>`;
}

/** The hood: round, snug round his face. */
const SHELL = new Lathe([[-104, 0, 0, 0, -4], [-100, 26, 25, 0, -4], [-86, 46, 44, 0, -3], [-60, 62, 60, 0, -2], [-20, 70, 66, 0, 0], [22, 70, 64, 0, 1], [46, 62, 56, 0, 2], [58, 50, 44, 0, 2], [64, 38, 34, 0, 2], [66, 26, 24, 0, 2]]);
const HOOD = new Hood({ shell: SHELL, tone: CREAM, open: [52, 53, 6], rim: [59, 60, 6], rimTone: HONEY, lining: '#7A3A08', well: '#9C5212', sh: [-22, -10] });

/** The barrel: one big six-sided cell, flat on top and bottom, pointed at the sides, its rim bevelled. */
const TOP = 58, BOT = 166, MID = 112, MIDV: V3 = [0, 112, 0];
const HEXO: P2[] = [[-64, TOP], [64, TOP], [118, MID], [64, BOT], [-64, BOT], [-118, MID]];
const HEXI: P2[] = [[-52, TOP + 15], [52, TOP + 15], [98, MID], [52, BOT - 15], [-52, BOT - 15], [-98, MID]];
const pd = (q: P2[]) => `M${q.map(([x, y]) => `${x},${y}`).join('L')}Z`;
const OUT_D = pd(HEXO), IN_D = pd(HEXI);
/** One six-sided cell, pointy at top and bottom. */
const hex = (x: number, y: number, r: number) => `M${[0, 1, 2, 3, 4, 5].map((i) => { const a = ((60 * i - 90) * Math.PI) / 180; return `${(x + Math.cos(a) * r).toFixed(1)},${(y + Math.sin(a) * r).toFixed(1)}`; }).join('L')}Z`;
/** The comb on its face: big cells, a few brimming with honey, a few capped with wax. */
function comb(): string {
  const r = 21, w = r * Math.sqrt(3), h = r * 1.5, full = new Set(['1,0', '2,2', '0,3', '3,1', '1,4']), cap = new Set(['2,0', '0,2', '3,3']);
  let walls = '', honey = '', caps = '', gl = '', glow = '';
  for (let row = 0, y = TOP + 18; y < BOT + 20; row++, y += h) for (let i = 0, x = -2 * w + (row % 2 ? w / 2 : 0); x < 2.2 * w; i++, x += w) {
    walls += hex(x, y, r - 2);
    if (full.has(`${i},${row}`)) { honey += hex(x, y, r - 5.5); glow += hex(x + 1, y + 3, r - 10); gl += `M${(x - 6).toFixed(1)},${(y - 5).toFixed(1)}l5,-4`; }
    else if (cap.has(`${i},${row}`)) caps += hex(x, y, r - 5.5);
  }
  return `<path d="${walls}" fill="${WAX.hi}" stroke="${CELL}" stroke-width="3.2" stroke-linejoin="round"/>` + fill(honey, DEEP) + fill(glow, GLOW) + fill(caps, '#FFF1C2')
    + `<path d="${gl}" stroke="${SHINE}" stroke-width="3.5" stroke-linecap="round" fill="none"/>`;
}
/** A fat drip hanging from y0 down to y0 + len, w wide, with its own shine. */
const drip = (x: number, y0: number, len: number, w: number) => `M${x - w},${y0}C${x - w},${y0 + len * 0.55} ${x - w * 1.25},${y0 + len - w} ${x - w * 1.1},${y0 + len - w * 0.4}A${w * 1.1},${w * 1.1} 0 0 0 ${x + w * 1.1},${y0 + len - w * 0.4}C${x + w * 1.25},${y0 + len - w} ${x + w},${y0 + len * 0.55} ${x + w},${y0}Z`;
const dripShine = (x: number, y0: number, len: number, w: number) => `<ellipse cx="${x + w * 0.08}" cy="${y0 + len - w * 0.95}" rx="${(w * 0.95).toFixed(1)}" ry="${(w * 1.25).toFixed(1)}" fill="${GLOW}" fill-opacity=".75"/><path d="M${x - w * 0.5},${y0 + 8}L${x - w * 0.5},${y0 + len - w * 1.3}" stroke="${SHINE}" stroke-width="${(w * 0.36).toFixed(1)}" stroke-linecap="round" stroke-opacity=".85"/><circle cx="${x - w * 0.45}" cy="${y0 + len - w * 0.7}" r="${(w * 0.22).toFixed(1)}" fill="#FFFFFF"/>`;
/** A band of honey with drips hanging from it, as ONE outline (separate pieces leave steps where they meet): `top` runs
 * from (xL, yb) to (xR, yb) over the band; the drips [x, length, half width] hang from its lower edge at yb. */
function dripBand(xL: number, xR: number, yb: number, top: string, drips: [number, number, number][]): string {
  let d = `M${xL},${yb}${top}`;
  for (const [x, len, w] of [...drips].sort((a, b) => b[0] - a[0])) {
    const y1 = yb + len;
    d += `L${x + w + 5},${yb}Q${x + w},${yb} ${x + w},${yb + 6}C${x + w},${yb + len * 0.55} ${x + w * 1.25},${y1 - w} ${x + w * 1.1},${y1 - w * 0.4}A${w * 1.1},${w * 1.1} 0 0 1 ${x - w * 1.1},${y1 - w * 0.4}C${x - w * 1.25},${y1 - w} ${x - w},${yb + len * 0.55} ${x - w},${yb + 6}Q${x - w},${yb} ${x - w - 5},${yb}`;
  }
  return d + 'Z';
}
/** Honey brimming over the top edge, three fat drips down the front, one running over the right corner and hanging off it. */
const DRIPS: [number, number, number][] = [[-36, 44, 13], [4, 70, 15], [38, 34, 12]];
function brim(): string {
  const top = dripBand(-70, 72, TOP + 12, `Q-72,${TOP - 10} -30,${TOP - 10}Q0,${TOP - 18} 30,${TOP - 10}Q74,${TOP - 10} 72,${TOP + 12}`, DRIPS.map(([x, l, w]) => [x, l - 6, w]));
  const corner = `M66,${TOP + 2}Q82,${TOP + 6} 90,${TOP + 26}Q100,${TOP + 46} 104,${TOP + 66}A9,9 0 0 1 86,${TOP + 66}Q82,${TOP + 42} 62,${TOP + 16}Z`;
    return mass([top, corner], HONEY, { dx: 5, dy: 6 }) + DRIPS.map(([x, l, w]) => dripShine(x, TOP + 6, l, w)).join('') + `<ellipse cx="97" cy="${TOP + 60}" rx="3" ry="5" fill="${SHINE}"/>`
    + `<path d="M-42,${TOP - 4}Q-14,${TOP - 12} 18,${TOP - 8}" stroke="${SHINE}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
}
function barrelArt(): string {
  // (the bevel: the upper facets catch the light, the lower ones fall in shade; the face in the middle is the comb)
  const bev = HEXO.map((p, i) => { const q = HEXO[(i + 1) % 6], qi = HEXI[(i + 1) % 6], pi = HEXI[i]; return [pd([p, q, qi, pi]), i]; });
  const tone = ['#FFE28A', '#F5C24C', '#C98A22', '#B5751A', '#C98A22', '#F5C24C'];
  return bev.map(([d, i]) => fill(d as string, tone[i as number])).join('') + inside(IN_D, fill(IN_D, WAX.c) + comb() + fill(`M-90,${BOT - 40}Q0,${BOT - 22} 90,${BOT - 40}V${BOT}H-90Z`, WAX.sh, ' fill-opacity=".3"')) + brim();
}

/** The honey pot he hugs under his arm: a fat clay pot, honey brimming over its lip. */
const POT: P2 = [98, 96];
function potArt(): string {
  const [x, y] = POT, CLAY: Tone = { c: '#B5652E', sh: '#5E2A0E', op: 0.5, hi: '#E08E52' };
  const body = `M${x - 22},${y - 22}Q${x - 40},${y - 4} ${x - 34},${y + 18}Q${x - 26},${y + 36} ${x},${y + 36}Q${x + 26},${y + 36} ${x + 34},${y + 18}Q${x + 40},${y - 4} ${x + 22},${y - 22}Z`;
  const lip = poly(oval(x, y - 24, 26, 7, 30)), band = `M${x - 36},${y + 2}Q${x},${y + 12} ${x + 36},${y + 2}L${x + 36},${y + 9}Q${x},${y + 19} ${x - 36},${y + 9}Z`;
  const honey = `M${x - 24},${y - 26}Q${x},${y - 38} ${x + 24},${y - 26}L${x + 22},${y - 20}L${x + 10},${y - 20}L${x + 10},${y - 6}A5,5 0 0 1 ${x},${y - 6}L${x},${y - 20}L${x - 14},${y - 20}L${x - 14},${y - 12}A5,5 0 0 1 ${x - 24},${y - 12}Z`;
  return mass([body], CLAY, { dx: -8, dy: -4 }) + fill(band, '#E8B24A') + mass([lip], CLAY, { dx: 0, dy: -3 }) + mass([honey], HONEY, { dx: 3, dy: 3 }) + `<ellipse cx="${x - 4}" cy="${y - 30}" rx="8" ry="2.4" fill="${SHINE}"/><circle cx="${x + 6}" cy="${y - 9}" r="1.8" fill="${SHINE}"/>`;
}

/** The thread of honey, as it hangs at rest: 100 long straight down from the dipper; its bone stretches and turns it. */
function strandArt(F: { own: Record<string, { at: number[] }> }): string { const [x, y] = F.own.strand.at; return mass([`M${x - 7},${y + 2}C${x - 4.5},${y + 30} ${x - 4},${y + 70} ${x - 5.5},${y + 100}L${x + 5.5},${y + 100}C${x + 4},${y + 70} ${x + 4.5},${y + 30} ${x + 7},${y + 2}Z`], HONEY, { dx: 2, dy: 0 }) + `<path d="M${x - 1.6},${y + 6}L${x - 1.2},${y + 80}" stroke="${SHINE}" stroke-width="1.6" stroke-linecap="round" stroke-opacity=".8"/>`; }
/** The drop at its end. */
function blobArt(F: { own: Record<string, { at: number[] }> }): string { const [x, y] = F.own.blob.at; return mass([`M${x},${y - 16}C${x + 7},${y - 8} ${x + 13},${y - 3} ${x + 13},${y + 5}A13,13 0 0 1 ${x - 13},${y + 5}C${x - 13},${y - 3} ${x - 7},${y - 8} ${x},${y - 16}Z`], HONEY, { dx: 3, dy: 4 }) + `<ellipse cx="${x - 5}" cy="${y + 2}" rx="3.2" ry="4.4" fill="${SHINE}"/>`; }

/** How he stands: greedy and pleased, one hand patting the comb on his tummy, the other held out for more. */
const STANCE: Stance<SuitPose> = { deg: -20, kid: true, pose: {
  still: true, xp: 'excited', post: { hip: 10, chest: -8, hips: -0.1, shoulders: 0.12 },
  arms: [{ s: [-40, 82, 0], e: [-94, 64, 12], h: [-102, 24, 20], hand: 'grip' }, { s: [40, 82, 0], e: [84, 108, 20], h: [92, 128, 32], hand: 'palm' }],
  legs: [[[-18, 156, 2], [-20, 178, 8], [-22, 199, 4]], [[18, 156, 0], [22, 178, 6], [26, 199, 4]]], feet: [{ yaw: -10 }, { yaw: 24 }],
  head: { x: 0, turn: -6, tilt: 16, gaze: [-0.7, -0.75] },
} };

const OPEN = 2.4, LOOP = 8, GROUND = 201;
/** Where on his face the honey goes (in the head's own measure). */
const NOSE: [number, number, number] = [9, 20, 70], MOUTH: [number, number, number] = [13, 41, 70];
/** The round: he lifts the dipper over his head; a drop forms and stretches, slow and thick, all the way down to his open
 * mouth, and just before it gets there it snaps back and lands on his nose. He flinches, goes cross-eyed at it, shakes:
 * it sticks. Then it slides down, slowly, into his mouth after all. Bliss. */
const T = { lift: 0.2, form: 0.8, reach: 2.6, snap: 3.0, look: 3.5, shake: 3.9, slide: 5.0, gulp: 5.9, pat: 6.3, back: 7.1 };
const LIFT: Pose = { px: -6, roll: -5, bend: -4, hp: 5, hr: -2, heel0: 10, heel1: 10, py: -3, a0: 206, b0: 258, a1: 46, b1: 0, tall: 1.02 };
const WAIT: Pose = { px: -8, py: -6, roll: -6, bend: -6, hp: 7, hr: -3, heel0: 26, heel1: 26, a0: 208, b0: 260, tall: 1.03, hh: -2 };
const FLINCH: Pose = { px: 22, py: 4, roll: 10, bend: 8, hp: 2, hr: 3, heel0: 0, heel1: 0, a0: 206, b0: 256, a1: 52, b1: 14, tall: 0.95, s0: -6, s1: -6 };
const CROSS: Pose = { px: 8, py: 2, roll: 2, bend: 2, hp: -10, hr: 2, a0: 204, b0: 256, a1: 44, b1: 4, tall: 0.98 };
const OPENW: Pose = { px: 0, py: 1, roll: 0, bend: -2, hp: -4, hr: 0, a0: 204, b0: 256, tall: 1 };
const BLISS: Pose = { px: 0, py: -3, roll: -2, bend: -3, hp: 8, hr: -6, a0: 204, b0: 256, a1: 50, b1: 12, tall: 1.04, s0: -4, s1: -4 };
const beats: Move[] = [
  // (the opening: a thick stream pours onto the floor and pools; out of the pool he wells up, stretched like honey
  // drawn on a spoon, and sets, slowly, into shape)
  { at: -0.05, in: 0.02, feel: 'soft', to: { up: -560, tall: 1.3, press: 0 } },
  { at: 0.95, in: 0.34, feel: 'drift', to: { up: 0, tall: 1.28 } },
  { at: 1.28, in: 0.16, feel: 'soft', to: { tall: 0.86, py: 3, press: 0.06 } },
  { at: 1.44, in: 0.4, feel: 'soft', to: { tall: 1.08, py: -2, press: 0 } },
  { at: 1.84, in: 0.36, feel: 'soft', to: { tall: 0.97, py: 1 } },
  { at: 2.2, in: 0.18, feel: 'soft', to: { tall: 1, py: 0 } },
  // (the round)
  { at: OPEN + T.lift, in: 0.45, feel: 'soft', to: LIFT, lag: { b0: 0.06, hp: 0.05 } },
  { at: OPEN + T.form + 0.2, in: 0.5, feel: 'soft', to: WAIT },
  { at: OPEN + T.form + 0.75, in: 0.45, feel: 'soft', to: { px: -2, roll: -1, hr: 2 } },
  { at: OPEN + T.form + 1.2, in: 0.45, feel: 'soft', to: { px: -10, roll: -8, hr: -4 } },
  { at: OPEN + T.form + 1.65, in: 0.4, feel: 'soft', to: { px: -5, roll: -4, hr: 0, py: -8, heel0: 30, heel1: 30 } },
  { at: OPEN + T.snap, in: 0.09, feel: 'snap', to: { ...FLINCH, py: -16 }, lag: { hp: 0.02 } },
  { at: OPEN + T.snap + 0.14, in: 0.14, feel: 'soft', to: { py: 6, tall: 0.92 } },
  { at: OPEN + T.snap + 0.3, in: 0.2, feel: 'soft', to: { py: 2, tall: 0.96 } },
  { at: OPEN + T.look, in: 0.3, feel: 'soft', to: CROSS },
  { at: OPEN + T.shake, in: 0.13, feel: 'soft', to: { hr: 14, roll: 9, px: 14, twist: 8 } },
  { at: OPEN + T.shake + 0.16, in: 0.15, feel: 'soft', to: { hr: -14, roll: -9, px: 0, twist: -8 } },
  { at: OPEN + T.shake + 0.34, in: 0.15, feel: 'soft', to: { hr: 12, roll: 8, px: 12, twist: 7 } },
  { at: OPEN + T.shake + 0.52, in: 0.15, feel: 'soft', to: { hr: -8, roll: -6, px: 2, twist: -5 } },
  { at: OPEN + T.shake + 0.7, in: 0.25, feel: 'soft', to: { hr: 2, roll: 2, px: 8, twist: 0 } },
  { at: OPEN + T.slide, in: 0.5, feel: 'soft', to: OPENW },
  { at: OPEN + T.gulp, in: 0.14, feel: 'pop', to: BLISS },
  { at: OPEN + T.pat, in: 0.16, feel: 'soft', to: { b1: 30, a1: 56 } },
  { at: OPEN + T.pat + 0.2, in: 0.18, feel: 'soft', to: { b1: 8, a1: 48 } },
  { at: OPEN + T.pat + 0.42, in: 0.16, feel: 'soft', to: { b1: 28, a1: 55 } },
  { at: OPEN + T.pat + 0.62, in: 0.2, feel: 'soft', to: { b1: 12, a1: 50 } },
  { at: OPEN + T.back, in: 0.7, feel: 'soft', to: 'rest' },
];
const ease = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
/** Honey is slow: it creeps, almost stops, then gives a little more. */
const creep = (x: number) => { const u = Math.min(1, Math.max(0, x)); return ease(u * 0.55 + 0.45 * ease(u * 1.3 - 0.15)); };
const lerp = (a: number[], b: number[], u: number) => a.map((v, i) => v + (b[i] - v) * u);

export const honeycomb2: Costume = {
  id: 'honeycomb2', who: { body: 2, skin: 2, hair: 2, hairC: 0, head: 0, beard: 0 }, stance: STANCE, heads: [0, 30], swaps: [15], film: { bg: PAPER.slice(1), at: [0, -10], high: 480 },
  own: (F) => { const tip = held(F), [nose, mouth] = F.inHead(NOSE, MOUTH); const k0 = dipTip(tip.at, DIP); return { barrel: { on: 'chest', at: MIDV }, strand: { on: 'world', at: [k0[0], k0[1], 0] }, blob: { on: 'world', at: [k0[0], k0[1] + 100, 0] }, knob: { on: 'hand0', at: [k0[0], k0[1], 0] }, nose: { on: 'head', at: nose }, mouth: { on: 'head', at: mouth }, stream: { on: 'world', at: [0, -60, 0] }, pool: { on: 'world', at: [0, GROUND, 0] } }; },
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, L = legTube([18, 17, 16, 15, 15]), D = legs.map((q) => tube(L.pts(q), L.w, v, 9));
    const far = F.far, near = F.near, foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, BOOT, '#2A1406', { toes: [[0, 15]] }));
    const { a: wr, at } = held(F), grip = gripHand(at, wr, (DIP * Math.PI) / 180, f.skin, 1.06), dip = dipperArt(at, DIP);
    return [
      { name: 'stream', svg: mass([`M-15,-60C-13,-300 -17,-600 -16,-920L16,-920C17,-600 13,-300 15,-60Q0,-46 -15,-60Z`], HONEY, { dx: 4, dy: 0 }) + `<path d="M-8,-90L-8,-900" stroke="${SHINE}" stroke-width="4" stroke-linecap="round" stroke-opacity=".8"/>`, on: 'stream', placed: true, cell: 30, box: [-40, -940, 80, 900], when: { by: 'pour', is: 1 } },
      { name: 'under', svg: `<rect x="-400" y="${GROUND + 6}" width="800" height="800" fill="${PAPER}"/>`, box: [-400, GROUND + 6, 800, 800], on: 'world', cell: 200, placed: true, when: { by: 'born', is: 0 } },
      ...k.floor({ rx: 70, tint: '#5A3A14' }).map((a) => ({ ...a, when: { by: 'born', is: 1 } })),
      { name: 'pool', svg: mass([`M-96,${GROUND + 4}Q-92,${GROUND - 14} -40,${GROUND - 18}Q0,${GROUND - 26} 40,${GROUND - 18}Q92,${GROUND - 14} 96,${GROUND + 4}Q0,${GROUND + 16} -96,${GROUND + 4}Z`], HONEY, { dx: 0, dy: -4 }) + `<path d="M-50,${GROUND - 12}Q-20,${GROUND - 20} 14,${GROUND - 17}" stroke="${SHINE}" stroke-width="4" stroke-linecap="round" fill="none"/>`, on: 'pool', placed: true, cell: 20, box: [-120, GROUND - 40, 240, 70], when: { by: 'pool', is: 1 } },
      { name: 'legFar', svg: mass([D[far]], STOCK, { dx: -6, dy: -4 }), on: (p) => F.leg(far, p[0], p[1]), cell: 7 }, foot(far),
      { name: 'legNear', svg: mass([D[near]], STOCK, { dx: -6, dy: -4 }), on: (p) => F.leg(near, p[0], p[1]), cell: 7 }, foot(near),
      { name: 'barrel', svg: barrelArt(), on: 'barrel', placed: true, cell: 8, box: [-124, TOP - 30, 248, BOT - TOP + 60], morph: [k.breath(0.03)] },
      HEAD,
      { name: 'palm', svg: grip.back, on: 'hand0', cell: 40, placed: true }, { name: 'dipper', svg: dip, on: 'hand0', cell: 12, placed: true }, { name: 'grip', svg: grip.front, on: 'hand0', cell: 40, placed: true }, k.arm(0, [19, 17, 14], SLEEVE), woolCuff(k, 0, CREAM, { open: openTo(k, 0), points: 6, tip: 5 }),
      ...k.hand(1), k.arm(1, [19, 17, 14], SLEEVE), woolCuff(k, 1, CREAM, { open: openTo(k, 1), points: 6, tip: 5 }),
      { name: 'strand', svg: strandArt(F), on: 'strand', placed: true, cell: 6, box: [F.own.strand.at[0] - 20, F.own.strand.at[1] - 10, 40, 120], when: { by: 'strandOn', is: 1 } },
      { name: 'blob', svg: blobArt(F), on: 'blob', placed: true, cell: 6, box: [F.own.blob.at[0] - 20, F.own.blob.at[1] - 20, 40, 40], when: { by: 'blobOn', is: 1 } },
    ];
  },
  head(f, v) {
    // (honey poured over his crown: a glossy cap running down the hood in four fat drips; on top the last of the pour,
    // a curl of honey still standing up)
    const D: [number, number, number][] = [[-66, 30, 11], [-30, 16, 10], [36, 14, 10], [68, 34, 12]];
    const on = mass([dripBand(-92, 92, -64, `V-150H92V-64`, D.map(([x, l, w]) => [x, l - 2, w]))], HONEY, { dx: 4, dy: 5 }) + D.map(([x, l, w]) => dripShine(x, -70, l, w)).join('')
      + `<path d="M-40,-104Q-8,-114 30,-106" stroke="${SHINE}" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="44" cy="-100" r="4" fill="#FFFFFF"/>`;
    const [well, face, hood] = HOOD.pieces(f, v, { on, cast: [headShade(f, v, { still: true, arms: [{}, {}] } as never, 4, 12)] });
    const tip = v.at([0, -104, 0]), [x, y] = tip;
    // (a single drop, pointed at the top: the last of the pour)
    const curl = `M${x},${y - 46}C${x + 6},${y - 30} ${x + 24},${y - 14} ${x + 24},${y + 2}A24,22 0 0 1 ${x - 24},${y + 2}C${x - 24},${y - 14} ${x - 6},${y - 30} ${x},${y - 46}Z`;
    const crown = mass([curl], HONEY, { dx: 4, dy: 5 }) + `<path d="M${x - 14},${y - 2}Q${x - 14},${y - 14} ${x - 6},${y - 24}" stroke="${SHINE}" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="${x - 13}" cy="${y + 6}" r="2.6" fill="${SHINE}"/>`;
    // (one drip let go of the rim and hangs over his brow, the one he is waiting for)
    const r0 = v.at([10, -50, 60]), hang = mass([drip(r0[0], r0[1], 26, 8)], HONEY, { dx: 3, dy: 4 }) + dripShine(r0[0], r0[1], 26, 8);
    // (a second, wider lining under the hood's rim: on quick turns the kit's own lining left a hair of sky under the rim)
    const seal = { name: 'seal', svg: `<path d="${HOOD.roll(v)}" fill="none" stroke="#7A3A08" stroke-width="7" stroke-linejoin="round"/>`, on: 'head', deep: () => 9 };
    void crown; return [seal, well, face, hood, { name: 'hang', svg: hang, on: 'head', deep: () => v.z([0, -50, 60]) + 60, cell: 16 }];
  },
  play: {
    open: OPEN, loop: LOOP, beats, lag: { hp: 0.04, hr: 0.03, b0: 0.04 },
    faces: {
      fall: { xp: 'wow', gaze: [0, -0.6], act: { mouth: 'oh' } }, set: { xp: 'happy', gaze: [0.2, -0.3] }, happy: { xp: 'happy', gaze: [-0.5, -0.6] },
      want: { xp: 'excited', gaze: [-0.1, -0.9], act: { mouth: 'oh' } }, wait: { xp: 'excited', gaze: [0, -0.5], act: { mouth: 'cheer' } },
      oops: { xp: 'wow', gaze: [0, 0], act: { mouth: 'gasp' } }, cross: { xp: 'wow', gaze: [0.05, 0.95], act: { mouth: 'worry' } },
      slide: { xp: 'excited', gaze: [0, 0.5], act: { mouth: 'oh' } }, bliss: { xp: 'happy', gaze: [0, 0], act: { mouth: 'smile' } },
    },
    mood: [[0, 'fall'], [0.75, 'set'], [1.9, 'happy'], [OPEN + T.lift + 0.1, 'want'], [OPEN + T.form + 1.21, 'wait'], [OPEN + T.snap + 0.04, 'oops'], [OPEN + T.look + 0.01, 'cross'], [OPEN + T.slide + 0.01, 'slide'], [OPEN + T.gulp + 0.04, 'bliss'], [OPEN + T.back + 0.2, 'happy']],
    hands: [[[0, 'fist']], [[0, 'half'], [OPEN + T.snap, 'open'], [OPEN + T.look, 'half'], [OPEN + T.back, 'hip']]],
    own(q: Now) {
      const { t, p, P, F } = q, I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
      const Lb = Math.round((((t - OPEN) % LOOP) + LOOP) % LOOP * 1e5) / 1e5, jig = (from: number, k: number) => (t > OPEN && Lb > from && Lb < from + 1.8 ? k * Math.sin((Lb - from) * 21) * Math.exp(-(Lb - from) * 2.6) : 0);
      const wob = (((q.C.roll ?? 0) * 0.55 + jig(T.snap + 0.1, 5) + jig(T.shake + 0.75, 7)) * Math.PI) / 180, wc = Math.cos(wob), ws = Math.sin(wob);
      P.barrel = mat([wc, -ws, 0, ws, wc, 0, 0, 0, 1], place(P.pelvis, F.rests.pelvis, F.own.barrel.at) as V3);
      // (the pour and the pool it lands in)
      p.pour = t < 1.05 ? 1 : 0; p.pool = t > 0.12 && t < 2.3 ? 1 : 0; p.born = t > 0.98 ? 1 : 0;
      // (the stream falls from the top to the floor, then its tail lets go and falls after it)
      const fall = Math.max(0, t - 0.85) * 1400; P.stream = mat(I, [0, GROUND + 60 + fall, 0] as V3);
      const grow = ease(t / 0.9), shrink = ease((t - 1.2) / 1.0), ps = Math.max(0.05, 0.2 + 1.2 * grow - 0.5 * shrink - 0.85 * ease((t - 1.9) / 0.4));
      P.pool = mat([ps, 0, 0, 0, Math.max(0.05, ps * (1 + 1.6 * grow * (1 - ease((t - 0.95) / 0.3)))), 0, 0, 0, 1], [0, GROUND, 0] as V3);
      // (the drop: where it is, how long its thread)
      const tip = place(P.hand0, F.rests.hand0, F.own.knob.at), nose = place(P.head, F.rests.head, F.own.nose.at), mouth = place(P.head, F.rests.head, F.own.mouth.at);
      const L = Math.round((((t - OPEN) % LOOP) + LOOP) % LOOP * 1e5) / 1e5, rest = [tip[0], tip[1] + 24];
      let blob = rest, thread = true, squash = 1;
      if (t < OPEN) blob = rest;
      else if (L < T.form) blob = rest;
      else if (L < T.reach) { const near = lerp(mouth, [mouth[0], mouth[1] - 14], 1); blob = lerp(rest, lerp(near, [near[0] + (tip[0] - near[0]) * 0.0, near[1]], 0), creep((L - T.form) / (T.reach - T.form))); }
      else if (L < T.snap) { const near = [mouth[0], mouth[1] - 14]; blob = lerp(near, [mouth[0], mouth[1] - 8], ease((L - T.reach) / (T.snap - T.reach))); squash = 1 + 0.25 * ease((L - T.reach) / 0.4); }
      else if (L < T.snap + 0.14) { const u = (L - T.snap) / 0.14, a = lerp([mouth[0], mouth[1] - 8], nose, u); blob = [a[0], a[1] - 18 * Math.sin(Math.PI * u)]; thread = false; squash = 1.25 - 0.55 * u; }
      else if (L < T.slide) { blob = nose; thread = false; squash = 0.7 + 0.15 * ease((L - T.snap - 0.14) / 0.3) + 0.08 * Math.sin((L - T.shake) * 18) * (L > T.shake && L < T.shake + 0.9 ? 1 : 0); }
      else if (L < T.gulp) { blob = lerp(nose, mouth, creep((L - T.slide) / (T.gulp - T.slide))); thread = false; squash = 0.85 + 0.05 * ease((L - T.slide) / 0.3); }
      else if (L < T.gulp + 0.12) { blob = mouth; thread = false; squash = 0.9 * (1 - (L - T.gulp) / 0.12); }
      else { blob = rest; thread = false; squash = 0; }
      // (after the gulp a new drop forms on the dipper, ready for the next round)
      if (t >= OPEN && L > T.back) { blob = rest; thread = true; squash = ease((L - T.back) / 0.6); }
      p.blobOn = squash > 0.3 ? 1 : 0;
      const dx = blob[0] - tip[0], dy = blob[1] - tip[1], d = Math.max(1, Math.hypot(dx, dy)), ux = dx / d, uy = dy / d;
      const sx = Math.min(1, Math.max(0.35, Math.sqrt(28 / d))) * (L > T.reach && L < T.snap ? 1 - 0.45 * ease((L - T.reach) / (T.snap - T.reach)) : 1);
      const sy = Math.max(0.01, d - 6) / 100;
      p.strandOn = thread && d > 14 && squash > 0.6 ? 1 : 0;
      P.strand = mat([uy * sx, ux * sy, 0, -ux * sx, uy * sy, 0, 0, 0, 1], [tip[0], tip[1], 0] as V3);
      const bs = Math.max(0.05, squash), flat = blob === nose ? 0.75 : 1;
      P.blob = mat([bs / flat, 0, 0, 0, bs * flat, 0, 0, 0, 1], [blob[0], blob[1] - 100 * 0 , 0] as V3);
    },
  },
};
void View; void oval; void poly; void lerp;
