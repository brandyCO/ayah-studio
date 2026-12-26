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
import { Frame, grown, soft, turned, type Stance, type SuitPose } from '../kit/frame';
import { reach } from '../kit/real';
import { step } from '../kit/steps';
import { leads } from '../kit/mover';
import { bareDeep, bareFace, clothCuff } from '../kit/parts';
import { lit, turned as round } from '../kit/stuff';

const ATLAS: Tone = { c: '#D4246E', sh: '#7E0F44', op: 0.46, hi: '#F25C97', back: '#C2408E', ink: '#4A0830' }, SAFFRON = '#F7A928', WHITE = '#FFF3DE', INK = '#2A2160';
const SCARF: Tone = { c: '#F6A62A', sh: '#A85614', op: 0.44, hi: '#FFC860', back: '#EE8E3A', ink: '#5E2A0A' }, VELVET: Tone = { c: '#2A2438', sh: '#07060C', op: 0.6, hi: '#5A5070', back: '#3A3250', ink: '#07060C' };
const LOZIM: Tone = { c: '#A3195A', sh: '#560A2E', op: 0.46, ink: '#3A0620' }, CAP: Tone = { c: '#24202E', sh: '#050408', op: 0.6, hi: '#4E4662', ink: '#050408' }, GOLD = '#FFCF55';
const SOLE: Tone = { c: '#2A1A14', sh: '#0E0806', op: 0.4, ink: '#0E0806' };
/** The three colourings the silk wakes into, in turn (each clear on the mint wall): magenta, royal blue, emerald. */
const PALS: { base: Tone; a: string; b: string; c: string }[] = [
  { base: ATLAS, a: SAFFRON, b: WHITE, c: INK },
  { base: { c: '#1C2A9E', sh: '#0A1254', op: 0.46, hi: '#4B5BE0', back: '#3A4AC0', ink: '#080E3A' }, a: '#FFFFFF', b: '#FFCF3A', c: '#62C6FF' },
  { base: { c: '#0A7A4E', sh: '#033D27', op: 0.46, hi: '#2BAA7C', back: '#2A8E70', ink: '#022A1A' }, a: '#FFD43A', b: '#FFFFFF', c: '#D0143C' },
];
/** Where her finger smooths the flame (the picture's units), and how the wave runs out from it. */
const DISCS = Array.from({ length: 10 }, (_, k) => 22 + k * 20);
const T0: P2 = [66, 156], BANDS = Array.from({ length: 13 }, (_, i) => i * 12), SPEED = 125, FAR = 170;
const prof = (x: number) => Math.exp(-((x / 13) ** 2)) - 0.55 * Math.exp(-(((x + 24) / 15) ** 2));
const n = (x: number) => Math.round(x * 100) / 100, SKIN_I = 3, SKIN: Tone = { c: COSTUME_KIT.skin[SKIN_I][0], sh: COSTUME_KIT.skin[SKIN_I][1], op: 0.8 };

/** The dress: no waist at all, a trapezoid that widens from the shoulders all the way down to the calf. */
const DRESS = new Lathe([[48, 26, 24], [58, 39, 34], [74, 45, 39], [96, 50, 43], [120, 57, 48], [146, 66, 55], [172, 74, 60], [190, 78, 62], [194, 78.5, 62]]);
const HEM = 192, DEG = 8;
/** The kamzur: a long loose velvet vest, a little wider than the dress, open down the front, to the hip. */
const VEST = new Lathe([[50, 28, 26], [60, 41, 36], [78, 47.5, 41], [100, 52.5, 45], [122, 59.5, 50], [128, 60.5, 51]]);
/** The scarf round her face and under her chin, drawn close to the head (the doppa sits on it). */
const HOOD = new Lathe([[-70, 0, 0], [-67, 23, 24, 0, -2], [-57, 42, 43, 0, -2], [-30, 53, 53, 0, -2], [0, 54.5, 53, 0, -2], [24, 53.5, 51, 0, -1], [40, 49.5, 46], [52, 41.5, 39], [60, 30, 29], [64, 18, 17], [65.5, 0, 0]]);
/** The scarf wound once round under her chin. */
const COWL = new Lathe([[42, 34, 31], [48, 43, 39], [57, 47.5, 42], [66, 47, 41], [74, 41, 36], [80, 33, 29]]);
const OPEN = oval(1, 5, 45, 47, 80), RIM = OPEN.map(([x, y]) => [(Math.asin(Math.max(-1, Math.min(1, x / HOOD.at(y).a))) * 180) / Math.PI, y] as P2);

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
const DOPPA = new Lathe([[-96, 0.5, 0.5, 0, 1], [-95, 9, 8.5, 0, 1], [-92.5, 21, 20, 0, 1], [-88, 31, 29.5, 0, 1], [-81, 36.5, 34.5, 0, 1], [-70, 38, 36, 0, 1], [-58, 37, 35, 0, 1]]);
function doppa(v: View) {
  const D = DOPPA, ALM: P2[] = [[0, 6], [-5, 4.5], [-7, -0.5], [-5, -6], [0, -9.5], [5, -12], [10, -15.5], [8.5, -11], [6.5, -6], [6.5, -0.5], [4, 4.5]], IN = ALM.map(([x, y]): P2 => [x * 0.45 - 0.5, y * 0.45 + 1.5]);
  const face = (t: number) => D.face(t, -72, v) > 0.15;
  let over = '';
  for (const t of [-90, 0, 90, 180]) if (face(t)) over += fill(D.decal(t, -72, ALM.map(([x, y]) => [x * 2, y * 1.05]), v), WHITE) + fill(D.decal(t, -72, IN.map(([x, y]) => [x * 2, y * 1.05]), v), CAP.c) + fill(D.decal(t - 22, -68, [[0, -1.6], [1.6, 0], [0, 1.6], [-1.6, 0]], v), WHITE) + fill(D.decal(t + 22, -70, [[0, -1.6], [1.6, 0], [0, 1.6], [-1.6, 0]], v), WHITE);
  for (const t of [-45, 45, 135, -135]) over += line(D.line([[t, -64], [t, -81], [t * 0.8, -90], [0, -96]], v), WHITE, 1.8);
  const band = D.patch([[-180, -58], [180, -58], [180, -65], [-180, -65]], v);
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
const WAVES: [number, number][] = [[T.tap1, 0], [T.tap2, 1], [T.self, 2]];
const FRAME = new Frame(STANCE, [0], []), BODY0: Pose = { px: 0, py: 0, roll: 0, bend: 0, bend2: 0, tall: 1, press: 0, twist: 0, hr: 0, hy: 0, hp: 0, hx: 0, hh: 0, s0: 0, s1: 0 };
/** All of her in one pose: the trunk, her right hand (on her skirt or thrown out), the other. */
/** (her arms are shorter than his: a hand is kept within the arm's reach of its shoulder, so it is never stretched) */
const within = (b: Pose, h: [number, number, number?], i: 0 | 1): [number, number] => { const r = ((b.roll ?? 0) * Math.PI) / 180, sx = (i ? 44 : -44) * Math.cos(r) + (b.px ?? 0) + 60 * Math.sin(r), sy = 74 + (b.py ?? 0) + (i ? 44 : -44) * Math.sin(r) * 0.6, dx = h[0] - sx, dy = h[1] - sy, d = Math.hypot(dx, dy), k = Math.min(1, 70 / d); return [sx + dx * k, sy + dy * k]; };
const pose = (body: Pose, h0: [number, number, number?], h1: [number, number, number?]): Pose => reach(FRAME, { ...BODY0, ...body } as Record<string, number>, [{ at: within(body, h0, 0), z: h0[2] ?? 14 }, { at: within(body, h1, 1), z: h1[2] ?? 14 }]);
/** At ease: over her far foot, the near one out on its heel, the skirt held out wide, the other hand easy and open. */
const HOME: Pose = { ...pose({ px: -8, py: -10, tall: 1.05, roll: -9, bend: -4, bend2: -2, hr: 9, hp: 6 }, [-108, 118], [70, 104]), x0: -10, x1: 16, y0: 0, y1: 0, heel1: -22, heel0: 0 };
const beats: Move[] = [
  { at: 0, in: 0.001, feel: 'soft', to: { ...pose({ px: 10, py: -12, tall: 1.06, roll: 8, bend: -4, hy: -6, hr: -4 }, [-108, 118], [114, -20]), x0: 16, x1: -10, heel1: 34, tug: 1 } },
  // (out of the silk and down on bent knees, the skirt flying; then up and over one hip)
  { at: T.land - 0.06, in: 0.12, feel: 'snap', to: { ...pose({ px: 4, py: 42, tall: 0.84, press: 0.08, roll: 4, bend: 7, bend2: 5, hp: -6, hh: 8 }, [-110, 96], [112, 96]), x0: -40, x1: 42, heel1: 0 } },
  { at: T.land + 0.14, in: 0.28, feel: 'pop', to: { ...pose({ px: -4, py: -26, tall: 1.14, press: -0.03, roll: -6, bend: -5, bend2: -4, hp: 12, hh: -5 }, [-111, 40], [115, 30]), x0: 4, x1: -10, heel0: 40, heel1: 40 } },
  { at: T.home, in: 0.42, feel: 'soft', to: HOME },
  // ---- a flame is crooked. Her eyes find it, then she leans down to it (back a little first)
  { at: T.look - 0.16, in: 0.16, feel: 'soft', to: { ...HOME, roll: -13, py: -14 } },
  { at: T.look, in: 0.3, feel: 'soft', to: { ...pose({ px: 10, py: 4, tall: 0.98, roll: 12, bend: 6, bend2: 3, hy: -14, hr: 10, hp: -12 }, [-109, 108], [86, 108]), x0: -20, heel0: 22, x1: 18, heel1: 0 }, lag: leads(0, 0.06, 0.1) },
  { at: T.reach, in: 0.3, feel: 'soft', to: { ...pose({ px: 16, py: 16, tall: 0.92, roll: 13, bend: 7, bend2: 3, hy: -16, hr: 12, hp: -16 }, [-110, 96], [T0[0] + 6, T0[1] - 6]), x0: -28, heel0: 34, x1: 22 }, lag: leads(0, 0.04, 0.06) },
  { at: T.tap1 - 0.08, in: 0.1, feel: 'snap', to: { ...pose({ px: 16, py: 18, tall: 0.92, roll: 13, bend: 7, bend2: 3, hy: -16, hr: 12, hp: -16 }, [-110, 96], [T0[0], T0[1]]) } },
  // ---- it runs! she springs back, both hands open, one high and one low
  { at: T.shock, in: 0.14, feel: 'pop', to: { ...pose({ px: -22, py: -30, tall: 1.14, press: -0.03, roll: -18, bend: -7, bend2: -5, hy: 8, hr: -10, hp: 10, hh: -5 }, [-112, 6], [116, 72]), x0: -26, y0: -34, heel0: 40, x1: 30, heel1: 30, tug: 0 }, lag: leads(0.02, 0, 0.04) },
  { at: T.shock + 0.3, in: 0.4, feel: 'soft', to: { ...pose({ px: -18, py: -18, tall: 1.09, roll: -15, bend: -6, bend2: -4, hy: 8, hr: -8, hp: 8 }, [-110, 20], [115, 82]), y0: -10, heel0: 24, heel1: 30 } },
  // ---- a sly look: she picks the skirt up again, weight back on one hip
  { at: T.grin - 0.14, in: 0.14, feel: 'soft', to: { py: -4, tall: 1.02 } },
  { at: T.grin, in: 0.34, feel: 'soft', to: { ...pose({ px: -10, py: -12, tall: 1.06, roll: -12, bend: -3, bend2: -2, hy: -12, hr: 12, hp: -6 }, [-108, 116], [58, 68, 30]), x0: -8, y0: 0, heel0: 0, x1: 20, heel1: -24, tug: 1 }, lag: leads(0, 0.05, 0.08) },
  // ---- on purpose this time: a step and a long lean
  ...step(1, T.lean - 0.02, 30, { in: 0.24, lift: 14 }),
  { at: T.lean - 0.12, in: 0.18, feel: 'soft', to: { ...HOME, roll: -14, py: -16 } },
  { at: T.lean + 0.08, in: 0.3, feel: 'soft', to: { ...pose({ px: 22, py: 22, tall: 0.9, press: 0.03, roll: 15, bend: 8, bend2: 4, hy: -18, hr: 14, hp: -16 }, [-111, 88], [T0[0] + 6, T0[1] - 6]), x0: -48, heel0: 44 } },
  { at: T.tap2 - 0.08, in: 0.1, feel: 'snap', to: { ...pose({ px: 22, py: 24, tall: 0.9, press: 0.03, roll: 15, bend: 8, bend2: 4, hy: -18, hr: 14, hp: -16 }, [-111, 88], [T0[0], T0[1]]) } },
  // ---- joy: up on her toes, one arm high, the other out low; and again, the other way
  { at: T.joy, in: 0.16, feel: 'pop', to: { ...pose({ px: 4, py: -36, tall: 1.17, press: -0.05, roll: 6, bend: -6, bend2: -5, hy: 6, hr: -8, hp: 14, hh: -6 }, [-110, -34], [114, 78]), x0: -14, heel0: 46, x1: 26, y1: -36, heel1: 50 }, lag: leads(0.02, 0, 0.04) },
  { at: T.joy + 0.2, in: 0.2, feel: 'soft', to: { py: -24, tall: 1.11, heel0: 30, heel1: 30 } },
  { at: T.joy2 - 0.1, in: 0.1, feel: 'soft', to: { py: 6, tall: 0.97, heel0: 0, heel1: 0 } },
  { at: T.joy2, in: 0.16, feel: 'pop', to: { ...pose({ px: -4, py: -34, tall: 1.16, press: -0.05, roll: -8, bend: -6, bend2: -5, hy: -6, hr: 8, hp: 14, hh: -6 }, [-109, 84], [113, -38]), x0: -22, y0: -36, heel0: 50, x1: 18, y1: 0, heel1: 44 } },
  { at: T.joy2 + 0.22, in: 0.24, feel: 'soft', to: { py: -20, tall: 1.09, heel0: 26, heel1: 26 } },
  ...step(1, T.rest - 0.1, 16, { in: 0.3, lift: 12 }),
  { at: T.rest, in: 0.5, feel: 'soft', to: HOME },
  // ---- and then the silk does it by itself: she shrinks back from it, then folds up laughing
  { at: T.self + 0.1, in: 0.16, feel: 'pop', to: { ...pose({ px: -16, py: 14, tall: 0.94, press: 0.03, roll: -16, bend: 2, bend2: 4, hy: -18, hr: 4, hp: -14, hh: 6, s0: 6, s1: 6 }, [-111, 58], [96, 34, 30]), x0: -18, y0: 0, y1: 0, heel0: 0, x1: 14, heel1: 0 } },
  { at: T.laugh - 0.04, in: 0.2, feel: 'soft', to: { ...pose({ px: 2, py: 38, tall: 0.86, press: 0.05, roll: 6, bend: 9, bend2: 8, hy: 6, hr: -6, hp: -10, hh: 8 }, [-107, 112], [92, 112]), x0: -34, x1: 36 } },
  { at: T.laugh + 0.24, in: 0.26, feel: 'pop', to: { ...pose({ px: -6, py: -14, tall: 1.07, roll: -10, bend: -4, bend2: -3, hy: 8, hr: 10, hp: 12, hh: -3 }, [-109, 108], [110, 46]), x0: -10, x1: 18, heel1: -20 } },
  { at: T.back, in: 0.6, feel: 'soft', to: HOME },
];

export const uyghur4: Costume = {
  id: 'uyghur4', who: { body: 1, skin: SKIN_I, hair: 0, beard: 0 }, stance: STANCE, heads: [0, 30], swaps: [15],
  film: { bg: '8FE3C6', at: [0, 16], high: 470 },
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
    const dressArt = (P: (typeof PALS)[number]) => {
      let ikat = '';
      for (let j = 0; j < 12; j++) { const t = -180 + j * 30; ikat += flame(t, 16, 80, HEM - 2, P.a, 2.6) + flame(t, 4.5, 84, HEM - 6, P.b, 1.4) + flame(t + 15, 5, 90, HEM - 4, P.c, 1.4); }
      return mass([B.outline(v, 48, HEM)], P.base, { dx: -14, dy: -5, cast: [shade, ...folds, ...gather], over: ikat + line(B.ring(() => HEM - 1, v), GOLD, 3.4) + mass([B.patch([...neck(50), ...neck(55).reverse()], v)], { c: GOLD, sh: '#B07A1A', op: 0.4 }, { dx: -1, dy: -1 }) });
    };
    // (the skirt held out: the cloth near the pinch drawn up to her fingers, a peak, the rest following less and less)
    const H: P2 = [-112, 114], A0: P2 = [-64, 140];
    const tug = (_p: V3, x: number, y: number): V3 => { const d = Math.hypot(x - A0[0], (y - A0[1]) * 0.8), w = 1.0 * Math.exp(-((d / 30) ** 2)) * (y > 60 ? 1 : 0); return [(H[0] - A0[0]) * w + (x - A0[0]) * w * 0.15, (H[1] - A0[1]) * w, 0]; };
    // (the wave: one morph a ring round her finger, pushing out from it and lifting the hem as it passes)
    const ring = (r0: number) => (_p: V3, x: number, y: number): V3 => { const dx = x - T0[0], dy = y - T0[1], r = Math.hypot(dx, dy) || 1, h = Math.exp(-(((r - r0) / 11) ** 2)) * Math.min(1, r / 20), lift = Math.max(0, Math.min(1, (y - 136) / 54)); const mid = Math.exp(-(((y - 125) / 32) ** 2)); return [(dx / r) * (10 + 14 * mid) * h, ((dy / r) * (4 + 6 * mid) - 9 * lift) * h, 0]; };
    const MORPH = [k.breath(0.02), { by: 'tug', d: tug }, ...BANDS.map((r0, i) => ({ by: `w${i}`, d: ring(r0) }))];
    const BOX: [number, number, number, number] = [-92, 44, 184, 154];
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
    const arm = (i: 0 | 1): Piece[] => [...k.hand(i, { part: 'back' }), ...k.hand(i, { part: 'front' }), ...[0, 1, 2].flatMap((j): Piece[] => [{ ...k.arm(i, W, PALS[j].base, { name: `arm${i}p${j}` }), fade: `s${j}a${i}` } as Piece, cuff(i, j)])];
    return [
      ...k.floor({ rx: 66 }),
      ankle(far), leg(far), shoe(far), ankle(near), leg(near), shoe(near),
      { name: 'neck', svg: fill(new Lathe([[40, 18, 18], [60, 20, 19]]).outline(v), SKIN.c), on: 'neck', cell: 40 },
      ...dresses,
      { name: 'vest', svg: vest, on: (p) => F.trunk(p[1]), deep: (x, y) => deepLathe(VEST, v)(x, y) + 1, cell: 8 },
      ...arm(far),
      HEAD,
      ...arm(near),
      ...banner(),
    ];
  },
  head(f, v) {
    const hole = HOOD.patch(RIM, v), cloth = HOOD.outline(v), shows = v.c > -0.3, D = doppa(v);
    const under = `<g opacity=".26"><path fill-rule="evenodd" d="M-200,-200H200V200H-200Z${shift(hole, 3, 6)}" fill="#8A3A10"/></g>`;
    const folds = [[[-66, -16], [-66, 16], [-52, 40], [-20, 56], [8, 61]], [[62, 30], [44, 48], [16, 56]], [[104, 2], [98, 30], [78, 52]], [[-118, 0], [-112, 30], [-92, 52]], [[150, -14], [158, 18], [150, 50]]].map((p, i) => HOOD.fold(p as P2[], v, i ? 5 : 6, true));
    const cr = [[[-86, 52], [-30, 66], [26, 68], [80, 58]], [[-90, 62], [-40, 74], [4, 77]], [[96, 66], [60, 73], [22, 76]]].map((q) => COWL.fold(q as P2[], v, 4.4, true));
    return [
      { name: 'well', svg: fill(curve(RIM.map(([t, y]) => { const p = HOOD.pt(t, y); return [v.x(p), y] as P2; }), true), '#C46A1C'), deep: () => 20, on: 'head' },
      { name: 'face', svg: (q) => `<g transform="translate(${n(v.s * 5)} 0)">${inside(HEAD_D, bareFace(f, v, q, under))}</g>`, deep: bareDeep(v), on: 'head', cell: 9 },
      { name: 'hood', svg: mass([cloth], SCARF, { ...lit(round(HOOD, v, 0.36), 'cloth', SCARF), cut: shows ? hole : undefined, cast: folds, marks: fill(folds.join(''), SCARF.ink!, ' fill-opacity=".2"') }) + (shows ? inside(cloth, line(hole, SCARF.ink!, 2.4)) : ''), deep: (x: number, y: number) => deepLathe(HOOD, v)(x, Math.max(y, -58)), on: 'head', cell: 9 },
      { name: 'doppa', svg: D, deep: (x: number, y: number) => deepLathe(DOPPA, v)(x, y) + 1, on: 'cap', cell: 12 },
    ];
  },
  play: {
    open: O, loop: LOOP, base: { tug: 1, pal: 0, s0a0: 1, s0a1: 1, s0r: 1, ban: 0, push: 0, push2: 0, grip: 0, bolt: 0 }, beats,
    faces: {
      up: { xp: 'happy', gaze: [-0.5, 0.8], act: { mouth: 'smile', lids: { l: [0.3, 0.25], r: [0.3, 0.25] } } },
      look: { xp: 'happy', gaze: [-0.8, 0.9], act: { mouth: 'flat', lids: { l: [0.25, 0.2], r: [0.25, 0.2] } } },
      wow: { xp: 'wow', gaze: [-0.6, 0.8], act: { mouth: 'gasp', lids: { l: [0, 0], r: [0, 0] } } },
      sly: { xp: 'happy', gaze: [-0.8, 0.9], act: { mouth: 'side', lids: { l: [0.18, 0.12], r: [0.18, 0.12] } } },
      glee: { xp: 'excited', gaze: [0.3, 0.4], act: { mouth: 'cheer', lids: { l: [0.7, 0.7], r: [0.7, 0.7], arch: 1, shut: true } } },
      oh: { xp: 'excited', gaze: [-0.6, 0.9], act: { mouth: 'oh', lids: { l: [0, 0], r: [0, 0] } } },
    },
    mood: [[0, 'glee'], [T.home, 'up'], [T.look, 'look'], [T.shock, 'wow'], [T.grin, 'sly'], [T.joy, 'glee'], [T.rest, 'up'], [T.self + 0.08, 'oh'], [T.laugh, 'glee'], [T.back, 'up']],
    hands: [[[0, 'fist'], [T.shock, 'open'], [T.grin + 0.1, 'fist']], [[0, 'open'], [T.reach, 'pinch'], [T.shock, 'open'], [T.lean, 'pinch'], [T.joy, 'open']]],
    own(q: Now) {
      const { t, C, P, p, L } = q, put = (k: string, y: number) => { P[k] = mat(grown(turned(0), 1, 1), [0, y, 0]); };
      p.tug = C.tug ?? 1;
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
