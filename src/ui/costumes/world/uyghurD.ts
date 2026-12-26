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
const DRESS = new Lathe([[48, 26, 24], [58, 40, 34], [72, 47, 40], [86, 51, 43], [100, 59, 48], [122, 71, 56], [148, 84, 64], [174, 96, 72], [198, 104, 77], [208, 103, 76]]);
const HEM = 203, DEG = 10;
/** Crouched: the same atlas a quarter of its height lower, its hem spread wide and lying on the floor in soft folds. */
const CROUCH = new Lathe([[48, 26, 24], [58, 40, 34], [72, 47, 40], [86, 51, 43], [100, 59, 48], [122, 72, 57], [144, 90, 68], [162, 108, 80], [172, 116, 85], [178, 115, 84]]);
const HEM_C = 174, CR = 29;
const hemAtC = (th: number) => HEM_C + 2 * Math.cos((th * Math.PI) / 180) + 2.4 * Math.cos((6 * th * Math.PI) / 180);
const hemAt = (th: number) => HEM + 2.5 * Math.cos((th * Math.PI) / 180) + 3 * Math.cos((7 * th * Math.PI) / 180);
/** The short velvet vest, open at the front, ending just under the chest. */
const VEST = new Lathe([[50, 28, 26], [60, 42, 37], [74, 49, 42], [88, 52.5, 44.5]]);
/** The white silk scarf falling from the head over her shoulders: shorter than the Somali cape, its hem in soft waves. */
const CAPE = new Lathe([[44, 30, 28], [56, 47, 42], [68, 58, 49], [80, 63, 52], [92, 65, 54], [104, 67, 55.5], [116, 69, 57]]);
const capeAt = (th: number) => 96 + 12 * Math.cos((th * Math.PI) / 180) ** 2 * (Math.cos((th * Math.PI) / 180) > 0 ? 1 : 0.4) + 3 * Math.cos((6 * th * Math.PI) / 180);
const HOOD = new Lathe([[-72, 0, 0], [-68, 27, 28, 0, -2], [-55, 49, 51, 0, -2], [-34, 61, 61, 0, -2], [0, 63, 60, 0, -2], [26, 60, 56, 0, -1], [44, 53, 49], [56, 46, 43], [64, 41, 39], [70, 35, 33], [74, 26, 25]]);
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
const PROUD: Pose = { hemL: 1, hemR: 1, w0: 10, w1: -10, s0: 2, s1: 2, a0: 150, b0: 120, u0: 36, f0: 30, a1: 30, b1: 60, u1: 36, f1: 30, roll: 2, bend: -4, bend2: -2, twist: 0, flare: 0.5, hy: -10, hr: 6, hp: 10, heel0: 0, heel1: 22, x0: 0, x1: -10, y0: 0, y1: 0, px: 0, py: -4, tall: 1.03 };
/** 2, the empty front: two fingers lift the skirt a little at each side, chin on her chest, looking down at it. */
const LOOK: Pose = { hemL: 1, hemR: 1, w0: 24, w1: -24, s0: 6, s1: 6, a0: 148, b0: 128, u0: 34, f0: 28, a1: 40, b1: -8, u1: 34, f1: 28, roll: -6, bend: 30, bend2: 22, twist: 6, flare: 0.55, hy: 8, hr: -8, hp: -30, heel0: 16, heel1: 0, x0: -4, x1: 4, y0: 0, y1: 0, px: 0, py: 9, tall: 0.96, brow: -1 };
/** 3, her back to us (the turned picture), so the mover holds her at rest. */
const TURN: Pose = { ...PROUD, hemL: 0, hemR: 0, flare: 0, roll: 14, bend: 0, bend2: 0, px: -24, py: 0, hp: 0, hy: 0, hr: 0, heel1: 0, x1: 0 };
/** 4, the whirl: a wide bell, arms out, up on her toes. */
const WHIRL: Pose = { hemL: 0, hemR: 0, w0: 0, w1: 0, s0: 0, s1: 0, a0: 178, b0: 190, u0: 38, f0: 32, a1: 2, b1: -10, u1: 38, f1: 32, roll: -6, bend: -6, bend2: -4, twist: 10, flare: 1, hy: 20, hr: -12, hp: 2, heel0: 8, heel1: 12, x0: -4, x1: 16, y0: 0, y1: -18, px: 0, py: -12, tall: 1.06 };
/** 5, coaxing: a slight crouch, trunk upright, turned to the side, an open palm held out beside the skirt; the other hand behind her. */
const COAX: Pose = { hemL: 0, hemR: 0, w0: -10, w1: 0, s0: 0, s1: 0, a0: 145, b0: 120, u0: 38, f0: 32, a1: 60, b1: 110, u1: 30, f1: 24, roll: 0, bend: 0, bend2: 0, twist: 0, flare: 0, hy: -20, hr: 14, hp: -14, heel0: 0, heel1: 0, x0: -10, x1: 10, y0: 0, y1: 0, px: -4, py: CR, tall: 1 };
const HOLD = [PROUD, LOOK, TURN, WHIRL, COAX];
const T0 = 0.6, STEP = 1.2, LOOP = T0 + STEP * HOLD.length + 0.8;
const beats: Move[] = [{ at: 0, in: 0.01, feel: 'snap', to: 'rest' }, ...HOLD.map((to, i): Move => ({ at: T0 + STEP * i, in: 0.3, feel: 'soft', to })), { at: LOOP - 0.6, in: 0.5, to: 'rest' }];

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
let turnedBack = false;
export const uyghurD: Costume = {
  id: 'uyghurD', who: { body: 1, skin: SKIN_I, hair: 0, beard: 0 }, stance: STANCE, heads: [0, 30], swaps: [15],
  film: { bg: '8FE3C6', at: [0, 40], high: 470 },
  spin: { n: 9, face: 'call', hands: ['fist', 'fist'], pose: TURNED as never },
  body(f, F, k) {
    const v = F.view, B = DRESS, shade = headShade(f, v, F.pose, 2, 10), legs = F.pose.legs, back = v.c < 0; turnedBack = back;
    const foot = (i: 0 | 1) => {
      const a = legs[i][2], yaw = ((i ? 1 : -1) * (F.pose.feet?.[i].yaw ?? 8) * Math.PI) / 180, c = Math.cos(yaw), q = Math.sin(yaw), Pp = (x: number, y: number, z: number): P3 => [a[0] + x * c + z * q, y, a[2] + 3 - x * q + z * c], yd = (yaw * 180) / Math.PI;
      return mass([new Egg(Pp(0, 211, 16), [13.5, 4.5, 24], 0, yd).outline(v)], SOLE) + mass([new Egg(Pp(0, 207, 20), [12, 6, 18], -3, yd).outline(v)], FOOT, { dx: -2, dy: -2 });
    };
    const make = (B: Lathe, hemAt: (th: number) => number, HEM: number, dx = -14) => {
      const bodyD = B.outline(v, 48, hemAt);
      // ---- the atlas bell: deep folds from under the vest to the dips of a soft hem, the inside showing in the dips
      const inside = `<ellipse cx="${n(v.x([0, 0, 0]))}" cy="${HEM - 1}" rx="${n(B.at(HEM).a * 0.84)}" ry="4" fill="${ATLAS.sh}"/><ellipse cx="${n(v.x([0, 0, 0]))}" cy="${HEM}" rx="${n(B.at(HEM).a * 0.84)}" ry="4" fill="none" stroke="${ATLAS.ink}" stroke-width="3"/>`;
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
      const LAYS = [stack(-1) + stack(1), stack(1) + almond(-30, HEM - 54, 80, 48, BOLD), almond(-70, 150, 88, 50, COOL) + almond(-92, 130, 128, 40, COOL) + stack(1)];
      // (a fist that gathers the skirt pulls a fold down from it)
      const gather = [1, -1].map((s) => B.fold([[s * 64, 128], [s * 58, 160], [s * 50, hemAt(s * 50) - 2]], v, 9)).join('');
      const dressArt = (lay: number) => mass([bodyD], ATLAS, { dx, dy: -5, cast: [shade, ...folds, ...folds2], over: fill(folds.join('') + folds2.join(''), ATLAS.sh, ' fill-opacity=".42"') + LAYS[lay] + line(B.ring((th) => hemAt(th) - 4.5, v), GOLD, 3.4) });
      return { inside, gather, dressArt };
    };
    const STAND = make(DRESS, hemAt, HEM), LOW = make(CROUCH, hemAtC, HEM_C, -16);
    const flare = { by: 'flare', d: (_p: V3, x: number, y: number): V3 => { const s = soft((y - 90) / 110); return [x * 0.5 * s, -10 * s * s, 0]; } };
    const lag = { by: 'lag', d: (_p: V3, x: number, y: number): V3 => { const s = soft((y - 110) / 90); return [-10 * s * s, 0, 0]; } };
    const hemL = { by: 'hemL', d: (_p: V3, x: number, y: number): V3 => { const s = soft((y - 150) / 55), w = soft((-x - 10) / 80); return [10 * s * w, -26 * s * w * (0.6 + 0.4 * w), 0]; } };
    const hemR = { by: 'hemR', d: (_p: V3, x: number, y: number): V3 => { const s = soft((y - 150) / 55), w = soft((x - 10) / 80); return [-10 * s * w, -24 * s * w * (0.6 + 0.4 * w), 0]; } };
    const MORPH = [k.breath(0.02), flare, hemL, hemR, lag];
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
    const arm = (i: 0 | 1, sfx = '', when?: { by: string; is: number }): Piece[] => {
      const hs = [...k.hand(i, { part: 'back', tone: HTONE }), ...(sfx === 'b' || back ? [] : [bunch(i) as never]), ...k.hand(i, { part: 'front', tone: HTONE })].map((h) => ({ ...h, name: h.name + sfx, when: when ? (h.when ? { ...h.when, and: when } : when) : h.when }));
      return [...hs, ...inkArm(k, i, W, ATLAS, { name: `ink${i}${sfx}`, when }), k.arm(i, W, ATLAS, { name: `${back && i === near ? 'sleeve' : 'arm'}${i}${sfx}`, when }), Object.assign(cuff(i) as object, { name: `cuff${i}${sfx}` }, when ? { when } : {}) as Piece, ...cuffLine(k, i, 12, ATLAS, { name: `end${i}${sfx}`, when })] as Piece[];
    };
    const dresses: Piece[] = (back ? [0] : [0, 1, 2]).map((l): Piece => ({ name: `dress${l}`, svg: STAND.dressArt(l), on: F.robe(0.25), deep: deepLathe(B, v), cell: 8, morph: MORPH, when: back ? { by: 'cr', is: 0 } : { by: 'lay', is: l, and: { by: 'cr', is: 0 } } }));
    if (!back) dresses.push({ name: 'dressC', svg: LOW.dressArt(1), on: F.robe(1), deep: deepLathe(CROUCH, v), cell: 8, morph: MORPH, when: { by: 'cr', is: 1 } });
    return [
      ...k.floor({ rx: 92 }),
      ...(back ? [] : arm(near, 'b', { by: 'nb', is: 1 })),
      ...arm(far, 'f'),
      { name: 'inside', svg: STAND.inside, on: F.robe(0.25), cell: 8, placed: true, morph: [flare, hemL, hemR, lag], when: { by: 'cr', is: 0 } },
      { name: 'insideC', svg: LOW.inside, on: F.robe(1), cell: 8, placed: true, morph: [flare, hemL, hemR, lag], when: { by: 'cr', is: 1 } },
      k.foot(far, foot(far)), k.foot(near, foot(near)),
      { name: 'neck', svg: fill(new Lathe([[40, 18, 18], [60, 20, 19]]).outline(v), SKIN.c), on: 'neck', cell: 40 },
      ...dresses,
      { name: 'gather', svg: fill(STAND.gather, ATLAS.sh, ' fill-opacity=".7"'), on: F.robe(0.25), deep: (x: number, y: number) => deepLathe(B, v)(x, y) + 0.5, cell: 8, morph: MORPH, fade: 'gath' },
      { name: 'vest', svg: vest, on: (p: V3) => F.trunk(p[1]), deep: (x: number, y: number) => deepLathe(VEST, v)(x, y) + 1, cell: 8 },
      ...(back ? arm(near) : arm(near, '', { by: 'nb', is: 0 })),
      { name: 'cape', svg: cape, on: F.robe(0.25), deep: back ? (x: number, y: number) => deepLathe(C, v)(x, y) + 6 : deepLathe(C, v), cell: 8, morph: [k.breath(0.02), capeFlare, capeLag] },
      HEAD,
    ];
  },
  own(F) { return { cap: { on: 'head', at: F.inHead([0, -70, 0])[0] } }; },
  head(f, v) {
    const hole = HOOD.patch(RIM, v), cloth = HOOD.outline(v), shows = v.c > -0.3, D = doppa(v);
    const under = `<g opacity=".24"><path fill-rule="evenodd" d="M-200,-200H200V200H-200Z${shift(hole, 3, 6)}" fill="#6A5A8A"/></g>`;
    const folds = [[[-66, -14], [-64, 18], [-48, 44], [-20, 58]], [[64, 26], [48, 44], [28, 56]], [[150, -14], [156, 20], [150, 54]]].map((q) => HOOD.fold(q as P2[], v, 6));
    const edge = HOOD.patch([...RIM, ...RIM.map(([t, y]) => [t * 1.1, y * 1.07 + 1] as P2).reverse()], v), inner = HOOD.patch([...RIM, ...RIM.map(([t, y]) => [t * 0.93, y * 0.95 + 1.5] as P2).reverse()], v);
    return [
      { name: 'bib', svg: !shows ? '' : (() => { const c = v.x(HOOD.pt(0, 46)); return `<ellipse cx="${n(c)}" cy="58" rx="40" ry="26" fill="${SILK.c}" stroke="${SILK.ink}" stroke-width="2"/>`; })(), deep: () => 19, on: 'head' },
      { name: 'well', svg: fill(curve(RIM.map(([t, y]) => v.at(HOOD.pt(t * 1.03, y * 1.03))), true), '#F1EBF2') + fill(curve(RIM.map(([t, y]) => v.at(HOOD.pt(t * 0.8, y * 0.8 + 4))), true), '#E2D8E6'), deep: () => 20, on: 'head' },
      { name: 'face', svg: (q) => `<g transform="translate(${n(v.s * 5)} 0)">${inside(HEAD_D, lookTo(ownBrows(bareFace(f, v, q, under), (q as { mb?: [MB, MB] }).mb), (q as { eye?: P2 }).eye))}</g>`, deep: bareDeep(v), on: 'head', cell: 9 },
      { name: 'under', svg: shows && inner ? fill(inner, '#FFFFFF') + `<path d="${curve(RIM.map(([t, y]) => { const p = HOOD.pt(t * 0.96, y * 0.975 + 1); return v.at(p); }), true)}" fill="none" stroke="#C9BEDB" stroke-width="1.4"/>` : '', deep: (x: number, y: number) => deepLathe(HOOD, v)(x, Math.max(y, -58)) - 0.5, on: 'head', cell: 9 },
      { name: 'hood', svg: mass([cloth], SILK, { dx: -9, dy: -7, cut: shows ? hole : undefined, cast: folds, over: (shows && edge ? mass([edge], GOLDT, { dx: -2, dy: -2 }) : '') + (shows ? `<path d="${curve(RIM.map(([t, y]) => { const p = HOOD.pt(t, y); return v.at(p); }), true)}" fill="none" stroke="${SILK.ink}" stroke-width="2.4"/>` : '') }), deep: (x: number, y: number) => deepLathe(HOOD, v)(x, Math.max(y, -58)), on: 'head', cell: 9 },
      { name: 'doppa', svg: D, deep: (x: number, y: number) => deepLathe(DOPPA, v)(x, y) + 1, on: 'cap', cell: 12 },
    ];
  },
  play: {
    open: 0, loop: LOOP, base: { flare: 0, hemL: 0, hemR: 0, lay: 0, nb: 0, gath: 0, cr: 0, bun: 0 }, beats,
    faces: {
      proud: { xp: 'happy', gaze: [0.2, -0.3], mb: [[1, 0, 0.6], [1, 0, 0.6]], act: { mouth: 'smile', low: [0.5, 0.5], lids: { l: [0.35, 0.35], r: [0.35, 0.35], arch: 0.7 }, smooth: true } } as Face,
      look: { xp: 'think', gaze: [-0.4, 1], eye: [-3, 8], mb: [[6, 4.5, 0.3], [6, 4.5, 0.3]], act: { mouth: 'oh', low: [0, 0], smooth: true } } as Face,
      call: { xp: 'happy', mb: [[3, 1.5, 0.9], [3, 1.5, 0.9]], gaze: [-0.6, 0.2], act: { mouth: 'grin', low: [0.6, 0.6], smooth: true } } as Face,
      whirl: { xp: 'happy', mb: [[2, 1, 0.7], [2, 1, 0.7]], gaze: [0.9, 0.2], act: { mouth: 'grin', low: [0.5, 0.5], smooth: true } } as Face,
      coax: { xp: 'happy', gaze: [-1, 1], eye: [7, 4], mb: [[5, 0, 1], [5, 0, 1]], act: { mouth: 'smile', low: [0.3, 0.3], smooth: true } } as Face,
    },
    mood: [[0, 'proud'], [T0 + STEP, 'look'], [T0 + STEP * 2, 'call'], [T0 + STEP * 3, 'whirl'], [T0 + STEP * 4, 'coax'], [LOOP - 0.6, 'proud']],
    hands: [[[0, 'flat'], [T0, 'fist'], [T0 + STEP, 'fist'], [T0 + STEP * 3, 'open'], [T0 + STEP * 4, 'flat'], [LOOP - 0.6, 'flat']], [[0, 'flat'], [T0, 'fist'], [T0 + STEP, 'fist'], [T0 + STEP * 3, 'open'], [T0 + STEP * 4, 'loose'], [LOOP - 0.6, 'flat']]],
    own(q: Now) {
      const { t, C, p } = q; p.flare = C.flare ?? 0; p.hemL = C.hemL ?? 0; p.hemR = C.hemR ?? 0; p.lag = 0;
      const i = Math.floor((t - T0 - 0.15) / STEP);
      p.lay = i === 4 ? 1 : i === 3 ? 2 : 0; p.gath = Math.min(1, Math.max(p.hemL, p.hemR) * 1.3) * (i === 1 || (i === 0 && t > T0 + STEP * 0.5) ? 1 : 0); p.nb = i === 4 ? 1 : 0; p.bun = i === 1 && t > T0 + STEP + 0.2 ? 1 : 0; p.cr = i === 4 && (C.py ?? 0) > CR * 0.5 ? 1 : 0; if (p.cr) p.hand1 = -1;
      p.spin = i === 2 ? 4 : -1;
      // (in the air the shade under her shrinks: she is off the floor)
      const lift = Math.max(0, -(C.py ?? 0)), sc = 1 - Math.min(0.45, lift * 0.035), Fl = q.P.floor;
      if (Fl && sc < 1) q.P.floor = mat([Fl[0] * sc, Fl[1] * sc, Fl[2], Fl[3] * sc, Fl[4] * sc, Fl[5], Fl[6], Fl[7], Fl[8]], [Fl[9], Fl[10], Fl[11]]);
    },
  },
};
