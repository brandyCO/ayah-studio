// The camel suit on bones: the approved picture itself (camelSuit.ts, SUIT_STANCE) taken apart into what moves by itself,
// each piece bound where it was drawn, so at rest it is that picture and nothing else. The bones live in the picture's own
// space (x right, y down, z towards us), so a pose is made the way an animator draws one: as it is seen.
// The head is drawn twice, turned aside and nearly facing us; a big turn changes from one drawing to the other while it is
// fastest, the way it is done by hand, and neither is ever bent far.
import { Egg, Lathe, View, mass, poly, soften, type P2, type P3 } from '../costume3d';
import { BALL, HEM, HOOD, HUMP, LOOKS, SAND, SUIT_STANCE, TORSO, camelSuit, hoodOf, type SuitPose } from './camelSuit';
import type { Fig, Xp } from './common';
import type { Acting } from './suitFace';
import { expR, mat, type Mat, type V3 } from '../rig/skeleton';
import type { ChainSpec } from '../rig/chain';
import { skin, type Part, type Pic, type Skin, type Strip, type Weights } from '../rig/mesh';

const H = SUIT_STANCE.pose, TURN = SUIT_STANCE.deg + H.head!.turn!;
export const VIEW = new View(SUIT_STANCE.deg, H.post);
/** The two drawings of the head, and the turn (from the first) where one gives way to the other. */
export const HEADS = [new View(TURN), new View(TURN + 32)], SWAP = 15;
const at = (v: View, p: P3): V3 => { const [x, y] = v.at(p); return [x, y, v.z(p)]; }, flat = (p: V3): V3 => [p[0], p[1], 0];
const soft = (t: number) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); }, mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Where every joint is in the picture. The head's own is in its drawing, before it is tilted and set on the body. */
const spine = (y: number) => flat(at(VIEW, [0, y, 0])), leg = (i: number, j: number) => flat(at(VIEW, H.legs[i][j]));
/** A sleeve's joints in the picture: shoulder, elbow, wrist (its hand is `reach` further on). */
const sleeveOf = (i: number): V3[] => { const { s, e, h } = H.arms[i], l = Math.hypot(h[0] - e[0], h[1] - e[1], h[2] - e[2]), k = 1 - 15 / l; return [s, e, [0, 1, 2].map((j) => e[j] + (h[j] - e[j]) * k) as P3].map((p) => flat(at(VIEW, p))); };
export const ARMS = [sleeveOf(0), sleeveOf(1)], REST = {
  pelvis: spine(146), waist: spine(126), chest: spine(100), neck: spine(66), head: [0, 56, 0] as V3, seat: [H.head!.x! + VIEW.stand(56)[0] * VIEW.c, 56, 0] as V3, tilt: H.head!.tilt!,
  hip: [leg(0, 0), leg(1, 0)], knee: [leg(0, 1), leg(1, 1)], ankle: [leg(0, 2), leg(1, 2)],
  // (the ball of the foot: what it turns about; which way it points)
  toe: [0, 1].map((i): V3 => { const a = H.legs[i][2], y = ((i ? 1 : -1) * H.feet![i].yaw * Math.PI) / 180; return at(VIEW, [a[0] + Math.sin(y) * BALL, 214, a[2] + Math.cos(y) * BALL]); }),
  way: [0, 1].map((i): V3 => { const y = ((i ? 1 : -1) * H.feet![i].yaw * Math.PI) / 180, p: P3 = [Math.sin(y), 0, Math.cos(y)]; return [VIEW.x(p), 0, VIEW.z(p)]; }),
};

/** What hangs, on its bone, its joints as drawn. */
const inHead = (...p: P3[]) => p.map((q) => at(HEADS[0], q)), inBody = (...p: P3[]) => p.map((q) => at(VIEW, q));
/** (what swings only across the picture: never towards us, where it would grow short and fold) */
const across = (q: V3[]) => q.map(flat);
const grip = ((): V3 => { const [, e, w] = ARMS[0], a = Math.atan2(w[1] - e[1], w[0] - e[0]); return [w[0] + Math.cos(a) * 23, w[1] + Math.sin(a) * 23, 0]; })(), stem = (u: number): V3 => { const r = (H.branch! * Math.PI) / 180, w = -0.0028 * u * u; return [grip[0] + u * Math.cos(r) - w * Math.sin(r), grip[1] + u * Math.sin(r) + w * Math.cos(r), 0]; };
export const CHAINS: Record<string, { on: string; s: ChainSpec }> = {
  tail: { on: 'pelvis', s: { pts: across(inBody([0, 138, -34], [0, 155, -50], [0, 169, -72], [0, 178, -97], [0, 175, -124], [0, 163, -147], [0, 145, -158], [0, 124, -152])), firm: [26, 16], keep: 0.6, most: 0.3 } },
  hump: { on: 'chest', s: { pts: inBody([0, 112, -58], [0, 84, -78], [0, 52, -88], [0, 22, -92]), firm: [27, 16], keep: 0.26, most: 0.2 } },
  // (the tassels round its cloth swing as one: this is how far)
  fringe: { on: 'hump.1', s: { pts: across(inBody([14, 88, -84], [14, 106, -84])), firm: [15, 15], keep: 0.2, most: 0.7, weight: 900 } },
  wool: { on: 'chest', s: { pts: inBody([0, 54, 0], [0, 78, 0], [0, 106, 0]), firm: [34, 21], keep: 0.34, most: 0.16 } },
  ear0: { on: 'head', s: { pts: inHead([-46, -81, -24], [-58, -87, -25], [-74, -94, -26], [-94, -103, -28]), firm: [36, 24], keep: 0.32, most: 0.35 } },
  ear1: { on: 'head', s: { pts: inHead([46, -81, -24], [58, -87, -25], [74, -94, -26], [94, -103, -28]), firm: [36, 24], keep: 0.32, most: 0.35 } },
  tuft: { on: 'head', s: { pts: inHead([10, -92, -12], [18, -110, -14], [33, -124, -14], [58, -124, -11]), firm: [36, 25], keep: 0.38, most: 0.18 } },
  fore: { on: 'head', s: { pts: inHead([10, -92, -2], [2, -103, 16], [-14, -104, 35], [-42, -90, 44]), firm: [34, 20], keep: 0.36, most: 0.22 } },
  tass0: { on: 'head', s: { pts: inHead(...[8, 19, 31, 45].map((y) => { const p = HOOD.pt(-72.5, 8, 3); return [p[0], y, p[2]] as P3; })), firm: [16, 34], keep: 0.36, most: 0.34, weight: 1500 } },
  tass1: { on: 'head', s: { pts: inHead(...[8, 19, 31, 45].map((y) => { const p = HOOD.pt(72.5, 8, 3); return [p[0], y, p[2]] as P3; })), firm: [16, 34], keep: 0.36, most: 0.34, weight: 1500 } },
  branch: { on: 'hand0', s: { pts: [-22, 0, 20, 38, 56, 80].map(stem), firm: [64, 34], keep: 0.36, most: 0.2 } },
};
/** The camel's own mouth, moved on its head: its two upper lips, the lower one. */
export const MOUTH: Record<string, V3> = { lip0: at(HEADS[0], [-10, -62, 84]), lip1: at(HEADS[0], [10, -62, 84]), jaw: at(HEADS[0], [0, 52, 20]) };
const LINKS = Object.keys(CHAINS).flatMap((k) => CHAINS[k].s.pts.slice(1).map((_, i) => `${k}.${i}`));
export const BONES = ['pelvis', 'waist', 'chest', 'neck', 'head', 'hip0', 'knee0', 'foot0', 'hip1', 'knee1', 'foot1', 'fore0', 'hand0', 'fore1', 'hand1', 'floor', 'sole0', 'sole1', 'ball0', 'ball1', 'cuff0', 'cuff1', ...Object.keys(MOUTH), ...LINKS];
const floorAt = (i: number): V3 => [REST.ankle[i][0] + 2, 215, 0];
/** Each bone's joint where the pieces were drawn. */
export const RESTS: Record<string, V3> = {
  pelvis: REST.pelvis, waist: REST.waist, chest: REST.chest, neck: REST.neck, head: REST.head, hip0: REST.hip[0], knee0: REST.knee[0], foot0: REST.toe[0], hip1: REST.hip[1], knee1: REST.knee[1], foot1: REST.toe[1],
  fore0: ARMS[0][2], hand0: ARMS[0][2], fore1: ARMS[1][2], hand1: ARMS[1][2], floor: [REST.pelvis[0], 216, 0], sole0: floorAt(0), sole1: floorAt(1), ball0: REST.toe[0], ball1: REST.toe[1], cuff0: REST.ankle[0], cuff1: REST.ankle[1], ...MOUTH,
  ...Object.fromEntries(Object.keys(CHAINS).flatMap((k) => CHAINS[k].s.pts.slice(0, -1).map((p, i) => [`${k}.${i}`, p]))),
};
/** Where a chain's bone has its joint. */
export const homeOf = (k: string): V3 => RESTS[CHAINS[k].on];

/** A chain's middle line as a smooth curve, and how far along its links each place on it is. */
const curves: Record<string, [number, number, number][]> = {};
function curve(k: string) {
  if (curves[k]) return curves[k];
  const Q = CHAINS[k].s.pts, n = Q.length - 1, C: [number, number, number][] = [], at = (i: number, j: 0 | 1) => (i < 0 ? 2 * Q[0][j] - Q[1][j] : i > n ? 2 * Q[n][j] - Q[n - 1][j] : Q[i][j]);
  for (let i = 0; i < n; i++) for (let m = 0; m < 24; m++) {
    const t = m / 24, c = (j: 0 | 1) => { const [p, q, r, s] = [at(i - 1, j), at(i, j), at(i + 1, j), at(i + 2, j)]; return q + (t * (r - p + t * (2 * p - 5 * q + 4 * r - s + t * (3 * q - p - 3 * r + s)))) / 2; };
    C.push([c(0), c(1), i + t]);
  }
  C.push([Q[n][0], Q[n][1], n]); return (curves[k] = C);
}
/** What a point on a chain is held by: the three links round it, their shares running over into each other like a spline, so
 *  a bend spread over the links stays one smooth line and never shows where a link ends. */
function onChain(k: string, p: V3): Weights {
  const C = curve(k), n = CHAINS[k].s.pts.length - 1; let best = 0, far = Infinity;
  for (let i = 0; i < C.length - 1; i++) { const [ax, ay, a] = C[i], [bx, by, b] = C[i + 1], dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / (dx * dx + dy * dy || 1))), q = Math.hypot(ax + dx * t - p[0], ay + dy * t - p[1]); if (q < far) { far = q; best = a + (b - a) * t; } }
  const j = Math.max(0, Math.min(n - 1, Math.floor(best))), d = best - 0.5 - j, W: Record<number, number> = {};
  for (const [i, w] of [[j - 1, (0.5 - d) ** 2 / 2], [j, 0.75 - d * d], [j + 1, (0.5 + d) ** 2 / 2]]) { const q = Math.max(0, Math.min(n - 1, i)); W[q] = (W[q] ?? 0) + w; }
  return Object.entries(W).sort((x, y) => y[1] - x[1]).map(([i, w]) => [`${k}.${i}`, w]);
}
/** The trunk's hold: hips into waist into chest. */
const trunk = (y: number): Weights => { const c = 1 - soft((y - 78) / 46), h = soft((y - 112) / 38); return [['chest', c * (1 - h)], ['waist', (1 - c) * (1 - h)], ['pelvis', h]]; };
/** A leg's: out of the hips into the thigh, the shin. */
const legHold = (i: number, x: number, y: number): Weights => {
  const [h, k] = [REST.hip[i], REST.knee[i]], edge = i ? soft((x - h[0] + 34 - Math.max(0, 152 - y) * 1.6) / 22) : 1, into = soft((y - 134) / 26) * edge, shin = soft((y - k[1] + 11) / 22);
  return [...trunk(y).map(([b, w]): [string, number] => [b, w * (1 - into)]), [`hip${i}`, into * (1 - shin)], [`knee${i}`, into * shin]];
};

/** How far towards us a round body is under a place of the picture: an oval of half width `a` and half depth `b`. */
const front = (v: View, a: number, b: number, x: number) => { const A = a * v.c, B = b * v.s, w = Math.hypot(A, B) || 1, th = Math.asin(Math.max(-1, Math.min(1, x / w))) - Math.atan2(B, A); return v.z([a * Math.sin(th), 0, b * Math.cos(th)]); };
const deepLathe = (L: Lathe, v: View, k = 1) => (x: number, y: number) => { const r = L.at(y), o: P3 = [r.x, y, r.z]; return v.z(o) + front(v, r.a, r.b, (x - v.at(o)[0]) * k); };
const deepEgg = (o: P3, r: P3, v: View) => (x: number, y: number) => { const k = Math.sqrt(Math.max(0.04, 1 - ((y - o[1]) / r[1]) ** 2)); return v.z(o) + front(v, r[0] * k, r[2] * k, x - v.at(o)[0]); };

const S = 1.2, X0 = -210, Y0 = -190, BW = 440, BH = 430, PAD = 2;
let sheet: CanvasRenderingContext2D | undefined;
/** A drawing with the box it really fills. */
async function inked(svg: string): Promise<Pic | null> {
  if (!svg) return null;
  const W = BW * S, Hh = BH * S, im = new Image(); im.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${X0} ${Y0} ${BW} ${BH}" width="${W}" height="${Hh}">${svg}</svg>`)}`; await im.decode();
  if (!sheet) { const cv = document.createElement('canvas'); cv.width = W; cv.height = Hh; sheet = cv.getContext('2d', { willReadFrequently: true })!; }
  sheet.clearRect(0, 0, W, Hh); sheet.drawImage(im, 0, 0);
  const a = new Uint32Array(sheet.getImageData(0, 0, W, Hh).data.buffer); let x0 = W, y0 = Hh, x1 = -1, y1 = 0;
  for (let i = 0; i < a.length; i++) if (a[i] >>> 26) { const x = i % W, y = (i / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
  return x1 < 0 ? null : { svg, box: [x0 / S + X0 - PAD, y0 / S + Y0 - PAD, (x1 + 1 - x0) / S + PAD * 2, (y1 + 1 - y0) / S + PAD * 2] };
}
/** A sleeve as six even bands, lit along one side (../rig/mesh lays them as wide as they should be): `U` to its elbow, `V` on to the cuff. */
const U = 60, V = 48, ARM: Pic['box'] = [-17.5, -24, U + V + 21.5, 48];
const wide = (u: number) => (u < 0 ? 17.5 * Math.sqrt(Math.max(0, 1 - (u / 17.5) ** 2)) : u < U ? mix(17.5, 14, u / U) : mix(14, 12, (u - U) / V));
function sleevePic(lit: number): Pic {
  const row = (y: number, h: number, c: string, x = '') => `<rect x="-20" y="${y}" width="${U + V + 30}" height="${h}" fill="${c}"${x}/>`;
  return { svg: row(-16, 32, SAND.c) + row(lit > 0 ? -16 : 8, 8, SAND.hi!) + row(lit > 0 ? 8 : -16, 8, SAND.sh, ` fill-opacity="${SAND.op}"`), box: ARM };
}

/** One face of his: its drawing of the head, what it does, where it looks. */
export interface Face { head: 0 | 1; xp: Xp; gaze?: [number, number]; lid?: number; act?: Acting }
export interface Drawing { parts: Part[]; bones: string[]; rests: V3[] }

/** This person's camel, drawn once and bound. `faces`: every face the scene uses, in the order of its param `mood`. */
export async function camelSuitDrawing(f: Fig, faces: Face[]): Promise<Drawing> {
  const body: Record<string, string> = {}, heads: Record<string, string>[] = [{}, {}], pose = (o: Partial<SuitPose>): SuitPose => ({ ...H, ground: false, ...o });
  camelSuit(f, SUIT_STANCE.deg, pose({ rig: body }));
  HEADS.forEach((v, i) => hoodOf(f, v, pose({ rig: heads[i], xp: 'happy' })));
  const G = new View(0), made = new Map<string, Pic | null>(), pic = async (key: string, svg: string | undefined) => made.set(key, await inked(svg ?? ''));
  for (const k in body) await pic(k, body[k]);
  for (const i of [0, 1]) for (const k in heads[i]) if (k !== 'face') await pic(`${k}@${i}`, heads[i][k]);
  for (const [j, q] of faces.entries()) { const rig: Record<string, string> = {}; hoodOf(f, HEADS[q.head], pose({ rig, xp: q.xp, head: { gaze: q.gaze, look: q.lid === undefined ? undefined : { lid: q.lid } }, act: q.act })); await pic(`face${j}`, rig.face); }
  type Opt = Omit<Parameters<typeof skin>[4], 'cols' | 'rows'> & { cell?: number };
  const make = (key: string, view: View, o: Opt): Skin[] => { const p = made.get(key); if (!p) return []; const c = o.cell ?? 14; return [skin(key, p, BONES, view, { ...o, cols: Math.max(2, Math.round(p.box[2] / c)), rows: Math.max(2, Math.round(p.box[3] / c)) })]; };
  const rigid = (b: string) => (): Weights => [[b, 1]], none = () => 0, X = (m: number): V3 => [m, 0, 0];
  const strip = (name: string, p: Pic, line: string, at: number[], round: number, cols: number, x: Partial<Strip> = {}): Strip => ({ kind: 'strip', name, pic: p, line, at, round, cols, rows: 2, ...x });

  // ---- the body, in the picture's own space
  const trunkDeep = deepLathe(TORSO, VIEW), nearLeg = deepEgg([24, 160, 4], [34, 60, 30], VIEW), fill = { by: 'breath', d: (p: V3): V3 => { const k = 0.03 * soft((p[1] - 50) / 34) * soft((158 - p[1]) / 34); return [(p[0] - REST.waist[0]) * k, -1.4 * soft((140 - p[1]) / 80), p[2] * k]; } };
  const [far, near] = [0, 1].map((i) => strip(`arm${i}`, sleevePic(1), `arm${i}`, [0, U, U + V], 0.42, 56, { rows: 6, other: sleevePic(-1), wide: Float32Array.from({ length: 57 }, (_, k) => wide(ARM[0] + (ARM[2] * k) / 56)), band: [2.1, 7.6] }));
  const floor = (name: string, bone: string, [cx, cy]: V3, rx: number, ry: number, op: number): Skin => skin(name, { svg: `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#16243F" fill-opacity="${op}"/>`, box: [cx - rx - 1, cy - ry - 1, rx * 2 + 2, ry * 2 + 2] }, BONES, G, { cols: 1, rows: 1, deep: none, hold: rigid(bone) });
  const foot = (key: string, i: number) => make(key, G, { deep: deepEgg([H.legs[i][2][0], 200, H.legs[i][2][2] + 10], [30, 30, 34], VIEW), hold: (p) => { const w = REST.way[i], b = REST.toe[i], k = soft(((p[0] - b[0]) * w[0] + (p[2] - b[2]) * w[2] + 7) / 13); return [[`foot${i}`, 1 - k], [`ball${i}`, k]]; }, cell: 5 });
  const hand = (key: string, bone: string, is?: number) => make(key, G, { deep: none, hold: rigid(bone), cell: 40, when: is === undefined ? undefined : { by: 'hand', is } });
  const chain = (key: string, k = key, cell = 7) => make(key, G, { deep: none, hold: (p) => onChain(k, p), cell });
  // (the hump, and how low the cloth's hem is at a place across it: its tassels hang from there)
  const humpDeep = deepEgg([0, 66, -84], [46, 56, 50], VIEW), onHump = (p: V3): Weights => { const k = soft((118 - p[1]) / 60); return [['waist', 0.5 * (1 - k)], ['chest', 0.5 * (1 - k)], ...onChain('hump', p).map(([b, w]): [string, number] => [b, w * k])]; };
  const hems = Array.from({ length: 61 }, (_, i): P2 => { const t = ((i * 3 - 90 - VIEW.deg) * Math.PI) / 180, p = VIEW.at(HUMP.pt([Math.cos(HEM) * Math.sin(t), -Math.sin(HEM), Math.cos(HEM) * Math.cos(t)], 1.03)); return [p[0], p[1] - 3]; }), hem = (x: number) => hems.reduce((a, b) => (Math.abs(b[0] - x) < Math.abs(a[0] - x) ? b : a))[1];
  const parts: Part[] = [
    floor('floor', 'floor', [9, 217, 0], 84, 10, 0.13), floor('sole0', 'sole0', floorAt(0), 32, 6, 0.25), floor('sole1', 'sole1', floorAt(1), 32, 6, 0.25),
    ...make('tail', G, { deep: none, hold: (p) => { const q = onChain('tail', p), tip = q.filter(([b]) => +b.slice(5) > 4).reduce((a, [, w]) => a + w, 0); return tip ? [...q.filter(([b]) => +b.slice(5) < 5), ['tail.5', tip]] : q; }, cell: 7 }), ...make('hump', G, { deep: humpDeep, hold: onHump }), ...make('fringe', G, { deep: humpDeep, hold: (p) => onHump([p[0], Math.min(p[1], hem(p[0])), p[2]]), morph: [{ by: 'fringe', d: (_, x, y) => { const q = Math.max(0, y - hem(x)); return [-q * (0.75 + 0.25 * Math.sin(x * 0.21)), -q * 0.12, 0]; } }], cell: 5 }), ...make('cloth', G, { deep: humpDeep, hold: onHump, cell: 9 }),
    ...hand('palm', 'hand0'), ...chain('branch', 'branch', 12), ...hand('grip', 'hand0'), far, ...hand('wool0', 'fore0'),
    ...make('legFar', G, { deep: none, hold: (p) => legHold(0, p[0], p[1]), cell: 7 }), ...foot('footFar', 0), ...make('wrapFar', G, { deep: none, hold: rigid('cuff0'), cell: 40 }),
    ...make('body', G, { deep: (x, y) => mix(trunkDeep(x, y), nearLeg(x, y), soft((y - 134) / 26)), hold: (p) => (p[1] < 134 ? trunk(p[1]) : legHold(1, p[0], p[1])), morph: [fill], cell: 6.5 }), ...foot('footNear', 1), ...make('wrapNear', G, { deep: none, hold: rigid('cuff1'), cell: 40 }),
    ...['rest', 'ease', 'loose', 'half', 'open'].flatMap((k, i) => hand(k, 'hand1', i)), near, ...hand('wool1', 'fore1'),
    ...make('collar', G, { deep: deepLathe(TORSO, VIEW), hold: (p) => { const up = 1 - soft((p[1] - 52) / 34); return [['neck', up], ...onChain('wool', p).map(([b, w]): [string, number] => [b, w * (1 - up)])]; }, cell: 10 }),
  ];

  // ---- the head, twice
  for (const s of [0, 1]) {
    const v = HEADS[s], back = new View((s ? 32 : 0)), when = { by: 'head', is: s }, head = rigid('head'), hood = deepLathe(HOOD, v, 0.86), M = (key: string, o: Opt, name = `${key}@${s}`) => make(name, back, { when, ...o }), hang = (k: string, z: number) => M(k, { deep: () => z, hold: (p) => onChain(k, p), cell: 7 });
    // (what his face does between two of its drawings: the mouth widens, the jaw drops, the cheeks push up, the brows rise)
    const cx = s ? -4 : -13, acts = [
      { by: 'faceX', d: () => X(1) }, { by: 'faceY', d: (): V3 => [0, 1, 0] }, { by: 'wide', d: (_: V3, x: number, y: number) => X((x - cx) * 0.4 * Math.exp(-(((x - cx) / 24) ** 2) - ((y - 43) / 11) ** 2)) }, { by: 'chin', d: (_: V3, _x: number, y: number): V3 => [0, 7 * soft((y - 37) / 14), 0] },
      { by: 'cheek', d: (_: V3, _x: number, y: number): V3 => [0, -6 * Math.exp(-(((y - 15) / 9) ** 2)), 0] }, { by: 'brow', d: (_: V3, _x: number, y: number): V3 => [0, -5 * (1 - soft((y + 21) / 15)) * soft((y + 40) / 10), 0] },
    ];
    const eye = (i: number): Part[] => {
      const d = i ? 1 : -1, o: P3 = [d * 53, -88, 22], R = 22.6, deep = deepEgg(o, [23, 23, 23], v), ox = v.x(o), ball = new Egg(o, [23, 23, 23]), dir: P3 = [d * 0.36, 0.12, 0.92], fc = ball.face(dir, v), c = ball.pt(dir), k = Math.max(0, fc), x0 = v.x(c), y0 = c[1] + 1, h = 16.5, dr = d * 5 * k * 2.4;
      const edge = (x: number, lid: number) => { const q = (x - x0 + 44) / 88, a = y0 - h + 2 * h * lid - 9; return (1 - q) ** 2 * (a - dr) + 2 * q * (1 - q) * (a + 18.5) + q * q * (a + dr); };
      const lid = fc > -0.3 ? [skin(`lid${i}@${s}`, { svg: '<rect x="-1" y="-1" width="22" height="22" fill="#DDA25C"/><rect x="-1" y="-1" width="9" height="22" fill="#F4C077"/>', box: [0, 0, 20, 20] }, BONES, back, { cols: 14, rows: 3, deep, hold: head, when, keys: { by: 'lid', at: Array.from({ length: 14 }, (_, j) => j / 13), to: (q, a, b) => { const x = ox - R + 2 * R * a, Y = Math.sqrt(Math.max(0, R * R - (x - ox) ** 2)), top = o[1] - Y, low = Math.max(top, Math.min(o[1] + Y, edge(x, q))); return [x, top + (low - top) * b]; } } })] : [];
      return [...M(`ball${i}`, { deep, hold: head, cell: 14 }), ...LOOKS.flatMap((_, j) => M(`look${i}${j}`, { deep, hold: head, cell: 12, when: { by: `look${s}`, is: j } })), ...lid, ...M(`rim${i}`, { deep, hold: head, morph: [{ by: 'rim', d: () => [0, 2 * h, 0] }], cell: 12 })];
    };
    const lipHold = (p: V3): Weights => { const u = soft((p[0] - (MOUTH.lip0[0] + MOUTH.lip1[0]) / 2 + 9) / 18); return [['lip0', 1 - u], ['lip1', u]]; };
    const order: [number, () => Part[]][] = [[v.z([0, 0, 0]), () => hang('tuft', v.z([20, 0, -12]))], [v.z([-53, 0, 22]), () => eye(0)], [v.z([53, 0, 22]), () => eye(1)], [v.z([0, 0, 50]) + 40, () => [...M('bridge', { deep: deepEgg([0, -72, 56], [37, 24, 56], v), hold: head, cell: 11 }), ...M('lips', { deep: deepEgg([0, -51, 106], [48, 24, 34], v), hold: lipHold, cell: 10 })]], [v.z([0, 0, 60]) + 42, () => hang('fore', v.z([-10, 0, 24]))]];
    const ear = (i: number) => hang(`ear${i}`, v.z([i ? 70 : -70, 0, -26])), behind = [0, 1].filter((i) => v.z([i ? 70 : -70, 0, -26]) < -6);
    parts.push(...M('crest', { deep: () => v.z([0, 0, -52]), hold: (p) => { const k = soft((p[1] + 10) / 60) * 0.5; return [['head', 1 - k], ['neck', k]]; } }), ...behind.flatMap(ear),
      // (the cloth behind the opening: a turn never looks past it)
      ...M('well', { deep: () => 8, hold: head }), ...faces.flatMap((q, j) => (q.head === s ? M('', { deep: (x, y) => hood(x, y) - 14, hold: head, morph: acts, when: { by: 'mood', is: j }, cell: 9 }, `face${j}`) : [])),
      ...M('hood', { deep: hood, hold: head, cell: 9 }), ...[0, 1].filter((i) => !behind.includes(i)).flatMap(ear), ...M('jaw', { deep: deepEgg([0, 60, 46], [49, 22, 42], v), hold: rigid('jaw'), cell: 12 }),
      ...[0, 1].flatMap((i) => hang(`tass${i}`, v.z(HOOD.pt(i ? 72.5 : -72.5, 8, 3)))), ...order.sort((a, b) => a[0] - b[0]).flatMap((q) => q[1]()));
  }
  return { bones: BONES, rests: BONES.map((b) => RESTS[b]), parts };
}

// ---------- small maths of the picture's space
const D = Math.PI / 180;
/** A turn as seen: `roll` clockwise in the picture, `yaw` to the right, `pitch` the front of it up (degrees). */
export function turned(roll: number, yaw = 0, pitch = 0): number[] {
  const y = yaw * D, p = pitch * D, r = roll * D, Y = [Math.cos(y), 0, Math.sin(y), 0, 1, 0, -Math.sin(y), 0, Math.cos(y)], Q = [1, 0, 0, 0, Math.cos(p), -Math.sin(p), 0, Math.sin(p), Math.cos(p)], R = [Math.cos(r), -Math.sin(r), 0, Math.sin(r), Math.cos(r), 0, 0, 0, 1];
  return mul(R, mul(Q, Y));
}
export const mul = (A: ArrayLike<number>, B: ArrayLike<number>) => { const o = new Array<number>(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]; return o; };
/** A limb's bone: from the way it was drawn (a to b) to where it lies now, longer or shorter with it. */
export function limb(a: V3, b: V3, A: V3, B: V3): Mat {
  const r = Math.atan2(b[1] - a[1], b[0] - a[0]), q = Math.atan2(B[1] - A[1], B[0] - A[0]), k = Math.hypot(B[0] - A[0], B[1] - A[1]) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1), c = Math.cos(r), s = Math.sin(r), e = Math.max(0.5, k) - 1;
  return mat(mul(expR([0, 0, q - r]), [1 + e * c * c, e * c * s, 0, e * c * s, 1 + e * s * s, 0, 0, 0, 1]), A);
}
