// The everyday man, woman, boy and girl on the camel's skeleton (../rig, costumes/camelSuitRig.ts shows the way): the
// standing picture (./everyday.ts, DAY_REST) taken apart into what moves by itself, each piece bound where it was drawn,
// so at rest it is that picture and nothing else. The bones live in the picture's own space (x right, y down, z towards
// us). Hidden legs still have bones: the robe hangs from them, so a knee that comes up lifts the cloth over it.
// The head is drawn twice (as he stands, and turned 32 degrees towards the front) and swaps while it turns fastest; every
// face is its own picture of the whole head, his own as figure.ts draws it.
import { Egg, Lathe, View, curve, fill, leaf, mass, rope, soften, type P2, type P3, type Tone } from '../dayCostume3d';
import { dayFace, noStars, type DayActing } from './everydayFace';
import { HANDS as KIT_HANDS, between, handArt, type HandName, type Shape } from './dayKit/hand';
import { acting, mouthAt } from './dayKit/build';
import { FLAME, FLAME_LIGHT, GLASS_Y, LIGHT, flameGlowPic, flamePic, flashPic, glowPic, lanternPic, leafPic, sparkPic, starOutlinePic, windPic } from './lanternArt';
import { COSTUME_KIT, SWATCH } from '../dayFigure';
import { ABAYA, ABAYA_ARM, CLOTH, DAY_REST, HEADC, HOOD, THOBE, hooded, THOBE_ARM, THOBE_ACCENT, everyday, hijab, inked as inkTone, kufi, tuftArt, tuftRoot, lighter, skinInk, tone, type DayPose, type TuftKind } from './everyday';
import { bareFace } from './dayKit/parts';
import type { Acting } from './daySuitFace';
import { bodyFit, cuffHand, headAt, headOf, sleeve, type Fig, type Limb, type Xp } from './dayCommon';
import type { ChainSpec } from '../dayRig/chain';
import { skin, type Part, type Pic, type Skin, type Strip, type Weights } from '../dayRig/mesh';
import type { V3 } from '../dayRig/skeleton';
import { drawOn, drawing, extent } from './dayDraw';
import { rest } from './dayRest';

export type Who = 'man' | 'woman' | 'boy' | 'girl';
export const whoOf = (f: Fig): Who => (['man', 'woman', 'boy', 'girl'] as const)[f.body] ?? 'man';
/** What a moment knocks loose on a head with no kufi: a tuft of hair (under a cap too), or one stray hair on a bare head; undefined
 *  for the kufi (it is knocked crooked itself) and for cloth, the hijab, turban and shemagh (they stay as they are: a loose end drawn
 *  as one stiff piece read as a strap, a horn or an ear, never as cloth; `tuftArt`'s 'cloth' is kept for a bendable one later), and
 *  for a girl's or woman's own hair (out of her rounded hair the tuft stood up like a stalk). */
export const tuftOf = (f: Fig): TuftKind | undefined => ((f.head === 1 && f.body % 2 === 0) || hooded(f) || [2, 3, 8, 9].includes(f.head) || (f.body % 2 === 1 && f.hair > 0) ? undefined : f.head === 6 || f.head === 7 ? (f.hair > 0 ? 'cap' : undefined) : f.hair > 0 ? 'hair' : 'one');
const tuftPair = (f: Fig): [string, string] => (tuftOf(f) === 'cloth' ? (HEADC[f.headC] ?? HEADC[1]) : (SWATCH.hairC[f.hairC] as [string, string]) ?? ['#3A2A22', '#2A1D17']);
const soft = (t: number) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); }, mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ln = (a: V3, b: V3) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** One face of theirs: which drawing of the head, the feeling, where the eyes look, the lids. */
export interface DayFace { head: 0 | 1; xp: Xp; gaze?: [number, number]; lid?: number; smile?: boolean; /** Lids and mouth acted over the drawing (in-betweens). */ act?: DayActing; /** Arrived at without a blink: a startle, the eyes snap open. */ snap?: boolean }
/** A hand's shape: the kit's (./kit/hand.ts), so it never changes in one drawing. */
export type HandShape = HandName;
/** Our own hand shapes beside the kit's: the thumbs up (a fist, its thumb standing straight up out of it, off the knuckles). */
const MY_HANDS: Record<string, Shape> = { thumb: { ...KIT_HANDS.fist, thumb: [[-6, 8], [-3, 17], [-1, 26], [0, 34]], tw: [7.6, 6.6], over: false } };
/** One drawing of a hand: on its way from one shape to another (`u` of the way; 0: the first shape itself). */
export type HandStep = [HandShape, HandShape, number];

/** The second drawing of the head is turned this far further round the way the body faces (`dh` = ±DH), and takes over
 *  halfway, at `SWAP`. */
export const DH = 32, SWAP = 16;

/** Everything about one person's skeleton that the mover needs. */
export interface DayRig {
  who: Who; f: Fig; view: View; heads: [View, View]; dh: number; kid: boolean; k: number;
  /** Joints where they were drawn. */
  rest: { pelvis: V3; waist: V3; chest: V3; neck: V3; head: V3; seat: V3; tilt: number; hip: V3[]; knee: V3[]; ankle: V3[]; arms: V3[][]; ground: number };
  chains: Record<string, { on: string; s: ChainSpec }>;
  bones: string[]; rests: Record<string, V3>;
  /** Which arm is nearer to us. */
  near: 0 | 1;
  /** The app reads right to left (Arabic): a moment's counts run that way (day 7's tiles), whichever way the figure faces. */
  rtl?: boolean;
}
export interface DayDrawing { rig: DayRig; parts: Part[]; bones: string[]; rests: V3[];
  /** A moment's lanterns as lights: the bone each hangs on, where its glass is as made, how far its light falls, its param. */
  lights: { bone: string; at: V3; reach: number; glow: string; /** The colour of its light (0..1 each). */ tint: [number, number, number] }[] }
/** A lantern as drawn: its size (see ./everydayAct `Lamp`), in front of the person or behind, near or far. */
export interface LampLook { size: number; front: 0 | 1 | 2; far?: boolean; reach: number; /** The colour of its light on the person (0..1 each; a lantern's warm light if not given). */ tint?: [number, number, number]; /** The glow's radius against the default (1). */ glowR?: number; /** A lantern (default), the streak flame, or what the wind carries by: a leaf, a line of air, a spark off the flame (no light unless it has a `reach`). */ kind?: 'lantern' | 'flame' | 'leaf' | 'wind' | 'spark' | 'outline' | 'pic'; /** A wind line that curls up at its head. */ curl?: boolean; /** A moment's own prop (`pic`): its drawing about its anchor (0, 0), which its bone places and squashes about (a stamp's foot). No light. */ art?: () => Pic }

/** A person's skeleton: where everything is in their standing picture. */
export function dayRig(f: Fig): DayRig {
  const who = whoOf(f), st = DAY_REST[who], pose = st.pose, view = new View(st.deg, pose.post), kid = f.body > 1, k = kid ? 0.817 : 1, robed = f.body % 2 === 1;
  const fit = (p: V3): V3 => (kid ? [p[0] * k, 52 * (1 - k) + p[1] * k, p[2] * k] : p), seen = (p: P3): V3 => { const [x, y] = view.at(p); return fit([x, y, view.z(p)]); }, flat = (p: V3): V3 => [p[0], p[1], 0];
  const foot = pose.feet ?? ([[0, 0, 0], [0, 0, 0]] as [P3, P3]), arms = pose.arms!, hand = robed ? 16 : 17;
  const hip = [0, 1].map((i) => flat(seen([(i ? 1 : -1) * 15, 138, 0]))), knee = [0, 1].map((i) => flat(seen([(i ? 1 : -1) * 20 + foot[i][0] * 0.5, 172, 3 + foot[i][2] * 0.5])));
  const ankle = [0, 1].map((i) => flat(seen(robed ? [(i ? 1 : -1) * 25 + foot[i][0], 200 + foot[i][1], 14 + foot[i][2]] : [(i ? 1 : -1) * 27 + foot[i][0], 199 + foot[i][1], 8 + foot[i][2]])));
  const wrist = (l: Limb): P3 => { const d = Math.hypot(l.h[0] - l.e[0], l.h[1] - l.e[1], l.h[2] - l.e[2]), q = Math.min(0.5, hand / d); return [0, 1, 2].map((j) => l.h[j] + (l.e[j] - l.h[j]) * q) as P3; };
  const arm = arms.map((l) => [l.s, l.e, wrist(l)].map((p) => flat(seen(p))));
  const hd = headAt(f, view, pose), seat: V3 = [hd.x, 56 + hd.y, 0];
  const rest = { pelvis: flat(seen([0, 140, 0])), waist: flat(seen([0, 118, 0])), chest: flat(seen([0, 96, 0])), neck: flat(seen([0, 62, 0])), head: [0, 56, 0] as V3, seat, tilt: hd.t, hip, knee, ankle, arms: arm, ground: kid ? 183 : 216 };
  const dh = (Math.sign(st.deg) || 1) * DH, heads: [View, View] = [new View(st.deg + (pose.head?.turn ?? 0)), new View(st.deg + (pose.head?.turn ?? 0) + dh)];
  // ---- what hangs: the hijab's fall over the chest (in the head's own space, on a bone that rides the chest)
  const chains: DayRig['chains'] = {};
  if (robed) { const low = kid ? 124 : 143; chains.cape = { on: 'hoodC', s: { pts: [[0, 66, 0], [0, 66 + (low - 66) * 0.36, 0], [0, 66 + (low - 66) * 0.7, 0], [0, low + 2, 0]], firm: [30, 18], keep: 0.42, most: 0.25 } }; }
  // (the robe's lower half: each side hangs from a skirt bone that follows its shin a little late)
  const links = Object.keys(chains).flatMap((c) => chains[c].s.pts.slice(1).map((_, i) => `${c}.${i}`));
  // (his kufi on a bone of its own, so a moment can knock it crooked or pop it up: about its rim's middle, in the head's space)
  // (without one, the same bone holds what a moment knocks loose instead: a corner of the scarf, a tuft of hair: `tuftOf`)
  const capped = !robed && f.head === 1;
  const bones = ['cap', 'pelvis', 'waist', 'chest', 'neck', 'head', 'hip0', 'knee0', 'foot0', 'hip1', 'knee1', 'foot1', 'skirt0', 'skirt1', 'fore0', 'hand0', 'fore1', 'hand1', 'floor', 'sole0', 'sole1', 'hoodC', ...links];
  const rests: Record<string, V3> = {
    pelvis: rest.pelvis, waist: rest.waist, chest: rest.chest, neck: rest.neck, head: rest.head, hoodC: rest.head,
    hip0: hip[0], knee0: knee[0], foot0: ankle[0], hip1: hip[1], knee1: knee[1], foot1: ankle[1], skirt0: knee[0], skirt1: knee[1],
    fore0: arm[0][2], hand0: arm[0][2], fore1: arm[1][2], hand1: arm[1][2], floor: [rest.pelvis[0], rest.ground, 0], sole0: [ankle[0][0], rest.ground - 1, 0], sole1: [ankle[1][0], rest.ground - 1, 0],
    ...Object.fromEntries(Object.keys(chains).flatMap((c) => chains[c].s.pts.slice(0, -1).map((p, i) => [`${c}.${i}`, p]))),
    cap: capped ? ([0, -40, 0] as V3) : ([...tuftRoot(heads[0], tuftOf(f) ?? 'one'), 0] as V3),
  };
  const near = (view.z(arms[0].s) > view.z(arms[1].s) ? 0 : 1) as 0 | 1;
  return { who, f, view, heads, dh, kid, k, rest, chains, bones, rests, near };
}

// ---------- the pictures
const X0 = -230, Y0 = -200, BW = 460, BH = 450, PAD = 2;
/** Pixels a unit each drawing is laid at to find the box it really fills (the same grid as the phone file's pictures, so a picture is
 *  cut from that same drawing: `keepPictures`). */
let PX = 2;
/** While a phone file is made: every drawing's picture (WebP), by its drawing, cut from the sheet `inked` drew it on, and how many are
 *  being made at once (the encoder runs beside the page; a few at a time keep the phone's cores busy without holding many sheets). */
let kept: Map<string, { box: Pic['box']; art: Promise<Uint8Array> }> | undefined, making: Promise<unknown>[] = [];
const AT_ONCE = 4;
/** From now on each drawing's picture is made as its box is found, `px` pixels a unit (WebP; PNG where the browser cannot make it):
 *  the pictures by their drawing. `stop` ends it. */
export function keepPictures(px: number): { pictures: Map<string, { box: Pic['box']; art: Promise<Uint8Array> }>; stop: () => void } {
  const o = PX; PX = px; kept = new Map(); making = []; const pictures = kept;
  return { pictures, stop: () => { if (kept === pictures) { kept = undefined; PX = o; } } };
}
/** A canvas `w` by `h` that is read back often. */
const sheetOf = (w: number, h: number) => { if (typeof OffscreenCanvas !== 'undefined') { const c = new OffscreenCanvas(w, h); return { c, g: c.getContext('2d', { willReadFrequently: true })! as unknown as CanvasRenderingContext2D }; } const c = document.createElement('canvas'); c.width = w; c.height = h; return { c, g: c.getContext('2d', { willReadFrequently: true })! }; };
export async function webp(c: OffscreenCanvas | HTMLCanvasElement): Promise<Uint8Array> {
  const b = 'convertToBlob' in c ? await c.convertToBlob({ type: 'image/webp', quality: 0.86 }) : await new Promise<Blob>((ok, no) => c.toBlob((q) => (q ? ok(q) : no(new Error('no picture'))), 'image/webp', 0.86));
  return new Uint8Array(await b.arrayBuffer());
}
/** A drawing with the box it really fills, on a grid of PX pixels a unit (+ PAD clear round it). It is read once and drawn by our own
 *  drawing (dayDraw.ts: no browser SVG renderer, so this runs in a worker), sharp over only where its numbers say it can put ink, where
 *  its exact edges are found; that sharp sheet, cut to the box, is its picture while a phone file is made. */
async function inked(svg: string): Promise<Pic | null> {
  if (!svg) return null;
  const W = Math.round(BW * PX), H = Math.round(BH * PX), d = drawing(svg);
  // (roughly, from its numbers: where its shapes, strokes, clips and masks can put ink, and a pixel round that)
  const r = extent(d, [PX, 0, 0, PX, -X0 * PX, -Y0 * PX]);
  if (!r) return breathe(null);
  const gx = Math.max(0, Math.floor(r[0]) - 1), gy = Math.max(0, Math.floor(r[1]) - 1), gw = Math.min(W, Math.ceil(r[2]) + 1) - gx, gh = Math.min(H, Math.ceil(r[3]) + 1) - gy;
  if (gw <= 0 || gh <= 0) return breathe(null);
  const P = Math.round(PAD * PX), sw = gw + 2 * P, sh = gh + 2 * P, S = sheetOf(sw, sh);
  drawOn(S.g, d, [PX, 0, 0, PX, -X0 * PX - gx + P, -Y0 * PX - gy + P], sw, sh);
  // (exactly: the first and last rows with ink, then in those rows only each row's ends)
  const e = edges(new Uint32Array(S.g.getImageData(0, 0, sw, sh).data.buffer), sw, sh, 26);
  if (!e) return breathe(null);
  const [x0, y0, x1, y1] = e, bw = x1 + 1 - x0 + 2 * P, bh = y1 + 1 - y0 + 2 * P, ox = gx - P + x0 - P, oy = gy - P + y0 - P;
  const pic: Pic = { svg, box: [X0 + ox / PX, Y0 + oy / PX, bw / PX, bh / PX] };
  if (kept && !kept.has(svg)) {
    // (cut to the box: what lies round it is clear, so a box past the sheet's edge only adds clear pixels)
    const C = sheetOf(bw, bh); C.g.drawImage(S.c as CanvasImageSource, x0 - P, y0 - P, bw, bh, 0, 0, bw, bh);
    const job = webp(C.c); kept.set(svg, { box: pic.box, art: job }); making.push(job);
    if (making.length >= AT_ONCE) await making.shift();
  }
  return breathe(pic);
}
/** Where anything is drawn in `a` (`w` wide): [first column, first row, last column, last row], or null; `cut` how many bits of a pixel
 *  are dropped before what is left counts as ink (26: an alpha of 4 or more; 0: any). */
function edges(a: Uint32Array, w: number, h: number, cut: number): [number, number, number, number] | null {
  const ink = cut ? (v: number) => v >>> cut !== 0 : (v: number) => v >>> 24 !== 0, inRow = (y: number) => { for (let i = y * w, e = i + w; i < e; i++) if (ink(a[i])) return true; return false; };
  let y0 = 0, y1 = h - 1, x0 = w, x1 = -1;
  while (y0 < h && !inRow(y0)) y0++;
  if (y0 >= h) return null;
  while (!inRow(y1)) y1--;
  for (let y = y0; y <= y1; y++) { const o = y * w; for (let x = 0; x < x0; x++) if (ink(a[o + x])) { x0 = x; break; } for (let x = w - 1; x > x1; x--) if (ink(a[o + x])) { x1 = x; break; } }
  return [x0, y0, x1, y1];
}
/** A breath for the page now and then (a cached picture decodes at once, so a whole drawing would otherwise be one long task). */
async function breathe<T>(v: T): Promise<T> { await rest(); return v; }

/** How far towards us a round body is under a place of the picture: an oval of half width `a` and half depth `b`. */
const front = (v: View, a: number, b: number, x: number) => { const A = a * v.c, B = b * v.s, w = Math.hypot(A, B) || 1, th = Math.asin(Math.max(-1, Math.min(1, x / w))) - Math.atan2(B, A); return v.z([a * Math.sin(th), 0, b * Math.cos(th)]); };
// (`soft` < 1 eases the drop at the outline: a hood whose depth falls off a cliff at its rim folds its edge cells when it turns)
const deepLathe = (L: Lathe, v: View, fit: (y: number) => number, kk: number, soft = 1) => (x: number, y: number) => { const yy = fit(y), r = L.at(yy), o: P3 = [r.x, yy, r.z]; return (v.z(o) + front(v, r.a, r.b, (x / kk - v.at(o)[0]) * soft)) * kk; };
const deepEgg = (o: P3, r: P3, v: View) => (x: number, y: number) => { const q = Math.sqrt(Math.max(0.04, 1 - ((y - o[1]) / r[1]) ** 2)); return v.z(o) + front(v, r[0] * q, r[2] * q, x - v.at(o)[0]); };

/** A chain's middle line as a smooth curve, and how far along its links each place on it is. */
export function onChain(pts: V3[], name: string, p: V3): Weights {
  const n = pts.length - 1, C: [number, number, number][] = [], at = (i: number, j: 0 | 1) => (i < 0 ? 2 * pts[0][j] - pts[1][j] : i > n ? 2 * pts[n][j] - pts[n - 1][j] : pts[i][j]);
  for (let i = 0; i < n; i++) for (let m = 0; m < 16; m++) { const t = m / 16, c = (j: 0 | 1) => { const [a, b, e, g] = [at(i - 1, j), at(i, j), at(i + 1, j), at(i + 2, j)]; return b + (t * (e - a + t * (2 * a - 5 * b + 4 * e - g + t * (3 * b - a - 3 * e + g)))) / 2; }; C.push([c(0), c(1), i + t]); }
  C.push([pts[n][0], pts[n][1], n]);
  let best = 0, far = Infinity;
  for (let i = 0; i < C.length - 1; i++) { const [ax, ay, a] = C[i], [bx, by, b] = C[i + 1], dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / (dx * dx + dy * dy || 1))), q = Math.hypot(ax + dx * t - p[0], ay + dy * t - p[1]); if (q < far) { far = q; best = a + (b - a) * t; } }
  const j = Math.max(0, Math.min(n - 1, Math.floor(best))), d = best - 0.5 - j, W: Record<number, number> = {};
  for (const [i, w] of [[j - 1, (0.5 - d) ** 2 / 2], [j, 0.75 - d * d], [j + 1, (0.5 + d) ** 2 / 2]]) { const q = Math.max(0, Math.min(n - 1, i)); W[q] = (W[q] ?? 0) + w; }
  return Object.entries(W).map(([i, w]) => [`${name}.${i}`, w]);
}

/** A sleeve as six even bands lit along one side (../rig/mesh lays them as wide as they should be). */
function sleevePic(len: number, c: string, hi: string, sh: string, op: number, lit: number, ink?: string, cap = 24): Pic {
  // (nothing before `cap` back from the shoulder: see where it is called)
  const row = (y: number, h: number, col: string, x = '') => `<rect x="${-cap}" y="${y}" width="${len + 16 + cap}" height="${h}" fill="${col}"${x}/>`;
  // (the kit's finish: a drawn line along both sides of the sleeve, as round every other part. The strip lays the picture's six rows as
  //  nothing / light edge / itself / itself / shade / nothing, and the light and the shade rows run out to nothing where the sleeve turns
  //  from the light: so the line sits at the inner edge of the two outer rows, just outside the sleeve, where it is always laid)
  const edge = ink ? row(-18.6, 2.6, ink) + row(16, 2.6, ink) : '';
  return { svg: row(-16, 32, c) + row(lit > 0 ? -16 : 8, 8, hi) + row(lit > 0 ? 8 : -16, 8, sh, ` fill-opacity="${op}"`) + edge, box: [-22, -24, len + 34, 48] };
}

/** The sleeve from a little past the elbow down, for a forearm laid over the head (his hand at his beard or chin): the upper
 *  arm stays under, the forearm comes over at one clean edge (a soft edge at the bend itself read as a smudge where the
 *  sleeve folds). Under a hijab there is no cut at all: her hem rides up over the forearm instead (`HEM_AT`). */
function foreOnly(p: Pic, U: number, V: number, i: number, lit: number): Pic {
  const id = `fo${i}${lit > 0 ? 'l' : 'd'}`, [x, y, w, h] = p.box, c = U + V * 0.3;
  return { svg: `<defs><linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="${c - 0.7}" y1="0" x2="${c}" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="${id}m" maskUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id}g)"/></mask></defs><g mask="url(#${id}m)">${p.svg}</g>`, box: p.box };
}
/** Her hem riding up over a forearm raised in front of the hijab, as a real shawl does: the hand comes out from under the hem
 *  and the cloth rests on the forearm. The hem is lifted by `hem{j}` (units), each a soft bump centred at `HEM_AT[j]` across
 *  the cape (the bumps add up to one smooth line: cos² of half-width HEM_STEP), the most at the hem and nothing at `y0`, so the
 *  cloth between gathers up and the hem bends up in an arch over the arm. The arm under it is drawn as it is (no cut). */
export const HEM_STEP = 8, HEM_AT = Array.from({ length: 19 }, (_, j) => -72 + HEM_STEP * j);
export const hemTop = (kid: boolean) => (kid ? 70 : 80);
/** Where the hijab's hem hangs (HOOD's last ring; the hood is the grown-up's size on the girl too, so it is low on her). */
export const HEM_EDGE = 146;
/** The face at rest: figure.ts's `calm` lowers the lids a third and smiles to one side, which reads smug at phone size; an
 *  everyday person at rest has the eyes open at their normal height and a small even smile (so a worry after it is a bigger
 *  change). Every `calm` face of every moment is drawn so. */
const settled = (q: DayFace): DayFace => (q.xp === 'calm' ? { ...q, xp: 'happy', lid: q.lid ?? 0, smile: true, act: { ...q.act, mouth: q.act?.mouth ?? 'calm' } } : q);
function hemBump(j: number, y0: number, low: number) {
  return (p: number[]): [number, number, number] => {
    const dx = (p[0] - HEM_AT[j]) / HEM_STEP, kx = Math.abs(dx) >= 1 ? 0 : Math.cos((Math.PI / 2) * dx) ** 2, wy = Math.min(1, Math.max(0, (p[1] - y0) / (low - y0)));
    return [0, -kx * wy, 0];
  };
}

/** This person on bones, drawn once. `faces`: every face the moments use, in the order of the param `mood`. */
/** The kit's ink finish on every part (outline, lit cloth, the kit's face and hands). */
export let INK = false; export const setInk = (on: boolean) => { INK = on; };
export async function dayDrawing(f: Fig, faces: DayFace[], hands: [HandStep[], HandStep[]] = [[['loose', 'loose', 0]], [['loose', 'loose', 0]]], lamps: LampLook[] = []): Promise<DayDrawing> {
  const R = dayRig(f), { view: v, rest, k, kid } = R, robed = f.body % 2 === 1, hood = hooded(f), st = DAY_REST[R.who], wrap = bodyFit(f).wrap;
  const pose: DayPose = { ...st.pose, rig: {}, ink: INK }; everyday(f, st.deg, pose); const body = pose.rig!;
  const G = new View(0), made = new Map<string, Pic | null>(), pic = async (key: string, svg: string | undefined, kidFit = true) => made.set(key, await inked(svg ? (kidFit ? wrap(svg) : svg) : ''));
  for (const key in body) if (!['well', 'face', 'gloom', 'hood'].includes(key)) await pic(key, body[key]);
  type Opt = Omit<Parameters<typeof skin>[4], 'cols' | 'rows'> & { cell?: number };
  const make = (key: string, view: { c: number; s: number }, o: Opt, name = key): Skin[] => { const p = made.get(key); if (!p) return []; const c = o.cell ?? 14; return [skin(name, p, R.bones, view, { ...o, cols: Math.max(2, Math.round(p.box[2] / c)), rows: Math.max(2, Math.round(p.box[3] / c)) })]; };
  const rigid = (b: string) => (): Weights => [[b, 1]], none = () => 0;
  const unfit = (y: number) => (kid ? (y - 52 * (1 - k)) / k : y);

  // ---- the trunk and the robe: chest into waist into hips, then each side of the skirt on its leg, the hem on its shin
  const trunk = (y: number): Weights => { const c = 1 - soft((y - rest.chest[1] + 4) / 36), h = soft((y - rest.waist[1] - 2) / 30); return [['chest', c * (1 - h)], ['waist', (1 - c) * (1 - h)], ['pelvis', h]]; };
  const cx = rest.pelvis[0], half = 26 * k;
  // (the cloth goes over from the thigh to the hanging skirt over a long stretch round the knee: a short one kinked the robe's side
  //  into a step when the knee came up in a crouch)
  const robeHold = (p: V3): Weights => {
    const side = soft((p[0] - cx + half) / (half * 2)), into = soft((p[1] - rest.hip[0][1] + 4) / (34 * k)), low = soft((p[1] - rest.knee[0][1] + 14 * k) / (52 * k));
    const legs: Weights = [0, 1].flatMap((i): Weights => { const s = i ? side : 1 - side; return [[`hip${i}`, s * into * (1 - low) * 0.75], [`skirt${i}`, s * into * low]]; });
    // (a quarter of the hips stays in the thigh's share: the cloth over a raised knee hangs from both)
    return [...trunk(p[1]).map(([b, w]): [string, number] => [b, w * (1 - into)]), ['pelvis', into * (1 - low) * 0.25], ...legs];
  };
  const robeDeep = deepLathe(robed ? ABAYA : THOBE, v, unfit, k);
  const parts: Part[] = [];
  // ---- a moment's lanterns: each on its own bones (its ring, its glow, its flash), drawn behind the person or in front
  // (front 2: in front of the body and the head but under the forearms raised over them: a flame sheltered in the hands)
  const lights: DayDrawing['lights'] = [], lampParts: Part[][] = [[], [], []];
  lamps.forEach((l, i) => {
    const U = 1.43 * l.size * k, ring: V3 = [0, -460, 0], fl = l.kind === 'flame', glass: V3 = [0, ring[1] + (fl ? -FLAME.glass : GLASS_Y) * U, 0];
    R.bones.push(`lamp${i}`, `halo${i}`, `bloom${i}`); R.rests[`lamp${i}`] = ring; R.rests[`halo${i}`] = glass; R.rests[`bloom${i}`] = glass;
    const one = (name: string, pc: Pic, bone: string, when?: { by: string; is: number }) => skin(name, pc, R.bones, G, { cols: 1, rows: 1, deep: none, hold: rigid(bone), when });
    // (the wind's own: a leaf, a line of air (pale at night, blue-grey by day, `lamp{i}day`), on the ring's bone; no glow, no light)
    if (l.kind === 'leaf') { lampParts[l.front].push(one(`lamp${i}`, leafPic(`l${i}`, [0, ring[1]], U), `lamp${i}`)); return; }
    if (l.kind === 'spark') {
      lampParts[l.front].push(one(`lamp${i}`, sparkPic(`l${i}`, [0, ring[1]], U, true), `lamp${i}`, { by: 'night', is: 1 }), one(`lamp${i}day`, sparkPic(`l${i}`, [0, ring[1]], U, false), `lamp${i}`, { by: 'night', is: 0 }));
      // (a spark with a reach lights what is near it from its middle, like a lantern: the promise's day 1 under the foot)
      if (l.reach > 0) lights.push({ bone: `lamp${i}`, at: [0, ring[1], 0], reach: l.reach * k, glow: `glow${i}`, tint: LIGHT.tint });
      return;
    }
    if (l.kind === 'pic' && l.art) {
      const a = l.art(); lampParts[l.front].push(one(`lamp${i}`, { svg: `<g transform="translate(0 ${ring[1]})">${a.svg}</g>`, box: [a.box[0], a.box[1] + ring[1], a.box[2], a.box[3]] }, `lamp${i}`));
      // (a prop with a reach lights the person from its middle in its own colour: the day 7 burst's gold from his chest)
      if (l.reach > 0) lights.push({ bone: `lamp${i}`, at: [0, ring[1], 0], reach: l.reach * k, glow: `glow${i}`, tint: l.tint ?? LIGHT.tint });
      return;
    }
    if (l.kind === 'outline') { lampParts[l.front].push(one(`lamp${i}`, starOutlinePic(`l${i}`, [0, ring[1]], U, true), `lamp${i}`, { by: 'night', is: 1 }), one(`lamp${i}day`, starOutlinePic(`l${i}`, [0, ring[1]], U, false), `lamp${i}`, { by: 'night', is: 0 })); return; }
    if (l.kind === 'wind') { lampParts[l.front].push(one(`lamp${i}`, windPic(`l${i}`, [0, ring[1]], U, !!l.curl, true), `lamp${i}`, { by: 'night', is: 1 }), one(`lamp${i}day`, windPic(`l${i}`, [0, ring[1]], U, !!l.curl, false), `lamp${i}`, { by: 'night', is: 0 })); return; }
    lampParts[l.front].push(fl ? one(`halo${i}`, flameGlowPic(`l${i}`, [0, glass[1]], 40 * U), `halo${i}`, { by: 'night', is: 1 }) : one(`halo${i}`, glowPic(`l${i}`, [0, glass[1]], 46 * U * (l.glowR ?? 1), l.far), `halo${i}`, { by: 'night', is: 1 }),
      one(`lamp${i}`, fl ? flamePic(`l${i}`, [0, ring[1]], U) : lanternPic(`l${i}`, [0, ring[1]], U, l.far), `lamp${i}`), one(`bloom${i}`, flashPic(`l${i}`, [0, glass[1]], (fl ? 20 : 26) * U), `bloom${i}`));
    lights.push({ bone: `lamp${i}`, at: glass, reach: l.reach * k, glow: `glow${i}`, tint: fl ? FLAME_LIGHT : LIGHT.tint });
  });
  parts.push(...lampParts[0]);
  const floor = (name: string, bone: string, [x, y]: V3, rx: number, ry: number, op: number): Skin => skin(name, { svg: `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#16243F" fill-opacity="${op}"/>`, box: [x - rx - 1, y - ry - 1, rx * 2 + 2, ry * 2 + 2] }, R.bones, G, { cols: 1, rows: 1, deep: none, hold: rigid(bone), when: { by: 'ground', is: 1 } });
  parts.push(floor('floor', 'floor', R.rests.floor, 74 * k, 9 * k, 0.12), floor('sole0', 'sole0', R.rests.sole0, 28 * k, 5.5 * k, 0.22), floor('sole1', 'sole1', R.rests.sole1, 28 * k, 5.5 * k, 0.22));

  // ---- arms: the sleeve as a strip on its line of joints, the cuff on the forearm, the hand on its bone in every shape
  const T0 = tone(CLOTH[f.outC] ?? CLOTH[robed ? 8 : 0]), T = INK ? inkTone(T0) : T0, white = T.c === '#FFFFFF', hi = white ? '#FFFFFF' : lighter(T, 0.32), band = robed ? lighter({ ...T, c: T.sh }, 0.25) : T.c;
  const W3 = (robed ? ABAYA_ARM : THOBE_ARM).map((w) => w * k) as [number, number, number], arms = st.pose.arms!;
  const armParts = await Promise.all([0, 1].map(async (i) => {
    const d = i ? 1 : -1, L = arms[i], s = sleeve(v, d, L, T, { w: robed ? ABAYA_ARM : THOBE_ARM, hand: robed ? 16 : 17 }), [S0, E, Wr] = rest.arms[i], U = ln(S0, E), V = ln(E, Wr);
    // (the round end of the sleeve at the shoulder closes at one of the strip's points, and its picture starts there: past it the strip had
    //  no width, and its two drawn lines laid together stuck out of the shoulder as a little dark stub. Where the end fell just short of
    //  the next point, the last column was nearly as thin, a stub again: then the end is made a hair shorter, to close at that point)
    const cols = Math.round((U + V + 34) / 2.2), du = (U + V + 34) / cols, e0 = -22 + du * Math.floor((22 - W3[0]) / du + 1e-6);
    const thin = W3[0] * Math.sqrt(Math.max(0, 1 - ((e0 + du) / W3[0]) ** 2)) < 0.25 * W3[0], cap = thin ? -(e0 + du) : -e0, R0 = thin ? cap : W3[0];
    const wide = (u: number) => (u < 0 ? W3[0] * Math.sqrt(Math.max(0, 1 - (u / R0) ** 2)) : u < U ? mix(W3[0], W3[1], u / U) : mix(W3[1], W3[2], Math.min(1, (u - U) / V)));
    const lit = sleevePic(U + V, T.c, hi, T.sh, T.op, 1, INK ? T.ink : undefined, cap), dark = sleevePic(U + V, T.c, hi, T.sh, T.op, -1, INK ? T.ink : undefined, cap);
    const strip = (name: string, when?: Strip['when'], fore = false): Strip => ({ kind: 'strip', name, pic: fore ? foreOnly(lit, U, V, i, 1) : lit, line: `arm${i}`, at: [0, U, U + V], round: 0.42, cols, rows: 6, other: fore ? foreOnly(dark, U, V, i, -1) : dark, wide: Float32Array.from({ length: cols + 1 }, (_, q) => wide(lit.box[0] + (lit.box[2] * q) / cols)), band: [2.1 * k, 7.6 * k], when });
    // (the cuff and the hand at the wrist, as cuffHand draws them; each hand shape its own picture)
    await pic(`cuff${i}`, cuffOnly(v, s, robed, T, band, white, INK && T0.c === '#FFFFFF'));
    for (const [j, h] of hands[i].entries()) await pic(`hand${i}${j}`, handOnly(f, d, s, h, k));
    return { strip, i, j: hands[i].length };
  }));
  const handParts = (i: number, top?: boolean): Part[] => [
    ...hands[i].flatMap((_, j) => make(`hand${i}${j}`, G, { deep: none, hold: rigid(`hand${i}`), cell: 40, when: { by: `hand${i}`, is: j + (top ? 100 : 0) } }, `hand${i}${j}${top ? 'top' : ''}`)),
    ...make(`cuff${i}`, G, { deep: none, hold: rigid(`fore${i}`), cell: 40, when: { by: `top${i}`, is: top ? 1 : 0 } }, `cuff${i}${top ? 'top' : ''}`),
    // (the forearm alone over the hijab, the upper arm staying under it: it comes out from under the cape)
    ...(top ? make(`cuff${i}`, G, { deep: none, hold: rigid(`fore${i}`), cell: 40, when: { by: `out${i}`, is: 1 } }, `cuff${i}out`) : []),
  ];
  const far = R.near ? 0 : 1, nearI = R.near;
  // far arm: behind everything of the body (param `top${far}` 0), or over the head and hijab (1: hands at the face or chin)
  parts.push(armParts[far].strip(`arm${far}`, { by: `top${far}`, is: 0 }), ...handParts(far));
  // ---- the shoes under the hem: the far one, then the near one
  const shoeHold = (i: number) => rigid(`foot${i}`), shoeOrder = [far, nearI];
  for (const i of shoeOrder) parts.push(...make(`shoe${i}`, G, { deep: none, hold: shoeHold(i), cell: 12 }));
  if (!hood) parts.push(...make('neck', G, { deep: robeDeep, hold: (p) => (p[1] < rest.neck[1] ? [['neck', 1]] : [['neck', 0.5], ['chest', 0.5]]), cell: 8 }));
  parts.push(...make('robe', G, { deep: robeDeep, hold: robeHold, cell: 7 }));
  if (!hood) parts.push(...make('collar', G, { deep: robeDeep, hold: (p) => [['neck', 1 - soft((p[1] - 52) / 12)], ['chest', soft((p[1] - 52) / 12)]], cell: 8 }));
  // (her far arm raised in front of her, under her hijab: over the body and under the hem riding up on it, param `mid${far}`)
  if (robed) parts.push(armParts[far].strip(`arm${far}mid`, { by: `mid${far}`, is: 1 }), ...make(`cuff${far}`, G, { deep: none, hold: rigid(`fore${far}`), cell: 40, when: { by: `mid${far}`, is: 1 } }, `cuff${far}mid`));
  // near arm: over the body, under the head (param `top${i}` 0), or raised over it (1)
  parts.push(armParts[nearI].strip(`arm${nearI}`, { by: `top${nearI}`, is: 0 }), ...handParts(nearI));

  // (the loose bit a moment knocks out where there is no kufi: on the kufi's bone, seen only while it is knocked (param `tuft`),
  // drawn behind the head so its root stays hidden)
  const loose = async (s: 0 | 1, hv: View, back: View, when: { by: string; is: number }) => {
    const kind = tuftOf(f); if (!kind) return;
    await pic(`tuft@${s}`, tuftArt(hv, kind, tuftPair(f)), false);
    for (const p of make(`tuft@${s}`, back, { deep: none, hold: rigid('cap'), when, cell: 10 })) { p.fade = 'tuft'; parts.push(p); }
  };
  // ---- the head, twice; every face a picture of the whole head (inside the hood for her)
  for (const s of [0, 1] as const) {
    const hv = R.heads[s], back = new View(s ? R.dh : 0), when = { by: 'head', is: s }, head = rigid('head');
    const headDeep = deepEgg([0, -6, 0], [50, 58, 46], hv), morph = acting(mouthAt(hv.deg));
    // (behind the head: only what sticks out past it shows, its outline running into the head's or the scarf's)
    await loose(s, hv, back, when);
    if (hood) {
      const H = tone(HEADC[f.headC] ?? HEADC[1]), low = kid ? 124 : 143, mine: Record<string, string> = {};
      hijab(f, hv, H, { ...st.pose, xp: 'happy' }, low, mine);
      for (const key of ['well', 'gloom', 'hood']) await pic(`${key}@${s}`, mine[key], false);
      // (the face inside turns with the hood's own depth, set back: so it never slides out past the hood's side)
      const hoodDeep = deepLathe(HOOD, hv, (y) => y, 1, 0.72), inHood = (x: number, y: number) => hoodDeep(x, y) - 14, cape = R.chains.cape.s.pts;
      // (round the face it is the head's; over the shoulders the chest's, swinging on its fall)
      const hoodHold = (p: V3): Weights => { const u = soft((p[1] - 46) / 34); return [['head', 1 - u], ...onChain(cape, 'cape', p).map(([b, w]): [string, number] => [b, w * u])]; };
      parts.push(...make(`well@${s}`, back, { deep: () => 4, hold: head, when, cell: 12 }));
      for (const [j, q0] of faces.entries()) if (q0.head === s) {
        const q = settled(q0), one: Record<string, string> = {}; hijab(f, hv, H, { ...st.pose, xp: q.xp, head: { ...st.pose.head, gaze: q.gaze, look: q.lid === undefined && !q.smile ? undefined : { lid: q.lid, smile: q.smile } } }, low, one);
        await pic(`face${j}`, dayFace(one.face, f, hv.deg, q.act, true), false); parts.push(...make(`face${j}`, back, { deep: inHood, hold: head, morph, when: { by: 'mood', is: j }, cell: 10 }));
      }
      parts.push(...make(`gloom@${s}`, back, { deep: inHood, hold: head, when, cell: 14 }), ...make(`hood@${s}`, back, { deep: hoodDeep, hold: hoodHold, when, cell: 6, morph: HEM_AT.map((_, j) => ({ by: `hem${j}`, d: hemBump(j, hemTop(kid), HEM_EDGE) })) }));
    } else {
      for (const [j, q0] of faces.entries()) if (q0.head === s) {
        const q = settled(q0);
        // (the kit's finish: the face lit and inked as the suits' (suitFace), his kufi on it in the round)
        const inkFace = () => bareFace(f.head === 1 ? { ...f, head: 0, hair: 0 } : f, hv, { xp: q.xp, gaze: q.gaze, lid: q.lid, act: (q.act ? { ...q.act, mouth: q.act.mouth === 'laugh' ? 'cheer' : q.act.mouth === 'calm' ? 'smile' : q.act.mouth } : undefined) as Acting | undefined });
        await pic(`face${j}`, INK ? noStars(inkFace()) : dayFace(headOf(f, hv.deg, q.xp, { gaze: q.gaze, look: q.lid === undefined && !q.smile ? undefined : { lid: q.lid, smile: q.smile } }), f, hv.deg, q.act), false);
        parts.push(...make(`face${j}`, back, { deep: headDeep, hold: head, morph, when: { by: 'mood', is: j }, cell: 10 }));
      }
      // (inked, his kufi is its own piece on its own bone, over the face: drawn once per head drawing)
      if (INK && f.head === 1) { await pic(`cap@${s}`, kufi(hv, HEADC[f.headC] ?? HEADC[0]), false); parts.push(...make(`cap@${s}`, back, { deep: none, hold: rigid('cap'), when, cell: 10 })); }
    }
  }
  parts.push(...lampParts[2]);
  // far arm over the head (under the near one), then the near arm raised: over the head
  parts.push(armParts[far].strip(`arm${far}top`, { by: `top${far}`, is: 1 }), armParts[far].strip(`arm${far}out`, { by: `out${far}`, is: 1 }, true), ...handParts(far, true));
  parts.push(armParts[nearI].strip(`arm${nearI}top`, { by: `top${nearI}`, is: 1 }), armParts[nearI].strip(`arm${nearI}out`, { by: `out${nearI}`, is: 1 }, true), ...handParts(nearI, true));
  parts.push(...lampParts[1]);
  return { rig: R, parts, bones: R.bones, rests: R.bones.map((b) => R.rests[b]), lights };
}

/** The cuff band alone, standing out of the sleeve at the wrist (cuffHand's own shapes, without the hand). */
function cuffOnly(v: View, s: ReturnType<typeof sleeve>, robed: boolean, T: ReturnType<typeof tone>, band: string, white: boolean, accent = false): string {
  const [ux, uy] = s.dir, W = s.wrist, w = robed ? [15.4, 16.6] : [14.2, 15.4], long = robed ? 7 : 8, P = (a: number, b: number) => `${(W[0] + ux * a - uy * b).toFixed(2)},${(W[1] + uy * a + ux * b).toFixed(2)}`;
  const bulge = (b: number) => -2 * s.open * b * 0.8, ring = (a: number, b: number, back = false) => `${back ? '' : `M${P(a, -b)}`}Q${P(a + bulge(b), 0)} ${P(a, back ? -b : b)}`;
  const d = `${ring(-3, w[0])}L${P(long, w[1])}${ring(long, w[1], true)}Z`, trim = robed ? lighter(T, 0.45) : accent ? THOBE_ACCENT : white ? '#C5D0E6' : lighter({ ...T, c: T.sh }, 0.35);
  return mass([d], { ...T, c: band }, { dx: -2.6, dy: -2.6 }) + `<path d="${ring(long - 1.2, w[1])}" fill="none" stroke="${trim}" stroke-width="2.8" stroke-linecap="round"/>`;
}
/** A fist with form, the back of it towards us: broad over the knuckles, the four fingers folded under in a row of rounded
 *  joints, each its own shape with a crease between, the thumb along the side over them. Seen as hands.ts sees a hand
 *  (`ang` the way the knuckles point, `side` the thumb's side). */
/** A hand alone, at the wrist where the cuff will lie over it: the kit's hand (./kit/hand.ts), on its way from one shape to
 *  another when `h` says so, so a hand never changes in one drawing. */
function handOnly(f: Fig, d: number, s: ReturnType<typeof sleeve>, h: HandStep, k: number): string {
  const [ux, uy] = s.dir, wr = Math.atan2(uy, ux), side = (-d || 1) as -1 | 1, shape = (n: HandShape): Shape => MY_HANDS[n] ?? (KIT_HANDS as Record<string, Shape>)[n] ?? KIT_HANDS.loose;
  const S = h[2] ? between(shape(h[0]), shape(h[1]), h[2]) : shape(h[0]), art = handArt(S, [s.wrist[0] - ux * 6 * k, s.wrist[1] - uy * 6 * k], wr, INK ? skinInk(f) : f.skin, side, 0.94 * k);
  // (the wrist goes no further back than the cuff's own back edge: a hand's root drawn over the sleeve showed as bare skin
  //  between the sleeve and the cuff)
  const W = s.wrist, P = (a: number, b: number) => `${(W[0] + ux * a - uy * b).toFixed(2)},${(W[1] + uy * a + ux * b).toFixed(2)}`;
  return `<clipPath id="hw"><path d="M${P(-1.5 * k, -90)}L${P(-1.5 * k, 90)}L${P(120, 90)}L${P(120, -90)}Z"/></clipPath><g clip-path="url(#hw)">${art.back + art.front}</g>`;
}
void Egg; void fill; void cuffHand; void curve; void leaf; void rope; void soften; void mass;
