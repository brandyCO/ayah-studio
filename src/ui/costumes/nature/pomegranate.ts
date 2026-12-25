// The Pomegranate (rare), worn by a woman. Black outline: one fat round fruit with its little crowned neck on top; her face
// looks out of the top of the fruit. Two colours: crimson skin and seed pink; her material is the seeds, like shining red
// glass, showing where the skin has cracked along its seam.
// She is bursting with joy and the fruit has a will of its own: she holds a laugh in, and the fruit cracks open for her.
// It arrives the way a pomegranate does: it hangs from a branch, drops, and opens along its seam.
import { Lathe, View, fill, inside, mass, oval, poly, tube, type P2, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { mat, place, type V3 } from '../../rig/skeleton';
import { SWATCH } from '../../figure';
import { HEAD, acting, mouthAt, deepLathe, type Costume, type Move, type Now, type Pose } from '../kit/build';
import { type Frame, type Stance, type SuitPose } from '../kit/frame';
import { Hood, legTube, padFoot, woolCuff, openTo } from '../kit/parts';

const SKIN: Tone = { c: '#D3243F', sh: '#7A0E24', op: 0.48, hi: '#F2606C' }, PINK: Tone = { c: '#FF9DB4', sh: '#C8506E', op: 0.4, hi: '#FFD3DD' };
const SLEEVE: Tone = { c: '#C21F3A', sh: '#6E0C20', op: 0.48 }, STOCK: Tone = { c: '#5A1230', sh: '#2A0616', op: 0.5, hi: '#7E2448' };
const SHOE: Tone = { c: '#7A1430', sh: '#3A0614', op: 0.5, hi: '#A8304E' }, CALYX: Tone = { c: '#A81C34', sh: '#5A0A1A', op: 0.5, hi: '#D8485A' };
const LEAF: Tone = { c: '#4E9E3C', sh: '#24561A', op: 0.45, hi: '#8CCB6A' };
const PAPER = '#C4EBC0', PITH = '#FFF1E2', SEED = '#C9123F', GLASS = '#FFE9F0';

/** The fruit: one round ball rising behind her hood, as wide as it is tall, round to the floor. */
const BALL = new Lathe(Array.from({ length: 49 }, (_, i): [number, number, number] => { const ph = -Math.PI / 2 + (Math.PI * i) / 48, y = 46 + 138 * Math.sin(ph), r = Math.cos(ph); return [y, 150 * Math.max(0, r), 132 * Math.max(0, r)]; }));
/** Her hood: the fruit's top, rising out of the ball to the crowned neck. */
const SHELL = new Lathe(Array.from({ length: 15 }, (_, i): [number, number, number, number, number] => { const y = -64 + (136 * i) / 14, r = Math.sqrt(Math.max(0, 1 - ((y - 4) / 68) ** 2)); return [y, 67 * r, 60 * r, 0, (y - 4) / 30]; }));
const HOOD = new Hood({ shell: SHELL, tone: SKIN, open: [52, 53, 6], rim: [59, 60, 5], rimTone: PINK, lining: '#5A0A1E', well: '#7A1428', sh: [-5, -2] });

/** How she stands: leaning back, her hands pressed to the fruit's sides to hold the laugh in, one foot up. */
const STANCE: Stance<SuitPose> = { deg: -16, kid: false, pose: {
  still: true, xp: 'happy', post: { hip: 2, chest: -3, hips: -0.03, shoulders: 0.03 },
  arms: [{ s: [-134, 40, 24], e: [-178, 84, 30], h: [-124, 116, 56], hand: 'palm' }, { s: [134, 40, 24], e: [176, 86, 10], h: [190, 138, 6], hand: 'palm' }],
  legs: [[[-22, 150, 2], [-26, 176, 6], [-28, 199, 4]], [[22, 150, 0], [28, 176, 8], [32, 199, 4]]], feet: [{ yaw: -14 }, { yaw: 22 }],
  head: { x: 0, turn: 10, tilt: 14, gaze: [0, -0.2] },
} };

/** One seed: a rounded, faceted kernel of red glass, lit from the upper left, a bright window and a soft glint. */
function seed(x: number, y: number, r: number, a: number, shine = true): string {
  const body = poly(oval(x, y, r * 0.86, r, 18, a));
  return fill(body, SEED) + fill(poly(oval(x + r * 0.2, y + r * 0.24, r * 0.6, r * 0.66, 14, a)), '#7A0626', ' fill-opacity=".6"')
    + fill(poly(oval(x - r * 0.12, y - r * 0.16, r * 0.46, r * 0.5, 14, a)), '#FF3A66', ' fill-opacity=".55"')
    + (shine ? fill(poly(oval(x - r * 0.3, y - r * 0.34, r * 0.15, r * 0.22, 10, a + 30)), GLASS, ' fill-opacity=".85"') : '');
}
/** The seam it cracks along: a line of longitude on her left side (screen right), from under the crown to near the floor. */
const TH = 38, CY0 = -76, CY1 = 150, CW = 38;
const cline = (v: View, s: number): P2 => { const y = CY0 + (CY1 - CY0) * s; return [v.x(BALL.pt(TH, y)), y]; };
const cxAt = (v: View, y: number) => v.x(BALL.pt(TH, Math.max(CY0, Math.min(CY1, y))));
/** One edge of the opening, k = -1 (left) or 1, `add` px wider than the opening itself, a little torn. */
function edge(v: View, k: number, add: number, jag: number): P2[] {
  return Array.from({ length: 25 }, (_, i) => { const s = i / 24, [x, y] = cline(v, s), sn = Math.sin(Math.PI * s), j = 1 + jag * Math.sin(i * 2.7 + k * 1.3) * (i % 2 ? 1 : -0.6);
    return [x + k * (CW * sn ** 0.7 + add * sn ** 0.45) * j, y] as P2; });
}
const ring = (a: P2[], b: P2[]) => `M${[...a, ...b.slice().reverse()].map((p) => p.map((n) => n.toFixed(1)).join(',')).join('L')}Z`;
/** The crack, drawn wide open: the skin's lips curled back, the white pith under them, then deep inside the seeds packed
 *  in their chambers like red glass, lit where the light falls in. It is closed by morphs (crW across, crL along). */
function crackArt(v: View): string {
  const lip = ring(edge(v, -1, 11, 0.16), edge(v, 1, 11, 0.16)), pith = ring(edge(v, -1, 4, 0.06), edge(v, 1, 4, 0.06)), lens = ring(edge(v, -1, 0, 0.03), edge(v, 1, 0, 0.03));
  let seeds = '';
  for (let row = 0; row < 22; row++) for (let col = -4; col <= 4; col++) {
    const y = CY0 + 4 + row * 11, x = cxAt(v, y) + col * 12 + (row % 2) * 6, h = Math.sin(row * 12.9898 + col * 78.233) * 43758.5453, rnd = h - Math.floor(h);
    seeds += seed(x, y, 7.4 + rnd * 2.4, rnd * 360, rnd > 0.62);
  }
  const deep = `<path d="${lens}" fill="none" stroke="#2A020C" stroke-opacity=".55" stroke-width="16"/><path d="${lens}" fill="none" stroke="#2A020C" stroke-opacity=".4" stroke-width="6"/>`;
  const septa = [-0.45, 0.4].map((k) => `<path d="M${edge(v, 1, 0, 0).map(([x, y]) => `${(cxAt(v, y) + (x - cxAt(v, y)) * k).toFixed(1)},${y.toFixed(1)}`).join('L')}" fill="none" stroke="${PITH}" stroke-opacity=".55" stroke-width="2.2"/>`).join('');
  const glow = fill(poly(oval(cline(v, 0.42)[0] - 6, cline(v, 0.42)[1], 16, 50, 24)), '#FF6A8C', ' fill-opacity=".28"');
  const curl = [-1, 1].map((k) => `<path d="M${edge(v, k, 11, 0.16).map((p) => p.map((n) => n.toFixed(1)).join(',')).join('L')}" fill="none" stroke="${SKIN.sh}" stroke-opacity=".7" stroke-width="3" stroke-linejoin="round"/>`
    + `<path d="M${edge(v, k, 7, 0.1).slice(3, 22).map((p) => p.map((n) => n.toFixed(1)).join(',')).join('L')}" fill="none" stroke="#FFC0C8" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/>`).join('');
  return fill(lip, SKIN.hi!) + curl + fill(pith, PITH) + fill(lens, '#5A0818') + inside(lens, seeds + septa + glow + deep);
}
/** The crown: a little neck and six pointed sepals standing up round a dark centre. */
function crownArt(x: number, y: number): string {
  const neck = `M${x - 16},${y + 10}Q${x - 18},${y - 10} ${x - 22},${y - 18}L${x + 22},${y - 18}Q${x + 18},${y - 10} ${x + 16},${y + 10}Z`;
  const sep = [-58, -32, -10, 12, 34, 58].map((a, i) => { const r = (a * Math.PI) / 180, l = i === 2 || i === 3 ? 30 : 24, bx = x + Math.sin(r) * 16, by = y - 18, tx = bx + Math.sin(r) * l, ty = by - Math.cos(r) * l;
    const nx = Math.cos(r) * 7, ny = Math.sin(r) * 7; return `M${bx - nx},${by - ny}Q${(bx + tx) / 2 - nx * 0.9},${(by + ty) / 2 - ny * 0.9} ${tx},${ty}Q${(bx + tx) / 2 + nx * 0.9},${(by + ty) / 2 + ny * 0.9} ${bx + nx},${by + ny}Z`; });
  const leaf = `M${x + 14},${y - 8}C${x + 30},${y - 30} ${x + 58},${y - 30} ${x + 70},${y - 20}C${x + 56},${y - 6} ${x + 32},${y - 2} ${x + 14},${y - 8}Z`;
  return mass([leaf], LEAF, { dx: 2, dy: 3 }) + `<path d="M${x + 18},${y - 9}Q${x + 40},${y - 18} ${x + 64},${y - 20}" stroke="${LEAF.sh}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
    + mass([neck, ...sep], CALYX, { dx: 4, dy: 4 }) + fill(poly(oval(x, y - 18, 13, 5, 18)), '#4A0614');
}

const BALLV: V3 = [0, 150, 0];
/** Her face and the fruit's top: drawn ZK times larger about ZC (head picture). */
const ZC: [number, number] = [0, 60], ZK = 1.3;
const GROUND = 206, OPEN = 2.4, LOOP = 8, BRANCH = -236, GRAV = 1500;
/** Where the seeds come from: the middle of the seam. */
const CK = (F: Frame): P2 => cline(F.view, 0.62);
/** The seeds: sideways speed, up speed, spin, size, how long after the burst. The first is the one that squeaks out alone. */
const SEEDS: [number, number, number, number, number][] = [[110, 240, 1.4, 9.5, 0], [-30, 800, 1.2, 11, 0], [-10, 720, -0.8, 9, 0.02], [30, 600, 0.6, 12, 0.04],
  [90, 520, -1.4, 8, 0.01], [150, 430, 1, 10, 0.05], [60, 680, -1.1, 7, 0.03], [120, 360, 0.9, 9, 0.06], [200, 640, -0.7, 8, 0.07]];
/** A leaf as one pointed shape from (x, y) at angle a, l long. */
function leafPath(x: number, yy: number, a: number, l: number): string {
  const r = (a * Math.PI) / 180, tx = x + Math.cos(r) * l, ty = yy + Math.sin(r) * l, nx = -Math.sin(r) * l * 0.28, ny = Math.cos(r) * l * 0.28;
  return `M${x},${yy}Q${(x + tx) / 2 + nx},${(yy + ty) / 2 + ny} ${tx},${ty}Q${(x + tx) / 2 - nx},${(yy + ty) / 2 - ny} ${x},${yy}Z`;
}
/** The leaf the springing branch shakes off: drawn at the branch, hanging from it, then let go. */
const LEAFAT: [number, number] = [70, BRANCH + 12];
const leafArt = () => mass([leafPath(LEAFAT[0], LEAFAT[1], 70, 44)], LEAF, { dx: 2, dy: 3 }) + `<path d="M${LEAFAT[0]},${LEAFAT[1]}L${LEAFAT[0] + 13},${LEAFAT[1] + 36}" stroke="${LEAF.sh}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
/** The stem she hangs by: drawn straight down from the branch, 100 long; its bone stretches and turns it onto her crown. */
const stemArt = () => mass([`M-6,${BRANCH}C-7,${BRANCH + 40} -4,${BRANCH + 70} -4,${BRANCH + 100}L5,${BRANCH + 100}C5,${BRANCH + 70} 7,${BRANCH + 40} 6,${BRANCH}Z`], { c: '#7A4A22', sh: '#3E2410', op: 0.5, hi: '#A8703E' }, { dx: 2, dy: 0 });
/** The branch she hangs from in the opening: a twisted bough with leaves, the stem's top hidden in them. */
function branchArt(): string {
  const y = BRANCH, bough = `M-320,${y + 8}C-200,${y - 18} -80,${y + 16} 40,${y - 4}C140,${y - 20} 240,${y + 2} 320,${y - 10}L320,${y + 8}C240,${y + 20} 140,${y + 2} 40,${y + 16}C-80,${y + 34} -200,${y + 2} -320,${y + 26}Z`;
  const lv = leafPath;
  void ((x: number, yy: number, a: number, l: number) => { const r = (a * Math.PI) / 180, tx = x + Math.cos(r) * l, ty = yy + Math.sin(r) * l, nx = -Math.sin(r) * l * 0.28, ny = Math.cos(r) * l * 0.28;
    return `M${x},${yy}Q${(x + tx) / 2 + nx},${(yy + ty) / 2 + ny} ${tx},${ty}Q${(x + tx) / 2 - nx},${(yy + ty) / 2 - ny} ${x},${yy}Z`; });
  const leaves = [[-30, y + 10, 120, 46], [10, y + 8, 60, 50], [-10, y + 12, 160, 40], [-160, y + 6, 110, 40], [150, y - 6, 70, 44], [26, y + 6, 20, 38]].map(([x, yy, a, l]) => lv(x, yy, a, l));
  return mass([bough], { c: '#7A4A22', sh: '#3E2410', op: 0.5, hi: '#A8703E' }, { dx: 3, dy: 4 }) + mass(leaves, LEAF, { dx: 2, dy: 3 });
}
/** The round, seconds after the opening: she holds a laugh in, the fruit swells, trembles, one seed squeaks out, she looks
 *  at it, then the laugh bursts out and the fruit cracks wide; seeds everywhere; she laughs, calms, the fruit closes. */
const T = { hold: 0.35, swell: 1.05, shake: 1.45, squeak: 2.45, look: 2.65, pop: 3.45, calm: 5.15, close: 5.6, back: 6.9 };
const HANG: Pose = { up: 62, tall: 1.03, roll: 3, px: 6, hp: 8, hr: 4, a0: 98, u0: 63, b0: 94, f0: 47, a1: 82, u1: 63, b1: 86, f1: 47, gap: 0 };
const HOLD: Pose = { px: -2, py: 3, roll: -2, bend: 4, tall: 1.16, hp: -6, hr: -4, a0: 40, u0: 60, b0: -40, f0: 50, a1: 140, u1: 60, b1: 220, f1: 50, gap: 0 };
const SWELL: Pose = { tall: 0.9, py: 7, press: 0.06, hp: -9, hr: 2 };
const LOOKAT: Pose = { px: 4, py: 4, roll: 3, bend: 6, tall: 0.92, hp: -2, hr: 7, gap: 0.24 };
const BURST: Pose = { px: 0, py: -14, roll: 2, bend: -6, tall: 1.1, press: 0, hp: 14, hr: 6, a0: 228, b0: 252, a1: -14, b1: -66, gap: 1 };
const beats: Move[] = [
  // (the opening: she hangs from a branch, asleep, swaying; the stem snaps, she drops, lands, and wakes)
  { at: -1.2, in: 0.02, feel: 'soft', to: HANG },
  { at: 0.05, in: 0.44, feel: 'soft', to: { roll: -4, px: -8, hr: -3 } },
  { at: 0.49, in: 0.44, feel: 'soft', to: { roll: 3, px: 5, hr: 4 } },
  { at: 0.98, in: 0.34, feel: 'drift', to: { up: 0, roll: 0, px: 0, tall: 1.08, a0: 215, b0: 235, a1: -35, b1: -55 } },
  { at: 1.32, in: 0.1, feel: 'soft', to: { tall: 0.82, py: 6, press: 0.08, a0: 160, b0: 150, a1: 20, b1: 30 } },
  { at: 1.42, in: 0.18, feel: 'soft', to: { tall: 1.07, py: -6, press: 0, hp: 10 } },
  { at: 1.62, in: 0.55, feel: 'soft', to: 'rest' },
  // (the round)
  { at: OPEN + T.hold, in: 0.4, feel: 'soft', to: HOLD, lag: { a0: 0.04, a1: 0.06 } },
  { at: OPEN + T.swell, in: 0.4, feel: 'soft', to: SWELL },
  ...Array.from({ length: 7 }, (_, i): Move => ({ at: OPEN + T.shake + i * 0.13, in: 0.11, feel: 'soft', to: { px: (i % 2 ? -1 : 1) * (1.5 + i * 0.4), hr: (i % 2 ? 1 : -1) * (1 + i * 0.3) + 2, tall: 0.9 - i * 0.004 } })),
  { at: OPEN + T.squeak, in: 0.08, feel: 'soft', to: { px: 0, tall: 0.95, py: 3, gap: 0.24 } },
  { at: OPEN + T.look, in: 0.3, feel: 'soft', to: LOOKAT, lag: { hp: 0.06 } },
  { at: OPEN + T.pop - 0.2, in: 0.18, feel: 'soft', to: { tall: 0.86, py: 9, hp: -10, hr: -2, gap: 0.2 } },
  { at: OPEN + T.pop, in: 0.12, feel: 'snap', to: BURST, lag: { a0: 0.03, a1: 0.05, hp: 0.04 } },
  ...Array.from({ length: 5 }, (_, i): Move => ({ at: OPEN + T.pop + 0.3 + i * 0.27, in: 0.13, feel: 'soft', to: { py: i % 2 ? -9 + i : 2, hr: i % 2 ? -5 : 7, tall: i % 2 ? 1.05 : 0.96, b0: i % 2 ? 252 : 238, b1: i % 2 ? -66 : -52 } })),
  { at: OPEN + T.calm, in: 0.7, feel: 'soft', to: { px: 0, py: 0, roll: 0, bend: 0, hp: 4, hr: 2, tall: 1, a0: 150, b0: 60, a1: 34, b1: 40 } },
  { at: OPEN + T.close, in: 1.1, feel: 'soft', to: { gap: 0 } },
  { at: OPEN + T.back, in: 0.6, feel: 'soft', to: 'rest' },
];
/** The round: she holds a laugh in, the fruit cracks open for her, seeds fly; she calms; it closes again. */
export const pomegranate: Costume = {
  id: 'pomegranate', who: { body: 1, skin: 3, hair: 0, beard: 0 }, stance: STANCE, heads: [0, 30], swaps: [15], film: { bg: PAPER.slice(1), at: [0, 10], high: 640 },
  own: (F) => { const [cx, cy] = CK(F); return { ball: { on: 'chest', at: BALLV }, branch: { on: 'world', at: [0, BRANCH, 0] }, stem: { on: 'world', at: [0, BRANCH, 0] }, leaf: { on: 'world', at: [LEAFAT[0], LEAFAT[1], 0] }, ...Object.fromEntries(SEEDS.map((_, i) => [`sd${i}`, { on: 'world', at: [cx, cy, 0] }])) }; },
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, L = legTube([14, 13, 12, 11, 11]), D = legs.map((q) => tube(L.pts(q), L.w, v, 9));
    const ball = BALL.outline(v);
    // (the skin: a warm blush on the lit side, faint ribs running down to the bottom, the seam cracked open on her left)
    const blush = fill(poly(oval(-56, 20, 44, 64, 30, 18)), SKIN.hi!, ' fill-opacity=".3"') ;
    const ribs = [-64, 70].map((x) => `<path d="M${x * 0.6},${-40}Q${x * 1.3},${70} ${x * 0.55},${172}" stroke="${SKIN.sh}" stroke-opacity=".22" stroke-width="4" fill="none" stroke-linecap="round"/>`).join('');
    // (the seam the fruit cracks along: a fine line of longitude from under her crown down her side)
    const seam = `<path d="M${Array.from({ length: 13 }, (_, i) => cline(v, i / 12).map((n) => n.toFixed(1)).join(',')).join('L')}" stroke="${SKIN.sh}" stroke-opacity=".45" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    const [cx, cy] = CK(F), xs = Array.from({ length: 13 }, (_, i) => cline(v, i / 12)[0]), cl = cline(v, 0.62);
    const shut = [{ by: 'crW', d: (_p: V3, x: number, y: number): V3 => [cxAt(v, y) - x, 0, 0] }, { by: 'crL', d: (_p: V3, _x: number, y: number): V3 => [cl[0] - cxAt(v, y), cl[1] - y, 0] }];
    const foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, SHOE, '#E46A86'));
    return [
      ...k.floor({ rx: 74, tint: '#2E5A2A' }),
      { name: 'legFar', svg: mass([D[F.far]], STOCK, { dx: -6, dy: -4 }), on: (p) => F.leg(F.far, p[0], p[1]), cell: 7 }, foot(F.far),
      { name: 'legNear', svg: mass([D[F.near]], STOCK, { dx: -6, dy: -4 }), on: (p) => F.leg(F.near, p[0], p[1]), cell: 7 }, foot(F.near),
      { name: 'ball', svg: mass([ball], SKIN, { dx: -18, dy: -8, cast: [headShade(f, v, F.pose, 4, 12)], over: ribs + seam }), deep: deepLathe(BALL, v), on: 'ball', cell: 7 },
      { name: 'crack', svg: crackArt(v), on: 'ball', cell: 5, morph: shut, box: [Math.min(...xs) - 50, CY0 - 10, Math.max(...xs) - Math.min(...xs) + 100, CY1 - CY0 + 20], when: { by: 'crackOn', is: 1 } },
      ...([0, 1] as const).map((i) => ({ name: `sock${i}`, svg: fill(poly(oval(F.arms[i][0][0] + (i ? -4 : 4), F.arms[i][0][1] + 2, 15, 19, 24)), '#5A0A1E', ' fill-opacity=".55"'), on: 'chest', cell: 10 })),
      HEAD,
      { name: 'stem', svg: stemArt(), on: 'stem', placed: true, cell: 10, box: [-14, BRANCH - 4, 28, 108], when: { by: 'bough', is: 1 } },
      { name: 'crown', svg: crownArt(v.x([0, -86, 0]), -86), on: 'ball', cell: 12 },
      ...k.hand(0), k.arm(0, [17, 15, 13], SLEEVE), woolCuff(k, 0, PINK, { open: openTo(k, 0), points: 4, tip: 5 }),
      ...k.hand(1), k.arm(1, [17, 15, 13], SLEEVE), woolCuff(k, 1, PINK, { open: openTo(k, 1), points: 4, tip: 5 }),
      ...SEEDS.map(([, , , r], i): any => ({ name: `sd${i}`, svg: seed(cx, cy, r, i * 40), on: `sd${i}`, placed: true, cell: 4, box: [cx - 20, cy - 20, 40, 40], when: { by: `sd${i}On`, is: 1 } })),
      { name: 'branch', svg: branchArt(), on: 'branch', placed: true, cell: 20, box: [-330, BRANCH - 80, 660, 150], when: { by: 'bough', is: 1 } },
      { name: 'leaf', svg: leafArt(), on: 'leaf', placed: true, cell: 6, box: [LEAFAT[0] - 24, LEAFAT[1] - 10, 60, 60], when: { by: 'leafOn', is: 1 } },
    ];
  },
  head(f, v) {
    // (her face and the fruit's top are drawn 1.3 times larger about the chin, so the face reads from far off)
    const [well, face, hood] = HOOD.pieces(f, v, {}), Z = (x: number, y: number): [number, number] => [ZC[0] + (x - ZC[0]) * ZK, ZC[1] + (y - ZC[1]) * ZK];
    const g = (svg: string) => `<g transform="translate(${ZC[0] * (1 - ZK)} ${ZC[1] * (1 - ZK)}) scale(${ZK})">${svg}</g>`, back = (x: number, y: number): [number, number] => [ZC[0] + (x - ZC[0]) / ZK, ZC[1] + (y - ZC[1]) / ZK];
    const dz = (d: (x: number, y: number) => number) => (x: number, y: number) => { const [u, w] = back(x, y); return d(u, w) * ZK; };
    const act = acting(mouthAt(v.deg)).map((m) => ({ by: m.by, d: (p: V3, x: number, y: number): V3 => { const [u, w] = back(x, y), q = m.d(p, u, w); return [q[0] * ZK, q[1] * ZK, q[2] * ZK]; } }));
    const big = (p: any): any => ({ ...p, svg: typeof p.svg === 'function' ? (q: never) => g(p.svg(q)) : g(p.svg), deep: dz(p.deep), ...(p.name === 'face' ? { morph: act } : {}) });
    // (her cheeks puffed out over her hands while she holds the laugh in)
    const sk = SWATCH.skin[3], puff = (x: number, y: number) => fill(poly(oval(x, y + 2, 13, 10, 20)), sk[1], ' fill-opacity=".55"') + fill(poly(oval(x, y, 13, 10, 20)), sk[0]) + fill(poly(oval(x - 3, y - 3, 5, 3.5, 12)), '#FFFFFF', ' fill-opacity=".35"');
    const cheeks = { name: 'cheeks', svg: g(puff(-36, 30) + puff(20, 30)), on: 'head', deep: dz((face as any).deep), cell: 10, when: { by: 'puffed', is: 1 } };
    void Z;
    return [big(well), big(face), cheeks, big(hood)];
  },
  play: {
    open: OPEN, loop: LOOP, beats, lag: { hp: 0.04, hr: 0.03, roll: 0.03 },
    faces: {
      ripe: { xp: 'sleepy', gaze: [0, 0] }, fall: { xp: 'wow', gaze: [0, 0.4], act: { mouth: 'oh' } }, joy: { xp: 'happy', gaze: [0, -0.2], act: { mouth: 'cheer' } },
      hold: { xp: 'happy', gaze: [0.3, 0.2], act: { mouth: 'flat' } }, strain: { xp: 'happy', gaze: [0, 0], act: { mouth: 'grit' } }, peep: { xp: 'wow', gaze: [0.4, 0.5], act: { mouth: 'flat' } },
      burst: { xp: 'happy', gaze: [0, -0.4], act: { mouth: 'cheer' } }, look: { xp: 'wow', gaze: [0.6, 0.7], act: { mouth: 'oh' } }, sigh: { xp: 'happy', gaze: [0, -0.2], act: { mouth: 'smile' } },
    },
    mood: [[0, 'ripe'], [0.98, 'fall'], [1.5, 'joy'], [OPEN + T.hold + 0.01, 'hold'], [OPEN + T.shake + 0.3, 'strain'], [OPEN + T.squeak + 0.01, 'peep'], [OPEN + T.look + 0.01, 'look'], [OPEN + T.pop - 0.19, 'strain'], [OPEN + T.pop + 0.01, 'burst'], [OPEN + T.calm + 0.01, 'sigh'], [OPEN + T.back + 0.21, 'joy']],
    hands: [[[0, 'open'], [OPEN + T.hold + 0.1, 'flat'], [OPEN + T.pop, 'open']], [[0, 'open'], [OPEN + T.hold + 0.1, 'flat'], [OPEN + T.pop, 'open']]],
    own(q: Now) {
      const { t, p, P, F, C } = q, v = F.view;
      const L = Math.round((((t - OPEN) % LOOP) + LOOP) % LOOP * 1e5) / 1e5, inLoop = t >= OPEN;
      const rot = (a: number) => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
      // (the fruit: one firm ball, tipped with her hips, squashed and stretched from near the floor)
      const rb = ((C.roll ?? 0) * 0.7 * Math.PI) / 180, tl = C.tall ?? 1, ky = tl, kx = 1 / Math.sqrt(tl), rc = Math.cos(rb), rs = Math.sin(rb);
      P.ball = mat([rc * kx, -rs * ky, 0, rs * kx, rc * ky, 0, 0, 0, 1], place(P.pelvis, F.rests.pelvis, BALLV) as V3);
      // (the branch: bent down by her weight, it springs up when the stem snaps, shakes, settles, then rises away)
      const u = t - 0.98, by = u < 0 ? 10 + 3 * Math.sin(t * 7) : -14 + 24 * Math.exp(-4.5 * u) * Math.cos(15 * u) - Math.max(0, t - 1.85) ** 2 * 1100, br = u < 0 ? 0 : 0.05 * Math.exp(-4 * u) * Math.sin(15 * u);
      p.bough = t < OPEN ? 1 : 0; p.hung = t < 0.98 ? 1 : 0; p.puffed = inLoop && L > T.hold + 0.3 && L < T.pop ? 1 : 0;
      P.branch = mat(rot(br), [0, BRANCH + by, 0] as V3);
      // (the stem: from the branch into her crown while she hangs; when it snaps a short end stays on the branch, swinging)
      const S: V3 = [0, BRANCH + by + 12, 0];
      const crown = place(P.ball, F.rests.ball, [v.x([0, -86, 0]), -100, 0]);
      let dx: number, dy: number, len: number;
      if (u < 0) { dx = crown[0] - S[0]; dy = crown[1] - S[1]; len = Math.hypot(dx, dy); dx /= len; dy /= len; }
      else { const a = 0.6 * Math.exp(-3 * u) * Math.sin(9 * u); dx = Math.sin(a); dy = Math.cos(a); len = 26; }
      P.stem = mat([dy, (dx * len) / 100, 0, -dx, (dy * len) / 100, 0, 0, 0, 1], S);
      // (the leaf: shaken off as the branch springs up, it flutters down beside her and is gone before she starts)
      const w = u - 0.08;
      if (w < 0) { P.leaf = mat(rot(br), [LEAFAT[0], LEAFAT[1] + by, 0] as V3); p.leafOn = 1; }
      else { const y = Math.min(GROUND - 12, LEAFAT[1] - 6 + 300 * w + 40 * w * w); P.leaf = mat(rot(0.9 * Math.sin(4 * w + 0.5)), [LEAFAT[0] + 50 * Math.sin(4 * w) + 60 * w, y, 0] as V3); p.leafOn = t < 2.28 ? 1 : 0; }
      // (the crack: shut at rest; a slit when one seed squeaks out, wide open when the laugh bursts out)
      const gap = Math.max(0, Math.min(1, C.gap ?? 0)); p.crackOn = gap > 0.03 ? 1 : 0;
      p.crW = 1 - gap ** 0.7; p.crL = 1 - Math.min(1, 0.2 + 2.2 * gap);
      const at = place(P.ball, F.rests.ball, F.own.sd0.at);
      // (the seeds: up in an arc, down onto the floor, a small bounce, then they fade)
      SEEDS.forEach(([vx, vy, sp, , d], i) => {
        const u0 = L - (i ? T.pop : T.squeak) - d; let x = at[0], y = at[1], on = 0, sc = 1;
        if (inLoop && u0 > 0) {
          const fl = GROUND - 4 - at[1], tl = (vy + Math.sqrt(vy * vy + 2 * GRAV * fl)) / GRAV;
          if (u0 < tl) { x += vx * u0; y += -vy * u0 + 0.5 * GRAV * u0 * u0; }
          else { const b = u0 - tl, bv = vy * 0.28, bt = (2 * bv) / GRAV; x += vx * tl + vx * 0.35 * Math.min(b, bt); y = GROUND - 4 - (b < bt ? bv * b - 0.5 * GRAV * b * b : 0); }
          sc = 1 - Math.max(0, Math.min(1, (L - T.calm - 0.3) / 0.6)); on = sc > 0.05 ? 1 : 0;
        }
        p[`sd${i}On`] = on; const r = sp * Math.max(0, u0) * 6; P[`sd${i}`] = mat([Math.cos(r) * sc, -Math.sin(r) * sc, 0, Math.sin(r) * sc, Math.cos(r) * sc, 0, 0, 0, 1], [x, y, 0] as V3);
      });
    },
  },
};
void View; void inside;
