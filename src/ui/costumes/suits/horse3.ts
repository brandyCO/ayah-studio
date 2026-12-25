// The Arabian horse she rides: a rider in a saffron coat, and round her hips a whole horse of cloth, its long saddle blanket
// down to the floor. Two feet carry both of them, but the horse has its own mind. It wants the apple. She holds it up where it
// cannot reach, it turns away as if it did not care; she looks after it, and it has the apple out of her hand.
import { Egg, Lathe, View, curve, fill, inside, leaf, line, mass, oval, poly, rope, shift, soften, type P2, type P3, type Tone } from '../../costume3d';
import { HEAD_D, headShade, type Fig } from '../common';
import { HEAD, deepLathe, type Art, type Costume, type Kit, type Piece } from '../kit/build';
import { D, Frame, flat, mul, soft, turned as turn, type Stance, type SuitPose } from '../kit/frame';
import { bareDeep, bareFace, clothCuff, hoof, legTube, n2 as n } from '../kit/parts';
import { cuffLine, folds, inkArm, lit, openArm, scarfEnd, strandArt, turned } from '../kit/stuff';
import { mat, place, type Mat, type V3 } from '../../rig/skeleton';
import type { Weights } from '../../rig/mesh';

const COAT: Tone = { c: '#C4612F', sh: '#4B1440', op: 0.5, hi: '#F2A062', back: '#A8544A', ink: '#35102A' }, MANE: Tone = { c: '#FFE8BC', sh: '#A65C6E', op: 0.46, hi: '#FFFDF3', back: '#F0BE9C', ink: '#6B3038' }, MUZZLE: Tone = { c: '#6B2A33', sh: '#22081F', op: 0.55, hi: '#A85A58', ink: '#22081F' };
const TEAL: Tone = { c: '#14B3AD', sh: '#152F78', op: 0.52, hi: '#7FEBD6', back: '#2E8FA8', ink: '#0D1F47' }, CORAL: Tone = { c: '#EE5A3E', sh: '#6B1040', op: 0.55, hi: '#FFA98A', back: '#C8525A', ink: '#4A0E2E' }, GOLD: Tone = { c: '#F6B733', sh: '#8A3A1E', op: 0.6, hi: '#FFE27A', ink: '#5A2412' };
const SAFFRON: Tone = { c: '#FFC23D', sh: '#B5402E', op: 0.46, hi: '#FFE992', back: '#E79A3C', ink: '#6B2A1C', inkW: 2 }, PLUM: Tone = { c: '#5B2A5E', sh: '#1B0A30', op: 0.6, hi: '#A56AA0', ink: '#1B0A30' }, HOOF: Tone = { c: '#55304A', sh: '#170A22', op: 0.6, hi: '#B08AA6', back: '#6F4C78', ink: '#1A0A20' }, SKIN: Tone = { c: '#F5B092', sh: '#B4566A', op: 0.55, hi: '#FFD9C2', back: '#EE9C8C', ink: '#6B2A2C' };
const MILK = '#FFF6E4', INK = '#2A0E22', WARM: P3 = [0.72, 0.56, 0.66], V0 = new View(0);

/** How they stand: the horse to the right of the picture, she looks out at us from its back, its reins in one hand, the other on its neck. */
const STANCE: Stance<SuitPose> = { deg: 46, pose: {
  still: true, xp: 'happy', post: { hip: 0, chest: 0, hips: 0, shoulders: 0.04 },
  arms: [{ s: [-32, 74, 0], e: [-52, 122, -12], h: [-26, 109, 44] }, { s: [32, 74, 2], e: [52, 112, 6], h: [46, 104, 48] }],
  legs: [[[-17, 133, 0], [-24, 166, -14], [-30, 199, -32]], [[17, 133, 0], [12, 164, 8], [6, 197, 14]]], feet: [{ yaw: 12 }, { yaw: 6 }],
  head: { turn: -26, tilt: -5, gaze: [0.3, -0.1] },
} };

// ---------- the horse: its barrel round her hips, a saddle on it, a cloth over all of it
const CLOTH = new Lathe([[101, 10, 44, 0, -2], [103, 22, 70, 0, -2], [107, 33, 90, 0, -2], [114, 43, 106, 0, -2], [124, 50, 117, 0, -2], [138, 55, 124, 0, -2], [156, 59, 128, 0, -2], [176, 63, 132, 0, -2], [198, 68, 138, 0, -2]]), SADDLE = new Lathe([[82, 30, 58], [88, 39, 67], [100, 46, 71], [112, 46, 70], [121, 42, 62], [126, 34, 50]]);
/** Its neck: from the chest up and over in an arch; how wide it is on the way. */
const NECK: P2[] = [[60, 136], [80, 104], [95, 72], [105, 42], [117, 14]], NW = [50, 39, 31, 26, 23], POLL: P2 = [114, 10];
const UPPER = -1;
const TAIL: P2[] = [[-86, 118], [-106, 92], [-134, 86], [-156, 104], [-166, 136], [-164, 170], [-150, 200]];
/** Its head from the side, made round where it sits on the neck; the picture turns it `TIP` degrees down. */
const Q = 1.1, TIP = 25;
const at = (side: 1 | -1) => ([x, y]: P2): P2 => { const c = Math.cos(TIP * D), s = Math.sin(TIP * D); return [POLL[0] + side * Q * (x * c - y * s), POLL[1] + Q * (x * s + y * c)]; };
const TOP: P2[] = [[-13, 16], [-15, 0], [-8, -17], [8, -28], [26, -29], [40, -20], [53, -8], [66, 0], [80, 4], [93, 8], [103, 16], [106, 26]], LOW: P2[] = [[106, 26], [103, 34], [92, 36], [80, 35], [68, 34], [56, 37], [44, 44], [30, 49], [16, 47], [2, 38], [-9, 28], [-13, 16]], JAW: P2[] = [[52, 28], [70, 33], [90, 33], [98, 34], [97, 40], [87, 44], [75, 42.5], [60, 42], [48, 42], [44, 36]];
const EYE: P2 = [31, -5], EAR = (far: boolean): P2[] => (far ? [[10, -22], [15, -36], [16, -49], [12, -60]] : [[-3, -18], [-4, -34], [-1, -49], [6, -60]]);
/** What its eye does: looks ahead, looks back at her or up, is half shut, wide, shut and happy, blinks. */
const LOOKS = ['ahead', 'back', 'low', 'half', 'wide', 'glad', 'shut'] as const;

function eyeArt(side: 1 | -1, k: (typeof LOOKS)[number]): string {
  const [x, y] = at(side)(EYE), s = side, w = k === 'wide' ? 14.5 : 13, h = k === 'wide' ? 16.6 : 14.6, ex = (a: number, b: number): P2 => [x + s * a, y + b];
  if (k === 'glad' || k === 'shut') return fill(leaf(soften(k === 'glad' ? [ex(-11, 4), ex(-5, -4), ex(3, -5), ex(11, 2)] : [ex(-11, 0), ex(-4, 6), ex(4, 6.5), ex(11, 1)], 8), 6, true), INK);
  const ball = poly(soften([ex(-w, 2), ex(-w * 0.7, -h * 0.76), ex(0, -h), ex(w * 0.76, -h * 0.66), ex(w * 1.04, 3), ex(w * 0.6, h * 0.82), ex(-w * 0.1, h), ex(-w * 0.75, h * 0.72), ex(-w, 2)], 6)), go: P2 = k === 'back' ? [-4.6, -3] : k === 'low' ? [2, 4] : k === 'wide' ? [1, 0] : [2.6, 0.6], r = k === 'wide' ? 0.62 : 0.84, dot = (a: number, b: number, dx: number, dy: number, c: string) => fill(poly(oval(x + s * go[0] + dx, y + go[1] + dy, a, b, 30)), c);
  const lid = k === 'half' ? fill(poly([...soften([ex(-w * 1.3, -2), ex(-w * 0.2, -1), ex(w * 1.3, 2.4)], 6), ex(w * 1.4, -h * 1.5), ex(-w * 1.4, -h * 1.5)]), '#A84E2A') : '', edge = k === 'half' ? leaf(soften([ex(-w * 1.16, -1.4), ex(-w * 0.2, -0.6), ex(w * 1.2, 2.6)], 8), 5, true) : leaf(soften([ex(-w * 1.2, 3), ex(-w * 0.78, -h * 0.78), ex(0, -h * 1.08), ex(w * 0.82, -h * 0.7), ex(w * 1.22, 1)], 8), 5.6, true);
  return fill(ball, '#FFF8EC') + inside(ball, dot(w * r, h * 0.92 * r + 1, 0, 0, '#5A2A1C') + dot(w * r * 0.7, h * 0.44, 0, h * 0.34, '#B5673A') + dot(w * r * 0.55, h * 0.58, 0, -0.6, '#240D12') + lid) + inside(k === 'half' ? ball : '', '') + (k === 'half' ? '' : inside(ball, fill(poly(oval(x + s * go[0] - 3.4, y + go[1] - 4.4, 3.4, 3.8, 20)), '#fff') + fill(poly(oval(x + s * go[0] + 3, y + go[1] + 4.6, 1.7, 1.8, 16)), '#fff', ' fill-opacity=".85"'))) + fill(edge, INK);
}
/** Its head looking to one side: 1 the way it goes, -1 back at her. */
function horseHead(side: 1 | -1, name: string): Art[] {
  const A = at(side), P = (q: P2[], m = 7) => soften(q.map(A), m), s = side, on = 'hd', when = { by: 'hv', is: side > 0 ? 0 : 1 }, O = (o: Omit<Art, 'cell'> & { cell?: number }): Art => ({ cell: 9, placed: true, when, ...o });
  const head = poly([...P(TOP), ...P(LOW).slice(1)]), jaw = poly(P([...JAW, JAW[0]])), mz = inside(head, fill(poly(P([[84, -4], [79, 10], [81, 24], [78, 40], [112, 50], [118, 10], [98, -6], [84, -4]], 6)), MUZZLE.c));
  const cheek = P([[20, 14], [16, 30], [25, 42], [40, 41], [50, 30]]), blaze = poly([...P([[27, -34], [40, -24], [54, -12], [70, -3], [86, 0]]), ...P([[84, 8], [68, 6], [52, 2], [42, -8], [33, -18], [26, -20]])]);
  const ear = (far: boolean): Art => { const q = P(EAR(far), 6), m = q.length - 1, W = (k: number, tip = 1.8) => q.map((_, i) => { const t = i / m; return Math.max(0.4, k * (0.62 + 0.7 * Math.sin(Math.min(1, t * 1.7) * Math.PI / 2)) * (1 - t ** 3) * tip * 0.55 + (t > 0.98 ? 0 : 0.2)); }), d = rope(q, W(10.6)), inn = rope(q.slice(4).map(([x, y]): P2 => [x + s * 1.6, y + 2]), W(5.8).slice(4)); return O({ name: `ear${far ? 'F' : 'N'}${name}`, svg: mass([d], COAT, { dx: -3, dy: -2, inner: fill(inn, '#8A3350') + fill(shift(inn, -1.6, 1.6), '#F2A48F', ' fill-opacity=".8"') }), on: `ear${far ? 1 : 0}${name}` }); };
  const strap = (q: P2[], w: number) => { const L = P(q, 8); return line(poly(L, false), CORAL.ink!, w + 3) + line(poly(L, false), CORAL.c, w) + line(poly(L.map(([x, y]): P2 => [x - 0.6, y - w * 0.24]), false), CORAL.hi!, w * 0.26); }, stud = (q: P2, r: number) => mass([poly(oval(...A(q), r, r, 24))], GOLD, { dx: -1.4, dy: -1.6 });
  const nose = A([97, 18]), E = new Egg([...A([28, 14]), 0] as P3, [40, 34, 30]);
  return [
    ear(true), O({ name: `jaw${name}`, svg: mass([jaw], MUZZLE, { dx: -3, dy: -3 }), on: `jaw${name}` }),
    O({ name: `skull${name}`, svg: mass([head], COAT, { dx: -7, dy: -8, dark: [turned(E, V0, 0.2, { spill: 0 }).dark], over: fill(blaze, MILK) + mz + fill(leaf(cheek, 3.4, true), COAT.ink!, ' fill-opacity=".55"'), dusk: WARM, cast: [leaf(P([[24, 46], [36, 38], [50, 34], [66, 30]], 6), 8, true)] })
      + fill(poly(oval(nose[0], nose[1], 4, 5.6, 24, s * 0.5)), INK) + line(poly(P([[104, 30], [94, 32.4], [84, 31], [78, 28]], 7), false), INK, 2.8) + inside(head, strap([[71, -8], [70, 8], [72, 22], [68, 40]], 5.4) + strap([[72, 21], [54, 16], [30, 24], [8, 4], [0, -16]], 5) + strap([[20, -32], [14, -16], [2, -10]], 5)) + stud([72, 21], 5.4), on, cell: 8 }),
    ...LOOKS.map((l, i): Art => O({ name: `eye${name}${i}`, svg: eyeArt(side, l), on, cell: 14, when: { by: 'he', is: i, and: when } })),
    ear(false), O({ name: `fore${name}`, svg: [[[4, -26], [22, -34], [34, -26], [38, -12]], [[2, -24], [16, -28], [22, -16], [20, 2]], [[0, -22], [8, -20], [10, -8], [5, 6]]].map((q, i) => { const L = P(q as P2[], 9), m = L.length - 1; return strandArt(L, L.map((_, j) => { const t = j / m; return Math.max(0.3, [9, 9.5, 8][i] * (0.5 + 0.5 * Math.sin(Math.min(1, t * 2.2) * Math.PI / 2)) * (1 - t ** 2.4)); }), MANE, { lines: 1 }); }).join(''), on: `fore${name}` }),
  ];
}
/** Locks of its mane: where each grows on the crest, how it falls; those of the neck bent round lie on its other edge. */
const LOCKS: { on: string; at: P2[]; w: number }[] = [
  { on: 'neck.1', at: [[62, 86], [44, 92], [32, 108], [32, 126], [20, 138]], w: 15 }, { on: 'neck.2', at: [[74, 58], [52, 60], [38, 78], [40, 100], [26, 114]], w: 18 }, { on: 'neck.3', at: [[88, 30], [64, 32], [50, 50], [52, 74], [38, 88]], w: 18 },
  { on: 'neck.3', at: [[104, 0], [80, 0], [64, 18], [64, 42], [50, 56]], w: 17 },
];
const plume = (P0: P2[], w: number, lines = 2, side?: 1 | -1) => { const P = soften(P0, 16), m = P.length - 1; return strandArt(P, P.map((_, i) => { const t = i / m; return Math.max(0.3, w * (0.42 + 0.58 * Math.sin(Math.min(1, t * 2.3) * Math.PI / 2)) * (1 - t ** 2.6)); }), MANE, { lines, side }); };

/** The blanket: calm teal, a wide coral border with pale diamonds between gold lines, a gold edge on top. */
const HEM = (t: number) => 185 + 2.4 * Math.sin(t * 7 * D);
function blanket(F: Frame): string {
  const v = F.view, mid = -v.deg, row = (y: (t: number) => number) => Array.from({ length: 73 }, (_, i): P2 => { const t = mid - 90 + i * 2.5; return [t, y(t)]; }), strip = (a: (t: number) => number, b: (t: number) => number) => CLOTH.patch([...row(a), ...row(b).reverse()], v), wave = (d: number) => (t: number) => HEM(t) - d;
  let gems = ''; for (let t = -180; t < 180; t += 15) gems += fill(CLOTH.patch(([[0, -8], [4.6, 0], [0, 8], [-4.6, 0]] as P2[]).map(([x, y]): P2 => [t + x, HEM(t + x) - 15 + y]), v), MILK) + fill(CLOTH.patch(([[0, -3.2], [1.9, 0], [0, 3.2], [-1.9, 0]] as P2[]).map(([x, y]): P2 => [t + x, HEM(t + x) - 15 + y]), v), TEAL.sh);
  const pleats = [[-74, 160], [-56, 138], [-34, 156], [-12, 134], [12, 158], [36, 136], [60, 156]].map(([t, y]) => CLOTH.fold([[mid + t, 188], [mid + t * 0.98, (188 + y) / 2], [mid + t * 0.94, y]], v, 9)), L = (d: number, c: string, w: number) => line(poly(row(wave(d)).map(([t, y]) => v.at(CLOTH.pt(t, y, 1))), false), c, w);
  return mass([CLOTH.outline(v, 101, HEM)], TEAL, { ...lit(turned(CLOTH, v, 0.3), 'cloth', TEAL), cast: pleats, dusk: WARM, over: fill(strip(wave(27), wave(3)), CORAL.c) + gems + L(27, GOLD.c, 3.6) + L(3.4, GOLD.c, 3.6) });
}
const tassels = (v: View) => { let s = ''; for (let t = -180; t < 180; t += 15) { const p = CLOTH.pt(t, HEM(t) + 1, 1), q = CLOTH.face(t, 184, v); if (q > 0.1) { const [x, y] = v.at(p), w = 4.6 * Math.min(1, 0.5 + q); s += mass([curve([[x - w * 0.5, y - 1], [x + w * 0.5, y - 1], [x + w, y + 6], [x + w * 1.05, y + 12], [x, y + 14], [x - w * 1.05, y + 12], [x - w, y + 6]], true)], GOLD, { dx: -2, dy: -1 }); } } return s; };

/** The front of the blanket, over the horse's chest: where it is cut out for the neck, and a breast strap along that edge. */
const CHEST: P2[] = soften([[22, 96], [30, 122], [46, 142], [70, 148], [96, 140], [116, 124]], 9);
const strap = () => { const L = CHEST, m = L.length - 1, d = rope(L, L.map(() => 7)), at = (u: number) => L[Math.round(u * m)]; return mass([d], CORAL, { dx: -2, dy: -3, over: [0.1, 0.24, 0.38, 0.52, 0.66, 0.8, 0.94].map((u) => { const [x, y] = at(u); return fill(poly([[x, y - 4.6], [x + 4.6, y], [x, y + 4.6], [x - 4.6, y]]), MILK); }).join('') }) + (() => { const [x, y] = at(0.56); return mass([poly(oval(x, y + 1, 10, 10, 36))], GOLD, { dx: -2.4, dy: -2.8 }) + mass([poly(oval(x, y + 1, 4.6, 4.6, 24))], TEAL, { dx: -1.2, dy: -1.4 }); })(); };
/** A foreleg, from under the cloth to its hoof; the far one is a little higher up the picture. */
const FORE = (i: 0 | 1): P2[] => (i ? [[96, 118], [94, 148], [90, 178], [87, 203]] : [[70, 124], [66, 154], [59, 184], [53, 207]]);
function foreleg(i: 0 | 1): string {
  const L = FORE(i), [x, y] = L[3], P = soften(L, 6), m = P.length - 1, W = P.map((_, j) => { const t = j / m; return 13 - 4.4 * Math.sin(Math.min(1, t * 1.5) * Math.PI / 2) + 1.8 * Math.exp(-(((t - 0.42) / 0.12) ** 2)); });
  const foot = [...soften([[x - 9.5, y - 8], [x + 8.5, y - 8], [x + 13.4, y + 1], [x + 15, y + 7.6]], 6), [x + 14.6, y + 9.4], [x + 13, y + 10], [x - 10.4, y + 10], [x - 12, y + 9.4], [x - 12.4, y + 7.6], ...soften([[x - 12.4, y + 7.6], [x - 11.6, y], [x - 9.5, y - 8]], 5)] as P2[], tuft: P2[] = []; for (let j = 0; j <= 24; j++) { const u = j / 24, q = (u * 3) % 1, up = u === 1 ? 0 : q < 0.6 ? q / 0.6 : (1 - q) / 0.4; tuft.push([x - 12 + 25 * u, y - 9 + 10 * up]); }
  return mass([rope(P, W)], COAT, { dx: -5, dy: -1, dusk: WARM }) + mass([poly(foot)], HOOF, { dx: -5, dy: -2, shine: fill(leaf([[x - 7, y + 1], [x - 7.6, y + 6]], 2.4, true), '#C9A2C6', ' fill-opacity=".8"') }) + mass([poly([[x - 7.6, y - 27], [x - 11, y - 18], [x - 12, y - 11], ...tuft, [x + 12.6, y - 11], [x + 10.4, y - 18], [x + 8.6, y - 22], [x + 4, y - 14], [x + 1, y - 25], [x - 3, y - 15]])], MANE, { dx: -5, dy: -1 });
}
/** The apple, round 0,0: what it is all about. */
const RED: Tone = { c: '#E23B4E', sh: '#6B0F45', op: 0.5, hi: '#FF9A8E', ink: '#4A0A2A' }, GREEN: Tone = { c: '#7CC142', sh: '#1E6A4A', op: 0.5, hi: '#C9F07A', ink: '#1B4A2E' };
const apple = () => `<g transform="scale(1.3)">${appleArt()}</g>`, appleArt = () => mass([leaf(soften([[1, -13], [2, -19], [6, -25]], 6), 4.4, true)], PLUM, { dx: -1, dy: 0 }) + mass([poly(soften([[0, -12], [7, -16], [15, -12], [17.5, -1], [13, 11], [5, 16.5], [0, 15], [-5, 16.5], [-13, 11], [-17.5, -1], [-15, -12], [-7, -16], [0, -12]], 6))], RED, { dx: -5, dy: -5, shine: fill(poly(oval(-8, -5, 3.4, 5.4, 20, 0.5)), '#fff', ' fill-opacity=".85"') }) + mass([poly(soften([[3, -15], [9, -24], [20, -25], [15, -16], [3, -15]], 6))], GREEN, { dx: -1.4, dy: -1.6 });

// ---------- she: a coat, a scarf wound round her head, its end flying
const TORSO = new Lathe([[50, 24, 22], [62, 34, 30], [80, 38.5, 34], [96, 39, 35], [118, 38, 36]]), COWL = new Lathe([[42, 34, 31], [48, 43, 39], [57, 47, 42], [65, 46, 40], [72, 40, 35], [77, 32, 28]]);
const SHELL = new Lathe([[-79, 0, 0], [-76, 22, 23, 0, -2], [-64, 43, 44, 0, -2], [-32, 57, 57, 0, -2], [0, 59.5, 57, 0, -2], [24, 58, 54, 0, -1], [40, 52.5, 48], [52, 43, 40], [60, 31, 30], [64, 18, 17], [65.5, 0, 0]]), BAND = new Lathe([-58, -54, -48, -42, -36, -30].map((y, i): [number, number, number, number, number] => { const q = SHELL.at(y), o = [0.4, 1.4, 2, 2, 1.4, 0.5][i]; return [y, q.a + o, q.b + o, 0, -2]; }));
const RIM = oval(0, 7, 41, 43, 80).map(([x, y]) => [(Math.asin(Math.max(-1, Math.min(1, x / SHELL.at(y).a))) * 180) / Math.PI, y] as P2);
const VEIL: P2[] = [[-34, 46], [-56, 52], [-72, 70], [-82, 94], [-92, 118], [-104, 140]];

/** Where a hand holds: a little beyond the wrist. */
const palm = (F: Frame, i: 0 | 1, far = 23): V3 => { const [, e, w] = F.arms[i], l = Math.hypot(w[0] - e[0], w[1] - e[1]); return [w[0] + ((w[0] - e[0]) / l) * far, w[1] + ((w[1] - e[1]) / l) * far, 0]; };
/** The reins, from the ring at its mouth to her hand. */
const REIN = 7, RLONG = 96, reins = () => { const P = Array.from({ length: 25 }, (_, i): P2 => [(i * RLONG) / 24, 0]); return line(poly(P, false), CORAL.ink!, 6.6) + line(poly(P, false), CORAL.c, 4) + line(poly(P.map(([x, y]): P2 => [x, y - 1]), false), CORAL.hi!, 1.1); };
const FRAME = new Frame(STANCE, [-26, 0], [-13]);

// ---------- what the horse does: its neck link by link (n0 to n3) and its head (ht), degrees; hv: looks back at her; he: its eye; jw: its mouth; e0, e1: its ears; br: up on its hind legs; la, lb: its forelegs, ka, kb: their knees; tl: its tail, vl: her scarf's end
const PLAY: Costume['play'] = {
  open: 1, loop: 6, base: { hv: 0, he: 0, n0: 0, n1: 0, n2: 0, n3: 0, ht: 0, jw: 0, e0: 0, e1: 0, br: 0, la: 0, lb: 0, ka: 0, kb: 0, tl: 0, vl: 0, ap: 0, slack: 10, rh: 0, hug: 0 }, beats: [],
  faces: { proud: { xp: 'happy', gaze: [-0.15, 0.05], act: { mouth: 'smile' } }, whoa: { xp: 'excited', gaze: [0.4, -0.4] }, sly: { xp: 'happy', gaze: [0.8, -0.5], act: { mouth: 'grin' } }, love: { xp: 'happy', act: { mouth: 'smile', lids: { l: [0.7, 0.7], r: [0.7, 0.7], arch: 1, shut: true } } } }, mood: [[0, 'proud'], [2, 'whoa'], [3, 'sly'], [4, 'love'], [5, 'proud']],
  hands: [[[0, 'fist'], [2, 'fist'], [3, 'half'], [4, 'on'], [5, 'fist']], [[0, 'fist'], [2, 'open'], [3, 'flat'], [4, 'on']]],
  will({ C, K, P, F }) {
    // (she leans, the horse hardly does)
    P.barrel = mat(turn(C.br + 0.2 * C.roll), place(P.pelvis, F.pelvis, F.own.barrel.at));
    // (a chain's bends are each from how it was drawn: a neck bent low down carries all above it along)
    const along = (name: string, ...by: number[]) => { let a = 0; by.forEach((d, i) => { a += d * D; K[name].bend[i + 1] = [a, 0]; }); };
    along('neck', C.n0, C.n1, C.n2, C.n3); along('fore0', C.la, C.ka, C.ka * 0.2); along('fore1', C.lb, C.kb, C.kb * 0.2); along('tail', C.tl, C.tl * 0.3, C.tl * 0.1, 0, 0, 0); along('veil', C.vl, 0, 0, 0, 0);
  },
  own({ C, K, P, F, p, L }) {
    p.hv = C.hv > 0.5 ? 1 : 0; p.he = Math.round(C.he); p.ap = Math.round(C.ap); p.rr = C.br < -6 ? 1 : 0; p.hug = C.hug > 0.5 ? 1 : 0;
    const N = K.neck.m[3], R = F.rests, hd: Mat = mat(mul(N, turn(C.ht)), place(N, R['neck.3'], F.own.hd.at)), on = (k: string, deg: number) => { P[k] = mat(mul(hd, turn(deg)), place(hd, F.own.hd.at, F.own[k].at)); }, s = p.hv ? -1 : 1, k = p.hv ? 'L' : 'R';
    P.apple0 = mat([1, 0, 0, 0, 1, 0, 0, 0, 1], place(P.hand0, R.hand0, F.own.apple0.at)); P.apple1 = mat([1, 0, 0, 0, 1, 0, 0, 0, 1], place(P.hand1, R.hand1, F.own.apple1.at)); p.push = C.rh > 0.5 ? 1 : 0; P.hd = hd; on(`jaw${k}`, s * C.jw); on(`ear0${k}`, s * C.e0); on(`ear1${k}`, s * C.e1); on(`fore${k}`, 0);
    // (the reins sag between its mouth and her hand)
    const a = place(hd, F.own.hd.at, [...at(s as 1 | -1)([72, 24]), 0] as V3), b0 = place(P.hand0, R.hand0, palm(F, 0)), b1 = place(P.hand1, R.hand1, palm(F, 1)), b = b0.map((n, i) => n + (b1[i] - n) * C.rh), far = Math.hypot(b[0] - a[0], b[1] - a[1]), sag = Math.max(C.slack, (RLONG - far) * 0.45);
    L.rein = Array.from({ length: REIN }, (_, i): V3 => { const u = i / (REIN - 1); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + sag * 4 * u * (1 - u), 0]; });
  },
};
export const horse3: Costume = {
  id: 'horse3', who: { body: 1, skin: 2, hair: 0, beard: 0 }, stance: STANCE, heads: [-26, 0], swaps: [-13],
  chains: (F) => {
    const Z = (q: P2[]) => q.map(([x, y]): V3 => [x, y, 0]);
    return {
      neck: { on: 'barrel', s: { pts: Z(NECK), firm: [64, 46], keep: 0.8, most: 0.5 } }, tail: { on: 'barrel', s: { pts: Z(TAIL), firm: [22, 12], keep: 0.5, most: 0.5 } },
      cloth: { on: 'barrel', s: { pts: F.body([0, 108, 0], [0, 136, 0], [0, 164, 0], [0, 196, 0]).map(flat), firm: [19, 12], keep: 0.36, most: 0.3, hangs: true, turn: 0.5 } }, veil: { on: 'neck', s: { pts: Z(VEIL), firm: [15, 9], keep: 0.4, most: 0.6, weight: 260, hangs: true, turn: 0.8 } },
      ...Object.fromEntries(LOCKS.map(({ on, at: q }, i) => [`lock${i}`, { on, s: { pts: Z(q), firm: [40, 22], keep: 0.55, most: 0.5, hangs: true } }])),
      ...Object.fromEntries(([0, 1] as const).map((i) => [`fore${i}`, { on: 'barrel', s: { pts: Z(FORE(i)), firm: [40, 26], keep: 0.6, most: 1.2 } }])),
    };
  },
  own: (F) => {
    const p = (q: P2): V3 => [q[0], q[1], 0], side = (s: 1 | -1, n2: string) => { const A = at(s); return { [`jaw${n2}`]: { on: 'hd', at: p(A([48, 30])) }, [`ear0${n2}`]: { on: 'hd', at: p(A([-3, -18])) }, [`ear1${n2}`]: { on: 'hd', at: p(A([10, -22])) }, [`fore${n2}`]: { on: 'hd', at: p(A([2, -24])) } }; };
    return { barrel: { on: 'pelvis', at: flat(F.body([0, 126, 0])[0]) }, hd: { on: 'neck.3', at: p(POLL) }, ...side(1, 'R'), ...side(-1, 'L'), apple0: { on: 'hand0', at: palm(F, 0, 37) }, apple1: { on: 'hand1', at: palm(F, 1, 37) } };
  },
  body(f: Fig, F: Frame, k: Kit) {
    const v = F.view, near = F.near, far = F.far, L = legTube([20, 20, 17, 14, 12]), H = ([0, 1] as const).map((i) => hoof(k, i, HOOF, '#8A5F86', { size: 1.14, shine: true, round: true })), W3: [number, number, number] = [19, 18.5, 16.5];
    const leg = (i: 0 | 1): Piece[] => {
      const T = turned({ pts: L.pts(F.pose.legs[i]), w: L.w }, v, i === far ? 0.62 : 0.34), A = (deg: number, y: number, out: number): P2 => { const p = H[i].at(deg - v.deg, y), c = H[i].at(-v.deg - 90, y), e = H[i].at(-v.deg + 90, y), m = (c[0] + e[0]) / 2; return [m + (p[0] - m) * out, p[1]]; }, tips: P2[] = [], long = [9, 15, 14, 8];
      for (let j = 0; j <= 48; j++) { const u = (j / 48) * 4, c = Math.min(3, Math.floor(u)), t = u - c, up = t < 0.62 ? t / 0.62 : (1 - t) / 0.38; tips.push(A(Math.asin(-1 + j / 24) / D - (c ? 4 : 0) * up, 194 + long[c] * up ** 0.75, 1.16)); }
      const bell = poly([...soften([A(-90, 168, 0.9), A(-91, 181, 1.02), A(-92, 194, 1.16)], 6), ...tips, ...soften([A(92, 194, 1.16), A(91, 184, 1.03), A(90, 172, 0.92)], 6), A(46, 183, 1), A(18, 167, 0.94), A(-22, 184, 1), A(-48, 172, 0.92), A(-66, 183, 1)]);
      return [k.foot(i, H[i].foot), { name: `leg${i}`, svg: mass([rope(L.pts(F.pose.legs[i]).map((q) => v.at(q)), L.w)], COAT, { ...lit(T, 'coat', COAT, { k: 0.7 }), dusk: WARM }), on: (p) => F.leg(i, p[0], p[1]), cell: 6 }, { name: `sock${i}`, svg: mass([bell], MANE, { dx: -8, dy: -2 }), on: `cuff${i}`, cell: 12 }];
    };
    const collar = COWL.outline(v), coat = TORSO.outline(v), cr = [[[-86, 52], [-30, 64], [26, 66], [80, 58]], [[-90, 60], [-40, 71], [4, 73]], [[96, 64], [60, 70], [22, 72]]].map((q) => COWL.fold(q as P2[], v, 4.2, true));
    // (the coat is closed from the right shoulder down, with a row of gold knots)
    const flap = TORSO.line([[-20, 54], [-14, 70], [-4, 84], [8, 104]], v), knots = [[-17, 62], [-10, 77], [0, 92]].map(([t, y]) => { const [x, Y] = v.at(TORSO.pt(t, y, 1)); return mass([poly(oval(x, Y, 4, 4, 20))], GOLD, { dx: -1.2, dy: -1.2 }); }).join('');
    const neck = rope(soften(NECK, 8), soften(NW.map((w, i): P2 => [i, w]), 8).map((q) => q[1])), onBarrel = (u: number) => (p: V3): Weights => { const q = soft((p[1] - 112) / 46) * u; return [['barrel', 1 - q], ...F.onChain('cloth', p).map(([b, w]): [string, number] => [b, w * q])]; };
    const seat = (t: number) => 100 - 11 * Math.max(0, -Math.cos(t * D)) ** 2 - 7 * Math.max(0, Math.cos(t * D)) ** 3, rimTop = Array.from({ length: 37 }, (_, i) => { const t = -v.deg - 90 + i * 5; return v.at(SADDLE.pt(t, seat(t) + 1, 1)); }), flapEnd = (t: number) => 116 + 8 * Math.cos((t + v.deg) * 2 * D);
    const hand = (i: 0 | 1) => k.hand(i, { k: 1.04, tone: SKIN }), cuff = (i: 0 | 1) => clothCuff(k, i, { tone: CORAL, trim: GOLD.c, w: [12.5, 14.5], long: 14 });
    const near0 = (svg: string, i: 0 | 1, x: number, y: number) => ({ name: `apple${i}`, svg: `<g transform="translate(${n(x)} ${n(y)})">${svg}</g>`, on: `apple${i}`, cell: 40, placed: true, when: { by: 'ap', is: i + 1 } }) as Art, held = (i: 0 | 1) => { const [x, y] = palm(F, i, 37); return near0(apple(), i, x, y); };
    const front = `M${CHEST.map(([x, y]) => `${n(x)},${n(y)}`).join('L')}L150,124L150,260L-150,260L-150,60L22,60Z`, sleeve = (i: 0 | 1): Piece[] => [...inkArm(k, i, W3, SAFFRON), k.arm(i, W3, SAFFRON, { band: [2.6, 12] }), ...cuffLine(k, i, W3[2], SAFFRON, { x: 110.5 })];
    return [
      ...k.floor({ rx: 104 }), k.hang('tail', plume([TAIL[0], TAIL[1], [-132, 72], [-164, 84], [-182, 112], [-188, 142]], 13, 1, UPPER) + plume([TAIL[0], TAIL[1], [-126, 92], [-142, 116], [-142, 150], [-130, 176]], 13, 1, UPPER) + plume(TAIL, 21, 3, UPPER), { placed: true }),
      ...leg(far), k.hang('fore1', foreleg(1), { placed: true, cell: 6 }), k.hang('fore0', foreleg(0), { placed: true, cell: 6, when: { by: 'rr', is: 0 } }), ...leg(near),
      ...sleeve(far).map((p): Piece => ({ ...(p as Art), when: { by: 'push', is: 0 } })),
      { name: 'coat', svg: mass([coat], SAFFRON, { ...lit(turned(TORSO, v, 0.36), 'cloth', SAFFRON), cast: [shift(collar, 3, 9)], over: line(flap, SAFFRON.ink!, 2.4) }) + knots, on: (p) => F.trunk(p[1]), deep: deepLathe(TORSO, v), morph: [k.breath()], cell: 7 },
      { name: 'neck', svg: mass([neck], COAT, { dx: -13, dy: -5, dusk: WARM, glow: [70, 118, 34], marks: folds([[[86, 108], [102, 98], [114, 82]]], COAT.ink!, 2.4) }), on: (p) => F.onChain('neck', p), cell: 7, placed: true },
      { name: 'blanket', svg: inside(front, blanket(F)), on: onBarrel(0.45), cell: 8 },
      k.hang('foreleg', foreleg(0), { chain: 'fore0', placed: true, cell: 6, when: { by: 'rr', is: 1 } }),
      { name: 'strap', svg: inside(neck + CLOTH.outline(v), strap()), on: (p): Weights => { const q = 0.6 * soft((p[0] - 88) / 30); return [['barrel', 1 - q], ...F.onChain('neck', p).map(([b, w]): [string, number] => [b, w * q])]; }, cell: 9 }, { name: 'tassels', svg: tassels(v), on: onBarrel(0.45), cell: 9 },
      k.hang('veil', scarfEnd(VEIL, [13, 18], TEAL, CORAL.c, GOLD), { placed: true, cell: 8 }),
      { name: 'saddle', svg: mass([SADDLE.outline(v, seat, flapEnd)], PLUM, { ...lit(turned(SADDLE, v, 0.34), 'cloth', PLUM) }) + line(poly(rimTop, false), GOLD.ink!, 7.4) + line(poly(rimTop, false), GOLD.c, 4.6), on: 'barrel', cell: 14 },
      ...LOCKS.map(({ at: q, w }, i): Art => k.hang(`lock${i}`, plume(q, w, 2), { placed: true, cell: 6 })),
      ...horseHead(1, 'R'), ...horseHead(-1, 'L'), k.ribbon('rein', reins(), { long: RLONG, wide: 12, n: REIN, cols: 60, always: true }),
      ...sleeve(far).map((p): Piece => ({ ...(p as Art), name: `${(p as Art).name}f`, when: { by: 'push', is: 1 } })), held(1), ...[...hand(far), cuff(far)].map((p): Piece => ({ ...(p as Art), when: { ...((p as Art).when ?? { by: 'hug', is: 0 }), and: { by: 'hug', is: 0 } } }) as Piece),
      ...hand(near), cuff(near), held(0), ...sleeve(near),
      { name: 'cowl', svg: mass([collar], TEAL, { ...lit(turned(COWL, v, 0.36), 'cloth', TEAL), cast: [headShade(f, v, F.pose, 2, 9), ...cr], marks: fill(cr.join(''), TEAL.ink!, ' fill-opacity=".3"') }), on: (p) => { const u = soft((p[1] - 50) / 26); return [['neck', 1 - u], ['chest', u]]; }, deep: deepLathe(COWL, v), cell: 8 },
      HEAD,
    ];
  },
  head(f, v) {
    const hole = SHELL.patch(RIM, v), well = RIM.map(([t, y]) => { const p = SHELL.pt(t, y); return [v.x(p), y] as P2; }), cloth = SHELL.outline(v), lie = (y: number) => (t: number) => y - 3 * Math.cos(t * D), R = BAND.outline(v, lie(-53), lie(-35)), cr = [[[-66, -16], [-66, 16], [-52, 40], [-20, 56], [8, 61]], [[62, 30], [44, 48], [16, 56]], [[104, 2], [98, 30], [78, 52]], [[-118, 0], [-112, 30], [-92, 52]], [[-10, -76], [-46, -70], [-70, -58]], [[20, -76], [50, -68], [66, -58]]].map((p, i) => SHELL.fold(p as P2[], v, i ? 5 : 6, true));
    const under = `<g opacity=".28"><path fill-rule="evenodd" d="M-200,-200H200V200H-200Z${shift(hole, 4, 7)}" fill="#7A2E3A"/></g>`, gems = Array.from({ length: 16 }, (_, i) => i * 22.5 - 180).map((t) => (BAND.face(t, -44, v) < 0.1 ? '' : fill(BAND.patch(([[0, -5.4], [5.4, 0], [0, 5.4], [-5.4, 0]] as P2[]).map(([x, y]): P2 => [t + x, lie(-44)(t) + y]), v), MILK))).join('') + [-50.6, -37.4].map((y) => line(poly(Array.from({ length: 61 }, (_, i) => -v.deg - 90 + i * 3).map((t) => v.at(BAND.pt(t, lie(y)(t), 1))), false), GOLD.c, 2.6)).join('');
    const deepH = deepLathe(SHELL, v), deepR = ((d) => (x: number) => d(x, -44))(deepLathe(BAND, v));
    return [
      { name: 'well', svg: fill(curve(well, true), '#0E6E78'), deep: () => 20, on: 'head' }, { name: 'face', svg: (q) => `<g transform="translate(${n(v.s * 5)} 0)">${inside(HEAD_D, bareFace(f, v, q, under))}</g>`, deep: bareDeep(v), on: 'head', cell: 9 },
      { name: 'scarf', svg: mass([cloth], TEAL, { ...lit(turned(SHELL, v, 0.36), 'cloth', TEAL), cut: v.c > -0.3 ? hole : undefined, cast: [...cr, shift(R, 1, 7)], marks: fill(cr.join(''), TEAL.ink!, ' fill-opacity=".3"') }) + inside(cloth, line(hole, TEAL.ink!, 2.4)), deep: deepH, on: 'head', cell: 9 },
      { name: 'band', svg: mass([R], CORAL, { ...lit(turned(BAND, v, 0.36), 'cloth', CORAL), over: gems }), deep: deepR, on: 'head', cell: 10 },
    ];
  },
  play: PLAY,
  film: { bg: 'C9C3F5', at: [18, 62], high: 470 },
};
