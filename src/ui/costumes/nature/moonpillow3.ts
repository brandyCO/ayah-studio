// The Moon Pillow, round three, worn by a girl: a loose night gown that falls to her ankles, a soft night hood, slippers, and
// a stuffed crescent pillow as big as she is. Black outline: a small rounded hood, a long bell of gown, a crescent bigger than her.
// Her feeling: it is long past bedtime and the pillow is the only thing she wants. The joke: she drags it, it is too big; she
// yawns, it tips; she catches it, hugs it, and sinks into it right where she stands.
// (Body first: these are her poses alone, so the person can be judged before the costume. The pillow comes next.)
import { Lathe, fill, mass, oval, poly, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { COSTUME_KIT } from '../../figure';
import { HEAD, deepLathe, type Costume, type Move } from '../kit/build';
import { Frame, type Stance, type SuitPose } from '../kit/frame';
import { reach, type Reach } from '../kit/real';
import { Hood, clothCuff, legTube, padFoot } from '../kit/parts';
import { cuffLine, inkArm, lit, turned } from '../kit/stuff';
import { tube } from '../../costume3d';
import { pillowShadow, pillowSvg, type PillowShape } from './moonPillowArt';

const INK = '#1E1A4A';
const NIGHT: Tone = { c: '#3B4296', sh: '#161A52', op: 0.46, hi: '#5A64C4', back: '#2A2F78', ink: INK, inkW: 1.6 };
const SLEEVE: Tone = { ...NIGHT, c: '#4A52A8', hi: '#6A74D0' };
const CREAM: Tone = { c: '#FFF1CF', sh: '#B8986A', op: 0.42, hi: '#FFFFFF', ink: '#6A5230', inkW: 1.4 };
const STOCK: Tone = { c: '#2A2E70', sh: '#101238', op: 0.5, ink: INK, inkW: 1.3 };
const PAPER = '#B3AEE6', STAR = '#FFE38A';

/** The gown: small shoulders, then one loose bell of night down to her ankles; never a waist. */
const GOWN = new Lathe([[60, 22, 20], [70, 32, 29, 0, 0], [84, 39, 35, 0, 1], [104, 47, 42, 0, 2], [126, 56, 50, 0, 3], [148, 68, 60, 0, 3], [168, 80, 70, 0, 3], [184, 88, 76, 0, 2], [190, 86, 74, 0, 1], [192, 0, 0]]);
const SHELL = new Lathe([[-104, 0, 0, 0, -4], [-100, 24, 23, 0, -4], [-86, 44, 42, 0, -3], [-60, 60, 58, 0, -2], [-20, 68, 64, 0, 0], [22, 68, 62, 0, 1], [46, 60, 54, 0, 2], [58, 50, 44, 0, 2], [64, 38, 34, 0, 2], [66, 26, 24, 0, 2]]);
const HOOD = new Hood({ shell: SHELL, tone: NIGHT, open: [50, 45, 13], rim: [57, 52, 12], rimTone: CREAM, lining: '#14164A', well: '#22266A', sh: [-22, -10] });
const star = (x: number, y: number, r: number): [number, number][] => Array.from({ length: 16 }, (_, k) => { const a = (k * Math.PI) / 8, q = k % 4 === 0 ? r : k % 2 ? r * 0.3 : r * 0.42; return [x + Math.sin(a) * q, y - Math.cos(a) * q]; });

/** How she stands at rest: sleepy, weight on one foot, the other knee soft, hands loosely in front of her chest. */
const STANCE: Stance<SuitPose> = { deg: -18, kid: true, pose: {
  still: true, xp: 'sleepy', post: { hip: 14, chest: 10, hips: 0.12, shoulders: -0.1 },
  arms: [{ s: [-34, 80, 0], e: [-56, 112, 16], h: [-30, 98, 40], hand: 'palm' }, { s: [34, 80, 0], e: [52, 114, 10], h: [30, 100, 36], hand: 'palm' }],
  legs: [[[-14, 150, 2], [-18, 174, 10], [-20, 199, 4]], [[14, 150, 0], [24, 174, 12], [30, 199, 2]]], feet: [{ yaw: -10 }, { yaw: 20, heel: 0.4 }],
  head: { x: 0, turn: -8, tilt: -8, gaze: [-0.3, 0.1] },
} };

const ss = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
/** Low down (sitting, crouching), the gown pools round her on the floor instead of hanging through it (param `pool`, from how low her hips are). */
const POOL = { by: 'pool', d: (p: [number, number, number]): [number, number, number] => { const k = ss((p[1] - 120) / 72); return [p[0] * 0.34 * k, -(p[1] - 120) * 0.5 * k, 0]; } };
/** Lying, the gown closes round her legs like a sleeping bag instead of standing out as a bell (param `lie`, from how far she leans). */
const DRAPE = { by: 'lie', d: (p: [number, number, number]): [number, number, number] => { const k = ss((p[1] - 96) / 90); return [(10 - p[0]) * 0.62 * k, -k * 22, 0]; } };
const GROUND = 199;
/** The pillow in each of the seven poses: where it is, how it bends, where she presses into it. */
const PILLOWS: PillowShape[] = [
  // drag: the tip bunched in both her fists over her shoulder, the rest sagging behind her and lying along the floor
  { a: [-22, 60], c: [70, 30], b: [150, 186], w: 84, pinch: [0.09, 0.42], lumps: [[0.4, 1, 6], [0.62, -1, 4], [0.8, 1, 5]], dents: [{ t: 0.86, side: -1, d: 6, r: 0.08 }], floor: GROUND },
  { a: [95, -40], c: [170, 60], b: [110, 186], w: 66, lumps: [[0.3, 1, 5], [0.7, -1, 4]], floor: GROUND },
  { a: [95, -45], c: [150, 80], b: [75, 186], w: 64, lumps: [[0.35, 1, 5], [0.65, -1, 4]], floor: GROUND },
  { a: [-30, -45], c: [-140, 40], b: [-110, 186], w: 62, dents: [{ t: 0.33, side: -1, d: 8 }, { t: 0.5, side: -1, d: 8 }], floor: GROUND },
  { a: [-48, -30], c: [-130, 70], b: [-58, 186], w: 64, dents: [{ t: 0.45, side: -1, d: 14, r: 0.12 }], lumps: [[0.25, -1, 8], [0.68, -1, 8]], floor: GROUND },
  // flump: on its back like a bowl, squashed flat under her hips, both tips thrown up
  { a: [-92, 70], c: [52, 270], b: [196, 58], w: 84, dents: [{ t: 0.47, side: -1, d: 20, r: 0.1 }, { t: 0.74, side: -1, d: 9, r: 0.06 }], lumps: [[0.3, -1, 9], [0.6, 1, 6], [0.86, -1, 6]], floor: GROUND },
  // sink: lying low, closing round her a little like a hand: her weight in the hollow, the high tip under her cheek
  { a: [-104, 112], c: [40, 250], b: [192, 86], w: 88, dents: [{ t: 0.5, side: -1, d: 16, r: 0.13 }, { t: 0.78, side: -1, d: 9, r: 0.05 }], lumps: [[0.22, -1, 8], [0.36, 1, 5], [0.66, 1, 6]], floor: GROUND },
];
/** Which pose the pillow drawing belongs to at time t (the poses are held 1 + i·1.2 s; rest after the last). */
const poseAt = (t: number) => Math.max(0, Math.min(PILLOWS.length - 1, Math.round((t - 1.2) / 1.2)));
const BEHIND = [0, 1, 2, 3, 5, 6], OVER: Record<number, [number, number]> = { 6: [0, 0.3] };
const FRAME = new Frame(STANCE, [-30, 0, 30], [-15, 15]);
type Raw = { body: Record<string, number>; hands: [Reach?, Reach?] };
/** The story in seven poses: drag, yawn up tall, look back, catch it low, hug it on one leg, flump back, sink into it. */
const RAW: Raw[] = [{"body": {"px": -30, "py": 18, "roll": -22, "bend": -12, "bend2": -8, "tall": 0.95, "twist": -10, "hy": -10, "hr": -6, "x0": -38, "x1": 30, "heel1": 40}, "hands": [{"at": [-14, 70], "on": "world", "z": -10}, {"at": [-2, 66], "on": "world", "z": -18}]}, {"body": {"px": 5, "py": -20, "roll": 10, "bend": 4, "twist": 6, "hy": -6, "hr": 8, "tall": 1.06, "x0": -20, "x1": 24}, "hands": [{"at": [15, 27], "on": "world", "z": 30}, {"at": [115, -110], "on": "world", "z": 0}]}, {"body": {"px": 4, "py": 8, "roll": 6, "bend": 8, "bend2": 6, "twist": -8, "hy": -34, "hr": 10, "tall": 0.97, "s0": 6, "s1": 6, "x0": -6, "x1": 18, "heel1": 34}, "hands": [{"at": [-30, 140], "on": "world", "z": 10}, {"at": [30, 145], "on": "world", "z": -6}]}, {"body": {"px": 20, "py": 20, "roll": 14, "bend": 6, "bend2": 4, "tall": 0.97, "hy": -6, "hr": 8, "x0": -50, "x1": 30, "heel0": 20}, "hands": [{"at": [-52, 40], "on": "world", "z": 24}, {"at": [-40, 72], "on": "world", "z": 4}]}, {"body": {"px": -4, "py": -6, "roll": -4, "bend": -8, "tall": 1.0, "hy": -8, "hr": -14, "x0": -14, "x1": 36, "y1": -52, "heel1": 20}, "hands": [{"at": [-62, 70], "on": "world", "z": 30}, {"at": [-56, 104], "on": "world", "z": 36}]}, {"body": {"px": 34, "py": 16, "roll": 66, "bend": 8, "bend2": 6, "tall": 0.95, "hy": -6, "hr": 22, "x0": -60, "y0": -64, "x1": -40, "y1": -112, "heel1": 20, "heel0": 20}, "hands": [{"at": [-30, 40], "on": "world", "z": 10}, {"at": [150, 70], "on": "world", "z": -4}]}, {"body": {"px": 24, "py": 30, "roll": 66, "bend": 18, "bend2": 10, "tall": 0.95, "hr": 18, "hy": -6, "x0": -10, "y0": -40, "x1": 4, "y1": -50}, "hands": [{"at": [112, 168], "on": "world", "z": 26}, {"at": [128, 160], "on": "world", "z": 32}]}];
export const MP_POSES = RAW.map((r) => reach(FRAME, r.body, r.hands));
const beats: Move[] = [{ at: 0.001, in: 0.01, feel: 'soft', to: 'rest' }, ...MP_POSES.map((p, i): Move => ({ at: 1 + i * 1.2, in: 0.3, feel: 'soft', to: p })), { at: 9.4, in: 0.4, feel: 'soft', to: 'rest' }];

export const moonpillow3: Costume = {
  own: () => ({ bed: { on: 'world', at: [0, 0, 0] } }),
  id: 'moonpillow3', who: { body: 3, skin: 1, hair: 4, hairC: 0, head: 0, beard: 0 }, stance: STANCE, heads: [-30, 0, 30], swaps: [-15, 15], film: { bg: PAPER.slice(1), at: [0, -10], high: 460 },
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, near = F.near, far = F.far, head = headShade(f, v, F.pose, 3, 13);
    const L = legTube([13, 12, 11, 10, 9.5]), leg = (i: 0 | 1) => ({ name: `leg${i}`, svg: mass([tube(L.pts(legs[i]), L.w, v, 9)], STOCK, { dx: -3, dy: -2 }), on: (p: number[]) => F.leg(i, p[0], p[1]), cell: 5 });
    const foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, CREAM, '#C8A878', { toes: [[0, 15]] }));
    const B = turned(GOWN, v, 0.36), stars = [[-30, 112, 7], [24, 140, 9], [-46, 168, 6], [40, 178, 5]].map(([th, y, r]) => GOWN.decal(th, y, star(0, 0, r), v)).join('');
    const hem = GOWN.line(Array.from({ length: 37 }, (_, i) => [-180 + i * 10, 186 + 2 * Math.sin(i * 1.3)] as [number, number]), v);
    const gown = mass([GOWN.outline(v)], NIGHT, { ...lit(B, 'cloth', NIGHT, { k: 0.8 }), over: fill(stars, STAR) + `<path d="${hem}" fill="none" stroke="${CREAM.c}" stroke-width="4"/>`, cast: [head] });
    const [skinC, skinS] = COSTUME_KIT.skin[f.skin], tone: Tone = { c: skinC, sh: skinS, op: 0.95, ink: '#7E3A2C', inkW: 1.5 };
    const W3: [number, number, number] = [21, 19, 16], sleeve = (i: 0 | 1) => [...inkArm(k, i, W3, SLEEVE), k.arm(i, W3, SLEEVE, { band: [2.6, 12] }), ...cuffLine(k, i, 10, SLEEVE, { name: `end${i}` })];
    const cuff = (i: 0 | 1) => clothCuff(k, i, { tone: CREAM, trim: '#FFFFFF', w: [16, 18.5], long: 13, back: 9 });
    const pill = (i: number, part?: [number, number]) => ({ name: `pillow${i}${part ? 'o' : ''}`, svg: (part ? '' : pillowShadow(PILLOWS[i], GROUND)) + pillowSvg(PILLOWS[i], part), on: 'bed', placed: true, cell: 8, box: [-260, -160, 520, 400] as [number, number, number, number], when: { by: 'pp', is: i } });
    return [
      ...k.floor({ rx: 70, tint: '#2A2060' }),
      ...BEHIND.map((i) => pill(i)),
      leg(far), foot(far), leg(near), foot(near),
      { name: 'gown', svg: gown, deep: k.deep(deepLathe(GOWN, v)), on: (p) => F.trunk(p[1]), morph: [k.breath(), POOL, DRAPE], cell: 5 },
      ...sleeve(far), ...k.hand(far, { k: 1, tone }), cuff(far),
      pill(4),
      HEAD,
      ...sleeve(near), ...k.hand(near, { k: 1, tone }), cuff(near),
      ...Object.entries(OVER).map(([i, part]) => pill(+i, part)),
    ];
  },
  head(f, v) {
    const T = turned(SHELL, v, 0.36);
    return HOOD.pieces(f, v, { paint: lit(T, 'cloth', NIGHT, { k: 0.8 }) as never, rimPaint: { dx: -3, dy: -3 } as never });
  },
  play: { open: 0.5, loop: 10, base: {}, beats, lag: {}, own(q) { q.p.lie = ss((Math.abs(q.C.roll ?? 0) - 28) / 40); q.p.pool = ss(((q.C.py ?? 0) - 8) / 30) * (1 - q.p.lie); q.p.pp = poseAt(q.t); }, faces: { sleepy: { xp: 'sleepy' }, peace: { xp: 'peace' } }, mood: [[0, 'sleepy'], [8.0, 'peace'], [9.3, 'sleepy']], hands: [[[0, 'loose'], [1.05, 'fist'], [1.9, 'loose'], [7.05, 'open'], [8.0, 'flat']], [[0, 'loose'], [1.05, 'fist'], [1.9, 'loose'], [7.05, 'open'], [8.0, 'flat']]] },
};
void poly; void oval;
