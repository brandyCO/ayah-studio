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
import { blanketBack, blanketFront, canopy, capTip, crescent, heap, lump, plush, sockOut, sweep } from './moonBlanketArt';
import { mat, place } from '../../rig/skeleton';

const INK = '#1E1A4A';
const NIGHT: Tone = { c: '#3B4296', sh: '#161A52', op: 0.46, hi: '#5A64C4', back: '#2A2F78', ink: INK, inkW: 1.6 };
const LILAC: Tone = { c: '#CDBCEF', sh: '#8A74C0', op: 0.5, hi: '#FFFFFF', ink: '#4A3A7A', inkW: 1.5 };
const SLEEVE: Tone = { ...NIGHT, c: '#4A52A8', hi: '#6A74D0' };
const CREAM: Tone = { c: '#FFF1CF', sh: '#B8986A', op: 0.42, hi: '#FFFFFF', ink: '#6A5230', inkW: 1.4 };
const STOCK: Tone = { c: '#2A2E70', sh: '#101238', op: 0.5, ink: INK, inkW: 1.3 };
const PAPER = '#B3AEE6', STAR = '#FFE38A';

/** The gown: small shoulders, then one loose bell of night down to her ankles; never a waist. */
const GOWN = new Lathe([[60, 22, 20], [70, 32, 29, 0, 0], [84, 39, 35, 0, 1], [104, 47, 42, 0, 2], [126, 54, 48, 0, 3], [148, 62, 56, 0, 3], [168, 70, 63, 0, 3], [186, 77, 70, 0, 2], [196, 79, 72, 0, 1], [199, 0, 0]]);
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
/** Up on her toes or kicking a foot, the gown still falls to her slippers (param `drop`), and its hem swings out with a spin (param `sw`). */
const DROP = { by: 'drop', d: (p: [number, number, number]): [number, number, number] => [0, Math.max(0, p[1] - 140) * 0.32, 0] };
const SWING = { by: 'sw', d: (p: [number, number, number]): [number, number, number] => { const k = ss((p[1] - 110) / 86); return [k * (34 + p[0] * 0.25), -k * (10 + p[0] * 0.12), 0]; } };
/** The hem in a soft S, never a straight lampshade edge. */
const WAVE = { by: 'wave', d: (p: [number, number, number]): [number, number, number] => { const k = ss((p[1] - 176) / 20), th = Math.atan2(p[2], p[0]); return [0, k * 6 * Math.sin(th * 2.4 + 0.6), 0]; } };
/** Which pose the drawings belong to at time t (the poses are held from 1 + i·1.2 s). */
const OPEN = 0.5, LOOP = 10.8;
const poseAt = (L: number) => (L < 3.15 ? 0 : L < 4.6 ? 1 : L < 5.45 ? 2 : L < 6.3 ? 4 : L < 7.78 ? 3 : L < 10.05 ? 5 : 0);
/** Where her neck is in each pose (the blanket hangs from there). */
const NECK: [number, number][] = [[18, 70], [43, 47], [3, 57], [-15, 58], [-58, 94], [-11, 105]];
/** The star in each pose: hiding behind her hem, peeking; laughing beside her yawn; (pulling her cap: drawn with the cap); running from the blanket; rolling with laughter; asleep hugging the crescent. */
const STARS: Record<number, string> = { 0: plush(66, 176, 30, { rot: -18, arm: 10, mood: 2 }), 1: plush(150, 150, 34, { rot: -14, arm: 10, mood: 3 }), 3: plush(150, 166, 34, { rot: -12, arm: 14, leg: 24, mood: 5 }), 4: plush(-118, 182, 30, { rot: 64, arm: 24, leg: -14, mood: 3 }), 5: plush(118, 84, 24, { rot: -30, mood: 1, arm: -20 }) };
const FRAME = new Frame(STANCE, [-30, 0, 30], [-15, 15]);
type Raw = { body: Record<string, number>; hands: [Reach?, Reach?] };
/** The story in seven poses: drag, yawn up tall, look back, catch it low, hug it on one leg, flump back, sink into it. */
const RAW: Raw[] = [{"body": {"px": -4, "py": 4, "roll": -6, "bend": 14, "bend2": 10, "hr": -22, "hy": -4, "tall": 0.98, "x0": -12, "x1": 14}, "hands": [{"at": [-40, 100], "on": "world", "z": 10}, {"at": [34, 98], "on": "world", "z": 24}]}, {"body": {"px": 6, "py": -18, "roll": 10, "bend": 8, "bend2": 8, "hr": 22, "hy": -6, "tall": 1.06, "x0": -14, "x1": 18, "heel0": 46, "heel1": 46}, "hands": [{"at": [-50, -80], "on": "world", "z": -14}, {"at": [92, 96], "on": "world", "z": -4}]}, {"body": {"px": -10, "py": -6, "roll": 16, "bend": -8, "bend2": -6, "hr": 20, "hy": -10, "tall": 1.02, "x0": -30, "x1": 16, "heel0": 30}, "hands": [{"at": [-90, 30], "on": "world", "z": -10}, {"at": [60, -60], "on": "world", "z": 10}]}, {"body": {"px": 0, "py": -8, "roll": -4, "bend": -4, "twist": -34, "hy": -8, "hr": 10, "tall": 1.04, "x0": 4, "x1": 46, "y1": -52, "heel0": 40, "heel1": 30}, "hands": [{"at": [-104, -14], "on": "world", "z": -14}, {"at": [-6, 70], "on": "world", "z": 26}]}, {"body": {"px": -18, "py": 10, "roll": -24, "bend": -10, "hy": -14, "hr": -10, "tall": 1.0, "x0": -34, "x1": 46, "y1": -40, "heel1": 30}, "hands": [{"at": [70, -30], "on": "world", "z": -10}, {"at": [-124, 148], "on": "world", "z": 20}]}, {"body": {"px": 10, "py": 30, "roll": -28, "bend": 10, "tall": 0.92, "hr": -40, "hy": -6, "x0": -30, "x1": -6}, "hands": [{"at": [-100, 144], "on": "world", "z": -6}, {"at": [-90, 146], "on": "world", "z": 8}]}];
export const MP_POSES = RAW.map((r) => reach(FRAME, r.body, r.hands));
/** The crescent at the cap's tip, on its own bone (it swings a beat after her head): drawn round the tip, by which cap is on; asleep, the star hugs it. */
const MOON: Record<number, string> = { 1: crescent(2, 28, 28, -60), 2: crescent(-2, 26, 28, 40), 3: crescent(14, 8, 26, 0) };
const TIP: Record<number, [number, number, number]> = { 1: [136, -10, 0], 2: [104, 90, 0], 3: [138, -86, 0] };
const swing = { x: 0, v: 0, a: 0, w: 0, t: -1 };
const B0 = RAW[0], B5 = RAW[5];
/** Half asleep: the first, smaller drop of her head; the jerk awake; buried under the blanket, wriggling. */
const NOD_A = reach(FRAME, { ...B0.body, px: 8, roll: 12, hr: 18, hy: 4, bend: 12, bend2: 8, py: 8, tall: 0.95, heel1: 40 }, [{ at: [-34, 96], on: 'world', z: 10 }, { at: [70, 112], on: 'world', z: 24 }]), NOD_B = reach(FRAME, { ...B0.body, px: -12, roll: -16, hr: -34, bend: 24, bend2: 16, py: 22, tall: 0.9, heel0: 36 }, [{ at: [-84, 156], on: 'world', z: 10, way: [0, -1] }, { at: [52, 118], on: 'world', z: 24 }]), JERK = reach(FRAME, { ...B0.body, hr: 14, hy: -8, bend: -2, bend2: 0, py: -14, tall: 1.06, heel0: 40, heel1: 40 }, [{ at: [-70, 20], on: 'world', z: 10 }, { at: [62, 40], on: 'world', z: 24 }]),
  FALL = reach(FRAME, { px: -16, py: 40, roll: -30, bend: 8, bend2: 6, hr: 12, hy: -4, tall: 0.94, x0: -26, x1: 20 }, [{ at: [-120, 176], on: 'world', z: -8 }, { at: [40, 140], on: 'world', z: 12 }]), DEEP = reach(FRAME, { ...B5.body, py: 46, hr: -52, roll: -34 }, B5.hands);
const P = MP_POSES, at = (a: number, t: number, to: Move['to'], feel: Move['feel'] = 'soft'): Move => ({ at: a, in: t, feel, to });
const beats: Move[] = [at(0.001, 0.01, 'rest'), at(0.75, 0.55, NOD_A, 'drift'), at(1.45, 0.6, NOD_B, 'drift'), at(2.08, 0.1, JERK, 'snap'), at(2.5, 0.7, P[0], 'drift'), at(3.2, 0.4, P[1]), at(4.65, 0.14, P[2], 'snap'), at(5.5, 0.22, P[4], 'snap'), at(6.25, 0.3, P[3]), at(6.98, 0.24, FALL), at(7.22, 0.3, DEEP), at(7.78, 0.16, P[5], 'snap'), at(9.8, 0.55, 'rest')];

export const moonpillow3: Costume = {
  own: () => ({ bed: { on: 'world', at: [0, 0, 0] }, heapB: { on: 'world', at: [0, 0, 0] }, canopy: { on: 'world', at: [0, 0, 0] }, starB: { on: 'world', at: [0, 0, 0] }, moonB: { on: 'world', at: [0, 0, 0] }, lump0: { on: 'world', at: [0, 0, 0] }, lump1: { on: 'world', at: [0, 0, 0] }, sock: { on: 'world', at: [0, 0, 0] }, starL: { on: 'world', at: [0, 0, 0] } }),
  id: 'moonpillow3', who: { body: 3, skin: 1, hair: 4, hairC: 0, head: 0, beard: 0 }, stance: STANCE, heads: [-30, 0, 30], swaps: [-15, 15], film: { bg: PAPER.slice(1), at: [10, -12], high: 540 },
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, near = F.near, far = F.far, head = headShade(f, v, F.pose, 3, 13);
    const L = legTube([13, 12, 11, 10, 9.5]), leg = (i: 0 | 1) => ({ name: `leg${i}`, svg: mass([tube(L.pts(legs[i]), L.w, v, 9)], STOCK, { dx: -3, dy: -2 }), on: (p: number[]) => F.leg(i, p[0], p[1]), cell: 5, when: { by: 'cv', is: 0 } });
    const foot = (i: 0 | 1) => ((a) => ({ ...a, when: a.when ? { ...a.when, and: { by: 'cv', is: 0 } } : { by: 'cv', is: 0 } }))(k.foot(i, padFoot(k, i, CREAM, '#C8A878', { toes: [[0, 15]] })));
    const B = turned(GOWN, v, 0.36), stars = [[-30, 112, 7], [24, 140, 9], [-46, 168, 6], [40, 178, 5]].map(([th, y, r]) => GOWN.decal(th, y, star(0, 0, r), v)).join('');
    const hem = GOWN.line(Array.from({ length: 37 }, (_, i) => [-180 + i * 10, 186 + 2 * Math.sin(i * 1.3)] as [number, number]), v);
    const folds = [[-50, 108, -40, 196], [-6, 120, 8, 198], [34, 112, 46, 194]].map(([a, y0, b, y1]) => GOWN.fold([[a, y0], [a + (b - a) * 0.3 - 6, y0 + (y1 - y0) * 0.45], [b, y1]], v, 5)).join('');
    const gown = mass([GOWN.outline(v)], LILAC, { ...lit(B, 'cloth', LILAC, { k: 0.8 }), over: fill(stars, '#B8A6E6') + fill(folds, LILAC.sh, ' fill-opacity=".55"') + `<path d="${hem}" fill="none" stroke="#B8A6E6" stroke-width="4"/>`, cast: [head] });
    const [skinC, skinS] = COSTUME_KIT.skin[f.skin], tone: Tone = { c: skinC, sh: skinS, op: 0.95, ink: '#7E3A2C', inkW: 1.5 };
    const W3: [number, number, number] = [21, 19, 16], sleeve = (i: 0 | 1) => [...inkArm(k, i, W3, SLEEVE), k.arm(i, W3, SLEEVE, { band: [2.6, 12] }), ...cuffLine(k, i, 10, SLEEVE, { name: `end${i}` })];
    // (under the fallen blanket her arms are gone: only the fingertips drawn with it show)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const hid = (A: any[]): any[] => A.map((a) => ({ ...a, when: a.when ? { ...a.when, and: { by: 'cv', is: 0 } } : { by: 'cv', is: 0 } }));
    const cuff = (i: 0 | 1) => clothCuff(k, i, { tone: CREAM, trim: '#FFFFFF', w: [16, 18.5], long: 13, back: 9 });
    const W = (name: string, svg: string, is: number) => ({ name, svg, on: 'bed', placed: true, cell: 8, box: [-300, -260, 600, 500] as [number, number, number, number], when: { by: 'pp', is } });
    return [
      ...k.floor({ rx: 70, tint: '#2A2060' }),
      ...NECK.map(([x, y], i) => (i === 3 || i === 5 ? null : W(`back${i}`, blanketBack(0, x, y), i))).filter((q) => q !== null), ...[0, 1, 2, 3].map((j) => ({ ...W(`sw${j}`, sweep(j), 3), when: { by: 'bs', is: j } })),
      W('star0', STARS[0], 0), W('star1', STARS[1], 1),
      leg(far), foot(far), leg(near), foot(near),
      { name: 'gown', svg: gown, deep: k.deep(deepLathe(GOWN, v)), on: (p) => F.trunk(p[1]), morph: [k.breath(), POOL, DRAPE, DROP, SWING, WAVE], cell: 5, when: { by: 'cv', is: 0 } },
      ...hid([...sleeve(far), ...k.hand(far, { k: 1, tone }), cuff(far)]),
      ...NECK.map(([x, y], i) => (i === 5 ? null : W(`front${i}`, blanketFront(i === 3 ? 1 : 0, x, y), i))).filter((q) => q !== null),
      HEAD,
      ...hid([...sleeve(near), ...k.hand(near, { k: 1, tone }), cuff(near)]),
      { ...W('star3', STARS[3], 3), on: 'starB' }, W('star4', STARS[4], 4), { ...W('heap', heap(PAPER), 5), on: 'heapB', box: [-300, -260, 600, 600] as [number, number, number, number] }, { ...W('lump0', lump(30), 1), on: 'lump0', when: { by: 'wr', is: 1 } }, { ...W('lump1', lump(24), 1), on: 'lump1', when: { by: 'wr', is: 1 } }, { ...W('sock', sockOut(CREAM.c, INK), 1), on: 'sock', when: { by: 'sk', is: 1 } }, { ...W('starL', plush(0, 0, 32, { rot: -30, mood: 1, arm: -20 }), 1), on: 'starL', when: { by: 'stl', is: 1 } }, { ...W('moonStar', plush(-24, 44, 24, { rot: -30, mood: 1, arm: -20 }), 1), on: 'moonB', when: { by: 'capOn', is: 2, and: { by: 'stl', is: 0 } } }, ...[1, 2, 3].map((j) => ({ ...W(`moon${j}`, MOON[j], 1), on: 'moonB', when: { by: 'capOn', is: j } })), { ...W('sw4', sweep(4), 3), when: { by: 'bs', is: 4 } }, { ...W('canopyA', canopy(-44, -36, CREAM.c), 3), on: 'canopy', when: { by: 'cv', is: 1 } }, { ...W('canopyB', canopy(-92, -24, CREAM.c, true), 3), on: 'canopy', when: { by: 'cv', is: 2 } },
    ];
  },
  head(f, v) {
    const T = turned(SHELL, v, 0.36);
    const [well, face, hood] = HOOD.pieces(f, v, { paint: lit(T, 'cloth', NIGHT, { k: 0.8 }) as never, rimPaint: { dx: -3, dy: -3 } as never });
    const H = hood as unknown as { deep: (x: number, y: number) => number }, deep = (x: number, y: number) => H.deep(Math.min(60, Math.max(-60, x)), Math.max(-100, y)) + 10;
    const CAP: [number, number][] = [[-6, -70], [20, -108], [44, -118], [82, -108], [116, -80], [134, -42], [136, -10]];
    // (asleep, the tip flops down over her shoulder onto the heap)
    const flop: [number, number][] = [[-6, -70], [28, -84], [58, -58], [78, -16], [94, 36], [104, 90]];
    const cap = { ...(hood as object), name: 'cap', svg: capTip(CAP, 58, 26), deep, when: { by: 'capOn', is: 1 } };
    const taut: [number, number][] = [[-6, -70], [26, -98], [66, -104], [104, -96], [138, -86]], te = taut[4];
    const cap3 = { ...(hood as object), name: 'cap3', svg: capTip(taut, 58, 28) + plush(te[0] + 34, te[1] + 24, 28, { rot: 20, arm: -30, leg: 20, mood: 4 }), deep, when: { by: 'capOn', is: 3 } };
    const hs = [[70, -50, 9], [104, -20, 7], [40, -84, 6], [130, 10, 6]].map(([th, y, r]) => SHELL.decal(th, y, star(0, 0, r), v)).join('');
    const hstars = { ...(hood as object), name: 'hstars', svg: fill(hs, '#F4BE58'), deep: (x: number, y: number) => H.deep(x, y) + 1 };
    const cap2 = { ...(hood as object), name: 'cap2', svg: capTip(flop, 58, 26), deep, when: { by: 'capOn', is: 2 } };
    const out = (q: typeof hood) => ({ ...(q as object), when: { by: 'cv', is: 0 } }) as typeof hood; // (under the fallen blanket only the cap's tail shows)
    return [out(well), cap as typeof hood, cap2 as typeof hood, cap3 as typeof hood, out(face), out(hood), out(hstars as typeof hood)];
  },
  play: { open: OPEN, loop: LOOP, base: {}, beats, lag: {}, own(q) { q.p.lie = ss((Math.abs(q.C.roll ?? 0) - 28) / 40); q.p.pool = ss(((q.C.py ?? 0) - 8) / 30) * (1 - q.p.lie); const Lw = q.t; /* the beats' own clock: the wrapped t */ q.p.pp = poseAt(Lw);
      // the sweep in drawings: drags and lifts, rises, nearly over, the arch held; then it falls over her as a canopy and lands
      q.p.bs = Lw < 6.3 || Lw > 7.05 ? -1 : Lw > 6.98 ? 4 : Lw < 6.44 ? 0 : Lw < 6.56 ? 1 : Lw < 6.66 ? 2 : 3;
      // the drag tugs the star along by the corner under it, then lets go and it rocks back
      const tg = (Lw - 6.3) / 0.36, tug = tg > 0 && tg < 1 ? Math.sin(Math.PI * Math.min(1, tg * 1.6)) * (tg < 0.62 ? 1 : 0) : 0, rb = tg > 0.62 && tg < 1.6 ? Math.sin((tg - 0.62) * 9) * Math.exp(-(tg - 0.62) * 3) : 0;
      const sa = (-14 * tug + 10 * rb) * Math.PI / 180; q.P.starB = mat([Math.cos(sa), -Math.sin(sa), 0, Math.sin(sa), Math.cos(sa), 0, 0, 0, 1], [-34 * tug + 150 - 150 * Math.cos(sa) + 166 * Math.sin(sa), -166 * Math.sin(sa) + 166 - 166 * Math.cos(sa) - 6 * tug, 0]);
      // it falls onto her head (A, coming down from above), then her head sinks and slides as she sits down under it (B); a short wriggle, the hem lifts, and her hood pops out
      const cf = (Lw - 7.05) / 0.17; q.p.cv = Lw > 7.05 && Lw < 7.78 ? (Lw < 7.2 ? 1 : 2) : 0;
      const ce = Math.min(1, Math.max(0, cf)) ** 2, wg = (Lw - 7.46) / 0.32, wig2 = wg > 0 && wg < 1 ? Math.sin(wg * Math.PI * 5) * Math.sin(Math.PI * wg) : 0, lift = ss((Lw - 7.66) / 0.12);
      const csy = (q.p.cv === 1 ? 1.08 - 0.08 * ce : 1) * (1 + wig2 * 0.05 + lift * 0.06), csx = 1 - wig2 * 0.03;
      q.P.canopy = mat([csx, 0, 0, 0, csy, 0, 0, 0, 1], [wig2 * 4, 206 * (1 - csy) - (q.p.cv === 1 ? 70 * (1 - ce) : 0) - lift * 6, 0]);
      // breathing under the heap, slow; the heap scales from the floor so it never lifts off
      const br = ss((Lw - 9.2) / 0.3) * (1 - ss((Lw - 9.7) / 0.2)), sy = 1 + br * 0.03 * Math.sin(((Lw - 8.8) / 2.1) * 2 * Math.PI);
      // it lands a beat after her, flat, and puffs up; at the end she rises and it slides back up round her shoulders
      const land = Lw > 7.78 && Lw < 8.3 ? 1 - 0.12 * Math.exp(-(Lw - 7.78) * 9) * Math.cos((Lw - 7.78) * 26) : 1, rise = 1 - 0.65 * ss((Lw - 9.75) / 0.3);
      const wq = -1, wig = wq > 0 && wq < 1 ? Math.sin(Math.PI * wq) * Math.sin(wq * Math.PI * 5) : 0, hy = (sy + wig * 0.07) * land * rise, hx = 1 - wig * 0.03;
      q.P.heapB = mat([hx, 0, 0, 0, hy, 0, 0, 0, 1], [0, 206 * (1 - hy), 0]);
      // two lumps travel along the heap's top while she wriggles under it
      const top = (x: number) => (x < 0 ? 136 - (x + 86) * -0.02 : x < 70 ? 126 - x * 0.4 : 98 + (x - 70) * 0.3);
      const w = (Lw - 8.62) / 0.42; q.p.wr = w > 0 && w < 1 ? 1 : 0;
      const bump = (x0: number, x1: number, ph: number) => { const u = Math.min(1, Math.max(0, w)), x = x0 + (x1 - x0) * u, h = Math.max(0.05, Math.sin(Math.PI * u) * (0.75 + 0.25 * Math.sin(u * 9 + ph))); return mat([0.8 + 0.2 * h, 0, 0, 0, h, 0, 0, 0, 1], [x, top(x) + 12, 0]); };
      q.P.lump0 = bump(-70, 30, 0); q.P.lump1 = bump(40, 118, 2);
      // then her slipper pokes out of the blanket's end and waggles
      const s = (Lw - 8.05) / 1.15; q.p.sk = s > 0 && s < 1 ? 1 : 0;
      const tk = Lw > 8.62 && Lw < 9.02 ? 1 : 0, out = ss(s / 0.15) * (1 - ss((Lw - 9.0) / 0.18)), a = (-18 + (tk ? 26 * Math.sin((Lw - 8.62) * 2 * Math.PI * 7) : 18 * Math.sin(s * 2 * Math.PI * 1.5))) * out * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a);
      const cap = q.p.pp === 5 ? 2 : q.p.pp === 2 ? 3 : 1, H = q.P.head, ang = Math.atan2(H[3], H[0]), tt = q.t;
      const dt = swing.t < 0 || tt <= swing.t || tt - swing.t > 0.1 ? 0 : tt - swing.t;
      if (dt > 0) { const w = (ang - swing.a) / dt, acc = (w - swing.w) / dt; swing.v += (-90 * swing.x - 9 * swing.v - acc * 0.9) * dt; swing.x = Math.max(-0.7, Math.min(0.7, swing.x + swing.v * dt)); swing.w = w; } else { swing.w = 0; }
      swing.a = ang; swing.t = tt;
      const ra = ang + swing.x, rc = Math.cos(ra), rs = Math.sin(ra);
      q.P.moonB = mat([rc, -rs, 0, rs, rc, 0, 0, 0, 1], place(H, q.F.rests.head, TIP[cap]));
      q.P.sock = mat([c, -sn, 0, sn, c, 0, 0, 0, 1], [132 + 22 * out, 192, 0]); q.p.capOn = q.p.cv === 2 ? 0 : q.p.pp === 5 ? 2 : q.p.pp === 2 ? 3 : 1;
      { // the star hops off the cap to the poking foot, tickles it, pulls the blanket over it, and hops back
        const M = q.P.moonB, home: [number, number] = [M[0] * -24 + M[1] * 44 + M[9], M[3] * -24 + M[4] * 44 + M[10]];
        const foot: [number, number] = [150 + 22 * out, 164], tug: [number, number] = [122, 150];
        const hop = (u: number, A: [number, number], B: [number, number], h: number): [number, number] => { const e = ss(u); return [A[0] + (B[0] - A[0]) * e, A[1] + (B[1] - A[1]) * e - h * Math.sin(Math.PI * Math.min(1, Math.max(0, u)))]; };
        let pos: [number, number] = home, rot = -30, sq = 1, g = 1; q.p.stl = 0;
        if (Lw > 8.2 && Lw < 9.62) {
          q.p.stl = 1;
          if (Lw < 8.58) { const u = (Lw - 8.2) / 0.38; g = 0.75 + 0.25 * ss(u / 0.3); pos = hop(u, home, foot, 46); rot = -30 + 380 * ss(u); sq = u > 0.9 ? 0.85 : 1; }
          else if (Lw < 9.0) { const u = (Lw - 8.58) / 0.42; pos = [foot[0] - 6 + 4 * Math.sin(u * 40), foot[1] - 4 * Math.abs(Math.sin(u * 20))]; rot = -10 + 16 * Math.sin(u * 36); }
          else if (Lw < 9.24) { const u = (Lw - 9.0) / 0.24; pos = hop(u, foot, tug, 10); rot = 10 - 30 * u; sq = 1 - 0.12 * Math.sin(Math.PI * u); }
          else { const u = (Lw - 9.24) / 0.38; g = 1 - 0.25 * ss((u - 0.7) / 0.3); pos = hop(u, tug, home, 40); rot = -20 - 370 * ss(u); sq = u > 0.92 ? 0.88 : 1; }
        }
        const ar = rot * Math.PI / 180; q.P.starL = mat([g * Math.cos(ar) * (2 - sq), -g * Math.sin(ar) * sq, 0, g * Math.sin(ar) * (2 - sq), g * Math.cos(ar) * sq, 0, 0, 0, 1], [pos[0], pos[1], 0]);
      } q.p.wave = 1; q.p.drop = ss(-(q.C.py ?? 0) / 14) + ss(-(q.C.y1 ?? 0) / 40) * 0.6; q.p.sw = ss(-(q.C.twist ?? 0) / 30); }, faces: { wake: { xp: 'wow', gaze: [-0.5, 0.1], act: { mouth: 'oh' } }, sinkA: { xp: 'kind', gaze: [-0.3, 0.3], act: { mouth: 'part', lids: { l: [0.2, 0.2], r: [0.55, 0.55], arch: 0.3 } } }, sinkB: { xp: 'sleepy', gaze: [0, 0.4], act: { mouth: 'part', lids: { l: [0.5, 0.5], r: [0.8, 0.8], arch: 0 } } }, oneEye: { xp: 'happy', gaze: [0.9, 0.4], act: { mouth: 'side', lids: { l: [0.85, 0.85], r: [0, 0], arch: 0.4, shut: true } } }, heavy: { xp: 'sleepy', gaze: [0.5, 0.3], act: { mouth: 'oh', lids: { l: [0.6, 0.6], r: [0.6, 0.6], arch: -0.1 }, smooth: true } }, peek: { xp: 'happy', gaze: [0.8, 0.4], act: { mouth: 'side' } }, wink: { xp: 'happy', gaze: [0.7, -0.3], act: { mouth: 'smile', lids: { l: [0, 0], r: [0.85, 0.85], arch: 1, shut: true } } }, sleepy: { xp: 'sleepy', act: { mouth: 'part', lids: { l: [0.85, 0.85], r: [0.85, 0.85], arch: 0.5, shut: true }, smooth: true } }, nod: { xp: 'sleepy', act: { mouth: 'part', lids: { l: [0.72, 0.72], r: [0.72, 0.72], arch: -0.2 }, smooth: true } }, yank: { xp: 'wow', act: { mouth: 'oh' } }, jerk: { xp: 'wow', gaze: [-0.6, 0], act: { mouth: 'oh' } }, pop: { xp: 'sleepy', act: { mouth: 'smile', lids: { l: [0.85, 0.85], r: [0.85, 0.85], arch: 0.5, shut: true }, smooth: true } }, trip: { xp: 'excited', act: { mouth: 'gasp' } }, yawn: { xp: 'wow', act: { mouth: 'gasp', lids: { l: [0.85, 0.85], r: [0.85, 0.85], arch: -0.2, shut: true }, low: [0.85, 0.85], smooth: true } }, sweep: { xp: 'happy', act: { mouth: 'grin', lids: { l: [0, 0], r: [0.85, 0.85], arch: 1, shut: true }, low: [0.25, 0.5], smooth: true } }, sleep: { xp: 'sleepy', act: { mouth: 'smile', lids: { l: [0.85, 0.85], r: [0.85, 0.85], arch: 0.5, shut: true }, smooth: true } } }, mood: [[0, 'heavy'], [0.7, 'sleepy'], [1.12, 'heavy'], [1.45, 'nod'], [2.06, 'jerk'], [2.3, 'wake'], [2.72, 'sinkA'], [2.95, 'sinkB'], [3.15, 'yawn'], [3.95, 'peek'], [4.6, 'yank'], [5.45, 'trip'], [6.2, 'sweep'], [6.72, 'trip'], [7.3, 'sleep'], [7.78, 'pop'], [8.62, 'oneEye'], [9.04, 'wink'], [9.3, 'sleep'], [9.95, 'heavy']], hands: [[[0, 'loose'], [0.8, 'half'], [3.15, 'open'], [4.6, 'open'], [5.45, 'open'], [6.2, 'fist'], [7.3, 'flat'], [9.95, 'loose']], [[0, 'loose'], [0.8, 'half'], [3.15, 'loose'], [4.6, 'fist'], [5.45, 'open'], [6.2, 'loose'], [7.3, 'flat'], [9.95, 'loose']]] },
};
void poly; void oval;
