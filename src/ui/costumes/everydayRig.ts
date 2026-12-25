// The everyday man, woman, boy and girl on the camel's skeleton (../rig, costumes/camelSuitRig.ts shows the way): the
// standing picture (./everyday.ts, DAY_REST) taken apart into what moves by itself, each piece bound where it was drawn,
// so at rest it is that picture and nothing else. The bones live in the picture's own space (x right, y down, z towards
// us). Hidden legs still have bones: the robe hangs from them, so a knee that comes up lifts the cloth over it.
// The head is drawn twice (as he stands, and turned 32 degrees towards the front) and swaps while it turns fastest; every
// face is its own picture of the whole head, his own as figure.ts draws it.
import { Egg, Lathe, View, curve, fill, leaf, mass, rope, soften, type P2, type P3, type Tone } from '../costume3d';
import { dayFace, type DayActing } from './everydayFace';
import { HANDS as KIT_HANDS, between, handArt, type HandName, type Shape } from './kit/hand';
import { acting, mouthAt } from './kit/build';
import { FLAME, FLAME_LIGHT, GLASS_Y, LIGHT, flameGlowPic, flamePic, flashPic, glowPic, lanternPic, leafPic, sparkPic, starOutlinePic, windPic } from './lanternArt';
import { COSTUME_KIT } from '../figure';
import { ABAYA, ABAYA_ARM, CLOTH, DAY_REST, HEADC, HOOD, THOBE, THOBE_ARM, everyday, hijab, lighter, tone, type DayPose } from './everyday';
import { bodyFit, cuffHand, headAt, headOf, sleeve, type Fig, type Limb, type Xp } from './common';
import type { ChainSpec } from '../rig/chain';
import { skin, type Part, type Pic, type Skin, type Strip, type Weights } from '../rig/mesh';
import type { V3 } from '../rig/skeleton';

export type Who = 'man' | 'woman' | 'boy' | 'girl';
export const whoOf = (f: Fig): Who => (['man', 'woman', 'boy', 'girl'] as const)[f.body] ?? 'man';
const soft = (t: number) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); }, mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ln = (a: V3, b: V3) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** One face of theirs: which drawing of the head, the feeling, where the eyes look, the lids. */
export interface DayFace { head: 0 | 1; xp: Xp; gaze?: [number, number]; lid?: number; smile?: boolean; /** Lids and mouth acted over the drawing (in-betweens). */ act?: DayActing; /** Arrived at without a blink: a startle, the eyes snap open. */ snap?: boolean }
/** A hand's shape: the kit's (./kit/hand.ts), so it never changes in one drawing. */
export type HandShape = HandName;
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
}
export interface DayDrawing { rig: DayRig; parts: Part[]; bones: string[]; rests: V3[];
  /** A moment's lanterns as lights: the bone each hangs on, where its glass is as made, how far its light falls, its param. */
  lights: { bone: string; at: V3; reach: number; glow: string; /** The colour of its light (0..1 each). */ tint: [number, number, number] }[] }
/** A lantern as drawn: its size (see ./everydayAct `Lamp`), in front of the person or behind, near or far. */
export interface LampLook { size: number; front: 0 | 1 | 2; far?: boolean; reach: number; /** A lantern (default), the streak flame, or what the wind carries by: a leaf, a line of air, a spark off the flame (no light unless it has a `reach`). */ kind?: 'lantern' | 'flame' | 'leaf' | 'wind' | 'spark' | 'outline'; /** A wind line that curls up at its head. */ curl?: boolean }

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
  const bones = ['pelvis', 'waist', 'chest', 'neck', 'head', 'hip0', 'knee0', 'foot0', 'hip1', 'knee1', 'foot1', 'skirt0', 'skirt1', 'fore0', 'hand0', 'fore1', 'hand1', 'floor', 'sole0', 'sole1', 'hoodC', ...links];
  const rests: Record<string, V3> = {
    pelvis: rest.pelvis, waist: rest.waist, chest: rest.chest, neck: rest.neck, head: rest.head, hoodC: rest.head,
    hip0: hip[0], knee0: knee[0], foot0: ankle[0], hip1: hip[1], knee1: knee[1], foot1: ankle[1], skirt0: knee[0], skirt1: knee[1],
    fore0: arm[0][2], hand0: arm[0][2], fore1: arm[1][2], hand1: arm[1][2], floor: [rest.pelvis[0], rest.ground, 0], sole0: [ankle[0][0], rest.ground - 1, 0], sole1: [ankle[1][0], rest.ground - 1, 0],
    ...Object.fromEntries(Object.keys(chains).flatMap((c) => chains[c].s.pts.slice(0, -1).map((p, i) => [`${c}.${i}`, p]))),
  };
  const near = (view.z(arms[0].s) > view.z(arms[1].s) ? 0 : 1) as 0 | 1;
  return { who, f, view, heads, dh, kid, k, rest, chains, bones, rests, near };
}

// ---------- the pictures
const X0 = -230, Y0 = -200, BW = 460, BH = 450, S = 1.2, PAD = 2;
let sheet: CanvasRenderingContext2D | undefined;
/** A drawing with the box it really fills. */
async function inked(svg: string): Promise<Pic | null> {
  if (!svg) return null;
  const W = BW * S, H = BH * S, im = new Image(); im.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${X0} ${Y0} ${BW} ${BH}" width="${W}" height="${H}">${svg}</svg>`)}`; await im.decode();
  if (!sheet) { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; sheet = cv.getContext('2d', { willReadFrequently: true })!; }
  sheet.clearRect(0, 0, W, H); sheet.drawImage(im, 0, 0);
  const a = new Uint32Array(sheet.getImageData(0, 0, W, H).data.buffer); let x0 = W, y0 = H, x1 = -1, y1 = 0;
  for (let i = 0; i < a.length; i++) if (a[i] >>> 26) { const x = i % W, y = (i / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
  return x1 < 0 ? null : { svg, box: [x0 / S + X0 - PAD, y0 / S + Y0 - PAD, (x1 + 1 - x0) / S + PAD * 2, (y1 + 1 - y0) / S + PAD * 2] };
}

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
function sleevePic(len: number, c: string, hi: string, sh: string, op: number, lit: number): Pic {
  const row = (y: number, h: number, col: string, x = '') => `<rect x="-24" y="${y}" width="${len + 40}" height="${h}" fill="${col}"${x}/>`;
  return { svg: row(-16, 32, c) + row(lit > 0 ? -16 : 8, 8, hi) + row(lit > 0 ? 8 : -16, 8, sh, ` fill-opacity="${op}"`), box: [-22, -24, len + 34, 48] };
}

/** The sleeve from a little past the elbow down, for a forearm laid over the hijab: the cape lies over the upper arm and the
 *  bend, the forearm comes out from under it at one clean edge (a soft edge at the bend itself read as a smudge where the
 *  sleeve folds, and a short forearm showed only that). Under a hijab the edge sits nearer the bend: `capeFlap` lays the
 *  cape's own hem over it. */
function foreOnly(p: Pic, U: number, V: number, i: number, lit: number, caped = false): Pic {
  const id = `fo${i}${lit > 0 ? 'l' : 'd'}`, [x, y, w, h] = p.box, c = U + V * (caped ? FLAP_AT : 0.3);
  return { svg: `<defs><linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="${c - 0.7}" y1="0" x2="${c}" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="${id}m" maskUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id}g)"/></mask></defs><g mask="url(#${id}m)">${p.svg}</g>`, box: p.box };
}
/** Where along the forearm (from the bend) a forearm raised over the hijab comes out from under it. */
const FLAP_AT = 0.12;
/** The hijab's hem lifted over a forearm raised in front of it, drawn as the arm rests (elbow `E`, wrist `W`, the sleeve's half
 *  width `H`) and carried rigidly by the forearm: a lobe of the cape over the bend, its hem across the sleeve and a little past
 *  both its sides, bowed towards the hand, one fold running back to the bend, and its shadow on the sleeve. So the eye follows
 *  hand, cuff, forearm and the cape's edge (a bare cut read as a cuff floating on the cape). */
function capeFlap(E: P2, W: P2, H: number, cape: Tone, cloth: Tone): string {
  const L = Math.hypot(W[0] - E[0], W[1] - E[1]), d: P2 = [(W[0] - E[0]) / L, (W[1] - E[1]) / L], nn: P2 = [-d[1], d[0]], c = L * FLAP_AT;
  const at = (u: number, q: number): string => `${(E[0] + d[0] * u + nn[0] * q).toFixed(2)},${(E[1] + d[1] * u + nn[1] * q).toFixed(2)}`;
  const R = H + 3.2, bow = 4.6, hem = (q: number) => c + 1.6 + bow * (1 - (q / R) ** 2) + 0.7 * Math.sin(q / 3.6 + 0.7), N = 14, qs = Array.from({ length: N + 1 }, (_, j) => -R + (2 * R * j) / N);
  const edge = qs.map((q, j) => `${j ? 'L' : 'M'}${at(hem(q), q)}`).join('');
  // (the lobe: from the hem back over the bend, its sides rounding in, so it reads as cloth lying over the elbow)
  const back = `L${at(c - 4, R + 0.6)}Q${at(c - 13, R - 1)} ${at(c - 15, 0)}Q${at(c - 13, -R + 1)} ${at(c - 4, -R - 0.6)}Z`;
  const shade = qs.filter((q) => Math.abs(q) <= H).map((q, j) => `${j ? 'L' : 'M'}${at(hem(q), q)}`).join('') + qs.filter((q) => Math.abs(q) <= H).reverse().map((q) => `L${at(hem(q) + 1 + 3 * (1 - (q / H) ** 2), q)}`).join('') + 'Z';
  const o = (n: number) => Math.min(1, n).toFixed(2);
  // (the lobe in the cape's own colour, so it is one cloth with it; only its rolled hem catches the light)
  const roll = qs.map((q, j) => `${j ? 'L' : 'M'}${at(hem(q) - 1.7, q * 0.97)}`).join('');
  // (on a dark cape the rolled hem needs more light, or its edge is lost and the hand seems to come out of nothing)
  const hx = parseInt(cape.c.slice(1, 7), 16), lum = (0.3 * (hx >> 16) + 0.59 * ((hx >> 8) & 255) + 0.11 * (hx & 255)) / 255, lift = 0.16 + 0.26 * Math.max(0, 0.45 - lum) / 0.45;
  return `<path d="${shade}" fill="${cloth.sh}" fill-opacity="${o(cloth.op * 1.6)}"/>`
    + `<path d="${edge}${back}" fill="${cape.c}"/>`
    + `<path d="${roll}" fill="none" stroke="${lighter(cape, lift)}" stroke-opacity=".85" stroke-width="2.2" stroke-linecap="round"/>`
    + `<path d="M${at(c - 7, -R * 0.2)}Q${at(c - 2.5, -R * 0.4)} ${at(hem(-R * 0.5) - 1, -R * 0.5)}" fill="none" stroke="${cape.sh}" stroke-opacity="${o(cape.op * 0.7)}" stroke-width="1.1" stroke-linecap="round"/>`
    + `<path d="${edge}" fill="none" stroke="${cape.sh}" stroke-opacity="${o(cape.op * 2)}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
}

/** This person on bones, drawn once. `faces`: every face the moments use, in the order of the param `mood`. */
export async function dayDrawing(f: Fig, faces: DayFace[], hands: [HandStep[], HandStep[]] = [[['loose', 'loose', 0]], [['loose', 'loose', 0]]], lamps: LampLook[] = []): Promise<DayDrawing> {
  const R = dayRig(f), { view: v, rest, k, kid } = R, robed = f.body % 2 === 1, st = DAY_REST[R.who], wrap = bodyFit(f).wrap;
  const pose: DayPose = { ...st.pose, rig: {} }; everyday(f, st.deg, pose); const body = pose.rig!;
  const G = new View(0), made = new Map<string, Pic | null>(), pic = async (key: string, svg: string | undefined, kidFit = true) => made.set(key, await inked(svg ? (kidFit ? wrap(svg) : svg) : ''));
  for (const key in body) if (!['well', 'face', 'gloom', 'hood'].includes(key)) await pic(key, body[key]);
  type Opt = Omit<Parameters<typeof skin>[4], 'cols' | 'rows'> & { cell?: number };
  const make = (key: string, view: { c: number; s: number }, o: Opt, name = key): Skin[] => { const p = made.get(key); if (!p) return []; const c = o.cell ?? 14; return [skin(name, p, R.bones, view, { ...o, cols: Math.max(2, Math.round(p.box[2] / c)), rows: Math.max(2, Math.round(p.box[3] / c)) })]; };
  const rigid = (b: string) => (): Weights => [[b, 1]], none = () => 0;
  const unfit = (y: number) => (kid ? (y - 52 * (1 - k)) / k : y);

  // ---- the trunk and the robe: chest into waist into hips, then each side of the skirt on its leg, the hem on its shin
  const trunk = (y: number): Weights => { const c = 1 - soft((y - rest.chest[1] + 4) / 36), h = soft((y - rest.waist[1] - 2) / 30); return [['chest', c * (1 - h)], ['waist', (1 - c) * (1 - h)], ['pelvis', h]]; };
  const cx = rest.pelvis[0], half = 26 * k;
  const robeHold = (p: V3): Weights => {
    const side = soft((p[0] - cx + half) / (half * 2)), into = soft((p[1] - rest.hip[0][1] + 4) / (34 * k)), low = soft((p[1] - rest.knee[0][1] + 6 * k) / (30 * k));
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
    if (l.kind === 'outline') { lampParts[l.front].push(one(`lamp${i}`, starOutlinePic(`l${i}`, [0, ring[1]], U, true), `lamp${i}`, { by: 'night', is: 1 }), one(`lamp${i}day`, starOutlinePic(`l${i}`, [0, ring[1]], U, false), `lamp${i}`, { by: 'night', is: 0 })); return; }
    if (l.kind === 'wind') { lampParts[l.front].push(one(`lamp${i}`, windPic(`l${i}`, [0, ring[1]], U, !!l.curl, true), `lamp${i}`, { by: 'night', is: 1 }), one(`lamp${i}day`, windPic(`l${i}`, [0, ring[1]], U, !!l.curl, false), `lamp${i}`, { by: 'night', is: 0 })); return; }
    lampParts[l.front].push(fl ? one(`halo${i}`, flameGlowPic(`l${i}`, [0, glass[1]], 40 * U), `halo${i}`, { by: 'night', is: 1 }) : one(`halo${i}`, glowPic(`l${i}`, [0, glass[1]], 46 * U, l.far), `halo${i}`, { by: 'night', is: 1 }),
      one(`lamp${i}`, fl ? flamePic(`l${i}`, [0, ring[1]], U) : lanternPic(`l${i}`, [0, ring[1]], U, l.far), `lamp${i}`), one(`bloom${i}`, flashPic(`l${i}`, [0, glass[1]], (fl ? 20 : 26) * U), `bloom${i}`));
    lights.push({ bone: `lamp${i}`, at: glass, reach: l.reach * k, glow: `glow${i}`, tint: fl ? FLAME_LIGHT : LIGHT.tint });
  });
  parts.push(...lampParts[0]);
  const floor = (name: string, bone: string, [x, y]: V3, rx: number, ry: number, op: number): Skin => skin(name, { svg: `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#16243F" fill-opacity="${op}"/>`, box: [x - rx - 1, y - ry - 1, rx * 2 + 2, ry * 2 + 2] }, R.bones, G, { cols: 1, rows: 1, deep: none, hold: rigid(bone), when: { by: 'ground', is: 1 } });
  parts.push(floor('floor', 'floor', R.rests.floor, 74 * k, 9 * k, 0.12), floor('sole0', 'sole0', R.rests.sole0, 28 * k, 5.5 * k, 0.22), floor('sole1', 'sole1', R.rests.sole1, 28 * k, 5.5 * k, 0.22));

  // ---- arms: the sleeve as a strip on its line of joints, the cuff on the forearm, the hand on its bone in every shape
  const T = tone(CLOTH[f.outC] ?? CLOTH[robed ? 8 : 0]), white = T.c === '#FFFFFF', hi = white ? '#FFFFFF' : lighter(T, 0.32), band = robed ? lighter({ ...T, c: T.sh }, 0.25) : T.c;
  const W3 = (robed ? ABAYA_ARM : THOBE_ARM).map((w) => w * k) as [number, number, number], arms = st.pose.arms!;
  // (her hijab's cloth: a forearm raised over it comes out from under its hem)
  const cape = robed ? tone(HEADC[f.headC] ?? HEADC[1]) : undefined;
  const armParts = await Promise.all([0, 1].map(async (i) => {
    const d = i ? 1 : -1, L = arms[i], s = sleeve(v, d, L, T, { w: robed ? ABAYA_ARM : THOBE_ARM, hand: robed ? 16 : 17 }), [S0, E, Wr] = rest.arms[i], U = ln(S0, E), V = ln(E, Wr);
    const wide = (u: number) => (u < 0 ? W3[0] * Math.sqrt(Math.max(0, 1 - (u / W3[0]) ** 2)) : u < U ? mix(W3[0], W3[1], u / U) : mix(W3[1], W3[2], Math.min(1, (u - U) / V)));
    const lit = sleevePic(U + V, T.c, hi, T.sh, T.op, 1), dark = sleevePic(U + V, T.c, hi, T.sh, T.op, -1), cols = Math.round((U + V + 34) / 2.2);
    const strip = (name: string, when?: Strip['when'], fore = false): Strip => ({ kind: 'strip', name, pic: fore ? foreOnly(lit, U, V, i, 1, !!cape) : lit, line: `arm${i}`, at: [0, U, U + V], round: 0.42, cols, rows: 6, other: fore ? foreOnly(dark, U, V, i, -1, !!cape) : dark, wide: Float32Array.from({ length: cols + 1 }, (_, q) => wide(lit.box[0] + (lit.box[2] * q) / cols)), band: [2.1 * k, 7.6 * k], when });
    // (the cuff and the hand at the wrist, as cuffHand draws them; each hand shape its own picture)
    await pic(`cuff${i}`, cuffOnly(v, s, robed, T, band, white));
    if (cape) await pic(`flap${i}`, capeFlap([E[0], E[1]], [Wr[0], Wr[1]], wide(U + V * FLAP_AT), cape, T), false);
    // (how it folds away: flattened along the forearm onto its own hem, so a half-folded flap is a thin lip of cloth
    //  crossing the arm, as a hem does, and a fully folded one is nothing; pulled to a point it pinched into a dark slit)
    const ax: P2 = [(Wr[0] - E[0]) / V, (Wr[1] - E[1]) / V], R2 = wide(U + V * FLAP_AT) + 3.2;
    const fold = (p: number[]): [number, number, number] => {
      const q = (p[0] - E[0]) * -ax[1] + (p[1] - E[1]) * ax[0], u = (p[0] - E[0]) * ax[0] + (p[1] - E[1]) * ax[1];
      const h = V * FLAP_AT + 1.6 + 4.6 * (1 - Math.min(1, (q / R2) ** 2));
      return [ax[0] * (h - u), ax[1] * (h - u), 0];
    };
    for (const [j, h] of hands[i].entries()) await pic(`hand${i}${j}`, handOnly(f, d, s, h, k));
    return { strip, i, j: hands[i].length, fold };
  }));
  const handParts = (i: number, top?: boolean): Part[] => [
    ...hands[i].flatMap((_, j) => make(`hand${i}${j}`, G, { deep: none, hold: rigid(`hand${i}`), cell: 40, when: { by: `hand${i}`, is: j + (top ? 100 : 0) } }, `hand${i}${j}${top ? 'top' : ''}`)),
    ...make(`cuff${i}`, G, { deep: none, hold: rigid(`fore${i}`), cell: 40, when: { by: `top${i}`, is: top ? 1 : 0 } }, `cuff${i}${top ? 'top' : ''}`),
    // (the forearm alone over the hijab, the upper arm staying under it: it comes out from under the cape)
    ...(top ? make(`cuff${i}`, G, { deep: none, hold: rigid(`fore${i}`), cell: 40, when: { by: `out${i}`, is: 1 } }, `cuff${i}out`) : []),
    // (and the hijab's hem lifted over its root)
    ...(top ? make(`flap${i}`, G, { deep: none, hold: rigid(`fore${i}`), cell: 40, when: { by: `out${i}`, is: 1 }, morph: [{ by: `flap${i}`, d: (p) => armParts[i].fold(p) }] }, `flap${i}out`) : [])];
  const far = R.near ? 0 : 1, nearI = R.near;
  // far arm: behind everything of the body (param `top${far}` 0), or over the head and hijab (1: hands at the face or chin)
  parts.push(armParts[far].strip(`arm${far}`, { by: `top${far}`, is: 0 }), ...handParts(far));
  // ---- the shoes under the hem: the far one, then the near one
  const shoeHold = (i: number) => rigid(`foot${i}`), shoeOrder = [far, nearI];
  for (const i of shoeOrder) parts.push(...make(`shoe${i}`, G, { deep: none, hold: shoeHold(i), cell: 12 }));
  if (!robed) parts.push(...make('neck', G, { deep: robeDeep, hold: (p) => (p[1] < rest.neck[1] ? [['neck', 1]] : [['neck', 0.5], ['chest', 0.5]]), cell: 8 }));
  parts.push(...make('robe', G, { deep: robeDeep, hold: robeHold, cell: 7 }));
  if (!robed) parts.push(...make('collar', G, { deep: robeDeep, hold: (p) => [['neck', 1 - soft((p[1] - 52) / 12)], ['chest', soft((p[1] - 52) / 12)]], cell: 8 }));
  // near arm: over the body, under the head (param `top${i}` 0), or raised over it (1)
  parts.push(armParts[nearI].strip(`arm${nearI}`, { by: `top${nearI}`, is: 0 }), ...handParts(nearI));

  // ---- the head, twice; every face a picture of the whole head (inside the hood for her)
  for (const s of [0, 1] as const) {
    const hv = R.heads[s], back = new View(s ? R.dh : 0), when = { by: 'head', is: s }, head = rigid('head');
    const headDeep = deepEgg([0, -6, 0], [50, 58, 46], hv), morph = acting(mouthAt(hv.deg));
    if (robed) {
      const H = tone(HEADC[f.headC] ?? HEADC[1]), low = kid ? 124 : 143, mine: Record<string, string> = {};
      hijab(f, hv, H, { ...st.pose, xp: 'happy' }, low, mine);
      for (const key of ['well', 'gloom', 'hood']) await pic(`${key}@${s}`, mine[key], false);
      // (the face inside turns with the hood's own depth, set back: so it never slides out past the hood's side)
      const hoodDeep = deepLathe(HOOD, hv, (y) => y, 1, 0.72), inHood = (x: number, y: number) => hoodDeep(x, y) - 14, cape = R.chains.cape.s.pts;
      // (round the face it is the head's; over the shoulders the chest's, swinging on its fall)
      const hoodHold = (p: V3): Weights => { const u = soft((p[1] - 46) / 34); return [['head', 1 - u], ...onChain(cape, 'cape', p).map(([b, w]): [string, number] => [b, w * u])]; };
      parts.push(...make(`well@${s}`, back, { deep: () => 4, hold: head, when, cell: 12 }));
      for (const [j, q] of faces.entries()) if (q.head === s) {
        const one: Record<string, string> = {}; hijab(f, hv, H, { ...st.pose, xp: q.xp, head: { ...st.pose.head, gaze: q.gaze, look: q.lid === undefined && !q.smile ? undefined : { lid: q.lid, smile: q.smile } } }, low, one);
        await pic(`face${j}`, dayFace(one.face, f, hv.deg, q.act), false); parts.push(...make(`face${j}`, back, { deep: inHood, hold: head, morph, when: { by: 'mood', is: j }, cell: 10 }));
      }
      parts.push(...make(`gloom@${s}`, back, { deep: inHood, hold: head, when, cell: 14 }), ...make(`hood@${s}`, back, { deep: hoodDeep, hold: hoodHold, when, cell: 6 }));
    } else {
      for (const [j, q] of faces.entries()) if (q.head === s) {
        await pic(`face${j}`, dayFace(headOf(f, hv.deg, q.xp, { gaze: q.gaze, look: q.lid === undefined && !q.smile ? undefined : { lid: q.lid, smile: q.smile } }), f, hv.deg, q.act), false);
        parts.push(...make(`face${j}`, back, { deep: headDeep, hold: head, morph, when: { by: 'mood', is: j }, cell: 10 }));
      }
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
function cuffOnly(v: View, s: ReturnType<typeof sleeve>, robed: boolean, T: ReturnType<typeof tone>, band: string, white: boolean): string {
  const [ux, uy] = s.dir, W = s.wrist, w = robed ? [15.4, 16.6] : [14.2, 15.4], long = robed ? 7 : 8, P = (a: number, b: number) => `${(W[0] + ux * a - uy * b).toFixed(2)},${(W[1] + uy * a + ux * b).toFixed(2)}`;
  const bulge = (b: number) => -2 * s.open * b * 0.8, ring = (a: number, b: number, back = false) => `${back ? '' : `M${P(a, -b)}`}Q${P(a + bulge(b), 0)} ${P(a, back ? -b : b)}`;
  const d = `${ring(-3, w[0])}L${P(long, w[1])}${ring(long, w[1], true)}Z`, trim = robed ? lighter(T, 0.45) : white ? '#C5D0E6' : lighter({ ...T, c: T.sh }, 0.35);
  return mass([d], { ...T, c: band }, { dx: -2.6, dy: -2.6 }) + `<path d="${ring(long - 1.2, w[1])}" fill="none" stroke="${trim}" stroke-width="2.8" stroke-linecap="round"/>`;
}
/** A fist with form, the back of it towards us: broad over the knuckles, the four fingers folded under in a row of rounded
 *  joints, each its own shape with a crease between, the thumb along the side over them. Seen as hands.ts sees a hand
 *  (`ang` the way the knuckles point, `side` the thumb's side). */
/** A hand alone, at the wrist where the cuff will lie over it: the kit's hand (./kit/hand.ts), on its way from one shape to
 *  another when `h` says so, so a hand never changes in one drawing. */
function handOnly(f: Fig, d: number, s: ReturnType<typeof sleeve>, h: HandStep, k: number): string {
  const [ux, uy] = s.dir, wr = Math.atan2(uy, ux), side = (-d || 1) as -1 | 1, shape = (n: HandShape): Shape => (KIT_HANDS as Record<string, Shape>)[n] ?? KIT_HANDS.loose;
  const S = h[2] ? between(shape(h[0]), shape(h[1]), h[2]) : shape(h[0]), art = handArt(S, [s.wrist[0] - ux * 6 * k, s.wrist[1] - uy * 6 * k], wr, f.skin, side, 0.94 * k);
  return art.back + art.front;
}
void Egg; void fill; void cuffHand; void curve; void leaf; void rope; void soften; void mass;
