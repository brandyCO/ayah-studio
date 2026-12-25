// The Uyghur atlas and doppa (outfit, woman). One shape in plain black: a square little cap sitting up on a round hooded
// head, two elbows thrown wide either side of it, and below them a loose dress that only ever widens, shoulders to calf,
// over straight trousers. Atlas silk in magenta with saffron and white flames running down it (the ikat, its edges
// feathered); a saffron scarf round her face; a long open black velvet kamzur over the dress; the doppa black with white
// almond flowers on each of its four sides.
// Its joke: the atlas is alive. She smooths one crooked flame with a fingertip and a wave runs out from under her finger
// through the whole skirt, the hem lifting as it passes, and behind it the silk has new colours. She gasps; then does it again
// on purpose; and at the end the cloth does it once more by itself.
// It arrives the way the silk comes from the loom: a bolt of atlas unrolls down in front of us, something pushes at it from
// behind, and it snaps up like a blind: she is there, mid-step, holding out her skirt.
import { Egg, Lathe, View, curve, fill, inside, leaf, line, mass, oval, poly, shift, soften, type P2, type P3, type Tone } from '../../costume3d';
import { HEAD_D, headShade } from '../common';
import { COSTUME_KIT } from '../../figure';
import { mat, type V3 } from '../../rig/skeleton';
import { HEAD, deepLathe, type Costume, type Move, type Now, type Piece, type Pose } from '../kit/build';
import { grown, soft, turned, type Stance, type SuitPose } from '../kit/frame';
import { leads } from '../kit/mover';
import { bareDeep, bareFace, clothCuff } from '../kit/parts';

const ATLAS: Tone = { c: '#D4246E', sh: '#7E0F44', op: 0.46, hi: '#F25C97' }, SAFFRON = '#F7A928', WHITE = '#FFF3DE', INK = '#2A2160';
const SCARF: Tone = { c: '#F6A62A', sh: '#A85614', op: 0.44, hi: '#FFC860' }, VELVET: Tone = { c: '#24202E', sh: '#07060C', op: 0.6, hi: '#4A4258' };
const LOZIM: Tone = { c: '#A3195A', sh: '#560A2E', op: 0.46 }, CAP: Tone = { c: '#1E1B26', sh: '#050408', op: 0.6 }, GOLD = '#FFCF55';
const SOLE: Tone = { c: '#2A1A14', sh: '#0E0806', op: 0.4 };
/** The three colourings the silk wakes into, in turn (each clear on the mint wall): magenta, royal blue, emerald. */
const PALS: { base: Tone; a: string; b: string; c: string }[] = [
  { base: ATLAS, a: SAFFRON, b: WHITE, c: INK },
  { base: { c: '#1C2A9E', sh: '#0A1254', op: 0.46, hi: '#4B5BE0' }, a: '#FFFFFF', b: '#FFCF3A', c: '#62C6FF' },
  { base: { c: '#0A7A4E', sh: '#033D27', op: 0.46, hi: '#2BAA7C' }, a: '#FFD43A', b: '#FFFFFF', c: '#D0143C' },
];
/** Where her finger smooths the flame (the picture's units), and how the wave runs out from it. */
const DISCS = Array.from({ length: 10 }, (_, k) => 22 + k * 20);
const T0: P2 = [50, 150], BANDS = Array.from({ length: 13 }, (_, i) => i * 12), SPEED = 125, FAR = 170;
const prof = (x: number) => Math.exp(-((x / 13) ** 2)) - 0.55 * Math.exp(-(((x + 24) / 15) ** 2));
const n = (x: number) => Math.round(x * 100) / 100, SKIN_I = 3, SKIN: Tone = { c: COSTUME_KIT.skin[SKIN_I][0], sh: COSTUME_KIT.skin[SKIN_I][1], op: 0.8 };

/** The dress: no waist at all, a trapezoid that widens from the shoulders all the way down to the calf. */
const DRESS = new Lathe([[48, 26, 24], [58, 39, 34], [74, 45, 39], [96, 50, 43], [120, 57, 48], [146, 66, 55], [172, 74, 60], [192, 79, 62.5], [201, 80, 63]]);
const HEM = 199, DEG = 8;
/** The kamzur: a long loose velvet vest, a little wider than the dress, open down the front, to the hip. */
const VEST = new Lathe([[50, 28, 26], [60, 41, 36], [78, 47.5, 41], [100, 52.5, 45], [122, 59.5, 50], [128, 60.5, 51]]);
/** The scarf round her face and under her chin, drawn close to the head (the doppa sits on it). */
const HOOD = new Lathe([[-70, 0, 0], [-66, 27, 28, 0, -2], [-53, 48, 50, 0, -2], [-33, 60, 60, 0, -2], [0, 62, 59, 0, -2], [26, 59, 55, 0, -1], [44, 53, 49], [58, 47, 44], [70, 46, 43], [84, 54, 48], [98, 62, 53], [108, 66, 55], [112, 66.5, 55]]);
const OPEN = oval(2, 4, 47, 47, 80), RIM = OPEN.map(([x, y]) => [(Math.asin(Math.max(-1, Math.min(1, x / HOOD.at(y).a))) * 180) / Math.PI, y] as P2);

/** How she stands: weight on her far foot, the near hand holding the side of her skirt out between two fingers, looking down
 *  at its flames, delighted; the far arm easy at her side. */
const STANCE: Stance<SuitPose> = { deg: DEG, pose: {
  still: true, xp: 'happy', post: { hip: -3, chest: 3, hips: 0, shoulders: -0.03 },
  arms: [{ s: [-44, 74, 0], e: [-70, 104, 4], h: [-94, 116, 12] }, { s: [44, 74, 0], e: [50, 114, 14], h: [16, 96, 36] }],
  legs: [[[-12, 138, 0], [-13, 168, 6], [-14, 199, 8]], [[12, 138, 0], [12, 168, 4], [11, 199, 2]]], feet: [{ yaw: 22 }, { yaw: 10 }],
  head: { turn: -16, tilt: 8, gaze: [-0.5, 0.8] },
} };

/** A trouser leg under the dress: straight, to the ankle, `X` its ankle. */
const legOf = (d: number, [X, , Z]: P3) => new Lathe(([[150, 15, 17], [168, 13.5, 15.5], [186, 12.5, 14.5], [199, 12, 14]] as [number, number, number][])
  .map(([y, a, b]) => { const k = Math.max(0, (y - 150) / 49); return [y, a, b, d * 14 * (1 - k) + (X + d * 2) * k, Z * k] as [number, number, number, number, number]; }));

/** The doppa: a small cap sitting down on the scarf. A round gold band, short sides, then a soft four-cornered crown rising
 *  to a gentle peak; a white almond curving along each of its four sides, a white seam up each corner to the peak. */
const DOPPA = new Lathe(([[-101, 0.5, 0.5], [-100, 10.5, 10], [-97, 24, 23], [-92, 35.5, 34], [-84, 42, 40], [-71, 43.5, 41.5], [-58, 42.5, 40.5]] as [number, number, number][]).map(([y, a, b]) => [y, a, b, 7 - (y + 58) * 0.2, 1] as [number, number, number, number, number]));
function doppa(v: View) {
  const D = DOPPA, ALM: P2[] = [[0, 6], [-5, 4.5], [-7, -0.5], [-5, -6], [0, -9.5], [5, -12], [10, -15.5], [8.5, -11], [6.5, -6], [6.5, -0.5], [4, 4.5]], IN = ALM.map(([x, y]): P2 => [x * 0.45 - 0.5, y * 0.45 + 1.5]);
  const face = (t: number) => D.face(t, -72, v) > 0.15;
  let over = '';
  for (const t of [-90, 0, 90, 180]) if (face(t)) over += fill(D.decal(t, -72, ALM.map(([x, y]) => [x * 2, y * 1.05]), v), WHITE) + fill(D.decal(t, -72, IN.map(([x, y]) => [x * 2, y * 1.05]), v), CAP.c) + fill(D.decal(t - 22, -68, [[0, -1.6], [1.6, 0], [0, 1.6], [-1.6, 0]], v), WHITE) + fill(D.decal(t + 22, -70, [[0, -1.6], [1.6, 0], [0, 1.6], [-1.6, 0]], v), WHITE);
  for (const t of [-45, 45, 135, -135]) over += line(D.line([[t, -64], [t, -81], [t * 0.8, -90], [0, -96]], v), WHITE, 1.8);
  const band = D.patch([[-180, -58], [180, -58], [180, -65], [-180, -65]], v);
  over += line(D.ring(() => -79, v), GOLD, 1.6);
  return mass([D.outline(v)], CAP, { dx: -4, dy: -3, hi: 0.6, over }) + mass([band], { c: GOLD, sh: '#A8741A', op: 0.45 }, { dx: -2, dy: -2 }) + line(D.ring(() => -61.5, v), '#FFE9A8', 1.2);
}

/** The bolt: a length of atlas hanging from a gold rod, its flames running down, unrolled to a roll at its foot. */
const BAN = { x: 114, top: -150, bot: 228 };
const zig = (cx: number, w: number, y0: number, y1: number, jag: number, m = 18): P2[] => { const l: P2[] = [], r: P2[] = []; for (let q = 0; q <= m; q++) { const y = y0 + ((y1 - y0) * q) / m, z = (q % 2 ? 1 : -1) * jag, sw = Math.sin((q / m) * Math.PI * 2) * 3; l.push([cx - w / 2 + z + sw, y]); r.push([cx + w / 2 - z + sw, y]); } return [...l, ...r.reverse()]; };
function boltArt(): string {
  const { x: X, top, bot } = BAN;
  let s = `<rect x="${-X}" y="${top}" width="${2 * X}" height="${bot - top}" fill="${ATLAS.c}"/>`;
  s += `<clipPath id="ubolt"><rect x="${-X}" y="${top}" width="${2 * X}" height="${bot - top}"/></clipPath><g clip-path="url(#ubolt)">`;
  for (let j = 0; j < 5; j++) { const cx = -X + 26 + j * 46, m = 10 + (j % 2); s += fill(poly(zig(cx, 30, top - 10, bot + 10, 11, m)), SAFFRON) + fill(poly(zig(cx, 12, top - 6, bot + 6, 5, m)), WHITE) + fill(poly(zig(cx + 23, 9, top - 6, bot + 6, 4, m)), INK); }
  s += '</g>';
  s += `<rect x="${-X}" y="${top}" width="${2 * X}" height="${bot - top}" fill="url(#none)" opacity="0"/>`;
  s += `<rect x="${-X}" y="${top}" width="16" height="${bot - top}" fill="${ATLAS.sh}" opacity=".35"/><rect x="${X - 22}" y="${top}" width="22" height="${bot - top}" fill="${ATLAS.sh}" opacity=".45"/>`;
  s += `<rect x="${-X}" y="${top}" width="7" height="${bot - top}" fill="${GOLD}"/><rect x="${X - 7}" y="${top}" width="7" height="${bot - top}" fill="${GOLD}"/>`;
  s += line(`M${-X + 10},${top - 6}L${-X + 40},${top - 200}M${X - 10},${top - 6}L${X - 40},${top - 200}`, '#B07A1A', 3);
  s += `<rect x="${-X - 12}" y="${top - 10}" width="${2 * X + 24}" height="12" rx="6" fill="${GOLD}"/><rect x="${-X - 12}" y="${top - 4}" width="${2 * X + 24}" height="6" rx="3" fill="#C8901E"/>`;
  return s + `<circle cx="${-X - 14}" cy="${top - 4}" r="8" fill="${GOLD}"/><circle cx="${X + 14}" cy="${top - 4}" r="8" fill="${GOLD}"/>`;
}
/** The roll at its foot: the rest of the bolt wound up, a fat cylinder of the same silk with gold ends. */
function rollArt(): string {
  const { x: X, top: y } = BAN, R = 17;
  let s = `<rect x="${-X - 4}" y="${y - R}" width="${2 * X + 8}" height="${2 * R}" rx="5" fill="${ATLAS.c}"/>`;
  for (let j = 0; j < 5; j++) { const cx = -X + 26 + j * 46; s += `<rect x="${cx - 13}" y="${y - R}" width="26" height="${2 * R}" fill="${SAFFRON}"/><rect x="${cx - 2}" y="${y - R}" width="4" height="${2 * R}" fill="${WHITE}"/>`; }
  s += `<rect x="${-X - 4}" y="${y + 3}" width="${2 * X + 8}" height="${R - 3}" fill="${ATLAS.sh}" opacity=".55"/><rect x="${-X - 4}" y="${y - R + 3}" width="${2 * X + 8}" height="5" fill="#fff" opacity=".35"/>`;
  return s + [-1, 1].map((d) => `<ellipse cx="${d * (X + 4)}" cy="${y}" rx="7" ry="${R + 1}" fill="${GOLD}"/><ellipse cx="${d * (X + 4)}" cy="${y}" rx="3" ry="${R - 7}" fill="#C8901E"/>`).join('');
}
/** Something presses the silk from behind: first an open hand, then a round face with a nose; the cloth swells round it. */
const HP: P2 = [-44, 40], FP: P2 = [14, -34];
const press = (by: string, [cx, cy]: P2, r: number, k: number) => ({ by, d: (_p: V3, x: number, y: number): V3 => { const g = Math.exp(-((Math.hypot(x - cx, y - cy) / r) ** 2)); return [(x - cx) * k * g, (y - cy) * k * g, 0]; } });
/** Her fingers curled round both edges of the bolt from behind, four a side, just before it goes up. */
function fingers(): string {
  const X = BAN.x, sk = COSTUME_KIT.skin[SKIN_I];
  let s = '';
  for (const d of [-1, 1]) for (let j = 0; j < 4; j++) {
    const y = -6 + j * 17 + (j === 3 ? 3 : 0), L = j === 3 ? 19 : 27 - Math.abs(j - 1.2) * 3, x0 = d * (X + 4), x1 = d * (X + 4 - L), x = Math.min(x0, x1);
    s += `<rect x="${x}" y="${y - 7}" width="${L}" height="14.5" rx="7.2" fill="${sk[1]}" transform="translate(2 2.5)" opacity=".55"/><rect x="${x}" y="${y - 7}" width="${L}" height="14" rx="7" fill="${sk[0]}"/><path d="M${x1 + d * 4},${y - 3.6}q${-d * 3.4},3.6 0,7.2" fill="none" stroke="${sk[1]}" stroke-width="2" stroke-linecap="round"/>`;
  }
  return s;
}
const boltBox: [number, number, number, number] = [-BAN.x - 26, BAN.top - 210, 2 * BAN.x + 52, BAN.bot - BAN.top + 214];
let turnedBack = false;
const banner = (): Piece[] => [
  { name: 'bolt', svg: boltArt(), on: 'banB', placed: true, box: boltBox, cols: 14, rows: 40, deep: () => 400, when: { by: 'bolt', is: 1 },
    keys: { by: 'ban', at: Array.from({ length: 21 }, (_, j) => j / 20), to: (u: number, a: number, b: number) => { const x = boltBox[0] + boltBox[2] * a, y = boltBox[1] + boltBox[3] * b; return [x, Math.min(y, BAN.top + u * (BAN.bot - BAN.top))]; } },
    morph: [press('push', HP, 60, 0.5), press('push2', FP, 72, 0.5)] },
  { name: 'grip', svg: fingers(), on: 'banB', placed: true, deep: () => 403, cell: 10, fade: 'grip' },
  { name: 'roll', svg: rollArt(), on: 'rollB', placed: true, deep: () => 401, cell: 20, when: { by: 'bolt', is: 1 } },
];

// ---- the film
const LOOP = 7.2, O = 2.7;
const T = { unroll: 0.55, push1: 0.66, push2: 0.96, grip: 1.24, snap: 1.55, land: 1.88, home: 2.3, look: O + 0.35, reach: O + 0.75, tap1: O + 1.2, shock: O + 1.36, grin: O + 2.2, lean: O + 2.55, tap2: O + 2.92, joy: O + 3.06, joy2: O + 3.46, rest: O + 4.15, self: O + 5.0, laugh: O + 5.35, back: O + 6.3 };
const WAVES: [number, number][] = [];
const STEP: Pose = { px: 10, x0: 16, x1: -10, heel1: 34, tall: 1.06, py: -12, a1: 28, b1: 330, u1: 40, f1: 22, hp: 6, hy: -6, hr: -4 };
const LAND: Pose = { press: 0.12, py: 12, tall: 0.92, x0: 8, x1: -6, heel1: 0, px: 4, a1: 60, b1: 300 };
const LOOK: Pose = { hy: -16, hp: -10, hr: 6, bend: 3 };
const OUT: Pose = { ...LOOK, a1: 62, u1: 42, b1: 20, f1: 24, w1: 10, bend: 3 };
const REACH: Pose = { ...LOOK, a1: 82, u1: 43, b1: 88, f1: 27, w1: -8, bend: 3, bend2: 2 };
const TAP: Pose = { ...REACH, b1: 85, f1: 28, py: 2 };
const SHOCK: Pose = { tug: 0, a0: 112, b0: 125, u0: 41, f0: 19, w0: 0, a1: 40, u1: 38, b1: 290, f1: 24, w1: 10, px: -10, x0: -22, x1: -8, tall: 1.08, py: -9, press: -0.03, hp: 10, hy: 8, hr: -6, bend: -5, bend2: -6, roll: -3, heel0: 10, heel1: 10 };
const GRIN: Pose = { tug: 1, a0: 127, b0: 112.4, u0: 41.8, f0: 18.8, w0: 0, brow: 0.7, px: 0, x0: 0, x1: 0, heel0: 0, heel1: 0, press: 0, hy: -12, hp: -6, hr: 8, tall: 1.02, py: -2, bend: 2, bend2: 0, roll: 1, a1: 70, u1: 40, b1: 230, f1: 22 };
const LEAN: Pose = { ...REACH, hr: 11, hp: -8 };
const JOY: Pose = { a1: 22, u1: 40, b1: 300, f1: 24, w1: 0, tall: 1.07, py: -9, heel0: 16, heel1: 16, hp: 8, hy: 6, hr: -6, bend: -4, bend2: -3, roll: -1 };
const SELF: Pose = { hy: -18, hp: -12, hr: 4, tall: 1.03, py: -5, s0: -6, s1: -6, heel0: 8, heel1: 8 };
const LAUGH: Pose = { hp: 6, hr: -8, hy: 8, bend: -3, s0: -4, s1: -4, tall: 1.02, py: -2, heel0: 0, heel1: 0 };
// Round 2, plain poses for the story "the shy flames" (stills only, held one second each from O + 0.5)
const PROUD: Pose = { a0: 148, b0: 118, u0: 36, f0: 20, w0: 0, a1: 32, b1: 62, u1: 38, f1: 22, w1: 0, tug: 1, hp: -8, hy: -10, hr: 6, roll: 3, bend: -3, tall: 1.04, py: -4, heel1: 18, x1: -6 };
const HUH: Pose = { a0: 150, b0: 230, u0: 40, f0: 24, w0: 0, a1: 30, b1: 310, u1: 40, f1: 24, w1: 0, tug: 0, hp: 18, hy: 4, hr: -8, bend: -6, bend2: -4, roll: -4, px: -8, x0: -16, x1: 4, tall: 0.98, py: 2, heel0: 12 };
const BACK: Pose = { twist: 60, a0: 168, b0: 160, u0: 40, f0: 24, a1: 345, b1: 300, u1: 40, f1: 24, w1: 0, hy: -55, hp: -6, hr: 12, roll: 6, bend: 4, tall: 1.04, py: -4, heel0: 24, x0: 8, px: 8 };
const WHIRL: Pose = { twist: -36, a0: 190, b0: 200, u0: 42, f0: 26, a1: 350, b1: 340, u1: 42, f1: 26, hy: 30, hp: 4, hr: -12, roll: -7, bend: -5, bend2: -3, tall: 1.08, py: -14, x1: 14, y1: -16, heel1: 30, px: -6 };
const PAT: Pose = { tug: 0, a0: 165, b0: 172, u0: 40, f0: 25, w0: -10, a1: -14, b1: 24, u1: 36, f1: 21, w1: 0, twist: -30, hp: 14, hy: -22, hr: 6, roll: 0, bend: 0, bend2: 0, tall: 0.88, py: 14, x0: -14, x1: 10, heel1: 30, px: -4 };
const HOLD = [PROUD, HUH, BACK, WHIRL, PAT];
const beats: Move[] = [
  { at: 0, in: 0.001, feel: 'soft', to: { ...STEP, tug: 1 } },
  { at: T.snap, in: 0.001, feel: 'soft', to: STEP },
  { at: T.home, in: 0.3, feel: 'soft', to: 'rest' },
  ...HOLD.map((to, i): Move => ({ at: O + 0.2 + i, in: 0.25, feel: 'soft', to })),
  { at: O + 6.0, in: 0.6, feel: 'soft', to: 'rest' },
];

export const uyghurC: Costume = {
  id: 'uyghurC', who: { body: 1, skin: SKIN_I, hair: 0, beard: 0 }, stance: STANCE, heads: [0, 30], swaps: [15],
  film: { bg: '8FE3C6', at: [0, 20], high: 425 },
  // (pose 3: her back to us, the skirt held out on both sides, looking over her shoulder: "look!")
  spin: { n: 9, face: 'call', hands: ['open', 'open'], pose: { arms: [{ s: [-44, 74, 0], e: [-74, 98, 6], h: [-96, 128, 10] }, { s: [44, 74, 0], e: [74, 98, 6], h: [96, 128, 10] }], head: { turn: -125, tilt: -6, gaze: [-0.6, 0.2] } } },
  own(F) { return { cap: { on: 'head', at: F.inHead([0, -76, 0])[0] }, banB: { on: 'world', at: [0, -150, 0] }, rollB: { on: 'world', at: [0, -150, 0] } }; },
  body(f, F, k) {
    const v = F.view, B = DRESS, legs = F.pose.legs, shade = headShade(f, v, F.pose, 2, 10), near = F.near, far = F.far;
    // ---- lozim: straight trousers under the dress, a gold cuff at the ankle
    const L = [0, 1].map((i) => legOf(i ? 1 : -1, legs[i][2]));
    const leg = (i: 0 | 1): Piece => ({ name: `leg${i}`, svg: mass([L[i].outline(v)], LOZIM, { dx: -6, dy: -3, over: line(L[i].ring(() => 195, v), GOLD, 3) }), on: F.bag(i), deep: deepLathe(L[i], v), cell: 7 });
    const ankle = (i: 0 | 1): Piece => { const a = legs[i][2], cx = a[0] + (i ? 2 : -2); return { ...k.foot(i, fill(new Lathe([[186, 7.5, 7.5, cx, a[2]], [206, 8, 8, cx, a[2]]]).outline(v), SKIN.sh)), name: `ankle${i}` }; };
    // ---- little black shoes, a gold point at the toe
    const shoe = (i: 0 | 1) => {
      const a = legs[i][2], yaw = ((i ? 1 : -1) * (F.pose.feet?.[i].yaw ?? 8) * Math.PI) / 180, c = Math.cos(yaw), q = Math.sin(yaw), Pp = (x: number, y: number, z: number): P3 => [a[0] + x * c + z * q, y, a[2] + 3 - x * q + z * c], yd = (yaw * 180) / Math.PI;
      const toe = v.at(Pp(0, 205, 30));
      return k.foot(i, mass([new Egg(Pp(0, 208, 10), [13, 4, 25], 0, yd).outline(v)], SOLE) + mass([new Egg(Pp(0, 204, 12), [12, 6.5, 22], -3, yd).outline(v)], VELVET, { dx: -2, dy: -2 }) + `<circle cx="${n(toe[0])}" cy="${n(toe[1])}" r="2.6" fill="${GOLD}"/>`);
    };
    // ---- the atlas: magenta silk; saffron and white flames running down it in bands, their edges feathered like ikat
    const flame = (t0: number, w: number, y0: number, y1: number, col: string, jag: number) => {
      const m = 12, l: P2[] = [], r: P2[] = [];
      for (let q = 0; q <= m; q++) { const y = y0 + ((y1 - y0) * q) / m, z = (q % 2 ? 1 : -1) * jag, sw = Math.sin((q / m) * Math.PI * 1.5) * 3; l.push([t0 - w / 2 + z + sw, y]); r.push([t0 + w / 2 - z + sw, y]); }
      return fill(B.patch([...l, ...r.reverse()], v), col);
    };
    const neck = (y: number): P2[] => Array.from({ length: 37 }, (_, q) => { const t = -180 + q * 10; return [t, y + 3 * Math.cos((t * Math.PI) / 180)]; });
    const folds = [[-34, 128, 172, -6], [6, 132, 174, 3], [40, 128, 172, 7]].map(([t, y0, y1, b]) => B.fold([[t, y0], [t + b * 0.5, (y0 + y1) / 2], [t + b, y1]], v, 5));
    // (where her fingers gather the skirt: folds fanning from the pinch down to the hem)
    const gather = [[[-74, 132], [-66, 160], [-54, 190]], [[-74, 134], [-78, 164], [-80, 190]], [[-72, 136], [-50, 162], [-30, 188]]].map((p) => B.fold(p as P2[], v, 6));
    // ---- the shy flames: seven to nine single big flames (each about a head high) on the quiet silk, each with a tip that leans
    const flameOf = ([t0, yb, lean, h = 56, w = 24]: number[]) => {
      const m = 16, L: P2[] = [], R: P2[] = [];
      for (let q = 0; q <= m; q++) { const u = q / m, hw = (w / 2) * (u < 0.3 ? Math.sqrt(Math.max(0, 1 - ((0.3 - u) / 0.3) ** 2)) : ((1 - u) / 0.7) ** 1.25), c = t0 + lean * u * u, y = yb - u * h; L.push([c - hw, y]); R.push([c + hw, y]); }
      const core = ([...L, ...R.reverse()] as P2[]).map(([t, y]): P2 => [t0 + (t - t0) * 0.42 + lean * 0.12 * ((yb - y) / h) ** 2, yb - 4 - (yb - y) * 0.6]);
      const out = [...L, ...[...R].reverse()] as P2[];
      return fill(B.patch(out.map(([t, y]) => [t + 2.5, y + 3] as P2), v), ATLAS.sh) + fill(B.patch(out, v), SAFFRON) + fill(B.patch(core, v), WHITE);
    };
    const flames = (l: number[][]) => l.map(flameOf).join('');
    // (where they are in each picture: [turn round the skirt (0 = her front), foot of the flame, lean of its tip, height, width])
    const LAYS: number[][][] = [
      // hiding round her back; two tips peek round the edges of the skirt
      [[-150, 196, -10], [-122, 190, 8], [150, 196, 10], [122, 192, -8], [176, 188, 0], [-176, 196, 6], [104, 194, -26, 54, 22], [-100, 196, 24, 52, 22]],
      // hiding; the first one leans out to her open hand
      [[150, 196, 10], [122, 192, -8], [176, 188, 0], [-176, 196, 6], [-150, 194, -8], [104, 196, -16, 54, 22], [-124, 194, 12], [-78, 196, -30, 60, 24]],
    ];
    const back = v.c < 0; turnedBack = back;
    // (seen from behind: all of them on her front, the tips peeking round both edges)
    const BACKLAY = [[-20, 196, 6], [10, 190, -6], [38, 196, 8], [-48, 194, -4], [64, 192, 10], [-72, 196, -8], [96, 196, 24, 54, 22], [-96, 196, -26, 54, 22]];
    void flame;
    const dressArt = (P: (typeof PALS)[number], lay = 0) => {
      const ikat = ''; void lay; void flames; void LAYS; void BACKLAY;
      return mass([B.outline(v, 48, HEM)], P.base, { dx: -14, dy: -5, cast: [shade, ...folds, ...gather], over: ikat + line(B.ring(() => HEM - 1, v), GOLD, 3.4) + mass([B.patch([...neck(50), ...neck(55).reverse()], v)], { c: GOLD, sh: '#B07A1A', op: 0.4 }, { dx: -1, dy: -1 }) });
    };
    // (the skirt held out: the cloth near the pinch drawn up to her fingers, a peak, the rest following less and less)
    const H: P2 = [-112, 114], A0: P2 = [-64, 140];
    const tug = (_p: V3, x: number, y: number): V3 => { const d = Math.hypot(x - A0[0], (y - A0[1]) * 0.8), w = 1.0 * Math.exp(-((d / 30) ** 2)) * (y > 60 ? 1 : 0); return [(H[0] - A0[0]) * w + (x - A0[0]) * w * 0.15, (H[1] - A0[1]) * w, 0]; };
    // (the wave: one morph a ring round her finger, pushing out from it and lifting the hem as it passes)
    const ring = (r0: number) => (_p: V3, x: number, y: number): V3 => { const dx = x - T0[0], dy = y - T0[1], r = Math.hypot(dx, dy) || 1, h = Math.exp(-(((r - r0) / 11) ** 2)) * Math.min(1, r / 20), lift = Math.max(0, Math.min(1, (y - 136) / 54)); const mid = Math.exp(-(((y - 125) / 32) ** 2)); return [(dx / r) * (10 + 14 * mid) * h, ((dy / r) * (4 + 6 * mid) - 9 * lift) * h, 0]; };
    const MORPH = [k.breath(0.02), { by: 'tug', d: tug }, ...BANDS.map((r0, i) => ({ by: `w${i}`, d: ring(r0) }))];
    const BOX: [number, number, number, number] = [-92, 44, 184, 154];
    // (the flames hiding behind her: drawn behind the skirt, so only what pokes out past its edge shows — tips peeking round)
    const skEdge = (y: number, side: number) => { let m = 0; for (let t = -180; t < 180; t += 3) { const x = v.x(B.pt(t, y)); m = side > 0 ? Math.max(m, x) : Math.min(m, x); } return m; };
    const peek = ([side, y, tilt, h = 48, w0 = 0, inn = -99]: number[]) => {
      const w = w0 || h * 0.7;
      const m = 32, L: P2[] = [], R: P2[] = [], a = (tilt * Math.PI) / 180, bx = skEdge(y, side) - side * (inn === -99 ? w * 0.4 : inn);
      for (let q = 0; q <= m; q++) { const u = q / m, hw = (w / 2) * (u < 0.34 ? Math.sqrt(Math.max(0, 1 - ((0.34 - u) / 0.34) ** 2)) : ((1 - u) / 0.66) ** 1.6), bend = side * (0.3 * u * u - 0.08 * Math.sin(u * Math.PI)) * h; L.push([bend - hw, -u * h]); R.push([bend + hw, -u * h]); }
      const at = ([x, y2]: P2): P2 => [bx + x * Math.cos(a) - y2 * Math.sin(a), y + x * Math.sin(a) + y2 * Math.cos(a)];
      const out = [...L, ...[...R].reverse()], core = out.map(([x, y2]): P2 => [x * 0.42, -4 + y2 * 0.6]);
      return fill(poly(out.map(at)), SAFFRON) + fill(poly(core.map(at)), WHITE) + line(poly(out.map(at)), ATLAS.sh, 2.2);
    };
    const PEEKS: number[][][] = back ? [[[-1, 199, -12, 84, 0, 12], [-1, 166, -18, 58, 0, 10], [1, 198, 14, 88, 0, 12], [1, 164, 20, 58, 0, 10]]] : [
      [[-1, 198, -10, 86], [-1, 134, -16, 56], [1, 196, 12, 90], [1, 136, 18, 54]],
      [[1, 196, 12, 82], [1, 136, 18, 52], [-1, 182, 4, 92, 50, -22]],
      [[1, 136, 66, 46, 30, -2], [1, 160, 70, 52, 32, -12], [1, 182, 74, 56, 32, -22], [1, 198, 80, 96, 32, -30]],
    ];
    const peeks: Piece[] = PEEKS.map((l, i): Piece => ({ name: `peek${i}`, svg: l.map(peek).join(''), on: F.robe(0.25), deep: (x: number, y: number) => deepLathe(B, v)(x, y) - 3, cell: 8, morph: MORPH, ...(back ? {} : { when: { by: 'lay', is: i } }) }));
    const dresses: Piece[] = PALS.flatMap((P, i): Piece[] => { const next = dressArt(PALS[(i + 1) % 3]); return [
      { name: `dress${i}`, svg: dressArt(P), on: F.robe(0.25), deep: deepLathe(B, v), cell: 8, morph: MORPH, when: { by: 'pal', is: i } },
      // the next colouring, uncovered round her finger out to the wave: nested discs of it, each fading in as the wave passes its edge
      ...DISCS.map((R, k): Piece => { const x0 = Math.max(BOX[0], T0[0] - R), y0 = Math.max(BOX[1], T0[1] - R), x1 = Math.min(BOX[0] + BOX[2], T0[0] + R), y1 = Math.min(BOX[1] + BOX[3], T0[1] + R);
        return { name: `wake${i}r${k}`, svg: `<clipPath id="uw${i}${k}"><circle cx="${T0[0]}" cy="${T0[1]}" r="${R}"/></clipPath><g clip-path="url(#uw${i}${k})">${next}</g>`, box: [x0, y0, x1 - x0, y1 - y0], cell: 8, on: F.robe(0.25), deep: (x: number, y: number) => deepLathe(B, v)(x, y) + 0.5 + k * 0.01, morph: MORPH, when: { by: 'pal', is: i }, fade: `r${k}` }; }),
    ]; });
    // ---- the kamzur: black velvet, open down the front, a gold braid along its edges and its hem
    const front = 22, open: P2[] = [[front, 52], [front + 4, 128], [360 - front - 4, 128], [360 - front, 52]].map(([t, y]) => [t - 180 + 180, y] as P2);
    void open;
    const panel = (s: 1 | -1) => { const a = s * front, b = s * 172; return VEST.patch([[a, 54], [a + s * 3, 127], [b, 127], [b, 54]], v); };
    const edge = (s: 1 | -1) => VEST.line([[s * front, 54], [s * (front + 3), 127]], v);
    const braid = line(edge(1), GOLD, 5) + line(edge(-1), GOLD, 5) + line(VEST.line(Array.from({ length: 30 }, (_, q): P2 => [-170 + q * (340 / 29), 126.5]), v), GOLD, 4.5);
    const vest = mass([panel(1), panel(-1)], VELVET, { dx: -8, dy: -4, cast: [shade] }) + braid;
    const cuff = (i: 0 | 1, j = 0) => Object.assign(clothCuff(k, i, { tone: PALS[j].base, trim: GOLD, w: [10.5, 13], long: 10, name: `cuff${i}p${j}` }) as object, { fade: `s${j}a${i}` }) as Piece;
    const W: [number, number, number] = [14, 12.5, 11];
    const arm = (i: 0 | 1): Piece[] => [...k.hand(i, { part: 'back' }), ...k.hand(i, { part: 'front' }), ...(back ? [0] : [0, 1, 2]).flatMap((j): Piece[] => [{ ...k.arm(i, W, PALS[j].base, { name: `arm${i}p${j}` }), fade: `s${j}a${i}` } as Piece, cuff(i, j)])];
    return [
      ...k.floor({ rx: 66 }),
      ankle(far), leg(far), shoe(far), ankle(near), leg(near), shoe(near),
      { name: 'neck', svg: fill(new Lathe([[40, 18, 18], [60, 20, 19]]).outline(v), SKIN.c), on: 'neck', cell: 40 },
      ...peeks, ...dresses,
      { name: 'vest', svg: vest, on: (p) => F.trunk(p[1]), deep: (x, y) => deepLathe(VEST, v)(x, y) + 1, cell: 8 },
      ...arm(far),
      HEAD,
      ...arm(near),
      ...(back ? [] : banner()),
    ];
  },
  head(f, v) {
    const hole = HOOD.patch(RIM, v), cloth = HOOD.outline(v), shows = v.c > -0.3, D = doppa(v);
    const under = `<g opacity=".26"><path fill-rule="evenodd" d="M-200,-200H200V200H-200Z${shift(hole, 3, 6)}" fill="#8A3A10"/></g>`;
    const folds = [[[-66, -14], [-64, 18], [-48, 44], [-16, 58], [14, 62]], [[64, 26], [48, 44], [26, 54]], [[150, -14], [156, 20], [150, 54]]].map((p) => HOOD.fold(p as P2[], v, 6));
    return [
      { name: 'well', svg: fill(curve(RIM.map(([t, y]) => { const p = HOOD.pt(t, y); return [v.x(p), y] as P2; }), true), '#C46A1C'), deep: () => 20, on: 'head' },
      { name: 'face', svg: (q) => `<g transform="translate(${n(v.s * 5)} 0)">${inside(HEAD_D, bareFace(f, v, q, under))}</g>`, deep: bareDeep(v), on: 'head', cell: 9 },
      { name: 'hood', svg: mass([cloth], SCARF, { dx: -9, dy: -7, cut: shows ? hole : undefined, cast: folds, over: '' }), deep: (x: number, y: number) => deepLathe(HOOD, v)(x, Math.max(y, -58)), on: 'head', cell: 9 },
      ...(shows ? (turnedBack ? [PALS[0]] : PALS).map((P, j): Piece => ({ name: `rim${j}`, svg: line(curve(RIM.map(([t, y]) => { const p = HOOD.pt(t, y, 1.5); return [v.x(p), y] as P2; }), true), P.base.c, 5.5), deep: (x: number, y: number) => deepLathe(HOOD, v)(x, Math.max(y, -58)) + 0.3 + j * 0.01, on: 'head', cell: 9, fade: `s${j}r` })) : []),
      { name: 'doppa', svg: D, deep: (x: number, y: number) => deepLathe(DOPPA, v)(x, y) + 1, on: 'cap', cell: 12 },
    ];
  },
  play: {
    open: O, loop: LOOP, base: { lay: 0, tug: 1, pal: 0, s0a0: 1, s0a1: 1, s0r: 1, ban: 0, push: 0, push2: 0, grip: 0, bolt: 0 }, beats,
    faces: {
      up: { xp: 'happy', gaze: [-0.5, 0.8], act: { mouth: 'smile', lids: { l: [0.3, 0.25], r: [0.3, 0.25] } } },
      look: { xp: 'happy', gaze: [-0.8, 0.9], act: { mouth: 'flat', lids: { l: [0.25, 0.2], r: [0.25, 0.2] } } },
      wow: { xp: 'wow', gaze: [-0.6, 0.8], act: { mouth: 'gasp', lids: { l: [0, 0], r: [0, 0] } } },
      sly: { xp: 'happy', gaze: [-0.8, 0.9], act: { mouth: 'side', lids: { l: [0.18, 0.12], r: [0.18, 0.12] } } },
      glee: { xp: 'excited', gaze: [0.3, 0.4], act: { mouth: 'cheer', lids: { l: [0.7, 0.7], r: [0.7, 0.7], arch: 1, shut: true } } },
      oh: { xp: 'happy', gaze: [-0.6, 0.9], act: { mouth: 'oh', lids: { l: [0, 0], r: [0, 0] }, brow: [[5, 0, 0.7], [5, 0, 0.7]] } },
      call: { xp: 'happy', gaze: [-0.6, 0.2], act: { mouth: 'cheer', lids: { l: [0.1, 0.1], r: [0.1, 0.1] } } },
      coax: { xp: 'happy', gaze: [-0.9, 0.9], act: { mouth: 'smile', lids: { l: [0.3, 0.25], r: [0.3, 0.25], arch: 0.6 } } },
    },
    mood: [[0, 'glee'], [T.home, 'glee'], [O + 1.2, 'oh'], [O + 2.2, 'oh'], [O + 3.2, 'glee'], [O + 4.2, 'coax'], [O + 6.0, 'up']],
    hands: [[[0, 'half'], [O + 1.2, 'open'], [O + 2.2, 'open'], [O + 3.2, 'open'], [O + 4.2, 'open']], [[0, 'half'], [O + 1.2, 'open'], [O + 2.2, 'point'], [O + 3.2, 'open'], [O + 4.2, 'flat']]],
    own(q: Now) {
      const { t, C, P, p, L } = q, put = (k: string, y: number) => { P[k] = mat(grown(turned(0), 1, 1), [0, y, 0]); };
      p.tug = C.tug ?? 1; p.lay = t > O + 4.0 ? 1 : t > O + 3.0 ? 2 : 0;
      if (t > O + 2.0 && t < O + 2.9) p.spin = 4;
      // (the bolt unrolls down, settles with a little bounce; something pushes at it twice; it snaps up like a blind and flies off)
      const bump = (a: number, d = 0.22) => { const u = (t - a) / d; return u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0; };
      const fall = Math.min(1, t / T.unroll), e = 1 - (1 - fall) ** 3, bob = t > T.unroll ? Math.sin((t - T.unroll) * 18) * Math.exp(-(t - T.unroll) * 6) * 0.03 : 0;
      p.ban = Math.max(0, Math.min(1, t < T.snap ? e + bob : 1 - soft((t - T.snap) / 0.16)));
      const hold = (a: number, d: number) => { const u = (t - a) / d; return u <= 0 || u >= 1 ? 0 : Math.min(1, u / 0.25, (1 - u) / 0.25) ** 0.7; };
      p.push = hold(T.push1, 0.3); p.push2 = hold(T.push2, 0.32); p.grip = t > T.grip && t < T.snap + 0.06 ? Math.min(1, (t - T.grip) / 0.06) : 0;
      const lift = soft((t - T.snap - 0.1) / 0.3) * 420;
      p.bolt = t < T.snap + 0.45 ? 1 : 0;
      put('rollB', BAN.top + p.ban * (BAN.bot - BAN.top) - lift); put('banB', BAN.top - lift);
      if (t < T.snap + 0.03) {
        p.hand0 = -1; p.hand1 = -1;
        for (const a of ['arm0', 'arm1']) L[a] = [[0, 200, 0], [0, 200.01, 0], [0, 200.02, 0]];
        for (const k in P) if (k !== 'banB' && k !== 'rollB' && k !== 'world') P[k] = mat(grown(turned(0), 0.001, 0.001), [0, 200, 0]);
      }
      // (the living silk: a wave out from under her finger; behind it the next colouring)
      let pal = 0, c = -1;
      for (const [at, from] of WAVES) if (t >= at) { const u = (t - at) * SPEED; if (u < FAR + 20) { pal = from; c = u; } else { pal = (from + 1) % 3; c = -1; } }
      p.pal = pal;
      { const nx = (pal + 1) % 3, far: [string, number][] = [['a1', 40], ['a0', 150], ['r', 150]];
        for (const [w, D] of far) { const u = c < 0 ? 0 : Math.max(0, Math.min(1, (c - D) / 30)); for (let j = 0; j < 3; j++) p[`s${j}${w}`] = 0; if (nx > pal) { p[`s${pal}${w}`] = 1; p[`s${nx}${w}`] = u; } else { p[`s${nx}${w}`] = 1; p[`s${pal}${w}`] = 1 - u; } } }
      DISCS.forEach((R, k) => { p[`r${k}`] = c < 0 ? 0 : Math.max(0, Math.min(1, (c - (R - 22)) / 22)); });
      BANDS.forEach((r0, i) => { p[`w${i}`] = c < 0 ? 0 : prof(r0 - c) * (1 - 0.35 * Math.min(1, c / FAR)) * Math.min(1, c / 14); });
    },
  },
};
void leaf;
