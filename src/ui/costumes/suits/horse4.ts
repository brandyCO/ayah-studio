// The Arabian horse she rides: a rider in a saffron coat, and round her hips a whole horse of cloth, its long saddle blanket
// down to the floor. Two feet carry both of them, but the horse has its own mind. It wants the apple. She holds it up where it
// cannot reach, it turns away as if it did not care; she looks after it, and it has the apple out of her hand.
import { Egg, Lathe, View, curve, fill, inside, leaf, line, mass, oval, poly, rope, shift, soften, type P2, type P3, type Tone } from '../../costume3d';
import { HEAD_D, headShade, type Fig } from '../common';
import { HEAD, deepLathe, type Art, type Costume, type Kit, type Piece } from '../kit/build';
import { D, Frame, flat, mul, soft, turned as turn, type Stance, type SuitPose } from '../kit/frame';
import { bareDeep, bareFace, clothCuff, n2 as n } from '../kit/parts';
import { cuffLine, folds, inkArm, lit, openArm, scarfEnd, strandArt, turned } from '../kit/stuff';
import { reach, type Reach } from '../kit/real';
import { strides } from '../kit/steps';
import { LEGS, legArt, legBones, legShades, rearArt, stand } from './horseLegs';
import { mat, place, type Mat, type V3 } from '../../rig/skeleton';
import type { Beat, Feel } from '../../rig/act';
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
const TOP: P2[] = [[-13, 16], [-15, 0], [-8, -17], [8, -28], [26, -29], [40, -20], [53, -8], [66, 0], [80, 4], [93, 8], [103, 16], [106, 26]], LOW: P2[] = [[106, 26], [103, 34], [92, 36], [80, 35], [68, 34], [56, 37], [44, 44], [30, 49], [16, 47], [2, 38], [-9, 28], [-13, 16]];
/** Its lower jaw from under the cheek to a round chin, and the inside of its mouth, which lies behind the upper lip while it is shut. */
const JAW: P2[] = [[22, 34], [44, 31], [66, 32.5], [86, 31], [94, 29], [101, 33], [102, 42], [96, 50], [85, 51], [71, 49.5], [54, 50], [40, 52.5], [26, 50], [16, 43], [22, 34]], GUM: P2[] = [[40, 40], [52, 14], [72, 0], [86, 6], [82, 18], [83, 27], [94, 33], [80, 40], [40, 40]];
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
  const head = poly([...P(TOP), ...P(LOW).slice(1)]), jaw = poly(P(JAW)), gum = poly(P(GUM)), mz = inside(head, fill(poly(P([[84, -4], [79, 10], [81, 24], [78, 40], [112, 50], [118, 10], [98, -6], [84, -4]], 6)), MUZZLE.c));
  const cheek = P([[20, 14], [16, 30], [25, 42], [40, 41], [50, 30]]), blaze = poly([...P([[27, -34], [40, -24], [54, -12], [70, -3], [86, 0]]), ...P([[84, 8], [68, 6], [52, 2], [42, -8], [33, -18], [26, -20]])]);
  const ear = (far: boolean): Art => { const q = P(EAR(far), 6), m = q.length - 1, W = (k: number, tip = 1.8) => q.map((_, i) => { const t = i / m; return Math.max(0.4, k * (0.62 + 0.7 * Math.sin(Math.min(1, t * 1.7) * Math.PI / 2)) * (1 - t ** 3) * tip * 0.55 + (t > 0.98 ? 0 : 0.2)); }), d = rope(q, W(10.6)), inn = rope(q.slice(4).map(([x, y]): P2 => [x + s * 1.6, y + 2]), W(5.8).slice(4)); return O({ name: `ear${far ? 'F' : 'N'}${name}`, svg: mass([d], COAT, { dx: -3, dy: -2, inner: fill(inn, '#8A3350') + fill(shift(inn, -1.6, 1.6), '#F2A48F', ' fill-opacity=".8"') }), on: `ear${far ? 1 : 0}${name}` }); };
  const strap = (q: P2[], w: number) => { const L = P(q, 8); return line(poly(L, false), CORAL.ink!, w + 3) + line(poly(L, false), CORAL.c, w) + line(poly(L.map(([x, y]): P2 => [x - 0.6, y - w * 0.24]), false), CORAL.hi!, w * 0.26); }, stud = (q: P2, r: number) => mass([poly(oval(...A(q), r, r, 24))], GOLD, { dx: -1.4, dy: -1.6 });
  const nose = A([97, 18]), E = new Egg([...A([28, 14]), 0] as P3, [40, 34, 30]);
  return [
    ear(true), O({ name: `gum${name}`, svg: fill(gum, '#4A1024') + inside(gum, fill(leaf(P([[56, 27], [70, 24], [80, 25], [90, 31]], 6), 11, true), '#E8697A')) + line(gum, INK, 1.6), on: `jaw${name}` }),
    O({ name: `jaw${name}`, svg: mass([jaw], COAT, { dx: -3, dy: -5, dusk: WARM, over: fill(poly(P([[86, 20], [83, 34], [87, 46], [84, 60], [112, 60], [112, 20], [86, 20]], 5)), MUZZLE.c) }) + inside(jaw, fill(leaf(P([[80, 33.6], [90, 33], [99, 34.4]], 6), 3, true), '#A85A58')), on: `jaw${name}` }),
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
const HEM = (t: number) => 185 + 2.4 * Math.sin(t * 7 * D) * Math.max(0, Math.cos((t + STANCE.deg) * D));
function blanket(F: Frame): string {
  const v = F.view, mid = -v.deg, row = (y: (t: number) => number) => Array.from({ length: 73 }, (_, i): P2 => { const t = mid - 90 + i * 2.5; return [t, y(t)]; }), strip = (a: (t: number) => number, b: (t: number) => number) => CLOTH.patch([...row(a), ...row(b).reverse()], v), wave = (d: number) => (t: number) => HEM(t) - d;
  let gems = ''; for (let t = -180; t < 180; t += 15) gems += fill(CLOTH.patch(([[0, -8], [4.6, 0], [0, 8], [-4.6, 0]] as P2[]).map(([x, y]): P2 => [t + x, HEM(t + x) - 15 + y]), v), MILK) + fill(CLOTH.patch(([[0, -3.2], [1.9, 0], [0, 3.2], [-1.9, 0]] as P2[]).map(([x, y]): P2 => [t + x, HEM(t + x) - 15 + y]), v), TEAL.sh);
  const pleats = [[-74, 160], [-56, 138], [-34, 156], [-12, 134], [12, 158], [36, 136]].map(([t, y]) => CLOTH.fold([[mid + t, 188], [mid + t * 0.98, (188 + y) / 2], [mid + t * 0.94, y]], v, 9)), L = (d: number, c: string, w: number) => line(poly(row(wave(d)).map(([t, y]) => v.at(CLOTH.pt(t, y, 1))), false), c, w);
  return mass([CLOTH.outline(v, 101, HEM)], TEAL, { ...lit(turned(CLOTH, v, 0.3), 'cloth', TEAL), cast: pleats, dusk: WARM, over: fill(strip(wave(27), wave(3)), CORAL.c) + gems + L(27, GOLD.c, 3.6) + L(3.4, GOLD.c, 3.6) });
}
const tassels = (v: View) => { let s = ''; for (let t = -180; t < 180; t += 15) { const p = CLOTH.pt(t, HEM(t) + 1, 1), q = CLOTH.face(t, 184, v); if (q > 0.1) { const [x, y] = v.at(p), w = 4.6 * Math.min(1, 0.5 + q); s += mass([curve([[x - w * 0.5, y - 1], [x + w * 0.5, y - 1], [x + w, y + 6], [x + w * 1.05, y + 12], [x, y + 14], [x - w * 1.05, y + 12], [x - w, y + 6]], true)], GOLD, { dx: -2, dy: -1 }); } } return s; };

/** The front of the blanket, over the horse's chest: where it is cut out for the neck, and a breast strap along that edge. */
const CHEST: P2[] = soften([[22, 96], [30, 122], [46, 142], [70, 148], [96, 140], [116, 124]], 9);
const strap = () => { const L = CHEST, m = L.length - 1, d = rope(L, L.map(() => 7)), at = (u: number) => L[Math.round(u * m)]; return mass([d], CORAL, { dx: -2, dy: -3, over: [0.1, 0.24, 0.38, 0.52, 0.66, 0.8, 0.94].map((u) => { const [x, y] = at(u); return fill(poly([[x, y - 4.6], [x + 4.6, y], [x, y + 4.6], [x - 4.6, y]]), MILK); }).join('') }) + (() => { const [x, y] = at(0.56); return mass([poly(oval(x, y + 1, 10, 10, 36))], GOLD, { dx: -2.4, dy: -2.8 }) + mass([poly(oval(x, y + 1, 4.6, 4.6, 24))], TEAL, { dx: -1.2, dy: -1.4 }); })(); };
/** Nor does it lie on the floor in front when the horse goes down on its knees. */
const DIPS = { by: 'dip', d: ([x, y]: V3): V3 => [0, -0.42 * Math.max(0, Math.min(y, 200) - 126) * soft((x + 40) / 110), 0] };
/** (nor behind, when its hind quarters come down) */
const DIPB = { by: 'dipb', d: ([x, y]: V3): V3 => [0, -0.42 * Math.max(0, Math.min(y, 200) - 126) * soft((-10 - x) / 90), 0] };
/** On its hind legs the blanket rides up over the haunch. */
const RIDES = { by: 'rear', d: ([x, y]: V3): V3 => { const back = soft((34 - x) / 96), low = Math.max(0, Math.min(y, 186) - 108); return [-3 * back * soft(low / 60), -0.5 * low * back, 0]; } };
/** Her coat's skirt does the same behind her: no corner of it hangs down off the saddle. */
const LIFTS = { by: 'rear', d: ([x, y]: V3): V3 => { const back = soft((26 - x) / 70), low = Math.max(0, y - 98); return [12 * back * soft(low / 30), -0.34 * low * back, 0]; } };
/** While it is not up on its hind legs. */
const DOWN: Art['when'] = { by: 'up', is: 0 };
/** Its rump, behind the blanket; its tail grows from it. */
const RUMP: Art = { name: 'rump', svg: mass([curve([[-58, 100], [-88, 98], [-110, 110], [-118, 130], [-114, 150], [-98, 160], [-74, 160], [-50, 152], [-40, 126]], true)], COAT, { dx: -6, dy: -7, dusk: WARM }), on: 'barrel', cell: 12, placed: true };
/** The apple, round 0,0: what it is all about. */
const RED: Tone = { c: '#E23B4E', sh: '#6B0F45', op: 0.5, hi: '#FF9A8E', ink: '#4A0A2A' }, GREEN: Tone = { c: '#7CC142', sh: '#1E6A4A', op: 0.5, hi: '#C9F07A', ink: '#1B4A2E' };
const apple = () => `<g transform="scale(1.3)">${appleArt()}</g>`, appleArt = () => mass([leaf(soften([[1, -13], [2, -19], [6, -25]], 6), 4.4, true)], PLUM, { dx: -1, dy: 0 }) + mass([poly(soften([[0, -12], [7, -16], [15, -12], [17.5, -1], [13, 11], [5, 16.5], [0, 15], [-5, 16.5], [-13, 11], [-17.5, -1], [-15, -12], [-7, -16], [0, -12]], 6))], RED, { dx: -5, dy: -5, shine: fill(poly(oval(-8, -5, 3.4, 5.4, 20, 0.5)), '#fff', ' fill-opacity=".85"') }) + mass([poly(soften([[3, -15], [9, -24], [20, -25], [15, -16], [3, -15]], 6))], GREEN, { dx: -1.4, dy: -1.6 });

// ---------- she: a coat, a scarf wound round her head, its end flying
const TORSO = new Lathe([[50, 24, 22], [62, 34, 30], [80, 38.5, 34], [96, 39, 35], [118, 38, 36]]), SKIRT = new Lathe([[84, 37.4, 33.4], [92, 40, 36.6, 0, 1], [101, 45, 44.5, 0, 3], [110, 50, 53, 0, 5.5], [120, 54.5, 60, 0, 7], [130, 58.5, 65, 0, 8], [139, 61.5, 69, 0, 8.5]]), COWL = new Lathe([[42, 34, 31], [48, 43, 39], [57, 47, 42], [65, 46, 40], [72, 40, 35], [77, 32, 28]]);
const SHELL = new Lathe([[-79, 0, 0], [-76, 22, 23, 0, -2], [-64, 43, 44, 0, -2], [-32, 57, 57, 0, -2], [0, 59.5, 57, 0, -2], [24, 58, 54, 0, -1], [40, 52.5, 48], [52, 43, 40], [60, 31, 30], [64, 18, 17], [65.5, 0, 0]]), BAND = new Lathe([-58, -54, -48, -42, -36, -30].map((y, i): [number, number, number, number, number] => { const q = SHELL.at(y), o = [0.4, 1.4, 2, 2, 1.4, 0.5][i]; return [y, q.a + o, q.b + o, 0, -2]; }));
const RIM = oval(0, 7, 41, 43, 80).map(([x, y]) => [(Math.asin(Math.max(-1, Math.min(1, x / SHELL.at(y).a))) * 180) / Math.PI, y] as P2);
const VEIL: P2[] = [[-34, 46], [-56, 52], [-72, 70], [-82, 94], [-92, 118], [-104, 140]];

/** Where a hand holds: a little beyond the wrist. */
const palm = (F: Frame, i: 0 | 1, far = 23): V3 => { const [, e, w] = F.arms[i], l = Math.hypot(w[0] - e[0], w[1] - e[1]); return [w[0] + ((w[0] - e[0]) / l) * far, w[1] + ((w[1] - e[1]) / l) * far, 0]; };
/** The reins, from the ring at its mouth to her hand. */
const REIN = 7, RLONG = 96, reins = () => { const P = Array.from({ length: 25 }, (_, i): P2 => [(i * RLONG) / 24, 0]); return line(poly(P, false), CORAL.ink!, 6.6) + line(poly(P, false), CORAL.c, 4) + line(poly(P.map(([x, y]): P2 => [x, y - 1]), false), CORAL.hi!, 1.1); };
const FRAME = new Frame(STANCE, [-26, 0], [-13]);

// ---------- what the horse does: its neck link by link (n0 to n3) and its head (ht), degrees; hv: looks back at her; jw: its mouth; e0, e1: its ears; br: up on its hind legs; gx0, gy0, gh0: its near front hoof (from its place, off the floor, tipped), fr0: that leg is held up instead, la: how far forward, ka: folded at the knee; gx1 to kb: the far one (its hind hooves are x0, y0, heel0 and x1, y1, heel1); fl: its forelock swings; tl: its tail, vl: her scarf's end; rh: which hand has the reins
const O = 2.9, LOOP = 10.6;
/** The story. In at a gallop, it stops dead, takes fright and rears; then it wants her apple, and gets it. */
const T = { brake: 0.96, dip: 1.26, rear: 1.52, land: 2.22, pat: O + 0.45, nose: O + 1.55, show: O + 2.45, first: O + 3.05, second: O + 3.75, huff: O + 4.6, shrug: O + 5.15, bite: O + 5.7, peek: O + 5.8, snap: O + 6.2, look: O + 6.85, laugh: O + 7.7, hug: O + 8.05, back: O + 9.75 };
type Q = Record<string, number>;
const TRUNK: Q = { px: 0, py: 0, up: 0, roll: 0, bend: 0, bend2: 0, tall: 1, press: 0, hr: 0, hy: 0, hp: 0, hx: 0, hh: 0, s0: 0, s1: 0 };
/** She: her body and her two hands (0: the near one). It: only what is said changes. */
const her = (at: number, d: number, feel: Feel, body: Q, h0: Reach, h1: Reach, lag?: Q): Beat<string> => ({ at, in: d, feel, to: reach(FRAME, { ...TRUNK, ...body }, [h0, h1]), lag });
const its = (at: number, d: number, feel: Feel, to: Q, lag?: Q): Beat<string> => ({ at, in: d, feel, to, lag });
const REINS: [Reach, Reach] = [{ at: [30, 106], z: 44 }, { at: [86, 96], z: 46 }];
/** Its eye, and the apple (0 none, 1 in her near hand, 3 in its mouth): from when. */
type Look = (typeof LOOKS)[number];
const EYES: [number, Look][] = [[0, 'wide'], [T.dip, 'back'], [T.rear, 'wide'], [T.land + 0.12, 'shut'], [T.land + 0.3, 'ahead'], [T.pat + 0.3, 'half'], [T.nose, 'ahead'], [T.nose + 0.12, 'shut'], [T.nose + 0.2, 'back'], [T.show + 0.24, 'wide'], [T.first + 0.42, 'back'], [T.second - 0.04, 'wide'], [T.huff - 0.12, 'half'], [T.huff + 0.06, 'shut'], [T.peek, 'back'], [T.snap - 0.02, 'wide'], [T.snap + 0.34, 'shut'], [T.snap + 0.42, 'half'], [T.look + 0.5, 'back'], [T.look + 0.76, 'half'], [T.hug + 0.2, 'glad'], [T.back + 0.1, 'ahead'], [T.back + 0.5, 'shut'], [T.back + 0.58, 'ahead']];
const APPLE: [number, number][] = [[0, 0], [T.show + 0.1, 1], [T.snap + 0.2, 3], [T.hug + 0.05, 0]];
/** Its bites: how much of the apple is left after each. */
const BITES: [number, number][] = [[T.snap + 0.62, 0.8], [T.snap + 0.98, 0.56], [T.snap + 1.34, 0.32], [T.snap + 1.7, 0]];
const HUG = [T.hug + 0.12, T.back + 0.12];
const last = <V>(L: [number, V][], t: number): V => { let v = L[0][1]; for (const [a, b] of L) if (t >= a) v = b; return v; };
const spring = (u: number, k = 1) => (u <= 0 ? 0 : Math.exp(-u * 9) * Math.sin(u * 30) * k);
/** At a gallop: each leg swings on in its turn, is put down ahead and is ridden over. */
const STRIDE = 0.34, go = (t: number) => -440 * Math.max(0, 1 - t / (T.brake + 0.08)) ** 1.25;
const swings = (from: number): [first: number, ...then: [number, number, number][]] => { const L: [number, number, number][] = []; for (let a = from; a < T.brake; a += STRIDE) L.push([a, a + 0.19, a + STRIDE > T.brake ? 0 : go(a + 0.27)]); return [go(from - 0.1), ...L]; };

/** Where its hooves step while it stands: which (as in C), when, how far from its place. */
const HOOVES: [x: string, y: string, heel: string, [number, number][]][] = [
  ['x0', 'y0', 'heel0', [[T.pat + 0.12, 14], [T.nose + 0.34, -12], [T.show + 0.14, -14], [T.first - 0.02, -27], [T.first + 0.42, -22], [T.second, -32], [T.huff + 0.02, 26], [T.shrug + 0.04, 20], [T.bite + 0.06, 12], [T.snap + 0.02, 16], [T.look + 0.06, 8], [T.laugh + 0.02, -6], [T.hug + 0.06, 16], [T.back + 0.04, 0]]], ['x1', 'y1', 'heel1', [[T.pat + 0.24, 12], [T.nose + 0.46, -10], [T.show + 0.26, -12], [T.first + 0.1, -25], [T.first + 0.54, -20], [T.second + 0.1, -29], [T.huff + 0.12, 24], [T.bite + 0.18, 12], [T.snap + 0.5, 12], [T.laugh + 0.14, -6], [T.hug + 0.18, 14], [T.back + 0.16, 0]]],
  ['gx0', 'gy0', 'gh0', [[T.pat + 0.18, 16], [T.nose + 0.2, -6], [T.show + 0.2, -12], [T.first + 0.05, -27], [T.first + 0.48, -20], [T.second + 0.07, -34], [T.huff + 0.06, 30], [T.shrug + 0.1, 22], [T.snap, 30], [T.snap + 0.34, 14], [T.look + 0.12, 8], [T.laugh + 0.08, -4], [T.hug + 0.12, 18], [T.back + 0.1, 0]]], ['gx1', 'gy1', 'gh1', [[T.pat + 0.3, 14], [T.nose + 0.3, -8], [T.show + 0.32, -12], [T.first + 0.14, -25], [T.first + 0.6, -20], [T.second + 0.16, -29], [T.huff + 0.16, 28], [T.bite + 0.12, 14], [T.snap + 0.46, 14], [T.laugh + 0.2, -6], [T.hug + 0.24, 16], [T.back + 0.22, 0]]],
];
const TIGHT = { l: [0.7, 0.7] as [number, number], r: [0.7, 0.7] as [number, number], shut: true, tight: true }, GLAD = { l: [0.7, 0.7] as [number, number], r: [0.7, 0.7] as [number, number], arch: 1, shut: true };
const PLAY: Costume['play'] = {
  open: O, loop: LOOP, breaths: 3,
  base: { roll: -3, bend: -3, hr: 4, hv: 0, n0: 2, n1: -4, n2: -2, n3: 4, ht: 4, jw: 0, e0: 0, e1: 14, br: 0, gx0: 0, gy0: 0, gh0: 0, fr0: 0, la: 0, ka: 0, gx1: 0, gy1: 0, gh1: 0, fr1: 0, lb: 0, kb: 0, fl: 0, tl: 8, vl: 0, slack: 10, rh: 0 },
  beats: [
    // ---- in at a gallop, low over its neck
    her(0.001, 0.01, 'soft', { roll: 11, bend: 8, bend2: 3, hr: -8, tall: 1.02 }, { at: [52, 92], z: 46 }, { at: [92, 88], z: 46 }), its(0.001, 0.01, 'soft', { n0: 16, n1: 8, n2: 4, n3: 2, ht: -8, jw: 6, e0: -14, e1: -14, tl: 44, vl: 52, fl: -20 }),
    // ---- its front hooves dig in: it stops, she does not
    its(T.brake, 0.16, 'pop', { br: -15, px: 4, py: 12, n0: -4, n1: -12, n2: -4, n3: 0, ht: 18, jw: 0, e0: 10, e1: 16, gx0: 46, gh0: -18, gx1: 56, gh1: -20, x0: 18, x1: 24, tl: 16, fl: 24, vl: -10 }),
    her(T.brake + 0.08, 0.16, 'pop', { px: 4, py: 12, roll: 17, bend: 12, bend2: 6, hr: -10, hx: 5, tall: 0.98 }, { at: [62, 86], z: 46 }, { at: [90, 74], z: 46 }),
    // ---- something frightens it: down it goes, its ears flat, before it goes up
    its(T.dip, 0.2, 'soft', { br: 4, px: -7, py: 11, n0: 18, n1: 4, n2: -6, n3: -10, ht: 14, e0: -64, e1: -58, la: 36, ka: 66, lb: 62, kb: 52, gx0: 8, gh0: 0, gx1: 16, gh1: 0, x0: 10, x1: 26, tl: 12 }),
    her(T.dip + 0.1, 0.18, 'soft', { px: -7, py: 11, roll: 2, bend: 0, hr: 6, hh: 4, tall: 0.97 }, { at: [44, 96], z: 46 }, { at: [84, 92], z: 46 }),
    // ---- up: the horse first, she is thrown back after it
    its(T.rear - 0.1, 0.16, 'soft', { n0: -24, n1: -12, n2: -4, n3: -2, ht: -6, jw: 13 }), its(T.rear + 0.1, 0.24, 'soft', { n0: 10, n1: 22, n2: 2, n3: -4, ht: -10, e0: -34, e1: -30, fl: -14 }), its(T.rear, 0.24, 'pop', { br: -44, px: -22, py: -58, tl: 52, x0: 4, x1: 24 }), its(T.rear, 0.14, 'soft', { fr0: 1, fr1: 1 }),
    her(T.rear + 0.09, 0.24, 'pop', { px: -22, py: -58, roll: -30, hr: 24, hx: -10, tall: 1.05 }, { at: [62, 78], z: 34 }, { at: [-66, -34], z: -20 }, { px: -0.09, py: -0.09, a1: 0.05, b1: 0.09 }), its(T.rear + 0.09, 0.24, 'soft', { vl: 44 }),
    // ---- down: its front hooves hit, then its body, then she
    its(T.land - 0.08, 0.14, 'soft', { la: 8, ka: 4, lb: 22, kb: 6 }), its(T.land + 0.08, 0.1, 'soft', { fr0: 0, fr1: 0, gx0: 12, gx1: 22 }), its(T.land, 0.15, 'soft', { br: 4, px: 4, n0: 9, n1: 4, n2: -4, n3: -6, ht: 10, jw: 0, tl: 26, e0: -10, e1: -10 }), its(T.land + 0.06, 0.12, 'soft', { py: 12 }),
    her(T.land + 0.12, 0.16, 'pop', { px: 4, py: 12, roll: 17, bend: 11, bend2: 5, hr: -8, hh: 9, tall: 0.92 }, { at: [50, 98], z: 46 }, { at: [88, 90], z: 46 }, { px: 0, py: -0.06 }), its(T.land + 0.14, 0.2, 'soft', { vl: 0, fl: 0 }),
    { at: T.land + 0.38, in: 0.3, feel: 'pop', to: 'rest' },
    // ---- well done: she pats its neck; it leans into her hand
    her(T.pat, 0.26, 'pop', { px: 14, py: 16, roll: 24, bend: 16, bend2: 6, hr: 10, hx: 4, tall: 0.93 }, { at: [86, 30], z: 52 }, { at: [68, 44], z: 46 }), its(T.pat, 0.2, 'soft', { rh: 1 }), its(T.pat + 0.22, 0.34, 'soft', { n0: 5, n1: -4, n2: -4, n3: 4, ht: 13, e0: -16, e1: -4, br: 4, px: 14 }),
    // ---- it smells something: its ears first, then all its neck comes round to her sleeve
    its(T.nose, 0.12, 'pop', { e0: 14, e1: 16, ht: 0, n0: 0 }), its(T.nose + 0.18, 0.26, 'pop', { hv: 1, n0: 30, n1: 0, n2: -8, n3: -4, ht: 6, tl: 20, br: -5, px: -12 }),
    her(T.nose + 0.36, 0.2, 'pop', { px: -12, py: -6, roll: -16, bend: -9, bend2: -3, hr: 10, s0: -8, s1: -8, tall: 1.12 }, { at: [6, 84], z: 46 }, { at: [62, 66], z: 46 }),
    // ---- this? out it comes, from nowhere, and up it goes
    her(T.show - 0.12, 0.16, 'soft', { px: 2, py: 14, roll: 9, bend: 7, hr: -2, tall: 0.92 }, { at: [-64, 92], z: 10 }, { at: [66, 74], z: 46 }),
    her(T.show + 0.05, 0.24, 'pop', { px: -14, py: -14, roll: -22, bend: -12, bend2: -4, hr: 14, tall: 1.16, s0: -6 }, { at: [-84, -16], z: 4 }, { at: [60, 70], z: 46 }), its(T.show + 0.26, 0.16, 'pop', { n0: 24, n1: -4, n2: -10, n3: -8, ht: -4, jw: 10, e0: 22, e1: 22, br: -8, px: -14 }), its(T.show + 0.3, 0.2, 'pop', { br: -18, py: -20, fr0: 1, fr1: 1, la: 30, ka: 60, lb: 44, kb: 50, tl: 40 }), her(T.show + 0.34, 0.2, 'pop', { px: -14, py: -22, roll: -24, bend: -12, bend2: -4, hr: 16, tall: 1.14, s0: -6 }, { at: [-80, -24], z: 4 }, { at: [60, 66], z: 46 }), its(T.first - 0.06, 0.14, 'soft', { br: -6, py: 0, la: 0, ka: 0, lb: 0, kb: 0 }), its(T.first + 0.06, 0.06, 'soft', { fr0: 0, fr1: 0 }),
    // ---- it stretches, she holds it off by its nose; once more, harder
    its(T.first, 0.24, 'pop', { n0: 28, n1: 4, n2: 0, n3: -2, ht: 8, jw: 14, px: -27, br: -6, tl: 26 }), her(T.first + 0.07, 0.22, 'pop', { px: -27, py: 0, roll: -26, bend: -14, hr: 17, hx: -5, tall: 1.1 }, { at: [-72, -12], z: 2 }, { at: [31, 62], on: 'world', z: 44 }, { px: -0.07 }),
    its(T.first + 0.42, 0.2, 'soft', { n0: 24, n1: 0, n2: -5, n3: -4, ht: 4, jw: 4, px: -22 }), her(T.first + 0.44, 0.2, 'soft', { px: -22, py: 6, roll: -12, bend: -6, hr: 10, tall: 1.02 }, { at: [-84, 8], z: 2 }, { at: [44, 60], on: 'world', z: 44 }),
    its(T.second, 0.22, 'pop', { n0: 30, n1: 7, n2: 3, n3: -1, ht: 12, jw: 17, px: -32, py: 4, br: -9, tl: 34 }), her(T.second + 0.06, 0.24, 'pop', { px: -32, py: 4, roll: -30, bend: -16, hr: 22, hx: -8, tall: 1.13 }, { at: [-66, -30], z: 0 }, { at: [18, 64], on: 'world', z: 44 }, { px: -0.06, py: -0.06 }),
    // ---- then not. It does not care for apples at all. She is left leaning on nothing
    its(T.huff, 0.26, 'pop', { hv: 0, n0: 3, n1: -7, n2: -5, n3: 0, ht: -26, jw: 0, e0: -22, e1: -16, px: 26, py: 18, br: -5, tl: 46, fl: 0 }), its(T.huff + 0.34, 0.16, 'pop', { tl: -4 }), its(T.huff + 0.6, 0.3, 'soft', { tl: 8 }),
    her(T.huff + 0.12, 0.2, 'pop', { px: 26, py: 18, roll: 16, bend: 13, bend2: 5, hr: -8, hx: 3, tall: 0.9 }, { at: [-98, 92], on: 'world', z: 10 }, { at: [80, 36], z: 46 }, { px: -0.1, py: -0.1 }),
    // ---- as it likes: then she will eat it
    her(T.shrug, 0.24, 'pop', { px: 20, py: -6, roll: -12, bend: -6, hr: 10, s0: -12, s1: -12, tall: 1.12 }, { at: [-78, 34], z: 34 }, { at: [76, 80], z: 46 }),
    her(T.bite, 0.3, 'soft', { px: 12, py: 10, roll: 7, bend: 5, bend2: 2, hr: -4, hh: 2, tall: 0.96 }, { at: [54, 52], z: 62 }, REINS[1]), its(T.peek, 0.1, 'pop', { e0: 16 }), its(T.peek + 0.14, 0.2, 'soft', { n0: 5, ht: -18 }),
    // ---- SNAP
    its(T.snap - 0.1, 0.1, 'soft', { n0: -4, n1: -10, e1: 18 }), its(T.snap, 0.12, 'snap', { hv: 1, n0: 20, n1: -4, n2: -6, n3: -4, ht: 24, jw: 17, br: 4, px: 14 }), its(T.snap + 0.14, 0.05, 'soft', { jw: 6 }),
    her(T.snap + 0.18, 0.14, 'pop', { px: 14, py: -12, roll: -26, bend: -12, hr: 16, hh: -3, s0: -10, s1: -10, tall: 1.16 }, { at: [-78, 18], z: 30 }, { at: [40, 100], z: 50 }, { px: -0.04, py: -0.02, a1: 0.03, b1: 0.05 }),
    its(T.snap + 0.34, 0.22, 'pop', { hv: 0, n0: 2, n1: -8, n2: -4, n3: 2, ht: -6, e0: -8, e1: 6, br: 0, tl: 16 }),
    // ---- she looks at her hand: nothing in it; at the horse: it knows nothing of any apple
    her(T.look, 0.26, 'soft', { px: 8, py: 18, roll: 18, bend: 14, bend2: 5, hr: -10, hh: 6, tall: 0.93 }, { at: [22, 74], z: 56 }, REINS[1]), her(T.look + 0.46, 0.18, 'pop', { px: 2, py: -4, roll: -9, bend: -4, hr: 10, hh: 0, tall: 1.07 }, { at: [14, 78], z: 54 }, REINS[1]),
    // ---- she laughs, and in her arms it goes; it leans into her
    her(T.laugh, 0.2, 'pop', { px: -8, py: -12, roll: -24, bend: -12, hr: 14, tall: 1.14, s0: -6, s1: -6 }, { at: [8, 84], z: 50 }, REINS[1]), its(T.laugh + 0.12, 0.2, 'soft', { e0: -14, e1: 0, ht: 8, jw: 0 }),
    her(T.hug, 0.3, 'pop', { px: 16, py: 20, roll: 26, bend: 20, bend2: 6, hr: 16, hx: 8, tall: 0.92 }, { at: [62, 30], z: 44 }, { at: [80, 8], z: 40 }), her(T.hug + 0.85, 0.34, 'soft', { px: 10, py: 10, roll: 16, bend: 12, bend2: 4, hr: 22, hh: 6, hx: 4, tall: 0.99 }, { at: [64, 52], z: 44 }, { at: [82, 26], z: 40 }), its(T.hug + 0.9, 0.3, 'soft', { ht: 20, n3: 12, e0: -20 }), its(T.hug + 0.16, 0.34, 'soft', { n0: -5, n1: -10, n2: 2, n3: 8, ht: 12, fl: -26, tl: -4, e0: -12, e1: -8 }),
    { at: T.back, in: 0.36, feel: 'pop', to: 'rest' },
  ],
  faces: {
    ride: { xp: 'excited', gaze: [0.7, 0], act: { mouth: 'cheer' } }, oof: { xp: 'happy', act: { mouth: 'grit', lids: TIGHT } }, uh: { xp: 'wow', gaze: [0.7, 0.5], act: { mouth: 'worry' } }, whoa: { xp: 'wow', gaze: [0.5, -0.5], act: { mouth: 'gasp' } }, phew: { xp: 'happy', act: { mouth: 'blow', lids: GLAD } },
    proud: { xp: 'happy', gaze: [0.3, 0.05], act: { mouth: 'smile' } }, good: { xp: 'happy', gaze: [0.9, 0.2], act: { mouth: 'cheer' } }, oh: { xp: 'wow', gaze: [0.8, 0.7], act: { mouth: 'oh' } }, sly: { xp: 'happy', gaze: [0.9, 0.4], act: { mouth: 'side' } }, this: { xp: 'happy', gaze: [-0.9, -0.5], act: { mouth: 'cheer' } }, no: { xp: 'happy', gaze: [0.8, 0.3], act: { mouth: 'grin' } }, push: { xp: 'happy', act: { mouth: 'grit', lids: TIGHT } },
    eh: { xp: 'wow', gaze: [0.9, -0.1], act: { mouth: 'part' } }, well: { xp: 'happy', gaze: [-0.6, 0.7], act: { mouth: 'side' } }, yum: { xp: 'happy', gaze: [0.8, 0.8], act: { mouth: 'gasp' } }, air: { xp: 'wow', gaze: [0.9, 0.6], act: { mouth: 'gasp' } }, empty: { xp: 'wow', gaze: [0.4, 0.95], act: { mouth: 'part' } }, you: { xp: 'wow', gaze: [0.95, -0.2], act: { mouth: 'oh' } }, laugh: { xp: 'happy', act: { mouth: 'cheer', lids: GLAD } }, love: { xp: 'happy', act: { mouth: 'smile', lids: GLAD } },
  },
  mood: [[0, 'ride'], [T.brake + 0.06, 'oof'], [T.dip + 0.08, 'uh'], [T.rear + 0.06, 'whoa'], [T.land + 0.1, 'oof'], [T.land + 0.42, 'phew'], [O, 'proud'], [T.pat + 0.04, 'good'], [T.nose + 0.32, 'oh'], [T.nose + 0.72, 'sly'], [T.show + 0.05, 'this'], [T.first - 0.12, 'no'], [T.first + 0.1, 'push'], [T.first + 0.44, 'no'], [T.second + 0.08, 'push'], [T.huff + 0.12, 'eh'], [T.shrug, 'well'], [T.bite + 0.12, 'yum'], [T.snap + 0.17, 'air'], [T.look, 'empty'], [T.look + 0.46, 'you'], [T.laugh, 'laugh'], [T.hug + 0.1, 'love'], [T.back + 0.14, 'proud']],
  hands: [[[0, 'fist'], [T.pat, 'on'], [T.nose + 0.36, 'half'], [T.show - 0.08, 'fist'], [T.show + 0.06, 'half'], [T.snap + 0.2, 'open'], [T.look, 'open'], [T.laugh, 'half'], [T.hug, 'on'], [T.back + 0.1, 'fist']], [[0, 'fist'], [T.rear + 0.08, 'open'], [T.land + 0.1, 'fist'], [T.nose + 0.36, 'half'], [T.first, 'flat'], [T.huff + 0.1, 'open'], [T.shrug + 0.05, 'fist']]],
  play({ t, C, beats }) {
    if (t < T.brake + 0.3) {
      // (hind legs, then front ones; between two strides it is off the floor)
      const u = Math.max(0, 1 - Math.max(0, t - T.brake + 0.06) / 0.14), a = (t / STRIDE) * 2 * Math.PI, F2: Q = { go: 0, x0: 0, y0: 0, heel0: 0, x1: 0, y1: 0, heel1: 0 };
      strides(t, C, go(t), [swings(-0.14), swings(-0.06)], 26); strides(t, F2, go(t), [swings(0.06), swings(0.14)], 34);
      for (const [k, q] of [['gx0', 'x0'], ['gy0', 'y0'], ['gh0', 'heel0'], ['gx1', 'x1'], ['gy1', 'y1'], ['gh1', 'heel1']]) C[k] += F2[q];
      C.br += 11 * Math.sin(a) * u; C.py += (-9 + 11 * Math.cos(a - 0.6)) * u; C.roll += 7 * Math.sin(a - 0.9) * u; C.hr -= 6 * Math.sin(a - 1.4) * u; C.hh += 4 * Math.cos(a - 1.6) * u; C.n0 -= 9 * Math.sin(a - 0.3) * u; C.ht += 6 * Math.sin(a - 0.8) * u;
    }
    // (up there it paws the air, one leg after the other, and sways to keep its balance)
    const up = Math.max(0, Math.min(1, (t - T.rear - 0.16) / 0.1)) * (1 - Math.max(0, Math.min(1, (t - T.land + 0.12) / 0.08))), w = (t - T.rear) * 2 * Math.PI * 3; C.la += 17 * Math.sin(w) * up; C.ka += 22 * Math.sin(w + 1) * up; C.lb -= 17 * Math.sin(w) * up; C.kb -= 20 * Math.sin(w + 1) * up; C.br += 2.4 * Math.sin(w * 0.5) * up;
    C.b1 += 9 * Math.sin(w * 0.8) * up; C.py += 7 * spring(t - T.land - 0.05);
    const pat = beats(T.pat + 0.2, 3, 0.27); C.b0 += pat * 5; C.w0 -= pat * 9; C.py += Math.abs(pat) * 0.8; C.n0 += pat * 1.2;
    const sniff = beats(T.nose + 0.5, 3, 0.16); C.ht += sniff * 3; C.jw += Math.max(0, sniff) * 2;
    // (pushing: both of them shake)
    const hard = (Math.max(0, Math.min(1, (t - T.first - 0.18) / 0.1)) * (t < T.first + 0.42 ? 0.5 : 0) + Math.max(0, Math.min(1, (t - T.second - 0.18) / 0.2)) * (t < T.huff - 0.04 ? 1 : 0)) * Math.sin(t * 2 * Math.PI * 12); C.px += hard * 1.4; C.n3 += hard * 1.8; C.hr += hard; C.jw += hard * 2;
    for (const [x, y, heel, S] of HOOVES) { let from = 0; for (const [at, to] of S) { const u = Math.max(0, Math.min(1, (t - at) / 0.17)), v = Math.sin(u * Math.PI); if (t >= at) { C[x] = from + (to - from) * soft(u); C[y] -= 15 * v; C[heel] += 22 * v; } from = to; } }
    // (it stamps: twice)
    for (const a of [T.huff + 0.42, T.huff + 0.66]) { const q = (t - a) / 0.18; if (q > 0 && q < 1) { C.gy0 -= 17 * Math.sin(q * Math.PI); C.gh0 += 24 * Math.sin(q * Math.PI); } C.py += 1.6 * spring(t - a - 0.18); }
    // (it chews, its ears going with it)
    const chew = t > T.snap + 0.5 && t < T.laugh + 0.5 ? Math.max(0, Math.sin(((t - T.snap - 0.5) / 0.36) * 2 * Math.PI)) : 0; C.jw += chew * 9; C.ht += chew * 1.6; C.e0 -= chew * 4;
    const ha = beats(T.laugh + 0.08, 2, 0.17); C.py += ha * 2; C.hh += ha * 2; C.s0 -= ha * 3; C.s1 -= ha * 3; const hold = beats(T.hug + 0.5, 1, 1.1); C.roll += hold * 2.4; C.n1 += hold * 2; C.hr += hold * 2;
  },
  will({ C, K, P, F }) {
    // (she leans, the horse hardly does)
    P.barrel = mat(turn(C.br + 0.2 * C.roll), place(P.pelvis, F.pelvis, F.own.barrel.at));
    // (a chain's bends are each from how it was drawn: a neck bent low down carries all above it along)
    const along = (name: string, ...by: number[]) => { let a = 0; by.forEach((d, i) => { a += d * D; K[name].bend[i + 1] = [a, 0]; }); };
    along('neck', C.n0, C.n1, C.n2, C.n3); along('tail', C.tl, C.tl * 0.3, C.tl * 0.1, 0, 0, 0); along('veil', C.vl, 0, 0, 0, 0);
  },
  own(q) {
    const { t, C, K, P, F, p, L } = q;
    stand(q, P.barrel, { hn: { x: C.go + C.x0, y: C.y0, turn: C.heel0 }, hf: { x: C.go + C.x1, y: C.y1, turn: C.heel1 }, fn: { x: C.go + C.gx0, y: C.gy0, turn: C.gh0, free: C.fr0, up: C.la, fold: C.ka }, ff: { x: C.go + C.gx1, y: C.gy1, turn: C.gh1, free: C.fr1, up: C.lb, fold: C.kb } });
    // (what stands on the floor here are its hooves, not her feet)
    P.foot0 = P.hoof_hn; P.foot1 = P.hoof_hf; P.floor[10] = F.ground - 11;
    const HANG = K.cloth.m[K.cloth.m.length - 1]; p.hv = C.hv > 0.5 ? 1 : 0; p.he = LOOKS.indexOf(last(EYES, t)); p.ap = last(APPLE, t); p.rr = C.fr0 > 0.3 ? 1 : 0; p.rear = Math.max(0, Math.min(1, -C.br / 44)); p.up = C.br < -20 ? 1 : 0; p.dip = Math.max(0, Math.min(1.4, (100 * Math.sin(Math.atan2(P.barrel[3], P.barrel[0])) + 45 * Math.sin(Math.atan2(HANG[3], HANG[0]) - Math.atan2(P.barrel[3], P.barrel[0])) + C.py - 6) / 24)); p.dipb = Math.max(0, Math.min(1.4, (-100 * Math.sin(Math.atan2(P.barrel[3], P.barrel[0])) * (1 - p.rear) - 45 * Math.sin(Math.atan2(HANG[3], HANG[0]) - Math.atan2(P.barrel[3], P.barrel[0])) + C.py - 6) / 24)); p.hug = t > HUG[0] && t < HUG[1] ? 1 : 0; p.push = 1 - p.hug;
    // (its head goes round: narrow in the middle of the way, dipping a little)
    const v = Math.max(0, Math.min(1, C.hv)), thin = 1 - 0.42 * Math.sin(Math.PI * v), N = K.neck.m[3], R = F.rests, hd: Mat = mat(mul(mul(N, turn(C.ht)), [thin, 0, 0, 0, 1, 0, 0, 0, 1]), place(N, R['neck.3'], F.own.hd.at)), on = (k: string, deg: number) => { P[k] = mat(mul(hd, turn(deg)), place(hd, F.own.hd.at, F.own[k].at)); }, s = p.hv ? -1 : 1, k = p.hv ? 'L' : 'R'; hd[10] += 9 * Math.sin(Math.PI * v);
    const born = Math.min(1, Math.max(0.01, (t - T.show - 0.1) / 0.1)), big = t < T.show + 1 ? born * (1 + spring(t - T.show - 0.2, 0.4)) : 1, whole = (z: number) => [z, 0, 0, 0, z, 0, 0, 0, 1];
    P.apple0 = mat(whole(big), place(P.hand0, R.hand0, F.own.apple0.at)); P.hd = hd; on(`jaw${k}`, s * C.jw); on(`ear0${k}`, s * C.e0); on(`ear1${k}`, s * C.e1); on(`fore${k}`, s * C.fl);
    const left = last([[0, 1], ...BITES] as [number, number][], t); P.apple2 = mat(whole(Math.max(0.001, left)), place(hd, F.own.hd.at, [...at(s as 1 | -1)([100 - 10 * (1 - left), 34 + C.jw * 0.5]), 0] as V3));
    // (the reins sag between its mouth and her hand)
    const a = place(hd, F.own.hd.at, [...at(s as 1 | -1)([72, 24]), 0] as V3), b0 = place(P.hand0, R.hand0, palm(F, 0)), b1 = place(P.hand1, R.hand1, palm(F, 1)), b = b0.map((n, i) => n + (b1[i] - n) * C.rh), far = Math.hypot(b[0] - a[0], b[1] - a[1]), sag = Math.max(C.slack, Math.min(18, (RLONG - far) * 0.45));
    L.rein = Array.from({ length: REIN }, (_, i): V3 => { const u = i / (REIN - 1); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + sag * 4 * u * (1 - u), 0]; });
  },
};
export const horse3: Costume = {
  id: 'horse4', who: { body: 1, skin: 2, hair: 0, beard: 0 }, stance: STANCE, heads: [-26, 0], swaps: [-13],
  chains: (F) => {
    const Z = (q: P2[]) => q.map(([x, y]): V3 => [x, y, 0]);
    return {
      neck: { on: 'barrel', s: { pts: Z(NECK), firm: [64, 46], keep: 0.8, most: 0.5 } }, tail: { on: 'barrel', s: { pts: Z(TAIL), firm: [22, 12], keep: 0.5, most: 0.5 } },
      cloth: { on: 'barrel', s: { pts: F.body([0, 108, 0], [0, 136, 0], [0, 164, 0], [0, 196, 0]).map(flat), firm: [19, 12], keep: 0.36, most: 0.3, hangs: true, turn: 0.5 } }, veil: { on: 'neck', s: { pts: Z(VEIL), firm: [15, 9], keep: 0.4, most: 0.6, weight: 260, hangs: true, turn: 0.8 } },
      ...Object.fromEntries(LOCKS.map(({ on, at: q }, i) => [`lock${i}`, { on, s: { pts: Z(q), firm: [40, 22], keep: 0.55, most: 0.5, hangs: true } }])),
    };
  },
  own: (F) => {
    const p = (q: P2): V3 => [q[0], q[1], 0], side = (s: 1 | -1, n2: string) => { const A = at(s); return { [`jaw${n2}`]: { on: 'hd', at: p(A([30, 34])) }, [`ear0${n2}`]: { on: 'hd', at: p(A([-3, -18])) }, [`ear1${n2}`]: { on: 'hd', at: p(A([10, -22])) }, [`fore${n2}`]: { on: 'hd', at: p(A([2, -24])) } }; };
    return { ...legBones(), barrel: { on: 'pelvis', at: flat(F.body([0, 126, 0])[0]) }, hd: { on: 'neck.3', at: p(POLL) }, ...side(1, 'R'), ...side(-1, 'L'), apple0: { on: 'hand0', at: palm(F, 0, 37) }, apple2: { on: 'hd', at: [0, 0, 0] as V3 } };
  },
  body(f: Fig, F: Frame, k: Kit) {
    const v = F.view, near = F.near, far = F.far, W3: [number, number, number] = [19, 18.5, 16.5];
    const collar = COWL.outline(v), coat = TORSO.outline(v), cr = [[[-86, 52], [-30, 64], [26, 66], [80, 58]], [[-90, 60], [-40, 71], [4, 73]], [[96, 64], [60, 70], [22, 72]]].map((q) => COWL.fold(q as P2[], v, 4.2, true));
    // (the coat is closed from the right shoulder down, with a row of gold knots)
    const flap = TORSO.line([[-20, 54], [-14, 70], [-4, 84], [8, 104]], v), knots = [[-17, 62], [-10, 77], [0, 92]].map(([t, y]) => { const [x, Y] = v.at(TORSO.pt(t, y, 1)); return mass([poly(oval(x, Y, 4, 4, 20))], GOLD, { dx: -1.2, dy: -1.2 }); }).join('');
    const neck = rope(soften(NECK, 8), soften(NW.map((w, i): P2 => [i, w]), 8).map((q) => q[1])), onBarrel = (u: number) => (p: V3): Weights => { const q = soft((p[1] - 112) / 46) * u * soft((Math.min(...CHEST.map(([x, y]) => Math.hypot(p[0] - x, p[1] - y))) - 4) / 58); return [['barrel', 1 - q], ...F.onChain('cloth', p).map(([b, w]): [string, number] => [b, w * q])]; };
    // (its skirt lies over the saddle: at the waist it goes with her, its hem with the horse)
    const hem = (t: number) => 134 + 2.6 * Math.sin((t * 6 + 40) * D) * Math.max(0, Math.cos((t + v.deg) * D)), round = (d: number) => line(poly(Array.from({ length: 73 }, (_, i) => -v.deg - 90 + i * 2.5).map((t) => v.at(SKIRT.pt(t, hem(t) - d, 1))), false), d > 5 ? GOLD.ink! : GOLD.c, d > 5 ? 1.8 : 4.4), falls = [[-58, 100], [-30, 112], [-2, 98], [30, 114], [58, 102]].map(([t, y]) => SKIRT.fold([[-v.deg + t, 137], [-v.deg + t * 0.94, (137 + y) / 2], [-v.deg + t * 0.8, y]], v, 7));
    const skirt = (): Art => ({ name: 'skirt', svg: mass([SKIRT.outline(v, 84, hem)], SAFFRON, { ...lit(turned(SKIRT, v, 0.34), 'cloth', SAFFRON), cast: falls, over: round(5.6) + round(2.6) }), on: (p): Weights => { const q = soft((p[1] - 88) / 26); return [...F.trunk(p[1]).map(([b, w]): [string, number] => [b, w * (1 - q)]), ['barrel', q]]; }, deep: deepLathe(SKIRT, v), cell: 6, morph: [LIFTS] });
    const seat = (t: number) => 100 - 11 * Math.max(0, -Math.cos(t * D)) ** 2 - 7 * Math.max(0, Math.cos(t * D)) ** 3, rimTop = Array.from({ length: 37 }, (_, i) => { const t = -v.deg - 90 + i * 5; return v.at(SADDLE.pt(t, seat(t) + 1, 1)); }), flapEnd = (t: number) => 116 + 8 * Math.cos((t + v.deg) * 2 * D);
    const hand = (i: 0 | 1) => k.hand(i, { k: 1.04, tone: SKIN }), cuff = (i: 0 | 1) => clothCuff(k, i, { tone: CORAL, trim: GOLD.c, w: [12.5, 14.5], long: 14 });
    const appleAt = (i: 0 | 2, [x, y]: number[]): Art => ({ name: `apple${i}`, svg: `<g transform="translate(${n(x)} ${n(y)})">${apple()}</g>`, on: `apple${i}`, cell: 40, placed: true, when: { by: 'ap', is: i + 1 } });
    const front = `M${CHEST.map(([x, y]) => `${n(x)},${n(y)}`).join('L')}L150,124L150,260L-150,260L-150,60L22,60Z`, sleeve = (i: 0 | 1): Piece[] => [...inkArm(k, i, W3, SAFFRON), k.arm(i, W3, SAFFRON, { band: [2.6, 12] }), ...cuffLine(k, i, W3[2], SAFFRON, { x: 110.5 })];
    const legOf = (i: number, when?: Art['when'], name?: string) => legArt(k, LEGS[i], { coat: COAT, hair: MANE, hoof: HOOF, warm: WARM }, when, name, DOWN);
    return [
      ...k.floor({ rx: 118 }).slice(0, 1), ...legShades(), k.hang('tail', plume([TAIL[0], TAIL[1], [-132, 72], [-164, 84], [-182, 112], [-188, 142]], 13, 1, UPPER) + plume([TAIL[0], TAIL[1], [-126, 92], [-142, 116], [-142, 150], [-130, 176]], 13, 1, UPPER) + plume(TAIL, 21, 3, UPPER), { placed: true }),
      ...legOf(0), ...legOf(1), { ...RUMP, when: DOWN }, rearArt(COAT, WARM, { by: 'up', is: 1 }), ...legOf(2), ...legOf(3, { by: 'rr', is: 0 }),
      ...sleeve(far).map((p): Piece => ({ ...(p as Art), when: { by: 'push', is: 0 } })),
      { name: 'coat', svg: mass([coat], SAFFRON, { ...lit(turned(TORSO, v, 0.36), 'cloth', SAFFRON), cast: [shift(collar, 3, 9)], over: line(flap, SAFFRON.ink!, 2.4) }) + knots, on: (p) => F.trunk(p[1]), deep: deepLathe(TORSO, v), morph: [k.breath()], cell: 7 },
      { name: 'neck', svg: mass([neck], COAT, { dx: -13, dy: -5, dusk: WARM, glow: [70, 118, 34], marks: folds([[[86, 108], [102, 98], [114, 82]]], COAT.ink!, 2.4) }), on: (p) => F.onChain('neck', p), cell: 7, placed: true, morph: [DIPS] },
      { name: 'blanket', svg: inside(front, blanket(F)), on: onBarrel(0.45), cell: 8, morph: [RIDES, DIPS, DIPB] },
      { name: 'strap', svg: inside(neck + CLOTH.outline(v), strap()), on: (p): Weights => { const q = 0.6 * soft((p[0] - 88) / 30); return [['barrel', 1 - q], ...F.onChain('neck', p).map(([b, w]): [string, number] => [b, w * q])]; }, cell: 9 }, { name: 'tassels', svg: tassels(v), on: onBarrel(0.45), cell: 9, morph: [RIDES, DIPS, DIPB] },
      ...legOf(3, { by: 'rr', is: 1 }, 'fnUp'),
      k.hang('veil', scarfEnd(VEIL, [13, 18], TEAL, CORAL.c, GOLD), { placed: true, cell: 8 }),
      { name: 'saddle', svg: mass([SADDLE.outline(v, seat, flapEnd)], PLUM, { ...lit(turned(SADDLE, v, 0.34), 'cloth', PLUM) }) + line(poly(rimTop, false), GOLD.ink!, 7.4) + line(poly(rimTop, false), GOLD.c, 4.6), on: 'barrel', cell: 14 }, skirt(),
      ...LOCKS.map(({ at: q, w }, i): Art => k.hang(`lock${i}`, plume(q, w, 2), { placed: true, cell: 6 })),
      appleAt(2, [0, 0]), ...horseHead(1, 'R'), ...horseHead(-1, 'L'), k.ribbon('rein', reins(), { long: RLONG, wide: 12, n: REIN, cols: 60, always: true }),
      ...sleeve(far).map((p): Piece => ({ ...(p as Art), name: `${(p as Art).name}f`, when: { by: 'push', is: 1 } })), ...[...hand(far), cuff(far)].map((p): Piece => ({ ...(p as Art), when: { ...((p as Art).when ?? { by: 'hug', is: 0 }), and: { by: 'hug', is: 0 } } }) as Piece),
      ...hand(near), cuff(near), appleAt(0, palm(F, 0, 37)), ...sleeve(near),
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
  film: { bg: 'C9C3F5', at: [-22, 40], high: 548 },
};
