// An animal suit on bones (the camel's way, ../camelSuitRig.ts, opened up): the approved still taken apart into what moves by
// itself, each piece bound where it was drawn, so at rest it is that still. The animal's own file says which chains it has
// (tail, ears, trunk, spines…), what its back and its head are made of and in which order they lie.
import { View, mass, type P2, type P3 } from '../../costume3d';
import type { Fig } from '../common';
import type { Acting } from '../suitFace';
import type { Xp } from '../common';
import { mat, expR, type Mat, type V3 } from '../../rig/skeleton';
import type { ChainSpec } from '../../rig/chain';
import { skin, type Part, type Pic, type Skin, type Strip, type Weights } from '../../rig/mesh';
import { kitSuit, soft, type Kit, type KitPose, type Rig } from './kit';
import { Egg, Lathe } from '../../costume3d';

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const at = (v: View, p: P3): V3 => { const [x, y] = v.at(p); return [x, y, v.z(p)]; }, flat = (p: V3): V3 => [p[0], p[1], 0];
/** How far towards us a round body is under a place of the picture. */
const front = (v: View, a: number, b: number, x: number) => { const A = a * v.c, B = b * v.s, w = Math.hypot(A, B) || 1, th = Math.asin(Math.max(-1, Math.min(1, x / w))) - Math.atan2(B, A); return v.z([a * Math.sin(th), 0, b * Math.cos(th)]); };
export const deepLathe = (L: Lathe, v: View, k = 1) => (x: number, y: number) => { const r = L.at(y), o: P3 = [r.x, y, r.z]; return v.z(o) + front(v, r.a, r.b, (x - v.at(o)[0]) * k); };
export const deepEgg = (o: P3, r: P3, v: View) => (x: number, y: number) => { const k = Math.sqrt(Math.max(0.04, 1 - ((y - o[1]) / r[1]) ** 2)); return v.z(o) + front(v, r[0] * k, r[2] * k, x - v.at(o)[0]); };

export interface Face { head: 0 | 1; xp: Xp; gaze?: [number, number]; lid?: number; act?: Acting }
export interface Drawing { parts: Part[]; bones: string[]; rests: V3[] }
type Opt = Omit<Parameters<typeof skin>[4], 'cols' | 'rows'> & { cell?: number };

/** What the animal's file gets to build its pieces with. */
export interface Tools {
  make: (key: string, view: View, o: Opt) => Skin[];
  rigid: (b: string) => () => Weights; none: () => number;
  onChain: (k: string, p: V3) => Weights; chain: (key: string, k?: string, cell?: number, deep?: number) => Skin[];
  trunk: (y: number) => Weights; G: View;
}
export interface HeadTools extends Tools {
  s: 0 | 1; v: View; back: View; when: { by: string; is: number };
  M: (key: string, o: Opt, name?: string) => Skin[]; hang: (k: string, z: number) => Skin[];
  /** The two eyes on the hood, its lids keyed. */
  eye: (i: number, o: P3, r: number, dir: P3, lidC: string, litC: string, w?: number, h?: number, slant?: number) => Part[];
  faces: Part[]; head: () => Weights; has: (key: string) => boolean;
}

/** One animal's skeleton. */
export interface KitRigSpec {
  kit: Kit; stance: { deg: number; pose: KitPose };
  /** The second drawing of the head, turned this much from the first; where they swap. */
  turn2: number; swap?: number;
  /** Heights of the spine's joints in the picture's units (pelvis, waist, chest, neck). */
  spine?: [number, number, number, number];
  chains: (c: { inHead: (...p: P3[]) => V3[]; inBody: (...p: P3[]) => V3[]; across: (q: V3[]) => V3[]; VIEW: View; HEADS: View[]; hand: (i: number) => V3 }) => Record<string, { on: string; s: ChainSpec }>;
  /** Extra bones of its own (a jaw, a trunk tip), where they are drawn. */
  bones?: (c: { HEADS: View[]; VIEW: View }) => Record<string, V3>;
  /** Its back's pieces, laid between the tail and the far arm. */
  backParts?: (T: Tools) => Part[];
  /** Over the body, before the near arm (a coat, a plate). */
  coatParts?: (T: Tools) => Part[];
  /** A head's pieces in their order, from the back. */
  headParts: (T: HeadTools) => Part[];
  /** How deep the hood is (for the face's grid). */
  hoodLathe: Lathe;
}

export interface Built {
  spec: KitRigSpec; VIEW: View; HEADS: View[]; SWAP: number; ARMS: V3[][]; REST: { pelvis: V3; waist: V3; chest: V3; neck: V3; head: V3; seat: V3; tilt: number; hip: V3[]; knee: V3[]; ankle: V3[]; toe: V3[]; way: V3[] };
  CHAINS: Record<string, { on: string; s: ChainSpec }>; BONES: string[]; RESTS: Record<string, V3>; homeOf: (k: string) => V3; own: Record<string, V3>;
}
const BALL = 15;
/** The skeleton's places, worked out once from the still. */
export function build(spec: KitRigSpec): Built {
  const H = spec.stance.pose, TURN = spec.stance.deg + (H.head?.turn ?? 0), VIEW = new View(spec.stance.deg, H.post), HEADS = [new View(TURN), new View(TURN + spec.turn2)], [yp, yw, yc, yn] = spec.spine ?? [146, 126, 100, 66];
  const spine = (y: number) => flat(at(VIEW, [0, y, 0])), leg = (i: number, j: number) => flat(at(VIEW, H.legs[i][j]));
  const sleeveOf = (i: number): V3[] => { const { s, e, h } = H.arms[i], l = Math.hypot(h[0] - e[0], h[1] - e[1], h[2] - e[2]), k = 1 - 15 / l; return [s, e, [0, 1, 2].map((j) => e[j] + (h[j] - e[j]) * k) as P3].map((p) => flat(at(VIEW, p))); };
  const ARMS = [sleeveOf(0), sleeveOf(1)], feet = H.feet ?? [{ yaw: 10 }, { yaw: 10 }];
  const REST = {
    pelvis: spine(yp), waist: spine(yw), chest: spine(yc), neck: spine(yn), head: [0, 56, 0] as V3, seat: [(H.head?.x ?? 0) + VIEW.stand(56)[0] * VIEW.c, 56, 0] as V3, tilt: H.head?.tilt ?? 0,
    hip: [leg(0, 0), leg(1, 0)], knee: [leg(0, 1), leg(1, 1)], ankle: [leg(0, 2), leg(1, 2)],
    toe: [0, 1].map((i): V3 => { const a = H.legs[i][2], y = ((i ? 1 : -1) * feet[i].yaw * Math.PI) / 180; return at(VIEW, [a[0] + Math.sin(y) * BALL, 214, a[2] + Math.cos(y) * BALL]); }),
    way: [0, 1].map((i): V3 => { const y = ((i ? 1 : -1) * feet[i].yaw * Math.PI) / 180, p: P3 = [Math.sin(y), 0, Math.cos(y)]; return [VIEW.x(p), 0, VIEW.z(p)]; }),
  };
  const hand = (i: number): V3 => { const [, e, w] = ARMS[i], a = Math.atan2(w[1] - e[1], w[0] - e[0]); return [w[0] + Math.cos(a) * 30, w[1] + Math.sin(a) * 30, 0]; };
  const CHAINS = spec.chains({ inHead: (...p) => p.map((q) => at(HEADS[0], q)), inBody: (...p) => p.map((q) => at(VIEW, q)), across: (q) => q.map(flat), VIEW, HEADS, hand });
  const own = spec.bones?.({ HEADS, VIEW }) ?? {};
  const LINKS = Object.keys(CHAINS).flatMap((k) => CHAINS[k].s.pts.slice(1).map((_, i) => `${k}.${i}`));
  const BONES = ['pelvis', 'waist', 'chest', 'neck', 'head', 'hip0', 'knee0', 'foot0', 'hip1', 'knee1', 'foot1', 'fore0', 'hand0', 'fore1', 'hand1', 'floor', 'sole0', 'sole1', 'ball0', 'ball1', 'cuff0', 'cuff1', ...Object.keys(own), ...LINKS];
  const floorAt = (i: number): V3 => [REST.ankle[i][0] + 2, 215, 0];
  const RESTS: Record<string, V3> = {
    pelvis: REST.pelvis, waist: REST.waist, chest: REST.chest, neck: REST.neck, head: REST.head, hip0: REST.hip[0], knee0: REST.knee[0], foot0: REST.toe[0], hip1: REST.hip[1], knee1: REST.knee[1], foot1: REST.toe[1],
    fore0: ARMS[0][2], hand0: ARMS[0][2], fore1: ARMS[1][2], hand1: ARMS[1][2], floor: [REST.pelvis[0], 216, 0], sole0: floorAt(0), sole1: floorAt(1), ball0: REST.toe[0], ball1: REST.toe[1], cuff0: REST.ankle[0], cuff1: REST.ankle[1], ...own,
    ...Object.fromEntries(Object.keys(CHAINS).flatMap((k) => CHAINS[k].s.pts.slice(0, -1).map((p, i) => [`${k}.${i}`, p]))),
  };
  return { spec, VIEW, HEADS, SWAP: spec.swap ?? spec.turn2 / 2, ARMS, REST, CHAINS, BONES, RESTS, homeOf: (k) => RESTS[CHAINS[k].on], own };
}

const S = 1.2, X0 = -230, Y0 = -230, BW = 480, BH = 470, PAD = 2;
let sheet: CanvasRenderingContext2D | undefined;
async function inked(svg: string): Promise<Pic | null> {
  if (!svg) return null;
  const W = BW * S, Hh = BH * S, im = new Image(); im.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${X0} ${Y0} ${BW} ${BH}" width="${W}" height="${Hh}">${svg}</svg>`)}`; await im.decode();
  if (!sheet) { const cv = document.createElement('canvas'); cv.width = W; cv.height = Hh; sheet = cv.getContext('2d', { willReadFrequently: true })!; }
  sheet.clearRect(0, 0, W, Hh); sheet.drawImage(im, 0, 0);
  const a = new Uint32Array(sheet.getImageData(0, 0, W, Hh).data.buffer); let x0 = W, y0 = Hh, x1 = -1, y1 = 0;
  for (let i = 0; i < a.length; i++) if (a[i] >>> 26) { const x = i % W, y = (i / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
  return x1 < 0 ? null : { svg, box: [x0 / S + X0 - PAD, y0 / S + Y0 - PAD, (x1 + 1 - x0) / S + PAD * 2, (y1 + 1 - y0) / S + PAD * 2] };
}

/** This person's animal, drawn once and bound. `faces`: every face of his the scene uses, in the order of its param `mood`. */
export async function kitDrawing(B: Built, f: Fig, faces: Face[]): Promise<Drawing> {
  const { spec, VIEW, HEADS, REST, CHAINS, BONES } = B, K = spec.kit, H = spec.stance.pose;
  const body: Rig = {}, heads: Rig[] = [{}, {}], pose = (o: Partial<KitPose>): KitPose => ({ ...H, ground: false, ...o });
  kitSuit(K, f, spec.stance.deg, pose({ rig: body }));
  HEADS.forEach((v, i) => K.hood(f, v, pose({ rig: heads[i], xp: 'happy' })));
  const G = new View(0), made = new Map<string, Pic | null>(), pic = async (key: string, svg: string | undefined) => made.set(key, await inked(svg ?? ''));
  for (const k in body) await pic(k, body[k]);
  for (const i of [0, 1]) for (const k in heads[i]) if (k !== 'face') await pic(`${k}@${i}`, heads[i][k]);
  for (const [j, q] of faces.entries()) { const rig: Rig = {}; K.hood(f, HEADS[q.head], pose({ rig, xp: q.xp, head: { gaze: q.gaze, look: q.lid === undefined ? undefined : { lid: q.lid } }, act: q.act })); await pic(`face${j}`, rig.face); }
  const make = (key: string, view: View, o: Opt): Skin[] => { const p = made.get(key); if (!p) return []; const c = o.cell ?? 14; return [skin(key, p, BONES, view, { ...o, cols: Math.max(2, Math.round(p.box[2] / c)), rows: Math.max(2, Math.round(p.box[3] / c)) })]; };
  const rigid = (b: string) => (): Weights => [[b, 1]], none = () => 0;
  // ---- a chain's middle line, and what a point on it is held by (three links, spline shares)
  const curves: Record<string, [number, number, number][]> = {};
  const curve = (k: string) => {
    if (curves[k]) return curves[k];
    const Q = CHAINS[k].s.pts, n = Q.length - 1, C: [number, number, number][] = [], ap = (i: number, j: 0 | 1) => (i < 0 ? 2 * Q[0][j] - Q[1][j] : i > n ? 2 * Q[n][j] - Q[n - 1][j] : Q[i][j]);
    for (let i = 0; i < n; i++) for (let m = 0; m < 24; m++) { const t = m / 24, c = (j: 0 | 1) => { const [p, q, r, s] = [ap(i - 1, j), ap(i, j), ap(i + 1, j), ap(i + 2, j)]; return q + (t * (r - p + t * (2 * p - 5 * q + 4 * r - s + t * (3 * q - p - 3 * r + s)))) / 2; }; C.push([c(0), c(1), i + t]); }
    C.push([Q[n][0], Q[n][1], n]); return (curves[k] = C);
  };
  const onChain = (k: string, p: V3): Weights => {
    const C = curve(k), n = CHAINS[k].s.pts.length - 1; let best = 0, far = Infinity;
    for (let i = 0; i < C.length - 1; i++) { const [ax, ay, a] = C[i], [bx, by, b] = C[i + 1], dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / (dx * dx + dy * dy || 1))), q = Math.hypot(ax + dx * t - p[0], ay + dy * t - p[1]); if (q < far) { far = q; best = a + (b - a) * t; } }
    const j = Math.max(0, Math.min(n - 1, Math.floor(best))), d = best - 0.5 - j, W: Record<number, number> = {};
    for (const [i, w] of [[j - 1, (0.5 - d) ** 2 / 2], [j, 0.75 - d * d], [j + 1, (0.5 + d) ** 2 / 2]]) { const q = Math.max(0, Math.min(n - 1, i)); W[q] = (W[q] ?? 0) + w; }
    return Object.entries(W).sort((x, y) => y[1] - x[1]).map(([i, w]) => [`${k}.${i}`, w]);
  };
  const [yp, yw, yc] = spec.spine ?? [146, 126, 100, 66];
  const trunk = (y: number): Weights => { const c = 1 - soft((y - (yc - 22)) / (yw - yc + 20)), h = soft((y - (yw - 14)) / (yp - yw + 18)); return [['chest', c * (1 - h)], ['waist', (1 - c) * (1 - h)], ['pelvis', h]]; };
  const hipY = H.legs[0][0][1] - 6;
  const legHold = (i: number, x: number, y: number): Weights => {
    const [h, k] = [REST.hip[i], REST.knee[i]], edge = i ? soft((x - h[0] + 34 - Math.max(0, hipY + 18 - y) * 1.6) / 22) : 1, into = soft((y - hipY) / 26) * edge, shin = soft((y - k[1] + 11) / 22);
    return [...trunk(y).map(([b, w]): [string, number] => [b, w * (1 - into)]), [`hip${i}`, into * (1 - shin)], [`knee${i}`, into * shin]];
  };
  const chain = (key: string, k = key, cell = 7, deep?: number) => make(key, G, { deep: deep === undefined ? none : () => deep, hold: (p) => onChain(k, p), cell });
  const T: Tools = { make, rigid, none, onChain, chain, trunk, G };
  // ---- a sleeve as six even bands, lit along one side
  const [w0, w1, w2] = K.sleeve, U = 60, V = 48, ARM: Pic['box'] = [-w0, -24, U + V + w0 + 4, 48];
  const wide = (u: number) => (u < 0 ? w0 * Math.sqrt(Math.max(0, 1 - (u / w0) ** 2)) : u < U ? mix(w0, w1, u / U) : mix(w1, w2, (u - U) / V));
  const sleevePic = (lit: number): Pic => { const row = (y: number, h: number, c: string, x = '') => `<rect x="-20" y="${y}" width="${U + V + 30}" height="${h}" fill="${c}"${x}/>`; return { svg: row(-16, 32, K.tone.c) + row(lit > 0 ? -16 : 8, 8, K.tone.hi ?? K.tone.c) + row(lit > 0 ? 8 : -16, 8, K.tone.sh, ` fill-opacity="${K.tone.op}"`), box: ARM }; };
  const strip = (name: string, p: Pic, line: string, ats: number[], round: number, cols: number, x: Partial<Strip> = {}): Strip => ({ kind: 'strip', name, pic: p, line, at: ats, round, cols, rows: 2, ...x });
  const [far, near] = [0, 1].map((i) => strip(`arm${i}`, sleevePic(1), `arm${i}`, [0, U, U + V], 0.42, 56, { rows: 6, other: sleevePic(-1), wide: Float32Array.from({ length: 57 }, (_, k) => wide(ARM[0] + (ARM[2] * k) / 56)), band: [2.1, 7.6] }));
  const floorAt = (i: number): V3 => [REST.ankle[i][0] + 2, 215, 0];
  const floor = (name: string, bone: string, [cx, cy]: V3, rx: number, ry: number, op: number): Skin => skin(name, { svg: `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#16243F" fill-opacity="${op}"/>`, box: [cx - rx - 1, cy - ry - 1, rx * 2 + 2, ry * 2 + 2] }, BONES, G, { cols: 1, rows: 1, deep: none, hold: rigid(bone) });
  const foot = (key: string, i: number) => make(key, G, { deep: deepEgg([H.legs[i][2][0], 200, H.legs[i][2][2] + 10], [30, 30, 34], VIEW), hold: (p) => { const w = REST.way[i], b = REST.toe[i], k = soft(((p[0] - b[0]) * w[0] + (p[2] - b[2]) * w[2] + 7) / 13); return [[`foot${i}`, 1 - k], [`ball${i}`, k]]; }, cell: 5 });
  const hand = (key: string, bone: string, by: string, is: number) => make(key, G, { deep: none, hold: rigid(bone), cell: 40, when: { by, is } });
  const hands = (i: number) => ['rest', 'ease', 'loose', 'half', 'open'].flatMap((k, j) => hand(`${k}${i}`, `hand${i}`, `hand${i}`, j));
  const trunkDeep = deepLathe(K.torso, VIEW), nearLeg = deepEgg([24, (hipY + 214) / 2, 4], [34, (214 - hipY) / 2 + 6, 30], VIEW);
  const fillM = { by: 'breath', d: (p: V3): V3 => { const k = 0.03 * soft((p[1] - 50) / 34) * soft((yp + 12 - p[1]) / 34); return [(p[0] - REST.waist[0]) * k, -1.4 * soft((yp - 6 - p[1]) / 80), p[2] * k]; } };
  const parts: Part[] = [
    floor('floor', 'floor', [9, 217, 0], 84, 10, 0.13), floor('sole0', 'sole0', floorAt(0), 32, 6, 0.25), floor('sole1', 'sole1', floorAt(1), 32, 6, 0.25),
    ...(CHAINS.tail ? chain('tail') : []), ...(spec.backParts?.(T) ?? []),
    ...hands(0), far, ...make('wool0', G, { deep: none, hold: rigid('fore0'), cell: 40 }),
    ...make('legFar', G, { deep: none, hold: (p) => legHold(0, p[0], p[1]), cell: 7 }), ...foot('footFar', 0), ...make('wrapFar', G, { deep: none, hold: rigid('cuff0'), cell: 40 }),
    ...make('body', G, { deep: (x, y) => mix(trunkDeep(x, y), nearLeg(x, y), soft((y - hipY) / 26)), hold: (p) => (p[1] < hipY ? trunk(p[1]) : legHold(1, p[0], p[1])), morph: [fillM], cell: 6.5 }),
    ...(spec.coatParts?.(T) ?? []), ...foot('footNear', 1), ...make('wrapNear', G, { deep: none, hold: rigid('cuff1'), cell: 40 }),
    ...make('collar', G, { deep: deepLathe(K.torso, VIEW), hold: (p) => { const up = 1 - soft((p[1] - 52) / 34); return [['neck', up], ['chest', 1 - up]]; }, cell: 10 }),
  ];
  // ---- the head, twice
  for (const s of [0, 1] as const) {
    const v = HEADS[s], back = new View(s ? spec.turn2 : 0), when = { by: 'head', is: s }, head = rigid('head'), hood = deepLathe(spec.hoodLathe, v, 0.86), M = (key: string, o: Opt, name = `${key}@${s}`) => make(name, back, { when, ...o }), hang = (k: string, z: number) => M(k, { deep: () => z, hold: (p) => onChain(k, p), cell: 7 });
    const cx = s ? -4 : -13, X = (m: number): V3 => [m, 0, 0], acts = [
      { by: 'faceX', d: () => X(1) }, { by: 'faceY', d: (): V3 => [0, 1, 0] }, { by: 'wide', d: (_: V3, x: number, y: number) => X((x - cx) * 0.4 * Math.exp(-(((x - cx) / 24) ** 2) - ((y - 43) / 11) ** 2)) }, { by: 'chin', d: (_: V3, _x: number, y: number): V3 => [0, 7 * soft((y - 37) / 14), 0] },
      { by: 'cheek', d: (_: V3, _x: number, y: number): V3 => [0, -6 * Math.exp(-(((y - 15) / 9) ** 2)), 0] }, { by: 'brow', d: (_: V3, _x: number, y: number): V3 => [0, -5 * (1 - soft((y + 21) / 15)) * soft((y + 40) / 10), 0] },
    ];
    const eye = (i: number, o: P3, R: number, dir0: P3, lidC: string, litC: string, w = 17, hh = 16.5, slant = 1): Part[] => {
      const d = i ? 1 : -1, oo: P3 = [d * Math.abs(o[0]), o[1], o[2]], deep = deepEgg(oo, [R, R, R], v), ox = v.x(oo), ball = new Egg(oo, [R, R, R]), dir: P3 = [dir0[0] * d, dir0[1], dir0[2]], fc = ball.face(dir, v), c = ball.pt(dir), k = Math.max(0, fc), sc = R / 23, x0 = v.x(c), y0 = c[1] + 1, h = hh * sc, dr = d * 5 * k * 2.4 * sc * slant;
      const edge = (x: number, lid: number) => { const q = (x - x0 + 44 * sc) / (88 * sc), a = y0 - h + 2 * h * lid - 9 * sc; return (1 - q) ** 2 * (a - dr) + 2 * q * (1 - q) * (a + 18.5 * sc) + q * q * (a + dr); };
      const Rr = R * 0.98;
      const lid = fc > -0.3 ? [skin(`lid${i}@${s}`, { svg: `<rect x="-1" y="-1" width="22" height="22" fill="${lidC}"/><rect x="-1" y="-1" width="9" height="22" fill="${litC}"/>`, box: [0, 0, 20, 20] }, BONES, back, { cols: 14, rows: 3, deep, hold: head, when, keys: { by: 'lid', at: Array.from({ length: 14 }, (_, j) => j / 13), to: (q, a, b) => { const x = ox - Rr + 2 * Rr * a, Y = Math.sqrt(Math.max(0, Rr * Rr - (x - ox) ** 2)), top = oo[1] - Y, low = Math.max(top, Math.min(oo[1] + Y, edge(x, q))); return [x, top + (low - top) * b]; } } })] : [];
      void w;
      return [...M(`ball${i}`, { deep, hold: head, cell: 14 }), ...[0, 1, 2, 3].flatMap((j) => M(`look${i}${j}`, { deep, hold: head, cell: 12, when: { by: `look${s}`, is: j } })), ...lid, ...M(`rim${i}`, { deep, hold: head, morph: [{ by: 'rim', d: () => [0, 2 * h, 0] }], cell: 12 })];
    };
    const faceParts = faces.flatMap((q, j) => (q.head === s ? M('', { deep: (x, y) => hood(x, y) - 14, hold: head, morph: acts, when: { by: 'mood', is: j }, cell: 9 }, `face${j}`) : []));
    parts.push(...spec.headParts({ ...T, s, v, back, when, M, hang, eye, faces: faceParts, head, has: (k) => !!made.get(`${k}@${s}`) }));
  }
  // (the near arm last: raised, it is in front of the hood)
  parts.push(...hands(1), near, ...make('wool1', G, { deep: none, hold: rigid('fore1'), cell: 40 }));
  return { bones: BONES, rests: BONES.map((b) => B.RESTS[b]), parts };
}

// ---------- small maths
const D = Math.PI / 180;
export function turned(roll: number, yaw = 0, pitch = 0): number[] {
  const y = yaw * D, p = pitch * D, r = roll * D, Y = [Math.cos(y), 0, Math.sin(y), 0, 1, 0, -Math.sin(y), 0, Math.cos(y)], Q = [1, 0, 0, 0, Math.cos(p), -Math.sin(p), 0, Math.sin(p), Math.cos(p)], R = [Math.cos(r), -Math.sin(r), 0, Math.sin(r), Math.cos(r), 0, 0, 0, 1];
  return mul(R, mul(Q, Y));
}
export const mul = (A: ArrayLike<number>, B: ArrayLike<number>) => { const o = new Array<number>(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]; return o; };
export function limb(a: V3, b: V3, A: V3, B2: V3): Mat {
  const r = Math.atan2(b[1] - a[1], b[0] - a[0]), q = Math.atan2(B2[1] - A[1], B2[0] - A[0]), k = Math.hypot(B2[0] - A[0], B2[1] - A[1]) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1), c = Math.cos(r), s = Math.sin(r), e = Math.max(0.5, k) - 1;
  return mat(mul(expR([0, 0, q - r]), [1 + e * c * c, e * c * s, 0, e * c * s, 1 + e * s * s, 0, 0, 0, 1]), A);
}
export { mass };
export type { P2 };
