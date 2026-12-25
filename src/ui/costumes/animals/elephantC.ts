// DESIGN STUDY C, round 2 (two ideas side by side, stills only): the elephant drawn from its outline first. A huge low pear,
// wide at the bottom, on two thick round legs; two big ears of the same size hanging from the sides of the head over his
// shoulders like a shawl; the trunk from the brow hanging beside his face, its tip curling up, never upright at rest. One clean
// face opening, his beard on its edge. Two main colours and one accent. The trunk is a second character with a will of its own.
// Idea 1 "clay": warm clay hide, bone-cream belly and ear lining, a deep teal accent. The trunk wants the date he offers the guest.
// Idea 2 "slate": deep slate hide, saffron inside the ears, coral cuffs. The trunk is shy of guests and hides under the tent flap.
import { Egg, Lathe, View, fill, leaf, line, mass, oval, poly, rope, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { deepEgg, deepLathe, type Costume, type Kit, type Piece } from '../kit/build';
import { soft, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { lit, turned as shadeOf } from '../kit/stuff';
import { Hood, clothCuff, hoodEye, legTube, padFoot, pinch, type EyeSpec } from '../kit/parts';
import { COSTUME_KIT } from '../../figure';

interface Idea { hide: Tone; lining: Tone; accent: string; belly: boolean; deep: string; well: string; bg: string; nail: Tone }
const CLAY: Idea = {
  hide: { c: '#B46F55', sh: '#5A2620', op: 0.5, hi: '#E2A285', back: '#8E5242', ink: '#3A1812' },
  lining: { c: '#F1E0C0', sh: '#B5835E', op: 0.42, hi: '#FFF6E6', ink: '#5A3A22' },
  accent: '#1E6B66', belly: true, deep: '#6E3428', well: '#5A2A22', bg: 'F4E3BE', nail: { c: '#F1E0C0', sh: '#B5835E', op: 0.4, hi: '#FFFFFF' },
};
const SLATE: Idea = {
  hide: { c: '#4B5A5B', sh: '#0E1617', op: 0.55, hi: '#8EA4A2', back: '#34403F', ink: '#0A1011' },
  lining: { c: '#EAA63A', sh: '#9A4E1A', op: 0.45, hi: '#FFD685', ink: '#5A2A0E' },
  accent: '#E0604C', belly: false, deep: '#2A3038', well: '#1E2228', bg: 'F4E3BE', nail: { c: '#EDE3D2', sh: '#9C8E7A', op: 0.4, hi: '#FFFFFF' },
};

// ---------- shapes (the same for both ideas)
/** The pear: narrow at his chest, widest low at his hips, sitting right down on his thighs. */
const TORSO = new Lathe([[48, 30, 28], [60, 50, 46, 0, 0], [80, 64, 58, 0, 3], [104, 78, 68, 0, 8], [128, 96, 80, 0, 12], [150, 110, 86, 0, 12], [168, 106, 80, 0, 8], [182, 84, 62, 0, 4], [190, 0, 0, 0, 2]]);
const SHELL = new Lathe([[-104, 0, 0, 0, -6], [-98, 40, 39, 0, -6], [-80, 68, 66, 0, -5], [-48, 82, 80, 0, -3], [-10, 85, 82, 0, -1], [24, 80, 74, 0, 2], [48, 68, 60, 0, 5], [64, 54, 47, 0, 5], [72, 38, 32, 0, 4]]);

/** Its ear hanging on his shoulder: from the side of the head, out over the shoulder, a broad round flap with one soft lobe at the
 *  bottom, the lining rolling out only along its front edge. `d` 1 his near side, -1 the far side. */
const earPts = (d: number): P3[] => [[d * 62, -70, -6], [d * 110, -86, -10], [d * 160, -62, -12], [d * 184, -4, -10], [d * 176, 62, -4], [d * 146, 110, 4], [d * 104, 132, 12], [d * 82, 112, 18], [d * 74, 60, 22], [d * 70, 10, 18], [d * 66, -36, 8]];
function earArt(v: View, I: Idea, d: number): string {
  const P = earPts(d).map((p) => v.at(p)), D = poly(soften(P, 12));
  const edge = soften(([[d * 66, -36, 8], [d * 70, 10, 18], [d * 74, 60, 22], [d * 82, 112, 18], [d * 104, 132, 12]] as P3[]).map((p) => v.at(p)), 10);
  const roll = poly([...edge, ...edge.map(([x, y], i): P2 => [x + d * (3 + 7 * Math.sin((i / (edge.length - 1)) * Math.PI)), y + 1]).reverse()]);
  const folds = ([[[d * 96, -30, 0], [d * 118, 40, 4], [d * 112, 104, 10]]] as P3[][]).map((F) => leaf(soften(F.map((p) => v.at(p)), 6), 6));
  return mass([D], I.hide, { dx: -8, dy: -6, cast: folds, over: fill(roll, I.lining.c) + line('M' + edge.map((q) => q.join(',')).join('L'), I.lining.sh as string, 1.6, ' stroke-opacity=".6"') }) + line(D, I.hide.ink!, 2.2);
}
/** The near ear lifted like a tent flap by his fist: narrow at the head, the fist on its front edge, the inside (lining) towards us,
 *  falling wide and round to below his hip; a rolled hide edge along the top. */
function flapArt(v: View, I: Idea, W: P3): string {
  const Q: P3[] = [[56, -50, 4], [W[0] - 6, W[1] - 22, W[2]], [W[0] + 40, W[1] - 52, W[2] + 2], [W[0] + 96, W[1] - 46, W[2] + 2], [W[0] + 136, W[1] + 4, W[2]], [W[0] + 146, W[1] + 72, W[2] - 2], [W[0] + 122, W[1] + 132, W[2] - 4], [W[0] + 72, W[1] + 156, W[2] - 4], [W[0] + 30, W[1] + 128, W[2] - 2], [W[0] + 12, W[1] + 66, W[2]], [W[0], W[1] + 16, W[2]], [62, -6, 8]];
  const P = Q.map((p) => v.at(p)), D = poly(soften(P, 12)), fist = v.at(W);
  const fan = (k: number, w: number) => { const t = P[k], m: P2 = [(fist[0] + t[0]) / 2, (fist[1] + t[1]) / 2 + 6]; return leaf(soften([fist, m, t], 6), w); };
  const top = soften(P.slice(1, 6), 10), rim = 'M' + top.map((q) => q.join(',')).join('L');
  return mass([D], I.lining, { dx: -6, dy: -4, cast: [fan(6, 9)] }) + line(D, I.lining.ink!, 2)
    + line(rim, I.hide.ink!, 15) + line(rim, I.hide.c, 12) + line(rim, I.hide.hi!, 3, ' stroke-opacity=".7"');
}

// ---------- the trunk: drawn as a heading for each link (screen degrees: 0 right, 90 down); thick at the brow, round tip
const TW = [30, 26, 22.5, 20, 17.5, 15.5, 13.5, 12, 11];
const TL = 21, FLIP = 1;
function trunkArt(v: View, I: Idea, root: P3, heads: number[]): string {
  const r = v.at(root), P: P2[] = [r];
  for (const h of heads) { const a = (h * Math.PI) / 180, p = P[P.length - 1]; P.push([p[0] + Math.cos(a) * TL, p[1] + Math.sin(a) * TL * FLIP]); }
  const S = soften(P, 10), m = S.length - 1, ws = S.map((_, i) => { const t = (i / m) * (TW.length - 1), k = Math.floor(t), u = t - k; return TW[k] + (TW[Math.min(TW.length - 1, k + 1)] - TW[k]) * u; });
  let rings = '';
  for (let i = 12; i < m - 5; i += 16) { const a = S[i - 1], b = S[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = ws[i] * 0.8; rings += leaf([[S[i][0] - nx * w, S[i][1] - ny * w], [S[i][0] + nx * w * 0.1 + 1.2, S[i][1] + ny * w * 0.1 + 1.2], [S[i][0] + nx * w * 0.55, S[i][1] + ny * w * 0.55]], 2.4); }
  const e = S[m], a = S[m - 4], l = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1, ux = (e[0] - a[0]) / l, uy = (e[1] - a[1]) / l, ang = Math.atan2(uy, ux);
  const tip = fill(poly(oval(e[0] - ux * 2.5, e[1] - uy * 2.5, ws[m] * 0.66, ws[m] * 0.42, 24, ang + Math.PI / 2)), I.deep) + fill(poly(oval(e[0] - ux * 2.5, e[1] - uy * 2.5, ws[m] * 0.3, ws[m] * 0.2, 16, ang + Math.PI / 2)), I.hide.ink!);
  const R = rope(S, ws);
  return mass([R], I.hide, { dx: -6, dy: -6, cast: [rings], over: tip });
}

// ---------- the poses
type Act = 'rest' | 'act';
const legs = (wide: number): SuitPose['legs'] => [[[-34, 152, 2], [-40 - wide * 0.3, 176, 10], [-44 - wide, 199, 2]], [[34, 152, 0], [42 + wide * 0.4, 176, 12], [48 + wide, 199, -2]]];
const STANCES: Record<string, Stance<SuitPose>> = {
  // (content, all his weight sunk into the hips: the belly out, both hands resting on its top, head on one side)
  rest: { deg: -30, pose: {
    still: true, xp: 'happy', post: { hip: 10, chest: -6, hips: -0.1, shoulders: 0.05 },
    arms: [{ s: [-50, 78, 0], e: [-76, 108, 26], h: [-30, 118, 62] }, { s: [50, 74, 0], e: [78, 104, 30], h: [30, 112, 66] }],
    legs: legs(4), feet: [{ yaw: 14 }, { yaw: 24 }], head: { x: 0, turn: 14, tilt: 8, gaze: [-0.3, 0.25] },
  } },
  // idea 1: the tent flap up in his near fist, the far hand offering a date out in front; the trunk sneaks round towards it
  act1: { deg: -30, pose: {
    still: true, xp: 'wow', post: { hip: -6, chest: -10, hips: 0.1, shoulders: -0.08 },
    arms: [{ s: [-50, 78, 0], e: [-92, 104, 34], h: [-124, 72, 62] }, { s: [50, 72, 0], e: [96, 40, 22], h: [104, -6, 30] }],
    legs: [[[-34, 152, 2], [-42, 174, 16], [-50, 199, 8]], [[34, 152, 0], [50, 176, 8], [60, 199, -6]]], feet: [{ yaw: 10 }, { yaw: 30, heel: 20 }],
    head: { x: 0, turn: -8, tilt: -6, gaze: [-0.9, 0.5] },
  } },
  // idea 2: the flap up, the other arm thrown out to welcome you in, proud; the shy trunk has dived up under the flap
  act2: { deg: -30, pose: {
    still: true, xp: 'excited', post: { hip: -4, chest: -14, hips: 0.08, shoulders: -0.1 },
    arms: [{ s: [-50, 78, 0], e: [-96, 96, 20], h: [-134, 80, 44] }, { s: [50, 72, 0], e: [96, 40, 22], h: [104, -6, 30] }],
    legs: [[[-34, 152, 2], [-44, 176, 12], [-54, 199, 4]], [[34, 152, 0], [48, 176, 10], [56, 199, -4]]], feet: [{ yaw: 18 }, { yaw: 26 }],
    head: { x: 0, turn: 18, tilt: 6, gaze: [0.4, 0.1] },
  } },
};
/** The trunk's shape in each pose (from the brow out). Rest: down beside the face, the tip curling up and out. */
const TRUNKS: Record<string, { root: P3; h: number[] }> = {
  rest: { root: [-8, -56, 80], h: [172, 142, 116, 100, 92, 86, 74, 48, 10, -30] },
  act1: { root: [-8, -56, 80], h: [172, 150, 134, 124, 116, 108, 98, 84, 60, 30] },
  act2: { root: [8, -56, 80], h: [-14, -16, -8, 8, 30, 56, 80, 92, 96, 96] },
};

function make(id: string, I: Idea, pose: keyof typeof STANCES, plain = false): Costume {
  const act: Act = pose === 'rest' ? 'rest' : 'act', HOOD = new Hood({ shell: SHELL, tone: I.hide, open: [49, 54, 8], rim: [51, 56, 8], rimTone: I.hide, lining: I.well, well: I.well });
  const EYE: EyeSpec = { at: [40, -76, 56], r: 11, dir: [0.4, 0.1, 0.92], w: 8, h: 7.5, iris: '#2A1C14', ball: I.hide, lid: I.hide.c, lit: I.hide.hi as string, ink: I.hide.ink!, slant: 2, pupil: [0.38, 0.44], open: { glow: I.deep, pupil: '#120C08' } };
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
      const bib = I.belly ? mass([TORSO.patch(soften([[-40, 92], [-60, 112], [-72, 138], [-66, 162], [-36, 178], [0, 182], [36, 178], [66, 162], [72, 138], [60, 112], [40, 92], [0, 86]], 8), v)], I.lining, { dx: -8, dy: -7, hi: 0 }) : '';
      const crease = [118, 146].map((y) => fill(TORSO.patch(soften([[-30, y], [-8, y + 3], [16, y + 2], [32, y - 1], [14, y + 1], [-8, y + 0.5]], 6), v), (I.belly ? I.lining.sh : I.hide.sh) as string, ' fill-opacity=".22"')).join('');
      const foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, I.hide, I.nail.c, { toes: [[-16, 12], [0, 13], [16, 12]], long: 0.8 }));
      const cuff = (i: 0 | 1) => clothCuff(k, i, { tone: { ...I.hide, c: I.accent === '#1E6B66' ? I.hide.c : I.accent }, trim: I.accent === '#1E6B66' ? I.accent : I.lining.c, w: [17, 20], long: 13, back: 11 });
      const ear = (d: number, nm: string) => ({ name: nm, svg: earArt(v, I, d), on: 'chest', cell: 8 });
      const W = F.wrist(1), date = act === 'act' && pose === 'act1' ? (() => { const h = F.wrist(0); const c = v.at([h[0] + 4, h[1] - 14, h[2] + 6] as P3); return mass([poly(oval(c[0], c[1], 9, 14, 20, 0.5))], { c: '#7A3A1E', sh: '#2E120A', op: 0.5, hi: '#C0703E' }, { dx: -3, dy: -4 }) + line(poly(oval(c[0], c[1], 9, 14, 20, 0.5)), '#2A1008', 1.6); })() : '';
      const farArm = [k.arm(far, [22, 20, 18], I.hide), cuff(far), ...k.hand(far, { tone })];
      const nearArm = [k.arm(near, [22, 20, 18], I.hide), cuff(near), ...k.hand(near, { tone })];
      return [
        ...k.floor({ rx: 120 }),
        ear(far ? 1 : -1, 'earFar'),
        { name: 'legFar', svg: mass([D[far]], I.hide, { dx: -10, dy: -6, cast: [shift(torso, 3, 9), pinch(v, L[far])] }) + line(D[far], I.hide.ink!, 2), on: (p) => F.leg(far, p[0], p[1]), cell: 7 }, foot(far),
        { name: 'body', svg: mass([torso, D[near]], I.hide, { ...lit(shadeOf(TORSO, v, 0.36), 'cloth', I.hide), cast: [pinch(v, L[near])], inner: bib + crease }) + line(torso, I.hide.ink!, 2.2), deep: (x, y) => tdeep(x, y) * (1 - soft((y - 168) / 20)) + nearLeg(x, y) * soft((y - 168) / 20), on: (p) => (p[1] < 160 ? F.trunk(p[1]) : F.leg(near, p[0], p[1])), cell: 6.5 }, foot(near),
        ...(act === 'act' ? farArm : farArm),
        { name: 'shade', svg: headShade(f, v, F.pose, 4, 13), on: 'chest', cell: 10 },
        'head',
        ...(act === 'rest' ? [ear(far ? -1 : 1, 'earNear'), ...nearArm] : [...nearArm, { name: 'flap', svg: flapArt(v, I, [W[0] - 4, W[1] - 2, W[2]]), on: 'chest', cell: 8 }]),
        ...(date ? [{ name: 'date', svg: date, on: 'chest', cell: 20 }] : []),
      ];
    },
    head(f, v, k, s) {
      if (plain) return [{ name: 'ph', svg: mass([poly(oval(0, -15, 66, 74, 30))], { c: '#AEB6C0', sh: '#8A939E', op: 1, ink: '#232B36', inkW: 2.2 }, { dx: -99, dy: 0 }), on: 'head', cell: 9 }];
      const [well, face, hood] = HOOD.pieces(f, v);
      const tr = TRUNKS[pose], z = v.z([0, 0, 100]) + 60;
      return [well, face, hood, { name: 'trunk', svg: trunkArt(v, I, tr.root, tr.h), deep: () => z, on: 'head', cell: 6, box: [-320, -460, 420, 520] } as Piece];
    },
    play: {
      loop: 4, beats: [], base: {},
      faces: { rest: { xp: 'happy', gaze: [-0.3, 0.25], act: { mouth: 'smile' } }, act1: { xp: 'wow', gaze: [-0.9, 0.5], act: { mouth: 'oh' } }, act2: { xp: 'excited', gaze: [0.4, 0.1], act: { mouth: 'cheer' } } },
      mood: [[0, pose]],
      hands: pose === 'rest' ? [[[0, 'flat']], [[0, 'flat']]] : pose === 'act1' ? [[[0, 'flat']], [[0, 'fist']]] : [[[0, 'open']], [[0, 'fist']]],
    },
  };
}
export const elephantC1r = make('elephantC1r', CLAY, 'rest');
export const elephantC1a = make('elephantC1a', CLAY, 'act1');
export const elephantC2r = make('elephantC2r', SLATE, 'rest');
export const elephantC2a = make('elephantC2a', SLATE, 'act2');
export const elephantCpr = make('elephantCpr', CLAY, 'rest', true);
export const elephantCp1 = make('elephantCp1', CLAY, 'act1', true);
export const elephantCp2 = make('elephantCp2', CLAY, 'act2', true);
