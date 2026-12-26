// The Somali dirac and garbasaar, round 3 (25 Dec): a long loose dirac to the shoes in deep rose with one big gold blossom,
// a sunset garbasaar over her head and round her, red border, gold edge; a clay dabqaad on a little stool beside her.
// Story: she fans her shawl over the incense so it will smell nice, but the smoke has a will of its own, like a cat: it
// slips past, she turns after it and winds herself up in her own cloth, gives up with a sigh, and then it comes by itself,
// curls round her shoulders and settles. She keeps quite still so as not to scare it, and smiles.
import { Egg, Lathe, curve, fill, inside, line, mass, oval, poly, shift, soften, type P2, type P3, type Tone } from '../../costume3d';
import { HEAD_D, headShade } from '../common';
import { bareDeep, bareFace } from '../kit/parts';
import { cuffLine, inkArm } from '../kit/stuff';
import { COSTUME_KIT } from '../../figure';
import { type V3 } from '../../rig/skeleton';
import { deepLathe, HEAD, type Costume, type Move, type Now, type Piece, type Pose } from '../kit/build';
import { soft, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { clothCuff } from '../kit/parts';

const ROSE: Tone = { c: '#B8344A', sh: '#5C0F26', op: 0.5, hi: '#D85A68', ink: '#3E0818', inkW: 1.7 } as Tone;
const SHAWL: Tone = { c: '#F58A2C', sh: '#A8331C', op: 0.46, hi: '#FFB55E', ink: '#5A1608', inkW: 1.7 } as Tone, SHAWL_B: Tone = { c: '#E0701E', sh: '#8E2A14', op: 0.46, ink: '#5A1608', inkW: 1.7 } as Tone;
const BORDER: Tone = { c: '#9E1E34', sh: '#4E0A1C', op: 0.5, ink: '#3E0818', inkW: 1.2 } as Tone, GOLD = '#FFD25A', GOLD_SH = '#B07A1A';
const CLAY: Tone = { c: '#C8693E', sh: '#6A2412', op: 0.5 } as Tone, WOOD: Tone = { c: '#8A5A34', sh: '#3E2412', op: 0.5 } as Tone, SOLE: Tone = { c: '#7A3A22', sh: '#3A160A', op: 0.4, ink: '#2A0E04', inkW: 1.5 } as Tone;
const SMOKE = '#ECE9F2', SMOKE_SH = '#B4ADCB', SMOKE_HI = '#FFFFFF', SMOKE_INK = '#A39CC2';
const n = (x: number) => Math.round(x * 100) / 100, SKIN_I = 6, SKIN: Tone = { c: COSTUME_KIT.skin[SKIN_I][0], sh: COSTUME_KIT.skin[SKIN_I][1], op: 0.8 };
const HTONE: Tone = { c: SKIN.c, sh: SKIN.sh, op: 0.95, ink: '#2E1408', inkW: 1.5 } as Tone, FOOT: Tone = { c: '#7A4524', sh: '#3E1F0C', op: 0.5, ink: '#2E1408', inkW: 1.5 } as Tone;

/** The dirac: easy at the shoulders, falling loose and widening evenly to the shoes; no waist anywhere. */
const KS = 0.78, YM = (y: number) => (y <= 100 ? y : 100 + (y - 100) * KS);
type Key5 = [number, number, number, number?, number?];
/** (26 Dec: the dirac ends at mid-calf; heights are written as on the long dress and drawn shorter by `YM`, so loose trousers and her feet show) */
class Short extends Lathe {
  plain: Lathe;
  constructor(keys: Key5[]) { super(keys as never); this.plain = new Lathe(keys.map(([y, ...r]) => [YM(y), ...r]) as never); }
  at(y: number) { const r = super.at(y); return { ...r, y: YM(y) }; }
  pt(th: number, y: number, out = 0): P3 { const p = super.pt(th, y, out); return [p[0], YM(y), p[2]]; }
}
/** Loose trousers to the ankle, gathered at a gold cuff; `X`, `Z` its ankle. */
const TROUS: Tone = { c: '#5E1A3A', sh: '#2C0718', op: 0.46, ink: '#2A0614', inkW: 1.6 } as Tone;
const legOf = (d: number, [X, , Z]: P3) => new Lathe(([[146, 19, 20], [166, 18.5, 19.5], [184, 16, 17], [196, 11, 12]] as [number, number, number][])
  .map(([y, a, b]) => { const k = Math.max(0, (y - 146) / 53); return [y, a, b, d * 14 * (1 - k) + (X + d * 1) * k, Z * k] as [number, number, number, number, number]; }));
const DIRAC = new Short([[48, 26, 24], [58, 40, 34], [72, 48, 40], [92, 52, 43], [112, 57, 47], [132, 64, 52], [160, 74, 60], [184, 83, 66], [200, 88, 70], [210, 87, 69]]);
const HEM = 204, DEG = 10;
/** The hem: a soft wave, eight swells round, a little lower at the front; the dips are where the deep folds end. */
const hemAt = (th: number) => HEM + 2.5 * Math.cos((th * Math.PI) / 180) + 3.4 * Math.cos((8 * th * Math.PI) / 180);
/** The garbasaar falling from the head over her shoulders and chest: a soft cape, longest in front, its edge in easy waves. */
const CAPE = new Lathe([[44, 27.6, 25.8], [56, 40.5, 36.8], [68, 49.7, 42.3], [80, 55.2, 46.0], [94, 57.0, 47.8], [112, 58.0, 49.7], [128, 59.8, 52.4], [146, 61.6, 53.4]]);
const capeAt = (th: number) => 110 + 30 * Math.cos((th * Math.PI) / 180) ** 2 * (Math.cos((th * Math.PI) / 180) > 0 ? 1 : 0.3) + 2.6 * Math.cos((6 * th * Math.PI) / 180);
/** The shawl over her head, round her face, under her chin (her own hood, with a drawn line round it). */
const HOOD = new Lathe([[-70.4, 0.0, 0.0], [-66.9, 23.8, 24.6, 0, -2], [-54.6, 43.1, 44.9, 0, -2], [-31.7, 53.7, 53.7, 0, -2], [0.0, 55.4, 52.8, 0, -2], [22.9, 52.8, 49.3, 0, -1], [38.7, 46.6, 43.1], [49.3, 40.5, 37.8], [56.3, 36.1, 34.3], [61.6, 30.8, 29.0], [65.1, 22.9, 22.0]]);
const OPEN = oval(2, 4, 47, 47, 80), RIM = OPEN.map(([x, y]) => [(Math.asin(Math.max(-1, Math.min(1, x / HOOD.at(y).a))) * 180) / Math.PI, y] as P2);

const STANCE: Stance<SuitPose> = { deg: DEG, pose: {
  still: true, xp: 'happy', post: { hip: 3, chest: -4, hips: 0, shoulders: 0.04 },
  arms: [{ s: [-36, 84, 0], e: [-54, 120, -4], h: [-66, 146, 8] }, { s: [36, 84, 0], e: [55, 120, 6], h: [68, 146, 10] }],
  legs: [[[-14, 138, 0], [-14, 168, 6], [-14, 199, 10]], [[14, 138, 0], [15, 168, 4], [16, 199, 2]]], feet: [{ yaw: 14 }, { yaw: 6 }],
  head: { turn: 10, tilt: -4, gaze: [0, 0] },
} };

/** Beat 1, fanning: weight over her near foot, leaning in to the burner, fanning with an open hand, the other on her hip;
 *  pleased with herself. The smoke has already turned away behind her head. */
const FAN: Pose = { hemL: 0, hemR: 0, w0: 0, w1: -30, s0: 0, s1: 0, a0: 188, b0: 76, u0: 40, f0: 32, a1: 18, b1: -16, u1: 40, f1: 34, roll: 18, bend: 4, bend2: 2, twist: 0, flare: 0, hy: -8, hr: 10, hp: 2,
  heel0: 34, heel1: 0, x0: -6, x1: 0, y0: 0, y1: 0, px: 28, py: 4, tall: 1 };
/** Beat 2, the tap: the smoke touches her far shoulder first; she answers late, body still leaning to the burner, head
 *  whipped round over her shoulder, the hand jumping up open, the far foot off the floor. */
const SPOT: Pose = { hemR: 0, hemL: 0, w0: 20, w1: 0, s0: 7, s1: 7, a0: 212, b0: 264, u0: 36, f0: 30, a1: 6, b1: 44, u1: 30, f1: 26, roll: -20, bend: 16, bend2: 10, twist: -6, flare: 0.15, hy: -40, hr: -12, hp: -6,
  heel0: 0, heel1: 30, x0: -44, x1: 30, y0: 0, y1: 0, px: -8, py: 8, tall: 0.9};
/** Beat 4, the sigh: it plays ahead of her over the burner; she sags onto her far foot, arms hanging, the near toe resting. */
const SIGH: Pose = { hemR: 0, w0: 0, w1: 0, s0: 8, s1: 8, a0: 126, b0: 120, u0: 30, f0: 26, a1: -324, b1: 26, u1: 30, f1: 26, roll: -12, bend: 18, bend2: 10, twist: 10, flare: 0, hemL: 0, hy: 8, hr: 10, hp: 30, brow: -1, faceY: 1,
  heel0: 0, heel1: 0, x0: -14, x1: 14, y0: 0, y1: 0, px: 18, py: 4, tall: 0.92};
/** Turning after the smoke: the widest picture. Mid-turn, the dress a bell, one arm up and caught in the shawl, the other
 *  wound across her, a foot off the floor under the hem. */
const SPIN: Pose = { hemR: 0, w0: 0, w1: 0, s0: 0, s1: 0, a0: 176, b0: 184, u0: 40, f0: 34, a1: -150, b1: 170, u1: 36, f1: 30, roll: 14, bend: -6, bend2: -4, twist: 8, flare: 0.8, hemL: 0, hy: -26, hr: -12, hp: 6,
  heel0: 18, heel1: 50, x1: 26, y1: -26, x0: -10, px: 4, py: -2 };
/** The shop card: shoulders up, elbows in, on her toes, eyes sideways on the smoke round her, a held-back smile. */
const CARD: Pose = { hemR: 0, hemL: 0, w0: -42, w1: 28, s0: 2, s1: 2, a0: 110, b0: 328, u0: 34, f0: 26, a1: -274, b1: -170, u1: 34, f1: 26, heel0: 22, heel1: 22, py: -4, tall: 1.03, hy: 5, hr: -12, hp: -4, roll: 12, flare: 0, bend: 0, bend2: 0, twist: 0, x0: 0, x1: 0, y0: 0, y1: 0, px: 0 };

/** A bell sleeve's end for the turn: widens toward the wrist, the lower side hangs, two folds, a gold edge. On `fore{i}`. */
function bellSleeve(k: { F: Frame }, i: 0 | 1, name: string, when: object): Piece {
  const [, e, W0] = k.F.arms[i], q = k.F.k, a = Math.atan2(W0[1] - e[1], W0[0] - e[0]), ux = Math.cos(a), uy = Math.sin(a);
  const T = (l: number, w: number): P2 => [W0[0] + (ux * l - uy * w) * q, W0[1] + (uy * l + ux * w) * q];
  const down = ux >= 0 ? -1 : 1; // the side of the sleeve that hangs (downward in the picture)
  const N = 14, wAt = (l: number) => 10.5 + 9.5 * ((l + 26) / 30) ** 1.3;
  const top: P2[] = [], bot: P2[] = [];
  for (let j = 0; j <= N; j++) { const l = -26 + (30 * j) / N, w = wAt(l), hang = 7 * ((l + 26) / 30) ** 2.2; top.push(T(l, -down * w)); bot.push(T(l, down * (w + hang))); }
  const endPts: P2[] = Array.from({ length: 9 }, (_, j) => { const u = j / 8, w = -down * wAt(4) + (down * (wAt(4) + 7) + down * wAt(4)) * u; return T(4 + 3.2 * Math.sin(u * Math.PI) * (1 - 0.4 * u), w); });
  const D = poly([...top, ...endPts.slice(1, -1), ...bot.reverse()]);
  const f1 = poly([T(-14, down * 2), T(-6, down * 7), T(1, down * 15)], false), f2 = poly([T(-8, -down * 6), T(-1, -down * 2), T(3, down * 4)], false);
  const svg = mass([D], ROSE, { dx: -3.4, dy: -3.4 }) + line(f1, ROSE.sh, 2.2 * q, ' stroke-opacity=".55"') + line(f2, ROSE.sh, 2 * q, ' stroke-opacity=".45"') + line(poly(endPts, false), GOLD, 3 * q);
  return { name, svg, on: `fore${i}`, cell: 40, placed: true, when } as Piece;
}

const T = { fan: 0, fan2: 0.42, stare: 1.5, spot: 2.05, spin: 2.85, sigh: 4.15, peek: 5.45, twist: 6.15, wow: 6.85, giggle: 7.55, back: 8.65, end: 9.8 };
/** The smoke is one body that never fades: its tip goes first along a path, the rest follows the tip the way a cat's tail
 *  does, and it slows down before it touches her. Its places, all from the burner's bowl (`route`, below), and when its tip
 *  gets to each: [shape, start, how long the tip takes, how much later the base arrives]. */
const SMOKE_KEYS: [string, number, number, number, P2][] = [
  // (it creeps round behind her while she fans the bowl; the moment she turns it drops back into the bowl; when she gives up
  //  it rises and curls round her shoulders like a cat, and stays there till she turns back to the bowl)
  ['col', -1, 0.1, 0, [0, 0]], ['spot', 0.25, 0.9, 0.45, [0, 30]], ['pull', 1.42, 0.2, 0, [0.1, 0]],
  ['card', 4.35, 0.85, 0.45, [0, -30]], ['col', 8.7, 0.6, 0.3, [0, 0]],
];
/** Which layer the smoke is drawn in: behind her body (0), between her body and her head (1: the hood hides its middle, the
 *  tip shows on her shoulder), in front of everything (2: the tickle). Switched where it is clear of her: [from, layer]. */
const SMOKE_LAYER: [number, number][] = [[-1, 0], [4.3, 1], [8.75, 0]];
/** The cloth's own late swing: a damped kick at every change, the way her hips went (settles in about half a second). */
const KICKS: [number, number][] = [[0.42, 0.4], [1.62, -0.8], [2.85, 0.8], [4.15, -1], [5.45, 0.4], [6.15, -0.7], [6.85, 0.8], [7.55, -0.4], [8.65, 0.6]];
const lagAt = (t: number) => KICKS.reduce((s, [at, a]) => { const d = t - at - 0.12; return d > 0 && d < 1.2 ? s + a * Math.sin(d * 11) * Math.exp(-d * 6.5) : s; }, 0);
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
/** The fan's other stroke: the hand flicked the other way, her head following the smoke she means to move. */
const FAN2: Pose = { ...FAN, a1: 30, b1: -44, w1: -10, hy: -14, hr: 14, roll: 20, px: 32 };
/** She feels a weight on her shoulder and peeks at it sideways, still low from the sigh, one hand half lifted towards it. */
const PEEK: Pose = { ...SIGH, a0: 146, b0: 210, u0: 34, f0: 28, w0: 10, a1: -326, b1: 70, roll: 8, bend: 8, bend2: 4, twist: -10, hy: -30, hr: -18, hp: 20, py: 2, tall: 0.97, x0: -10, x1: 10, heel0: 18, heel1: 0, px: 4 };
/** She twists round to look behind her, over the other shoulder: elbow up, the far foot turned on its toes. */
const TWIST: Pose = { ...SIGH, a0: 124, b0: 174, u0: 36, f0: 30, w0: 0, a1: -316, b1: -26, u1: 34, f1: 28, w1: 0, s0: 0, s1: -4, roll: 16, bend: -6, bend2: -4, twist: -24, hy: 40, hr: 10, hp: -4, py: -4, tall: 1.03, x0: -20, x1: 6, y1: 0, heel0: 40, heel1: 0, px: -12 };
/** It is on her shoulder after all: up on her toes, both hands open at her shoulders, delighted. */
const WOW: Pose = { ...SIGH, a0: 200, b0: 250, u0: 34, f0: 28, w0: -10, a1: -382, b1: -72, u1: 34, f1: 28, w1: 10, s0: -6, s1: -6, roll: 14, bend: -8, bend2: -6, twist: -6, hy: -20, hr: 8, hp: -8, py: -18, tall: 1.07, x0: -4, x1: 6, y0: -8, y1: 0, heel0: 34, heel1: 30, px: 8 };
/** The bowl has stopped smoking: she bends right over it and stares, hands up, puzzled. */
const STARE: Pose = { ...FAN, hemR: 0.6, a0: 150, b0: 210, w0: 0, a1: 14, b1: 34, w1: 0, roll: 6, bend: 6, bend2: 6, hy: -16, hr: 18, hp: 14, px: 38, py: 8, tall: 0.97 };
/** The squeeze: the card's pose with both shoulders up, pleased. */
const SQUEEZE: Pose = { ...CARD, s0: -5, s1: -5, tall: 1.05, py: -12, hr: -16, px: -6 };
/** It tickles her nose: she giggles, head back, shoulders up, on her toes. */
const GIGGLE: Pose = { ...CARD, roll: -10, s0: -4, s1: -4, hp: -12, hr: 8, hy: -6, heel0: 34, heel1: 30, y1: -6, px: 10, py: -14 };
/** Where the loop starts and ends: already bent over the bowl, the body of the fan without its arms (the arms are the stance's). */
const LEAN = Object.fromEntries(Object.entries(FAN2).filter(([k]) => !/^[abufws][01]$/.test(k)));
const beats: Move[] = [
  { at: 0.02, in: 0.3, feel: 'soft', to: FAN2 },
  { at: 0.4, in: 0.35, feel: 'soft', to: FAN },
  { at: 0.95, in: 0.35, feel: 'soft', to: FAN2 },
  { at: T.stare, in: 0.2, feel: 'soft', to: STARE },
  { at: T.spot, in: 0.26, feel: 'soft', to: SPOT },
  { at: T.spin, in: 0.4, feel: 'soft', to: SPIN },
  { at: T.sigh, in: 0.5, feel: 'soft', to: SIGH },
  { at: T.peek, in: 0.4, feel: 'soft', to: PEEK },
  { at: T.twist, in: 0.4, feel: 'soft', to: TWIST },
  { at: T.wow, in: 0.22, feel: 'soft', to: WOW },
  { at: T.giggle, in: 0.16, feel: 'soft', to: { ...WOW, a0: 130, b0: 180, a1: -310, b1: 0, py: -8, tall: 1.03 } },
  { at: T.giggle + 0.16, in: 0.22, feel: 'soft', to: GIGGLE },
  { at: 8.1, in: 0.25, feel: 'soft', to: { ...GIGGLE, hr: -14, hp: 4, roll: 16, px: -8, py: -2, heel0: 0, heel1: 24, y1: 0, s0: -8, s1: -2 } },
  { at: T.back, in: 0.45, feel: 'soft', to: { ...FAN2, a1: -330, b0: 436 } },
  { at: 9.25, in: 0.45, feel: 'soft', to: 'rest', near: true },
];

/** A soft thick ribbon along a curve, w(u) wide, with a clear edge, a shade along its under side and a light strand. */
function ribbon(P: P2[], w: (u: number) => number, c: string, sh: string, hi: string, m = 60) {
  const S = curveAt(P, m), N = S.map((p, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(m, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] as P2; });
  const side = (k: number) => S.map(([x, y], i) => [x + N[i][0] * w(i / m) * k, y + N[i][1] * w(i / m) * k] as P2);
  const band = (a: number, b: number) => poly([...side(a), ...side(b).reverse()]);
  return `<path d="${band(-1, 1)}" fill="${c}"/><path d="${band(0.35, 1)}" fill="${sh}" fill-opacity=".55"/><path d="${band(-0.75, -0.35)}" fill="${hi}" fill-opacity=".8"/>`;
}
function curveAt(P: P2[], m: number): P2[] {
  const k = P.length - 1; return Array.from({ length: m + 1 }, (_, i) => { const x = (i / m) * k, j = Math.min(k - 1, Math.floor(x)), f = x - j, q = (d: 0 | 1, o: number) => P[Math.max(0, Math.min(k, j + o))][d];
    return [0, 1].map((d) => { const [p0, p1, p2, p3] = [q(d as 0 | 1, -1), q(d as 0 | 1, 0), q(d as 0 | 1, 1), q(d as 0 | 1, 2)]; return 0.5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f * f * f); }) as P2; });
}
/** A shawl band along a curve: sunset cloth, its border on one edge with a gold line, gold dots, a fringe at the end. */
function shawlBand(P: P2[], w: (u: number) => number, tone: Tone, fringe = true, m = 64, plain = false) {
  const S = curveAt(P, m), N = S.map((p, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(m, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] as P2; });
  const side = (k: number, d = 0) => S.map(([x, y], i) => [x + N[i][0] * (w(i / m) * k + d), y + N[i][1] * (w(i / m) * k + d)] as P2);
  const edge = side(1), inner = side(1, -11), body = poly([...side(-1), ...edge.reverse()]);
  const border = poly([...side(1), ...side(1, -11).reverse()]), dots = side(1, -5.5).filter((_, i) => i % 4 === 2).map(([x, y]) => `<circle cx="${n(x)}" cy="${n(y)}" r="2.2" fill="${GOLD}"/>`).join('');
  void inner;
  const end = S[m], en = N[m], tip = Array.from({ length: 9 }, (_, j) => { const u = j / 8 * 2 - 1, x = end[0] + en[0] * w(1) * u, y = end[1] + en[1] * w(1) * u, a = Math.atan2(S[m][1] - S[m - 1][1], S[m][0] - S[m - 1][0]); return `M${n(x)},${n(y)}l${n(Math.cos(a) * 9)},${n(Math.sin(a) * 9)}`; }).join('');
  if (plain) return (fringe ? line(tip, GOLD, 3) : '') + mass([body], tone, { dx: -4, dy: -3, over: line(curve(side(1, -2.2)), GOLD, 2.2) });
  return (fringe ? line(tip, GOLD, 3) : '') + mass([body], tone, { dx: -6, dy: -4, over: mass([border], BORDER, { dx: -2, dy: -1, over: dots }) + line(curve(side(1, 0.5)), GOLD, 2.4) });
}

// ---------- the two stills' cloth, in the picture's own place (measured on the posed frames; the film will put them on bones)
/** A stretch [u0, u1] of one long light ribbon (the whole ribbon is sampled once, so every stretch joins its neighbours exactly). */
function cloth(P: P2[], w: (u: number) => number, tone: Tone, u0: number, u1: number, fringe = false, m = 160, flip = false) {
  const S = curveAt(P, m), N = S.map((_, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(m, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] as P2; });
  const i0 = Math.round(u0 * m), i1 = Math.round(u1 * m), ix = Array.from({ length: i1 - i0 + 1 }, (_, j) => i0 + j);
  const rip = (i: number, k: number) => (k > 0 ? 1.8 * Math.sin((i / m) * 44) : 0);
  const side = (k: number, d = 0) => ix.map((i) => [S[i][0] + N[i][0] * (w(i / m) * k + d + rip(i, k)), S[i][1] + N[i][1] * (w(i / m) * k + d + rip(i, k))] as P2);
  const body = poly([...side(-1), ...side(1).reverse()]), fold = ix.filter((i) => Math.sin((i / m) * 44) > 0.55).length ? line(curve(side(-0.25)), tone.sh, 1.6) : '';
  const e = S[i1], en = N[i1], a = Math.atan2(S[i1][1] - S[i1 - 1][1], S[i1][0] - S[i1 - 1][0]);
  const tip = Array.from({ length: 9 }, (_, j) => { const u = (j / 8) * 2 - 1, x = e[0] + en[0] * w(u1) * u * 0.85, y = e[1] + en[1] * w(u1) * u * 0.85, l = 10 + 4 * Math.cos(j * 2.3), b = a + u * 0.35 + 0.15 * Math.sin(j * 1.7);
    return `M${n(x)},${n(y)}q${n(Math.cos(b) * l * 0.5 + en[0] * 2)},${n(Math.sin(b) * l * 0.5 + en[1] * 2)} ${n(Math.cos(b) * l)},${n(Math.sin(b) * l)}`; }).join('');
  return (fringe ? line(tip, '#E9A23C', 2) : '') + mass([body], tone, { dx: -3, dy: -3, over: `<g opacity=".35">${fold}</g>` + line(curve(side(flip ? -1 : 1, flip ? 2 : -2)), GOLD, 2) });
}
function spinShawl() {
  // (one long S of light cloth: it slips from her raised fist, runs behind her back, swings out at her near hip, sweeps low
  //  across the skirt (never at the waist), turns over once so its darker inside shows, and trails off, curling up)
  const IN: Tone = { ...SHAWL, c: '#C24E1C', sh: '#7E2412', hi: '#E57A2E' } as Tone, RB: Tone = { ...SHAWL, c: '#EC7424', sh: '#A0301A' } as Tone;
  const P: P2[] = [[-114, -34], [-120, -14], [-108, 10], [-80, 34], [-40, 66], [40, 84], [86, 112], [74, 146], [40, 166], [6, 172], [-26, 170], [-64, 162], [-102, 146], [-128, 122], [-136, 100], [-128, 86]];
  const U = (k: number) => k / (P.length - 1), TW = U(9.6);
  const w = (u: number) => { const base = u < 0.1 ? 4 + 4 * (u / 0.1) : u < 0.86 ? 10 + 1.5 * Math.sin(u * 22) : 10 - 3 * ((u - 0.86) / 0.14); const d = Math.abs(u - TW) / 0.035; return d < 1 ? base * (0.12 + 0.88 * d * d) : base; };
  const back = cloth(P, w, RB, U(3), U(6.6));
  const front = cloth(P, w, RB, U(6), TW) + cloth(P, w, IN, TW, U(11.3), false, 160, true) + cloth(P, w, RB, U(11.2), 1, true);
  const fist = cloth(P, w, RB, 0, U(3.6));
  return { back, front, wrap: fist };
}
/** Smoke as one soft ribbon: a few large soft bumps of different sizes along its edge, a light line round it (lighter than
 *  hers), a cool shade along its under side, a light strand on top; thin at the burner, wide where it rests, the end curled up.
 *  It turns see-through a little towards its end (`fade`: from x0 solid to x1 at that opacity). */
function puffRibbon(P: P2[], w: (u: number) => number, bumps: [number, number, number][], fade: [number, number, number], m = 160) {
  const S = curveAt(P, m), N = S.map((_, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(m, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] as P2; });
  const puff = (u: number, k: number) => 1 + bumps.reduce((sum, [at, wide, tall]) => { const d = Math.abs(u - at) / wide; return sum + (d < 1 ? tall * k * (1 - d * d) ** 1.4 : 0); }, 0);
  const side = (k: number, pf: number) => S.map(([x, y], i) => { const u = i / m, d = w(u) * k * (pf ? puff(u, pf) : 1); return [x + N[i][0] * d, y + N[i][1] * d] as P2; });
  const r = w(1), Nm = N[m], tip = Array.from({ length: 9 }, (_, j) => { const f = ((j + 1) / 10) * Math.PI; return [S[m][0] - Nm[0] * r * Math.cos(f) + Nm[1] * r * Math.sin(f), S[m][1] - Nm[1] * r * Math.cos(f) - Nm[0] * r * Math.sin(f)] as P2; });
  const out = curve([...side(-1, 1), ...tip, ...side(1, 0.7).reverse()], true, 1 / 5);
  const cut = (q: P2[]) => q.slice(Math.round(m * 0.1), Math.round(m * 0.78));
  const sh = curve([...side(0.3, 0), ...side(1, 0.7).reverse()], true, 1 / 5), hi = curve([...cut(side(-0.75, 0)), ...cut(side(-0.4, 0)).reverse()], true);
  const g = `smk${Math.round(P[0][0])}`;
  return `<defs><linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="${fade[0]}" y1="0" x2="${fade[1]}" y2="0"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="${fade[2]}"/></linearGradient><mask id="${g}m"><rect x="-300" y="-300" width="1400" height="600" fill="url(#${g})"/></mask></defs>`
    + `<g mask="url(#${g}m)"><path d="${out}" fill="${SMOKE_INK}" stroke="${SMOKE_INK}" stroke-width="3" stroke-linejoin="round"/><path d="${out}" fill="${SMOKE}"/>`
    + `<path d="${sh}" fill="${SMOKE_SH}" fill-opacity=".5"/><path d="${hi}" fill="${SMOKE_HI}" fill-opacity=".9"/></g>`;
}
/** Every place the smoke goes, as a line from the bowl to its tip (in the picture). */
const ROUTES: Record<string, P2[]> = {
  // (waiting: a lazy column, curling over at the top)
  col: [[150, 114], [146, 100], [153, 86], [147, 72], [154, 58], [149, 44], [156, 30], [150, 16], [157, 2], [151, -12], [158, -26], [154, -40], [162, -54], [176, -62], [186, -76], [180, -90], [168, -92], [164, -82], [172, -76]],
  // (the fan: up over her head and down the other side, curled)
  fan: [[151, 114], [146, 100], [153, 86], [150, 60], [142, 22], [124, -28], [94, -78], [54, -116], [4, -136], [-46, -130], [-92, -106], [-122, -68], [-134, -28], [-128, 8], [-112, 20], [-100, 8], [-104, -4], [-112, 0]],
  // (the tap: round to her far shoulder, the tip rolled on it)
  spot: [[149, 114], [146, 98], [152, 82], [140, 62], [112, 40], [70, 26], [20, 18], [-30, 22], [-56, 34], [-66, 52], [-63, 68], [-52, 78], [-38, 77], [-33, 68], [-38, 62]],
  // (the turn: one wide ring low round her, its end just missing her)
  ring: [[152, 112], [148, 96], [156, 80], [148, 66], [118, 76], [30, 100], [-50, 102], [-112, 100], [-148, 92], [-172, 74], [-174, 52], [-160, 40], [-144, 44], [-142, 58]],
  // (the sigh: off to the other side, playing on its own)
  sigh: [[153, 114], [146, 98], [155, 82], [168, 68], [188, 62], [204, 50], [200, 34], [186, 32], [182, 44], [194, 52], [212, 44], [226, 28], [228, 8], [216, -4], [202, 0], [200, 12], [208, 16]],
  // (the card: behind her neck, round her far shoulder and down, the end rolled in the hollow of her arm)
  card: [[150, 114], [146, 104], [152, 94], [146, 84], [150, 74], [143, 62], [130, 52], [112, 45], [88, 41], [60, 41], [30, 44], [0, 47], [-30, 53], [-52, 63], [-63, 77], [-68, 95], [-66, 114], [-60, 124], [-50, 126], [-41, 118], [-34, 107], [-32, 96], [-37, 88], [-45, 89], [-46, 97]],
  // (the tickle: up beside her face, the tip stroking her cheek from the side)
  cheek: [[150, 114], [146, 100], [152, 86], [146, 72], [152, 56], [148, 40], [138, 24], [122, 12], [104, 6], [86, 4], [70, 2], [58, 2], [50, 6], [48, 12], [52, 16], [58, 13]],
  // (pulled back beside her, gathering itself)
  side: [[150, 114], [148, 100], [158, 88], [170, 78], [184, 66], [196, 52], [210, 40], [226, 34], [242, 40], [246, 56], [236, 66], [224, 60], [226, 50], [234, 48]],
  // (then a tap on the top of her hood)
  hood: [[150, 114], [146, 100], [153, 86], [150, 70], [146, 50], [132, 24], [116, -4], [100, -34], [84, -62], [64, -86], [40, -102], [16, -110], [-4, -106], [-12, -96], [-6, -88], [2, -92]],
};
const SMOKE_N = 30;
/** Each route as points by length, `SMOKE_N` of them a fixed distance apart, counted back from the tip; what is left over
 *  waits in the bowl (so the picture is never stretched or squashed, only more or less of it is out). */
/** The picture's own length: about the middle of the routes, so it is never squashed or stretched much. */
const SMOKE_L = 340;
const BY_LENGTH: Record<string, P2[]> = Object.fromEntries(Object.entries(ROUTES).map(([k, r]) => {
  const S = curveAt(r, 400), acc = S.map((_, i) => 0); for (let i = 1; i < S.length; i++) acc[i] = acc[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]);
  const L = acc[acc.length - 1], at = (d: number): P2 => { if (d <= 0) return S[0]; let j = 1; while (j < acc.length - 1 && acc[j] < d) j++; const f = (d - acc[j - 1]) / (acc[j] - acc[j - 1] || 1); return [S[j - 1][0] + (S[j][0] - S[j - 1][0]) * f, S[j - 1][1] + (S[j][1] - S[j - 1][1]) * f]; };
  return [k, Array.from({ length: SMOKE_N }, (_, i) => at((L * i) / (SMOKE_N - 1)))];
}));
const ease = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
/** Where the smoke's points are at time t: each point goes from its last place to its next with the tip first, slowing down as it arrives. */
/** How slim the smoke is drawn now (0 full, 1 slim): slim while it is drawn back short, so its waves keep their room. */
let slim = 0;
function smokeAt(t: number): V3[] {
  slim = 0; let cur = BY_LENGTH.col.map((q) => [...q] as P2);
  for (const [k, s, d, lag, sw] of SMOKE_KEYS) { if (t <= s) break;
    if (k === 'pull') { const S = cur, e = ease((t - s) / d); slim = Math.max(slim, e); const g = 1 - (1 - sw[0]) * e, acc = S.map(() => 0);
      for (let i = 1; i < S.length; i++) acc[i] = acc[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]);
      const L = acc[acc.length - 1] * g; /* (the tip keeps its true size; only the thin start is drawn in tighter, into the bowl) */ cur = S.map((_, i) => { const dd = L * ((i / (SMOKE_N - 1)) ** (1 / Math.sqrt(g))); let j = 1; while (j < acc.length - 1 && acc[j] < dd) j++; const f = (dd - acc[j - 1]) / (acc[j] - acc[j - 1] || 1); /* (and it straightens as it draws in, towards a soft column: never a tight bend in a short strip) */ const x = S[j - 1][0] + (S[j][0] - S[j - 1][0]) * f, y = S[j - 1][1] + (S[j][1] - S[j - 1][1]) * f, k = 0.55 * e; return [x + (S[0][0] + 10 * Math.sin(dd / 40) - x) * k, y + (S[0][1] - dd - y) * k] as P2; }); continue; }
    const B = BY_LENGTH[k]; slim *= 1 - ease((t - s) / (d * 0.7));
    cur = cur.map((q, i) => { const u = i / (SMOKE_N - 1), f = ease((t - s - (1 - u) * lag) / d), o = Math.sin(Math.PI * f) * u * u;
      const x = q[0] + (B[i][0] - q[0]) * f, y = q[1] + (B[i][1] - q[1]) * f; return [x + sw[0] * o, y + sw[1] * o] as P2; }); }
  // (it breathes on its own: a slow wave down its length that fits the loop exactly)
  const w = (2 * Math.PI * 6) / T.end;
  return cur.map(([x, y], i) => { const u = i / (SMOKE_N - 1), k = Math.sin(u * Math.PI * 3 - t * w) * 2.6 * Math.sin(Math.PI * u) * (u > 0.05 ? 1 : 0); return [x + k, y + k * 0.5, 0] as V3; });
}
/** The smoke's own picture, laid straight along x from the bowl (0) to its tip (`SMOKE_L`): thin at the bowl, widening, round at the tip. */
function smokeArt(k = 1) {
  // (three or four big soft waves, no small ones; thickest in the middle, slim towards the round tip)
  // (a playful animal without a face: a thin tail at the bowl, a body, a narrow neck, then a round head with two soft ear tufts)
  const body = (u: number) => 2 + 13 * Math.sin(Math.PI * Math.min(1, u / 0.55) / 2) ** 1.3 - 6.5 * soft((u - 0.6) / 0.1);
  const head = (u: number) => 13.5 * Math.sqrt(Math.max(0, 1 - ((u - 0.93) / 0.1) ** 2));
  const L = SMOKE_L, w = (u: number) => k * Math.max(body(u), u > 0.8 ? head(u) : 0, u > 0.95 ? 11 : 0) + (1 - k) * 0.6;
  const bumps: [number, number, number][] = [[0.28, 0.1, 0.5], [0.46, 0.1, 0.6], [0.9, 0.025, 0.55], [0.965, 0.025, 0.55]];
  const svg = puffRibbon([[0, 0], [L * 0.5, 0], [L, 0]], w, bumps, [L + 40, L + 80, 1]);
  return { svg, box: [-14, -34, L + 30, 68] as [number, number, number, number] };
}
/** The turned face keeps its pupils where the turn puts them (a little up); `gaze` slides them inside their whites: [right, down], -1..1. */
function glance(svg: string, g?: [number, number]) {
  // (her held-back smile: wider than the kit's, with a lighter lower lip under the line so it reads on dark skin)
  svg = svg.replace(/<path d="M-7\.5,37 Q5,47\.5 18\.5,34\.5"([^>]*)stroke-width="5"([^>]*)\/>/, (_m, a, b) => `<path d="M-10,35.5 Q5,50 21,33 Q19,40 14,44 Q5,52 -4,45 Q-8,41 -10,35.5Z" fill="#C0705A"/><path d="M-3,45.5 Q5,49 12,45" fill="none" stroke="#E3957C" stroke-width="2" stroke-linecap="round" stroke-opacity=".8"/><path d="M-11,35 Q5,49.5 22,32.5"${a}stroke-width="4.6"${b}/><path d="M-11.5,33 L-10.5,36.5 M22.5,30.5 L21.5,34" fill="none" stroke="#5A2418" stroke-width="2.4" stroke-linecap="round"/>`);
  if (!g) return svg;
  return svg.replace(/class="fg-pu"( transform="translate\(([-\d.]+) ([-\d.]+)\)")?/g, (_m, _t, x, y) => `class="fg-pu" transform="translate(${n(+(x ?? 0) + g[0] * 3)} ${n(+(y ?? 0) + g[1] * 7)})"`);
}
/** The stool and the dabqaad on it, beside her. */
function stoolArt(x: number) {
  const g = 210, legs = [-24, 16].map((d) => mass([poly([[x + d, g - 44], [x + d + 7, g - 44], [x + d + 9, g], [x + d - 2, g]])], WOOD, { dx: -1, dy: -1 })).join('');
  const top = mass([poly(soften([[x - 34, g - 52], [x + 34, g - 52], [x + 32, g - 42], [x - 32, g - 42]], 3))], WOOD, { dx: -2, dy: -2 });
  const D = (a: number, b: number): P2 => [x + a, g - 52 + b];
  const pot = mass([poly(soften([D(-18, -44), D(-15, -32), D(-6, -26), D(-4, -12), D(-12, -6), D(-13, 0), D(13, 0), D(12, -6), D(4, -12), D(6, -26), D(15, -32), D(18, -44)], 3))], CLAY, { dx: -3, dy: -2, over: `<path d="${poly(oval(D(0, -44)[0], D(0, -44)[1], 18, 4.5, 22))}" fill="#3A160A"/><path d="${poly(oval(D(-2, -45)[0], D(-2, -45)[1], 9, 2.4, 16))}" fill="#FF7A2A"/>` });
  return `<ellipse cx="${x}" cy="${g + 2}" rx="44" ry="6" fill="#000" fill-opacity=".12"/>` + legs + top + pot;
}

export const somali6: Costume = {
  id: 'somali6', who: { body: 1, skin: SKIN_I, hair: 0, beard: 0 }, stance: STANCE, heads: [0, 30], swaps: [15],
  film: { bg: 'EFCDBB', at: [10, 52], high: 470 },
  body(f, F, k) {
    const v = F.view, B = DIRAC, bodyD = B.outline(v, 48, hemAt), shade = headShade(f, v, F.pose, 2, 10), legs = F.pose.legs;
    const foot = (i: 0 | 1) => {
      const a = legs[i][2], yaw = ((i ? 1 : -1) * (F.pose.feet?.[i].yaw ?? 8) * Math.PI) / 180, c = Math.cos(yaw), q = Math.sin(yaw), Pp = (x: number, y: number, z: number): P3 => [a[0] + x * c + z * q, y, a[2] + 3 - x * q + z * c], yd = (yaw * 180) / Math.PI;
      return mass([new Egg(Pp(0, 211, 16), [13.5, 4.5, 24], 0, yd).outline(v)], SOLE) + mass([new Egg(Pp(0, 207, 20), [12, 6, 18], -3, yd).outline(v)], FOOT, { dx: -2, dy: -2 });
    };
    const L = [0, 1].map((i) => legOf(i ? 1 : -1, legs[i][2]));
    const leg = (i: 0 | 1): Piece => ({ name: `leg${i}`, svg: mass([L[i].outline(v)], TROUS, { dx: -6, dy: -3, cast: [L[i].fold([[-30, 172], [-20, 190]], v, 4), L[i].fold([[30, 174], [24, 190]], v, 4)] }) + line(L[i].ring(() => 194, v), GOLD, 2.4), on: F.bag(i), deep: deepLathe(L[i], v), cell: 7 });
    // ---- the dirac as a heavy bell: deep folds from the shoulders to the dips of a soft hem, the inside showing in the dips
    const neck = (y: number): P2[] => Array.from({ length: 37 }, (_, q) => { const t = -180 + q * 10; return [t, y + 3 * Math.cos((t * Math.PI) / 180)]; });
    const band = B.patch([...neck(50), ...neck(56).reverse()], v);
    const inside = `<ellipse cx="${n(v.x([0, 0, 0]))}" cy="${n(YM(HEM) + 1)}" rx="${n(B.at(HEM).a * 0.84)}" ry="4" fill="${ROSE.sh}"/><ellipse cx="${n(v.x([0, 0, 0]))}" cy="${n(YM(HEM) + 2)}" rx="${n(B.at(HEM).a * 0.84)}" ry="6" fill="none" stroke="${ROSE.ink}" stroke-width="3"/>`;
    const petal = (a: number, r: number) => { const d = (a * Math.PI) / 180; return soften([[0, 0], [Math.cos(d - 0.42) * r * 0.62, Math.sin(d - 0.42) * r * 0.62], [Math.cos(d) * r, Math.sin(d) * r], [Math.cos(d + 0.42) * r * 0.62, Math.sin(d + 0.42) * r * 0.62]], 5); };
    const star = (r: number, q: number): P2[] => Array.from({ length: 16 }, (_, j) => { const a = (j * Math.PI) / 8 - Math.PI / 2, d = j % 2 ? q : r; return [Math.cos(a) * d, Math.sin(a) * d] as P2; });
    const bloom = fill(B.decal(-6, 166, star(27, 14), v), GOLD) + fill(B.decal(-6, 166, star(15, 8), v), '#F2B860') + fill(B.decal(-6, 166, oval(0, 0, 4.5, 4.5, 12), v), ROSE.c);
    const vine = line(B.line(soften([[-34, 186], [-16, 193], [2, 190], [22, 195], [42, 189]], 4), v), GOLD, 2.8);
    const FOLDS: [number, number][] = [[-67.5, -26], [-22.5, -8], [22.5, 8], [67.5, 26]];
    const folds = FOLDS.map(([t1, t0]) => B.fold([[t0, 64], [t0 + (t1 - t0) * 0.45, 128], [t1, hemAt(t1) - 1]], v, 9));
    const folds2 = [[-45, 150], [0, 160], [45, 150]].map(([t, y0]) => B.fold([[t, y0], [t, hemAt(t) - 1]], v, 5));
    const dress = mass([bodyD], ROSE, { dx: -14, dy: -5, cast: [shade, ...folds, ...folds2], over: bloom + vine + fill(folds.join('') + folds2.join(''), ROSE.sh, ' fill-opacity=".42"') + mass([band], { c: GOLD, sh: GOLD_SH, op: 0.4 }, { dx: -1, dy: -1 }) + line(B.ring((th) => hemAt(th) - 4.5, v), GOLD, 3.4) });
    const flare = { by: 'flare', d: (_p: V3, x: number, y: number): V3 => { const k = soft((y - 100) / (90 * KS)); return [x * 0.42 * k, -9 * k * k, 0]; } };
    // (the bent or turned hips push one front corner of the hem down: lift it back above the floor, rounded)
    const lag = { by: 'lag', d: (_p: V3, x: number, y: number): V3 => { const k = soft((y - YM(110)) / (90 * KS)); return [-10 * k * k, 0, 0]; } };
    const capeLag = { by: 'lag', d: (_p: V3, x: number, y: number): V3 => { const k = soft((y - 70) / 70); return [-8 * k * k, -2 * k, 0]; } };
    // (the bell turned back against her lean: most at the hem, nothing at the top, so the hem stays level when she stands)
    const level = { by: 'lvl', d: (_p: V3, x: number, y: number): V3 => { const w = 0.78 * soft((y - 60) / 120); return [-(y - 60) * w, x * w, 0]; } };
    const hemL = { by: 'hemL', d: (_p: V3, x: number, y: number): V3 => { const k = soft((y - YM(160)) / (50 * KS)), s = soft((-x - 10) / 70); return [7 * k * s, -32 * k * s * (0.6 + 0.4 * s), 0]; } };
    const hemR = { by: 'hemR', d: (_p: V3, x: number, y: number): V3 => { const k = soft((y - YM(160)) / (50 * KS)), s = soft((x - 10) / 70); return [-7 * k * s, -30 * k * s * (0.6 + 0.4 * s), 0]; } };
    // ---- the garbasaar over her shoulders: soft folds from under the chin, its border, and one end thrown over her far shoulder
    const C = CAPE, capeD = C.outline(v, 44, capeAt);
    const cfolds = [[-34, -50], [-12, -18], [10, 14], [32, 46]].map(([t0, t1]) => C.fold([[t0 * 0.5, 50], [t0, 72], [t1, capeAt(t1) - 2]], v, 6));
    const cedge = C.patch([...Array.from({ length: 37 }, (_, q): P2 => [-180 + q * 10, capeAt(-180 + q * 10) - 9]), ...Array.from({ length: 37 }, (_, q): P2 => [180 - q * 10, capeAt(180 - q * 10) + 1])], v);
    const throw1 = C.patch([[-24, 50], [-8, 56], [-30, 86], [-62, 74], [-74, 60]], v);
    const cape = mass([capeD], SHAWL, { dx: -8, dy: -4, cast: cfolds, over: (cedge ? mass([cedge], BORDER, { dx: -1, dy: -1 }) : '') + line(C.ring((th) => capeAt(th) - 9.5, v), GOLD, 2.4) + (throw1 ? mass([throw1], SHAWL_B, { dx: -3, dy: -3 }) : '') });
    // (in the turn the cloth opens into one wide soft disc, lagging a little behind her)
    const capeFlare = { by: 'flare', d: (_p: V3, x: number, y: number): V3 => { const k = soft((y - 52) / 90); return [x * 0.75 * k + 4 * k, -22 * k * k, 0]; } };
    const hangEnd = shawlBand([[-58, 78], [-66, 104], [-70, 132], [-68, 158]], () => 13, SHAWL_B, true, 30);
    const cuff = (i: 0 | 1) => clothCuff(k, i, { tone: ROSE, trim: GOLD, w: [14, 19], long: 11, back: 3 });
    const W: [number, number, number] = [15, 15, 15.5], far = F.far, near = F.near;
    /** An arm, its line, cuff and hand; `is`: shown only while `cardK` has this value (its hands too). */
    /** In the card her sleeves go under the garbasaar: the whole sleeve before it, the forearm again (from the elbow) after it. */
    const sleeve = (i: 0 | 1, sfx: string): Piece[] => { const when = { by: 'sleeveK', is: 1 }; return [...inkArm(k, i, W, ROSE, { name: `ink${i}${sfx}`, when }), k.arm(i, W, ROSE, { name: `arm${i}${sfx}`, when })] as Piece[]; };
    /** In the turn: only the cuffs and hands after the garbasaar (the sleeves come out from under its edge). */
    const ends = (i: 0 | 1, sfx: string): Piece[] => { const when = { by: 'spinK', is: 1 };
      const hs = [...k.hand(i, { part: 'back', tone: HTONE }), ...k.hand(i, { part: 'front', tone: HTONE })].map((h) => ({ ...h, name: h.name + sfx, when: h.when ? { ...h.when, and: when } : when })) as Piece[];
      return [...hs, bellSleeve(k, i, `cuff${i}${sfx}`, when)]; };
    const arm = (i: 0 | 1, sfx = '', is?: number, from?: number, by = 'cardK'): Piece[] => {
      const when = is === undefined ? undefined : { by, is };
      const hs = [...k.hand(i, { part: 'back', tone: HTONE }), ...k.hand(i, { part: 'front', tone: HTONE })].map((h) => ({ ...h, name: h.name + sfx, when: when ? { ...h.when!, and: when } : h.when }));
      return [...hs, ...inkArm(k, i, W, ROSE, { name: `ink${i}${sfx}`, when, from }), k.arm(i, W, ROSE, { name: `arm${i}${sfx}`, when, from }), Object.assign(cuff(i) as object, { name: `cuff${i}${sfx}` }, when ? { when } : {}) as Piece, ...cuffLine(k, i, 13, ROSE, { name: `end${i}${sfx}`, when })] as Piece[];
    };
    /** In the card the smoke's tip lies on the picture-left forearm: that forearm goes before the smoke, its cuff and hand after the head. */
    const armF = (i: 0 | 1): Piece[] => { if (i !== 0) return arm(i, 'f', 1, 1); const when = { by: 'cardK', is: 1 };
      const hs = [...k.hand(i, { part: 'back', tone: HTONE }), ...k.hand(i, { part: 'front', tone: HTONE })].map((h) => ({ ...h, name: h.name + 'f', when: { ...h.when!, and: when } })) as Piece[];
      return [...hs, Object.assign(cuff(i) as object, { name: `cuff${i}f`, when }) as Piece, ...cuffLine(k, i, 13, ROSE, { name: `end${i}f`, when })] as Piece[]; };
    const fore0: Piece[] = [...inkArm(k, 0, W, ROSE, { name: 'ink0p', when: { by: 'cardK', is: 1 }, from: 1 }), k.arm(0, W, ROSE, { name: 'arm0p', when: { by: 'cardK', is: 1 }, from: 1 })] as Piece[];
    const world = (name: string, svg: string, is: number): Piece => ({ name, svg, on: 'world', cell: 8, placed: true, when: { by: 'still', is } });
    const SA = smokeArt(), SS = smokeArt(0.5), smoke = (name: string, pic = SA): Piece => ({ kind: 'strip', name, fade: name, pic, line: 'smoke', at: Array.from({ length: SMOKE_N }, (_, i) => (i / (SMOKE_N - 1)) * SMOKE_L), round: 0, cols: 120, rows: 4 } as Piece);
    return [
      ...k.floor({ rx: 84 }),
      { name: 'stool', svg: stoolArt(150), on: 'world', cell: 8, placed: true },
      smoke('smoke0'), smoke('slim0', SS),
      { name: 'hangEnd', svg: hangEnd, on: (p: V3) => F.trunk(p[1]), cell: 8, placed: true },
      ...arm(far, 'b', 0, undefined, 'sleeveK'),
      { name: 'inside', svg: inside, on: F.robe(0.25), cell: 8, placed: true, morph: [flare, hemL, hemR, lag, level] },
      leg(far), k.foot(far, foot(far)), leg(near), k.foot(near, foot(near)),
      { name: 'neck', svg: fill(new Lathe([[40, 18, 18], [60, 20, 19]]).outline(v), SKIN.c), on: 'neck', cell: 40 },
      { name: 'dress', svg: dress, on: F.robe(0.25), deep: deepLathe(B.plain, v), cell: 8, morph: [k.breath(0.02), flare, hemL, hemR, lag, level] },
      world('capeBack', `<path d="M-74,96 C-96,100 -122,108 -138,124 C-146,138 -140,156 -126,166 C-110,172 -92,170 -78,162 Z" fill="${SHAWL.c}" stroke="${SHAWL.ink}" stroke-width="1.7" stroke-linejoin="round"/><path d="M-139,125 C-146,139 -140,156 -126,165 C-111,171 -93,169 -80,162" fill="none" stroke="${BORDER.c}" stroke-width="4.5" stroke-linecap="round"/><path d="M-142,124 C-150,140 -143,159 -127,169 C-111,175 -92,173 -78,165" fill="none" stroke="${GOLD}" stroke-width="2" stroke-linecap="round"/><path d="M-106,112 C-116,126 -120,140 -118,156" fill="none" stroke="${SHAWL.sh}" stroke-opacity=".45" stroke-width="2.2" stroke-linecap="round"/>`, 9),
      ...sleeve(far, 'c'), ...sleeve(near, 'c'),
      { name: 'cape', svg: cape, on: F.robe(0.25), deep: deepLathe(C, v), cell: 8, morph: [k.breath(0.02), capeFlare, capeLag] },
      ...fore0, smoke('smoke1'), smoke('slim1', SS),
      HEAD,
      ...arm(near, '', 0, undefined, 'sleeveK'), ...ends(near, 'h'), ...ends(far, 'h2'), ...armF(far), ...armF(near),
      world('capeFold', `<path d="M13,78 C15,88 15,96 20,103 C26,111 38,113 44,108 C34,100 28,88 26,76 Z" fill="${SHAWL.c}"/><path d="M13,78 C15,88 15,96 20,103 C26,111 38,113 44,108" fill="none" stroke="${SHAWL.ink}" stroke-width="1.7" stroke-linecap="round"/><path d="M22,84 C23,92 25,98 29,102" fill="none" stroke="${SHAWL.sh}" stroke-opacity="0.45" stroke-width="2.2" stroke-linecap="round"/>`, 9),
      smoke('smoke2'),
    ];
  },
  head(f, v) {
    const hole = HOOD.patch(RIM, v), cloth = HOOD.outline(v), shows = v.c > -0.3;
    const under = `<g opacity=".28"><path fill-rule="evenodd" d="M-200,-200H200V200H-200Z${shift(hole, 3, 6)}" fill="#8A2A1C"/></g>`;
    const folds = [[[-66, -14], [-64, 18], [-48, 44], [-20, 58]], [[64, 26], [48, 44], [28, 56]], [[150, -14], [156, 20], [150, 54]], [[-30, 54], [-10, 64]], [[34, 54], [14, 64]]].map((q) => HOOD.fold(q as P2[], v, 6));
    const edge = HOOD.patch([...RIM, ...RIM.map(([t, y]) => [t * 1.12, y * 1.08 + 1] as P2).reverse()], v);
    return [
      { name: 'well', svg: fill(curve(RIM.map(([t, y]) => { const p = HOOD.pt(t, y); return [v.x(p), y] as P2; }), true), '#C9663E'), deep: () => 20, on: 'head' },
      { name: 'face', svg: (q) => `<g transform="translate(${n(v.s * 5)} 0)">${inside(HEAD_D, glance(bareFace(f, v, q, under), q.gaze))}</g>`, deep: bareDeep(v), on: 'head', cell: 9 },
      { name: 'lit', svg: (() => { const at = (x: number, y: number, z: number) => { const [X, Y] = v.at([x, y, z]); return [n(X + v.s * 5), n(Y)]; }; const [cx, cy] = at(-25, 26, 40), [nx, ny] = at(7, 13, 54);
        return `<ellipse cx="${cx}" cy="${cy}" rx="9" ry="5.5" transform="rotate(-12 ${cx} ${cy})" fill="#A0633C" fill-opacity=".55"/><ellipse cx="${nx}" cy="${ny}" rx="3.2" ry="4" fill="#A9693F"/>`; })(), deep: (x: number, y: number) => bareDeep(v)(x, y) + 1, on: 'head', cell: 9 },
      { name: 'hood', svg: mass([cloth], SHAWL, { dx: -9, dy: -7, cut: shows ? hole : undefined, cast: folds, over: (shows && edge ? mass([edge], BORDER, { dx: -2, dy: -2 }) : '') + (shows ? `<path d="${curve(RIM.map(([t, y]) => { const p = HOOD.pt(t, y); return v.at(p); }), true)}" fill="none" stroke="${SHAWL.ink}" stroke-width="2.4"/>` : '') }), deep: (x: number, y: number) => deepLathe(HOOD, v)(x, Math.max(y, -58)), on: 'head', cell: 9 },
    ];
  },
  play: {
    open: 0, loop: T.end, base: { flare: 0, hemL: 0, hemR: 0, lvl: 0, ...LEAN }, beats,
    faces: {
      warm: { xp: 'happy', gaze: [0.9, -0.5], act: { mouth: 'smile', low: [0.4, 0.4], lids: { l: [0.2, 0.2], r: [0.2, 0.2], arch: 0.6 }, smooth: true } },
      fan: { xp: 'happy', gaze: [0.8, 0.6], act: { mouth: 'smile', low: [0.5, 0.5], lids: { l: [0.35, 0.35], r: [0.35, 0.35], arch: 0.7 }, smooth: true } },
      spot: { xp: 'happy', gaze: [-1, 0.7], act: { mouth: 'oh', low: [0, 0], brow: [[5, 0, 0.7], [5, 0, 0.7]], lids: { l: [0, 0], r: [0, 0], arch: 1 }, smooth: true } },
      sigh: { xp: 'kind', gaze: [-0.4, 1], act: { mouth: 'worry', low: [0, 0], lids: { l: [0.05, 0.5], r: [0.05, 0.5], arch: 0.4 }, smooth: true } },
      spin: { xp: 'happy', gaze: [1, 0.1], act: { mouth: 'worry', low: [0, 0], brow: [[4, 0, 0.6], [2, 0, 0.3]], lids: { l: [0.1, 0.1], r: [0.1, 0.1], arch: 0.8 }, smooth: true } },
      spin2: { xp: 'happy', gaze: [-1, 0.3], act: { mouth: 'oh', low: [0, 0], brow: [[2, 0, 0.3], [4, 0, 0.6]], lids: { l: [0.1, 0.1], r: [0.1, 0.1], arch: 0.8 }, smooth: true } },
      stare: { xp: 'happy', gaze: [0.6, 1], act: { mouth: 'oh', low: [0, 0], brow: [[5, 0, 0.7], [5, 0, 0.7]], lids: { l: [0, 0], r: [0, 0], arch: 1 }, smooth: true } },
      squeeze: { xp: 'happy', gaze: [1, 0.5], act: { mouth: 'smile', low: [0.7, 0.7], lids: { l: [0.6, 0.6], r: [0.6, 0.6], arch: 0.9 }, smooth: true } },
      giggle: { xp: 'happy', gaze: [0.4, -0.2], act: { mouth: 'grin', low: [0.9, 0.9], lids: { l: [1, 1], r: [1, 1], arch: 1, shut: true }, smooth: true } },
      peek: { xp: 'happy', gaze: [-0.5, 1], act: { mouth: 'smile', low: [0.2, 0.2], lids: { l: [0.3, 0.3], r: [0.3, 0.3], arch: 0.7 }, smooth: true } },
      twist: { xp: 'happy', gaze: [1, 0.1], act: { mouth: 'oh', low: [0, 0], brow: [[3, 0, 0.5], [3, 0, 0.5]], lids: { l: [0.1, 0.1], r: [0.1, 0.1], arch: 0.8 }, smooth: true } },
      wow: { xp: 'happy', gaze: [-1, 0.3], act: { mouth: 'grin', low: [0.6, 0.6], brow: [[6, 0, 0.8], [6, 0, 0.8]], lids: { l: [0, 0], r: [0, 0], arch: 1 }, smooth: true } },
      card: { xp: 'happy', gaze: [1, 0.5], act: { mouth: 'smile', low: [0.45, 0.45], lids: { l: [0.18, 0.18], r: [0.18, 0.18], arch: 0.6 }, smooth: true } },
    },
    mood: [[0, 'fan'], [T.stare - 0.06, 'stare'], [T.spot - 0.08, 'spot'], [T.spin - 0.06, 'spin'], [T.spin + 0.45, 'spin2'], [T.spin + 0.85, 'spin'], [T.sigh - 0.06, 'sigh'], [T.peek - 0.06, 'peek'], [T.twist - 0.06, 'twist'], [T.wow - 0.06, 'wow'], [T.giggle - 0.04, 'giggle'], [T.back + 0.1, 'fan']],
    hands: [[[0, 'hip'], [T.stare, 'open'], [T.spot, 'flat'], [T.spin, 'flat'], [T.sigh, 'loose'], [T.peek, 'open'], [T.twist, 'flat'], [T.wow, 'open'], [T.giggle, 'fist'], [T.back + 0.3, 'hip']], [[0, 'flat'], [T.stare, 'open'], [T.spot, 'open'], [T.spin, 'flat'], [T.sigh, 'loose'], [T.peek, 'loose'], [T.twist, 'flat'], [T.wow, 'open'], [T.giggle, 'flat'], [T.back, 'flat']]],
    play({ t, C }) {
      // (every change of pose carries her weight across: the foot that leaves the floor lifts on the way)
      beats.forEach((b, k) => { const u = (t - b.at) / (b.in * 1.1); if (u > 0 && u < 1) { const i = (k % 2) as 0 | 1, l = Math.sin(Math.PI * u); C[`y${i}`] -= l * 12; C[`heel${i}`] += l * 16; } });
    },
    own(q: Now) {
      const { t, C, p } = q; p.flare = C.flare; p.hemL = C.hemL ?? 0; p.hemR = C.hemR ?? 0; p.lag = lagAt(t); p.lvl = (((C.roll ?? 0) * Math.PI) / 180) * -0.8;
      p.cardK = t > T.peek + 0.1 && t < T.back + 0.2 ? 1 : 0; p.sleeveK = 0;
      q.L.smoke = smokeAt(t); { const now = SMOKE_LAYER.filter(([a]) => t > a), [a, l] = now[now.length - 1], [, was] = now[now.length - 2] ?? [0, 0], k = Math.min(1, (t - a) / 0.034); for (const i of [0, 1, 2]) { const on = (i === l ? k : 0) + (i === was && i !== l ? 1 - k : 0); p[`smoke${i}`] = on * (i < 2 ? Math.max(0, 1 - slim * 4) : 1); if (i < 2) p[`slim${i}`] = on * Math.min(1, slim * 8); } }
      const at = (a: number, b: number) => t > a + 0.25 && t < b;
      p.still = at(T.fan, T.spot) ? 3 : at(T.spot, T.spin) ? 4 : at(T.spin, T.sigh) ? 1 : at(T.sigh, T.peek) ? 5 : 0;
      p.spinK = p.still ? 1 : 0; p.sleeveK = p.cardK || p.spinK ? 1 : 0;
    },
  },
};
