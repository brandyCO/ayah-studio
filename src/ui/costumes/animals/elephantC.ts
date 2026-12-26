// DESIGN STUDY C, round 2 (two ideas side by side, stills only): the elephant drawn from its outline first. A huge low pear,
// wide at the bottom, on two thick round legs; two big ears of the same size hanging from the sides of the head over his
// shoulders like a shawl; the trunk from the brow hanging beside his face, its tip curling up, never upright at rest. One clean
// face opening, his beard on its edge. Two main colours and one accent. The trunk is a second character with a will of its own.
// Idea 1 "clay": warm clay hide, bone-cream belly and ear lining, a deep teal accent. The trunk wants the date he offers the guest.
// Idea 2 "slate": deep slate hide, saffron inside the ears, coral cuffs. The trunk is shy of guests and hides under the tent flap.
import { Egg, Lathe, View, fill, inside, leaf, line, mass, oval, poly, rope, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { deepEgg, deepLathe, type Costume, type Kit, type Piece } from '../kit/build';
import { soft, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { lit, turned as shadeOf } from '../kit/stuff';
import { Hood, clothCuff, hoodEye, legTube, padFoot, pinch, type EyeSpec } from '../kit/parts';
import { COSTUME_KIT } from '../../figure';

export interface Idea { hide: Tone; lining: Tone; accent: string; belly: boolean; deep: string; well: string; bg: string; nail: Tone }
const CLAY: Idea = {
  hide: { c: '#B46F55', sh: '#5A2620', op: 0.5, hi: '#E2A285', back: '#8E5242', ink: '#3A1812' },
  lining: { c: '#F1E0C0', sh: '#B5835E', op: 0.42, hi: '#FFF6E6', ink: '#5A3A22' },
  accent: '#1E6B66', belly: true, deep: '#6E3428', well: '#5A2A22', bg: 'F4E3BE', nail: { c: '#F1E0C0', sh: '#B5835E', op: 0.4, hi: '#FFFFFF' },
};
export const SLATE: Idea = {
  hide: { c: '#4F5E66', sh: '#2A1618', op: 0.55, hi: '#A4C2CE', back: '#3A3438', ink: '#140C0E' },
  lining: { c: '#EAA63A', sh: '#9A4E1A', op: 0.45, hi: '#FFD685', ink: '#5A2A0E' },
  accent: '#E0604C', belly: false, deep: '#2A3038', well: '#1E2228', bg: 'F4E3BE', nail: { c: '#EDE3D2', sh: '#9C8E7A', op: 0.4, hi: '#FFFFFF' },
};

// ---------- shapes (the same for both ideas)
/** The pear: narrow at his chest, widest low at his hips, sitting right down on his thighs. */
export const TORSO = new Lathe([[48, 30, 28], [60, 50, 46, 0, 0], [80, 64, 58, 0, 3], [104, 78, 68, 0, 8], [128, 96, 80, 0, 12], [150, 110.5, 86.0, 0, 12.0], [154, 110.5, 86.0, 0, 11.0], [158, 110.1, 85.7, 0, 10.0], [162, 109.2, 85.0, 0, 9.0], [166, 107.3, 83.5, 0, 8.0], [170, 104.1, 81.0, 0, 7.0], [174, 99.4, 77.3, 0, 6.0], [177, 94.4, 73.4, 0, 5.2], [180, 87.7, 68.2, 0, 4.5], [183, 78.5, 61.1, 0, 3.8], [185.5, 67.7, 52.7, 0, 3.1], [187.5, 54.9, 42.7, 0, 2.6], [189, 39.1, 30.4, 0, 2.2], [190, 0.0, 0, 0, 2]]);
export const SHELL = new Lathe([[-104, 0, 0, 0, -6], [-98, 40, 39, 0, -6], [-80, 68, 66, 0, -5], [-48, 82, 80, 0, -3], [-10, 85, 82, 0, -1], [24, 80, 74, 0, 2], [48, 68, 60, 0, 5], [64, 54, 47, 0, 5], [72, 38, 32, 0, 4]]);

/** Its ear hanging on his shoulder: from the side of the head, out over the shoulder, a broad round flap with one soft lobe at the
 *  bottom, the lining rolling out only along its front edge. `d` 1 his near side, -1 the far side. */
export const earPts = (d: number): P3[] => [[d * 56, -58, 0], [d * 84, -94, -8], [d * 120, -102, -12], [d * 156, -82, -12], [d * 174, -46, -10], [d * 168, -10, -8], [d * 178, 30, -6], [d * 166, 72, -2], [d * 144, 98, 2], [d * 126, 128, 8], [d * 110, 106, 12], [d * 86, 66, 14], [d * 66, 34, 10], [d * 58, 8, 6], [d * 54, -26, 4]];
export function earArt(v: View, I: Idea, d: number, wide = false, spread = wide, open = 1): string {
  // (spread in the shock: the fan swings forward and out, its saffron inside towards us, the hide only as a rolled rim)
  const k = spread ? 1.12 : 1, P = earPts(d).map(([x, y, z]) => v.at([d * 60 + (x - d * 60) * k, -84 + (y + 84) * (spread ? 0.96 : 1) - (spread ? 10 : 0), z + (spread ? 14 : 0)] as P3)), D = poly(soften(P, 12));
  const folds = ([[[d * 110, -70, -2], [d * 140, 0, -2], [d * 150, 80, 2]], [[d * 92, -60, 4], [d * 108, 10, 10], [d * 120, 90, 10]]] as P3[][]).map((F) => leaf(soften(F.map((p) => v.at(p)), 6), 6));
  if (wide) {
    const rim = 'M' + soften(P.slice(0, 10), 12).map((q) => q.join(',')).join('L');
    return mass([D], I.lining, { dx: -6, dy: -5, cast: folds }) + line(rim, I.hide.ink!, 15) + line(rim, I.hide.c, 12) + line(rim, I.hide.hi!, 3, ' stroke-opacity=".6"') + line(D, I.lining.ink!, 1.6);
  }
  // (at rest the front fifth of the ear turns out and shows its saffron inside, wider at the middle)
  const E = earPts(d).slice(1, 10), edge = soften(E.map((p) => v.at(p)), 10), cx = v.at([d * 96, 10, 10] as P3);
  const band = poly([...edge, ...edge.map(([x, y], i): P2 => { const t = i / (edge.length - 1), w = Math.min(0.9, 0.34 * open * Math.sin(t * Math.PI) ** 1.5); return [x + (cx[0] - x) * w, y + (cx[1] - y) * w]; }).reverse()]);
  return mass([D], I.hide, { dx: -8, dy: -6, cast: folds, over: mass([band], I.lining, { dx: -3, dy: -3 }) }) + line(D, I.hide.ink!, 2.2);
}
/** The near ear lifted like a tent flap by its own edge in his fist: the ear itself (its wavy rim, its point), turned up and out,
 *  the saffron inside towards us, folds fanning from the fist; the rolled hide edge along the top. */
export function flapArt(v: View, I: Idea, W: P3): string {
  const Q: P3[] = [[56, -58, 0], [W[0] - 4, W[1] - 16, W[2]], [W[0] + 36, W[1] - 50, W[2] + 2], [W[0] + 90, W[1] - 46, W[2] + 2], [W[0] + 126, W[1] - 6, W[2]], [W[0] + 124, W[1] + 34, W[2] - 2], [W[0] + 138, W[1] + 74, W[2] - 2], [W[0] + 118, W[1] + 116, W[2] - 4], [W[0] + 92, W[1] + 132, W[2] - 4], [W[0] + 70, W[1] + 168, W[2] - 4], [W[0] + 48, W[1] + 130, W[2] - 2], [W[0] + 16, W[1] + 64, W[2]], [W[0] + 2, W[1] + 18, W[2]], [58, 8, 6], [54, -26, 4]];
  const P = Q.map((p) => v.at(p)), D = poly(soften(P, 12)), fist = v.at(W);
  const fan = (k: number, w: number, bend: number) => { const t = P[k], m: P2 = [(fist[0] + t[0]) / 2 + bend, (fist[1] + t[1]) / 2 - bend * 0.3]; return leaf(soften([fist, m, t], 6), w); };
  const top = soften(P.slice(1, 8), 10), rim = 'M' + top.map((q) => q.join(',')).join('L');
  return mass([D], I.lining, { dx: -6, dy: -4, cast: [fan(5, 7, -4), fan(7, 9, 0), fan(9, 10, 6), fan(11, 6, 8)] }) + line(D, I.lining.ink!, 1.8)
    + line(rim, I.hide.ink!, 15) + line(rim, I.hide.c, 12) + line(rim, I.hide.hi!, 3, ' stroke-opacity=".6"');
}

// ---------- the trunk: drawn as a heading for each link (screen degrees: 0 right, 90 down); thick at the brow, round tip
const TW = [36, 33, 30, 26, 23, 20.5, 18.5, 17, 15.5, 14.5, 13.5, 13, 12.5];
const TL = 20, FLIP = 1;
/** A date: a long glossy brown oval with a soft highlight. */
export const dateArt = (c: P2, ang: number) => { const D = poly(oval(c[0], c[1], 11, 17, 24, ang)); return mass([D], { c: '#7A3A1E', sh: '#2E120A', op: 0.5, hi: '#C27444' }, { dx: -3, dy: -4 }) + line(D, '#2A1008', 1.8) + fill(poly(oval(c[0] - 3.5, c[1] - 5, 2.6, 6.5, 14, ang)), '#FFE0C0', ' fill-opacity=".8"'); };
export function trunkArt(v: View, I: Idea, root: P3, heads: number[], held = false, tl = TL, melted = false): string {
  const r = v.at(root), P: P2[] = [r];
  for (const h of heads) { const a = (h * Math.PI) / 180, p = P[P.length - 1]; P.push([p[0] + Math.cos(a) * tl, p[1] + Math.sin(a) * tl * FLIP]); }
  const S = soften(P, 10), m = S.length - 1, ws = S.map((_, i) => { const t = (i / m) * (TW.length - 1), k = Math.floor(t), u = t - k; return TW[k] + (TW[Math.min(TW.length - 1, k + 1)] - TW[k]) * u; });
  // (rings across it: short strokes on the shade side, closer towards the tip)
  let rings = '';
  for (let i = 14; i < m - 4; i += Math.max(6, Math.round(13 - (i / m) * 6))) { const a = S[i - 1], b = S[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = ws[i] * 0.86; rings += leaf([[S[i][0] - nx * w, S[i][1] - ny * w], [S[i][0] + nx * w * 0.05 + 1.2, S[i][1] + ny * w * 0.05 + 1.2], [S[i][0] + nx * w * 0.6, S[i][1] + ny * w * 0.6]], 2.6); }
  // (its face: the end seen nearly front on, two nostrils, and a little finger lip at its top edge that points and grabs)
  const e = S[m], a = S[m - 4], l = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1, ux = (e[0] - a[0]) / l, uy = (e[1] - a[1]) / l, ang = Math.atan2(uy, ux), w = ws[m], nx = -uy, ny = ux;
  const end = poly(oval(e[0] - ux * 1.5, e[1] - uy * 1.5, w * 0.95, w * 0.62, 28, ang + Math.PI / 2));
  const nos = [-1, 1].map((k) => fill(poly(oval(e[0] - ux * 1.5 + nx * k * w * 0.36, e[1] - uy * 1.5 + ny * k * w * 0.36, w * 0.2, w * 0.3, 14, ang + Math.PI / 2)), I.hide.ink!)).join('');
  const fl: P2[] = [[e[0] + nx * w * 0.55, e[1] + ny * w * 0.55], [e[0] + nx * w * 0.9 + ux * w * 0.75, e[1] + ny * w * 0.9 + uy * w * 0.75], [e[0] + nx * w * 0.25 + ux * w * 0.35, e[1] + ny * w * 0.25 + uy * w * 0.35]];
  const finger = poly(soften(fl, 5));
  const tip = fill(end, I.deep) + fill(shift(end, -1, -1), I.hide.c, ' fill-opacity=".35"') + nos;
  const date = held ? dateArt([e[0] + ux * w * 0.9 + nx * w * 0.5, e[1] + uy * w * 0.9 + ny * w * 0.5], ang) : '';
  const R = rope(S, ws), u0 = Math.atan2(S[1][1] - S[0][1], S[1][0] - S[0][0]), up = Math.max(0, Math.min(1, (-Math.sin(u0) - 0.3) / 0.5)), CAPB = -0.2 + 0.55 * up, CAPR = 1.0 + 0.3 * up, cx0 = S[0][0] - Math.cos(u0) * ws[0] * CAPB, cy0 = S[0][1] - Math.sin(u0) * ws[0] * CAPB + ws[0] * 0.1, cap = poly(oval(cx0, cy0, ws[0] * CAPR, ws[0] * CAPR, 40)), melt = inside(SHELL.outline(v), fill(poly(oval(cx0, cy0, ws[0] * (CAPR + 0.07), ws[0] * (CAPR + 0.07), 40)), I.hide.c));
  const body = mass([R, finger, cap], I.hide, { dx: -6, dy: -6, cast: [rings], over: tip }) + (melted ? melt : '');
  return body + date;
}

// ---------- the poses
type Act = 'rest' | 'caught' | 'bow' | 'welcome';
/** His far hand flat on his side, the elbow out, the thumb behind. */
const SIDE = { s: [-50, 78, 0] as P3, e: [-170, 86, -24] as P3, h: [-130, 122, -10] as P3 };
const STANCES: Record<Act, Stance<SuitPose>> = {
  // (proud: all his weight on his near leg, the belly pushed forward, the head up, smiling at us; the trunk has eyes only for the date)
  rest: { deg: -30, pose: { still: true, xp: 'happy', post: { hip: 16, chest: -10, hips: -0.12, shoulders: 0.08 },
    arms: [SIDE, { s: [50, 74, 0], e: [96, 112, 30], h: [146, 104, 58] }],
    legs: [[[-34, 152, 2], [-52, 176, 14], [-66, 199, 6]], [[34, 152, 0], [38, 176, 8], [40, 199, 0]]], feet: [{ yaw: 26, heel: 10 }, { yaw: 14 }],
    head: { x: 0, turn: 2, tilt: 8, gaze: [0, 0.05] } } },
  // (caught: the knees give, the shoulders up to his ears, the head dropped and turned to the empty palm, the other hand rising)
  caught: { deg: -30, pose: { still: true, xp: 'wow', post: { hip: 2, chest: 2, hips: 0, shoulders: 0.02 },
    arms: [{ s: [-50, 70, 0], e: [-96, 92, 24], h: [-96, 56, 54] }, { s: [50, 66, 0], e: [96, 106, 32], h: [146, 98, 60] }],
    legs: [[[-34, 152, 2], [-50, 172, 22], [-54, 199, 6]], [[34, 152, 0], [52, 172, 22], [56, 199, -4]]], feet: [{ yaw: 18 }, { yaw: 22 }],
    head: { x: 2, y: 12, turn: 12, tilt: 12, gaze: [0.9, 0.9] } } },
  // (the trunk's bow: he leans back, arms folded, one brow up, looking sideways at the trunk that takes his credit)
  bow: { deg: -30, pose: { still: true, xp: 'happy', post: { hip: -8, chest: 6, hips: 0.06, shoulders: -0.04 },
    arms: [{ s: [-50, 78, 0], e: [-58, 120, 50], h: [34, 110, 76] }, { s: [50, 74, 0], e: [60, 118, 52], h: [-28, 100, 82] }],
    legs: [[[-34, 152, 2], [-44, 176, 10], [-50, 199, 4]], [[34, 152, 0], [48, 176, 12], [58, 199, -2]]], feet: [{ yaw: 16 }, { yaw: 28 }],
    head: { x: -4, turn: 22, tilt: -8, gaze: [1, -0.2] } } },
  // (the welcome: his fist lifts the near ear by its edge like a tent flap, the other arm opens wide: come in)
  welcome: { deg: -30, pose: { still: true, xp: 'excited', post: { hip: -6, chest: -14, hips: 0.08, shoulders: -0.1 },
    arms: [{ s: [-50, 78, 0], e: [-96, 96, 20], h: [-136, 78, 44] }, { s: [50, 72, 0], e: [112, 20, 30], h: [126, -54, 40] }],
    legs: [[[-34, 152, 2], [-46, 176, 12], [-56, 199, 4]], [[34, 152, 0], [48, 176, 10], [56, 199, -4]]], feet: [{ yaw: 18 }, { yaw: 26 }],
    head: { x: 0, turn: 8, tilt: 6, gaze: [-0.2, 0.05] } } },
};
/** How his body sits in each pose (mover channels on top of the stance). */
const BODY: Record<Act, Record<string, number>> = {
  rest: { bend: 6, bend2: 6, hp: 8, tall: 1.02 },
  caught: { py: 12, press: 0.05, s0: -14, s1: -14, bend: -6, bend2: -8, hp: -10 },
  bow: { bend: 9, bend2: 10, hp: 10, px: -4 },
  welcome: { bend: 4, bend2: 6, hp: 4 },
};
/** The trunk in each pose, from the brow out: it leaves the outline past his near ear at face height. */
const TRUNKS: Record<Act, { root: P3; h: number[]; held?: boolean }> = {
  rest: { root: [12, -74, 74], h: [-4, 2, 16, 44, 74, 80, 56, 24, 4, -2, -4, -14, -40, -40, 10, 60] },
  caught: { root: [12, -74, 74], h: [-4, 2, 16, 44, 70, 60, 30, 8, -10, -34, -60, -80, -90, -84, -66], held: true },
  bow: { root: [12, -74, 74], h: [-4, 2, 16, 44, 74, 80, 56, 24, 4, -2, -4, -8, 10, 46, 84, 110], held: true },
  welcome: { root: [12, -74, 74], h: [-4, 2, 16, 44, 74, 80, 56, 24, 4, -4, -14, -30, -54, -80, -110, -140] },
};
const EARS: Record<Act, 'rest' | 'wide' | 'lift'> = { rest: 'rest', caught: 'wide', bow: 'rest', welcome: 'lift' };

function make(id: string, I: Idea, pose: Act, plain = false): Costume {
  const HOOD = new Hood({ shell: SHELL, tone: I.hide, open: [49, 54, 8], rim: [51, 56, 8], rimTone: I.hide, lining: I.well, well: I.well });
  return {
    id: `elephantC.${id}`, who: { body: 0, skin: 2, hair: 1, beard: 1 }, stance: STANCES[pose], heads: [0], swaps: [],
    film: { bg: I.bg, at: [0, -10], high: 760 },
    body(f, F, k) {
      const v = F.view, L = F.pose.legs, LT = legTube([36, 36, 35, 34, 34]), D = L.map((q) => tube(LT.pts(q), LT.w, v, 9)), torso = TORSO.outline(v);
      const far = F.far, near = F.near, tdeep = deepLathe(TORSO, v), nearLeg = deepEgg([34, 176, 4], [38, 30, 32], v);
      const [skinC, skinS] = COSTUME_KIT.skin[f.skin] as unknown as [string, string], tone: Tone = { c: skinC, sh: skinS, op: 0.95, ink: '#6E3424', inkW: 1.6 };
      if (plain) {
        const B: Tone = { c: '#AEB6C0', sh: '#8A939E', op: 1, ink: '#232B36', inkW: 2.2 };
        return [...k.floor({ rx: 110 }), k.arm(far, [18, 16, 14], B, { name: 'pa0' }), ...k.hand(far, { tone: B }), { name: 'pb', svg: mass([torso, D[0], D[1]], B, { dx: -99, dy: 0 }), on: (p) => (p[1] < 150 ? F.trunk(p[1]) : F.leg(p[0] < 0 ? 0 : 1, p[0], p[1])), cell: 6.5 }, 'head', k.arm(near, [18, 16, 14], B, { name: 'pa1' }), ...k.hand(near, { tone: B })];
      }
      // (a lighter belly with no edge: three soft steps of the cool light)
      const belly = [[1, 0.1], [0.78, 0.1], [0.56, 0.12]].map(([q, o]) => fill(TORSO.patch(soften([[-46 * q, 120 - 30 * q], [-70 * q, 140], [-60 * q, 166], [0, 178], [60 * q, 166], [70 * q, 140], [46 * q, 120 - 30 * q], [0, 112 - 30 * q]], 8), v), I.hide.hi as string, ` fill-opacity="${o}"`)).join('');
      const crease = [146, 164].map((y) => fill(TORSO.patch(soften([[-30, y], [-8, y + 3], [16, y + 2], [32, y - 1], [14, y + 1], [-8, y + 0.5]], 6), v), I.hide.sh as string, ' fill-opacity=".2"')).join('');
      const foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, I.hide, I.nail.c, { toes: [[-16, 12], [0, 13], [16, 12]], long: 0.8 }));
      const cuff = (i: 0 | 1) => clothCuff(k, i, { tone: { c: I.accent, sh: '#7A2A1E', op: 0.45, hi: '#FF9A84' }, trim: '#B4473A', w: [19, 21], long: 7, back: 2 });
      const ear = (d: number, nm: string) => ({ name: nm, svg: earArt(v, I, d, EARS[pose] === 'wide'), on: 'chest', cell: 8 });
      const [, el, hand] = F.arms[near], ln = Math.hypot(hand[0] - el[0], hand[1] - el[1]) || 1, dc = v.at([hand[0] + ((hand[0] - el[0]) / ln) * 20, hand[1] + ((hand[1] - el[1]) / ln) * 20 - 14, hand[2] + 12] as P3), date = pose === 'rest' ? dateArt([dc[0] + 52, dc[1] - 14], 0.9) : '';
      const tr = TRUNKS[pose], trunk = { name: 'trunk', svg: trunkArt(v, I, tr.root, tr.h, tr.held), on: 'head', cell: 6 };
      return [
        ...k.floor({ rx: 120 }),
        ear(far ? 1 : -1, 'earFar'),
        { name: 'legFar', svg: mass([D[far]], I.hide, { dx: -10, dy: -6, cast: [shift(torso, 3, 9), pinch(v, L[far])] }) + line(D[far], I.hide.ink!, 2), on: (p) => F.leg(far, p[0], p[1]), cell: 7 }, foot(far),
        { name: 'body', svg: mass([torso, D[near]], I.hide, { ...lit(shadeOf(TORSO, v, 0.36), 'cloth', I.hide), cast: [pinch(v, L[near])], inner: belly + crease }) + line(torso, I.hide.ink!, 2.2), deep: (x, y) => tdeep(x, y) * (1 - soft((y - 168) / 20)) + nearLeg(x, y) * soft((y - 168) / 20), on: (p) => (p[1] < 160 ? F.trunk(p[1]) : F.leg(near, p[0], p[1])), cell: 6.5 }, foot(near),
        k.arm(far, [22, 20, 18], I.hide), cuff(far), ...k.hand(far, { tone }),
        { name: 'shade', svg: headShade(f, v, F.pose, 4, 13), on: 'chest', cell: 10 },
        'head',
        ...(EARS[pose] === 'lift' ? [{ name: 'flap', svg: flapArt(v, I, ((w) => [w[0] + 6, w[1] + 4, w[2] - 6] as P3)(F.wrist(near))), on: 'chest', cell: 8 }, k.arm(near, [22, 20, 18], I.hide), cuff(near), ...k.hand(near, { tone })]
          : [ear(far ? -1 : 1, 'earNear'), k.arm(near, [22, 20, 18], I.hide), cuff(near), ...k.hand(near, { tone })]),
        ...(date ? [{ name: 'date', svg: date, on: 'chest', cell: 20 }] : []),
        trunk,
      ];
    },
    head(f, v) {
      if (plain) return [{ name: 'ph', svg: mass([poly(oval(0, -15, 66, 74, 30))], { c: '#AEB6C0', sh: '#8A939E', op: 1, ink: '#232B36', inkW: 2.2 }, { dx: -99, dy: 0 }), on: 'head', cell: 9 }];
      const [well, face, hood] = HOOD.pieces(f, v);
      // (two short blunt tusks at the lower edge of the opening, framing his beard)
      const tusk = (d: number) => { const P = ([[d * 40, 40, 68], [d * 54, 42, 66], [d * 66, 30, 62], [d * 70, 18, 60], [d * 62, 22, 64], [d * 46, 30, 68]] as P3[]).map((p) => v.at(p)), T = poly(soften(P, 8)); return mass([T], I.nail, { dx: -3, dy: -3 }) + line(T, '#6A5A48', 1.6); };
      return [well, face, hood, { name: 'tusks', svg: tusk(-1) + tusk(1), on: 'head', cell: 9 } as Piece];
    },
    play: {
      loop: 4, beats: [], base: BODY[pose],
      faces: { rest: { xp: 'happy', gaze: [0, 0.05], act: { mouth: 'smile' } }, caught: { xp: 'wow', gaze: [0.9, 0.9], act: { mouth: 'oh' } }, bow: { xp: 'happy', gaze: [1, -0.2], act: { mouth: 'flat', lids: { l: [0.5, 0.55], r: [0.15, 0.2], arch: 0.6 }, brow: [[0, 0, 0.2], [8, -0.4, 0.7]] } }, welcome: { xp: 'excited', gaze: [-0.2, 0.05], act: { mouth: 'cheer' } } },
      mood: [[0, pose]],
      hands: pose === 'bow' ? [[[0, 'hip']], [[0, 'hip']]] : pose === 'caught' ? [[[0, 'half']], [[0, 'flat']]] : pose === 'welcome' ? [[[0, 'open']], [[0, 'fist']]] : [[[0, 'hip']], [[0, 'flat']]],
    },
  };
}
export const elephantCr = make('elephantCr', SLATE, 'rest');
export const elephantCc = make('elephantCc', SLATE, 'caught');
export const elephantCb = make('elephantCb', SLATE, 'bow');
export const elephantCw = make('elephantCw', SLATE, 'welcome');
export const elephantCpr = make('elephantCpr', SLATE, 'rest', true);
export const elephantCpc = make('elephantCpc', SLATE, 'caught', true);
export const elephantCpb = make('elephantCpb', SLATE, 'bow', true);
export const elephantCpw = make('elephantCpw', SLATE, 'welcome', true);
