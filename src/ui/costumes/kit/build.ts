// A costume, taken apart into what moves by itself and bound to its bones. A costume file gives its pieces in the order they
// are drawn (from behind to in front) and says what each holds to; everything else is made here: the pictures, their grids,
// the drawings of every hand and face its scene uses, once for each drawing of the head that shows them.
import { Egg, Lathe, View, mass, tube, type P2, type P3, type Tone } from '../../costume3d';
import type { Fig, Xp } from '../common';
import type { Acting } from '../suitFace';
import { skin, type Part, type Params, type Pic, type Skin, type Strip, type Weights } from '../../rig/mesh';
import type { Chain } from '../../rig/chain';
import type { Beat } from '../../rig/act';
import type { Mat, V3 } from '../../rig/skeleton';
import { BODY, Frame, mix, soft, type Hang, type Stance, type SuitPose } from './frame';
import { HANDS, between, handArt, type HandName, type Shape } from './hand';
import type { SuitMover } from './mover';

/** One face of the wearer's: what it feels, where it looks, how it is acted. `name/half` and `name/shut` are made from `name`: its lids on the way down, and down. */
export interface Face { xp: Xp; gaze?: [number, number]; lid?: number; act?: Acting }
export type Pose = Partial<Record<string, number>>;
export type Track<T> = [number, T][];
/** A pose arrived at: from when, in how long, how (../../rig/act.ts). `rest`: back to where the scene began. */
export interface Move extends Omit<Beat<string>, 'to' | 'lag'> { to: Pose | 'rest'; lag?: Pose; /** On its way home ('rest'): each arm takes the shorter way round, a whole turn on if need be (up on the outside, down on the other). */ near?: boolean }
/** All that changes while a costume's hooks run: the scene's channels, the bones so far, the params the drawing reads. */
export interface Pin { on: string; at?: V3; grip?: number; /** Its elbow the other way than in the stance (a hand from his hip up to his hat). */ flip?: boolean }
export interface Now { t: number; C: Record<string, number>; P: Record<string, Mat>; p: Params; K: Record<string, Chain>; F: Frame; /** The lines its own strips lie on (a ribbon, a rope): `L.sash = [...]`, as many places as `lines` said. */ L: Record<string, V3[]>; /** Up and down like a wave that begins and ends at nothing: `n` times from `at`, each `each` seconds. */ beats: (at: number, n: number, each: number) => number; /** The moment since it all began, never going back. */ now: number; breath: number }
export interface Play {
  /** Its opening, played once (seconds), then the part that goes round. */ open?: number; loop: number;
  /** Its poses: `base` on top of the stance itself; `beats` in their order; `lag`: who comes late (added to the usual). */ base?: Pose; beats: Move[]; lag?: Pose;
  faces: Record<string, Face>; /** Which face from when. */ mood: Track<string>; /** The shape of each hand from when (his right, his left); it goes there through in-betweens (`ease` seconds). */ hands?: [Track<HandName>?, Track<HandName>?]; ease?: number;
  /** Hands that keep to a place: which bone it is on (as drawn, or `at` a place of the picture; `grip`: that place is held by his fingers, so far past his wrist). Channels `pin0`, `pin1` say how much. Asked by the moment when a hand holds first one thing, then another (its pin at 0 in between). */ pins?: [Pin?, Pin?] | ((t: number) => [Pin?, Pin?]);
  /** The head drawn out along its way for a moment while it is thrown round. */ smear?: { at: number; k?: number; dx: number }[];
  /** A person who only stands there, recorded: from which second, how fast. */ unrest?: { from?: number; speed?: number }; /** Breaths a round. */ breaths?: number;
  /** Changes channels before anything moves: a shake, a wave, a shiver. */ play?(n: Pick<Now, 't' | 'C' | 'beats' | 'now'>): void;
  /** The will of what hangs (`K.tail.bend`). */ will?(n: Now): void;
  /** Its own bones (`P`) and params (`p`), after all else. */ own?(n: Now): void;
}
export interface Costume {
  id: string; /** Who wears it here. */ who: Partial<Fig>; stance: Stance; /** How much further round each drawing of its head is than the first, and the turns where they change. */ heads?: number[]; swaps?: number[]; reach?: number;
  chains?(F: Frame): Record<string, Hang>; own?(F: Frame): Record<string, { on: string; at: V3 }>;
  /** Its pieces from behind to in front; what `head` gives lies where `HEAD` stands in it. */
  body(f: Fig, F: Frame, k: Kit): Piece[]; head(f: Fig, v: View, k: Kit, s: number): Piece[];
  play: Play;
  /** His body is on real bones in space (body3.ts): its solids need every bone's depth. */ solid?: boolean; /** That body itself: what its joints do is checked by it (costume.mjs joints). */ real?: import('./body3').Body3; /** Its poses by their names, to look at one by one (costume.mjs pose). */ poses?: Record<string, Pose>;
  /** His colour as a cut-out, then those of the ones that follow him: ../../rig/flat.ts draws them when its scene asks for it. */ flat?: string[];
  /** He turns round quickly: all of him drawn at `n` turns from the same pieces, one for each value of the param `spin` (0: as he stands, each next one further to the right; -1 none). `pose`: how he holds himself meanwhile. */ spin?: Turned & { /** Further sets of drawings, holding himself otherwise: their numbers go on from the first set's. */ then?: Turned[]; on?: string };
  /** The film's paper and its frame: the place of the picture in the middle, how high the frame is. */ film?: { bg?: string; at?: [number, number]; high?: number; /** The camera in its scene: how near it is (1 = the frame as it stands) and the place that stays where it is. */ cam?: (t: number) => { zoom: number; about: [number, number] } };
}
/** He at `n` turns, holding himself like this. */
export interface Turned { n: number; pose?: Partial<SuitPose>; face: string; hands?: [HandName, HandName] }
/** A piece of the picture. One whose drawing is asked for by face is drawn once for each face shown. */
export interface Art {
  name: string; svg: string | ((q: Face) => string) | undefined; /** The bone it holds to, or how each of its places does. */ on: string | ((p: V3) => Weights);
  /** How far towards us it is: what turns slides round by it. */ deep?: (x: number, y: number) => number; /** How fine its grid is. */ cell?: number;
  morph?: Skin['morph'] extends undefined ? never : NonNullable<Parameters<typeof skin>[4]['morph']>; keys?: Parameters<typeof skin>[4]['keys']; when?: { by: string; is: number; and?: { by: string; is: number } }; box?: Pic['box']; cols?: number; rows?: number;
  /** Drawn where it lies already (made from the frame's joints): a child's costume does not make it smaller again. */ placed?: boolean; /** Seen while he spins too (rig/mesh.ts). */ always?: boolean; /** Not him, but a thing he is in or on: it keeps its colours and is never hidden with him (rig/flat.ts). */ plain?: boolean; /** A param that says how solid it is, 0 to 1 (a glow, smoke). */ fade?: string;
}
export type Piece = Art | Part | typeof HEAD | typeof SPIN;
export const HEAD = 'head' as const;
/** Where he lies among his pieces while he spins (his head then where `HEAD` is); without it he lies before them all. */
export const SPIN = 'spin' as const;
export interface Drawing { parts: Part[]; bones: string[]; rests: V3[]; /** Pieces that ran past the sheet they are measured on and were cut there: they need a `box` of their own. */ cut: string[] }

const S = 1.2, X0 = -260, Y0 = -240, BW = 540, BH = 500, PAD = 2;
let sheet: CanvasRenderingContext2D | undefined;
/** A drawing with the box it really fills. */
async function inked(svg: string, over: () => void): Promise<Pic | null> {
  if (!svg) return null;
  const W = BW * S, H = BH * S, im = new Image(); im.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${X0} ${Y0} ${BW} ${BH}" width="${W}" height="${H}">${svg}</svg>`)}`; await im.decode();
  if (!sheet) { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; sheet = cv.getContext('2d', { willReadFrequently: true })!; }
  sheet.clearRect(0, 0, W, H); sheet.drawImage(im, 0, 0);
  const a = new Uint32Array(sheet.getImageData(0, 0, W, H).data.buffer); let x0 = W, y0 = H, x1 = -1, y1 = 0;
  for (let i = 0; i < a.length; i++) if (a[i] >>> 26) { const x = i % W, y = (i / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
  if (x1 >= 0 && (!x0 || !y0 || x1 === W - 1 || y1 === H - 1)) over();
  return x1 < 0 ? null : { svg, box: [x0 / S + X0 - PAD, y0 / S + Y0 - PAD, (x1 + 1 - x0) / S + PAD * 2, (y1 + 1 - y0) / S + PAD * 2] };
}

/** How far towards us a round body is under a place of the picture: an oval of half width `a` and half depth `b`. Near its edge it
 *  falls off no steeper than `STEEP`, its ink not at all: turned as far as one drawing goes, the edge stays the outermost and its
 *  line as wide as drawn (a true ball would carry them round behind itself, and leave a bare, stepped edge). */
const STEEP = 1.9, INK = 3;
const front = (v: View, a: number, b: number, x: number) => {
  const A = a * v.c, B = b * v.s, w = Math.hypot(A, B) || 1, at = (u: number) => { const th = Math.asin(u) - Math.atan2(B, A); return v.z([a * Math.sin(th), 0, b * Math.cos(th)]); }, q = (STEEP * w) / Math.max(1, a, b), most = q / Math.hypot(1, q), u = x / w, far = Math.min(Math.abs(u), Math.max(most, 1 - INK / w));
  return far <= most ? at(Math.max(-most, Math.min(most, u))) : at(most * Math.sign(u)) - (far - most) * w * STEEP;
};
/** (Up and down as well: the mean of three heights, so the round top of a head keeps its line when he nods.) */
export const deepLathe = (L: Lathe, v: View, k = 1) => (x: number, y: number) => [-7, 0, 7].reduce((sum, d) => { const r = L.at(y + d), o: P3 = [r.x, y, r.z]; return sum + (v.z(o) + front(v, r.a, r.b, (x - v.at(o)[0]) * k)) / 3; }, 0);
export const deepEgg = (o: P3, r: P3, v: View, least = 0.04) => (x: number, y: number) => { const k = Math.sqrt(Math.max(least, 1 - ((y - o[1]) / r[1]) ** 2)); return v.z(o) + front(v, r[0] * k, r[2] * k, x - v.at(o)[0]); };

/** A sleeve's picture: six even bands, lit along one side (../../rig/mesh lays them as wide as they should be). */
const U = 60, V = 48;
/** The seam a sleeve is set in with, from his armpit over the shoulder (half its width there; which side his armpit is on). */
export const armhole = (a: number, under: 1 | -1): P2[] => { const o: P2[] = [[9, 1.02], [2, 0.74], [-3, 0.34], [-5, -0.12], [-3.6, -0.6], [1, -1.02]]; return Array.from({ length: 21 }, (_, i) => { const x = (i / 20) * 5, j = Math.min(4, Math.floor(x)), t = x - j, q = (n: number) => o[Math.max(0, Math.min(5, n))]; const c = (d: 0 | 1) => { const [p0, p1, p2, p3] = [q(j - 1)[d], q(j)[d], q(j + 1)[d], q(j + 2)[d]]; return p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0))); }; return [c(0), c(1) * a * under] as P2; }); };
function sleeveArt(w: [number, number, number], t: Tone, lit: number, box: Pic['box'], grows?: 1 | -1): Pic {
  const row = (y: number, h: number, c: string, x = '') => `<rect x="${box[0] - 4}" y="${y}" width="${box[2] + 8}" height="${h}" fill="${c}"${x}/>`;
  const art: Pic = { svg: row(-16, 32, t.c) + row(lit > 0 ? -16 : 8, 8, t.hi ?? t.c) + row(lit > 0 ? 8 : -16, 8, t.sh, ` fill-opacity="${t.op}"`), box };
  // (it is set into the body: it ends on its seam, never in a round end on his chest)
  if (grows) { const id = `gs${grows + 1}${Math.round(-box[0] * 10)}`; art.svg = `<defs><clipPath id="${id}"><path d="M${armhole(w[0], grows).map((q) => q.map((n) => n.toFixed(2)).join(' ')).join('L')}L200 ${-60 * grows}L200 ${60 * grows}Z"/></clipPath></defs><g clip-path="url(#${id})">${art.svg}</g>`; }
  return art;
}
/** What a costume file makes its standard pieces with. */
export class Kit {
  /** `still`: all of him is drawn as one picture (a turn), so what would hang or stand by the bones has to be drawn as it flies. */
  constructor(public F: Frame, public f: Fig, private mover: Pick<SuitMover, 'hands'>, public still = false) {}
  /** A sleeve from shoulder to wrist, always as wide as it is, lit along its upper side: half its width at the shoulder, the elbow and the wrist; `band`: how wide its light and its shade are; `from`: only from there on (0 the shoulder, 1 the elbow), for a forearm drawn once more over what its shoulder lies under. */
  arm(i: 0 | 1, w: [number, number, number], t: Tone, o: { band?: [number, number]; name?: string; when?: Strip['when']; round?: number; from?: number; /** It lies over the body and is set into it with a seam, his armpit below it (1) or above (-1): no round end on his chest (see `openArm`, ./stuff). */ grows?: 1 | -1 } = {}): Strip | Art {
    if (this.still) { const l = this.F.pose.arms[i]; return { name: o.name ?? `arm${i}`, on: `fore${i}`, svg: mass([tube([l.s, l.e, this.F.wrist(i)], w, this.F.view, 9)], t, { dx: -4, dy: -7 }) }; }
    const g = this.F.k, [a, b, c] = w.map((x) => x * g), x0 = o.from === undefined ? -a : o.from * U, box: Pic['box'] = [x0, -24, U + V + 4 - x0, 48], at = (u: number) => (u < 0 ? a * Math.sqrt(Math.max(0, 1 - (u / a) ** 2)) : u < U ? mix(a, b, u / U) : mix(b, c, (u - U) / V));
    return { kind: 'strip', name: o.name ?? `arm${i}`, pic: sleeveArt(w, t, 1, box, o.grows), other: sleeveArt(w, t, -1, box, o.grows), line: `arm${i}`, at: [0, U, U + V], round: o.round ?? 0.42, cols: 96, rows: 6, wide: Float32Array.from({ length: 97 }, (_, k) => at(box[0] + (box[2] * k) / 96)), band: (o.band ?? [2.1, 7.6]).map((x) => x * g) as [number, number], when: o.when };
  }
  /** What is drawn on a sleeve (a stripe, a band of flowers): its picture along the arm, x 0 the shoulder, 60 the elbow, 108 the wrist, y across it. */
  onArm(i: 0 | 1, svg: string, box: Pic['box'], o: { name?: string; when?: Strip['when'] } = {}): Strip | Art { if (this.still) return { name: o.name ?? `trim${i}`, on: `fore${i}`, svg: undefined }; return { kind: 'strip', name: o.name ?? `trim${i}`, pic: { svg, box }, line: `arm${i}`, at: [0, U, U + V], round: 0.42, cols: 40, rows: 3, when: o.when }; }
  /** His hand in every shape the scene asks for, and the in-betweens. `k`: its size; `side`: which side its thumb is on (1: up when it points right). `part`: only what lies behind, or in front of, something it holds. */
  hand(i: 0 | 1, o: { k?: number; side?: 1 | -1; press?: string; part?: 'back' | 'front'; tone?: Tone; shapes?: Record<string, Shape>; art?: (s: Shape, w: [number, number], wr: number, side: 1 | -1) => { back: string; front: string } } = {}): Art[] {
    const [, e, w] = this.F.arms[i], wr = Math.atan2(w[1] - e[1], w[0] - e[0]), all: Record<string, Shape> = { ...HANDS, ...o.shapes }, side = o.side ?? (Math.cos(wr) > 0 ? 1 : -1);
    return this.mover.hands[i].map(([a, b, u], j) => {
      if (!all[a] || !all[b]) throw new Error(`no hand ${all[a] ? b : a}`); const l = this.F.pose.arms[i], turn = (n: string): Shape => (n === 'hip' && l.ang !== undefined ? { ...all.hip, tilt: Math.atan2(Math.sin(wr - l.ang), Math.cos(wr - l.ang)) * side } : all[n]), s = u ? between(turn(a), turn(b), u) : turn(a), h = (o.art ?? ((s, w, wr, side) => handArt(s, w, wr, o.tone ?? this.f.skin, side, (o.k ?? 0.94) * this.F.k, o.press)))(s, [w[0], w[1]], wr, side);
      return { name: `hand${i}${o.part ?? ''}${j}`, svg: o.part === 'back' ? h.back : o.part === 'front' ? h.front : h.back + h.front, on: `hand${i}`, cell: 40, placed: true, when: { by: `hand${i}`, is: j } };
    });
  }
  /** The shade under all of him, and one under each foot. */
  floor(o: { rx?: number; op?: number; tint?: string; /** Half as wide as a foot's own shade. */ foot?: number } = {}): Skin[] {
    const F = this.F, el = (name: string, [cx, cy]: V3, rx: number, ry: number, op: number): Skin => skin(name, { svg: `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${o.tint ?? '#16243F'}" fill-opacity="${op}"/>`, box: [cx - rx - 1, cy - ry - 1, rx * 2 + 2, ry * 2 + 2] }, F.bones, new View(0), { cols: 1, rows: 1, deep: () => 0, hold: () => [[name, 1]] }), k = F.k, on = (p: Skin): Skin => ({ ...p, always: true, plain: true });
    return [on(el('floor', [(F.ankle[0][0] + F.ankle[1][0]) / 2, F.ground + 1, 0], (o.rx ?? 84) * k, 10 * k, o.op ?? 0.13)), el('sole0', F.rests.sole0, (o.foot ?? 32) * k, 6 * k, 0.25), el('sole1', F.rests.sole1, (o.foot ?? 32) * k, 6 * k, 0.25)];
  }
  /** A foot that bends at its ball. */
  foot(i: 0 | 1, svg: string): Art { const a = this.F.pose.legs[i][2]; return { name: `foot${i}`, svg, on: this.F.foot(i), deep: deepEgg([a[0], 200, a[2] + 10], [30, 30, 34], this.F.view), cell: 5 }; }
  /** A child's depths: `deep` as it is on a grown one. */
  deep(d: (x: number, y: number) => number) { const k = this.F.k; return k === 1 ? d : (x: number, y: number) => d(x / k, 52 + (y - 52) / k) * k; }
  /** Drawn as on a grown one, laid on a child's body. */
  fit(svg: string) { const k = this.F.k; return k === 1 || !svg ? svg : `<g transform="translate(0 ${52 * (1 - k)}) scale(${k})">${svg}</g>`; }
  /** Something hanging. */
  hang(name: string, svg: string | undefined, o: Partial<Art> & { chain?: string } = {}): Art { const c = o.chain ?? name; return { name, svg, on: (p) => this.F.onChain(c, p), cell: 7, ...o }; }
  /** A ribbon, a rope, a scarf in the air: `svg` drawn straight along x (from 0, `long` units, y across it), laid along the line `name` of `n` joints that the costume's own hook gives (`L`). */
  ribbon(name: string, svg: string, o: { long: number; wide: number; n: number; cols?: number; when?: Strip['when']; always?: boolean }): Strip { return { kind: 'strip', name, pic: { svg, box: [0, -o.wide / 2, o.long, o.wide] }, line: name, at: Array.from({ length: o.n }, (_, j) => (o.long * j) / (o.n - 1)), round: 0, cols: o.cols ?? 48, rows: 2, when: o.when, always: o.always }; }
  /** Breath: what the chest does to a piece that lies on it. */
  breath(d = 0.03) { const F = this.F, top = F.neck[1] - 16 * F.k, low = F.pelvis[1] + 12 * F.k; return { by: 'breath', d: (p: V3): V3 => { const k = d * soft((p[1] - top) / (34 * F.k)) * soft((low - p[1]) / (34 * F.k)); return [(p[0] - F.waist[0]) * k, -1.4 * F.k * soft((F.pelvis[1] - 6 - p[1]) / (80 * F.k)), p[2] * k]; } }; }
}
/** What a face does between two of its drawings: the mouth widens, the jaw drops, the cheeks push up, the brows rise. */
export const acting = (cx: number) => [
  { by: 'faceX', d: (): V3 => [1, 0, 0] }, { by: 'faceY', d: (): V3 => [0, 1, 0] }, { by: 'wide', d: (_: V3, x: number, y: number): V3 => [(x - cx) * 0.4 * Math.exp(-(((x - cx) / 24) ** 2) - ((y - 43) / 11) ** 2), 0, 0] }, { by: 'chin', d: (_: V3, _x: number, y: number): V3 => [0, 7 * soft((y - 37) / 14), 0] },
  { by: 'cheek', d: (_: V3, _x: number, y: number): V3 => [0, -6 * Math.exp(-(((y - 15) / 9) ** 2)), 0] }, { by: 'brow', d: (_: V3, _x: number, y: number): V3 => [0, -5 * (1 - soft((y + 21) / 15)) * soft((y + 40) / 10), 0] },
];
/** Where the mouth is across the picture, his head turned `deg`. */
export const mouthAt = (deg: number) => -4 + (9 * (deg + 2)) / 32;

/** A face by its name, `name/half` and `name/shut` made from it (unless the costume draws that one itself). */
export function faceOf(P: Play, name: string): Face {
  const own = P.faces[name], [n, way] = name.split('/'), q = P.faces[n]; if (own) return own; if (!q) throw new Error(`no face ${n}`); if (!way) return q;
  const k = way === 'shut' ? 0.72 : 0.42; return { ...q, act: { ...q.act, lids: { l: [k, k], r: [k, k], ...(way === 'shut' ? { arch: -0.35, shut: true } : {}) } } };
}

export const bonesOf = (F: Frame) => F.bones;
/** All of him as one picture (or his head only, or the rest of him), turned `by` degrees further, from the very pieces he is made of. */
export function drawnTurned(c: Costume, f: Fig, by: number, o: Turned = c.spin!, only?: 'body' | 'head'): string {
  const F = new Frame({ ...c.stance, deg: c.stance.deg + by, pose: { ...c.stance.pose, ...o.pose } }, [0], [], c.reach); F.hang(c.chains?.(F) ?? {}, c.own?.(F) ?? {});
  const [h0, h1] = o.hands ?? ['half', 'half'], k = new Kit(F, f, { hands: [[[h0, h0, 0]], [[h1, h1, 0]]] }, true), q = faceOf(c.play, o.face), v = F.home;
  const svg = (p: Piece) => (p === HEAD || p === SPIN || 'kind' in p ? '' : ((s) => (p.placed ? s : k.fit(s)))((typeof p.svg === 'function' ? p.svg(q) : p.svg) ?? ''));
  // (an arm lies behind him or in front, as it is turned)
  const behind = [0, 1].map((i) => { const l = F.pose.arms[i]; return F.view.z(l.e) + F.view.z(l.h) < 0; }), back: string[] = [], mid: string[] = [], front: string[] = [];
  for (const p of c.body(f, F, k)) { if (p === SPIN) continue; if (p === HEAD) { if (only !== 'body') mid.push(...c.head(f, v, k, 0).map((a) => (a === HEAD || a === SPIN || 'kind' in a ? '' : (typeof a.svg === 'function' ? a.svg(q) : a.svg) ?? ''))); continue; } if (only === 'head') continue; const arm = /^(arm|hand|cuff|trim)[01]/.exec(p.name), i = arm ? +p.name[arm[0].length - 1] : -1; (i < 0 ? mid : behind[i] ? back : front).push(svg(p)); }
  return [...back, ...mid, ...front].join('');
}
/** A costume on this person, drawn once and bound. */
export async function build(c: Costume, f: Fig, F: Frame, mover: SuitMover): Promise<Drawing> {
  const kit = new Kit(F, f, mover), flatView = new View(0), parts: Part[] = [], cut: string[] = [];
  const put = async (p: Art, view: View, x: { suffix?: string; when?: Art['when'] } = {}, svg = p.svg as string | undefined, name = p.name) => {
    const pic = p.box && svg ? { svg, box: p.box } : await inked(svg ?? '', () => cut.push(name)); if (!pic) return;
    const cell = p.cell ?? 14, on = p.on; parts.push(skin(name + (x.suffix ?? ''), pic, F.bones, view, { cols: p.cols ?? Math.max(2, Math.round(pic.box[2] / cell)), rows: p.rows ?? Math.max(2, Math.round(pic.box[3] / cell)), deep: p.deep ?? (() => 0), hold: typeof on === 'string' ? () => [[on, 1]] : on, morph: p.morph, keys: p.keys, when: p.when && x.when ? { ...p.when, and: x.when } : p.when ?? x.when })); Object.assign(parts[parts.length - 1], { always: p.always, fade: p.fade, plain: p.plain });
  };
  const heads = async () => {
    for (let s = 0; s < F.heads.length; s++) {
      const v = F.heads[s], back = new View(F.turns[s]), x = { suffix: `@${s}`, when: F.heads.length > 1 ? { by: 'head', is: s } : undefined };
      for (const p of c.head(f, v, kit, s)) {
        if (p === HEAD || p === SPIN) continue; if ('kind' in p) { parts.push(p); continue; }
        if (typeof p.svg !== 'function') { await put(p, back, x); continue; }
        for (const [j, [name, on]] of mover.faces.entries()) if (on === s) await put({ ...p, morph: p.morph ?? acting(mouthAt(v.deg)), when: { by: 'mood', is: j } }, back, {}, p.svg(faceOf(c.play, name)), `${p.name}${j}`);
      }
    }
  };
  const all = c.body(f, F, kit), apart = all.includes(SPIN), sets = c.spin ? [c.spin, ...(c.spin.then ?? [])] : [];
  const spun = async (only?: 'body' | 'head') => { let m = 0; for (const o of sets) for (let i = 0; i < o.n; i++, m++) await put({ name: `spin${only === 'head' ? 'head' : ''}${m}`, svg: drawnTurned(c, f, (360 * i) / o.n, o, only), on: c.spin!.on ?? 'pelvis', cell: 60, when: { by: 'spin', is: m } }, flatView); };
  for (const p of all) { if (p === HEAD) { await heads(); if (apart) await spun('head'); } else if (p === SPIN) await spun('body'); else if ('kind' in p) parts.push(p); else await put(p.placed ? p : { ...p, svg: typeof p.svg === 'string' ? kit.fit(p.svg) : p.svg, deep: p.deep && kit.deep(p.deep) }, flatView); }
  if (!apart) await spun();
  return { bones: F.bones, rests: F.bones.map((b) => F.rests[b]), parts, cut };
}
export { BODY };
export type { Egg, Lathe };
