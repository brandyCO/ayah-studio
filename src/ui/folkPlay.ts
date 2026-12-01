// Our own character player, the moving side (owner 2026-12-01: "why can't we have our own player"). It runs in a worker
// (folkWorker.ts) on a canvas of its own, so a busy page never makes a character stutter, and on the page only where a
// browser cannot hand a canvas to a worker. It is given a character's parts as pictures drawn once from its vector
// shapes at the screen's exact size (folkDraw.ts, in the drawing worker folkBuild.ts) and moves them the way the live character's layers move (actor.ts
// `layer()`, figure.css): breathing, the head's sway, the shadow, blinks, the eyes looking round, nods, glances, waves,
// hops with squash and stretch, poses that pop in, and bursts of sparkles or hearts — all timed from the clock. No DOM
// here: it works in a worker.

/** The player's box in the drawing's units: the character's 200 × 262 box with room round it for raised arms. */
export const VB = { x: -45, y: -32, w: 290, h: 308 } as const;
/** A part's picture: a bitmap (made in the drawing worker), or a canvas where it was drawn on the page. */
export type Img = ImageBitmap | OffscreenCanvas | HTMLCanvasElement;
export interface Part { bm: Img; x: number; y: number; w: number; h: number }
export interface EyesPart { whole?: Part; white?: Part; pupil?: Part; lid?: Part; blink: boolean; c: [number, number]; s: [number, number] }
export interface ArmPart extends Part { o: [number, number] }
export type Piece = { k: 'b' | 'f' | 'u' | 'o'; p: Part | null } | { k: 'h'; p: Part } | { k: 'e'; p: EyesPart } | { k: 'a'; p: ArmPart | null };

/** Something a person does at `at` ms (into the loop, or into a tap's reaction), besides breathing, blinking and looking
 *  round: a nod [degrees, ms], a glance (−1 left, 1 right), a wave (ms), a face for a while, a feeling's pose for a while
 *  (it pops in and out with a squash), hops [count, height, ms each], a lean about the feet [degrees, ms], a look up (ms),
 *  or a burst of sparkles (`s`), hearts (`h`) or motes of light (`d`) [kind, count]. */
export interface Ev {
  at: number; nod?: [number, number]; glance?: number; wave?: number; face?: [string, number]; pose?: [string, number];
  hops?: [number, number, number]; lean?: [number, number]; up?: number; spark?: ['s' | 'h' | 'd', number];
}
/** A person's resting face and pose, their loop of `LOOP` ms and the reactions their taps go through in turn. */
export interface Plan { face: string; pose: string; sit?: boolean; ev: Ev[]; taps: Ev[][] }
export const LOOP = 12000;
// Lively like the best games, never wild (owner 2026-12-01: "creative interactive bouncy super actions like Duolingo";
// earlier: "too much jumping"): each person has a few moments of their own through the loop — a reader looks up and
// smiles, the tasbih ends in a happy pop, the boy with the lantern peeks both ways — and a tap gets a big, springy
// answer: a surprised jump, a cheer, then their own move (a wave, a thumbs up, a hand on the heart), with a burst of
// sparkles or hearts. Someone sitting answers in their seat (the rahl and mushaf stay in their hands).
const SURPRISE: Ev[] = [{ at: 0, face: ['wow', 560], pose: ['surprised', 600], hops: [1, 17, 600] }, { at: 140, spark: ['s', 6] }, { at: 560, face: ['happy', 900] }];
const CHEER: Ev[] = [{ at: 0, pose: ['cheer', 1250], face: ['happy', 1400], hops: [2, 10, 470] }, { at: 180, spark: ['s', 7] }, { at: 760, spark: ['d', 5] }];
const own = (pose: string, face: string, spark: 's' | 'h' | 'd'): Ev[] => [{ at: 0, pose: [pose, 1300], face: [face, 1400], hops: [1, 8, 500] }, { at: 200, spark: [spark, 5] }];
const SEAT: Ev[][] = [
  [{ at: 0, up: 1200, face: ['wow', 420], hops: [1, 5, 440] }, { at: 160, spark: ['s', 5] }, { at: 420, face: ['happy', 900] }],
  [{ at: 0, face: ['laugh', 1200], hops: [2, 5, 400] }, { at: 160, spark: ['h', 5] }],
  [{ at: 0, nod: [8, 700], lean: [4, 1100], face: ['happy', 1200] }, { at: 260, spark: ['d', 6] }],
];
export const PLANS: Record<string, Plan> = {
  // At a rahl: reads, looks up with a smile and a little bounce in the seat, reads on.
  read: { face: 'read', pose: '', sit: true, taps: SEAT, ev: [{ at: 2500, nod: [5, 620] }, { at: 5600, up: 1500, face: ['happy', 1500] },
    { at: 5800, hops: [2, 3, 360] }, { at: 6000, spark: ['d', 3] }, { at: 9400, nod: [5, 620] }] },
  // A halaqah of two: each reads, then they look at each other, smile and bounce together.
  read1: { face: 'read', pose: '', sit: true, taps: SEAT, ev: [{ at: 1800, nod: [5, 620] }, { at: 5200, glance: 1, face: ['happy', 1300] },
    { at: 5300, hops: [1, 4, 420] }, { at: 9200, nod: [5, 620] }] },
  read2: { face: 'read', pose: '', sit: true, taps: SEAT, ev: [{ at: 4400, nod: [5, 620] }, { at: 5300, glance: -1, face: ['happy', 1300] },
    { at: 5400, hops: [1, 4, 420] }, { at: 5600, spark: ['s', 4] }, { at: 10000, nod: [5, 620] }] },
  // Reading a mushaf in the hands: looks up, smiles, a small hop, back to reading.
  mushaf: { face: 'read', pose: '', taps: [SURPRISE, CHEER, own('thumb', 'happy', 's')], ev: [{ at: 2500, nod: [5, 620] },
    { at: 6000, up: 1400, face: ['happy', 1400] }, { at: 6100, hops: [1, 5, 460] }, { at: 6300, spark: ['d', 3] }, { at: 9800, nod: [5, 620] }] },
  // Tasbih: a nod with each bead, then the round is done — a happy pop.
  tasbih: { face: '', pose: '', taps: [SURPRISE, CHEER, own('thumb', 'happy', 's')], ev: [1200, 2000, 2800, 3600].map((at): Ev => ({ at, nod: [6, 520] }))
    .concat([{ at: 5200, pose: ['happy', 1200], face: ['happy', 1400], hops: [1, 7, 500] }, { at: 5400, spark: ['s', 4] }, { at: 9000, glance: -1 }]) },
  // The boy with the lantern peeks one way, then the other, then two happy hops.
  look: { face: '', pose: '', taps: [SURPRISE, CHEER, own('pump', 'happy', 'd')], ev: [{ at: 1600, glance: -1, lean: [-4, 1300] },
    { at: 4200, glance: 1, lean: [4, 1300] }, { at: 7200, hops: [2, 8, 440], face: ['happy', 1100] }, { at: 7400, spark: ['d', 4] }] },
  // Du'a, eyes closed; then Ameen: hands on the chest, a soft glow of hearts.
  dua: { face: 'dua', pose: '', taps: [SURPRISE, CHEER, own('grateful', 'peace', 'h')], ev: [{ at: 1500, nod: [4, 1000] }, { at: 4500, nod: [4, 1000] },
    { at: 7800, pose: ['grateful', 1400], face: ['peace', 1600] }, { at: 8000, spark: ['h', 3] }] },
  // A wave on her toes, later arms open in welcome.
  wave: { face: '', pose: '', taps: [SURPRISE, CHEER, [{ at: 0, wave: 1600, face: ['happy', 1600], hops: [2, 6, 420] }, { at: 150, spark: ['s', 5] }]],
    ev: [{ at: 1800, wave: 1800, nod: [3, 560], hops: [2, 4, 440] }, { at: 7400, pose: ['welcome', 1300], face: ['happy', 1400], hops: [1, 7, 500] }, { at: 7600, spark: ['s', 4] }] },
  // A salam with a bow, later arms open in welcome.
  salam: { face: '', pose: 'salam', taps: [SURPRISE, CHEER, own('heart', 'peace', 'h')], ev: [{ at: 2000, nod: [9, 1100], face: ['peace', 1500] },
    { at: 7600, pose: ['welcome', 1300], face: ['happy', 1400], hops: [1, 7, 500] }, { at: 7800, spark: ['d', 4] }] },
};
/** During a recitation a tap is only answered with a nod (everything stays calm while the Quran is recited). */
const QUIET_TAP: Ev[] = [{ at: 0, nod: [6, 700] }];
/** How long a list of moments takes. */
function span(evs: Ev[]): number {
  let n = 0;
  for (const e of evs) n = Math.max(n, e.at + Math.max(e.nod?.[1] ?? 0, e.glance ? 1300 : 0, e.wave ?? 0, e.face?.[1] ?? 0, e.pose ? e.pose[1] + POP_MS : 0,
    e.hops ? e.hops[0] * e.hops[2] : 0, e.lean?.[1] ?? 0, e.up ?? 0, e.spark ? SPARK_MS : 0));
  return n;
}
/** The pieces a plan needs, as [pose, face, which] (b body, f held in front, h head, e eyes, o what the face draws over
 *  the eyes — nose, mouth, brows — u raised arm, a waving arm). The resting look first. */
export function needs(plan: Plan): [string, string, string][] {
  const out: [string, string, string][] = [[plan.pose, plan.face, 'bfheo']];
  const faces = new Set<string>(['happy']), poses = new Set<string>();
  let wave = false;
  for (const e of [...plan.ev, ...plan.taps.flat()]) {
    if (e.face) faces.add(e.face[0]);
    if (e.pose) poses.add(e.pose[0]);
    if (e.wave) wave = true;
  }
  if (wave) out.push(['wave', '', 'bua']);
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
  private part(p: Part | null | undefined) { if (p) this.ctx.drawImage(p.bm, p.x, p.y, p.w, p.h); }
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
  ready() { return !!(this.k('b', this.plan.pose, '') !== undefined && this.k('h', '', this.plan.face) && this.k('e', '', this.plan.face) && this.k('o', '', this.plan.face) !== undefined); }
  /** Draws the moment `now` (performance.now()); `still` = the resting picture (reduced motion). */
  draw(now: number, still = false) {
    const { ctx, px: k } = this, c = this.canvas;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    if (!this.ready()) return false;
    const t = still ? 0 : now - this.t0, lt = ((t % LOOP) + LOOP) % LOOP;
    // What is playing now: a tap's reaction (the loop waits meanwhile), else the loop. A pose or face whose pieces are not
    // drawn yet is left out (the resting look carries on).
    const reacting = !still && now < this.reactEnd && this.react;
    const evs = still ? [] : reacting ? this.react! : this.quiet ? [] : this.plan.ev;
    const d0 = reacting ? now - this.reactAt : lt;
    let face = this.plan.face, pose = this.plan.pose, nodR = 0, nodY = 0, glR = 0, glX = 0, wave = -1, lean = 0, up = 0;
    let hopY = 0, hsx = 1, hsy = 1, shK = 1, psx = 1, psy = 1;
    const sparks: [Ev['spark'] & object, number, number][] = [];
    for (let i = 0; i < evs.length; i++) {
      const e = evs[i], d = d0 - e.at;
      if (d < 0) continue;
      if (e.nod && d < e.nod[1]) { const v = at(nodK(e.nod[0]), IN_OUT(d / e.nod[1])); nodR += v[0]; nodY += v[1]; }
      if (e.glance && d < 1300) {
        glR += at([[0, [0]], [0.25, [e.glance * 4]], [0.7, [e.glance * 4]], [1, [0]]], IN_OUT(d / 1300))[0];
        glX += d / 1300 >= 0.15 && d / 1300 < 0.7 ? e.glance * 4 : 0;
      }
      if (e.face && d < e.face[1] && this.k('h', '', e.face[0]) && this.k('e', '', e.face[0])) face = e.face[0];
      if (e.pose && d < e.pose[1] + POP_MS && this.k('b', e.pose[0], '')) {
        // In: the pose pops on with a squash; out: back to rest with a smaller one.
        if (d < e.pose[1]) pose = e.pose[0];
        const q = d < POP_MS ? d / POP_MS : d >= e.pose[1] ? (d - e.pose[1]) / POP_MS : 1;
        if (q < 1) { const [x, y] = at(POPK, q, EASE); const m = d >= e.pose[1] ? 0.5 : 1; psx *= 1 + (x - 1) * m; psy *= 1 + (y - 1) * m; }
      }
      if (e.hops && d < e.hops[0] * e.hops[2]) {
        const n = Math.floor(d / e.hops[2]), hp = (d - n * e.hops[2]) / e.hops[2], s = e.hops[1] / 10, sq = Math.min(1, 0.45 + s * 0.55);
        const [y, sx, sy] = at(HOPK, HOP(hp));
        hopY += y * s; hsx *= 1 + (sx - 1) * sq; hsy *= 1 + (sy - 1) * sq; shK *= 1 + (at(HOP_SH, hp)[0] - 1) * Math.min(1, s);
      }
      if (e.lean && d < e.lean[1]) lean += at([[0, [0]], [0.25, [e.lean[0]]], [0.75, [e.lean[0]]], [1, [0]]], IN_OUT(d / e.lean[1]))[0];
      if (e.up && d < e.up) up = Math.max(up, at([[0, [0]], [0.2, [1]], [0.8, [1]], [1, [0]]], IN_OUT(d / e.up))[0]);
      if (e.wave && d < e.wave && this.k('b', 'wave', '') && this.k('a', 'wave', '') !== undefined) { wave = d; pose = 'wave'; face = this.k('h', '', 'happy') ? 'happy' : face; }
      if (e.spark && d < SPARK_MS) sparks.push([e.spark, d / SPARK_MS, e.at + i]);
    }
    ctx.setTransform(k, 0, 0, k, -VB.x * k, -VB.y * k);
    // The ground shadow (it breathes with the body, and shrinks while the person is up in a hop).
    const [ssx, ssy, sa] = still ? [1, 1, 0.16] : at(SHADOW, (t % 3200) / 3200, IN_OUT);
    ctx.save();
    ctx.translate(100, 247.8); ctx.scale(ssx * shK, ssy * shK);
    ctx.beginPath(); ctx.ellipse(0, 0, this.kid ? 46 : 56, 5.2, 0, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(0,0,0,${sa})`; ctx.fill();
    ctx.restore();
    // The mover (hops, a pose's pop, a lean) and the breathing, all about the feet.
    ctx.save();
    ctx.translate(100, 250);
    if (lean) ctx.rotate((lean * Math.PI) / 180);
    if (hopY || hsx !== 1 || hsy !== 1) { ctx.translate(0, hopY); ctx.scale(hsx, hsy); }
    if (psx !== 1 || psy !== 1) ctx.scale(psx, psy);
    if (!still) { const [y, sx, sy] = at(BOB, (t % (this.quiet ? 6000 : 3200)) / (this.quiet ? 6000 : 3200), IN_OUT); ctx.translate(0, y); ctx.scale(sx, sy); }
    ctx.translate(-100, -250);
    this.part(this.k('b', pose, '') as Part | null);
    // The head: its sway, then nods, glances and a look up, about the neck.
    const hy = this.kid ? 147.2 : 125;
    ctx.save();
    ctx.translate(100, hy);
    if (this.quiet) ctx.translate(0, 3.1);
    else if (!still) { const [r, y] = at(SWAY, (t % 7400) / 7400, IN_OUT); ctx.translate(0, y); ctx.rotate((r * Math.PI) / 180); }
    if (nodR || nodY || glR) { ctx.translate(0, nodY); ctx.rotate(((nodR + glR) * Math.PI) / 180); }
    if (up) ctx.translate(0, -2.5 * up);
    ctx.translate(-100, -hy);
    this.part(this.k('h', '', face) as Part);
    const e = this.k('e', '', face) as EyesPart | undefined;
    if (e) {
      const bl = still || !e.blink ? 1 : at(BLINK, (t % 8400) / 8400, EASE)[0];
      ctx.save();
      if (glX) ctx.translate(glX * e.s[0], 0);
      if (bl !== 1) { ctx.translate(e.c[0], e.c[1]); ctx.scale(1, bl); ctx.translate(-e.c[0], -e.c[1]); }
      if (e.whole) this.part(e.whole);
      else {
        // Looking up lifts the pupils; otherwise they look round.
        const [dx, dy] = still || this.quiet ? [0, 0] : up ? [0, -3 * Math.round(up * 4) / 4] : at(DART, (t % 11600) / 11600);
        const m = this.eyesAt(e, face, dx, dy);
        if (m) ctx.drawImage(m.c, m.x, m.y, m.w, m.h);
      }
      ctx.restore();
    }
    // Nose, mouth and brows over the eyes, as the figure draws them (a happy face's raised cheeks stay under the nose).
    this.part(this.k('o', '', face) as Part | null);
    ctx.restore();
    if (wave >= 0) {
      this.part(this.k('u', 'wave', '') as Part | null);
      const a = this.k('a', 'wave', '') as ArmPart | null;
      if (a) {
        // As the drawn wave: −14° to 12° and back, half a second each way.
        const n = wave / 500, q = IN_OUT(n % 1), ang = Math.floor(n) % 2 ? 12 - 26 * q : -14 + 26 * q;
        ctx.save(); ctx.translate(a.o[0], a.o[1]); ctx.rotate((ang * Math.PI) / 180); ctx.translate(-a.o[0], -a.o[1]);
        this.part(a); ctx.restore();
      }
    } else this.part(this.k('f', pose, '') as Part | null);
    ctx.restore();
    // Bursts round the head: sparkles fly out and fall a little, hearts and motes of light float up; each pops in
    // (a little larger, then settles) and fades away.
    for (const [[kind, n], p, seed] of sparks) {
      const cy = (this.kid ? 104 : 76) + hopY, ease = 1 - (1 - p) ** 2.6;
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
    return true;
  }
}

/** A message to the player: from the page, or (`pieces`) from the drawing worker. */
export type Msg =
  | { t: 'add'; id: number; canvas: OffscreenCanvas | HTMLCanvasElement; px: number; code: string; plan: string; kid: boolean; offset: number; still: boolean }
  | { t: 'pieces'; list: { key: string; p: Piece['p'] }[] }
  | { t: 'show'; ids: number[] }
  | { t: 'tap'; id: number }
  | { t: 'quiet'; on: boolean }
  | { t: 'run'; on: boolean }
  | { t: 'drop'; id: number }
  | { t: 'stat' }
  | { t: 'load'; n: number };
/** The player's own frame times since the last `stat` (the smoothness meter, benches). */
export interface Stat { frames: number; slow: number; worst: number; ms: number }
/** What the player tells the page: its frame times, and that a person's first picture is on their canvas. */
export type Out = { t: 'stat'; s: Stat } | { t: 'in'; id: number };
/** A request to the drawing worker (folkDraw.ts `pieces()`); `base` = a resting look, drawn before the rest. */
export interface Req { code: string; pose: string; face: string; want: string; px: number; base: boolean }
/** The player: people by id, the pieces they share, a frame loop that runs only while one is on screen. It asks
 *  `build` for the pieces each person needs, and they come back as a `pieces` message. */
export function player(later: (f: (t: number) => void) => unknown, report: (o: Out) => void, build: (r: Req) => void) {
  const pieces = new Map<string, Piece['p']>();
  const asked = new Set<string>();
  const folk = new Map<number, { f: Folk; still: boolean; drawn: boolean; in: boolean }>();
  let shown = new Set<number>(), running = true, busy = false, quiet = false;
  let last = 0, st: Stat = { frames: 0, slow: 0, worst: 0, ms: 0 };
  /** Benches: each frame drawn `rep` times over, as a phone that many times slower would take. */
  let rep = 1;
  const frame = (now: number) => {
    busy = false;
    if (last) { const d = now - last; st.frames++; st.ms += d; if (d > 20) st.slow++; if (d > st.worst) st.worst = d; }
    let more = false;
    for (const id of shown) {
      const x = folk.get(id);
      if (!x) continue;
      let ok: boolean;
      if (x.still) { if (!x.drawn) x.drawn = x.f.draw(now, true); ok = x.drawn; if (!ok) more = true; }
      else { ok = x.f.draw(now); for (let i = 1; i < rep; i++) x.f.draw(now); more = true; }
      if (ok && !x.in) { x.in = true; report({ t: 'in', id }); }
    }
    if (more && running) { busy = true; last = now; later(frame); } else last = 0;
  };
  const go = () => { if (!busy && running && shown.size) { busy = true; later(frame); } };
  const ask = (code: string, plan: Plan, px: number, still: boolean) => needs(plan).slice(0, still ? 1 : undefined).forEach(([pose, face, which], i) => {
    const want = [...which].filter((k) => !asked.has(key(code, k, pose, face, px))).join('');
    if (!want) return;
    for (const k of want) asked.add(key(code, k, pose, face, px));
    build({ code, pose, face, want, px, base: i === 0 });
  });
  return (d: Msg) => {
    if (d.t === 'add') {
      const plan = PLANS[d.plan] ?? PLANS.tasbih;
      const f = new Folk(d.canvas, d.px, d.code, plan, d.kid, d.offset, (k) => pieces.get(k), performance.now());
      f.quiet = quiet;
      folk.set(d.id, { f, still: d.still, drawn: false, in: false });
      ask(d.code, plan, d.px, d.still);
    } else if (d.t === 'pieces') {
      for (const x of d.list) pieces.set(x.key, x.p);
      for (const x of folk.values()) x.drawn = false;
    } else if (d.t === 'show') shown = new Set(d.ids);
    else if (d.t === 'tap') folk.get(d.id)?.f.tap(performance.now());
    else if (d.t === 'quiet') { quiet = d.on; for (const x of folk.values()) { x.f.quiet = d.on; x.drawn = false; } }
    else if (d.t === 'run') running = d.on;
    else if (d.t === 'stat') { report({ t: 'stat', s: st }); st = { frames: 0, slow: 0, worst: 0, ms: 0 }; }
    else if (d.t === 'load') rep = Math.max(1, Math.min(20, d.n | 0));
    else { folk.delete(d.id); shown.delete(d.id); }
    go();
  };
}
