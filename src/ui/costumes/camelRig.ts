// The camel on the skeleton: his suit's own drawing, bound to the bones of a real person's movement (../rig), with what
// hangs from him in chains. The scene: he stands as people stand, his weight going from one leg to the other, a hand on his
// hip; he holds a fresh branch up to the camel; it looks, sniffs, lets its lids down and turns its head away.
import { Egg, Lathe, View, leaf, mass, poly, rope, shift, soften, type P2, type P3, type Tone } from '../costume3d';
import { K, OX, OY, cutUp, type Cut } from './alive';
import { branchArt, camel, type CamelPose } from './camel';
import type { Fig, Limb } from './common';
import { GAIN, baseOf, expR, logR, mat, mixShot, place, shot, solve, type Base, type Clip, type Frame, type Mat, type Pose, type Shot, type V3 } from '../rig/skeleton';
import { Chain, type ChainSpec } from '../rig/chain';
import { bends, skin, type Moved, type Params, type Part, type Pic, type Skin, type Strip, type Weights } from '../rig/mesh';

export const DEG = -38, VIEW = new View(DEG);
export const FRAME: Frame = {
  ground: 216, pelvis: [0, 148, 0], waist: [0, 128, 0], chest: [0, 104, 0], neck: [0, 70, 0], head: [0, 54, 0], hip: [36, 150, 0], knee: [39, 173, 3], ankle: [42, 197, 1], toe: 18,
  shoulder: [42, 86, 0], upper: 50, fore: 47, hand: 17, trunk: [[60, 40, 36], [74, 52, 46], [98, 60, 54], [122, 67, 60], [142, 69, 61], [157, 62, 55], [167, 48, 43]],
};
const SAND: Tone = { c: '#EDBE79', sh: '#B0571F', op: 0.36 }, WOOL: Tone = { c: '#A8692F', sh: '#5A240F', op: 0.46 };
const BODY = new Lathe([[52, 38, 34], [74, 52, 46], [98, 60, 54], [122, 67, 60], [142, 69, 61], [157, 62, 55], [167, 48, 43], [174, 28, 26], [178, 0, 0]]);
const HOOD = new Lathe([[-90, 0, 0], [-85, 30, 30, 0, -2], [-70, 52, 52, 0, -2], [-44, 64, 62, 0, -1], [-10, 66, 62], [20, 63, 56, 0, 4], [44, 55, 47, 0, 8], [66, 48, 42, 0, 6]]);
const RUFF = new Lathe([[38, 47, 46, 0, 3], [50, 60, 56, 0, 3], [66, 69, 62, 0, 2], [84, 70, 62], [110, 66, 58]]);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const soft = (t: number) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };

/** What hangs: its bone, and its joints as made. */
export const CHAINS: Record<string, { on: string; s: ChainSpec }> = {
  tail: { on: 'pelvis', s: { pts: [[0, 146, -46], [17, 157, -62], [40, 161, -74], [64, 155, -80], [84, 141, -80], [97, 122, -76], [104, 101, -72], [105, 79, -70], [101, 58, -69]], firm: [19, 11], keep: 0.72 } },
  hump: { on: 'waist', s: { pts: [[0, 132, -42], [0, 104, -56], [0, 72, -62], [0, 36, -64]], firm: [30, 17], keep: 0.28, most: 0.16 } },
  ruff: { on: 'chest', s: { pts: [[0, 56, 0], [0, 80, 0], [0, 112, 0]], firm: [30, 19], keep: 0.38, most: 0.16 } },
  ear0: { on: 'head', s: { pts: [[-50, -68, -18], [-62, -76, -20], [-74, -84, -21], [-86, -92, -22]], firm: [32, 20], keep: 0.34, most: 0.3 } },
  ear1: { on: 'head', s: { pts: [[50, -68, -18], [62, -76, -20], [74, -84, -21], [86, -92, -22]], firm: [32, 20], keep: 0.34, most: 0.3 } },
  tuft: { on: 'head', s: { pts: [[4, -78, 4], [2, -92, 6], [6, -106, 4], [10, -120, 2]], firm: [32, 20], keep: 0.42, most: 0.2 } },
  fore: { on: 'head', s: { pts: [[4, -86, 14], [8, -96, 28], [0, -90, 44], [-14, -78, 56]], firm: [34, 22], keep: 0.42, most: 0.2 } },
  tass0: { on: 'head', s: { pts: [[-61, 12, 26], [-61, 22, 26], [-61, 33, 26], [-61, 46, 26]], firm: [15, 20], keep: 0.42, most: 0.4, weight: 1500 } },
  tass1: { on: 'head', s: { pts: [[61, 12, 26], [61, 22, 26], [61, 33, 26], [61, 46, 26]], firm: [15, 20], keep: 0.42, most: 0.4, weight: 1500 } },
  // (hands hang down their wrist's own line; the fingers come a little after it)
  hand0: { on: 'rWrist', s: { pts: [[0, 0, 0], [0, 16, 0], [0, 34, 0]], firm: [36, 20], keep: 0.6 } },
  hand1: { on: 'lWrist', s: { pts: [[0, 0, 0], [0, 16, 0], [0, 34, 0]], firm: [26, 14], keep: 0.55 } },
  // (the branch lies across the picture: x along it)
  branch: { on: 'grip', s: { pts: [-22, 0, 20, 38, 56, 76].map((x): V3 => [x * VIEW.c, 0, x * VIEW.s]), firm: [70, 30], keep: 0.42 } },
};
const LINKED = ['hump', 'ruff', 'ear0', 'ear1', 'tuft', 'fore'];
const BODYBONES = ['pelvis', 'waist', 'chest', 'neck', 'head', 'rHip', 'rKnee', 'rAnkle', 'lHip', 'lKnee', 'lAnkle'] as const;
/** The camel's own mouth: moved on the head by the scene. */
const MOUTH: Record<string, V3> = { lip0: [-6, -58, 66], lip1: [6, -58, 66], jaw: [0, 50, 20] };
export const BONES = [...BODYBONES, ...Object.keys(MOUTH), ...LINKED.flatMap((k) => CHAINS[k].s.pts.slice(1).map((_, i) => `${k}.${i}`))];
const side = (p: V3, m: number): V3 => [p[0] * m, p[1], p[2]];
const jointOf = (k: string): V3 => { const q = k.slice(1); return k in FRAME && !/^[rl](Hip|Knee|Ankle)$/.test(k) ? (FRAME as unknown as Record<string, V3>)[k] : side((FRAME as unknown as Record<string, V3>)[q[0].toLowerCase() + q.slice(1)], k[0] === 'l' ? 1 : -1); };
export const RESTS: V3[] = [...BODYBONES.map(jointOf), ...Object.values(MOUTH), ...LINKED.flatMap((k) => CHAINS[k].s.pts.slice(0, -1))];

/** A point's hold on a chain: on the link beside it, running into the next. */
function onChain(k: string, p: V3): Weights {
  const Q = CHAINS[k].s.pts, n = Q.length - 1; let best = 0, far = Infinity;
  for (let i = 0; i < n; i++) { const a = Q[i], b = Q[i + 1], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = d[0] ** 2 + d[1] ** 2 + d[2] ** 2, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1] + (p[2] - a[2]) * d[2]) / L)), q = Math.hypot(a[0] + d[0] * t - p[0], a[1] + d[1] * t - p[1], a[2] + d[2] * t - p[2]); if (q < far) { far = q; best = i + t; } }
  const i = Math.min(n - 1, Math.floor(best)), u = best - i;
  if (u < 0.5 && i > 0) return [[`${k}.${i}`, soft(u + 0.5)], [`${k}.${i - 1}`, 1 - soft(u + 0.5)]];
  return u > 0.5 && i < n - 1 ? [[`${k}.${i}`, 1 - soft(u - 0.5)], [`${k}.${i + 1}`, soft(u - 0.5)]] : [[`${k}.${i}`, 1]];
}
/** The trunk's hold: hips into waist into chest. */
const trunk = (y: number): Weights => { const c = 1 - soft((y - 84) / 56), h = soft((y - 114) / 50); return [['chest', c], ['waist', 1 - c - h], ['pelvis', h]]; };
const legs = (q: 'r' | 'l', y: number): Weights => (y < 173 ? [...trunk(y).map(([b, w]): [string, number] => [b, w * (1 - soft((y - 136) / 22))]), [`${q}Hip`, soft((y - 136) / 22) * (1 - soft((y - 164) / 18) * 0.5)], [`${q}Knee`, soft((y - 164) / 18) * 0.5]] : [[`${q}Hip`, 0.5 - soft((y - 173) / 9) * 0.5], [`${q}Knee`, 0.5 + soft((y - 173) / 9) * 0.5 - soft((y - 182) / 10)], [`${q}Ankle`, soft((y - 182) / 10)]]);

/** How deep a round body lies under a place of the picture. */
const deepLathe = (L: Lathe) => (x: number, y: number) => { const r = L.at(y), a = r.a * VIEW.c, b = r.b * VIEW.s, w = Math.hypot(a, b) || 1, x0 = VIEW.x([r.x, 0, r.z]), z0 = VIEW.z([r.x, 0, r.z]), q = Math.max(-1, Math.min(1, (x - x0) / w)), th = Math.asin(q) - Math.atan2(b, a); return z0 + VIEW.z([r.a * Math.sin(th), 0, r.b * Math.cos(th)]); };
const deepBall = (o: V3, r: [number, number, number]) => { const x0 = VIEW.x(o), z0 = VIEW.z(o); return (x: number, y: number) => z0 + r[2] * Math.sqrt(Math.max(0, 1 - ((x - x0) / r[0]) ** 2 - ((y - o[1]) / r[1]) ** 2)); };

const unwrap = (svg: string) => `<g transform="scale(${1 / K}) translate(${-OX} ${-OY})">${svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g>`;
const PAD = 2.5;
/** Where a piece really has ink (its box may count what a mask hides). */
async function inked(c: Cut): Promise<Pic> {
  const S = 1.2, O = 50, n = (200 + 2 * O) * S, im = new Image(); im.src = `data:image/svg+xml,${encodeURIComponent(c.svg.replace('<svg viewBox="0 0 200 200"', `<svg width="${n}" height="${n}" viewBox="${-O} ${-O} ${200 + 2 * O} ${200 + 2 * O}"`))}`; await im.decode();
  const cv = document.createElement('canvas'); cv.width = cv.height = n; const g = cv.getContext('2d', { willReadFrequently: true })!; g.drawImage(im, 0, 0);
  const a = new Uint32Array(g.getImageData(0, 0, n, n).data.buffer); let x0 = n, y0 = n, x1 = 0, y1 = 0;
  for (let i = 0; i < a.length; i++) if (a[i] >>> 26) { const x = i % n, y = (i / n) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
  return { svg: unwrap(c.svg), box: [(x0 / S - O - OX) / K - PAD, (y0 / S - O - OY) / K - PAD, (x1 + 1 - x0) / S / K + PAD * 2, (y1 + 1 - y0) / S / K + PAD * 2] };
}
/** A piece turned so that a line of it (from `at`, at `a` radians) runs along x from 0. */
const straight = (c: Cut, at: P2, a: number, box: Pic['box']): Pic => ({ svg: `<g transform="rotate(${(-a * 180) / Math.PI}) translate(${-at[0]} ${-at[1]})">${unwrap(c.svg)}</g>`, box });

const U = FRAME.upper, V = FRAME.fore, ARM = U + V;
const arm = (S: V3, k: number, y: number): Limb => { const x = Math.sqrt(1 - y * y) * k, go = (L: number): P3 => [S[0] + VIEW.c * x * L, S[1] + y * L, S[2] + VIEW.s * x * L]; return { s: S, e: go(U), h: go(ARM) }; };
/** A sleeve drawn straight, shaded along one side. */
function sleevePic(dy: number): Pic {
  const w = (u: number) => (u < 0 ? 25 * Math.sqrt(Math.max(0, 1 - (u / 25) ** 2)) : u < U ? 25 - 3.4 * soft(u / U) : 21.6 - 4.6 * soft((u - U) / V)), P: P2[] = [];
  for (let u = -25; u <= ARM + 6; u += u < -10 ? 1.5 : 6) P.push([u, w(u)]);
  const D = poly(soften([...P, ...P.slice(1).reverse().map(([u, q]): P2 => [u, -q])], 2));
  return { svg: mass([D], SAND, { dx: 0, dy }), box: [-28, -28, ARM + 36, 56] };
}
const TAIL = CHAINS.tail.s.pts, TAILAT = TAIL.reduce<number[]>((a, p, i) => (i ? [...a, a[i - 1] + Math.hypot(p[0] - TAIL[i - 1][0], p[1] - TAIL[i - 1][1], p[2] - TAIL[i - 1][2])] : [0]), []), TL = TAILAT[TAILAT.length - 1];
/** The tail drawn straight: a rope of cloth, three locks of wool at its end. */
function tailPic(dy: number): Pic {
  const at = (x: number, y: number): P2 => [x, y], R = Array.from({ length: 24 }, (_, i): P2 => [-6 + (i / 23) * (TL - 34), 0]), body = rope(R, R.map((_, i) => 10 - 4.2 * (i / 23)));
  const lk = (pts: P2[], w: number) => { const P = soften(pts, 9), m = P.length - 1; return rope(P, P.map((_, i) => { const t = i / m; return Math.max(0.4, w * (0.84 + 0.32 * Math.min(1, t * 2.4)) * (1 - t ** 2.3)); })); }, e = TL - 48;
  return { svg: mass([body], SAND, { dx: 0, dy: dy * 0.7 }) + mass([lk([at(e, 1), at(e + 16, 5), at(e + 32, 2), at(e + 57, -1)], 13.5), lk([at(e + 2, 3), at(e + 14, 14), at(e + 28, 17), at(e + 46, 11)], 10), lk([at(e + 1, -3), at(e + 13, -12), at(e + 25, -14), at(e + 40, -20)], 9.5)], WOOL, { dx: -3, dy }), box: [-14, -30, TL + 30, 60] };
}

export interface Drawing { parts: Part[]; bones: string[]; rests: V3[] }
/** This person's camel, drawn once and bound. */
export async function camelDrawing(f: Fig): Promise<Drawing> {
  const down = 0.5, dirs = [Math.atan2(down, -Math.sqrt(1 - down * down)), Math.atan2(down, Math.sqrt(1 - down * down))], grip = 68; // (the branch across his fist: degrees on from his hand)
  const arms: [Limb, Limb] = [arm(side(FRAME.shoulder, -1), -1, down), { ...arm(FRAME.shoulder, 1, down), hand: 'loose' }];
  const pose = (o: Partial<CamelPose> = {}) => camel(f, DEG, { cut: 'rig', still: true, xp: 'happy', arms, branch: (dirs[0] * 180) / Math.PI + grip, toes: [14, 6], lid: 0.5, look: 0, tail: 0, ...o });
  const cut = cutUp(pose({ head: { look: { smile: true } } })), P = new Map(cut.map((c) => [c.name, c])), smile = { smile: true };
  // his faces, in the order of `mood`: a smile to us; laughing; its blink; curious, up at the branch; a glance aside; down at
  // the branch in his hand; hoping; it breaks into a grin; his eyes close on it; what is left of the laugh
  const faces = [P.get('face')!, ...([{ xp: 'laugh' }, { head: { look: { ...smile, lid: 1 } } }, { xp: 'think' }, { xp: 'aside' }, { head: { gaze: [-0.8, 0.8], look: smile } }, { head: { gaze: [-1, -0.7], look: smile } }, { head: { gaze: [-1, -0.7] } }, { xp: 'relief' }, { xp: 'thanks' }] as Partial<CamelPose>[]).map((o) => cutUp(pose(o)).find((c) => c.name === 'face')!)], pics = new Map(await Promise.all([...cut, ...faces.slice(1)].map(async (c) => [c, await inked(c)] as const))), get = (k: string) => { const c = P.get(k); if (!c) throw new Error(`camel: no ${k}`); return c; };
  const make = (k: string, o: Omit<Parameters<typeof skin>[4], 'cols' | 'rows'> & { cell?: number }, c = get(k), name = k): Skin => { const pic = pics.get(c)!, q = o.cell ?? 15; return skin(name, pic, BONES, VIEW, { ...o, cols: Math.max(2, Math.round(pic.box[2] / q)), rows: Math.max(2, Math.round(pic.box[3] / q)) }); };
  const head = (): Weights => [['head', 1]], X = (m: number): V3 => [VIEW.c * m, 0, VIEW.s * m]; // (moved across the picture)
  const strip = (name: string, pic: Pic, line: string, at: number[], round: number, cols: number, rows = 2, x: Partial<Strip> = {}): Strip => ({ kind: 'strip', name, pic, line, at, round, cols, rows, ...x });

  // ---- behind him
  const tail = strip('tail', tailPic(-5), 'tail', TAILAT, 0, 46, 6, { other: tailPic(5) });
  const hump = make('hump', { deep: deepBall([0, 84, -60], [46, 58, 40]), hold: (p) => onChain('hump', [0, p[1], CHAINS.hump.s.pts[1][2]]) });
  // ---- the arms, each one cloth from the shoulder to the wool at the wrist
  const W = arms.map((l) => VIEW.at(l.h)), sleeve = (i: number) => strip(`arm${i}`, sleevePic(-6.5), `arm${i}`, [0, U, ARM], 0.42, 68, 2, { other: sleevePic(6.5) });
  const handBox: Pic['box'] = [-44, -30, 98, 60], hand = (k: string, i: number, move: Parameters<typeof bends>[1] = {}) => { const q = strip(k, straight(get(k), W[i], dirs[i], handBox), `hand${i}`, [-24, 0, 16, 34], 0, 20, 24); q.morph = bends(q, move); return q; };
  // (each finger curls under by itself, the thumb closes on them; the ones round the branch open and close)
  const finger = (i: number) => (x: number, y: number): [number, number] => {
    const d = (y + 3) / 10.5 - (i - 1), m = 1 - soft((Math.abs(d) * (i === 0 && d < 0 ? 0 : i === 2 && d > 0 ? 0.55 : 1) - 0.38) / 0.24), u = Math.max(0, x - 2) / 22; // (an outer finger to its own edge)
    return [-10 * m * u ** 1.4, 2.4 * m * u];
  };
  const thumb = (x: number, y: number): [number, number] => { const m = soft((y - 11) / 8) * soft((x + 8) / 14); return [2 * m, -7 * m]; };
  const open = (x: number, y: number): [number, number] => { const u = soft((x + 4) / 18), t = soft((-6 - y) / 8); return [6.5 * u * (1 - t) - 2 * t, ((y - 4) * 0.22 * u - 3) * (1 - t) - 5 * t]; };
  const branch = strip('branch', { svg: branchArt([0, 0], 0), box: [-26, -30, 110, 62] }, 'branch', [-22, 0, 20, 38, 56, 76], 0, 16, 4);
  // ---- the body: what is painted on it slides round it as it turns; it fills with his breath
  const body = deepLathe(BODY), fill = { by: 'breath', d: (p: V3): V3 => { const k = 0.034 * soft((p[1] - 50) / 40) * soft((172 - p[1]) / 40); return [p[0] * k, -1.6 * soft((150 - p[1]) / 90), p[2] * k * 1.5]; } };
  const torso = make('torso', { deep: body, hold: (p) => trunk(p[1]), morph: [fill, { by: 'belly', d: (p) => [0, 5 * soft((p[1] - 92) / 26) * soft((168 - p[1]) / 26) * soft((p[2] + 10) / 40), 0] }], cell: 13 });
  const thigh = [-40, 40].map((x) => deepBall([x, 158, 0], [40, 60, 36])), leg = (i: number) => make(`leg${i}`, { deep: (x, y) => mix(body(x, y), thigh[i](x, y), soft((y - 138) / 28)), hold: (p) => legs(i ? 'l' : 'r', p[1]), cell: 9 });
  const foot = (i: number) => make(`foot${i}`, { deep: deepBall([i ? 42 : -42, 200, 6], [40, 26, 26]), hold: () => [[i ? 'lAnkle' : 'rAnkle', 1]], cell: 18 });
  // (an arm's shade on him, where it lies over him)
  const near: Strip = { ...sleeve(1), name: 'arm1-shade', other: undefined, shade: { by: [-3, 7], op: 0.38, tint: [0.62, 0.27, 0.05], x: [58, 16], y: [168, 14], u: [ARM - 4, 26] } };
  // ---- the head
  const hood = deepLathe(HOOD), deepFace = (x: number, y: number) => hood(x, y) - 9;
  // (what his face does between its pictures: the mouth widens, the jaw drops, the cheeks push up under the eyes, the brows rise)
  const acts: { by: string; d: (p: V3, x: number, y: number) => V3 }[] = [
    { by: 'wide', d: (_, x, y) => X((x + 21) * 0.4 * Math.exp(-(((x + 21) / 24) ** 2) - ((y - 41) / 11) ** 2)) }, { by: 'jaw', d: (_, _x, y) => [0, 8 * soft((y - 35) / 14), 0] },
    { by: 'cheek', d: (_, _x, y) => [0, -6 * Math.exp(-(((y - 13) / 9) ** 2)), 0] }, { by: 'brow', d: (_, _x, y) => [0, -5 * (1 - soft((y + 23) / 15)) * soft((y + 42) / 10), 0] },
  ];
  const face = (c: Cut, name: string, is: number) => make('face', { deep: deepFace, hold: head, morph: [{ by: 'faceX', d: () => X(1) }, { by: 'faceY', d: () => [0, 1, 0] }, ...acts], when: { by: 'mood', is }, cell: 10 }, c, name);
  const ear = (i: number) => make(`ear${i}`, { deep: () => VIEW.z(CHAINS[`ear${i}`].s.pts[1]), hold: (p) => onChain(`ear${i}`, p), cell: 7 });
  const hang = (k: string, cell = 9) => make(k, { deep: () => VIEW.z(CHAINS[k].s.pts[2]), hold: (p) => onChain(k, p), cell });
  const tassel = (i: number): Strip => { const c = get(`tass${i}`), at = VIEW.at(CHAINS[`tass${i}`].s.pts[0]); return strip(`tass${i}`, straight(c, [at[0], 12], Math.PI / 2, [-6, -13, 48, 26]), `tass${i}`, [0, 10, 21, 34], 0, 8, 2); };
  // the camel's eyes: the ball, what looks out of it, the lid coming down over it
  const eye = (i: number): Part[] => {
    const d = i ? 1 : -1, o: P3 = [d * 45, -78, 18], ball = new Egg(o, [20, 20, 20]), deep = deepBall(o, [20.6, 20.6, 20]), c = ball.pt([d * 0.36, 0.1, 0.92]), x0 = VIEW.x(c), y0 = c[1] + 1, cx = VIEW.x(o), R = 19.7, h = 14.5;
    const edge = (x: number, lid: number) => { const s = (x - x0 + 40) / 80; return y0 - h + 2 * h * lid - 9 + 37 * s * (1 - s); };
    const look = { by: 'look', d: () => X(3.6) }, bob = { by: 'lid', d: (): V3 => [0, 2 * h, 0] }, soften = 13 * d, tuck = { by: 'tuck', d: () => X(d === (VIEW.s < 0 ? -1 : 1) ? 15 : 0) }; // (soften: its lid falls towards the outer corner)
    const lid = skin(`lid${i}`, { svg: `<rect x=".7" y=".7" width="18.6" height="20" fill="#D49A52"/>`, box: [0, 0, 20, 20] }, BONES, VIEW, { cols: 14, rows: 3, deep: (x, y) => deep(x, y), hold: head, keys: { by: 'lid', at: Array.from({ length: 14 }, (_, k) => k / 13), to: (v, a, b) => { const x = cx - R + 2 * R * a, H = Math.sqrt(Math.max(0, R * R - (x - cx) ** 2)), top = o[1] - H, low = Math.max(top, Math.min(o[1] + H, edge(x, v))); return [x, top + (low - top) * b]; } }, morph: [{ by: 'soft', d: (_, x, y) => [0, (y / 20) * soften * (x / 20 - 0.5), 0] }] });
    const lash = make(`lash${i}`, { deep, hold: head, morph: [tuck, { by: 'lash', d: bob.d }, { by: 'soft', d: (p) => [0, (soften * (VIEW.x(p) - cx)) / (2 * R), 0] }, { by: 'look', d: () => X(1.2) }], cell: 12 });
    return [make(`ball${i}`, { deep, hold: head, cell: 14 }), make(`iris${i}`, { deep, hold: head, morph: [look, tuck], cell: 14 }), lid, lash];
  };
  const lip = (i: number) => make(`lip${i}`, { deep: deepBall([i ? 18.5 : -18.5, -45, 80], [27, 19, 26]), hold: () => [[`lip${i}`, 1]], cell: 13 });
  const order = cut.map((c) => c.name), front: Record<string, () => Part[]> = {
    jaw: () => [make('jaw', { deep: deepBall([0, 57, 40], [44, 22, 34]), hold: () => [['jaw', 1]] })], tass0: () => [tassel(0)], tass1: () => [tassel(1)], tuft: () => [hang('tuft')], fore: () => [hang('fore')], ball0: () => eye(0), ball1: () => eye(1),
    bridge: () => [make('bridge', { deep: deepBall([0, -61, 44], [40, 20, 40]), hold: head, cell: 12 })], lip0: () => [lip(0)], lip1: () => [lip(1)], cleft: () => [make('cleft', { deep: () => VIEW.z([0, -45, 100]), hold: () => [['lip0', 0.5], ['lip1', 0.5]] })],
  };
  // (what shows between the hood and the wool as his head goes one way and his shoulders the other)
  const neck = skin('nape', { svg: `<ellipse cx="0" cy="54" rx="56" ry="27" fill="#7A4420"/>`, box: [-58, 25, 116, 58] }, BONES, VIEW, { cols: 4, rows: 6, deep: () => 14, hold: (p) => [['neck', 1 - soft((p[1] - 50) / 20)], ['chest', soft((p[1] - 50) / 20)]] });
  // (the inside of the hood under his chin, down to the camel's lip, and round his face)
  const x1 = VIEW.x([0, 0, 40]), hollow = skin('hollow', { svg: `<path d="M${x1 - 29},40 L${x1 + 38},47 Q${x1 + 34},68 ${x1},70 Q${x1 - 30},68 ${x1 - 34},53 Z" fill="#7A4420"/>`, box: [x1 - 42, 36, 84, 38] }, BONES, VIEW, { cols: 5, rows: 2, deep: deepBall([0, 50, 36], [42, 26, 26]), hold: head });
  const farLeg = VIEW.s < 0 ? 0 : 1;
  return {
    bones: BONES, rests: RESTS, parts: [
      tail, hump, sleeve(0), leg(farLeg), leg(1 - farLeg), foot(farLeg), torso, foot(1 - farLeg), near, sleeve(1), hand('hand1', 1, { little: finger(0), middle: finger(1), fore: finger(2), thumb }),
      make('ear0', { deep: () => VIEW.z(CHAINS.ear0.s.pts[1]), hold: (p) => onChain('ear0', p), cell: 7 }), make('crest', { deep: () => VIEW.z([0, -30, -56]), hold: (p) => [['head', 1 - soft((p[1] - 10) / 50) * 0.6], ['neck', soft((p[1] - 10) / 50) * 0.6]] }),
      neck, hollow, ...faces.map((c, i) => face(c, `face${i}`, i)),
      make('hood', { deep: hood, hold: (p) => [['head', 1 - soft((p[1] - 34) / 40) * 0.6], ['neck', soft((p[1] - 34) / 40) * 0.6]] }), ear(1),
      make('ruff', { deep: deepLathe(RUFF), hold: (p) => { const y = p[1], up = 1 - soft((y - 48) / 34); return [['neck', up], ...onChain('ruff', [0, y, 0]).map(([b, w]): [string, number] => [b, w * (1 - up)])] as Weights; }, cell: 12 }),
      ...order.filter((k) => front[k]).flatMap((k) => front[k]()),
      hand('palm', 0), branch, hand('grip', 0, { open }), hand('wool0', 0),
    ],
  };
}

// ---------- how he moves
/** A value on its way to another, with weight. */
class Spring { v = 0; constructor(public x: number, public hz: number, public z: number) {} step(to: number, dt: number) { const w = this.hz * 2 * Math.PI, n = 4, h = dt / n; for (let i = 0; i < n; i++) { this.v += (w * w * (to - this.x) - 2 * this.z * w * this.v) * h; this.x += this.v * h; } return this.x; } }
/** A track of wishes: [from when, what]. */
const wish = (t: number, first: number, ...k: [number, number][]) => { let v = first; for (const [a, b] of k) if (t >= a) v = b; return v; };
const beats = (t: number, at: number, n: number, each: number) => { const q = (t - at) / each; return q < 0 || q > n ? 0 : Math.sin(q * 2 * Math.PI) * Math.min(1, q * 2, (n - q) * 2); };

export const LOOP = 10.4;
/** When he holds the branch up, and when it says no. */
const UP = 3.5, NO = 5.95;
/** A short round body shows a turn less than a person's does. */
const LIVELY = { ...GAIN, sway: 0.8, back: 1.3 };
export class CamelMover {
  private bw: Base; private br: Base; private ch: Record<string, Chain> = {}; private was: Record<string, Mat> | null = null; now = 0; moved!: Moved; pose!: Pose;
  private s = { yaw: new Spring(7, 1.5, 0.72), late: new Spring(0, 0.9, 0.8), tilt: new Spring(0, 1.6, 0.6), nod: new Spring(0, 1.7, 0.6), lid: new Spring(0.52, 4.5, 0.95), look: new Spring(0.2, 6, 0.9), jaw: new Spring(0, 5, 0.8), lip: new Spring(0, 6, 0.6), up: new Spring(0, 2, 0.8), faceX: new Spring(0, 2.4, 0.7), twist: new Spring(0, 2.6, 0.45), aim: new Spring(0, 2.2, 0.75), soft: new Spring(0, 3, 0.9), pat: new Spring(0, 1.55, 0.72), squash: new Spring(0, 2.6, 0.42), bow: new Spring(0, 1.8, 0.6), hip: new Spring(0, 1.3, 0.75), swing: new Spring(0, 1.4, 0.6), wide: new Spring(0, 5, 0.6), jawM: new Spring(0, 6, 0.6), cheek: new Spring(0, 5, 0.7), brow: new Spring(0, 4.5, 0.5), open: new Spring(0.7, 4.5, 0.5), fingers: [0, 1, 2, 3].map((i) => new Spring(0.3, 3.4 - i * 0.35, 0.5)) };
  constructor(private wait: Clip, private reach: Clip) { this.bw = baseOf(wait, 28.8, 35.4); this.br = baseOf(reach, 0.2, 4.4); for (const k in CHAINS) this.ch[k] = new Chain(CHAINS[k].s, ['rWrist', 'lWrist', 'grip'].includes(CHAINS[k].on) ? [0, 0, 0] : jointOf(CHAINS[k].on)); }
  /** The recorded people at a moment of the scene: he waits; he holds something up, and lets it down; he waits. */
  private body(t: number): Shot {
    const W = (u: number) => shot(this.wait, u, this.bw), a = t < UP + 0.6 ? 28.9 + t * 0.9 : t < 7.6 ? 32.6 + (t - UP - 0.6) * 0.3 : 33.65 + (t - 7.6) * 0.75, b = W(a);
    const s = t > LOOP - 0.9 ? mixShot(b, W(28.9 + (t - LOOP) * 0.9), soft((t - LOOP + 0.9) / 0.9)) : b, k = soft((t - UP) / 0.8) * (1 - soft((t - 7.1) / 0.8));
    return k > 0 ? mixShot(s, shot(this.reach, 0.35 + Math.max(0, t - UP) * 0.98, this.br), k * 0.9, { r: k, l: k * 0.2 }) : s;
  }
  /** A hand is a drawing seen from its side: as its arm comes towards us it turns no thinner than a hand is, and never flips. */
  private flat(i: number, elbow: V3, p: V3[], dt: number): V3[] {
    const see = (a: V3, b: V3) => [(b[0] - a[0]) * VIEW.c + (b[2] - a[2]) * VIEW.s, b[1] - a[1]], W = p[0], z = -W[0] * VIEW.s + W[2] * VIEW.c, x = W[0] * VIEW.c + W[2] * VIEW.s, A = this.hands[i];
    const dir = [see(elbow, W), see(W, p[1]), see(p[1], p[2])].map(([a, b], k) => { const l = Math.hypot(a, b) / [V, 16, 18][k], to = Math.atan2(b, a); if (A[k] === undefined) A[k] = [to, l]; const S = A[k]; S[0] += Math.atan2(Math.sin(to - S[0]), Math.cos(to - S[0])) * Math.min(1, dt * 34 * l * l); S[1] = Math.max(0.74, Math.min(1, l + 0.12)); if (k) { const b = A[k - 1][0], d = Math.atan2(Math.sin(S[0] - b), Math.cos(S[0] - b)); S[0] = b + 0.75 * Math.tanh(d / 0.75); } return S; }); // (a wrist bends so far and no further)
    const go = (a: [number, number], k: number, u: number): [number, number] => [a[0] + Math.cos(dir[k][0]) * u * dir[k][1], a[1] + Math.sin(dir[k][0]) * u * dir[k][1]], o: [number, number] = [x, W[1]], q = go(o, 1, 16);
    return [go(o, 0, -24), o, q, go(q, 2, 18)].map(([a, b]): V3 => [a * VIEW.c - z * VIEW.s, b, a * VIEW.s + z * VIEW.c]);
  }
  private out: Mat[] = [];
  private hands: [number, number][][] = [[], []]; private tip?: [number, number];
  /** On to time `t` (seconds). */
  to(t: number) {
    if (!this.was || t < this.now) { this.was = null; for (const k in this.ch) this.ch[k].reset(); this.hands = [[], []]; this.tip = undefined; this.now = t - 3; this.step(1 / 60); while (this.now < t - 1e-6) this.step(1 / 60); }
    while (this.now < t - 1e-6) this.step(Math.min(1 / 60, t - this.now));
    return this.moved;
  }
  private step(dt: number) {
    this.now += dt; const t = ((this.now % LOOP) + LOOP) % LOOP, S = this.s, shotNow = this.body(t), first = !this.was;
    // ---- the camel's own mind: the eyes go first, then the head, then the shoulders after it
    const yaw = S.yaw.step(wish(t, 7, [UP + 0.75, -5], [NO, 26], [NO + 2.1, 9], [9.3, 7]), dt), late = S.late.step(wish(t, 0, [UP + 0.9, -4], [NO + 0.1, 11], [NO + 2.1, 2], [9.3, 0]), dt);
    const tilt = S.tilt.step(wish(t, 0, [UP + 0.8, 1], [NO, 7], [NO + 2.1, 0]), dt), nod = S.nod.step(wish(t, 0, [UP + 0.7, 1], [NO - 0.08, 11], [NO + 1.4, 6], [NO + 2.1, 0]), dt);
    const D = Math.PI / 180, turn = (R: number[], v: V3) => mul(expR(v), R);
    // (people look round further than a hood with a muzzle should: his glances stay glances)
    const look3 = logR(shotNow.R.head), most = [9, 13, 8].map((q) => q * D), calm = expR(look3.map((q, i) => most[i] * Math.tanh(q / most[i])));
    shotNow.R = { ...shotNow.R, head: turn(calm, [nod * D, yaw * D, tilt * D]), chest: turn(shotNow.R.chest, [0, late * D, tilt * 0.2 * D]), waist: turn(shotNow.R.waist, [0, late * 0.5 * D, 0]) };
    // ---- the whole of him: he sinks before he reaches, grows into it, folds over his laugh and shakes with it
    const ha = beats(t, NO + 0.45, 3, 0.4) ** 2, br = breath(t), squash = S.squash.step(wish(t, 0, [UP - 0.4, 0.055], [UP + 0.02, -0.05], [UP + 0.9, -0.012], [NO, -0.04], [NO + 0.34, 0.06], [NO + 1.75, -0.01], [NO + 2.2, 0]) + ha * 0.045, dt), bow = S.bow.step(wish(t, 0, [UP - 0.4, 3], [UP + 0.05, -5], [NO, -7], [NO + 0.36, 9], [NO + 1.8, 0]), dt);
    shotNow.dx += S.hip.step(wish(t, 0, [UP - 0.4, 0.5], [UP + 0.2, -0.45], [NO + 0.1, 0.5], [NO + 2, 0]), dt);
    shotNow.R.waist = mul(shotNow.R.waist, expR([-bow * 0.5 * D, 0, 0])); shotNow.R.chest = mul(shotNow.R.chest, expR([-bow * D, 0, 0]));
    const P0 = solve(shotNow, FRAME, LIVELY); shotNow.arm.r.sh = lift(shotNow.arm.r.sh, br + ha * 2.2); shotNow.arm.l.sh = lift(shotNow.arm.l.sh, br + ha * 2.2);
    // ---- the hand that holds the branch goes where the recorded one went, as high as the muzzle, and always clear of him
    const h0 = P0.rWrist, high = t > UP && t < 8.2 ? soft((130 - h0[10]) / 80) : 0, k = S.aim.step(high, dt), prod = beats(t, UP + 1.6, 2, 0.4) * k;
    const gx = h0[9] * VIEW.c + h0[11] * VIEW.s, gz = -h0[9] * VIEW.s + h0[11] * VIEW.c, clear = -76 - 18 * k - 44 * k * (1 - k) - 16 * soft((t - NO - 0.9) / 0.4) * (1 - soft((t - NO - 1.8) / 0.5)) + 9 * prod, d = gx - clear, hx0 = clear + (d > 0 ? 0 : d) - 2.5 * Math.exp(-Math.abs(d) / 8), hz = mix(gz, -8, k), hy0 = mix(h0[10], 6, k * k) - 5 * prod;
    // ---- the free arm goes out and back against the one that reaches; when he laughs it comes to his belly and shakes with it
    const pat = Math.max(0, S.pat.step(wish(t, 0, [NO + 0.2, 1], [NO + 2.15, 0]), dt)), bal = Math.max(0, S.swing.step(wish(t, 0, [UP + 0.02, 1], [UP + 1.4, 0.72], [NO + 0.12, 0]), dt)), q0 = P0.lWrist, belly: V3 = [12 - 2 * ha, 147 - 5 * ha, 54], away: V3 = [84, 130 - 4 * prod, -16];
    const rest: V3 = [q0[9] * VIEW.c + q0[11] * VIEW.s, q0[10], -q0[9] * VIEW.s + q0[11] * VIEW.c], put = (v: V3): V3 => [v[0] * VIEW.c - v[2] * VIEW.s, v[1], v[0] * VIEW.s + v[2] * VIEW.c], to = rest.map((v, i) => mix(mix(v, away[i], bal), belly[i], pat)) as V3; to[2] += 14 * Math.sin(Math.PI * Math.min(1, pat)); { const q = Math.sin(Math.PI * Math.min(1, bal)) * (1 - soft(pat)); to[0] += 8 * q; to[1] += 15 * q; } // (it swings: it never goes straight there)
    const P = solve(shotNow, FRAME, LIVELY, { r: [put([hx0, hy0, hz]), 1], l: [put(to), soft((pat + bal) * 1.5)] });
    this.pose = P;
    // ---- the branch in the fist: across it, seen from here
    const w = P.rWrist, hx = w[1] * VIEW.c + w[7] * VIEW.s, hy = w[4], g = (this.hands[0][1]?.[0] ?? Math.atan2(hy, hx)) + 68 * D + S.twist.step(wish(t, 0, [UP + 0.1, -58], [UP + 1.15, -22], [NO + 0.35, -40], [NO + 1.1, -98], [NO + 1.62, 0]), dt) * D, c = Math.cos(g), s = Math.sin(g), ax: V3 = [c * VIEW.c, s, c * VIEW.s], ay: V3 = [-s * VIEW.c, c, -s * VIEW.s], az: V3 = [-VIEW.s, 0, VIEW.c];
    const G = mat([0, 1, 2].flatMap((r) => [ax[r] * VIEW.c + az[r] * -VIEW.s, ay[r], ax[r] * VIEW.s + az[r] * VIEW.c]), [w[9] + w[1] * 15, w[10] + w[4] * 15, w[11] + w[7] * 15]);
    const on: Record<string, Mat> = { ...P, grip: G }, was = this.was ?? on;
    // ---- what hangs, with a little will of its own
    const swish = beats(t, 1.5, 1.5, 0.95) * 0.16 + beats(t, NO + 0.35, 1, 0.8) * 0.3, flick = (a: number) => Math.max(0, beats(t, a, 0.5, 0.3)) * 0.42;
    for (let i = 2; i < 9; i++) this.ch.tail.bend[i] = [swish * (0.5 + i * 0.07) - 0.02 * Math.sin((t / LOOP) * 6 * Math.PI - i * 0.6), 0];
    const perk = wish(t, 0, [UP + 0.55, 0.22], [NO, -0.2], [NO + 2, 0]);
    this.ch.ear1.bend[1] = [-perk + flick(2.35) + flick(2.62) + flick(NO + 0.6), 0]; this.ch.ear0.bend[1] = [perk - flick(NO + 0.75), 0];
    this.ch.hand1.bend[1] = [-0.5 * bal, 0]; this.ch.hand1.bend[2] = [0.1 * Math.sin(t * 1.9) - 0.25 * bal, 0];
    for (const k in this.ch) this.ch[k].step(this.now, was[CHAINS[k].on], on[CHAINS[k].on]);
    this.was = on;
    // ---- its mouth: it chews now and then, sniffs at the branch, blows out its lips
    const jaw = S.jaw.step(8 * (beats(t, 0.6, 3, 0.84) + beats(t, 8.5, 2, 0.84)), dt), sniff = S.lip.step(beats(t, UP + 1.45, 2, 0.5) ** 2 * 0.9 + beats(t, NO + 0.5, 2, 0.24) ** 2 * 0.6, dt), H = P.head;
    const local = (k: string, o: V3, r: V3) => mat(mul([...H.slice(0, 9)], expR(r)), place(H, FRAME.head, [MOUTH[k][0] + o[0], MOUTH[k][1] + o[1], MOUTH[k][2] + o[2]]));
    const mouth = [local('lip0', [jaw * 0.4, -jaw * 0.28 - sniff * 4.5, sniff * 2], [-sniff * 0.08, 0, jaw * 0.011]), local('lip1', [jaw * 0.4, jaw * 0.28 - sniff * 4.5, sniff * 2], [-sniff * 0.08, 0, jaw * 0.011]), local('jaw', [-jaw * 0.9, Math.abs(jaw) * 0.4 + sniff * 2, 0], [0, 0, -jaw * 0.008])];
    const lid = Math.max(0, Math.min(1, S.lid.step(wish(t, 0.52, [2.9, 0.98], [3.02, 0.5], [UP + 0.6, 0.42], [UP + 1.4, 0.97], [NO + 0.35, 0.66], [NO + 2.2, 0.52], [9.2, 0.98], [9.32, 0.52]), dt))), look = S.look.step(wish(t, 0.2, [1, 0.9], [2.4, 0], [UP + 0.55, -0.8], [NO - 0.1, 1.6], [NO + 2.2, 0.3]), dt);
    // ---- his own face: it changes under a blink, and what comes next has already begun in it
    const blink = [1.5, 2.3, UP - 0.62, 9.4].some((b) => Math.abs(t - b) < 0.055), mood = blink ? 2 : wish(t, 0, [1.5, 4], [2.3, 0], [UP - 0.62, 5], [UP + 0.16, 3], [UP + 1.5, 6], [NO + 0.1, 7], [NO + 0.3, 8], [NO + 0.42, 1], [NO + 1.72, 9], [NO + 2.12, 2], [NO + 2.2, 0]);
    const wide = S.wide.step(wish(t, 0, [UP + 0.1, -0.3], [UP + 1.36, 0.25], [NO + 0.02, 0.6], [NO + 0.1, 0], [NO + 0.3, 0.35], [NO + 1.6, 0], [NO + 1.72, 0.5], [NO + 2.2, 0]) + ha * 0.4, dt), drop = S.jawM.step(wish(t, 0, [NO + 0.1, -0.2], [NO + 0.24, 0.5], [NO + 0.42, 0.25], [NO + 1.55, -0.3], [NO + 1.72, 0]) + ha * 0.5, dt);
    const cheek = S.cheek.step(wish(t, 0, [UP + 1.36, 0.3], [NO + 0.02, 0.8], [NO + 0.42, 0], [NO + 2.2, 0.5], [NO + 3, 0]), dt), brow = S.brow.step(wish(t, 0, [UP - 0.62, 0.2], [UP + 0.1, 0.75], [UP + 1.5, 0.5], [NO - 0.06, 1], [NO + 0.3, 0.3], [NO + 2.2, 0]), dt);
    // ---- his fingers: loose round the branch, closed before he lifts it; the free hand's curl one after the other
    const open = S.open.step(wish(t, 0.7, [UP - 0.5, -0.35], [UP, 0], [NO + 0.4, 0.25], [NO + 1.3, 0.7]), dt), F = S.fingers.map((q, i) => q.step(wish(t, 0.35, [1.2 + i * 0.07, 0.7], [2.1 + i * 0.07, 0.25], [UP - 0.3 + i * 0.05, -0.25], [NO + 0.2 + i * 0.05, 0.1], [NO + 2.1 + i * 0.09, 0.8], [NO + 2.9 + i * 0.08, 0.35], [9.1 + i * 0.07, 0.6], [9.8 + i * 0.07, 0.35]) + ha * 0.25, dt));
    const p: Params = { breath: br, lid, lash: lid - 0.5, look, soft: S.soft.step(wish(t, 0, [UP + 0.5, 1], [NO - 0.2, 0]), dt), mood, wide, jaw: drop, cheek, brow, open, little: F[0], middle: F[1], fore: F[2], thumb: Math.max(0, F[3]), belly: ha - squash * 3, faceX: S.faceX.step(wish(t, 0, [UP + 0.3, -2.5], [NO + 0.3, 1.5], [8, 0]), dt), faceY: -2.2 * ha };
    // (as its head turns away, the far eye goes in behind the bridge of its nose)
    p.tuck = 1 - soft((Math.atan2(H[2] * VIEW.c + H[8] * VIEW.s, H[8] * VIEW.c - H[2] * VIEW.s) / D + 53) / 9);
    const bones = [...BODYBONES.map((k) => P[k]), ...mouth, ...LINKED.flatMap((k) => this.ch[k].m)];
    const V3at = (m: Mat): V3 => [m[9], m[10], m[11]];
    const lines: Record<string, V3[]> = { arm0: [V3at(P.rShoulder), V3at(P.rElbow), V3at(P.rWrist)], arm1: [V3at(P.lShoulder), V3at(P.lElbow), V3at(P.lWrist)], hand0: this.flat(0, V3at(P.rElbow), this.ch.hand0.p, dt), hand1: this.flat(1, V3at(P.lElbow), this.ch.hand1.p, dt) };
    for (const k of ['tail', 'branch', 'tass0', 'tass1']) lines[k] = this.ch[k].p;
    // (the wool at the tail's end is one tuft: it swings, it does not bend)
    { const T = lines.tail, a = T[6], b = T[8], L = TAILAT[8] - TAILAT[6], dx = (b[0] - a[0]) * VIEW.c + (b[2] - a[2]) * VIEW.s, dy = b[1] - a[1], l = Math.hypot(dx, dy) / L, to = Math.atan2(dy, dx), S = (this.tip ??= [to, l]);
      S[0] += Math.atan2(Math.sin(to - S[0]), Math.cos(to - S[0])) * Math.min(1, dt * 40 * l * l); S[1] = Math.max(0.8, Math.min(1, l + 0.1));
      lines.tail = T.map((q, i): V3 => { if (i < 7) return q; const u = (TAILAT[i] - TAILAT[6]) * S[1], x = Math.cos(S[0]) * u; return [a[0] + x * VIEW.c, a[1] + Math.sin(S[0]) * u, a[2] + x * VIEW.s]; }); }
    // (pressed down over his feet he widens, stretched he narrows: he never gains or loses any of himself)
    const tall = 1 - squash, w1 = 1 + squash * 0.7, ox = P.pelvis[9] * 0.5, oz = P.pelvis[11] * 0.5, press = (q: V3): V3 => [ox + (q[0] - ox) * w1, FRAME.ground + (q[1] - FRAME.ground) * tall, oz + (q[2] - oz) * w1];
    bones.forEach((m, i) => { const o = (this.out[i] ??= new Float64Array(12)), q = press([m[9], m[10], m[11]]); for (let j = 0; j < 9; j++) o[j] = m[j] * (j > 2 && j < 6 ? tall : w1); o[9] = q[0]; o[10] = q[1]; o[11] = q[2]; });
    for (const l in lines) lines[l] = lines[l].map(press);
    this.moved = { bones: this.out, lines, p }; if (first) return;
  }
}
/** Chest filling, a short hold, a slower way out. */
const breath = (t: number) => { const p = (t % 2.6) / 2.6; return p < 0.38 ? soft(p / 0.38) : p < 0.46 ? 1 : p < 0.94 ? 1 - soft((p - 0.46) / 0.48) : 0; };
const lift = (v: V3, k: number): V3 => [v[0], v[1] - 0.016 * k, v[2]];
const mul = (A: ArrayLike<number>, B: ArrayLike<number>) => { const o = new Array<number>(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]; return o; };
