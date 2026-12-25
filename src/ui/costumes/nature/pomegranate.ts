// The Pomegranate (rare), worn by a woman. Black outline: one fat round fruit with its little crowned neck on top; her face
// looks out of the top of the fruit. Two colours: crimson skin and seed pink; her material is the seeds, like shining red
// glass, showing where the skin has cracked along its seam.
// She is bursting with joy and the fruit has a will of its own: she holds a laugh in, and the fruit cracks open for her.
// It arrives the way a pomegranate does: it hangs from a branch, drops, and opens along its seam.
import { Lathe, View, fill, inside, mass, oval, poly, tube, type P2, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { mat, place, type V3 } from '../../rig/skeleton';
import { HEAD, acting, mouthAt, deepLathe, type Costume, type Move, type Now, type Pose } from '../kit/build';
import { type Frame, type Stance, type SuitPose } from '../kit/frame';
import { Hood, legTube, padFoot, woolCuff, openTo } from '../kit/parts';

const SKIN: Tone = { c: '#D3243F', sh: '#7A0E24', op: 0.48, hi: '#F2606C' }, PINK: Tone = { c: '#FF9DB4', sh: '#C8506E', op: 0.4, hi: '#FFD3DD' };
const SLEEVE: Tone = { c: '#C21F3A', sh: '#6E0C20', op: 0.48, hi: '#E85566' }, STOCK: Tone = { c: '#5A1230', sh: '#2A0616', op: 0.5, hi: '#7E2448' };
const SHOE: Tone = { c: '#7A1430', sh: '#3A0614', op: 0.5, hi: '#A8304E' }, CALYX: Tone = { c: '#A81C34', sh: '#5A0A1A', op: 0.5, hi: '#D8485A' };
const LEAF: Tone = { c: '#4E9E3C', sh: '#24561A', op: 0.45, hi: '#8CCB6A' };
const PAPER = '#C4EBC0', PITH = '#FFF1E2', SEED = '#E3164A', GLASS = '#FFE9F0';

/** The fruit: one round ball rising behind her hood, as wide as it is tall, round to the floor. */
const BALL = new Lathe(Array.from({ length: 21 }, (_, i): [number, number, number] => { const y = -110 + (292 * i) / 20, u = Math.max(0, 1 - ((y - 36) / 146) ** 2), r = Math.sqrt(u); return [y, 128 * r, 118 * r]; }));
/** Her hood: the fruit's top, rising out of the ball to the crowned neck. */
const SHELL = new Lathe([[-68, 0, 0, 0, -3], [-64, 30, 28, 0, -3], [-52, 48, 45, 0, -2], [-32, 58, 54, 0, -1], [0, 64, 60, 0, 0], [30, 64, 60, 0, 1], [50, 60, 56, 0, 2], [62, 52, 48, 0, 2], [70, 40, 36, 0, 2]]);
const HOOD = new Hood({ shell: SHELL, tone: SKIN, open: [52, 53, 6], rim: [59, 60, 5], rimTone: PINK, lining: '#5A0A1E', well: '#7A1428', sh: [-22, -10] });

/** How she stands: leaning back, her hands pressed to the fruit's sides to hold the laugh in, one foot up. */
const STANCE: Stance<SuitPose> = { deg: -16, kid: false, pose: {
  still: true, xp: 'happy', post: { hip: 2, chest: -3, hips: -0.03, shoulders: 0.03 },
  arms: [{ s: [-120, 50, 0], e: [-166, 92, 12], h: [-102, 118, 44], hand: 'palm' }, { s: [120, 50, 0], e: [168, 90, -6], h: [194, 140, -4], hand: 'palm' }],
  legs: [[[-22, 150, 2], [-26, 176, 6], [-28, 199, 4]], [[22, 150, 0], [28, 176, 8], [32, 199, 4]]], feet: [{ yaw: -14 }, { yaw: 22 }],
  head: { x: 0, turn: 10, tilt: 14, gaze: [0, -0.2] },
} };

/** One seed: a rounded, faceted kernel of red glass, lit from the upper left, a bright window and a soft glint. */
function seed(x: number, y: number, r: number, a: number): string {
  const body = poly(oval(x, y, r * 0.86, r, 18, a));
  return fill(body, SEED) + fill(poly(oval(x + r * 0.18, y + r * 0.22, r * 0.62, r * 0.7, 14, a)), '#9E0A30', ' fill-opacity=".55"')
    + fill(poly(oval(x - r * 0.16, y - r * 0.2, r * 0.5, r * 0.56, 14, a)), '#FF5A82', ' fill-opacity=".8"')
    + fill(poly(oval(x - r * 0.3, y - r * 0.36, r * 0.22, r * 0.3, 10, a + 30)), GLASS) + fill(poly(oval(x + r * 0.32, y + r * 0.4, r * 0.1, r * 0.1, 8)), GLASS, ' fill-opacity=".8"');
}
/** The crack: a lens torn open along the seam, jagged lips, white pith inside, seeds packed in rows. */
function crack(cx: number, cy: number, w: number, h: number): string {
  const L: P2[] = [], R: P2[] = [];
  const jL = [0, 0.62, 1, 0.7, 0.96, 0.58, 0.9, 0.66, 0], jR = [0, 0.9, 0.55, 1, 0.72, 0.98, 0.6, 0.86, 0], dy = [0, 3, -2, 4, -3, 2, -4, 3, 0];
  for (let i = 0; i <= 8; i++) { const t = i / 8, y = cy - h / 2 + t * h, s = Math.sin(t * Math.PI) ** 0.8; L.push([cx - w * s * jL[i], y + dy[i]]); R.push([cx + w * s * jR[i], y - dy[i]]); }
  const lens = `M${[...L, ...R.reverse()].map((p) => p.map((n) => n.toFixed(1)).join(',')).join('L')}Z`;
  let seeds = '';
  for (let row = 0; row < Math.floor((h - 8) / 13); row++) for (let col = -3; col <= 3; col++) {
    const x = cx + col * 13 + (row % 2) * 6.5 - 3, y = cy - h / 2 + 10 + row * 13;
    seeds += seed(x, y, 7.6 - Math.abs(col) * 0.3, (col + row) * 17);
  }
  // (inside: the dark of the fruit, then the seeds packed in their pale skins, the torn skin's thick lips round it)
  const lip = `<path d="${lens}" fill="none" stroke="${SKIN.sh}" stroke-width="5" stroke-linejoin="round"/>`;
  const peel = `M${L[1][0] - 4},${L[1][1]}${L.slice(1, 6).map((p) => `L${(p[0] - 5).toFixed(1)},${p[1].toFixed(1)}`).join('')}L${(L[5][0] + 3).toFixed(1)},${L[5][1].toFixed(1)}${L.slice(1, 6).reverse().map((p) => `L${(p[0] + 3).toFixed(1)},${(p[1] + 1).toFixed(1)}`).join('')}Z`;
  return fill(lens, '#6A0A20') + inside(lens, seeds.replace(/fill="#E3164A"/g, `fill="${SEED}" stroke="${PITH}" stroke-width="1.6"`) + `<path d="${lens}" fill="none" stroke="#3A0412" stroke-opacity=".45" stroke-width="9"/>`) + lip + fill(peel, SKIN.hi!);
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
const GROUND = 206, OPEN = 2.4, LOOP = 8, BRANCH = -282, GRAV = 1500;
/** The crack's slant, and where it sits on the fruit: on her right side, low, clear of her arms. */
const CR = 22, CK = (F: Frame): P2 => [F.view.x(BALL.pt(-22, 128)), 128];
/** The seeds the burst throws out: speed sideways, up, spin. */
const SEEDS: [number, number, number][] = [[-160, 420, 1.2], [-70, 520, -0.8], [-230, 300, 0.6], [40, 470, -1.4]];
/** The branch she hangs from in the opening: a twisted bough with leaves, the stem's top hidden in them. */
function branchArt(): string {
  const y = BRANCH, bough = `M-320,${y + 8}C-200,${y - 18} -80,${y + 16} 40,${y - 4}C140,${y - 20} 240,${y + 2} 320,${y - 10}L320,${y + 8}C240,${y + 20} 140,${y + 2} 40,${y + 16}C-80,${y + 34} -200,${y + 2} -320,${y + 26}Z`;
  const lv = (x: number, yy: number, a: number, l: number) => { const r = (a * Math.PI) / 180, tx = x + Math.cos(r) * l, ty = yy + Math.sin(r) * l, nx = -Math.sin(r) * l * 0.28, ny = Math.cos(r) * l * 0.28;
    return `M${x},${yy}Q${(x + tx) / 2 + nx},${(yy + ty) / 2 + ny} ${tx},${ty}Q${(x + tx) / 2 - nx},${(yy + ty) / 2 - ny} ${x},${yy}Z`; };
  const leaves = [[-30, y + 10, 120, 46], [10, y + 8, 60, 50], [-10, y + 12, 160, 40], [-160, y + 6, 110, 40], [150, y - 6, 70, 44], [26, y + 6, 20, 38]].map(([x, yy, a, l]) => lv(x, yy, a, l));
  return mass([bough], { c: '#7A4A22', sh: '#3E2410', op: 0.5, hi: '#A8703E' }, { dx: 3, dy: 4 }) + mass(leaves, LEAF, { dx: 2, dy: 3 });
}
/** The round: she holds a laugh in, it swells up in her, the fruit cracks, out it comes, seeds fly; she calms; it closes again. */
const T = { hold: 0.5, shake: 1.3, pop: 3.0, look: 4.6, calm: 5.4, close: 6.1, back: 7.2 };
const HOLD: Pose = { px: -2, py: 3, roll: -2, bend: 4, tall: 1.1, hp: -6, hr: -4, a0: 14, u0: 54, b0: -26, f0: 30, a1: 166, u1: 54, b1: 206, f1: 30, gap: 0 };
const SWELL: Pose = { tall: 0.93, py: 6, press: 0.05, hp: -8, gap: 0.2 };
const BURST: Pose = { px: 0, py: -12, roll: 2, bend: -6, tall: 1.08, press: 0, hp: 14, hr: 6, a0: 212, b0: 236, a1: -20, b1: 300, gap: 0.95 };
const LOOK: Pose = { px: -6, py: 2, roll: -6, bend: 8, tall: 1, hp: -10, hr: -10, a0: 186, b0: 220, a1: 6, b1: 290, gap: 0.9 };
const beats: Move[] = [
  // (the opening: she hangs ripening from a branch, swaying; the stem lets go, she drops, lands, and cracks open with joy)
  { at: -0.05, in: 0.02, feel: 'soft', to: { up: 96, tall: 1.03, roll: 3, px: 6, gap: -1 } },
  { at: 0.05, in: 0.42, feel: 'soft', to: { roll: -4, px: -8 } },
  { at: 0.47, in: 0.42, feel: 'soft', to: { roll: 3, px: 5 } },
  { at: 0.98, in: 0.36, feel: 'drift', to: { up: 0, roll: 0, px: 0, tall: 1.06 } },
  { at: 1.34, in: 0.1, feel: 'soft', to: { tall: 0.84, py: 5, press: 0.07 } },
  { at: 1.44, in: 0.16, feel: 'soft', to: { tall: 1.07, py: -6, press: 0, gap: 0.9 } },
  { at: 1.62, in: 0.3, feel: 'soft', to: { tall: 0.98, py: 1, gap: -0.12 } },
  { at: 1.95, in: 0.3, feel: 'soft', to: { tall: 1, py: 0, gap: 0 } },
  // (the round)
  { at: OPEN + T.hold, in: 0.45, feel: 'soft', to: HOLD, lag: { a0: 0.04, a1: 0.06 } },
  ...Array.from({ length: 12 }, (_, i): Move => ({ at: OPEN + T.shake + i * 0.14, in: 0.12, feel: 'soft', to: { px: (i % 2 ? -1 : 1) * (1 + i * 0.35), hr: (i % 2 ? 1 : -1) * (1 + i * 0.4) - 3, ...(i === 5 ? SWELL : {}), ...(i === 9 ? { tall: 0.9, gap: 0.32, py: 8 } : {}) } })),
  { at: OPEN + T.pop, in: 0.1, feel: 'snap', to: BURST, lag: { a0: 0.03, a1: 0.05, hp: 0.04 } },
  ...Array.from({ length: 5 }, (_, i): Move => ({ at: OPEN + T.pop + 0.24 + i * 0.26, in: 0.13, feel: 'soft', to: { py: i % 2 ? -8 + i : 2, hr: i % 2 ? -5 : 7, tall: i % 2 ? 1.04 : 0.97 } })),
  { at: OPEN + T.look, in: 0.4, feel: 'soft', to: LOOK },
  { at: OPEN + T.calm, in: 0.6, feel: 'soft', to: { px: 0, py: 0, roll: 0, bend: 0, hp: 4, hr: 2, tall: 1, a0: 200, b0: 236, a1: -6, b1: 302 } },
  { at: OPEN + T.close, in: 1.0, feel: 'soft', to: { gap: 0 } },
  { at: OPEN + T.back, in: 0.6, feel: 'soft', to: 'rest' },
];
export const pomegranate: Costume = {
  id: 'pomegranate', who: { body: 1, skin: 3, hair: 0, beard: 0 }, stance: STANCE, heads: [0, 30], swaps: [15], film: { bg: PAPER.slice(1), at: [0, 30], high: 480 },
  own: (F) => { const [cx, cy] = CK(F); return { ball: { on: 'chest', at: BALLV }, crack: { on: 'ball', at: [cx, cy, 0] }, branch: { on: 'world', at: [0, BRANCH, 0] }, ...Object.fromEntries(SEEDS.map((_, i) => [`sd${i}`, { on: 'world', at: [cx, cy, 0] }])) }; },
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, L = legTube([14, 13, 12, 11, 11]), D = legs.map((q) => tube(L.pts(q), L.w, v, 9));
    const ball = BALL.outline(v);
    // (the skin: a warm blush on the lit side, faint ribs running down to the bottom, the seam cracked open on her left)
    const blush = fill(poly(oval(-56, 20, 44, 64, 30, 18)), SKIN.hi!, ' fill-opacity=".3"') ;
    const ribs = [-64, 70].map((x) => `<path d="M${x * 0.6},${-40}Q${x * 1.3},${70} ${x * 0.55},${172}" stroke="${SKIN.sh}" stroke-opacity=".22" stroke-width="4" fill="none" stroke-linecap="round"/>`).join('');
    // (the seam the fruit cracks along: a fine line, slanting down her side)
    const [cx, cy] = CK(F), sr = (CR * Math.PI) / 180, sx = Math.sin(sr), sy = Math.cos(sr);
    const seam = `<path d="M${cx - sx * 62},${cy - sy * 62}Q${cx + 6},${cy} ${cx + sx * 54},${cy + sy * 54}" stroke="${SKIN.sh}" stroke-opacity=".5" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    const foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, SHOE, '#E46A86'));
    return [
      ...k.floor({ rx: 74, tint: '#2E5A2A' }),
      { name: 'legFar', svg: mass([D[F.far]], STOCK, { dx: -6, dy: -4 }), on: (p) => F.leg(F.far, p[0], p[1]), cell: 7 }, foot(F.far),
      { name: 'legNear', svg: mass([D[F.near]], STOCK, { dx: -6, dy: -4 }), on: (p) => F.leg(F.near, p[0], p[1]), cell: 7 }, foot(F.near),
      { name: 'ball', svg: mass([ball], SKIN, { dx: -18, dy: -8, cast: [headShade(f, v, F.pose, 4, 12)], over: blush + ribs + seam }), deep: deepLathe(BALL, v), on: 'ball', morph: [k.breath()], cell: 7 },
      { name: 'crack', svg: `<g transform="rotate(${CR} ${cx} ${cy})">${crack(cx, cy, 30, 76)}</g>`, on: 'crack', placed: true, cell: 5, box: [cx - 70, cy - 70, 140, 140], when: { by: 'crackOn', is: 1 } },
      ...([0, 1] as const).map((i) => ({ name: `sock${i}`, svg: fill(poly(oval(F.arms[i][0][0] + (i ? -4 : 4), F.arms[i][0][1] + 2, 15, 19, 24)), '#5A0A1E', ' fill-opacity=".55"'), on: 'chest', cell: 10 })),
      HEAD,
      { name: 'crown', svg: crownArt(v.x([0, -104, 0]), -104), on: 'ball', cell: 12 },
      ...k.hand(0), k.arm(0, [17, 15, 13], SLEEVE), woolCuff(k, 0, PINK, { open: openTo(k, 0), points: 4, tip: 5 }),
      ...k.hand(1), k.arm(1, [17, 15, 13], SLEEVE), woolCuff(k, 1, PINK, { open: openTo(k, 1), points: 4, tip: 5 }),
      ...SEEDS.map((_, i): any => ({ name: `sd${i}`, svg: seed(cx, cy, 8.5, i * 40), on: `sd${i}`, placed: true, cell: 4, box: [cx - 20, cy - 20, 40, 40], when: { by: `sd${i}On`, is: 1 } })),
      { name: 'branch', svg: branchArt(), on: 'branch', placed: true, cell: 20, box: [-300, BRANCH - 80, 600, 140], when: { by: 'hung', is: 1 } },
    ];
  },
  head(f, v) {
    // (her face and the fruit's top are drawn 1.3 times larger about the chin, so the face reads from far off)
    const [well, face, hood] = HOOD.pieces(f, v, {}), Z = (x: number, y: number): [number, number] => [ZC[0] + (x - ZC[0]) * ZK, ZC[1] + (y - ZC[1]) * ZK];
    const g = (svg: string) => `<g transform="translate(${ZC[0] * (1 - ZK)} ${ZC[1] * (1 - ZK)}) scale(${ZK})">${svg}</g>`, back = (x: number, y: number): [number, number] => [ZC[0] + (x - ZC[0]) / ZK, ZC[1] + (y - ZC[1]) / ZK];
    const dz = (d: (x: number, y: number) => number) => (x: number, y: number) => { const [u, w] = back(x, y); return d(u, w) * ZK; };
    const act = acting(mouthAt(v.deg)).map((m) => ({ by: m.by, d: (p: V3, x: number, y: number): V3 => { const [u, w] = back(x, y), q = m.d(p, u, w); return [q[0] * ZK, q[1] * ZK, q[2] * ZK]; } }));
    const big = (p: any): any => ({ ...p, svg: typeof p.svg === 'function' ? (q: never) => g(p.svg(q)) : g(p.svg), deep: dz(p.deep), ...(p.name === 'face' ? { morph: act } : {}) });
    const [x, y] = Z(...v.at([0, -96, 0]));
    const stem = mass([`M${x - 5},${y - 16}C${x - 6},${y - 40} ${x + 4},${y - 70} ${x - 2},${y - 104}L${x + 8},${y - 104}C${x + 14},${y - 70} ${x + 5},${y - 40} ${x + 5},${y - 16}Z`], { c: '#7A4A22', sh: '#3E2410', op: 0.5, hi: '#A8703E' }, { dx: 2, dy: 0 });
    return [{ name: 'stem', svg: stem, on: 'head', deep: () => -999, cell: 16, when: { by: 'hung', is: 1 } }, big(well), big(face), big(hood)];
  },
  play: {
    open: OPEN, loop: LOOP, beats, lag: { hp: 0.04, hr: 0.03, roll: 0.03 },
    faces: {
      ripe: { xp: 'peace', gaze: [0, 0] }, fall: { xp: 'wow', gaze: [0, 0.4], act: { mouth: 'oh' } }, joy: { xp: 'happy', gaze: [0, -0.2], act: { mouth: 'cheer' } },
      hold: { xp: 'happy', gaze: [0.3, 0.2], act: { mouth: 'flat' } }, strain: { xp: 'happy', gaze: [0, 0], act: { mouth: 'grit' } },
      burst: { xp: 'happy', gaze: [0, -0.4], act: { mouth: 'cheer' } }, look: { xp: 'wow', gaze: [-0.6, 0.6], act: { mouth: 'oh' } }, sigh: { xp: 'happy', gaze: [0, -0.2], act: { mouth: 'smile' } },
    },
    mood: [[0, 'ripe'], [0.98, 'fall'], [1.55, 'joy'], [OPEN + T.hold + 0.01, 'hold'], [OPEN + T.shake + 0.61, 'strain'], [OPEN + T.pop + 0.01, 'burst'], [OPEN + T.look + 0.01, 'look'], [OPEN + T.calm + 0.01, 'sigh'], [OPEN + T.back + 0.21, 'joy']],
    hands: [[[0, 'open'], [OPEN + T.hold + 0.1, 'flat'], [OPEN + T.pop, 'open']], [[0, 'open'], [OPEN + T.hold + 0.1, 'flat'], [OPEN + T.pop, 'open']]],
    own(q: Now) {
      const { t, p, P, F, C } = q, I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
      const L = Math.round((((t - OPEN) % LOOP) + LOOP) % LOOP * 1e5) / 1e5;
      // (the fruit: one firm ball, tipped with her hips, squashed and stretched from near the floor)
      const rb = ((C.roll ?? 0) * 0.7 * Math.PI) / 180, tl = C.tall ?? 1, ky = tl, kx = 1 / Math.sqrt(tl), rc = Math.cos(rb), rs = Math.sin(rb);
      P.ball = mat([rc * kx, -rs * ky, 0, rs * kx, rc * ky, 0, 0, 0, 1], place(P.pelvis, F.rests.pelvis, BALLV) as V3);
      p.hung = t < 0.98 ? 1 : 0;
      P.branch = mat(I, [0, BRANCH - Math.max(0, t - 0.98) * 900, 0] as V3);
      // (the crack: shut while she hangs, it opens when she lands; it creaks while she holds the laugh in and bursts wide)
      const gap = C.gap ?? 0; p.crackOn = gap > 0.06 ? 1 : 0; const g0 = Math.max(0.06, gap);
      const at = place(P.ball, F.rests.ball, F.own.crack.at), g = g0 < 0.3 ? g0 / 0.3 * 0.3 : g0, sr = (CR * Math.PI) / 180, c = Math.cos(sr), sn = Math.sin(sr);
      // (it opens across its seam: wider, a little longer)
      const wx = 0.55 + 0.45 * g, wy = 0.85 + 0.15 * Math.min(1.4, g);
      const A = [c * c * wx + sn * sn * wy, c * sn * (wy - wx), c * sn * (wy - wx), sn * sn * wx + c * c * wy];
      P.crack = mat([A[0], A[1], 0, A[2], A[3], 0, 0, 0, 1], at as V3);
      // (the seeds it throws out when it bursts: up in an arc, down onto the floor, a small bounce, then they fade)
      SEEDS.forEach(([vx, vy, sp], i) => {
        let u = L - T.pop - i * 0.03, x = at[0], y = at[1], on = 0, sc = 1;
        if (t >= OPEN && u > 0) {
          const fl = GROUND - 4 - at[1], tl = (vy + Math.sqrt(vy * vy + 2 * GRAV * fl)) / GRAV;
          if (u < tl) { x += vx * u; y += -vy * u + 0.5 * GRAV * u * u; }
          else { const b = u - tl, bv = vy * 0.28, bt = (2 * bv) / GRAV; x += vx * tl + vx * 0.35 * Math.min(b, bt); y = GROUND - 4 - (b < bt ? bv * b - 0.5 * GRAV * b * b : 0); }
          sc = 1 - Math.max(0, Math.min(1, (L - T.calm - 0.4) / 0.6)); on = sc > 0.05 ? 1 : 0;
        }
        p[`sd${i}On`] = on; const r = sp * u * 6; P[`sd${i}`] = mat([Math.cos(r) * sc, -Math.sin(r) * sc, 0, Math.sin(r) * sc, Math.cos(r) * sc, 0, 0, 0, 1], [x, y, 0] as V3);
      });
    },
  },
};
void View; void inside;
