// The Sheep (rare), worn by a boy. One clear shape: a lumpy cloud of wool from the neck to the knees, on thin dark legs that
// knock at the knees; a charcoal face hood with a tuft of wool on top and two long ears out to the sides.
// Wool white and charcoal, a pink inner ear. Its feeling: embarrassed. Its joke: he gets the hiccups, and each hiccup puffs
// his wool bigger until only his eyes show. It arrives: a ball of wool alone; four thin dark legs drop out of it.
import { Egg, Lathe, View, fill, mass, oval, poly, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { deepEgg, deepLathe, type Costume, type Move, type Pose } from '../kit/build';
import { type Stance, type SuitPose } from '../kit/frame';
import { Hood, hoodEye, legTube, openTo, padFoot, pinch, watch, woolCuff, type EyeSpec } from '../kit/parts';

const WOOL: Tone = { c: '#FBF7EE', sh: '#8E87A8', op: 0.34, hi: '#FFFFFF' }, COAL: Tone = { c: '#3B3943', sh: '#121117', op: 0.45, hi: '#66636F' };
const INK = '#16151B', PINK = '#F2A2B0', HOOF = '#1E1D24', WARM: P3 = [0.9, 0.88, 0.94];

/** Thin under the wool: the cloud is what you see. */
const TORSO = new Lathe([[50, 22, 21], [64, 30, 28, 0, 0], [86, 34, 32, 0, 2], [108, 36, 35, 0, 3], [128, 36, 35, 0, 3], [146, 33, 31, 0, 2], [158, 24, 22, 0, 1], [164, 0, 0]]);
const SKULL = new Lathe([[-92, 0, 0, 0, -2], [-86, 40, 40, 0, -2], [-72, 63, 61, 0, -1], [-48, 76, 72, 0, 0], [-14, 78, 74, 0, 2], [18, 73, 68, 0, 3], [42, 62, 56, 0, 4], [58, 49, 43, 0, 4], [66, 34, 29, 0, 3]]);
const HOOD = new Hood({ shell: SKULL, tone: COAL, open: [50, 49, 9], rim: [59, 58, 4], rimTone: { ...COAL, c: '#4A4853', hi: '#77737F' }, lining: '#0E0D12', well: '#2A2830', dusk: WARM });
const EYE: EyeSpec = { at: [42, -42, 58], r: 13, dir: [0.62, 0.02, 0.78], w: 10, h: 11, iris: '#2B2238', ball: { ...COAL, sh: '#0E0D12' }, lid: '#4E4B58', lit: '#5C5966', ink: INK, open: { glow: '#5A4E6E', pupil: '#0A090D' }, pupil: [0.36, 0.42] };

/** A cloud: round puffs laid over an egg, the ones facing us last; each puff its own small lit face. */
function cloud(e: Egg, v: View, rows: number, r: number, puff = 1): string {
  const S: [number, string][] = [];
  for (let i = 0; i < rows; i++) {
    const lat = -0.92 + (1.84 * i) / Math.max(1, rows - 1), c = Math.sqrt(Math.max(0.03, 1 - lat * lat)), m = Math.max(3, Math.round(4 + 9 * c));
    for (let j = 0; j < m; j++) {
      const t = ((j + (i % 2) * 0.5) / m) * Math.PI * 2, d: P3 = [c * Math.sin(t), lat, c * Math.cos(t)], p = e.pt(d, 0.96);
      if (v.z(d) < -0.35) continue;
      const [x, y] = v.at(p), k = r * puff * (0.86 + 0.14 * Math.sin(i * 5.1 + j * 2.3)), o = poly(soften(oval(x, y, k, k * 0.92, 14), 3));
      const curl = `<path d="M${(x - k * 0.35).toFixed(1)},${(y + k * 0.1).toFixed(1)} q${(k * 0.1).toFixed(1)},${(-k * 0.5).toFixed(1)} ${(k * 0.45).toFixed(1)},${(-k * 0.3).toFixed(1)} q${(k * 0.25).toFixed(1)},${(k * 0.25).toFixed(1)} ${(-k * 0.05).toFixed(1)},${(k * 0.4).toFixed(1)}" fill="none" stroke="#C9C2D9" stroke-width="${(k * 0.12).toFixed(1)}" stroke-linecap="round"/>`;
      S.push([v.z(p), mass([o], WOOL, { dx: -k * 0.42, dy: -k * 0.42 }) + curl]);
    }
  }
  return S.sort((a, b) => a[0] - b[0]).map((q) => q[1]).join('');
}
const FLEECE = new Egg([0, 98, -6], [80, 50, 62]);
const TUFT = new Egg([0, -80, -10], [70, 30, 66]);

/** Embarrassed: knees knocked in, toes turned in, one hand rubbing the back of his neck, the other tugging at his wool. */
const STANCE: Stance<SuitPose> = { deg: -30, kid: true, pose: {
  still: true, xp: 'happy', post: { hip: -4, chest: 6, hips: -0.06, shoulders: 0.1 },
  arms: [{ s: [-30, 78, 0], e: [-72, 112, -4], h: [-50, 90, 52] }, { s: [30, 78, 0], e: [104, 64, -6], h: [96, 12, -24] }],
  legs: [[[-20, 146, 2], [-4, 174, 12], [-30, 199, 2]], [[20, 146, 0], [4, 174, 12], [30, 199, 0]]], feet: [{ yaw: -18 }, { yaw: -14 }],
  head: { x: 0, turn: -14, tilt: 12, gaze: [-0.7, -0.55] },
} };

const OPEN = 2.8, LOOP = 6.4;
const beats: Move[] = [];

export const sheep: Costume = {
  id: 'sheep', who: { body: 2, skin: 1, hair: 1, eyes: 2, brows: 0, cheeks: 1 }, stance: STANCE, heads: [0], swaps: [],
  film: { bg: '7DB8E8', at: [0, -10], high: 440 },
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, L = legTube([15, 14, 11.5, 10.5, 10]), D = legs.map((q) => tube(L.pts(q), L.w, v, 9)), torso = TORSO.outline(v);
    const far = F.far, near = F.near, trunkDeep = deepLathe(TORSO, v), fleece = cloud(FLEECE, v, 6, 27);
    const foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, COAL, HOOF, { toes: [[-6, 9], [6, 9]], long: 0.8 }));
    const cuff = (i: 0 | 1) => woolCuff(k, i, WOOL, { c: 15, open: openTo(k, i), points: 6, down: 10 });
    return [
      ...k.floor({ rx: 80 }),
      ...k.hand(1), k.arm(1, [12, 10.5, 9.5], COAL), cuff(1),
      { name: 'legFar', svg: mass([D[far]], COAL, { dx: -6, dy: -4, cast: [pinch(v, legs[far])] }), on: (p) => F.leg(far, p[0], p[1]), cell: 7 }, foot(far),
      { name: 'legNear', svg: mass([D[near]], COAL, { dx: -6, dy: -4, cast: [pinch(v, legs[near])] }), on: (p) => F.leg(near, p[0], p[1]), cell: 7 }, foot(near),
      { name: 'body', svg: mass([torso], COAL, { dx: -99, dy: 0 }), deep: trunkDeep, on: (p) => F.trunk(Math.min(160, p[1])), cell: 8 },
      { name: 'fleece', svg: mass([FLEECE.outline(v, 18)], WOOL, { dx: -20, dy: -14, cast: [headShade(f, v, F.pose, 4, 13)] }) + fleece, deep: deepEgg(FLEECE.o, FLEECE.r, v), on: (p) => F.trunk(Math.min(160, Math.max(60, p[1]))), morph: [k.breath()], cell: 7, box: [-200, -40, 400, 300] },
      'head',
      ...k.hand(0), k.arm(0, [12, 10.5, 9.5], COAL), cuff(0),
    ];
  },
  head(f, v, k, s) {
    const z = (p: P3) => v.z(p);
    const ears = [-1, 1].map((d) => { const e = new Egg([d * 86, -14, -10], [42, 14, 9], 0, d * -38); return [z(e.o), mass([e.outline(v)], COAL, { dx: -4, dy: -3, inner: fill(new Egg([e.o[0] + d * 2, e.o[1] + 1, e.o[2] + 4], [30, 7, 3], 0, d * -38).outline(v), PINK) })] as [number, string]; });
    const [well, face, hood] = HOOD.pieces(f, v, {});
    const tuft = { name: 'tuft', on: 'head', svg: cloud(TUFT, v, 4, 17), deep: deepEgg(TUFT.o, TUFT.r, v), cell: 8, box: [-200, -220, 400, 260] as [number, number, number, number] };
    const back = ears.filter((e) => e[0] < 0).map((e) => e[1]).join(''), front = ears.filter((e) => e[0] >= 0).map((e) => e[1]).join('');
    const eyes: [number, ReturnType<typeof hoodEye>][] = [[z([-42, 0, 58]), hoodEye(EYE, 0, v, k, s)], [z([42, 0, 58]), hoodEye(EYE, 1, v, k, s)]];
    return [{ name: 'earsBack', on: 'head', svg: back, cell: 10, box: [-200, -120, 400, 160] }, well, face, hood, tuft, ...eyes.sort((a, b) => a[0] - b[0]).flatMap((q) => q[1]), { name: 'earsFront', on: 'head', svg: front, cell: 10, box: [-200, -120, 400, 160] }];
  },
  play: {
    open: OPEN, loop: LOOP, base: { lid: 0.1 }, beats,
    faces: { shy: { xp: 'happy', gaze: [-0.7, 0.4], act: { mouth: 'smile' } } },
    mood: [[0, 'shy']],
    hands: [[[0, 'pinch']], [[0, 'open']]],
    own(q) { watch(q, [[0, 2]], [1.4, 4]); },
  },
};
export type { Pose };
void shift;
