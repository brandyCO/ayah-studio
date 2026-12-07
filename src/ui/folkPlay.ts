// Our own character player, the moving side (owner 2026-12-01: "why can't we have our own player"). It runs in a worker
// (folkWorker.ts) on a canvas of its own, so a busy page never makes a character stutter, and on the page only where a
// browser cannot hand a canvas to a worker. It is given a character's parts as pictures drawn once from its vector
// shapes at the screen's exact size (folkDraw.ts, in the drawing worker folkBuild.ts) and moves them the way the live character's layers move (actor.ts
// `layer()`, figure.css): breathing, the head's sway, the shadow, blinks, the eyes looking round, nods, glances, waves,
// hops with squash and stretch, poses that pop in, and bursts of sparkles or hearts — all timed from the clock. No DOM
// here: it works in a worker.

import { Pics, Rec } from '../native/rec';
import { BendyStage, FEELS, type BendyInfo, type Cmd, type Region } from './bendyStage';

/** The player's box in the drawing's units: the character's 200 × 262 box with room round it for raised arms. */
export const VB = { x: -45, y: -32, w: 290, h: 308 } as const;
/** A part's picture: a bitmap (made in the drawing worker), or a canvas where it was drawn on the page. */
export type Img = ImageBitmap | OffscreenCanvas | HTMLCanvasElement;
export interface Part { bm: Img; x: number; y: number; w: number; h: number }
export interface EyesPart { whole?: Part; white?: Part; pupil?: Part; lid?: Part; blink: boolean; c: [number, number]; s: [number, number] }
export interface ArmPart extends Part { o: [number, number] }
/** A ridden mount's pieces (folkDraw.ts `rideKit()`): what the gait moves (legs, head, tail…) each about its point `o`,
 *  the runs between them, in drawing order; its ground shadow; the near side (the draped robe, the rider's leg) and the
 *  reins; the rider's place [x, y, scale, seat line]; the points it rocks, tosses its head and rears about; its hooves. */
export interface RideItem { k: 'run' | 'h' | 't' | 'g' | 'w' | 'q'; p: Part | null; o?: [number, number]; leg?: number }
export interface RideKit {
  kind: string; items: RideItem[]; sh: Part | null; front: Part | null; reins: Part | null; at: [number, number, number, number];
  body: [number, number]; head: [number, number]; rear: [number, number]; dust: [number, number][];
}
export type Piece = { k: 'b' | 'f' | 'u' | 'o'; p: Part | null } | { k: 'h'; p: Part } | { k: 'e'; p: EyesPart } | { k: 'a' | 'm'; p: ArmPart | null }
  | { k: 'r'; p: RideKit | null };

/** Something a person does at `at` ms (into the loop, or into a tap's reaction), besides breathing, blinking and looking
 *  round: a nod [degrees, ms], a glance (−1 left, 1 right), a wave (ms), a face for a while, a feeling's pose for a while
 *  (it pops in and out with a squash), hops [count, height, ms each], a lean about the feet [degrees, ms], a look up (ms),
 *  or a burst of sparkles (`s`), hearts (`h`) or motes of light (`d`) [kind, count]. */
export interface Ev {
  at: number; nod?: [number, number]; glance?: number; wave?: number; face?: [string, number]; pose?: [string, number];
  hops?: [number, number, number]; lean?: [number, number]; up?: number; spark?: ['s' | 'h' | 'd', number];
  /** Both arms up in a cheer over what stands in front of them (a rahl stays on the floor), ms. */
  cheer?: number;
  /** Their signature move, [which, ms]. */
  sig?: [Sig, number];
}
/** Each person's own move (owner 2026-12-01, "a unique signature move for each"): a backflip with a trail of light from the
 *  lantern, a mushaf opening with rays, a page turned with a flourish, the masbaha swung round, lights rising from du'a
 *  hands, a twirl, a deep salam, a dive in the pool, a horse rearing, and for the man at prayer only a soft light (his
 *  prayer is never interrupted). */
export type Sig = 'flip' | 'rays' | 'page' | 'swing' | 'lights' | 'twirl' | 'bow' | 'dive' | 'rear' | 'glow';
/** A person's resting face and pose, their loop of `loop` ms (else `LOOP`) and the reactions their taps go through in
 *  turn. `scene`: a prayer mat under them, a small pool they stand in, or the horse they ride. `over`: taps play over the
 *  loop and never stop it. `soft`: poses change by a slow cross-fade (no pop). `calm`: no looking round, no sway. */
export interface Plan {
  face: string; pose: string; sit?: boolean; ev: Ev[]; taps: Ev[][]; loop?: number;
  scene?: 'mat' | 'pool' | 'pony'; over?: boolean; soft?: boolean; calm?: boolean;
}
export const LOOP = 12000;
// Lively like the best games, never wild (owner 2026-12-01: "creative interactive bouncy super actions like Duolingo";
// earlier: "too much jumping"): each person has a few moments of their own through the loop — a reader looks up and
// smiles, the tasbih ends in a happy pop, the boy with the lantern peeks both ways — and a tap gets a big, springy
// answer: first their own signature move, then a cheer, then a surprised jump, with a burst of sparkles or hearts.
// Someone sitting answers in their seat (the rahl stays in front of them).
const SURPRISE: Ev[] = [{ at: 0, face: ['wow', 560], pose: ['surprised', 600], hops: [1, 17, 600] }, { at: 140, spark: ['s', 6] }, { at: 560, face: ['happy', 900] }];
const CHEER: Ev[] = [{ at: 0, pose: ['cheer', 1250], face: ['happy', 1400], hops: [2, 10, 470] }, { at: 180, spark: ['s', 7] }, { at: 760, spark: ['d', 5] }];
const SEAT: Ev[][] = [
  [{ at: 0, up: 1200, face: ['wow', 420], hops: [1, 5, 440] }, { at: 160, spark: ['s', 5] }, { at: 420, face: ['happy', 900] }],
  [{ at: 0, face: ['laugh', 1200], hops: [2, 5, 400] }, { at: 160, spark: ['h', 5] }],
  [{ at: 0, nod: [8, 700], lean: [4, 1100], face: ['happy', 1200] }, { at: 260, spark: ['d', 6] }],
];
/** A signature move as a tap's answer: the move, its face, and sparkles where it lands. */
const SIG = (k: Sig, ms: number, face: string, extra: Ev[] = []): Ev[] => [{ at: 0, sig: [k, ms], face: [face, ms] }, ...extra];
const FLIP = SIG('flip', 1400, 'laugh', [{ at: 1150, spark: ['s', 6] }]);
const TWIRL = SIG('twirl', 1500, 'laugh', [{ at: 1250, spark: ['s', 5] }]);
const RAYS = [{ at: 0, sig: ['rays', 2400], face: ['wow', 520] }, { at: 520, face: ['happy', 1800] }, { at: 900, spark: ['d', 5] }] as Ev[];
const PAGE = [{ at: 0, sig: ['page', 1600], face: ['happy', 1600] }, { at: 1250, nod: [6, 600] }] as Ev[];
const SWING = SIG('swing', 2000, 'laugh', [{ at: 900, spark: ['s', 5] }]);
const LIGHTS = SIG('lights', 2600, 'dua', [{ at: 2000, face: ['peace', 900] }]);
const BOW = [{ at: 0, sig: ['bow', 2000], face: ['peace', 1700] }, { at: 1500, spark: ['d', 5] }] as Ev[];
const DIVE = SIG('dive', 2400, 'laugh', [{ at: 1900, spark: ['s', 6] }]);
// She keeps her hands on the reins as it rears (raised arms behind a hijab read as ears), laughing.
const REAR = [{ at: 0, sig: ['rear', 1700], face: ['laugh', 1600] }, { at: 380, spark: ['s', 6] }] as Ev[];
/** Arms up together over the rahl, a bounce in the seat, a laugh (the halaqah pair). */
const SEAT_CHEER: Ev[] = [{ at: 0, cheer: 1300, face: ['laugh', 1400], hops: [2, 5, 420] }, { at: 180, spark: ['s', 6] }];
/** Swaying together in their seats, the way a halaqah reads. */
const ROCK: Ev[] = [1800, 2500, 3200, 3900].map((at, i): Ev => ({ at, lean: [i % 2 ? 3.5 : -3.5, 700] }));
export const PLANS: Record<string, Plan> = {
  // At a rahl: reads, looks up with a smile and a little bounce in the seat, then turns the page with a flourish.
  read: { face: 'read', pose: '', sit: true, taps: [PAGE, ...SEAT], ev: [{ at: 2500, nod: [5, 620] }, { at: 4800, up: 1500, face: ['happy', 1500] },
    { at: 5000, hops: [2, 3, 360] }, { at: 5200, spark: ['d', 3] }, ...PAGE.map((e) => ({ ...e, at: e.at + 8000 }))] },
  // A halaqah of two: they sway together as they read, then both arms up in a cheer, together.
  read1: { face: 'read', pose: '', sit: true, taps: [SEAT_CHEER, ...SEAT], ev: [...ROCK, { at: 5400, glance: 1 },
    ...SEAT_CHEER.map((e) => ({ ...e, at: e.at + 6300 })), { at: 9800, nod: [5, 620] }] },
  read2: { face: 'read', pose: '', sit: true, taps: [SEAT_CHEER, ...SEAT], ev: [...ROCK, { at: 5400, glance: -1 },
    ...SEAT_CHEER.map((e) => ({ ...e, at: e.at + 6300 })), { at: 10400, nod: [5, 620] }] },
  // Reading a mushaf in the hands: looks up, smiles; later the mushaf opens with rays of light and its pages riffle.
  mushaf: { face: 'read', pose: '', taps: [RAYS, CHEER, SURPRISE], ev: [{ at: 2000, nod: [5, 620] },
    { at: 4200, up: 1400, face: ['happy', 1400] }, { at: 4300, hops: [1, 5, 460] }, ...RAYS.map((e) => ({ ...e, at: e.at + 7600 }))] },
  // Tasbih: a nod with each bead, a happy pop when the round is done, then the beads swung round in a full circle.
  tasbih: { face: '', pose: '', taps: [SWING, CHEER, SURPRISE], ev: [1200, 2000, 2800, 3600].map((at): Ev => ({ at, nod: [6, 520] }))
    .concat([{ at: 4800, pose: ['happy', 1200], face: ['happy', 1400], hops: [1, 7, 500] }, { at: 5000, spark: ['s', 4] }, ...SWING.map((e) => ({ ...e, at: e.at + 8000 }))]) },
  // The boy with the lantern peeks one way, then the other, then a backflip with a trail of light.
  look: { face: '', pose: '', taps: [FLIP, CHEER, SURPRISE], ev: [{ at: 1600, glance: -1, lean: [-4, 1300] },
    { at: 4200, glance: 1, lean: [4, 1300] }, { at: 6600, hops: [1, 6, 440], face: ['happy', 900] }, ...FLIP.map((e) => ({ ...e, at: e.at + 8600 }))] },
  // Du'a, eyes closed; lights rise from her hands; then Ameen: hands on the chest, a soft glow of hearts.
  dua: { face: 'dua', pose: '', taps: [LIGHTS, CHEER, SURPRISE], ev: [{ at: 1500, nod: [4, 1000] }, ...LIGHTS.map((e) => ({ ...e, at: e.at + 3400 })),
    { at: 8400, pose: ['grateful', 1400], face: ['peace', 1600] }, { at: 8600, spark: ['h', 3] }] },
  // A wave on her toes, a twirl, later arms open in welcome.
  wave: { face: '', pose: '', taps: [TWIRL, CHEER, [{ at: 0, wave: 1600, face: ['happy', 1600], hops: [2, 6, 420] }, { at: 150, spark: ['s', 5] }]],
    ev: [{ at: 1800, wave: 1800, nod: [3, 560], hops: [2, 4, 440] }, ...TWIRL.map((e) => ({ ...e, at: e.at + 4800 })),
      { at: 8600, pose: ['welcome', 1300], face: ['happy', 1400], hops: [1, 7, 500] }, { at: 8800, spark: ['s', 4] }] },
  // A deep salam, hand on the heart, later arms open in welcome.
  salam: { face: '', pose: 'salam', taps: [BOW, CHEER, SURPRISE], ev: [...BOW.map((e) => ({ ...e, at: e.at + 1800 })),
    { at: 7600, pose: ['welcome', 1300], face: ['happy', 1400], hops: [1, 7, 500] }, { at: 7800, spark: ['d', 4] }] },
  // At prayer on his mat: the takbir, hands raised to the ears, then standing with the right hand over the left. Calm:
  // no looking round; a tap only brings a soft light round him (his prayer never stops for it).
  pray: { face: 'read', pose: 'qiyam', calm: true, soft: true, over: true, scene: 'mat', taps: [[{ at: 0, sig: ['glow', 2200] }, { at: 300, spark: ['d', 5] }]],
    ev: [{ at: 800, pose: ['takbir', 1700] }, { at: 6500, nod: [2, 1600] }] },
  // In a small pool up to his chest: bobs, splashes, laughs, and dives in head first and pops up again.
  swim: { face: '', pose: '', scene: 'pool', taps: [DIVE, CHEER, SURPRISE], ev: [{ at: 1400, glance: -1 }, { at: 3200, face: ['laugh', 1100], hops: [1, 5, 520] },
    { at: 3400, spark: ['d', 4] }, ...DIVE.map((e) => ({ ...e, at: e.at + 7000 }))] },
  // Riding her horse in place: it canters, tosses its head; she waves; a tap and it rears up as she laughs.
  pony: { face: '', pose: '', scene: 'pony', loop: 12800, taps: [REAR, [{ at: 0, wave: 1600, face: ['happy', 1600] }, { at: 150, spark: ['s', 5] }],
    [{ at: 0, face: ['laugh', 1300], hops: [2, 5, 420] }, { at: 160, spark: ['h', 5] }]],
    ev: [{ at: 4600, wave: 1500, face: ['happy', 1600] }, { at: 9000, face: ['laugh', 1200] }, { at: 11000, wave: 1400, face: ['happy', 1500] }] },
};
/** During a recitation a tap is only answered with a nod (everything stays calm while the Quran is recited). */
const QUIET_TAP: Ev[] = [{ at: 0, nod: [6, 700] }];
/** How long a list of moments takes. */
function span(evs: Ev[]): number {
  let n = 0;
  for (const e of evs) n = Math.max(n, e.at + Math.max(e.nod?.[1] ?? 0, e.glance ? 1300 : 0, e.wave ?? 0, e.face?.[1] ?? 0, e.pose ? e.pose[1] + POP_MS : 0,
    e.hops ? e.hops[0] * e.hops[2] : 0, e.lean?.[1] ?? 0, e.up ?? 0, e.spark ? SPARK_MS : 0, e.cheer ? e.cheer + POP_MS : 0, e.sig?.[1] ?? 0));
  return n;
}
/** The pieces a plan needs, as [pose, face, which] (b body, f held in front, h head, e eyes, o what the face draws over
 *  the eyes — nose, mouth, brows — u raised arm, a waving arm). The resting look first. */
export function needs(plan: Plan): [string, string, string][] {
  const out: [string, string, string][] = [[plan.pose, plan.face, plan.scene === 'pony' ? 'bfheor' : 'bfheo']];
  const faces = new Set<string>(['happy']), poses = new Set<string>();
  let wave = false, cheer = false, swing = false;
  for (const e of [...plan.ev, ...plan.taps.flat()]) {
    if (e.face) faces.add(e.face[0]);
    if (e.pose) poses.add(e.pose[0]);
    if (e.wave) wave = true;
    if (e.cheer) cheer = true;
    if (e.sig?.[0] === 'swing') swing = true;
  }
  if (wave) out.push(['wave', '', 'bua']);
  if (cheer) out.push(['up', '', 'bfu']);
  if (swing) out.push(['swing', '', 'bfm']);
  faces.delete(plan.face); poses.delete(plan.pose);
  for (const f of faces) out.push(['', f, 'heo']);
  for (const p of poses) out.push([p, '', 'bf']);
  return out;
}
export const key = (code: string, k: string, pose: string, face: string, px: number) =>
  `${code}|${k}|${k === 'h' || k === 'e' || k === 'o' ? face : pose}|${px.toFixed(4)}`;

// ---------- easing and keyframes (as CSS and the Web Animations do them)
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = (t: number) => ((ax * t + bx) * t + cx) * t, Y = (t: number) => ((ay * t + by) * t + cy) * t;
  const dX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    if (x <= 0 || x >= 1) return x;
    let t = x;
    for (let i = 0; i < 6; i++) { const d = dX(t); if (Math.abs(d) < 1e-6) break; t -= (X(t) - x) / d; }
    t = Math.min(1, Math.max(0, t));
    return Y(t);
  };
}
const EASE = bezier(0.25, 0.1, 0.25, 1), IN_OUT = bezier(0.42, 0, 0.58, 1), HOP = bezier(0.3, 0.7, 0.4, 1), HOP_UP = bezier(0.3, 0, 0.6, 1);
const lin = (x: number) => x;
type K = [number, number[], ((x: number) => number)?];
/** The value at progress `p` (0–1) of keyframes [offset, values, easing to the next], each segment eased (CSS). */
function at(ks: K[], p: number, ease: (x: number) => number = lin): number[] {
  let i = 0;
  while (i < ks.length - 2 && p > ks[i + 1][0]) i++;
  const [o0, v0, e] = ks[i], [o1, v1] = ks[i + 1];
  const q = (e ?? ease)(o1 > o0 ? Math.min(1, Math.max(0, (p - o0) / (o1 - o0))) : 1);
  return v0.map((v, j) => v + (v1[j] - v) * q);
}
const BOB: K[] = [[0, [0, 1, 1]], [0.5, [-3, 1.01, 0.99]], [1, [0, 1, 1]]];
const SHADOW: K[] = [[0, [1, 1, 0.16]], [0.5, [0.94, 0.9, 0.24]], [1, [1, 1, 0.16]]];
/** The sideways shift at height `y` of a body bent by `b` at its top (≈ y 60): none at the feet, growing as a curve. */
const bentAt = (b: number, y: number) => { const q = Math.max(0, Math.min(1, (250 - y) / 190)); return b * q * q; };
const SWAY: K[] = [[0, [0, 0]], [0.3, [2.2, 0]], [0.62, [-1.6, 0.5]], [1, [0, 0]]];
const BLINK: K[] = [[0, [1]], [0.28, [1]], [0.295, [0.1]], [0.31, [1]], [0.76, [1]], [0.775, [0.1]], [0.79, [1]], [0.83, [1]], [0.845, [0.1]], [0.86, [1]], [1, [1]]];
const DART: K[] = [[0, [0, 0]], [0.209, [0, 0]], [0.21, [-4.5, 0]], [0.329, [-4.5, 0]], [0.33, [0, 0]], [0.579, [0, 0]], [0.58, [4, -2.5]], [0.659, [4, -2.5]],
  [0.66, [4.5, 0]], [0.779, [4.5, 0]], [0.78, [0, 0]], [0.919, [0, 0]], [0.92, [-3, 1.5]], [0.969, [-3, 1.5]], [0.97, [0, 0]], [1, [0, 0]]];
const nodK = (deg: number): K[] => [[0, [0, 0]], [0.35, [-deg, 2]], [0.7, [deg * 0.5, 0]], [1, [0, 0]]];
/** A hop of height 10 (scaled by its height): a crouch, up stretched, down squashed, a small rebound, settled. */
const HOPK: K[] = [[0, [0, 1, 1]], [0.16, [4, 1.08, 0.9]], [0.42, [-10, 0.94, 1.08], HOP_UP], [0.72, [2, 1.12, 0.86]], [0.86, [-3, 0.98, 1.03]], [1, [0, 1, 1]]];
const HOP_SH: K[] = [[0, [1]], [0.16, [1.06]], [0.42, [0.5]], [0.72, [1.1]], [1, [1]]];
/** Popping into a feeling's pose (and back): a squash and a spring, about the feet. [scaleX, scaleY] */
const POPK: K[] = [[0, [1.07, 0.91]], [0.35, [0.96, 1.05]], [0.7, [1.01, 0.99]], [1, [1, 1]]];
const POP_MS = 300;
/** A burst of sparkles, hearts or motes of light lasts this long. */
const SPARK_MS = 1000;

const mk = (w: number, h: number): OffscreenCanvas | HTMLCanvasElement => {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
};
/** A small seeded number in 0–1 for particle `i` of a burst. */
const rnd = (a: number, i: number) => { const x = Math.sin(a * 12.9898 + i * 78.233) * 43758.5453; return x - Math.floor(x); };
/** A four-pointed sparkle, a heart, or a mote of light, at (x, y), size r. */
function spark(ctx: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D, kind: 's' | 'h' | 'd', x: number, y: number, r: number, rot: number) {
  ctx.beginPath();
  if (kind === 's') {
    for (let i = 0; i < 8; i++) {
      const a = rot + (i * Math.PI) / 4, q = i % 2 ? r * 0.3 : r;
      if (i) ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); else ctx.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    ctx.closePath(); ctx.fillStyle = '#FFC800'; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, r * 0.22, 0, Math.PI * 2); ctx.fillStyle = '#FFF6D2'; ctx.fill();
  } else if (kind === 'h') {
    ctx.moveTo(x, y + r * 0.42);
    ctx.bezierCurveTo(x - r * 1.1, y - r * 0.35, x - r * 0.5, y - r * 1.1, x, y - r * 0.45);
    ctx.bezierCurveTo(x + r * 0.5, y - r * 1.1, x + r * 1.1, y - r * 0.35, x, y + r * 0.42);
    ctx.fillStyle = '#FF6F91'; ctx.fill();
  } else {
    ctx.arc(x, y, r * 0.9, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,236,170,.35)'; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, r * 0.42, 0, Math.PI * 2); ctx.fillStyle = '#FFF4CC'; ctx.fill();
  }
}

// ---------- the signature moves (each a function of its progress p, 0–1)
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const OUT = bezier(0.2, 0.7, 0.4, 1), IN = bezier(0.55, 0, 0.8, 0.45);
const rad = (d: number) => (d * Math.PI) / 180;
/** A move's hold on the whole person, about the feet: up or down (units), a turn about their middle (degrees), a squash or
 *  stretch (a twirl turns sx through −1), the head's dip and swell. */
interface Mv { y: number; rot: number; sx: number; sy: number; hy: number; hs: number }
const MV0: Mv = { y: 0, rot: 0, sx: 1, sy: 1, hy: 0, hs: 1 };
// A backflip: a crouch, up and over (a full turn at the top), a landing squash.
const FLIP_Y: K[] = [[0, [0]], [0.16, [6]], [0.2, [0], OUT], [0.49, [-52], IN], [0.8, [0]], [0.86, [5]], [0.94, [-2]], [1, [0]]];
const FLIP_S: K[] = [[0, [1, 1]], [0.16, [1.1, 0.88]], [0.22, [0.92, 1.1]], [0.42, [1, 1]], [0.78, [1, 1]], [0.84, [1.14, 0.86]], [0.92, [0.97, 1.03]], [1, [1, 1]]];
const FLIP_R: K[] = [[0, [0]], [0.22, [0], IN_OUT], [0.76, [-360]], [1, [-360]]];
// A twirl: two turns on a small hop.
const TWIRL_Y: K[] = [[0, [0]], [0.1, [4]], [0.18, [0], OUT], [0.5, [-14], IN], [0.82, [0]], [0.88, [3]], [1, [0]]];
const TWIRL_S: K[] = [[0, [1, 1]], [0.1, [1.06, 0.92]], [0.18, [1, 1.04]], [0.8, [1, 1]], [0.86, [1.08, 0.93]], [0.94, [0.98, 1.02]], [1, [1, 1]]];
// A deep salam: down, held, up again with a spring. [scaleY, head down]
const BOW_K: K[] = [[0, [1, 0]], [0.25, [0.93, 10]], [0.68, [0.93, 10]], [0.8, [1.03, -2]], [0.9, [0.99, 1]], [1, [1, 0]]];
// A dive: up out of the water, over head first, in; up again with a spring. [y, turn]
const DIVE_K: K[] = [[0, [0, 0]], [0.1, [6, 0]], [0.3, [-118, 0], OUT], [0.42, [-122, -180], IN], [0.6, [260, -180]], [0.61, [260, 0]], [0.66, [170, 0], OUT],
  [0.86, [-10, 0]], [0.93, [4, 0]], [1, [0, 0]]];
const DIVE_S: K[] = [[0, [1, 1]], [0.1, [1.08, 0.9]], [0.16, [0.94, 1.08]], [0.3, [1, 1]], [0.84, [0.95, 1.06]], [0.92, [1.04, 0.96]], [1, [1, 1]]];
// A horse rearing about its back hooves.
const REAR_K: K[] = [[0, [0]], [0.3, [-16], OUT], [0.6, [-16], IN], [0.8, [2]], [0.9, [-1]], [1, [0]]];
/** Beads swung round the hand: back a little, a full circle, a swing that settles. */
function swingA(p: number): number {
  if (p < 0.18) return -28 * OUT(p / 0.18);
  if (p < 0.62) return -28 + 388 * IN_OUT((p - 0.18) / 0.44);
  const u = (p - 0.62) / 0.38;
  return 360 + 26 * (1 - u) ** 2 * Math.sin(2.5 * Math.PI * u);
}
function move(kind: Sig, p: number): Mv {
  if (kind === 'flip') { const [sx, sy] = at(FLIP_S, p, IN_OUT); return { ...MV0, y: at(FLIP_Y, p, IN_OUT)[0], rot: at(FLIP_R, p)[0], sx, sy }; }
  if (kind === 'twirl') {
    const [sx, sy] = at(TWIRL_S, p, IN_OUT), c = Math.cos(2 * Math.PI * 2 * IN_OUT(clamp01((p - 0.14) / 0.7)));
    // Seen side-on she narrows but never to a sliver: the mirror swaps at the narrowest point.
    const w = Math.sign(c || 1) * (0.34 + 0.66 * Math.abs(c));
    return { ...MV0, y: at(TWIRL_Y, p, IN_OUT)[0], sx: sx * w, sy: sy * (1 + 0.03 * (1 - Math.abs(c))) };
  }
  if (kind === 'bow') { const [sy, hy] = at(BOW_K, p, IN_OUT); return { ...MV0, sx: 1 + (1 - sy) * 0.4, sy, hy, hs: 1 + hy * 0.005 }; }
  if (kind === 'dive') { const [y, rot] = at(DIVE_K, p, IN_OUT), [sx, sy] = at(DIVE_S, p, IN_OUT); return { ...MV0, y, rot, sx, sy }; }
  return MV0;
}
/** Where a move turns the person, above the feet: a backflip about the middle of the whole figure, head top to feet (so
 *  upside down the head stays clear of the ground), a dive about the middle of the body under the neck. */
const pivot = (S: { sig: Partial<Record<Sig, number>> }, hy: number) => (S.sig.flip !== undefined ? -100 : (hy + 250) / 2 - 250);
/** The smooth step and the canter's envelope (as the gait script, animals.css). */
const ss = (x: number) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const env = (t: number, a: number, b: number, r: number) => (t < a || t > b ? 0 : ss((t - a) / r) * (1 - ss((t - (b - r)) / r)));
const bump = (t: number, a: number, b: number) => (t < a || t > b ? 0 : ss((t - a) / ((b - a) / 2)) * (1 - ss((t - (a + b) / 2) / ((b - a) / 2))));
/** A ridden horse's canter at t seconds into its 6.4 s cycle (five strides, a stand, a toss of the head): the body's bob
 *  (units) and rock, each leg, the head, the tail, the rider's bob and lean. A camel's slow sway in its 7.2 s. */
export function gait(kind: string, t: number) {
  if (kind === 'camel') {
    const T = 7.2, P = 1.8, tt = t % T, w = (ph = 0) => Math.sin(2 * Math.PI * (tt / P - ph));
    const cb = (x: number) => -0.45 * (1 - Math.cos((4 * Math.PI * x) / P));
    return { bob: cb(tt) * 2.62, rock: 1.3 * w(), legs: [1, 1, -1, -1].map((s, i) => s * 11 * w(0.04 * (i % 2))), head: 4 * w(0.14), tail: 7 * w(0.24),
      q: -6 * w(0.28), rb: (1.1 * cb((tt - 0.1 + T) % T)) / 0.6 * 2.62, rl: 1.6 * w(0.09) };
  }
  const T = 6.4, P = 0.8, tt = t % T, E = (x: number) => env(x, 0, 4, 0.5), w = (ph = 0) => Math.sin(2 * Math.PI * (tt / P - ph));
  const bob = (x: number) => -0.8 * E(x) * (1 - Math.cos((2 * Math.PI * x) / P)), e = E(tt);
  return {
    bob: bob(tt) * 2.62, rock: -2.2 * e * w(),
    legs: [[16, 0], [16, 0.5], [20, 0.08], [20, 0.58]].map(([A, ph], i) => A * e * w(ph) + (i === 3 ? -14 * bump(tt, 4.9, 5.5) - 10 * bump(tt, 5.5, 6) : 0)),
    head: 3.5 * e * w(0.1) - 7 * bump(tt, 4.3, 5.1) + 3 * bump(tt, 5.3, 6.1), tail: e * (-6 * w(0.2) - 4) + 9 * bump(tt, 4.5, 5.4) - 6 * bump(tt, 5.4, 6.3),
    q: 0, rb: ((1.1 * bob((tt - 0.06 + T) % T)) / 0.6) * 2.62, rl: 0.9 * e * w(0.15),
  };
}
/** A hoof's puff of dust at t seconds: [opacity, scale, drift] (back hoof beats at k·0.8 + .02, front at k·0.8 + .42). */
export function dust(t: number, back: boolean): [number, number, number] {
  const T = 6.4, tt = t % T;
  for (let k = back ? 1 : 0; k < 5; k++) {
    const t0 = k * 0.8 + (back ? 0.02 : 0.42);
    if (!back && t0 >= 3.7) break;
    const d = tt - t0;
    if (d < 0 || d > 0.55) continue;
    if (d < 0.09) { const q = OUT(d / 0.09); return [0.55 * q, 0.4 + 0.4 * q, 0.07 * q]; }
    const q = OUT((d - 0.09) / 0.46);
    return [0.55 * (1 - q), 0.8 + 0.7 * q, 0.07 + 0.17 * q];
  }
  return [0, 0, 0];
}
/** The pool's surface (the person stands in it up to the chest, `POOL_Y` lower than on the ground). */
const SURF = 230, POOL_Y = 40;

/** What is drawn at one moment. */
interface St {
  t: number; still: boolean; face: string; pose: string; nodR: number; nodY: number; glR: number; glX: number; wave: number; cheer: boolean;
  lean: number; up: number; hopY: number; hsx: number; hsy: number; shK: number; psx: number; psy: number; fade: { from: string; q: number } | null;
  sparks: [Ev['spark'] & object, number, number][]; sig: Partial<Record<Sig, number>>; mv: Mv;
}

/** One person on one canvas. `get` finds a piece by key (shared by every person drawn by this player). */
export class Folk {
  private ctx: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D;
  private t0: number;
  private eyeCache = new Map<string, { c: Img; x: number; y: number; w: number; h: number }>();
  /** The reaction playing (a tap's), from when, and how many taps so far (each tap the next reaction in turn). */
  private react: Ev[] | null = null;
  private reactAt = -1e9;
  private reactEnd = -1e9;
  private taps = 0;
  quiet = false;
  constructor(private canvas: OffscreenCanvas | HTMLCanvasElement, private px: number, private code: string, private plan: Plan,
    private kid: boolean, offset: number, private get: (k: string) => Piece['p'] | undefined, now: number) {
    this.ctx = canvas.getContext('2d') as OffscreenCanvasRenderingContext2D;
    this.t0 = now - offset;
  }
  /** A tap: the next reaction at once (a tap in its first quarter second is the same tap). During a recitation, a nod. */
  tap(now: number) {
    if (now - this.reactAt < 250) return;
    const r = this.quiet ? QUIET_TAP : this.plan.taps[this.taps++ % this.plan.taps.length];
    this.react = r; this.reactAt = now; this.reactEnd = now + span(r);
  }
  private k(k: string, pose: string, face: string) { return this.get(key(this.code, k, pose, face, this.px)); }
  private part(p: Part | null | undefined) {
    if (!p) return;
    if (!this.bend) { this.ctx.drawImage(p.bm, p.x, p.y, p.w, p.h); return; }
    // Bent: in bands, each moved sideways by the curve at its middle (overlapping a little so no seam shows).
    const { bm } = p, N = 9, sy = bm.height / p.h, hb = p.h / N;
    for (let i = 0; i < N; i++) {
      const y = p.y + i * hb, ov = i < N - 1 ? 0.8 : 0;
      this.ctx.drawImage(bm, 0, i * hb * sy, bm.width, Math.min(bm.height - i * hb * sy, (hb + ov) * sy), p.x + bentAt(this.bend, y + hb / 2), y, p.w, hb + ov);
    }
  }
  /** How far the body bends sideways at its top (view-box units; 0 = upright). */
  private bend = 0;
  /** Whites, the pupils where they look (clipped to the whites) and the lids, put together once per look. */
  private eyesAt(e: EyesPart, face: string, dx: number, dy: number) {
    const id = `${face}|${dx.toFixed(2)}|${dy.toFixed(2)}`;
    let c = this.eyeCache.get(id);
    if (!c && e.white && e.pupil) {
      const W = e.white, L = e.lid, x = Math.min(W.x, L?.x ?? W.x), y = Math.min(W.y, L?.y ?? W.y);
      const w = Math.max(W.x + W.w, L ? L.x + L.w : 0) - x, h = Math.max(W.y + W.h, L ? L.y + L.h : 0) - y, k = this.px;
      const cv = mk(Math.round(w * k), Math.round(h * k));
      const g = cv.getContext('2d') as OffscreenCanvasRenderingContext2D;
      const put = (p: Part, ox = 0, oy = 0) => g.drawImage(p.bm, (p.x + ox - x) * k, (p.y + oy - y) * k, p.w * k, p.h * k);
      put(e.pupil, dx * e.s[0], dy * e.s[1]);
      g.globalCompositeOperation = 'destination-in'; put(W);
      g.globalCompositeOperation = 'destination-over'; put(W);
      g.globalCompositeOperation = 'source-over'; if (L) put(L);
      c = { c: cv, x, y, w, h };
      if (this.eyeCache.size > 24) this.eyeCache.clear();
      this.eyeCache.set(id, c);
    }
    return c;
  }
  /** Whether everything the plan's resting look needs is here. */
  ready() {
    return !!(this.k('b', this.plan.pose, '') !== undefined && this.k('h', '', this.plan.face) && this.k('e', '', this.plan.face) && this.k('o', '', this.plan.face) !== undefined
      && (this.plan.scene !== 'pony' || this.k('r', '', '') !== undefined));
  }
  /** What happens at `now`: the loop's moments, a tap's (over the loop, or in its place), mixed into one state. */
  private state(now: number, still: boolean): St {
    const t = still ? 0 : now - this.t0, L = this.plan.loop ?? LOOP, lt = ((t % L) + L) % L;
    const S: St = { t, still, face: this.plan.face, pose: this.plan.pose, nodR: 0, nodY: 0, glR: 0, glX: 0, wave: -1, cheer: false, lean: 0, up: 0,
      hopY: 0, hsx: 1, hsy: 1, shK: 1, psx: 1, psy: 1, fade: null, sparks: [], sig: {}, mv: MV0 };
    if (still) return S;
    // What is playing now: a tap's reaction (the loop waits meanwhile, unless the plan plays taps over it), else the loop.
    // A pose or face whose pieces are not drawn yet is left out (the resting look carries on).
    const reacting = now < this.reactEnd && this.react;
    const lists: [Ev[], number][] = [];
    if (!reacting || this.plan.over) lists.push([this.quiet ? [] : this.plan.ev, lt]);
    if (reacting) lists.push([this.react!, now - this.reactAt]);
    const soft = this.plan.soft, rider = this.plan.scene === 'pony';
    for (const [evs, d0] of lists) for (let i = 0; i < evs.length; i++) {
      const e = evs[i], d = d0 - e.at;
      if (d < 0) continue;
      if (e.nod && d < e.nod[1]) { const v = at(nodK(e.nod[0]), IN_OUT(d / e.nod[1])); S.nodR += v[0]; S.nodY += v[1]; }
      if (e.glance && d < 1300) {
        S.glR += at([[0, [0]], [0.25, [e.glance * 4]], [0.7, [e.glance * 4]], [1, [0]]], IN_OUT(d / 1300))[0];
        S.glX += d / 1300 >= 0.15 && d / 1300 < 0.7 ? e.glance * 4 : 0;
      }
      if (e.face && d < e.face[1] && this.k('h', '', e.face[0]) && this.k('e', '', e.face[0])) S.face = e.face[0];
      if (e.pose && d < e.pose[1] + POP_MS && this.k('b', e.pose[0], '')) {
        if (soft) {
          // Calm (at prayer): a slow cross-fade from one pose to the next, no squash.
          const D = POP_MS * 1.6;
          if (d < e.pose[1]) { S.pose = e.pose[0]; if (d < D) S.fade = { from: this.plan.pose, q: d / D }; }
          else if (d < e.pose[1] + D) S.fade = { from: e.pose[0], q: (d - e.pose[1]) / D };
        } else {
          // In: the pose pops on with a squash; out: back to rest with a smaller one.
          if (d < e.pose[1]) S.pose = e.pose[0];
          const q = d < POP_MS ? d / POP_MS : d >= e.pose[1] ? (d - e.pose[1]) / POP_MS : 1;
          if (q < 1) { const [x, y] = at(POPK, q, EASE); const m = d >= e.pose[1] ? 0.5 : 1; S.psx *= 1 + (x - 1) * m; S.psy *= 1 + (y - 1) * m; }
        }
      }
      if (e.cheer && d < e.cheer + POP_MS && this.k('b', 'up', '') && this.k('u', 'up', '') !== undefined) {
        if (d < e.cheer) S.cheer = true;
        const q = d < POP_MS ? d / POP_MS : d >= e.cheer ? (d - e.cheer) / POP_MS : 1;
        if (q < 1) { const [x, y] = at(POPK, q, EASE); const m = d >= e.cheer ? 0.5 : 1; S.psx *= 1 + (x - 1) * m; S.psy *= 1 + (y - 1) * m; }
      }
      if (e.hops && d < e.hops[0] * e.hops[2]) {
        // A rider only bounces in the saddle.
        const n = Math.floor(d / e.hops[2]), hp = (d - n * e.hops[2]) / e.hops[2], s = (e.hops[1] / 10) * (rider ? 0.3 : 1), sq = Math.min(1, 0.45 + s * 0.55);
        const [y, sx, sy] = at(HOPK, HOP(hp));
        S.hopY += y * s; S.hsx *= 1 + (sx - 1) * sq; S.hsy *= 1 + (sy - 1) * sq; S.shK *= 1 + (at(HOP_SH, hp)[0] - 1) * Math.min(1, s);
      }
      if (e.lean && d < e.lean[1]) S.lean += at([[0, [0]], [0.25, [e.lean[0]]], [0.75, [e.lean[0]]], [1, [0]]], IN_OUT(d / e.lean[1]))[0];
      if (e.up && d < e.up) S.up = Math.max(S.up, at([[0, [0]], [0.2, [1]], [0.8, [1]], [1, [0]]], IN_OUT(d / e.up))[0]);
      if (e.wave && d < e.wave && this.k('b', 'wave', '') && this.k('a', 'wave', '') !== undefined) { S.wave = d; S.pose = 'wave'; S.face = this.k('h', '', 'happy') ? 'happy' : S.face; }
      if (e.spark && d < SPARK_MS) S.sparks.push([e.spark, d / SPARK_MS, e.at + i]);
      if (e.sig && d < e.sig[1]) {
        const k = e.sig[0];
        if (k !== 'swing' || this.k('m', 'swing', '')) { S.sig[k] = d / e.sig[1]; const m = move(k, d / e.sig[1]); if (m !== MV0) S.mv = m; }
      }
    }
    return S;
  }
  /** Draws the moment `now` (performance.now()); `still` = the resting picture (reduced motion). */
  draw(now: number, still = false) {
    const { ctx, px: k } = this, c = this.canvas;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    if (!this.ready()) return false;
    const S = this.state(now, still), sc = this.plan.scene;
    ctx.setTransform(k, 0, 0, k, -VB.x * k, -VB.y * k);
    if (sc === 'mat') this.mat();
    const kit = sc === 'pony' ? (this.k('r', '', '') as RideKit | null) : null;
    if (kit) this.ride(S, kit);
    else if (sc === 'pool') this.pool(S);
    else {
      // The ground shadow (it breathes with the body, and shrinks while the person is up in a hop or a flip).
      const [ssx, ssy, sa] = still ? [1, 1, 0.16] : at(SHADOW, (S.t % 3200) / 3200, IN_OUT);
      const lift = Math.max(0, -S.mv.y);
      ctx.save();
      ctx.translate(100, 247.8); ctx.scale(ssx * S.shK * (1 - lift / 110), ssy * S.shK * (1 - lift / 110));
      ctx.beginPath(); ctx.ellipse(0, 0, this.kid ? 46 : 56, 5.2, 0, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,0,0,${sa * (1 - lift / 90)})`; ctx.fill();
      ctx.restore();
      if (S.sig.glow !== undefined) this.glow(S.sig.glow);
      if (S.sig.flip !== undefined) this.trail(S);
      this.person(S);
      if (S.sig.lights !== undefined) this.lights(S.sig.lights);
    }
    this.bursts(S);
    return true;
  }
  /** The person: the mover (hops, a pose's pop, a lean, a move) and the breathing about the feet, the body, the head with
   *  its sway, nods, glances and blinks, what is held in front or the waving arm, and a move's own touches. */
  private person(S: St) {
    const { ctx } = this, m = S.mv, hy = this.kid ? 147.2 : 125, calm = this.plan.calm;
    ctx.save();
    ctx.translate(100, 250);
    if (S.lean) ctx.rotate(rad(S.lean));
    if (m.y) ctx.translate(0, m.y);
    if (m.rot) { const cy = pivot(S, hy); ctx.translate(0, cy); ctx.rotate(rad(m.rot)); ctx.translate(0, -cy); }
    if (m.sx !== 1 || m.sy !== 1) ctx.scale(m.sx, m.sy);
    if (S.hopY || S.hsx !== 1 || S.hsy !== 1) { ctx.translate(0, S.hopY); ctx.scale(S.hsx, S.hsy); }
    if (S.psx !== 1 || S.psy !== 1) ctx.scale(S.psx, S.psy);
    if (!S.still) { const B = this.quiet ? 6000 : 3200, [y, sx, sy] = at(BOB, (S.t % B) / B, IN_OUT); ctx.translate(0, y); ctx.scale(sx, sy); }
    ctx.translate(-100, -250);
    if (S.sig.twirl !== undefined) this.swirl(S.sig.twirl, false);
    // The body: the pose's (a cheer over a rahl, the swing's with the beads taken out to swing them), or two poses
    // cross-fading.
    const bodyPose = S.wave >= 0 ? 'wave' : S.cheer ? 'up' : S.sig.swing !== undefined ? 'swing' : S.pose;
    // A gentle bend (owner 2026-12-01, "calm everyday"): the upper body follows the head's sway, the feet stay put.
    const sw = !S.still && !calm && !this.quiet ? at(SWAY, (S.t % 7400) / 7400, IN_OUT) : null;
    this.bend = sw ? sw[0] * 1.2 : 0;
    this.blend('b', bodyPose, S.fade);
    this.bend = 0;
    if (S.sig.rays !== undefined) this.rays(S.sig.rays);
    // The head: its sway, then nods, glances and a look up, about the neck.
    ctx.save();
    ctx.translate(100, hy);
    if (this.quiet) ctx.translate(0, 3.1);
    else if (sw) { const [r, y] = sw; ctx.translate(bentAt(r * 1.2, hy), y); ctx.rotate(rad(r)); }
    if (S.nodR || S.nodY || S.glR) { ctx.translate(0, S.nodY); ctx.rotate(rad(S.nodR + S.glR)); }
    if (S.up) ctx.translate(0, -2.5 * S.up);
    if (m.hy || m.hs !== 1) { ctx.translate(0, m.hy); ctx.scale(m.hs, m.hs); }
    ctx.translate(-100, -hy);
    this.part(this.k('h', '', S.face) as Part);
    const e = this.k('e', '', S.face) as EyesPart | undefined;
    if (e) {
      const bl = S.still || !e.blink ? 1 : at(BLINK, (S.t % 8400) / 8400, EASE)[0];
      ctx.save();
      if (S.glX) ctx.translate(S.glX * e.s[0], 0);
      if (bl !== 1) { ctx.translate(e.c[0], e.c[1]); ctx.scale(1, bl); ctx.translate(-e.c[0], -e.c[1]); }
      if (e.whole) this.part(e.whole);
      else {
        // Looking up lifts the pupils; otherwise they look round (not at prayer).
        const [dx, dy] = S.still || this.quiet || calm ? [0, 0] : S.up ? [0, -3 * Math.round(S.up * 4) / 4] : at(DART, (S.t % 11600) / 11600);
        const mm = this.eyesAt(e, S.face, dx, dy);
        if (mm) ctx.drawImage(mm.c, mm.x, mm.y, mm.w, mm.h);
      }
      ctx.restore();
    }
    // Nose, mouth and brows over the eyes, as the figure draws them (a happy face's raised cheeks stay under the nose).
    this.part(this.k('o', '', S.face) as Part | null);
    ctx.restore();
    // The masbaha swinging round under the fingers that hold it (as at rest, the hand over the loop).
    if (S.sig.swing !== undefined) this.beads(S.sig.swing);
    if (S.wave >= 0) {
      this.part(this.k('u', 'wave', '') as Part | null);
      const a = this.k('a', 'wave', '') as ArmPart | null;
      if (a) {
        // As the drawn wave: −14° to 12° and back, half a second each way.
        const n = S.wave / 500, q = IN_OUT(n % 1), ang = Math.floor(n) % 2 ? 12 - 26 * q : -14 + 26 * q;
        ctx.save(); ctx.translate(a.o[0], a.o[1]); ctx.rotate(rad(ang)); ctx.translate(-a.o[0], -a.o[1]);
        this.part(a); ctx.restore();
      }
    } else if (S.cheer) { this.part(this.k('u', 'up', '') as Part | null); this.part(this.k('f', 'up', '') as Part | null); }
    else this.blend('f', bodyPose, S.fade);
    if (S.sig.page !== undefined) this.page(S.sig.page);
    if (S.sig.rays !== undefined) this.riffle(S.sig.rays);
    if (S.sig.twirl !== undefined) this.swirl(S.sig.twirl, true);
    ctx.restore();
  }
  /** A body piece in `pose`, or two cross-fading: the one going full and the other over it, fading. */
  private blend(w: 'b' | 'f', pose: string, fade: St['fade']) {
    if (!fade || w === 'f' && !this.k('f', fade.from, '') && !this.k('f', pose, '')) { this.part(this.k(w, pose, '') as Part | null); return; }
    const [base, top, a] = fade.q < 0.5 ? [fade.from, pose, fade.q * 2] : [pose, fade.from, (1 - fade.q) * 2];
    this.part(this.k(w, base, '') as Part | null);
    this.ctx.globalAlpha = ss(a);
    this.part(this.k(w, top, '') as Part | null);
    this.ctx.globalAlpha = 1;
  }

  // ---------- the moves' own touches
  /** The lantern's trail of light through a backflip: where it was a moment ago, fading. */
  private trail(S: St) {
    const p = S.sig.flip!, { ctx } = this, cy = pivot(S, this.kid ? 147.2 : 125), L = [57, -32];
    if (p < 0.2 || p > 0.86) return;
    const D = 1400;
    for (let j = 9; j >= 1; j--) {
      const q = p - (j * 26) / D;
      if (q < 0.2) continue;
      const m = move('flip', q), r = rad(m.rot), x0 = L[0] * m.sx, y0 = L[1] * m.sy - cy;
      const x = 100 + x0 * Math.cos(r) - y0 * Math.sin(r), y = 250 + m.y + cy + x0 * Math.sin(r) + y0 * Math.cos(r);
      const a = (1 - j / 10) * 0.75, s = 7 - j * 0.45;
      ctx.globalAlpha = a * 0.45; ctx.fillStyle = '#FFE08A';
      ctx.beginPath(); ctx.arc(x, y, s * 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = a; ctx.fillStyle = '#FFF6CF';
      ctx.beginPath(); ctx.arc(x, y, s * 0.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  /** Rays of light fanning up from an opened mushaf, behind the head. */
  private rays(p: number) {
    const { ctx } = this, q = clamp01((p - 0.12) / 0.3), a = q * (p > 0.72 ? 1 - (p - 0.72) / 0.28 : 1);
    if (a <= 0) return;
    const ox = 100, oy = 190, L = 40 + 80 * OUT(q), turn = Math.sin(p * Math.PI * 2) * 3;
    ctx.save();
    ctx.globalAlpha = 0.6 * a;
    const g = ctx.createRadialGradient(ox, oy, 4, ox, oy, L);
    g.addColorStop(0, 'rgba(255,240,180,1)'); g.addColorStop(0.55, 'rgba(255,216,110,.55)'); g.addColorStop(1, 'rgba(255,216,110,0)');
    ctx.fillStyle = g;
    for (let i = 0; i < 7; i++) {
      const c = rad(-150 + i * 20 + turn), w = rad(i % 2 ? 4 : 6.5);
      ctx.beginPath(); ctx.moveTo(ox, oy);
      ctx.lineTo(ox + Math.cos(c - w) * L, oy + Math.sin(c - w) * L);
      ctx.lineTo(ox + Math.cos(c + w) * L, oy + Math.sin(c + w) * L);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  /** A page turning over a spine: from its right side to its left, lifted as it goes; the back a shade darker. */
  private leaf(sp: number, t0: number, t1: number, ox: number, o0: number, o1: number, th: number, lift: number, lines = true) {
    const { ctx } = this, c = Math.cos(th), s = Math.sin(th), w = ox - sp, x = sp + w * c, ac = Math.abs(c);
    const y0 = t0 + (o0 - t0) * ac - lift * s, y1 = t1 + (o1 - t1) * ac - lift * s, bend = 3.2 * s, mx = (sp + x) / 2;
    // A page, bowed a little as it turns (more the more it stands up), with lines of text where the book shows them.
    ctx.beginPath(); ctx.moveTo(sp, t0); ctx.quadraticCurveTo(mx, (t0 + y0) / 2 - bend, x, y0); ctx.lineTo(x, y1);
    ctx.quadraticCurveTo(mx, (t1 + y1) / 2 - bend, sp, t1); ctx.closePath();
    ctx.fillStyle = c >= 0 ? '#FFFBEF' : '#EFE3C6'; ctx.fill();
    ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(120,90,50,.35)'; ctx.stroke();
    if (!lines || ac < 0.12) return;
    ctx.save(); ctx.clip();
    ctx.strokeStyle = 'rgba(176,150,96,.75)'; ctx.lineCap = 'round'; ctx.lineWidth = 1.7;
    for (let k = 1; k <= 5; k++) {
      const v = k / 6.2, a = 0.16, z = 0.86, sy = t0 + (t1 - t0) * v, oy = y0 + (y1 - y0) * v;
      ctx.beginPath(); ctx.moveTo(sp + (x - sp) * a, sy + (oy - sy) * a - bend * 0.6); ctx.lineTo(sp + (x - sp) * z, sy + (oy - sy) * z - bend * 0.3); ctx.stroke();
    }
    ctx.restore();
  }
  /** The mushaf's pages riffling as it opens with light: five leaves, quick, one after another. */
  private riffle(p: number) {
    for (let i = 0; i < 5; i++) {
      const q = clamp01((p - 0.1 - i * 0.075) / 0.2);
      if (q <= 0 || q >= 1) continue;
      this.leaf(100, 184, 215.5, 130, 176, 208, Math.PI * IN_OUT(q), 12);
    }
  }
  /** A page of the book on the rahl turned with a flourish: sparkles follow its corner. */
  private page(p: number) {
    const q = clamp01((p - 0.08) / 0.55);
    if (q > 0 && q < 1) {
      const th = Math.PI * IN_OUT(q);
      this.leaf(100, 213, 227.5, 135.5, 203.5, 221, th, 16, false);
    }
    const { ctx } = this;
    for (let j = 0; j < 5; j++) {
      const u = q - j * 0.07;
      if (u <= 0.05 || u >= 1 || p > 0.85) continue;
      const th = Math.PI * IN_OUT(u), x = 100 + 35.5 * Math.cos(th), y = 203.5 + (221 - 203.5) * 0 - 16 * Math.sin(th) - 4;
      ctx.globalAlpha = (1 - j / 5) * (p < 0.7 ? 1 : 1 - (p - 0.7) / 0.15);
      spark(ctx, 's', x, y - j * 2, 6 - j * 0.6, u * 4);
    }
    ctx.globalAlpha = 1;
  }
  /** The masbaha swung round its grip, a faint trail behind it while it goes round. */
  private beads(p: number) {
    const m = this.k('m', 'swing', '') as ArmPart | null;
    if (!m) return;
    const { ctx } = this, a = swingA(p), going = p > 0.2 && p < 0.62;
    const put = (deg: number, alpha: number) => {
      ctx.save(); ctx.globalAlpha = alpha;
      ctx.translate(m.o[0], m.o[1]); ctx.rotate(rad(deg)); ctx.translate(-m.o[0], -m.o[1]);
      this.part(m); ctx.restore();
    };
    if (going) for (const [lag, al] of [[54, 0.12], [36, 0.2], [18, 0.32]]) put(a - lag, al);
    put(a, 1);
  }
  /** Two white swirls round the hips while she twirls: the back half behind her, the front half in front. */
  private swirl(p: number, front: boolean) {
    const q = clamp01((p - 0.12) / 0.72);
    if (q <= 0 || q >= 1) return;
    const { ctx } = this, a = Math.sin(Math.PI * q), ph = q * Math.PI * 4;
    ctx.save();
    ctx.lineCap = 'round'; ctx.strokeStyle = '#FFFFFF';
    for (const [y, rx, w] of [[196, 64, 5], [214, 58, 3.5]]) {
      ctx.globalAlpha = 0.75 * a; ctx.lineWidth = w;
      ctx.beginPath();
      const s0 = front ? ph : ph + Math.PI, s1 = s0 + 1.6;
      ctx.ellipse(100, y, rx, rx * 0.2, 0, s0, s1);
      ctx.stroke();
    }
    ctx.restore();
  }
  /** Lights rising from du'a hands: a warm glow in the hands, seven small lights floating out and up past the face (never
   *  over it), and fading. */
  private lights(p: number) {
    const { ctx } = this, hx = 100, hy = this.kid ? 164 : 140, ga = Math.sin(Math.PI * clamp01(p / 0.9));
    const g = ctx.createRadialGradient(hx, hy, 2, hx, hy, 30);
    g.addColorStop(0, `rgba(255,236,160,${0.75 * ga})`); g.addColorStop(1, 'rgba(255,236,160,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, hy, 30, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 7; i++) {
      const u = clamp01((p - 0.06 - i * 0.07) / 0.55);
      if (u <= 0 || u >= 1) continue;
      const side = i % 2 ? 1 : -1, x = hx + side * (10 + (40 + 7 * (i % 3)) * OUT(clamp01(u * 4))) + Math.sin(u * 7 + i) * 4;
      const y = hy - 4 - 14 * OUT(clamp01(u * 8)) - 130 * OUT(clamp01((u - 0.12) / 0.88)), r = 3.4 + (i % 3);
      const al = u < 0.15 ? u / 0.15 : 1 - ((u - 0.15) / 0.85) ** 2;
      ctx.globalAlpha = 0.4 * al; ctx.fillStyle = '#FFE08A';
      ctx.beginPath(); ctx.arc(x, y, r * 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = al; ctx.fillStyle = '#FFF7D6';
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  /** A soft light round someone at prayer, behind them. */
  private glow(p: number) {
    const { ctx } = this, a = Math.sin(Math.PI * p) * 0.7, cy = this.kid ? 175 : 160;
    const g = ctx.createRadialGradient(100, cy, 10, 100, cy, 120);
    g.addColorStop(0, `rgba(255,240,190,${a})`); g.addColorStop(0.6, `rgba(255,226,140,${a * 0.35})`); g.addColorStop(1, 'rgba(255,226,140,0)');
    ctx.fillStyle = g; ctx.fillRect(-20, cy - 130, 240, 260);
  }
  /** The prayer mat under him, in perspective: its border, its field, a mihrab arch towards the qibla (in front of him). */
  private mat() {
    const { ctx } = this, T = 226, B = 269, ft = 50, fb = 63;
    const quad = (it: number, ib: number, y0: number, y1: number) => {
      const w0 = ft + (fb - ft) * ((y0 - T) / (B - T)) - it, w1 = ft + (fb - ft) * ((y1 - T) / (B - T)) - ib;
      ctx.beginPath(); ctx.moveTo(100 - w0, y0); ctx.lineTo(100 + w0, y0); ctx.lineTo(100 + w1, y1); ctx.lineTo(100 - w1, y1); ctx.closePath();
    };
    quad(0, 0, T + 2.5, B + 2.5); ctx.fillStyle = '#6E2023'; ctx.fill();
    quad(0, 0, T, B); ctx.fillStyle = '#E2B04A'; ctx.fill();
    quad(4, 5, T + 2.5, B - 3); ctx.fillStyle = '#A83A3F'; ctx.fill();
    quad(7, 8.5, T + 5, B - 6); ctx.fillStyle = '#8C2C33'; ctx.fill();
    // The mihrab: an arch whose point is towards the near edge.
    ctx.beginPath();
    const ay = B - 9, by = B - 26, w = 20;
    ctx.moveTo(100 - w, by - 8); ctx.lineTo(100 - w, by); ctx.quadraticCurveTo(100 - w, ay - 2, 100, ay); ctx.quadraticCurveTo(100 + w, ay - 2, 100 + w, by); ctx.lineTo(100 + w, by - 8);
    ctx.lineWidth = 2.2; ctx.strokeStyle = '#E2B04A'; ctx.stroke();
    ctx.fillStyle = '#E2B04A';
    for (const x of [-22, 0, 22]) { ctx.beginPath(); ctx.arc(100 + x * 1.1, T + 9, 1.6, 0, Math.PI * 2); ctx.fill(); }
    // Fringe at the near edge.
    ctx.strokeStyle = '#F6EAD0'; ctx.lineWidth = 1.2;
    for (let x = -60; x <= 60; x += 6) { ctx.beginPath(); ctx.moveTo(100 + x, B + 2.5); ctx.lineTo(100 + x * 1.02, B + 5.5); ctx.stroke(); }
  }
  /** The small pool: its stone rim and water, the person standing in it up to the chest (cut at the surface), ripples
   *  round them; a dive's splashes and bubbles. */
  private pool(S: St) {
    const { ctx } = this, t = S.t, bob = S.still ? 0 : 1.6 * Math.sin((t / 2600) * Math.PI * 2);
    ctx.fillStyle = '#B9AB95'; ctx.beginPath(); ctx.ellipse(100, SURF + 5, 92, 29, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#DCD2C0'; ctx.beginPath(); ctx.ellipse(100, SURF + 1, 92, 28, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3AAED9'; ctx.beginPath(); ctx.ellipse(100, SURF + 1, 81, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5CCBEE'; ctx.beginPath(); ctx.ellipse(100, SURF + 4, 74, 17, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    for (const [x, y, w] of [[52, 226, 10], [146, 238, 8], [128, 222, 6]]) { ctx.beginPath(); ctx.ellipse(x + Math.sin(t / 900 + x) * 2, y, w, 1.6, 0, 0, Math.PI * 2); ctx.fill(); }
    const rip = (front: boolean) => {
      if (S.still) return;
      ctx.lineWidth = 1.6; ctx.strokeStyle = '#FFFFFF';
      for (let i = 0; i < 2; i++) {
        const ph = ((t / 2200 + i * 0.5) % 1), rx = 24 + 22 * ph;
        ctx.globalAlpha = 0.7 * (1 - ph);
        ctx.beginPath(); ctx.ellipse(100, SURF, rx, rx * 0.22, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };
    const dv = S.sig.dive, under = dv !== undefined && dv > 0.5 && dv < 0.8;
    if (!under) rip(false);
    // The person, in the water to the chest: everything below the surface is left out.
    ctx.save();
    ctx.beginPath(); ctx.rect(VB.x, VB.y, VB.w, SURF - VB.y); ctx.clip();
    ctx.translate(0, POOL_Y + bob);
    this.person(S);
    ctx.restore();
    if (!under) rip(true);
    if (dv !== undefined) {
      // Splashes where he goes in and where he comes up; bubbles while he is under.
      for (const [p0, n] of [[0.5, 9], [0.8, 7]] as const) {
        const q = (dv - p0) / 0.18;
        if (q <= 0 || q >= 1) continue;
        ctx.globalAlpha = 1 - q;
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(100, SURF, 20 + 40 * q, (20 + 40 * q) * 0.22, 0, 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < n; i++) {
          const a = Math.PI * (1.15 + (0.7 * i) / (n - 1)), v = 46 + rnd(p0 * 10, i) * 30;
          const x = 100 + Math.cos(a) * v * q * 0.9, y = SURF - Math.sin(-a) * v * q * 1.4 + 70 * q * q;
          ctx.fillStyle = i % 2 ? '#FFFFFF' : '#BDEBFA';
          ctx.beginPath(); ctx.arc(x, y, 3.4 - q * 1.5, 0, Math.PI * 2); ctx.fill();
        }
      }
      if (dv > 0.55 && dv < 0.82) {
        for (let i = 0; i < 5; i++) {
          const u = ((dv - 0.55) / 0.27 + i * 0.2) % 1;
          ctx.globalAlpha = 0.85 * (1 - u);
          ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(100 + (i - 2) * 8 + Math.sin(u * 6 + i) * 3, SURF + 8 - u * 10, 2 + (i % 2), 0, Math.PI * 2); ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    }
  }
  /** Riding: the horse (or camel) under its rider, cantering in place — legs, head and tail each about their own point,
   *  the body bobbing and rocking — the rider in the saddle bobbing with it, the near side and the reins over the rider,
   *  dust at the hooves. A tap's `rear` lifts the whole group about its back hooves. */
  private ride(S: St, K: RideKit) {
    const { ctx } = this, G = gait(K.kind, S.still || this.quiet ? 0 : S.t / 1000), rear = S.sig.rear;
    if (K.sh) this.part(K.sh);
    ctx.save();
    if (rear !== undefined) { const r = at(REAR_K, rear, IN_OUT)[0]; ctx.translate(K.rear[0], K.rear[1]); ctx.rotate(rad(r)); ctx.translate(-K.rear[0], -K.rear[1]); }
    const body = () => { ctx.translate(0, G.bob); ctx.translate(K.body[0], K.body[1]); ctx.rotate(rad(G.rock)); ctx.translate(-K.body[0], -K.body[1]); };
    const turn = (o: [number, number], deg: number) => { ctx.translate(o[0], o[1]); ctx.rotate(rad(deg)); ctx.translate(-o[0], -o[1]); };
    ctx.save();
    body();
    for (const it of K.items) {
      if (!it.p) continue;
      const deg = it.k === 'g' ? G.legs[it.leg ?? 0] ?? 0 : it.k === 'h' ? G.head : it.k === 't' ? G.tail : 0;
      if (it.k === 'run' || (!deg && it.k !== 'q') || !it.o) { this.part(it.p); continue; }
      ctx.save();
      if (it.k === 'q') { ctx.translate(it.o[0], it.o[1]); ctx.transform(1, 0, Math.tan(rad(G.q)), 1, 0, 0); ctx.translate(-it.o[0], -it.o[1]); }
      else turn(it.o, deg);
      this.part(it.p); ctx.restore();
    }
    ctx.restore();
    // The rider in the saddle (cut at the seat, which the draped robe covers), bobbing and leaning with the gait.
    const [tx, ty, R, ay] = K.at;
    ctx.save();
    ctx.translate(tx, ty); ctx.scale(R, R);
    ctx.beginPath(); ctx.rect(-60, -80, 320, ay + 80); ctx.clip();
    ctx.translate(0, G.rb); turn([100, ay], G.rl);
    this.person(S);
    ctx.restore();
    ctx.save();
    body();
    this.part(K.front);
    // The reins, unless both hands are off them (a cheer, a feeling's pose); a wave keeps one hand on them.
    if (!S.cheer && (!S.pose || S.wave >= 0) && K.reins) { turn(K.head, G.head); this.part(K.reins); }
    ctx.restore();
    // Dust at the hooves while a horse canters (and as it lands from rearing).
    if (K.kind === 'horse' && !S.still) {
      const ts = S.t / 1000;
      K.dust.forEach(([x, y], i) => {
        let [a, s, dr] = this.quiet ? [0, 0, 0] : dust(ts, i === 0);
        if (rear !== undefined && rear > 0.75 && rear < 1) { const q = (rear - 0.75) / 0.25; a = Math.max(a, 0.6 * (1 - q)); s = Math.max(s, 0.6 + q); dr = 0.1 * q; }
        if (a <= 0) return;
        ctx.globalAlpha = a; ctx.fillStyle = 'rgba(226,205,170,1)';
        const dx = (i === 0 ? -1 : 1) * dr * 40, r = 13 * s;
        ctx.beginPath(); ctx.ellipse(x + dx, y - 3 - dr * 20, r, r * 0.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(x + dx * 1.6 + (i ? 8 : -8), y - 5 - dr * 26, r * 0.6, r * 0.34, 0, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }
  /** Bursts round the head: sparkles fly out and fall a little, hearts and motes of light float up; each pops in (a little
   *  larger, then settles) and fades away. */
  private bursts(S: St) {
    const { ctx } = this;
    const pony = this.plan.scene === 'pony', pool = this.plan.scene === 'pool';
    for (const [[kind, n], p, seed] of S.sparks) {
      const cy = (pony ? 150 : (this.kid ? 104 : 76) + (pool ? POOL_Y : 0)) + S.hopY + Math.min(0, S.mv.y), ease = 1 - (1 - p) ** 2.6;
      ctx.globalAlpha = p < 0.6 ? 1 : 1 - (p - 0.6) / 0.4;
      const grow = p < 0.14 ? 1.3 * (p / 0.14) : p < 0.3 ? 1.3 - 0.3 * ((p - 0.14) / 0.16) : 1;
      for (let i = 0; i < n; i++) {
        const r1 = rnd(seed, i), r2 = rnd(seed + 7, i);
        const a = -Math.PI * (0.92 - 0.84 * ((i + 0.5) / n)) + (r1 - 0.5) * 0.28;
        let x: number, y: number, r: number;
        if (kind === 's') {
          const dist = 44 + (52 + r2 * 30) * ease;
          x = 100 + Math.cos(a) * dist; y = cy + Math.sin(a) * dist + 30 * p * p; r = (11 + r2 * 6) * grow;
        } else {
          const dist = 40 + (16 + r2 * 16) * ease;
          x = 100 + Math.cos(a) * dist + Math.sin(p * 8 + i * 2) * 4; y = cy + Math.sin(a) * dist - (30 + r2 * 22) * ease;
          r = (kind === 'h' ? 10 + r2 * 4 : 8 + r2 * 4) * grow;
        }
        spark(ctx, kind, x, y, r, r1 * 0.6 + p * 1.4);
      }
      ctx.globalAlpha = 1;
    }
  }
}

/** A message to the player: from the page, or (`pieces`) from the drawing worker. */
export type Msg =
  | { t: 'add'; id: number; canvas: OffscreenCanvas | HTMLCanvasElement; px: number; code: string; plan: string; kid: boolean; offset: number; still: boolean }
  // A person the phone plays (going native, src/native/rec.ts): drawn into a recorder a few seconds ahead, and the
  // frames handed to the page (`rec`) for the phone. `w` × `h` = the canvas they would be drawn on.
  | { t: 'addn'; id: number; w: number; h: number; px: number; code: string; plan: string; kid: boolean; offset: number; still: boolean }
  | { t: 'pieces'; list: { key: string; p: Piece['p'] }[] }
  | { t: 'show'; ids: number[] }
  | { t: 'tap'; id: number }
  | { t: 'quiet'; on: boolean }
  | { t: 'run'; on: boolean }
  | { t: 'drop'; id: number }
  | { t: 'stat' }
  | { t: 'load'; n: number }
  // The bendy characters (bendyStage.ts, actor.ts `bendyActor()`): each on its own canvas, on screen or not by itself
  // (`see`), running under a moment too (only `vis`, the page hidden, stops them).
  | { t: 'addb'; id: number; canvas: OffscreenCanvas | HTMLCanvasElement; px: number; code: string; info: BendyInfo; bold: boolean; feel: string; e: number; box: Region; still: boolean; phase: number; rest?: string }
  | { t: 'see'; id: number; on: boolean }
  | { t: 'g'; id: number; c: Cmd }
  | { t: 'face'; id: number; xp: string | null; ms: number }
  | { t: 'hold'; id: number; c: string; on: boolean }
  | { t: 'size'; id: number; px: number; w: number; h: number }
  | { t: 'vis'; on: boolean };
/** The player's own frame times since the last `stat` (the smoothness meter, benches). */
export interface Stat { frames: number; slow: number; worst: number; ms: number; work?: number; wmax?: number }
/** What the player tells the page: its frame times, and that a person's first picture is on their canvas. */
export type Out = { t: 'stat'; s: Stat } | { t: 'in'; id: number }
  // Recorded frames of a person the phone plays, from `t0` every `dt` ms (`from`: they replace what was sent from `t0`
  // on; `still`: one picture), and each new picture they use, once.
  | { t: 'rec'; id: number; t0: number; dt: number; frames: { ops: Float32Array; sig: number }[]; from: boolean; still: boolean }
  | { t: 'img'; i: number; img: Img };
/** A request to the drawing worker (folkDraw.ts `pieces()`); `base` = a resting look, drawn before the rest. */
export interface Req { code: string; pose: string; face: string; want: string; px: number; base: boolean }
/** A person the phone plays: its recorder, how far it is recorded, what waits to be sent. */
interface Nat { f: Folk; rec: Rec; still: boolean; until: number; t0: number; buf: { ops: Float32Array; sig: number }[]; from: boolean; sent: boolean }
/** Recorded frames: every `REC_DT` ms, 20 a second (the phone eases between them; bench/nfolk.html?fps=: 0.4 % of pixels off on average against 0.3 % at 30), `REC_AHEAD` ms ahead, sent `REC_BATCH` at a time;
 *  after a cut the new frames start `REC_LEAD` ms from now (what the phone takes to hear of them). */
const REC_DT = 50, REC_AHEAD = 2500, REC_BATCH = 20, REC_LEAD = 50;
/** The player: people by id, the pieces they share, a frame loop that runs only while one is on screen. It asks
 *  `build` for the pieces each person needs, and they come back as a `pieces` message. */
export function player(later: (f: (t: number) => void) => unknown, report: (o: Out) => void, build: (r: Req) => void) {
  const pieces = new Map<string, Piece['p']>();
  const asked = new Set<string>();
  const folk = new Map<number, { f: Folk; still: boolean; drawn: boolean; in: boolean }>();
  const stages = new Map<number, { s: BendyStage; still: boolean; drawn: boolean; in: boolean; on: boolean }>();
  const natives = new Map<number, Nat>();
  let pics: Pics | null = null;
  let shown = new Set<number>(), running = true, vis = true, busy = false, quiet = false;
  let last = 0, st: Stat = { frames: 0, slow: 0, worst: 0, ms: 0 };
  /** Benches: each frame drawn `rep` times over, as a phone that many times slower would take. */
  let rep = 1;
  const frame = (now: number) => {
    busy = false;
    const w0 = performance.now();
    if (last) { const d = now - last; st.frames++; st.ms += d; if (d > 20) st.slow++; if (d > st.worst) st.worst = d; }
    let more = false;
    if (running && vis) for (const id of shown) {
      const x = folk.get(id);
      if (!x) continue;
      let ok: boolean;
      if (x.still) { if (!x.drawn) x.drawn = x.f.draw(now, true); ok = x.drawn; if (!ok) more = true; }
      else { ok = x.f.draw(now); for (let i = 1; i < rep; i++) x.f.draw(now); more = true; }
      if (ok && !x.in) { x.in = true; report({ t: 'in', id }); }
    }
    if (running && vis) for (const id of shown) { const x = natives.get(id); if (x) { record(id, x, now); more = true; } }
    if (vis) for (const [id, x] of stages) {
      if (!x.on) continue;
      let ok: boolean;
      if (x.still) { if (!x.drawn) x.drawn = x.s.draw(now, true); ok = x.drawn; if (!ok) more = true; }
      else { ok = x.s.draw(now); for (let i = 1; i < rep; i++) x.s.draw(now, false, true); more = true; }
      if (ok && !x.in) { x.in = true; report({ t: 'in', id }); }
    }
    const wk = performance.now() - w0;
    st.work = (st.work ?? 0) + wk; if (wk > (st.wmax ?? 0)) st.wmax = wk;
    if (more) { busy = true; last = now; later(frame); } else last = 0;
  };
  /** A person the phone plays: recorded `AHEAD` ms ahead of now, a few frames a tick (more right after a cut), sent
   *  in batches of `BATCH` frames (at once after a cut, so the phone has the new moment soon). */
  const record = (id: number, x: Nat, now: number) => {
    if (x.still) {
      if (x.sent) return;
      if (!x.f.draw(now, true)) { x.rec.take(); return; }
      x.sent = true;
      report({ t: 'rec', id, t0: now, dt: 0, frames: [x.rec.take()], from: true, still: true });
      return;
    }
    if (x.until < now - 4 * REC_DT) { x.until = now + REC_LEAD; x.buf = []; x.from = true; } // was off screen: from now on
    const burst = x.from ? 12 : 4;
    for (let n = 0; n < burst && x.until < now + REC_AHEAD; n++) {
      if (!x.f.draw(x.until)) { x.rec.take(); x.until = now + REC_LEAD; x.buf = []; x.from = true; return; } // not ready yet
      if (!x.buf.length) x.t0 = x.until;
      x.buf.push(x.rec.take());
      x.until += REC_DT;
    }
    if (x.buf.length >= REC_BATCH || (x.from && x.buf.length >= 6) || (x.buf.length && x.until >= now + REC_AHEAD)) {
      report({ t: 'rec', id, t0: x.t0, dt: REC_DT, frames: x.buf, from: x.from, still: false });
      x.buf = []; x.from = false;
    }
  };
  /** Whatever the phone holds for `x` from a moment from now is out of date (a tap, the pieces, a recitation): again. */
  const cut = (x: Nat) => { x.until = performance.now() + REC_LEAD; x.buf = []; x.from = true; x.sent = false; };
  const go = () => {
    if (busy || !vis) return;
    if ((running && shown.size) || [...stages.values()].some((x) => x.on)) { busy = true; later(frame); }
  };
  const ask = (code: string, plan: Plan, px: number, still: boolean) => needs(plan).slice(0, still ? 1 : undefined).forEach(([pose, face, which], i) => {
    const want = [...which].filter((k) => !asked.has(key(code, k, pose, face, px))).join('');
    if (!want) return;
    for (const k of want) asked.add(key(code, k, pose, face, px));
    build({ code, pose, face, want, px, base: i === 0 });
  });
  /** One request from a bendy character, less what was asked before. */
  const askB = (r: Req) => {
    const want = [...r.want].filter((k) => !asked.has(key(r.code, k, r.pose, r.face, r.px))).join('');
    if (!want) return;
    for (const k of want) asked.add(key(r.code, k, r.pose, r.face, r.px));
    build({ ...r, want });
  };
  return (d: Msg) => {
    if (d.t === 'add') {
      const plan = PLANS[d.plan] ?? PLANS.tasbih;
      const f = new Folk(d.canvas, d.px, d.code, plan, d.kid, d.offset, (k) => pieces.get(k), performance.now());
      f.quiet = quiet;
      folk.set(d.id, { f, still: d.still, drawn: false, in: false });
      ask(d.code, plan, d.px, d.still);
    } else if (d.t === 'addn') {
      const plan = PLANS[d.plan] ?? PLANS.tasbih;
      pics ??= new Pics((i, img) => report({ t: 'img', i, img: img as Img }));
      const rec = new Rec({ width: d.w, height: d.h }, pics);
      const canvas = { width: d.w, height: d.h, getContext: () => rec } as unknown as HTMLCanvasElement;
      const f = new Folk(canvas, d.px, d.code, plan, d.kid, d.offset, (k) => pieces.get(k), performance.now());
      f.quiet = quiet;
      natives.set(d.id, { f, rec, still: d.still, until: -1e9, t0: 0, buf: [], from: true, sent: false });
      ask(d.code, plan, d.px, d.still);
    } else if (d.t === 'addb') {
      const s = new BendyStage(d.canvas, d.px, d.code, d.info, d.bold, FEELS[d.feel as keyof typeof FEELS] ?? FEELS.calm, d.e, d.box, (k) => pieces.get(k), askB, d.phase);
      s.quiet = quiet;
      s.restF = d.rest ?? '';
      stages.set(d.id, { s, still: d.still, drawn: false, in: false, on: false });
    } else if (d.t === 'pieces') {
      for (const x of d.list) pieces.set(x.key, x.p);
      for (const x of folk.values()) x.drawn = false;
      for (const x of stages.values()) x.drawn = false;
      for (const x of natives.values()) cut(x);
    } else if (d.t === 'show') shown = new Set(d.ids);
    else if (d.t === 'see') { const x = stages.get(d.id); if (x) x.on = d.on; }
    else if (d.t === 'g') stages.get(d.id)?.s.play(d.c, performance.now());
    else if (d.t === 'face') stages.get(d.id)?.s.face(d.xp, d.ms, performance.now());
    else if (d.t === 'hold') { const x = stages.get(d.id); if (x) { x.s.hold(d.c, d.on); x.drawn = false; } }
    else if (d.t === 'size') { const x = stages.get(d.id); if (x) { x.s.resize(d.px, d.w, d.h); x.drawn = false; x.in = false; } }
    else if (d.t === 'tap') { folk.get(d.id)?.f.tap(performance.now()); const x = natives.get(d.id); if (x) { x.f.tap(performance.now()); cut(x); } }
    else if (d.t === 'quiet') { quiet = d.on; for (const x of folk.values()) { x.f.quiet = d.on; x.drawn = false; } for (const x of stages.values()) { x.s.quiet = d.on; x.drawn = false; } for (const x of natives.values()) if (x.f.quiet !== d.on) { x.f.quiet = d.on; cut(x); } }
    else if (d.t === 'run') running = d.on;
    else if (d.t === 'vis') vis = d.on;
    else if (d.t === 'stat') { report({ t: 'stat', s: st }); st = { frames: 0, slow: 0, worst: 0, ms: 0 }; }
    else if (d.t === 'load') rep = Math.max(1, Math.min(20, d.n | 0));
    else { folk.delete(d.id); shown.delete(d.id); stages.delete(d.id); natives.delete(d.id); }
    go();
  };
}
