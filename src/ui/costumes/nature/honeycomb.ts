// The Honeycomb (rare), worn by a boy. Black outline: a fat six-sided barrel of comb with honey brimming over its rim
// and running down in thick drips, a round hood with honey poured over its crown. Two materials: pale wax comb and deep
// glossy honey (slow, sticky, shiny: nobody else in the set has it).
// He is greedy and the honey has a will of its own: a drip stretches down towards his mouth, and snaps back onto his nose.
// It arrives the way honey does: poured from above, and it sets into shape.
import { Lathe, View, fill, inside, mass, oval, poly, tube, type P2, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { mat, place, type V3 } from '../../rig/skeleton';
import { HEAD, type Costume, type Move, type Now } from '../kit/build';
import { type Frame, type Stance, type SuitPose } from '../kit/frame';
import { gripHand } from '../hands';
import { Hood, legTube, padFoot, woolCuff, openTo } from '../kit/parts';

const WAX: Tone = { c: '#F8CF5E', sh: '#B8741A', op: 0.42, hi: '#FFEBA8' }, HONEY: Tone = { c: '#F2930B', sh: '#9C4806', op: 0.45, hi: '#FFE7A6' };
const SLEEVE: Tone = { c: '#F6C04A', sh: '#A8641A', op: 0.42, hi: '#FFE38A' }, STOCK: Tone = { c: '#7A4318', sh: '#3E1E08', op: 0.5, hi: '#9C5A26' };
const BOOT: Tone = { c: '#5C3214', sh: '#2A1406', op: 0.5, hi: '#8A5630' };
const PAPER = '#9BE0DA', CELL = '#D9952A', SHINE = '#FFF6D8', CREAM: Tone = { c: '#FCE7AE', sh: '#C98A22', op: 0.4, hi: '#FFF6D8' };
const WOOD: Tone = { c: '#9A5B2A', sh: '#4E2A10', op: 0.55, hi: '#C98A52' }, DIP = -150;
/** Where the dipper is held, and which way the forearm goes there. */
const held = (F: Frame) => { const [, e, w] = F.arms[0], a = Math.atan2(w[1] - e[1], w[0] - e[0]); return { a, at: [w[0] + Math.cos(a) * 21, w[1] + Math.sin(a) * 21] as P2 }; };
/** The wooden honey dipper: a handle, then the grooved knob, coated, a thread of honey running off it. */
function dipperArt(at: P2, deg: number): string {
  const r = (deg * Math.PI) / 180, K = 1.3, T = (u: number, w: number): P2 => [at[0] + (u * Math.cos(r) - w * Math.sin(r)) * K, at[1] + (u * Math.sin(r) + w * Math.cos(r)) * K];
  const P = (q: [number, number][]) => `M${q.map(([u, w]) => T(u, w).map((n) => n.toFixed(1)).join(',')).join('L')}Z`;
  const handle = P([[-24, -3.4], [44, -3.8], [44, 3.8], [-24, 3.4]]), end = poly(oval(...T(-24, 0), 4.6, 4.6, 20));
  const knob = [0, 1, 2, 3].map((i) => poly(oval(...T(52 + i * 9, 0), 6.5, 10.5 + (i === 1 || i === 2 ? 2 : 0), 24))).join('');
  const coat = `M${T(46, -2).join(',')}Q${T(48, -15).join(' ')} ${T(62, -15).join(' ')}Q${T(74, -17).join(' ')} ${T(84, -12).join(' ')}Q${T(90, -4).join(' ')} ${T(84, 1).join(' ')}Q${T(66, 4).join(' ')} ${T(46, -2).join(' ')}Z`;
  const tip = T(68, -15), run = `M${tip[0] - 6},${tip[1]}C${tip[0] - 2},${tip[1] + 14} ${tip[0] - 0.6},${tip[1] + 26} ${tip[0] - 4.6},${tip[1] + 40}A6,6 0 1 0 ${tip[0] + 7},${tip[1] + 40}C${tip[0] + 3},${tip[1] + 26} ${tip[0] + 2},${tip[1] + 14} ${tip[0] + 7},${tip[1]}Z`;
  const g = T(56, -10), g2 = T(78, -11);
  const grooves = [0, 1, 2].map((i) => { const a = T(56.5 + i * 9, -11), b = T(56.5 + i * 9, 11); return `M${a[0]},${a[1]}L${b[0]},${b[1]}`; }).join('');
  return mass([handle, end], WOOD, { dx: 3, dy: 3 }) + mass([knob], WOOD, { dx: 3, dy: 3 }) + `<path d="${grooves}" stroke="${WOOD.sh}" stroke-width="2.4" stroke-opacity=".7"/>` + mass([coat, run], HONEY, { dx: 3, dy: 4 })
    + `<path d="M${g[0]},${g[1]}L${g2[0]},${g2[1]}" stroke="${SHINE}" stroke-width="3.6" stroke-linecap="round"/>`;
}

/** The hood: round, snug round his face. */
const SHELL = new Lathe([[-104, 0, 0, 0, -4], [-100, 26, 25, 0, -4], [-86, 46, 44, 0, -3], [-60, 62, 60, 0, -2], [-20, 70, 66, 0, 0], [22, 70, 64, 0, 1], [46, 62, 56, 0, 2], [58, 50, 44, 0, 2], [64, 38, 34, 0, 2], [66, 26, 24, 0, 2]]);
const HOOD = new Hood({ shell: SHELL, tone: CREAM, open: [52, 53, 6], rim: [59, 60, 6], rimTone: HONEY, lining: '#7A3A08', well: '#9C5212', sh: [-22, -10] });

/** The barrel: one big six-sided cell, flat on top and bottom, pointed at the sides, its rim bevelled. */
const TOP = 66, BOT = 172, MID = 119, MIDV: V3 = [0, 119, 0];
const HEXO: P2[] = [[-60, TOP], [60, TOP], [104, MID], [60, BOT], [-60, BOT], [-104, MID]];
const HEXI: P2[] = [[-48, TOP + 14], [48, TOP + 14], [84, MID], [48, BOT - 14], [-48, BOT - 14], [-84, MID]];
const pd = (q: P2[]) => `M${q.map(([x, y]) => `${x},${y}`).join('L')}Z`;
const OUT_D = pd(HEXO), IN_D = pd(HEXI);
/** One six-sided cell, pointy at top and bottom. */
const hex = (x: number, y: number, r: number) => `M${[0, 1, 2, 3, 4, 5].map((i) => { const a = ((60 * i - 90) * Math.PI) / 180; return `${(x + Math.cos(a) * r).toFixed(1)},${(y + Math.sin(a) * r).toFixed(1)}`; }).join('L')}Z`;
/** The comb on its face: big cells, a few brimming with honey, a few capped with wax. */
function comb(): string {
  const r = 17, w = r * Math.sqrt(3), h = r * 1.5, full = new Set(['1,0', '2,2', '0,3', '3,1', '1,4']), cap = new Set(['2,0', '0,2', '3,3']);
  let walls = '', honey = '', caps = '', gl = '';
  for (let row = 0, y = TOP + 18; y < BOT + 20; row++, y += h) for (let i = 0, x = -2 * w + (row % 2 ? w / 2 : 0); x < 2.2 * w; i++, x += w) {
    walls += hex(x, y, r - 2);
    if (full.has(`${i},${row}`)) { honey += hex(x, y, r - 5.5); gl += `M${(x - 5).toFixed(1)},${(y - 4).toFixed(1)}l4,-3`; }
    else if (cap.has(`${i},${row}`)) caps += hex(x, y, r - 5.5);
  }
  return `<path d="${walls}" fill="${WAX.hi}" stroke="${CELL}" stroke-width="3.2" stroke-linejoin="round"/>` + fill(honey, HONEY.c) + fill(caps, '#FFF1C2')
    + `<path d="${gl}" stroke="${SHINE}" stroke-width="3.5" stroke-linecap="round" fill="none"/>`;
}
/** A fat drip hanging from y0 down to y0 + len, w wide, with its own shine. */
const drip = (x: number, y0: number, len: number, w: number) => `M${x - w},${y0}C${x - w},${y0 + len * 0.55} ${x - w * 1.25},${y0 + len - w} ${x - w * 1.1},${y0 + len - w * 0.4}A${w * 1.1},${w * 1.1} 0 0 0 ${x + w * 1.1},${y0 + len - w * 0.4}C${x + w * 1.25},${y0 + len - w} ${x + w},${y0 + len * 0.55} ${x + w},${y0}Z`;
const dripShine = (x: number, y0: number, len: number, w: number) => `<ellipse cx="${x - w * 0.4}" cy="${y0 + len - w * 0.9}" rx="${(w * 0.3).toFixed(1)}" ry="${(w * 0.5).toFixed(1)}" fill="${SHINE}"/>`;
/** Honey brimming over the top edge, three fat drips down the front, one running over the right corner and hanging off it. */
const DRIPS: [number, number, number][] = [[-30, 40, 11], [6, 64, 13], [34, 30, 10]];
function brim(): string {
  const top = `M-70,${TOP + 4}Q-60,${TOP - 12} -30,${TOP - 10}Q0,${TOP - 18} 30,${TOP - 10}Q64,${TOP - 12} 70,${TOP + 2}L72,${TOP + 10}L-70,${TOP + 14}Z`;
  const corner = `M66,${TOP + 2}Q82,${TOP + 6} 90,${TOP + 26}Q100,${TOP + 46} 104,${TOP + 66}A9,9 0 0 1 86,${TOP + 66}Q82,${TOP + 42} 62,${TOP + 16}Z`;
  const ds = DRIPS.map(([x, l, w]) => drip(x, TOP + 6, l, w));
  return mass([top, corner, ...ds], HONEY, { dx: 5, dy: 6 }) + DRIPS.map(([x, l, w]) => dripShine(x, TOP + 6, l, w)).join('') + `<ellipse cx="97" cy="${TOP + 60}" rx="3" ry="5" fill="${SHINE}"/>`
    + `<path d="M-42,${TOP - 4}Q-14,${TOP - 12} 18,${TOP - 8}" stroke="${SHINE}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
}
function barrelArt(): string {
  // (the bevel: the upper facets catch the light, the lower ones fall in shade; the face in the middle is the comb)
  const bev = HEXO.map((p, i) => { const q = HEXO[(i + 1) % 6], qi = HEXI[(i + 1) % 6], pi = HEXI[i]; return [pd([p, q, qi, pi]), i]; });
  const tone = ['#FFE28A', '#F5C24C', '#C98A22', '#B5751A', '#C98A22', '#F5C24C'];
  return bev.map(([d, i]) => fill(d as string, tone[i as number])).join('') + inside(IN_D, fill(IN_D, WAX.c) + comb() + fill(`M-90,${BOT - 40}Q0,${BOT - 22} 90,${BOT - 40}V${BOT}H-90Z`, WAX.sh, ' fill-opacity=".3"')) + brim();
}

/** How he stands: greedy and pleased, one hand patting the comb on his tummy, the other held out for more. */
const STANCE: Stance<SuitPose> = { deg: -20, kid: true, pose: {
  still: true, xp: 'excited', post: { hip: 10, chest: -8, hips: -0.1, shoulders: 0.12 },
  arms: [{ s: [-40, 82, 0], e: [-86, 70, 10], h: [-112, 38, 16], hand: 'grip' }, { s: [40, 82, 0], e: [82, 96, 4], h: [100, 128, 10], hand: 'palm' }],
  legs: [[[-18, 156, 2], [-20, 178, 8], [-22, 199, 4]], [[18, 156, 0], [22, 178, 6], [26, 199, 4]]], feet: [{ yaw: -10 }, { yaw: 24 }],
  head: { x: 0, turn: -8, tilt: -10, gaze: [-0.85, -0.6] },
} };

const OPEN = 2.2, LOOP = 8;
const beats: Move[] = [];

export const honeycomb: Costume = {
  id: 'honeycomb', who: { body: 2, skin: 2, hair: 2, hairC: 0, head: 0, beard: 0 }, stance: STANCE, heads: [0, 30], swaps: [15], film: { bg: PAPER.slice(1), at: [0, -36], high: 470 },
  own: (F) => ({ barrel: { on: 'chest', at: MIDV } }),
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, L = legTube([14, 13, 12, 11, 11]), D = legs.map((q) => tube(L.pts(q), L.w, v, 9));
    const far = F.far, near = F.near, foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, BOOT, '#2A1406', { toes: [[0, 15]] }));
    const { a: wr, at } = held(F), grip = gripHand(at, wr, (DIP * Math.PI) / 180, f.skin, 1.06), dip = dipperArt(at, DIP);
    return [
      ...k.floor({ rx: 70, tint: '#5A3A14' }),
      { name: 'legFar', svg: mass([D[far]], STOCK, { dx: -6, dy: -4 }), on: (p) => F.leg(far, p[0], p[1]), cell: 7 }, foot(far),
      { name: 'legNear', svg: mass([D[near]], STOCK, { dx: -6, dy: -4 }), on: (p) => F.leg(near, p[0], p[1]), cell: 7 }, foot(near),
      { name: 'barrel', svg: barrelArt(), on: 'barrel', placed: true, cell: 8, box: [-124, TOP - 30, 248, BOT - TOP + 60], morph: [k.breath(0.03)] },
      HEAD,
      { name: 'palm', svg: grip.back, on: 'hand0', cell: 40, placed: true }, { name: 'dipper', svg: dip, on: 'hand0', cell: 12, placed: true }, { name: 'grip', svg: grip.front, on: 'hand0', cell: 40, placed: true }, k.arm(0, [19, 17, 14], SLEEVE), woolCuff(k, 0, CREAM, { open: openTo(k, 0), points: 6, tip: 5 }),
      ...k.hand(1), k.arm(1, [19, 17, 14], SLEEVE), woolCuff(k, 1, CREAM, { open: openTo(k, 1), points: 6, tip: 5 }),
    ];
  },
  head(f, v) {
    // (honey poured over his crown: a glossy cap running down the hood in four fat drips; on top the last of the pour,
    // a curl of honey still standing up)
    const D: [number, number, number][] = [[-48, 22, 9], [-18, 30, 11], [16, 20, 9], [44, 28, 10]];
    const cap = `M-84,-140H84V-88Q60,-82 40,-88Q10,-78 -20,-88Q-46,-80 -84,-92Z`;
    const on = mass([cap, ...D.map(([x, l, w]) => drip(x, -92, l, w))], HONEY, { dx: 4, dy: 5 }) + D.map(([x, l, w]) => dripShine(x, -92, l, w)).join('')
      + `<path d="M-44,-106Q-12,-116 26,-110" stroke="${SHINE}" stroke-width="6" stroke-linecap="round" fill="none"/>`;
    const [well, face, hood] = HOOD.pieces(f, v, { on, cast: [headShade(f, v, { still: true, arms: [{}, {}] } as never, 4, 12)] });
    const tip = v.at([0, -104, 0]), [x, y] = tip;
    // (a single drop, pointed at the top: the last of the pour)
    const curl = `M${x},${y - 46}C${x + 6},${y - 30} ${x + 24},${y - 14} ${x + 24},${y + 2}A24,22 0 0 1 ${x - 24},${y + 2}C${x - 24},${y - 14} ${x - 6},${y - 30} ${x},${y - 46}Z`;
    const crown = mass([curl], HONEY, { dx: 4, dy: 5 }) + `<path d="M${x - 14},${y - 2}Q${x - 14},${y - 14} ${x - 6},${y - 24}" stroke="${SHINE}" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="${x - 13}" cy="${y + 6}" r="2.6" fill="${SHINE}"/>`;
    // (one drip let go of the rim and hangs over his brow, the one he is waiting for)
    const r0 = v.at([10, -50, 60]), hang = mass([drip(r0[0], r0[1], 26, 8)], HONEY, { dx: 3, dy: 4 }) + dripShine(r0[0], r0[1], 26, 8);
    return [well, face, hood, { name: 'hang', svg: hang, on: 'head', deep: () => v.z([0, -50, 60]) + 60, cell: 16 }, { name: 'crown', svg: crown, on: 'head', deep: () => v.z([0, -100, 0]) + 30, cell: 16 }];
  },
  play: {
    open: OPEN, loop: LOOP, beats, lag: {},
    faces: { happy: { xp: 'happy', gaze: [0.3, -0.1] }, yum: { xp: 'happy', gaze: [0, -0.4], act: { mouth: 'smile' } } },
    mood: [[0, 'happy']],
    hands: [[[0, 'flat']], [[0, 'open']]],
    own(q: Now) {
      const { P, F } = q;
      const at = place(P.pelvis, F.rests.pelvis, F.own.barrel.at); P.barrel = mat([1, 0, 0, 0, 1, 0, 0, 0, 1], at as V3);
    },
  },
};
void View; void oval; void poly;
