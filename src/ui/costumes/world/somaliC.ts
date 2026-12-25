// The Somali dirac and garbasaar, round 3 (25 Dec): a long loose dirac to the shoes in deep rose with one big gold blossom,
// a sunset garbasaar over her head and round her, red border, gold edge; a clay dabqaad on a little stool beside her.
// Story: she fans her shawl over the incense so it will smell nice, but the smoke has a will of its own, like a cat: it
// slips past, she turns after it and winds herself up in her own cloth, gives up with a sigh, and then it comes by itself,
// curls round her shoulders and settles. She keeps quite still so as not to scare it, and smiles.
import { Egg, Lathe, curve, fill, leaf, line, mass, oval, poly, soften, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { COSTUME_KIT } from '../../figure';
import { type V3 } from '../../rig/skeleton';
import { deepLathe, HEAD, type Costume, type Move, type Now, type Piece, type Pose } from '../kit/build';
import { soft, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { clothCuff } from '../kit/parts';
import { somali } from './somali';

const ROSE: Tone = { c: '#B8344A', sh: '#5C0F26', op: 0.5, hi: '#D85A68', ink: '#3E0818' } as Tone;
const SHAWL: Tone = { c: '#F58A2C', sh: '#A8331C', op: 0.46, hi: '#FFB55E', ink: '#6A1A0C' } as Tone, SHAWL_B: Tone = { c: '#E0701E', sh: '#8E2A14', op: 0.46 } as Tone;
const BORDER: Tone = { c: '#9E1E34', sh: '#4E0A1C', op: 0.5 } as Tone, GOLD = '#FFD25A', GOLD_SH = '#B07A1A';
const CLAY: Tone = { c: '#C8693E', sh: '#6A2412', op: 0.5 } as Tone, WOOD: Tone = { c: '#8A5A34', sh: '#3E2412', op: 0.5 } as Tone, SOLE: Tone = { c: '#7A3A22', sh: '#3A160A', op: 0.4 };
const SMOKE = '#E4E1EA', SMOKE_SH = '#A9A3BE', SMOKE_HI = '#FBFAFD';
const n = (x: number) => Math.round(x * 100) / 100, SKIN_I = 6, SKIN: Tone = { c: COSTUME_KIT.skin[SKIN_I][0], sh: COSTUME_KIT.skin[SKIN_I][1], op: 0.8 };

/** The dirac: easy at the shoulders, falling loose and widening evenly to the shoes; no waist anywhere. */
const DIRAC = new Lathe([[48, 26, 24], [58, 39, 33], [72, 47, 39], [92, 49, 40], [112, 51, 42], [132, 55, 45], [160, 60, 49], [186, 65, 53], [202, 68, 55], [206, 64, 52]]);
const HEM = 203, DEG = 10;

const STANCE: Stance<SuitPose> = { deg: DEG, pose: {
  still: true, xp: 'happy', post: { hip: 3, chest: -4, hips: 0, shoulders: 0.04 },
  arms: [{ s: [-36, 84, 0], e: [-50, 122, -4], h: [-48, 156, 8] }, { s: [36, 84, 0], e: [52, 122, 6], h: [54, 156, 12] }],
  legs: [[[-14, 138, 0], [-14, 168, 6], [-14, 199, 10]], [[14, 138, 0], [15, 168, 4], [16, 199, 2]]], feet: [{ yaw: 14 }, { yaw: 6 }],
  head: { turn: 10, tilt: -4, gaze: [0, 0] },
} };

/** Turning after the smoke: the widest picture. Mid-turn, the dress a bell, one arm up and caught in the shawl, the other
 *  wound across her, a foot off the floor under the hem. */
const SPIN: Pose = { a0: -138, b0: -118, u0: 50, f0: 46, a1: 150, b1: 200, roll: -8, bend: -6, bend2: -4, twist: 8, flare: 1, hy: -26, hr: -12, hp: 6,
  heel0: 18, heel1: 50, x1: 26, y1: -26, x0: -10, px: 4, py: -2 };
/** The shop card: shoulders up, elbows in, on her toes, eyes sideways on the smoke round her, a held-back smile. */
const CARD: Pose = { s0: -9, s1: -14, a0: 70, b0: -10, u0: 40, f0: 34, a1: 108, b1: -172, u1: 40, f1: 32, heel0: 56, heel1: 52, py: -9, tall: 1.03, hy: 22, hr: 10, hp: -4, roll: 2, flare: 0.25 };

const T = { spin: 1.0, card: 3.0, back: 5.0, end: 6.0 };
const beats: Move[] = [
  { at: T.spin, in: 0.4, feel: 'soft', to: SPIN },
  { at: T.card, in: 0.4, feel: 'soft', to: CARD },
  { at: T.back, in: 0.5, feel: 'soft', to: 'rest' },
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
function shawlBand(P: P2[], w: (u: number) => number, tone: Tone, fringe = true, m = 64) {
  const S = curveAt(P, m), N = S.map((p, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(m, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] as P2; });
  const side = (k: number, d = 0) => S.map(([x, y], i) => [x + N[i][0] * (w(i / m) * k + d), y + N[i][1] * (w(i / m) * k + d)] as P2);
  const edge = side(1), inner = side(1, -11), body = poly([...side(-1), ...edge.reverse()]);
  const border = poly([...side(1), ...side(1, -11).reverse()]), dots = side(1, -5.5).filter((_, i) => i % 4 === 2).map(([x, y]) => `<circle cx="${n(x)}" cy="${n(y)}" r="2.2" fill="${GOLD}"/>`).join('');
  void inner;
  const end = S[m], en = N[m], tip = Array.from({ length: 9 }, (_, j) => { const u = j / 8 * 2 - 1, x = end[0] + en[0] * w(1) * u, y = end[1] + en[1] * w(1) * u, a = Math.atan2(S[m][1] - S[m - 1][1], S[m][0] - S[m - 1][0]); return `M${n(x)},${n(y)}l${n(Math.cos(a) * 9)},${n(Math.sin(a) * 9)}`; }).join('');
  return (fringe ? line(tip, GOLD, 3) : '') + mass([body], tone, { dx: -6, dy: -4, over: mass([border], BORDER, { dx: -2, dy: -1, over: dots }) + line(curve(side(1, 0.5)), GOLD, 2.4) });
}

// ---------- the two stills' cloth, in the picture's own place (measured on the posed frames; the film will put them on bones)
function spinShawl() {
  // (behind: the long end thrown out wide on the turn, a big spiral sweep to her right, curling up)
  const back = shawlBand([[18, 62], [64, 78], [112, 72], [152, 50], [176, 18]], (u) => 20 + 22 * u, SHAWL_B);
  // (in front: wound round her from her raised arm, across her chest, round her hip)
  const front = shawlBand([[-80, 30], [-56, 54], [-24, 80], [12, 100], [42, 118], [40, 138]], (u) => 15 + 6 * Math.sin(u * Math.PI), SHAWL, false);
  const wrap = shawlBand([[-66, 128], [-49, 132], [-32, 128]], () => 7, SHAWL, false, 16) + shawlBand([[-66, 142], [-49, 147], [-32, 143]], () => 7, SHAWL, false, 16);
  return { back, front, wrap };
}
function cardSmoke() {
  // (two wide loops round her, broader than she is, tilted a little: one round her shoulders, one round her middle; the back
  //  half of each behind her, the front half over her, thick and soft, thinning where it turns away; the end over her forearm)
  const ring = (cx: number, cy: number, rx: number, ry: number, tilt: number, a0: number, a1: number): P2[] => Array.from({ length: 13 }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / 12) * Math.PI) / 180, x = Math.cos(a) * rx, y = Math.sin(a) * ry, r = (tilt * Math.PI) / 180; return [cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)] as P2; });
  const W = (a: number, b: number) => (u: number) => (a + (b - a) * Math.sin(u * Math.PI)) * (1 + 0.1 * Math.sin(u * Math.PI * 5) + 0.04 * Math.sin(u * Math.PI * 11));
  const back = ribbon(ring(6, 70, 92, 26, -10, 176, 364), W(9, 13), SMOKE, SMOKE_SH, SMOKE_HI) + ribbon(ring(8, 142, 112, 22, 6, 176, 364), W(8, 12), SMOKE, SMOKE_SH, SMOKE_HI);
  const front = ribbon(ring(8, 142, 112, 22, 6, -6, 186), W(10, 17), SMOKE, SMOKE_SH, SMOKE_HI) + ribbon(ring(6, 70, 92, 26, -10, -10, 190), W(10, 18), SMOKE, SMOKE_SH, SMOKE_HI);
  const tail = ribbon([[92, 78], [70, 88], [48, 94], [34, 104], [30, 118], [34, 128]], (u) => 12 * (1 - u) + 3, SMOKE, SMOKE_SH, SMOKE_HI, 40);
  return { back, front: front + tail };
}
/** The stool and the dabqaad on it, beside her. */
function stoolArt(x: number) {
  const g = 210, legs = [-24, 16].map((d) => mass([poly([[x + d, g - 44], [x + d + 7, g - 44], [x + d + 9, g], [x + d - 2, g]])], WOOD, { dx: -1, dy: -1 })).join('');
  const top = mass([poly(soften([[x - 34, g - 52], [x + 34, g - 52], [x + 32, g - 42], [x - 32, g - 42]], 3))], WOOD, { dx: -2, dy: -2 });
  const D = (a: number, b: number): P2 => [x + a, g - 52 + b];
  const pot = mass([poly(soften([D(-18, -44), D(-15, -32), D(-6, -26), D(-4, -12), D(-12, -6), D(-13, 0), D(13, 0), D(12, -6), D(4, -12), D(6, -26), D(15, -32), D(18, -44)], 3))], CLAY, { dx: -3, dy: -2, over: `<path d="${poly(oval(D(0, -44)[0], D(0, -44)[1], 18, 4.5, 22))}" fill="#3A160A"/><path d="${poly(oval(D(-2, -45)[0], D(-2, -45)[1], 9, 2.4, 16))}" fill="#FF7A2A"/>` });
  return `<ellipse cx="${x}" cy="${g + 2}" rx="44" ry="6" fill="#000" fill-opacity=".12"/>` + legs + top + pot;
}

export const somaliC: Costume = {
  id: 'somaliC', who: { body: 1, skin: SKIN_I, hair: 0, beard: 0 }, stance: STANCE, heads: [0, 30], swaps: [15],
  film: { bg: 'F5E0D6', at: [10, 52], high: 470 },
  body(f, F, k) {
    const v = F.view, B = DIRAC, bodyD = B.outline(v, 48, HEM), shade = headShade(f, v, F.pose, 2, 10), legs = F.pose.legs;
    const foot = (i: 0 | 1) => {
      const a = legs[i][2], yaw = ((i ? 1 : -1) * (F.pose.feet?.[i].yaw ?? 8) * Math.PI) / 180, c = Math.cos(yaw), q = Math.sin(yaw), Pp = (x: number, y: number, z: number): P3 => [a[0] + x * c + z * q, y, a[2] + 3 - x * q + z * c], yd = (yaw * 180) / Math.PI;
      return mass([new Egg(Pp(0, 210, 12), [13.5, 4.5, 24], 0, yd).outline(v)], SOLE) + mass([new Egg(Pp(0, 206, 16), [12, 6, 18], -3, yd).outline(v)], { c: SKIN.c, sh: SKIN.sh, op: 0.5 }, { dx: -2, dy: -2 });
    };
    // ---- the dirac: one big gold blossom low on the front, a gold hem, a gold neck band, long soft folds
    const neck = (y: number): P2[] => Array.from({ length: 37 }, (_, q) => { const t = -180 + q * 10; return [t, y + 3 * Math.cos((t * Math.PI) / 180)]; });
    const band = B.patch([...neck(50), ...neck(56).reverse()], v);
    const petal = (a: number, r: number, cx: number, cy: number) => { const d = (a * Math.PI) / 180, P: P2[] = soften([[cx, cy], [cx + Math.cos(d - 0.42) * r * 0.62, cy + Math.sin(d - 0.42) * r * 0.62], [cx + Math.cos(d) * r, cy + Math.sin(d) * r], [cx + Math.cos(d + 0.42) * r * 0.62, cy + Math.sin(d + 0.42) * r * 0.62]], 5); return P; };
    const bloom = [0, 45, 90, 135, 180, 225, 270, 315].map((a) => fill(B.decal(-6, 168, petal(a - 90, 26, 0, 0), v), a % 90 ? '#F2B860' : GOLD)).join('') + fill(B.decal(-6, 168, oval(0, 0, 8, 8, 16), v), ROSE.c) + fill(B.decal(-6, 168, oval(0, 0, 4.5, 4.5, 12), GOLD === GOLD ? v : v), GOLD);
    const vine = line(B.line(soften([[-30, 186], [-14, 192], [4, 190], [22, 194], [40, 188]], 4), v), GOLD, 2.6);
    const folds = [[-44, 120, 198, -8], [-14, 126, 200, -3], [30, 122, 198, 6], [58, 120, 196, 9]].map(([t, y0, y1, b]) => B.fold([[t, y0], [t + b * 0.5, (y0 + y1) / 2], [t + b, y1]], v, 6));
    const dress = mass([bodyD], ROSE, { dx: -14, dy: -5, cast: [shade, ...folds], over: bloom + vine + mass([band], { c: GOLD, sh: GOLD_SH, op: 0.4 }, { dx: -1, dy: -1 }) + line(B.ring(() => 199, v), GOLD, 3.4) });
    const flare = { by: 'flare', d: (_p: V3, x: number, y: number): V3 => { const k = soft((y - 100) / 90); return [x * (x < 0 ? 0.95 : 0.6) * k, -10 * k * k - 0.03 * Math.abs(x) * k, 0]; } };
    const cuff = (i: 0 | 1) => clothCuff(k, i, { tone: ROSE, trim: GOLD, w: [13, 17], long: 12 });
    const W: [number, number, number] = [15, 15, 15.5], far = F.far, near = F.near;
    const arm = (i: 0 | 1): Piece[] => [...k.hand(i, { part: 'back' }), ...k.hand(i, { part: 'front' }), k.arm(i, W, ROSE), cuff(i)];
    // ---- the shoulder drape of the garbasaar (her rest, and the film): over the far shoulder, down her back
    const SP = spinShawl(), SM = cardSmoke();
    const world = (name: string, svg: string, is: number): Piece => ({ name, svg, on: 'world', cell: 8, placed: true, when: { by: 'still', is } });
    return [
      ...k.floor({ rx: 76 }),
      world('stool', stoolArt(-150), 0), world('stool2', stoolArt(-150), 1), world('stool3', stoolArt(150), 2),
      world('swirlBack', SP.back, 1), world('smokeBack', SM.back, 2),
      ...(far === 1 ? arm(1) : []), ...(far === 0 ? arm(0) : []),
      k.foot(far, foot(far)), k.foot(near, foot(near)),
      { name: 'neck', svg: fill(new Lathe([[40, 18, 18], [60, 20, 19]]).outline(v), SKIN.c), on: 'neck', cell: 40 },
      { name: 'dress', svg: dress, on: F.robe(0.25), deep: deepLathe(B, v), cell: 8, morph: [k.breath(0.02), flare] },
      world('swirlFront', SP.front, 1),
      HEAD,
      ...(near === 1 ? arm(1) : []), ...(near === 0 ? arm(0) : []),
      { name: 'swirlWrap', svg: SP.wrap, on: 'hand0', cell: 8, placed: true, when: { by: 'still', is: 1 } }, world('smokeFront', SM.front, 2),
    ];
  },
  head: somali.head,
  play: {
    open: 0, loop: T.end, base: { flare: 0 }, beats,
    faces: {
      warm: { xp: 'happy', gaze: [0, 0] },
      spin: { xp: 'wow', gaze: [0.9, 0.25], act: { mouth: 'oh' } },
      card: { xp: 'kind', gaze: [0.9, 0.3], act: { mouth: 'side' } },
    },
    mood: [[0, 'warm'], [T.spin, 'spin'], [T.card, 'card'], [T.back, 'warm']],
    hands: [[[0, 'flat'], [T.spin, 'fist'], [T.card, 'flat'], [T.back, 'flat']], [[0, 'flat'], [T.spin, 'fist'], [T.card, 'flat'], [T.back, 'flat']]],
    own(q: Now) {
      const { t, C, p } = q; p.flare = C.flare;
      p.still = t > T.spin + 0.3 && t < T.card ? 1 : t > T.card + 0.3 && t < T.back ? 2 : 0;
    },
  },
};
