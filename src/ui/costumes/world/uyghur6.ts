// The Uyghur atlas, round 2 (25 Dec), "The shy pattern": built on the Somali woman's body. A wide bell of magenta atlas
// from just under the chest to the shoes, woven ikat almonds on it; a white silk scarf with a gold border over her head
// and shoulders, a short black velvet vest, a tilted doppa with calm white badam. Story: she shows off the dress and every
// almond slides round to her back, shy; she shows the back and they race to the front; she whirls, they never get caught;
// she gives up laughing, and they creep back one at a time, blushing.
import { Egg, Lathe, View, curve, fill, inside, line, mass, oval, shift, type P2, type P3, type Tone } from '../../costume3d';
import { HEAD_D, headShade } from '../common';
import { bareDeep, bareFace } from '../kit/parts';
import { cuffLine, inkArm } from '../kit/stuff';
import { COSTUME_KIT } from '../../figure';
import { mat, type V3 } from '../../rig/skeleton';
import { deepLathe, HEAD, type Costume, type Face, type Move, type Now, type Piece, type Pose } from '../kit/build';
import { soft, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { clothCuff } from '../kit/parts';

const ATLAS: Tone = { c: '#D4246E', sh: '#7E0F44', op: 0.46, hi: '#F25C97', ink: '#4A0626', inkW: 1.7 } as Tone;
const SILK: Tone = { c: '#F7F3EC', sh: '#9C8FB8', op: 0.42, hi: '#FFFFFF', ink: '#4A3A5C', inkW: 1.7 } as Tone;
const GOLDT: Tone = { c: '#F2B83A', sh: '#9A6512', op: 0.45, ink: '#5A3608', inkW: 1.2 } as Tone, GOLD = '#FFD25A', GOLD_SH = '#B07A1A';
const VELVET: Tone = { c: '#24202E', sh: '#07060C', op: 0.6, hi: '#4A4258', ink: '#07060C', inkW: 1.5 } as Tone, CAP: Tone = { c: '#1E1B26', sh: '#050408', op: 0.6, ink: '#050408', inkW: 1.4 } as Tone;
const SOLE: Tone = { c: '#2A1A14', sh: '#0E0806', op: 0.4, ink: '#0E0806', inkW: 1.5 } as Tone;
const n = (x: number) => Math.round(x * 100) / 100, SKIN_I = 2, SKIN: Tone = { c: COSTUME_KIT.skin[SKIN_I][0], sh: COSTUME_KIT.skin[SKIN_I][1], op: 0.5 } as Tone;
const HTONE: Tone = { c: SKIN.c, sh: SKIN.sh, op: 0.95, ink: '#3A1A0C', inkW: 1.5 } as Tone, FOOT: Tone = { c: '#2C2236', sh: '#100A16', op: 0.5, ink: '#0A0610', inkW: 1.5 } as Tone;
const TURQ = '#2EC4C2', DEEP = '#1B2A78', SUN = '#FFD43F', WHITE = '#FFF6E8';

/** The atlas: easy at the shoulders, a wide bell from just under the chest to the shoes; no waist anywhere. */
/** (round 4: the atlas ends just below the knee; heights are written as on the long dress and drawn shorter by `YM`) */
const KS = 0.72, YM = (y: number) => (y <= 100 ? y : 100 + (y - 100) * KS);
type Key5 = [number, number, number, number?, number?];
class Short extends Lathe {
  plain: Lathe;
  constructor(keys: Key5[]) { super(keys as never); this.plain = new Lathe(keys.map(([y, ...r]) => [YM(y), ...r]) as never); }
  at(y: number) { const r = super.at(y); return { ...r, y: YM(y) }; }
  pt(th: number, y: number, out = 0): P3 { const p = super.pt(th, y, out); return [p[0], YM(y), p[2]]; }
}
/** Full loose trousers to the ankle, gathered into the boot top; `X`, `Z` its ankle. */
const LOZIM: Tone = { c: '#7C1444', sh: '#3A0620', op: 0.46, ink: '#3E0620', inkW: 1.6 } as Tone;
const legOf = (d: number, [X, , Z]: P3) => new Lathe(([[146, 20, 21], [164, 19, 20], [180, 16.5, 18], [190, 12, 13.5]] as [number, number, number][])
  .map(([y, a, b]) => { const k = Math.max(0, (y - 146) / 53); return [y, a, b, d * 14 * (1 - k) + (X + d * 2) * k, Z * k] as [number, number, number, number, number]; }));
const DRESS = new Short([[48, 26, 24], [58, 40, 34], [72, 47, 40], [86, 51, 43], [100, 59, 48], [122, 71, 56], [148, 84, 64], [174, 96, 72], [198, 104, 77], [208, 103, 76]]);
const HEM = 203, DEG = 10;
/** Crouched: the same atlas a quarter of its height lower, its hem spread wide and lying on the floor in soft folds. */
const CROUCH = new Short([[48, 26, 24], [58, 40, 34], [72, 47, 40], [86, 51, 43], [100, 59, 48], [122, 72, 57], [144, 90, 68], [162, 108, 80], [172, 116, 85], [178, 115, 84]]);
const HEM_C = 174, CR = 29;
const hemAtC = (th: number) => HEM_C + 2 * Math.cos((th * Math.PI) / 180) + 2.4 * Math.cos((6 * th * Math.PI) / 180);
const hemAt = (th: number) => HEM + 2.5 * Math.cos((th * Math.PI) / 180) + 3 * Math.cos((7 * th * Math.PI) / 180);
/** The short velvet vest, open at the front, ending just under the chest. */
const VEST = new Lathe([[50, 28, 26], [60, 42, 37], [74, 49, 42], [88, 52.5, 44.5]]);
/** The white silk scarf falling from the head over her shoulders: shorter than the Somali cape, its hem in soft waves. */
const CAPE = new Lathe([[44, 30, 28], [56, 47, 42], [68, 58, 49], [80, 63, 52], [92, 65, 54], [104, 67, 55.5], [116, 69, 57]]);
const capeAt = (th: number) => 96 + 12 * Math.cos((th * Math.PI) / 180) ** 2 * (Math.cos((th * Math.PI) / 180) > 0 ? 1 : 0.4) + 3 * Math.cos((6 * th * Math.PI) / 180);
const HOOD = new Lathe([[-63.4, 0, 0], [-59.8, 23.8, 24.6, 0, -2], [-48.4, 43.1, 44.9, 0, -2], [-29.9, 53.7, 53.7, 0, -2], [0, 55.4, 52.8, 0, -2], [22.9, 52.8, 49.3, 0, -1], [38.7, 46.6, 43.1], [49.3, 40.5, 37.8], [56.3, 36.1, 34.3], [61.6, 30.8, 29], [65.1, 22.9, 22]]);
const OPEN = oval(2, 4, 47, 47, 80), RIM = OPEN.map(([x, y]) => [(Math.asin(Math.max(-1, Math.min(1, x / HOOD.at(y).a))) * 180) / Math.PI, y] as P2);
/** The doppa: four soft sides, tilted well over to one side, white badam (almond) on black, a gold band. */
const DOPPA = new Lathe(([[-104, 0.5, 0.5], [-103, 11, 10.5], [-100, 25, 24], [-95, 37, 35.5], [-86, 44, 42], [-73, 45.5, 43.5], [-60, 44.5, 42.5]] as [number, number, number][]).map(([y, a, b]) => [y, a, b, 7 - (y + 60) * 0.2, 2] as [number, number, number, number, number]));
function doppa(v: View) {
  // (on each side a calm flower of four almonds round a gold dot)
  const D = DOPPA, face = (t: number) => D.face(t, -76, v) > 0.15;
  let over = '';
  const PET: P2[] = [[0, 0], [2.6, -3], [3, -7], [0, -11], [-3, -7], [-2.6, -3]];
  const rot = (a: number) => PET.map(([x, y]): P2 => { const c = Math.cos(a), q = Math.sin(a); return [x * c - y * q, x * q + y * c]; });
  for (const t of [-90, 0, 90, 180]) if (face(t)) { for (const a of [0, 90, 180, 270]) over += fill(D.decal(t, -78, rot((a * Math.PI) / 180).map(([x, y]) => [x * 1.05, y * 0.9] as P2), v), WHITE); over += fill(D.decal(t, -78, [[0, -2.2], [2, 0], [0, 2.2], [-2, 0]], v), GOLD); }
  for (const t of [-45, 45, 135, -135]) over += line(D.line([[t, -66], [t, -86], [t * 0.8, -95], [0, -100]], v), WHITE, 1.6);
  const band = D.patch([[-180, -60], [180, -60], [180, -67], [-180, -67]], v);
  over += line(D.ring(() => -84, v), GOLD, 1.6);
  return mass([D.outline(v)], CAP, { dx: -4, dy: -3, hi: 0.6, over }) + mass([band], { c: GOLD, sh: '#A8741A', op: 0.45 }, { dx: -2, dy: -2 }) + line(D.ring(() => -63.5, v), '#FFE9A8', 1.2);
}

const STANCE: Stance<SuitPose> = { deg: DEG, pose: {
  still: true, xp: 'happy', post: { hip: 3, chest: -4, hips: 0, shoulders: 0.04 },
  arms: [{ s: [-36, 84, 0], e: [-54, 120, -4], h: [-62, 152, 6] }, { s: [36, 84, 0], e: [55, 120, 6], h: [64, 152, 10] }],
  legs: [[[-14, 138, 0], [-14, 168, 6], [-14, 199, 10]], [[14, 138, 0], [15, 168, 4], [16, 199, 2]]], feet: [{ yaw: 14 }, { yaw: 6 }],
  head: { turn: 10, tilt: -4, gaze: [0, 0] },
} };

/** 1, proud: the skirt held out wide on both sides, chin up, one foot forward. */
const PROUD: Pose = { hemL: 0, hemR: 0, w0: 10, w1: -10, s0: 2, s1: 2, a0: 150, b0: 120, u0: 36, f0: 30, a1: 30, b1: 60, u1: 36, f1: 30, roll: -22, bend: -8, bend2: -8, twist: -8, flare: 0.1, hy: -14, hr: 6, hp: 14, heel0: 0, heel1: 40, x0: -20, x1: 14, y0: 0, y1: -10, px: -6, py: -10, tall: 1.07};
/** 2, the empty front: two fingers lift the skirt a little at each side, chin on her chest, looking down at it. */
const LOOK: Pose = { hemL: 1, hemR: 0, w0: 24, w1: 30, s0: 6, s1: 6, a0: 140, b0: 110, u0: 34, f0: 28, a1: 18, b1: 78, u1: 34, f1: 26, roll: -10, bend: 24, bend2: 16, twist: 6, flare: 0.1, hy: 8, hr: -8, hp: -16, heel0: 34, heel1: 0, x0: -20, x1: 12, y0: 0, y1: 0, px: 6, py: 14, tall: 0.96, brow: -1 };
/** 4, the whirl: a wide bell, arms out, up on her toes; the head turned back towards us so the scarf never cuts the far eye. */
const WHIRL: Pose = { hemL: 0, hemR: 0, w0: 0, w1: 0, s0: 0, s1: 0, a0: 178, b0: 190, u0: 38, f0: 32, a1: 2, b1: -10, u1: 38, f1: 32, roll: -22, bend: -8, bend2: -6, twist: 14, flare: 0.85, hy: 11, hr: -10, hp: 2, heel0: 44, heel1: 46, x0: -18, x1: 26, y0: 0, y1: -34, px: 0, py: -24, tall: 1.1};
/** 5, coaxing: a slight crouch, trunk upright, turned to the side, an open palm held out beside the skirt; the other hand behind her. */
const COAX: Pose = { hemL: 0, hemR: 0, w0: -10, w1: 0, s0: 0, s1: 0, a0: 150, b0: 165, u0: 40, f0: 34, a1: 18, b1: 55, u1: 30, f1: 24, roll: -18, bend: 26, bend2: 14, twist: 0, flare: 0.15, hy: -16, hr: 14, hp: -18, heel0: 0, heel1: 20, x0: -22, x1: 12, y0: 0, y1: 0, px: -12, py: 18, tall: 1 };
/** Holding her breath: the same, the palm a touch higher and closer, chin a little up. */
const TURN: Pose = { ...PROUD, twist: 34, hy: 20, roll: -8, flare: 0.9, a0: 160, b0: 150, a1: 20, b1: 40, heel0: 30, heel1: 0, y1: 0, x0: -16, x1: 18, py: -4 };
const SHOCK: Pose = { ...PROUD, flare: 0, a0: 160, b0: 232, a1: 8, b1: -75, w0: 0, w1: 0, u0: 38, f0: 32, u1: 38, f1: 32, py: -22, y0: -18, y1: -18, heel0: 30, heel1: 30, roll: 0, bend: -10, bend2: -6, twist: 0, hy: 0, hp: -6, hr: 0, x0: -18, x1: 18, tall: 1.08 };
const COAX2: Pose = { ...COAX, py: 23, bend: 30, w0: 4, hp: -22, x0: -26, x1: 14 };
const COAX3: Pose = { ...COAX, py: 28, bend: 34, bend2: 18, w0: -16, hp: -24, a0: 152, b0: 170, x0: -28, x1: 16 };
const TOES: Pose = { ...COAX, py: -4, heel0: 48, heel1: 48, tall: 1.04, bend: 10, bend2: 6, a0: 158, b0: 172, hp: -14 };
const LIFT: Pose = { ...COAX, py: -10, a0: 222, b0: 262, w0: -30, u0: 40, f0: 34, bend: -14, bend2: -12, roll: -6, hp: -22, hy: -10, x0: -22, x1: 20, y1: -26, heel0: 36, heel1: 40, tall: 1.08, flare: 0.15};
const HUSH: Pose = { ...COAX, a0: 178, b0: 250, w0: -40, hp: 8, hy: -30, py: CR - 1, u0: 34, f0: 30, roll: -16, heel0: 40, heel1: 40};
/** Admiring: the skirt held out lightly in loose fingers, chin down, smiling at her almonds; and the same swayed to the other side. */
const ADMIRE: Pose = { ...PROUD, hemL: 0, hemR: 0, flare: 0.2, a0: 146, b0: 112, a1: 34, b1: 68, w0: 16, w1: -16, hp: -18, hy: -8, hr: 4, py: -2, heel1: 14, x1: -6, brow: 0 };
const SWAY: Pose = { ...ADMIRE, roll: 5, twist: -5, hr: 0, hy: -2, a0: 150, b0: 116, a1: 30, b1: 64, heel1: 6, heel0: 8 };
/** She looks left, then right, the cloth still lifted. */
const LOOKL: Pose = { ...LOOK, hy: -14, hr: -4, hp: -20, twist: -4 }, LOOKR: Pose = { ...LOOK, hy: 26, hr: -10, hp: -20, twist: 12 };
/** Pretending not to look: upright, chin up and turned away, arms down at her sides, a little up on her toes. */
const AWAY: Pose = { ...PROUD, hemL: 0, hemR: 0, flare: 0.1, w0: 0, w1: 0, hy: 28, hr: 10, hp: 18, heel0: 46, heel1: 40, x1: 10, py: -14, roll: -12, bend: -10, bend2: -6, twist: 10, x0: -12, y1: 0, a0: 175, b0: 292, a1: 50, b1: 70, tall: 1.08, px: 8, y0: -24, u0: 40, f0: 30, u1: 40, f1: 30};
/** Before the jump: a small crouch, arms swinging down and back. */
const PEEK: Pose = { ...AWAY, hy: 2, hr: 6, hp: 6, a0: 105, b0: 280, w0: 0, u0: 36, f0: 30 };

const ANTIC: Pose = { ...WHIRL, a0: 140, b0: 132, a1: 40, b1: 48, flare: 0.3, py: 12, y1: 0, heel0: 0, heel1: 0, tall: 0.95, hy: 0, hp: -6 };
/** Down again after the jump, arms still out, the bell settling. */
const LAND: Pose = { ...WHIRL, a0: 168, b0: 176, a1: 12, b1: 4, py: 4, y1: 0, heel0: 0, heel1: 0, flare: 0.35, tall: 0.99 };
const LOOP = 10.8;
/** The yellow one's visit (seconds): off the skirt onto her cuff, to her palm, the sniff, up the sleeve, down, back onto the skirt. */
const Y = { jump: 7.5, cuff: 7.76, palm: 7.98, up: 8.78, elbow: 9.0, down: 9.2, off: 9.44 };
const STAND_UP = 9.46;
const LVL = -0.8;
/** Her opening is one frame: she is admiring the pattern from the first frame on, and the loop comes back to it. */
const KO = 0.02;
const beats: Move[] = [{ at: -KO, in: 0.01, feel: 'snap', to: ADMIRE }, { at: 0, in: 0.3, feel: 'soft', to: ADMIRE }, { at: 0.42, in: 0.5, feel: 'soft', to: SWAY }, { at: 0.9, in: 0.3, feel: 'soft', to: TURN }, { at: 1.45, in: 0.26, feel: 'snap', to: PROUD },
  { at: 2.4, in: 0.12, feel: 'snap', to: SHOCK }, { at: 2.78, in: 0.2, feel: 'soft', to: LOOK }, { at: 3.05, in: 0.18, feel: 'soft', to: LOOKL }, { at: 3.32, in: 0.2, feel: 'soft', to: LOOKR },
  { at: 3.55, in: 0.32, feel: 'soft', to: AWAY }, { at: 4.0, in: 0.26, feel: 'soft', to: PEEK }, { at: 4.98, in: 0.18, feel: 'soft', to: ANTIC }, { at: 5.16, in: 0.16, feel: 'snap', to: WHIRL },
  { at: 5.62, in: 0.22, feel: 'soft', to: LAND }, { at: 5.98, in: 0.4, feel: 'soft', to: COAX }, { at: 6.62, in: 0.24, feel: 'soft', to: COAX2 }, { at: 7.05, in: 0.24, feel: 'soft', to: COAX3 }, { at: Y.jump + 0.04, in: 0.2, feel: 'snap', to: TOES }, { at: Y.palm + 0.3, in: 0.4, feel: 'soft', to: LIFT }, { at: Y.down, in: 0.22, feel: 'soft', to: COAX },
  { at: STAND_UP, in: 0.5, feel: 'soft', to: SWAY }, { at: 10.1, in: 0.5, feel: 'soft', to: ADMIRE }].map((m) => ({ ...m, at: m.at + KO }) as Move);
/** The five almonds: their place on the front of the bell (round from the front, height), length, width, bold. The bell faces
 *  us at about round -15; it is seen from about -105 to +75. */
const ALM: [number, number, number, number, number][] = [[-16, 170, 60, 38, 1], [12, 136, 48, 30, 0], [-48, 136, 48, 30, 0], [30, 180, 50, 30, 0], [-66, 176, 46, 28, 0]];
const MID = -15, LEFT = -125, RIGHT = 95, SCARF = 86;
/** Each almond's way, [time, round, height, how]: between two places it hops (crouch, a stretched hop, a squash on landing),
 *  or with how 1 it skids; standing still whenever she looks. Past about 90 round from the middle it has slipped round her side. */
type Way = [number, number, number, number?];
const WAY: Way[][] = [
  [[0, -16, 170], [1.5, -16, 170], [1.98, LEFT, 156], [3.85, LEFT, 150], [4.25, -16, 170], [5.22, -16, 170], [5.48, LEFT, 152], [6.6, LEFT, 140], [6.92, -66, 136], [7.18, -66, 136], [7.36, -80, 142], [Y.jump, -80, 142], [Y.off, -34, 160], [9.66, -34, 160], [9.92, -16, 170], [LOOP, -16, 170]],
  [[0, 12, 136], [1.25, 12, 136], [1.7, RIGHT, 134], [4.1, RIGHT, 134], [4.5, 12, 136], [5.24, 12, 136], [5.5, RIGHT, 130], [9.8, RIGHT, 130], [10.16, 12, 136], [LOOP, 12, 136]],
  [[0, -48, 136], [1.1, -48, 136], [1.55, LEFT, 134], [4.35, LEFT, 134], [4.72, -48, 136], [5.2, -48, 136], [5.44, LEFT, 128], [9.7, LEFT, 128], [10.04, -48, 136], [LOOP, -48, 136]],
  [[0, 30, 180], [1.36, 30, 180], [1.8, RIGHT, 176], [4.55, RIGHT, 176], [4.95, 30, 180], [5.26, 30, 180], [5.44, 50, 148, 1], [5.86, 50, 148], [6.06, RIGHT - 18, 150], [10.0, RIGHT - 18, 150], [10.34, 30, 180], [LOOP, 30, 180]],
  [[0, -66, 176], [1.42, -66, 176], [1.84, LEFT, 172], [4.62, LEFT, 172], [4.92, -66, 176], [5.25, -66, 176], [5.46, -30, SCARF], [9.86, -30, SCARF], [10.24, -66, 176], [LOOP, -66, 176]],
];
/** Where an almond is at `t`: round, height, lift off the cloth (picture units), and its squash [x, y]. */
function almAt(k: number, t: number): { r: number; y: number; up: number; sx: number; sy: number } {
  const W = WAY[k]; let j = 0; while (j < W.length - 2 && t >= W[j + 1][0]) j++;
  const [t0, r0, y0] = W[j], [t1, r1, y1, how] = W[j + 1];
  if ((r0 === r1 && y0 === y1) || t <= t0) return { r: r0, y: y0, up: 0, sx: 1, sy: 1 };
  if (t >= t1) return { r: r1, y: y1, up: 0, sx: 1, sy: 1 };
  if (how === 1) { const u = (t - t0) / (t1 - t0), a = 1 - (1 - u) ** 3, sq = (1 - u) * 0.9; return { r: r0 + (r1 - r0) * a, y: y0 + (y1 - y0) * a, up: 0, sx: 1 + 0.2 * sq, sy: 1 - 0.18 * sq }; }
  // (hops of about 26 round each; the bold one jumps higher; fast ones in fright stretch more)
  const dist = Math.hypot(r1 - r0, (y1 - y0) * 0.6), n = Math.max(1, Math.round(dist / 26)), dur = (t1 - t0) / n, h = Math.floor((t - t0) / dur), u = (t - t0 - h * dur) / dur;
  const fright = dur < 0.11, high = (k === 0 ? 9 : 6) * (fright ? 1.3 : 1);
  const a = (h + (u < 0.22 ? 0 : u > 0.78 ? 1 : soft((u - 0.22) / 0.56))) / n;
  let sx = 1, sy = 1, up = 0;
  if (u < 0.22) { const c = Math.sin((u / 0.22) * Math.PI * 0.5); sx = 1 + 0.18 * c; sy = 1 - 0.2 * c; }
  else if (u <= 0.78) { const w = (u - 0.22) / 0.56; up = high * Math.sin(w * Math.PI); const st = Math.sin(w * Math.PI); sx = 1 - (fright ? 0.2 : 0.13) * st; sy = 1 + (fright ? 0.28 : 0.18) * st; if (w < 0.15) { sx += 0.18 * (1 - w / 0.15); sy -= 0.2 * (1 - w / 0.15); } }
  else { const c = Math.sin(((u - 0.78) / 0.22) * Math.PI); sx = 1 + 0.16 * c; sy = 1 - 0.18 * c; }
  return { r: r0 + (r1 - r0) * a, y: y0 + (y1 - y0) * a, up, sx, sy };
}

/** The turned (back) picture: the skirt held out wide, one foot crossed in front of the other, looking back over her shoulder. */
const TURNED = { post: { hip: 12, chest: -10, hips: -0.06, shoulders: 0.1 }, arms: [{ s: [-36, 84, 0], e: [-58, 112, 6], h: [-80, 136, 10] }, { s: [36, 84, 0], e: [58, 112, 6], h: [80, 136, 10] }], legs: [[[-8, 138, 0], [-16, 168, 4], [-30, 199, 8]], [[16, 138, 0], [10, 168, 0], [2, 199, -4]]], head: { turn: -123, tilt: 4, gaze: [-0.7, 0.1] } };

/** Her own brows, drawn where the app's brows sit (so they follow any turn of the head): fine dark-brown crescents, shorter than
 *  the app's, a clear gap over the nose. `mb` in the face: for the brow on the picture's left and right, [up, inner end higher, round]. */
type MB = [number, number, number];
function ownBrows(svg: string, mb: [MB, MB] = [[0, 0, 0.5], [0, 0, 0.5]]): string {
  const found: { d: string; tr: string; cx: number; cy: number; w: number }[] = [];
  const re = /<path d="([^"]*)" fill="#(?:22160F|3A2019)"( transform="[^"]*")?\/>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(svg))) {
    const xs: number[] = [], ys: number[] = [];
    for (const [, c, a] of m[1].matchAll(/([MLQCAZ])([^MLQCAZ]*)/gi)) {
      const v = (a.match(/-?\d*\.?\d+(?:e-?\d+)?/g) ?? []).map(Number), step = { M: 2, L: 2, Q: 4, C: 6, A: 7 }[c.toUpperCase() as 'M'] ?? 0;
      for (let i = step; step && i <= v.length; i += step) { xs.push(v[i - 2]); ys.push(v[i - 1]); }
    }
    if (xs.length) found.push({ d: m[1], tr: m[2] ?? '', cx: (Math.min(...xs) + Math.max(...xs)) / 2, cy: (Math.min(...ys) + Math.max(...ys)) / 2, w: Math.max(...xs) - Math.min(...xs) });
  }
  if (!found.length) return svg;
  // (the lashes share the brows' colour: the brow on each side is the highest one there)
  const mid = found.reduce((a, q) => a + q.cx, 0) / found.length;
  const pick = [found.filter((q) => q.cx < mid), found.filter((q) => q.cx >= mid)].map((g) => g.sort((a, b) => a.cy - b.cy)[0]).filter((q) => q && q.w > 6);
  const art = new Map(pick.map((q) => {
    const left = q.cx < mid, [up, tilt, round] = mb[left ? 0 : 1], s = left ? 1 : -1; // (s: towards the nose)
    const L = q.w * 0.78, xo = q.cx - (s * L) / 2, xi = q.cx + (s * L) / 2, yo = q.cy - up + tilt * 0.35, yi = q.cy - up - tilt * 0.65;
    const top = -(2.2 + round * 3.4), th = 2.5, xm = (xo + xi) / 2, ym = (yo + yi) / 2;
    const d = `M${n(xo)},${n(yo)} Q${n(xm)},${n(ym + top * 2 - th)} ${n(xi)},${n(yi)} Q${n(xm)},${n(ym + top * 2 + th * 0.9)} ${n(xo)},${n(yo)}Z`;
    return [q.d, `<g${q.tr}><path d="${d}" fill="#5A3826" stroke="#5A3826" stroke-width="0.8" stroke-linejoin="round"/></g>`] as const;
  }));
  // (in place: each brow stays in its own side's group, under that side's warp)
  return svg.replace(re, (all, d: string) => art.get(d) ?? all);
}
/** Pupils slid inside their whites (the turned head keeps them where its turn puts them): `eye` in the face, units. */
function lookTo(svg: string, eye?: P2): string {
  if (!eye) return svg;
  return svg.replace(/class="fg-pu"( transform="translate\(([-\d.]+) ([-\d.]+)\)")?/g, (_m, _t, x = '0', y = '0') => `class="fg-pu" transform="translate(${n(+x + eye[0])} ${n(+y + eye[1])})"`);
}
/** The bold almond drawn flat, centred on 0,0 (length 52, width 32): four broad steps down each side, a soft point at both ends. */
function flatAlmond(h = 52, w = 32): string {
  const ring = (s: number): string => { const R: P2[] = [], L: P2[] = [], m = 4, H = (h / 2) * (0.35 + 0.65 * s); for (let q = 0; q < m; q++) { const hw = (w / 2) * s * Math.pow(Math.sin(Math.PI * (q + 0.5) / m), 0.6), ya = -H + (q / m) * 2 * H, yb = -H + ((q + 1) / m) * 2 * H; R.push([hw, ya + (q ? 0 : H * 0.18)], [hw, yb - (q === m - 1 ? H * 0.18 : 0)]); L.push([-hw, ya + (q ? 0 : H * 0.18)], [-hw, yb - (q === m - 1 ? H * 0.18 : 0)]); } return 'M' + [[0, -H], ...R, [0, H], ...L.reverse()].map(([x, y]) => `${n(x)},${n(y)}`).join(' L') + 'Z'; };
  // (its pivot is at its feet: it stands on things, with a small contact shadow under it)
  return `<ellipse cx="0" cy="1" rx="${w * 0.42}" ry="3.2" fill="#7A3A2A" fill-opacity=".32"/><g transform="translate(0 ${-h / 2})"><path d="${ring(1)}" fill="${SUN}" stroke="#B07A1A" stroke-width="1.2" stroke-linejoin="round"/><path d="${ring(0.62)}" fill="${WHITE}"/><path d="${ring(0.3)}" fill="#E0287A"/></g>`;
}
let turnedBack = false;
export const uyghur6: Costume = {
  id: 'uyghur6', who: { body: 1, skin: SKIN_I, hair: 0, beard: 0 }, stance: STANCE, heads: [0, 30], swaps: [15],
  film: { bg: '8FE3C6', at: [0, 40], high: 470 },
  spin: { n: 9, face: 'call', hands: ['fist', 'fist'], pose: TURNED as never },
  body(f, F, k) {
    const v = F.view, B = DRESS, shade = headShade(f, v, F.pose, 2, 10), legs = F.pose.legs, back = v.c < 0; turnedBack = back;
    const foot = (i: 0 | 1) => {
      const a = legs[i][2], yaw = ((i ? 1 : -1) * (F.pose.feet?.[i].yaw ?? 8) * Math.PI) / 180, c = Math.cos(yaw), q = Math.sin(yaw), Pp = (x: number, y: number, z: number): P3 => [a[0] + x * c + z * q, y, a[2] + 3 - x * q + z * c], yd = (yaw * 180) / Math.PI;
      return mass([new Egg(Pp(0, 211, 16), [13.5, 4.5, 24], 0, yd).outline(v)], SOLE) + mass([new Egg(Pp(0, 207, 20), [12, 6, 18], -3, yd).outline(v)], FOOT, { dx: -2, dy: -2 });
    };
    const L = [0, 1].map((i) => legOf(i ? 1 : -1, legs[i][2]));
    const leg = (i: 0 | 1): Piece => ({ name: `leg${i}`, svg: mass([L[i].outline(v)], LOZIM, { dx: -6, dy: -3, cast: [L[i].fold([[-30, 170], [-20, 188]], v, 4), L[i].fold([[30, 172], [24, 188]], v, 4)] }), on: F.bag(i), deep: deepLathe(L[i], v), cell: 7 });
    const boot = (i: 0 | 1) => { const a = legs[i][2], cx = a[0] + (i ? 2 : -2), Bt = new Lathe([[186, 12.5, 13.5, cx, a[2]], [196, 11.5, 12.5, cx, a[2]], [206, 11, 12, cx, a[2]]]); return mass([Bt.outline(v)], FOOT, { dx: -3, dy: -2 }) + line(Bt.ring(() => 188.5, v), GOLD, 2.2); };
    const make = (B: Short, hemAt: (th: number) => number, HEM: number, dx = -14) => {
      const bodyD = B.outline(v, 48, hemAt);
      // ---- the atlas bell: deep folds from under the vest to the dips of a soft hem, the inside showing in the dips
      const inside = `<ellipse cx="${n(v.x([0, 0, 0]))}" cy="${n(YM(HEM) - 1)}" rx="${n(B.at(HEM).a * 0.84)}" ry="4" fill="${ATLAS.sh}"/><ellipse cx="${n(v.x([0, 0, 0]))}" cy="${n(YM(HEM))}" rx="${n(B.at(HEM).a * 0.84)}" ry="4" fill="none" stroke="${ATLAS.ink}" stroke-width="3"/>`;
      const FOLDS: [number, number][] = [[-70, -30], [-24, -10], [24, 10], [70, 30]];
      const folds = FOLDS.map(([t1, t0]) => B.fold([[t0, 90], [t0 + (t1 - t0) * 0.45, 142], [t1, hemAt(t1) - 1]], v, 10));
      const folds2 = [[-46, 160], [0, 166], [46, 160]].map(([t, y0]) => B.fold([[t, y0], [t, hemAt(t) - 1]], v, 5));
      // ---- the shy pattern: big woven ikat almonds (stepped, feathered edges); hiding, they stack up at the side seams, half round the fold
      const COOL = { o: TURQ, i: WHITE, c: DEEP }, BLUSH = { o: '#FF6F9C', i: WHITE, c: SUN };
      const almond = (t0: number, y0: number, h: number, w: number, col: typeof COOL): string => {
        // (a long woven almond: four broad steps down each side, a soft point at both ends)
        const ring = (s: number): P2[] => { const R: P2[] = [], L: P2[] = [], m = 4, H = (h / 2) * (0.35 + 0.65 * s); for (let q = 0; q < m; q++) { const u0 = q / m, u1 = (q + 1) / m, hw = (w / 2) * s * Math.pow(Math.sin(Math.PI * (q + 0.5) / m), 0.6), ya = y0 - H + u0 * 2 * H, yb = y0 - H + u1 * 2 * H; R.push([t0 + hw, ya + (q ? 0 : H * 0.18)], [t0 + hw, yb - (q === m - 1 ? H * 0.18 : 0)]); L.push([t0 - hw, ya + (q ? 0 : H * 0.18)], [t0 - hw, yb - (q === m - 1 ? H * 0.18 : 0)]); } return [[t0, y0 - H], ...R, [t0, y0 + H], ...L.reverse()]; };
        return fill(B.patch(ring(1), v), col.o) + fill(B.patch(ring(0.62), v), col.i) + fill(B.patch(ring(0.3), v), col.c);
      };
      const dia = (t0: number, y0: number) => fill(B.patch([[t0, y0 - 7], [t0 + 4.5, y0], [t0, y0 + 7], [t0 - 4.5, y0]], v), SUN);
      const BOLD = { o: SUN, i: WHITE, c: '#E0287A' };
      // (hiding: up to five pressed into the side seams at different heights, half round the fold, like children behind a curtain;
      //  from behind, one peeks in bolder than the rest: the one that comes back first)
      const stack = (side: number, last = 0) => {
        // (front: two slip round the sides, half seen; behind her back: three crept well onto the cloth, the bold one furthest)
        const P: [number, number, number][] = back ? (side < 0 ? [[160, 166, 0], [200, 104, 1]] : [[236, 150, 0]]) : (side < 0 ? [[58, 152, 0], [70, 108, 0]] : [[34, 148, 0], [42, 108, 0]]);
        return P.map(([t, y, b], q) => almond(side * t, y, q === P.length - 1 && last ? 84 + last : 84, 44, b ? BOLD : COOL)).join('');
      };
      const LAYS0 = [stack(-1) + stack(1), stack(1) + almond(-30, HEM - 54, 80, 48, BOLD), almond(-70, 150, 88, 50, COOL) + almond(-92, 130, 128, 40, COOL) + stack(1)];
      const LAYS = ['', '', '']; void LAYS0; // (the film: the almonds are their own pieces, below)
      // (a fist that gathers the skirt pulls a fold down from it)
      const gather = [1, -1].map((s) => B.fold([[s * 64, 128], [s * 58, 160], [s * 50, hemAt(s * 50) - 2]], v, 9)).join('');
      const dressArt = (lay: number) => mass([bodyD], ATLAS, { dx, dy: -5, cast: [shade, ...folds, ...folds2], over: LAYS[lay] + line(B.ring((th) => hemAt(th) - 4.5, v), GOLD, 3.4) });
      // (the folds are drawn over the almonds too, so the pattern lies in the cloth)
      const foldArt = fill(folds.join('') + folds2.join(''), ATLAS.sh, ' fill-opacity=".42"');
      return { inside, gather, dressArt, almond, BOLD, COOL, foldArt };
    };
    const STAND = make(DRESS, hemAt, HEM), LOW = make(CROUCH, hemAtC, HEM_C, -16);
    const flare = { by: 'flare', d: (_p: V3, x: number, y: number): V3 => { const s = soft((y - 90) / 110); return [x * 0.5 * s, -10 * s * s, 0]; } };
    // (a flared corner is rounded off: its last points are drawn in and up, so the hem never runs out into a string)
    const round = { by: 'flare', d: (p: V3, _x: number, y: number): V3 => { const X = p[0] * 0.985 + p[2] * 0.174, Z = -p[0] * 0.174 + p[2] * 0.985, c = soft((y - 150) / 50) * soft((Math.abs(X) - 60) / 40) * soft((50 - Math.abs(Z)) / 40 + 0.5); return [-Math.sign(X) * 24 * c * 0.985, -8 * c, -Math.sign(X) * 24 * c * 0.174]; } };
    const lag = { by: 'lag', d: (_p: V3, x: number, y: number): V3 => { const s = soft((y - YM(110)) / (90 * KS)); return [-10 * s * s, 0, 0]; } };
    const hemL = { by: 'hemL', d: (_p: V3, x: number, y: number): V3 => { const s = soft((y - YM(150)) / (55 * KS)), w = soft((-x - 10) / 80); return [10 * s * w, -26 * s * w * (0.6 + 0.4 * w), 0]; } };
    const hemR = { by: 'hemR', d: (_p: V3, x: number, y: number): V3 => { const s = soft((y - YM(150)) / (55 * KS)), w = soft((x - 10) / 80); return [-10 * s * w, -24 * s * w * (0.6 + 0.4 * w), 0]; } };
    // (whenever she sinks or leans, the hem is lifted where it would go through the floor; the crouched bell spreads down to it)
    const sink = { by: 'sink', d: (_p: V3, _x: number, y: number): V3 => [0, -soft((y - YM(110)) / (90 * KS)), 0] };
    const sinkL = { by: 'sinkL', d: (_p: V3, x: number, y: number): V3 => [0, -soft((y - YM(150)) / (55 * KS)) * soft((-x - 10) / 70), 0] };
    const sinkR = { by: 'sinkR', d: (_p: V3, x: number, y: number): V3 => [0, -soft((y - YM(150)) / (55 * KS)) * soft((x - 10) / 70), 0] };
    const cdrop = { by: 'cdrop', d: (_p: V3, _x: number, y: number): V3 => [0, soft((y - 100) / 74), 0] };
    // (the bell turned back against her lean: most at the hem, nothing at the top, so the hem stays level while she leans)
    const level = { by: 'lvl', d: (_p: V3, x: number, y: number): V3 => { const w = 0.78 * soft((y - 60) / 120); return [-(y - 60) * w, x * w, 0]; } };
    const MORPH = [k.breath(0.02), flare, round, hemL, hemR, lag, sink, sinkL, sinkR, level], MORPHC = [...MORPH, cdrop];
    // ---- the short velvet vest, open at the front, a gold braid on its edges
    const front = 24, panel = (s: 1 | -1) => VEST.patch([[s * front, 54], [s * (front + 2), 87], [s * 181, 87], [s * 181, 54]], v);
    const braid = [1, -1].map((s) => line(VEST.line([[s * front, 56], [s * (front + 2), 87]], v), GOLD, 4.5)).join('') + line(VEST.line(Array.from({ length: 30 }, (_, q): P2 => [-178 + q * (356 / 29), 86.5]), v), GOLD, 4);
    const vest = mass([panel(1), panel(-1)], VELVET, { dx: -7, dy: -4, cast: [shade] }) + braid;
    // ---- the white silk scarf over her shoulders: three soft folds, a wavy hem with a gold border
    const C = CAPE, capeD = C.outline(v, 44, capeAt);
    const cfolds = [[-30, -46], [0, 2], [30, 46]].map(([t0, t1]) => C.fold([[t0 * 0.5, 50], [t0, 66], [t1, capeAt(t1) - 2]], v, 6));
    const cedge = C.patch([...Array.from({ length: 37 }, (_, q): P2 => [-180 + q * 10, capeAt(-180 + q * 10) - 7]), ...Array.from({ length: 37 }, (_, q): P2 => [180 - q * 10, capeAt(180 - q * 10) + 1])], v);
    const cape = mass([capeD], SILK, { dx: -8, dy: -4, cast: cfolds, over: (cedge ? mass([cedge], GOLDT, { dx: -1, dy: -1 }) : '') });
    const capeFlare = { by: 'flare', d: (_p: V3, x: number, y: number): V3 => { const s = soft((y - 52) / 60); return [x * 0.3 * s, -6 * s * s, 0]; } };
    const capeLag = { by: 'lag', d: (_p: V3, _x: number, y: number): V3 => { const s = soft((y - 70) / 40); return [-6 * s * s, -2 * s, 0]; } };
    const cuff = (i: 0 | 1) => clothCuff(k, i, { tone: ATLAS, trim: GOLD, w: [13, 17], long: 11, back: 3 });
    const W: [number, number, number] = [14.5, 14.5, 15], far = F.far, near = F.near;
    // (the skirt gathered in each fist while she holds it out: a soft bunch of atlas, its gold-edged corner hanging out below the fist)
    const bunch = (i: 0 | 1): Piece => {
      const [hx, hy] = (STANCE.pose.arms[i] as { h: number[] }).h, f0 = ((i ? 90 : -58) * Math.PI) / 180, cf = Math.cos(f0), sf = Math.sin(f0), push = i ? 9 : 10; // (hand 1: drawn towards the body, so it hangs once the arm is out)
      const P = (x0: number, y0: number): string => { const x = x0 * 1.5, y = y0 * 1.5, X = x * cf - y * sf, Y = x * sf + y * cf + push; return `${n(hx + X)},${n(hy + Y)}`; };
      // (the skirt's own corner: one line out of the fist, a soft rounded hem with the skirt's smooth gold border, one fold)
      const d = `M${P(-6, -2)} Q${P(-11, 9)} ${P(-12, 21)} Q${P(-1, 29)} ${P(12, 21)} Q${P(11, 9)} ${P(6, -2)}Z`;
      const fold = `M${P(1, 2)} Q${P(0, 13)} ${P(2, 24)}`;
      const edge = `M${P(-12, 21)} Q${P(-1, 29)} ${P(12, 21)}`;
      return { name: `bunch${i}`, svg: `<path d="${d}" fill="${ATLAS.c}" stroke="${ATLAS.ink}" stroke-width="1.7" stroke-linejoin="round"/><path d="${fold}" fill="none" stroke="${ATLAS.sh}" stroke-width="2.2" stroke-linecap="round" opacity=".45"/><path d="${edge}" fill="none" stroke="${GOLD}" stroke-width="3.4" stroke-linecap="round"/>`, on: `hand${i}`, cell: 40, placed: true, fade: 'bun', ...(i === far ? { deep: () => 100 } : {}) } as Piece;
    };
    const arm = (i: 0 | 1, sfx = '', when?: { by: string; is: number }, from?: number): Piece[] => {
      const hs = [...k.hand(i, { part: 'back', tone: HTONE }), ...(sfx === 'b' || back || i === 1 ? [] : [bunch(i) as never]), ...k.hand(i, { part: 'front', tone: HTONE })].map((h) => ({ ...h, name: h.name + sfx, when: when ? (h.when ? { ...h.when, and: when } : when) : h.when }));
      return [...hs, ...inkArm(k, i, W, ATLAS, { name: `ink${i}${sfx}`, when, from }), k.arm(i, W, ATLAS, { name: `${back && i === near ? 'sleeve' : 'arm'}${i}${sfx}`, when, from }), Object.assign(cuff(i) as object, { name: `cuff${i}${sfx}` }, when ? { when } : {}) as Piece, ...cuffLine(k, i, 12, ATLAS, { name: `end${i}${sfx}`, when })] as Piece[];
    };
    const dresses: Piece[] = (back ? [0] : [0, 1, 2]).map((l): Piece => ({ name: `dress${l}`, svg: STAND.dressArt(l), on: F.robe(0.25), deep: deepLathe(B.plain, v), cell: 8, morph: MORPH, when: back ? { by: 'cr', is: 0 } : { by: 'lay', is: l, and: { by: 'cr', is: 0 } } }));
    if (!back) dresses.push({ name: 'dressC', svg: LOW.dressArt(1), on: F.robe(1), deep: deepLathe(CROUCH.plain, v), cell: 8, morph: MORPHC, when: { by: 'cr', is: 1 } });
    return [
      ...k.floor({ rx: 92 }),
      ...(back ? [] : arm(near, 'b', { by: 'nb', is: 1 })),
      ...arm(far, 'f', { by: far ? 'hg' : 'hf', is: 0 }),
      { name: 'inside', svg: STAND.inside, on: F.robe(0.25), cell: 8, placed: true, morph: [flare, round, hemL, hemR, lag, sink, sinkL, sinkR, level], when: { by: 'cr', is: 0 } },
      { name: 'insideC', svg: LOW.inside, on: F.robe(1), cell: 8, placed: true, morph: [flare, round, hemL, hemR, lag, sink, sinkL, sinkR, cdrop], when: { by: 'cr', is: 1 } },
      leg(far), k.foot(far, boot(far) + foot(far)), leg(near), k.foot(near, boot(near) + foot(near)),
      { name: 'neck', svg: fill(new Lathe([[40, 18, 18], [60, 20, 19]]).outline(v), SKIN.c), on: 'neck', cell: 40 },
      ...dresses,
      { name: 'gather', svg: fill(STAND.gather, ATLAS.sh, ' fill-opacity=".7"'), on: F.robe(0.25), deep: (x: number, y: number) => deepLathe(B.plain, v)(x, y) + 0.5, cell: 8, morph: MORPH, fade: 'gath' },
      ...ALM.map(([t0, y0, h, w, b], k): Piece => ({ name: `alm${k}`, svg: STAND.almond(t0, y0, h, w, b ? STAND.BOLD : STAND.COOL), on: `alm${k}`, placed: true, cell: 12, deep: (x: number, y: number) => deepLathe(B.plain, v)(x, y) + 0.7, when: k ? { by: 'cr', is: 0 } : { by: 'cr', is: 0, and: { by: 'yA', is: 0 } } })),
      ...ALM.map(([t0, y0, h, w, b], k): Piece => ({ name: `almC${k}`, svg: STAND.almond(t0, y0, h, w, b ? STAND.BOLD : STAND.COOL), on: `alm${k}`, placed: true, cell: 12, deep: (x: number, y: number) => deepLathe(CROUCH.plain, v)(x, y) + 0.7, when: k ? { by: 'cr', is: 1 } : { by: 'cr', is: 1, and: { by: 'yA', is: 0 } } })),
      { name: 'afold', svg: STAND.foldArt, on: F.robe(0.25), deep: (x: number, y: number) => deepLathe(B.plain, v)(x, y) + 0.8, cell: 8, morph: MORPH, when: { by: 'cr', is: 0 } },
      { name: 'afoldC', svg: LOW.foldArt, on: F.robe(1), deep: (x: number, y: number) => deepLathe(CROUCH.plain, v)(x, y) + 0.8, cell: 8, morph: MORPHC, when: { by: 'cr', is: 1 } },
      { name: 'vest', svg: vest, on: (p: V3) => F.trunk(p[1]), deep: (x: number, y: number) => deepLathe(VEST, v)(x, y) + 1, cell: 8 },
      ...(back ? arm(near) : arm(near, '', { by: 'nb', is: 0, and: { by: near ? 'hg' : 'hf', is: 0 } } as never)),
      // (the bold one off the cloth, on her cuff and sleeve: the same woven almond, flat, listed after her arm so it is in front)
      { name: 'cape', svg: cape, on: F.robe(0.25), deep: back ? (x: number, y: number) => deepLathe(C, v)(x, y) + 6 : deepLathe(C, v), cell: 8, morph: [k.breath(0.02), capeFlare, capeLag] },
      HEAD,
      { name: 'almA', svg: flatAlmond(), on: 'almA', placed: true, cell: 6, deep: () => 0, when: { by: 'yA', is: 1 } },
      // (a hand up at her face, over the hood: the brow shade while she looks, a finger on her cheek as she peeks)
      ...(back ? [] : [...arm(0, 'h', { by: 'hf', is: 1 }, 0.55), ...arm(1, 'g', { by: 'hg', is: 1 }, 0.55)]),
    ];
  },
  own(F) { return { cap: { on: 'head', at: F.inHead([0, -70, 0])[0] }, almA: { on: 'pelvis', at: [0, 0, 0] as V3 }, ...Object.fromEntries(ALM.map(([t0, y0], k) => [`alm${k}`, { on: 'pelvis', at: [...F.view.at(DRESS.pt(t0, y0)), 0] as V3 }])) }; },
  head(f, v) {
    const hole = HOOD.patch(RIM, v), cloth = HOOD.outline(v), shows = v.c > -0.3, D = `<g transform="scale(0.88)">${doppa(v)}</g>`;
    const under = `<g opacity=".24"><path fill-rule="evenodd" d="M-200,-200H200V200H-200Z${shift(hole, 3, 6)}" fill="#6A5A8A"/></g>`;
    const folds = [[[-66, -14], [-64, 18], [-48, 44], [-20, 58]], [[64, 26], [48, 44], [28, 56]], [[150, -14], [156, 20], [150, 54]]].map((q) => HOOD.fold(q as P2[], v, 6));
    const edge = HOOD.patch([...RIM, ...RIM.map(([t, y]) => [t * 1.1, y * 1.07 + 1] as P2).reverse()], v), inner = HOOD.patch([...RIM, ...RIM.map(([t, y]) => [t * 0.93, y * 0.95 + 1.5] as P2).reverse()], v);
    return [
      { name: 'bib', svg: !shows ? '' : (() => {
        // (it fills under the chin, cut to the scarf's own width there, so it never shows beside the chin when she turns)
        const c = v.x(HOOD.pt(0, 46)), xs = Array.from({ length: 37 }, (_, q) => v.at(HOOD.pt(-180 + q * 10, 70))[0]), x0 = Math.min(...xs) + 4, x1 = Math.max(...xs) - 4;
        return `<clipPath id="ubib"><rect x="${n(x0)}" y="20" width="${n(x1 - x0)}" height="80"/></clipPath><ellipse cx="${n(c)}" cy="58" rx="40" ry="26" fill="${SILK.c}" clip-path="url(#ubib)"/>`;
      })(), deep: () => 19, on: 'head' },
      { name: 'well', svg: fill(curve(RIM.map(([t, y]) => v.at(HOOD.pt(t * 1.1, y * 1.1 + 2))), true), '#F1EBF2') + fill(curve(RIM.map(([t, y]) => v.at(HOOD.pt(t * 0.8, y * 0.8 + 4))), true), '#E2D8E6'), deep: () => 20, on: 'head' },
      { name: 'face', svg: (q) => `<g transform="translate(${n(v.s * 5)} 0)">${inside(HEAD_D, lookTo(ownBrows(bareFace(f, v, q, under), (q as { mb?: [MB, MB] }).mb), (q as { eye?: P2 }).eye))}</g>`, deep: bareDeep(v), on: 'head', cell: 9 },
      { name: 'under', svg: shows && inner ? fill(inner, '#FFFFFF') + `<path d="${curve(RIM.map(([t, y]) => { const p = HOOD.pt(t * 0.96, y * 0.975 + 1); return v.at(p); }), true)}" fill="none" stroke="#C9BEDB" stroke-width="1.4"/>` : '', deep: (x: number, y: number) => deepLathe(HOOD, v)(x, Math.max(y, -58)) - 0.5, on: 'head', cell: 9 },
      { name: 'hood', svg: mass([cloth], SILK, { dx: -9, dy: -7, cut: shows ? hole : undefined, cast: folds, over: (shows && edge ? mass([edge], GOLDT, { dx: -2, dy: -2 }) : '') + (shows ? `<path d="${curve(RIM.map(([t, y]) => { const p = HOOD.pt(t, y); return v.at(p); }), true)}" fill="none" stroke="${SILK.ink}" stroke-width="2.4"/>` : '') }), deep: (x: number, y: number) => deepLathe(HOOD, v)(x, Math.max(y, -58)), on: 'head', cell: 9 },
      { name: 'doppa', svg: D, deep: (x: number, y: number) => deepLathe(DOPPA, v)(x / 0.88, y / 0.88) + 1, on: 'cap', cell: 12 },
    ];
  },
  play: {
    open: KO, loop: LOOP, base: { flare: 0, hemL: 0, hemR: 0, lay: 0, nb: 0, gath: 0, cr: 0, bun: 0, lvl: 0, hf: 0, hg: 0, sink: 0, sinkL: 0, sinkR: 0, cdrop: 0, yA: 0 }, beats,
    faces: {
      admire: { xp: 'happy', gaze: [0, 1], eye: [0, 7], mb: [[3, 0, 0.8], [3, 0, 0.8]], act: { mouth: 'smile', low: [0.5, 0.5], smooth: true } } as Face,
      proud: { xp: 'happy', gaze: [0.2, -0.3], mb: [[1, 0, 0.6], [1, 0, 0.6]], act: { mouth: 'smile', low: [0.5, 0.5], lids: { l: [0.35, 0.35], r: [0.35, 0.35], arch: 0.7 }, smooth: true } } as Face,
      look: { xp: 'think', gaze: [-0.4, 1], eye: [-3, 8], mb: [[6, 4.5, 0.3], [6, 4.5, 0.3]], act: { mouth: 'oh', low: [0, 0], smooth: true } } as Face,
      lookL: { xp: 'think', gaze: [-1, 0.5], eye: [-9, 4], mb: [[5, 3, 0.4], [5, 3, 0.4]], act: { mouth: 'oh', low: [0, 0], smooth: true } } as Face,
      lookR: { xp: 'think', gaze: [1, 0.5], eye: [9, 4], mb: [[5, 3, 0.4], [5, 3, 0.4]], act: { mouth: 'oh', low: [0, 0], smooth: true } } as Face,
      // (pretending: brows high, both eyes shut in clear arches, an innocent whistle; then one eye opens a crack, a pressed smile)
      pretend: { xp: 'happy', gaze: [0.5, -0.5], mb: [[4, 0, 1], [4, 0, 1]], act: { mouth: 'blow', low: [0, 0], lids: { l: [1, 1], r: [1, 1], arch: 1, shut: true }, smooth: true } } as Face,
      crack: { xp: 'happy', gaze: [-0.2, 0.1], mb: [[3, 0, 0.9], [1, -1, 0.6]], act: { mouth: 'side', low: [0.4, 0.6], lids: { l: [0.2, 0.2], r: [0.45, 0.45], arch: 0.6 }, smooth: true } } as Face,
      call: { xp: 'happy', mb: [[3, 1.5, 0.9], [3, 1.5, 0.9]], gaze: [-0.6, 0.2], act: { mouth: 'grin', low: [0.6, 0.6], smooth: true } } as Face,
      whirl: { xp: 'happy', mb: [[2, 1, 0.7], [2, 1, 0.7]], gaze: [0.9, 0.2], act: { mouth: 'grin', low: [0.5, 0.5], smooth: true } } as Face,
      wait: { xp: 'happy', gaze: [-1, 1], eye: [9, 6], mb: [[3, 0, 0.9], [3, 0, 0.9]], act: { mouth: 'smile', low: [0.2, 0.2], smooth: true } } as Face,
      coax: { xp: 'happy', gaze: [-1, 1], eye: [9, 7], mb: [[2, 0, 0.8], [2, 0, 0.8]], act: { mouth: 'smile', low: [0.3, 0.3], smooth: true } } as Face,
      // (it is on her hand: eyes big, she holds her breath; it runs up her sleeve: she bursts into a laugh)
      shock: { xp: 'wow', gaze: [0, 0], mb: [[11, 3, 1], [11, 3, 1]], act: { mouth: 'gasp', low: [0, 0], smooth: true } } as Face,
      wow: { xp: 'wow', gaze: [-1, 1], eye: [9, 6], mb: [[8, 1, 1], [8, 1, 1]], act: { mouth: 'oh', low: [0, 0], smooth: true } } as Face,
      breath: { xp: 'wow', gaze: [-1, 1], eye: [10, 7], mb: [[8, 2, 1], [8, 2, 1]], act: { mouth: 'puff', low: [0, 0], smooth: true } } as Face,
      trust: { xp: 'happy', gaze: [-1, -0.7], eye: [8, -2], mb: [[4, 0, 0.9], [4, 0, 0.9]], act: { mouth: 'smile', low: [0.6, 0.6], lids: { l: [0.3, 0.3], r: [0.3, 0.3], arch: 0.8 }, smooth: true } } as Face,
      delight: { xp: 'happy', gaze: [-1, -0.6], eye: [9, -1], mb: [[5, 1, 0.9], [5, 1, 0.9]], act: { mouth: 'grin', low: [0.6, 0.6], smooth: true } } as Face,
    },
    mood: [[0, 'admire'], [0.98, 'proud'], [2.42, 'shock'], [2.8, 'look'], [3.05, 'lookL'], [3.32, 'lookR'], [3.62, 'pretend'], [4.05, 'crack'], [5.14, 'whirl'], [6.02, 'wait'], [7.2, 'coax'], [Y.jump + 0.1, 'wow'], [Y.palm, 'breath'], [Y.palm + 0.3, 'trust'], [Y.up, 'delight'], [STAND_UP + 0.3, 'admire'], [LOOP, 'admire']].map(([a, f]) => [(a as number) + KO, f]) as never,
    hands: [[[0, 'loose'], [2.4, 'open'], [2.75, 'fist'], [3.55, 'loose'], [4.98, 'open'], [6.0, 'flat'], [6.42, 'open'], [6.56, 'flat'], [6.86, 'open'], [7.0, 'flat'], [7.28, 'open'], [7.42, 'flat'], [STAND_UP, 'loose'], [LOOP, 'loose']], [[0, 'loose'], [2.4, 'open'], [2.75, 'fist'], [3.55, 'loose'], [4.98, 'open'], [6.0, 'loose'], [STAND_UP, 'loose'], [LOOP, 'loose']]].map((h) => h.map(([a, f]) => [(a as number) + KO, f])) as never,
    own(q: Now) {
      const { C, p } = q, t = Math.max(0, q.t - KO) % LOOP; p.flare = C.flare ?? 0; p.hemL = C.hemL ?? 0; p.hemR = C.hemR ?? 0; p.lag = 0; p.lay = 0; p.spin = -1;
      const py = C.py ?? 0, look = t > 2.75 && t < 3.55;
      p.gath = Math.min(1, Math.max(p.hemL, p.hemR) * 1.3) * (t < 3.6 || t > 9.9 ? 1 : 0); p.bun = look && t > 2.6 ? 1 : 0; p.hg = t > 2.45 && t < 3.62 ? 1 : 0; p.hf = (t > 4.08 && t < 4.95) || (t > 2.45 && t < 2.8) ? 1 : 0; p.nb = t > 5.98 && t < Y.jump - 0.2 ? 1 : 0;
      p.lvl = ((C.roll ?? 0) * Math.PI) / 180 * LVL;
      p.cr = 0; if (p.cr) p.hand1 = -1;
      // (the hem stays on the floor: lifted as far as she sinks, and on the side she leans to)
      p.sink = p.cr ? 0 : Math.max(0, py); p.sinkL = p.cr ? 0 : Math.min(16, Math.max(0, -(C.roll ?? 0)) * 1.4) + (C.flare ?? 0) * 26 * Math.max(0, 1 - (C.hemL ?? 0)) * Math.min(1, Math.max(0, py / 4)); p.sinkR = p.cr ? 0 : Math.max(0, C.roll ?? 0) * 1.4; p.cdrop = p.cr ? Math.max(0, CR - py) : 0;
      p.yA = t >= Y.jump && t < Y.off ? 1 : 0;
      // (in the air the shade under her shrinks)
      const lift = Math.max(0, -py), sc = 1 - Math.min(0.45, lift * 0.035), Fl = q.P.floor;
      if (Fl && sc < 1) q.P.floor = mat([Fl[0] * sc, Fl[1] * sc, Fl[2], Fl[3] * sc, Fl[4] * sc, Fl[5], Fl[6], Fl[7], Fl[8]], [Fl[9], Fl[10], Fl[11]]);
      // (the almonds: each slid over the bell from its own place, on the bell she wears now; narrower towards her sides, gone round
      //  them; kept inside the dress's outline and above its hem, so the dress's edge always cuts them)
      const v = q.F.view, lowK = p.cr === 1, ym = (y: number) => (y <= 100 ? y : 100 + ((y - 100) * (HEM_C - 100)) / (HEM - 100));
      const XS = (r: number, y: number) => v.at(DRESS.pt(r, y)), X = (r: number, y: number) => (lowK ? v.at(CROUCH.pt(r, ym(y))) : XS(r, y));
      const wide = (f: typeof X, r: number, y: number) => Math.max(0, (f(r + 2, y)[0] - f(r - 2, y)[0]) / 4);
      const hemY = (r: number) => (lowK ? v.at(CROUCH.pt(r, hemAtC(r)))[1] : XS(r, hemAt(r))[1]);
      const at0: Record<number, [number, number]> = {};
      ALM.forEach(([r0, y0, h, w], k) => {
        const M = q.P[`alm${k}`]; if (!M) return;
        const a = almAt(k, t), h0 = XS(r0, y0), c = X(a.r, a.y), w0 = wide(XS, r0, y0) || 1, wa = wide(X, a.r, a.y), wf = Math.max(...[-60, -40, -20, 0, 20].map((r) => wide(X, r, a.y))) || 1;
        const fs = Math.min(1.2, wa / w0) * soft((wa / wf - 0.22) / 0.3) * soft((90 - Math.abs(a.r - MID)) / 14), gone = fs < 0.2; // (never a sliver at her side: gone round it)
        let sx = gone ? 0.001 : a.sx * fs, sy = gone ? 0.001 : a.sy;
        if (k === 3 && t > 5.7 && t < 5.84) { const b = Math.sin(((t - 5.7) / 0.14) * Math.PI); sy *= 1 + 0.16 * b; sx *= 1 - 0.1 * b; } // (the one left behind: a double take)
        const hw = ((XS(r0 + w / 2, y0)[0] - XS(r0 - w / 2, y0)[0]) / 2) * sx, hh = (h / 2) * sy;
        let cx = c[0], cy = c[1];
        if (!gone) {
          const row = Array.from({ length: 21 }, (_, q) => X(MID - 100 + q * 10, a.y)[0]), eL = Math.min(...row), eR = Math.max(...row);
          cx = Math.min(eR - hw - 3, Math.max(eL + hw + 3, cx));
          cy = Math.min(hemY(a.r) - 7 - hh, cy);
        }
        const dx = cx - h0[0], dy = cy - h0[1] - a.up + (h / 2) * (1 - sy) * 0.5;
        at0[k] = [M[9] * v.c + M[11] * v.s - h0[0], M[10] - h0[1]]; // (where its centre is in the picture, less its place on the bell)
        q.P[`alm${k}`] = mat([M[0] * sx, M[1] * sx, M[2], M[3] * sy, M[4] * sy, M[5], M[6], M[7], M[8]], [M[9] + dx, M[10] + dy, M[11]]);
      });
      // (the bold one's visit to her hand: flat, in front of her arm, moved in the picture by the arm's own joints)
      const A = q.P.almA;
      if (A && p.yA) {
        const H = q.P.hand0, E = q.P.upper0, off = at0[0] ?? [0, 0], wr: P2 = [H[9] * v.c + H[11] * v.s, H[10]], el: P2 = [E[9] * v.c + E[11] * v.s, E[10]]; // (bones live in 3D: seen through the view)
        const L = Math.hypot(wr[0] - el[0], wr[1] - el[1]) || 1, d: P2 = [(wr[0] - el[0]) / L, (wr[1] - el[1]) / L], u0: P2 = d[1] * 1 > 0 ? [d[1], -d[0]] : [-d[1], d[0]], u1: P2 = -d[1] > 0 ? [d[1], -d[0]] : [-d[1], d[0]], pk: P2 = u0[1] < u1[1] ? u0 : u1, up: P2 = Math.abs(d[1]) > 0.8 ? [0, -1] : pk; // (always the side facing the sky)
        const pt = (o: P2, along: number, above: number): P2 => [o[0] + d[0] * along + up[0] * above, o[1] + d[1] * along + up[1] * above];
        const onDress = (r: number, y: number): P2 => { const c = X(r, y); return [c[0] + off[0], c[1] + off[1]]; };
        // (it stands on top of the arm, upright like a little creature, leaning the way it goes)
        const C1 = pt(wr, -10, 2), C2 = pt(wr, 30, 6), E1 = pt(wr, -22, 9), D0 = onDress(-80, 164), D1 = onDress(-34, 182), arm = 0, lean = d[0] < 0 ? -1 : 1;
        const ease = (u: number) => u * u * (3 - 2 * u), lerp = (a: P2, b: P2, u: number): P2 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
        // (hops along a way: n hops between two points, a crouch, a stretch in the air, a squash)
        const hops = (a: P2, b: P2, u: number, n: number, hi: number) => { const h = Math.min(n - 1, Math.floor(u * n)), w = u * n - h, f = (h + ease(Math.min(1, Math.max(0, (w - 0.15) / 0.7)))) / n, s = Math.sin(Math.min(1, Math.max(0, (w - 0.15) / 0.7)) * Math.PI); const P = lerp(a, b, f); return { P: [P[0] + up[0] * hi * s, P[1] + up[1] * hi * s] as P2, sx: w < 0.15 ? 1.15 : 1 - 0.12 * s, sy: w < 0.15 ? 0.85 : 1 + 0.18 * s }; };
        let P: P2 = C1, rot = arm, sx = 1, sy = 1;
        if (t < Y.cuff) { const u = (t - Y.jump) / (Y.cuff - Y.jump), e = ease(u), s = Math.sin(u * Math.PI); P = lerp(D0, C1, e); P = [P[0], P[1] - 26 * s]; rot = arm * e; sx = u < 0.12 ? 1.2 : 1 - 0.16 * s; sy = u < 0.12 ? 0.8 : 1 + 0.26 * s; }
        else if (t < Y.palm) { ({ P, sx, sy } = hops(C1, C2, (t - Y.cuff) / (Y.palm - Y.cuff), 2, 6)); rot = lean * 0.2; }
        else if (t < Y.elbow) { const u = (t - Y.palm) / (Y.elbow - Y.palm), poke = Math.max(0, Math.sin(u * Math.PI * 6)) * (u < 0.85 ? 1 : 0); P = pt(C2, 4 * poke, -2 * poke); rot = lean * (0.3 + 0.12 * poke); sx = 1 + 0.08 * poke; sy = 1 - 0.1 * poke; }
                else if (t < Y.down) { ({ P, sx, sy } = hops(C2, C1, (t - Y.elbow) / (Y.down - Y.elbow), 2, 5)); rot = lean * 0.25; }
        else { const u = (t - Y.down) / (Y.off - Y.down), e = ease(u), s = Math.sin(u * Math.PI); P = lerp(C1, D1, e); P = [P[0], P[1] - 22 * s]; rot = arm * (1 - e); sx = u < 0.12 ? 1.2 : u > 0.88 ? 1.18 : 1 - 0.16 * s; sy = u < 0.12 ? 0.8 : u > 0.88 ? 0.82 : 1 + 0.26 * s; }
        const k0 = t < Y.cuff ? 0.86 + 0.28 * ease((t - Y.jump) / (Y.cuff - Y.jump)) : t > Y.down ? 1.14 - 0.28 * ease((t - Y.down) / (Y.off - Y.down)) : 1.14, cs = Math.cos(rot), sn = Math.sin(rot);
        q.P.almA = mat([cs * sx * k0, -sn * sy * k0, 0, sn * sx * k0, cs * sy * k0, 0, 0, 0, 1], [(P[0] - A[11] * v.s) / v.c, P[1], A[11]]);
      }
    },
  },
};
