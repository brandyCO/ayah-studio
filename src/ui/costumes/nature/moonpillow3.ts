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
import { blanketBack, blanketFront, capTip, crescent, heap, plush } from './moonBlanketArt';

const INK = '#1E1A4A';
const NIGHT: Tone = { c: '#3B4296', sh: '#161A52', op: 0.46, hi: '#5A64C4', back: '#2A2F78', ink: INK, inkW: 1.6 };
const LILAC: Tone = { c: '#CDBCEF', sh: '#8A74C0', op: 0.5, hi: '#FFFFFF', ink: '#4A3A7A', inkW: 1.5 };
const SLEEVE: Tone = { ...NIGHT, c: '#4A52A8', hi: '#6A74D0' };
const CREAM: Tone = { c: '#FFF1CF', sh: '#B8986A', op: 0.42, hi: '#FFFFFF', ink: '#6A5230', inkW: 1.4 };
const STOCK: Tone = { c: '#2A2E70', sh: '#101238', op: 0.5, ink: INK, inkW: 1.3 };
const PAPER = '#B3AEE6', STAR = '#FFE38A';

/** The gown: small shoulders, then one loose bell of night down to her ankles; never a waist. */
const GOWN = new Lathe([[60, 22, 20], [70, 32, 29, 0, 0], [84, 39, 35, 0, 1], [104, 47, 42, 0, 2], [126, 56, 50, 0, 3], [148, 68, 60, 0, 3], [168, 82, 72, 0, 3], [186, 94, 82, 0, 2], [196, 96, 84, 0, 1], [199, 0, 0]]);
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
/** Which pose the drawings belong to at time t (the poses are held from 1 + i·1.2 s). */
const poseAt = (t: number) => Math.max(0, Math.min(2, Math.round((t - 1.2) / 1.2)));
const STARS: Record<number, string> = { 0: plush(170, 150, 34, { rot: -14, arm: 10 }), 1: plush(176, 162, 34, { rot: -12, arm: 14, leg: 24 }), 2: plush(118, 84, 24, { rot: -30, mood: 1, arm: -20 }) };
const FRAME = new Frame(STANCE, [-30, 0, 30], [-15, 15]);
type Raw = { body: Record<string, number>; hands: [Reach?, Reach?] };
/** The story in seven poses: drag, yawn up tall, look back, catch it low, hug it on one leg, flump back, sink into it. */
const RAW: Raw[] = [{"body": {"px": 6, "py": -18, "roll": 10, "bend": 8, "bend2": 8, "hr": 22, "hy": -6, "tall": 1.06, "x0": -14, "x1": 18, "heel0": 46, "heel1": 46}, "hands": [{"at": [-50, -80], "on": "world", "z": -14}, {"at": [92, 96], "on": "world", "z": -4}]}, {"body": {"px": 0, "py": -8, "roll": -4, "bend": -4, "twist": -34, "hy": -8, "hr": 10, "tall": 1.04, "x0": 4, "x1": 46, "y1": -52, "heel0": 40, "heel1": 30}, "hands": [{"at": [-104, -14], "on": "world", "z": -14}, {"at": [-6, 70], "on": "world", "z": 26}]}, {"body": {"px": 10, "py": 30, "roll": -28, "bend": 10, "tall": 0.92, "hr": -40, "hy": -6, "x0": -30, "x1": -6}, "hands": [{"at": [-84, 150], "on": "world", "z": -6}, {"at": [-62, 154], "on": "world", "z": 8}]}];
export const MP_POSES = RAW.map((r) => reach(FRAME, r.body, r.hands));
const beats: Move[] = [{ at: 0.001, in: 0.01, feel: 'soft', to: 'rest' }, ...MP_POSES.map((p, i): Move => ({ at: 1 + i * 1.2, in: 0.3, feel: 'soft', to: p })), { at: 9.4, in: 0.4, feel: 'soft', to: 'rest' }];

export const moonpillow3: Costume = {
  own: () => ({ bed: { on: 'world', at: [0, 0, 0] } }),
  id: 'moonpillow3', who: { body: 3, skin: 1, hair: 4, hairC: 0, head: 0, beard: 0 }, stance: STANCE, heads: [-30, 0, 30], swaps: [-15, 15], film: { bg: PAPER.slice(1), at: [0, -10], high: 600 },
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, near = F.near, far = F.far, head = headShade(f, v, F.pose, 3, 13);
    const L = legTube([13, 12, 11, 10, 9.5]), leg = (i: 0 | 1) => ({ name: `leg${i}`, svg: mass([tube(L.pts(legs[i]), L.w, v, 9)], STOCK, { dx: -3, dy: -2 }), on: (p: number[]) => F.leg(i, p[0], p[1]), cell: 5 });
    const foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, CREAM, '#C8A878', { toes: [[0, 15]] }));
    const B = turned(GOWN, v, 0.36), stars = [[-30, 112, 7], [24, 140, 9], [-46, 168, 6], [40, 178, 5]].map(([th, y, r]) => GOWN.decal(th, y, star(0, 0, r), v)).join('');
    const hem = GOWN.line(Array.from({ length: 37 }, (_, i) => [-180 + i * 10, 186 + 2 * Math.sin(i * 1.3)] as [number, number]), v);
    const gown = mass([GOWN.outline(v)], LILAC, { ...lit(B, 'cloth', LILAC, { k: 0.8 }), over: fill(stars, '#B8A6E6') + `<path d="${hem}" fill="none" stroke="#B8A6E6" stroke-width="4"/>`, cast: [head] });
    const [skinC, skinS] = COSTUME_KIT.skin[f.skin], tone: Tone = { c: skinC, sh: skinS, op: 0.95, ink: '#7E3A2C', inkW: 1.5 };
    const W3: [number, number, number] = [21, 19, 16], sleeve = (i: 0 | 1) => [...inkArm(k, i, W3, SLEEVE), k.arm(i, W3, SLEEVE, { band: [2.6, 12] }), ...cuffLine(k, i, 10, SLEEVE, { name: `end${i}` })];
    const cuff = (i: 0 | 1) => clothCuff(k, i, { tone: CREAM, trim: '#FFFFFF', w: [16, 18.5], long: 13, back: 9 });
    const W = (name: string, svg: string, is: number) => ({ name, svg, on: 'bed', placed: true, cell: 8, box: [-300, -260, 600, 500] as [number, number, number, number], when: { by: 'pp', is } });
    return [
      ...k.floor({ rx: 70, tint: '#2A2060' }),
      W('back0', blanketBack(0, 28, -4), 0), W('back1', blanketBack(1), 1), W('star0', STARS[0], 0),
      leg(far), foot(far), leg(near), foot(near),
      { name: 'gown', svg: gown, deep: k.deep(deepLathe(GOWN, v)), on: (p) => F.trunk(p[1]), morph: [k.breath(), POOL, DRAPE], cell: 5 },
      ...sleeve(far), ...k.hand(far, { k: 1, tone }), cuff(far),
      W('front0', blanketFront(0, 28, -4), 0),
      HEAD,
      ...sleeve(near), ...k.hand(near, { k: 1, tone }), cuff(near),
      W('star1', STARS[1], 1), W('heap', heap(PAPER), 2), W('star2', STARS[2], 2),
      ...[far, near].flatMap((i) => k.hand(i, { k: 1, tone }).map((a) => ({ ...a, name: `${a.name}u`, when: { ...a.when!, and: { by: 'pp', is: 2 } } }))),
    ];
  },
  head(f, v) {
    const T = turned(SHELL, v, 0.36);
    const [well, face, hood] = HOOD.pieces(f, v, { paint: lit(T, 'cloth', NIGHT, { k: 0.8 }) as never, rimPaint: { dx: -3, dy: -3 } as never });
    const H = hood as unknown as { deep: (x: number, y: number) => number }, deep = (x: number, y: number) => H.deep(Math.min(60, Math.max(-60, x)), Math.max(-100, y)) + 10;
    const CAP: [number, number][] = [[-6, -70], [20, -108], [44, -118], [82, -108], [116, -80], [134, -42], [136, -10]];
    // (asleep, the tip flops down over her shoulder onto the heap)
    const flop: [number, number][] = [[-6, -70], [30, -102], [78, -104], [118, -76], [138, -26], [142, 40], [130, 110]], fe = flop[6];
    const cap = { ...(hood as object), name: 'cap', svg: capTip(CAP, 58, 26) + crescent(138, 18, 28, -60), deep, when: { by: 'capOn', is: 1 } };
    const cap2 = { ...(hood as object), name: 'cap2', svg: capTip(flop, 58, 26) + crescent(fe[0] - 6, fe[1] + 28, 28, 40), deep, when: { by: 'capOn', is: 2 } };
    return [well, cap as typeof hood, cap2 as typeof hood, face, hood];
  },
  play: { open: 0.5, loop: 10, base: {}, beats, lag: {}, own(q) { q.p.lie = ss((Math.abs(q.C.roll ?? 0) - 28) / 40); q.p.pool = ss(((q.C.py ?? 0) - 8) / 30) * (1 - q.p.lie); q.p.pp = poseAt(q.t); q.p.capOn = q.p.pp === 2 ? 2 : 1; }, faces: { sleepy: { xp: 'sleepy' }, yawn: { xp: 'wow', act: { mouth: 'gasp', lids: { l: [0.85, 0.85], r: [0.85, 0.85], arch: -0.2, shut: true }, low: [0.85, 0.85], smooth: true } }, sweep: { xp: 'happy', act: { mouth: 'grin', lids: { l: [0, 0], r: [0.85, 0.85], arch: 1, shut: true }, low: [0.25, 0.5], smooth: true } }, sleep: { xp: 'happy', act: { mouth: 'smile', lids: { l: [0.85, 0.85], r: [0.85, 0.85], arch: 0.6, shut: true }, smooth: true } } }, mood: [[0, 'sleepy'], [1.0, 'yawn'], [2.2, 'sweep'], [3.4, 'sleep'], [9.3, 'sleepy']], hands: [[[0, 'loose'], [1.0, 'open'], [2.2, 'fist'], [3.4, 'flat'], [9.3, 'loose']], [[0, 'loose'], [1.0, 'loose'], [2.2, 'loose'], [3.4, 'flat'], [9.3, 'loose']]] },
};
void poly; void oval;
