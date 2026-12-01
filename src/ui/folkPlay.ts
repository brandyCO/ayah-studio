// Our own character player, the moving side (owner 2026-12-01: "why can't we have our own player"). It runs in a worker
// (folkWorker.ts) on a canvas of its own, so a busy page never makes a character stutter, and on the page only where a
// browser cannot hand a canvas to a worker. It is given a character's parts as pictures drawn once from its vector
// shapes at the screen's exact size (folkDraw.ts, in the drawing worker folkBuild.ts) and moves them the way the live character's layers move (actor.ts
// `layer()`, figure.css): breathing, the head's sway, the shadow, blinks, the eyes looking round, nods, a glance, a wave
// and a hop when tapped — the same keyframes, timed from the clock. No DOM here: it works in a worker.

/** The player's box in the drawing's units: the character's 200 × 262 box with room round it for raised arms. */
export const VB = { x: -45, y: -32, w: 290, h: 308 } as const;
/** A part's picture: a bitmap (made in the drawing worker), or a canvas where it was drawn on the page. */
export type Img = ImageBitmap | OffscreenCanvas | HTMLCanvasElement;
export interface Part { bm: Img; x: number; y: number; w: number; h: number }
export interface EyesPart { whole?: Part; white?: Part; pupil?: Part; lid?: Part; blink: boolean; c: [number, number]; s: [number, number] }
export interface ArmPart extends Part { o: [number, number] }
export type Piece = { k: 'b' | 'f' | 'u' | 'o'; p: Part | null } | { k: 'h'; p: Part } | { k: 'e'; p: EyesPart } | { k: 'a'; p: ArmPart | null };

/** What a person does through a loop of `LOOP` ms, besides breathing, blinking and looking round. Calm: one or two
 *  things in 12 s, a different moment for each person so a screen never moves together. */
export interface Ev { at: number; nod?: [number, number]; glance?: number; wave?: number; face?: [string, number] }
export interface Plan { face: string; pose: string; ev: Ev[] }
export const LOOP = 12000;
export const PLANS: Record<string, Plan> = {
  read: { face: 'read', pose: '', ev: [{ at: 2500, nod: [5, 620] }, { at: 7600, nod: [5, 620] }] },
  read1: { face: 'read', pose: '', ev: [{ at: 1800, nod: [5, 620] }, { at: 7200, nod: [5, 620] }] },
  read2: { face: 'read', pose: '', ev: [{ at: 4600, nod: [5, 620] }, { at: 10000, nod: [5, 620] }] },
  tasbih: { face: '', pose: '', ev: [{ at: 3000, nod: [6, 560] }, { at: 8600, nod: [6, 560] }] },
  look: { face: '', pose: '', ev: [{ at: 2200, glance: 1 }, { at: 7400, glance: -1 }] },
  dua: { face: 'dua', pose: '', ev: [{ at: 1500, nod: [4, 1000] }, { at: 7000, nod: [4, 1000] }] },
  wave: { face: '', pose: '', ev: [{ at: 2000, wave: 1800, nod: [3, 560] }] },
  salam: { face: '', pose: 'salam', ev: [{ at: 2000, nod: [9, 1100], face: ['peace', 1500] }, { at: 8000, nod: [9, 1100], face: ['peace', 1500] }] },
};
/** The pieces a plan needs, as [pose, face, which] (b body, f held in front, h head, e eyes, o what the face draws over
 *  the eyes — nose, mouth, brows — u raised arm, a waving arm). */
export function needs(plan: Plan): [string, string, string][] {
  const out: [string, string, string][] = [[plan.pose, plan.face, 'bfheo']];
  const faces = new Set<string>(['happy']);
  for (const e of plan.ev) { if (e.face) faces.add(e.face[0]); if (e.wave) out.push(['wave', '', 'bua']); }
  faces.delete(plan.face);
  for (const f of faces) out.push(['', f, 'heo']);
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
const HOPK: K[] = [[0, [0, 1, 1]], [0.16, [4, 1.08, 0.9]], [0.42, [-10, 0.94, 1.08], HOP_UP], [0.72, [2, 1.12, 0.86]], [0.86, [-3, 0.98, 1.03]], [1, [0, 1, 1]]];
const HOP_SH: K[] = [[0, [1]], [0.16, [1.06]], [0.42, [0.5]], [0.72, [1.1]], [1, [1]]];
const HOP_MS = 520;

const mk = (w: number, h: number): OffscreenCanvas | HTMLCanvasElement => {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
};

/** One person on one canvas. `get` finds a piece by key (shared by every person drawn by this player). */
export class Folk {
  private ctx: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D;
  private t0: number;
  private eyeCache = new Map<string, { c: Img; x: number; y: number; w: number; h: number }>();
  private hopAt = -1e9;
  private happyTill = -1e9;
  quiet = false;
  constructor(private canvas: OffscreenCanvas | HTMLCanvasElement, private px: number, private code: string, private plan: Plan,
    private kid: boolean, offset: number, private get: (k: string) => Piece['p'] | undefined, now: number) {
    this.ctx = canvas.getContext('2d') as OffscreenCanvasRenderingContext2D;
    this.t0 = now - offset;
  }
  tap(now: number) { this.hopAt = now; this.happyTill = now + 1300; }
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
    // What the plan is doing now.
    let face = this.plan.face, pose = this.plan.pose, nodR = 0, nodY = 0, glR = 0, glX = 0, wave = -1;
    if (!still && !this.quiet) for (const e of this.plan.ev) {
      const d = lt - e.at;
      if (e.nod && d >= 0 && d < e.nod[1]) { const v = at(nodK(e.nod[0]), IN_OUT(d / e.nod[1])); nodR += v[0]; nodY += v[1]; }
      if (e.glance && d >= 0 && d < 1300) {
        glR += at([[0, [0]], [0.25, [e.glance * 4]], [0.7, [e.glance * 4]], [1, [0]]], IN_OUT(d / 1300))[0];
        glX += d / 1300 >= 0.15 && d / 1300 < 0.7 ? e.glance * 4 : 0;
      }
      if (e.face && d >= 0 && d < e.face[1]) face = e.face[0];
      if (e.wave && d >= 0 && d < e.wave && this.k('b', 'wave', '') && this.k('a', 'wave', '') !== undefined) { wave = d; pose = 'wave'; face = 'happy'; }
    }
    if (now < this.happyTill && this.k('h', '', 'happy') && this.k('e', '', 'happy')) face = 'happy';
    ctx.setTransform(k, 0, 0, k, -VB.x * k, -VB.y * k);
    // The ground shadow (it breathes with the body, and shrinks while the person is up in a hop).
    const hp = (now - this.hopAt) / HOP_MS, hopping = !still && hp >= 0 && hp < 1;
    const [ssx, ssy, sa] = still ? [1, 1, 0.16] : at(SHADOW, (t % 3200) / 3200, IN_OUT);
    const hs = hopping ? at(HOP_SH, hp)[0] : 1;
    ctx.save();
    ctx.translate(100, 247.8); ctx.scale(ssx * hs, ssy * hs);
    ctx.beginPath(); ctx.ellipse(0, 0, this.kid ? 46 : 56, 5.2, 0, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(0,0,0,${sa})`; ctx.fill();
    ctx.restore();
    // The mover (a hop) and the breathing, both about the feet.
    ctx.translate(100, 250);
    if (hopping) { const [y, sx, sy] = at(HOPK, HOP(hp)); ctx.translate(0, y); ctx.scale(sx, sy); }
    if (!still) { const [y, sx, sy] = at(BOB, (t % (this.quiet ? 6000 : 3200)) / (this.quiet ? 6000 : 3200), IN_OUT); ctx.translate(0, y); ctx.scale(sx, sy); }
    ctx.translate(-100, -250);
    this.part(this.k('b', pose, '') as Part | null);
    // The head: its sway, then nods and glances, about the neck.
    const hy = this.kid ? 147.2 : 125;
    ctx.save();
    ctx.translate(100, hy);
    if (this.quiet) ctx.translate(0, 3.1);
    else if (!still) { const [r, y] = at(SWAY, (t % 7400) / 7400, IN_OUT); ctx.translate(0, y); ctx.rotate((r * Math.PI) / 180); }
    if (nodR || nodY || glR) { ctx.translate(0, nodY); ctx.rotate(((nodR + glR) * Math.PI) / 180); }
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
        const [dx, dy] = still || this.quiet ? [0, 0] : at(DART, (t % 11600) / 11600);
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
