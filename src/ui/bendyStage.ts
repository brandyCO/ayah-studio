// One bendy character on its own canvas (owner pick 2026-12-01, "Ours: bold moments, calm everyday"): the user's own
// character (or a friend's) moved like rubber by the bendy player (bendy.ts) instead of stacked drawings. It lives in the
// character player (folkPlay.ts `player()`, in a worker where the browser allows), so a busy screen never makes it stutter
// and the page does nothing for it but say what it should do (actor.ts `bendyActor()`).
// - At rest it breathes, sways a little from the feet up, blinks and looks round; what it holds stays in its hands.
// - A feeling (figure.ts POSES, the sheet he approved) is reached with rubber arms from the shoulders, the body bending and
//   squashing on springs under it and the head following a beat late.
// - Bold (a chest, a level, a new league): the hop and the cheer posed like an animator's keys (bendy.ts `POSED`), the
//   head stretching, the eyes popping, the hands smearing. Calm everywhere else.
import { Bendy, FEELS, GESTURES, POSED, W0, type BendyRig, type Feel, type Want } from './bendy';
import { MOVES } from './stageMoves';
import { SCRIPTS, type Keys } from './feelings';
import type { EyesPart, Part, Piece, Req } from './folkPlay';

/** What the page knows about a character (figure.ts `bendyData`), sent once. */
export interface BendyInfo {
  rig: BendyRig & { skinD?: string };
  poses: Record<string, ({ H: number[]; E: number[] | null; hand: string; front: boolean } | null)[]>;
  hold: 'none' | 'one' | 'two';
  sit: boolean;
  /** Each feeling's face (figure.ts POSE_FACE). */
  faces: Record<string, string>;
}
import type { Region } from './bendyBox';
export type { Region } from './bendyBox';

const pk = (code: string, k: string, pose: string, face: string, px: number) =>
  `${code}|${k}|${k === 'h' || k === 'e' || k === 'o' ? face : pose}|${px.toFixed(4)}`;
const RET = 0.42;
const sgn = (i: number) => (i ? 1 : -1);
const step = (keys: Keys | undefined, t: number) => { let v = 0; if (keys) for (const [kt, kv] of keys) if (t >= kt) v = kv; return v; };
const ss = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const seg = (t: number, a: number, b: number) => ss((t - a) / (b - a));
// The pupils look round now and then, jumping there and back as eyes do (as the folk player's people).
const DART: [number, number, number][] = [[0, 0, 0], [0.21, -4.5, 0], [0.33, 0, 0], [0.58, 4, -2.5], [0.66, 4.5, 0], [0.78, 0, 0], [0.92, -3, 1.5], [0.97, 0, 0]];

/** Something for a character to do: `g` the gesture, `ms` how long, `k` how big (a hop), `dir` which way, `e` its energy. */
/** `v`: which version of a big move (stageMoves.ts, 0–2); `p`: the drawn pose its ending makes (a personality's own
 *  move, feelings.ts SCRIPTS pose). */
export interface Cmd { g: string; ms?: number; k?: number; dir?: number; e?: number; v?: number; p?: string; a?: number }

export class BendyStage {
  private ctx: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D;
  private b: Bendy | null = null;
  private t = 0;
  private last = 0;
  private cur: { g: string; t0: number; d: number; k: number; dir: number; e: number; v: number; p: string; a?: number } | null = null;
  private faceO: { xp: string; until: number } | null = null;
  private holds = new Set<string>();
  quiet = false;
  /** The face it wears at rest (the user's own character: its personality's, data/persona.ts REST_FACE). */
  restF = '';
  private wanted = new Set<string>();
  /** Drawn once while still (reduced motion), then left alone. */
  constructor(private canvas: OffscreenCanvas | HTMLCanvasElement, private px: number, private code: string, private info: BendyInfo,
    private bold: boolean, private feel: Feel, private e: number, private box: Region, private get: (k: string) => Piece['p'] | undefined,
    private ask: (r: Req) => void, phase: number) {
    this.ctx = canvas.getContext('2d') as OffscreenCanvasRenderingContext2D;
    this.t = phase;
    this.begin();
  }
  /** The resting look first, then the body the arms act on, then the faces most moments wear. */
  private begin() {
    const { code, px, info } = this;
    this.ask({ code, pose: '', face: '', want: 'bfheo', px, base: true });
    if (info.hold !== 'two') this.ask({ code, pose: info.hold === 'one' ? 'one' : 'wave', face: '', want: 'b', px, base: false });
    this.wanted.clear();
    for (const f of this.bold ? ['happy', 'laugh', 'wow'] : ['happy']) this.faceOf(f);
  }
  /** A new size on screen: the canvas and its parts drawn again at the new size. */
  resize(px: number, w: number, h: number) {
    this.canvas.width = w; this.canvas.height = h;
    this.px = px; this.b = null; this.last = 0;
    this.begin();
  }
  private k(k: string, pose: string, face: string) { return this.get(pk(this.code, k, pose, face, this.px)); }
  /** The face if its pictures are here (asked for the first time it is wanted), else the resting one. */
  private faceOf(f: string): string {
    if (!f) return '';
    if (this.k('h', '', f)) return f;
    if (!this.wanted.has(f)) { this.wanted.add(f); this.ask({ code: this.code, pose: '', face: f, want: 'heo', px: this.px, base: false }); }
    return '';
  }
  private ready() { return this.k('b', '', '') !== undefined && !!this.k('h', '', '') && this.k('e', '', '') !== undefined; }
  private make() {
    const I = this.info, act = I.hold === 'one' ? 'one' : 'wave', k = (a: string, b: string, c: string) => this.k(a, b, c);
    // Read at each frame: the armless body is drawn after the resting look and may come a moment later.
    const look = {
      get body() { return I.hold === 'two' ? null : (k('b', act, '') as Part | null | undefined) ?? null; },
      rest: (this.k('b', '', '') as Part | null) ?? null, fore: (this.k('f', '', '') as Part | null) ?? null,
      head: (f: string) => (this.k('h', '', f) as Part | undefined) ?? null,
      eyes: (f: string) => (this.k('e', '', f) as EyesPart | undefined) ?? null,
      over: (f: string) => (this.k('o', '', f) as Part | undefined) ?? null,
    };
    const free = I.hold === 'two' ? [false, false] : I.hold === 'one' ? [true, false] : [true, true];
    this.b = new Bendy(I.rig, look, this.px, this.feel, 250, this.bold, { free, phase: this.t });
  }
  /** Something to do: a feeling, a hop, a wave, a lean, a nod, a glance (from the page). */
  play(c: Cmd, now: number) {
    const s = SCRIPTS[c.g as keyof typeof SCRIPTS];
    const d = c.ms ? c.ms / 1000 : s ? s.dur : 1;
    this.cur = { g: c.g, t0: now, d, k: c.k ?? 0.5, dir: c.dir ?? 1, e: c.e ?? this.e, v: c.v ?? 0, p: c.p ?? '', a: c.a };
    // The faces it will wear, asked for now so they are here when it gets there.
    if (s?.pose) this.faceOf(this.info.faces[s.pose] ?? '');
    if (c.g === 'boldhop' || c.g === 'boldcheer' || MOVES[c.g]) { this.faceOf('laugh'); this.faceOf('wow'); this.faceOf('happy'); }
    if (c.g === 'power') { this.faceOf('calm'); this.faceOf('dua'); }
    if (MOVES[c.g] && c.p) this.faceOf(this.info.faces[c.p] ?? '');
  }
  face(xp: string | null, ms: number, now: number) {
    this.faceO = xp ? { xp, until: ms > 0 ? now + ms : Infinity } : null;
    if (xp) this.faceOf(xp);
  }
  hold(c: string, on: boolean) { if (on) this.holds.add(c); else this.holds.delete(c); }

  /** The moment's wants: the gesture playing, or the resting breath and sway. */
  private want(now: number): Want {
    const c = this.cur, I = this.info;
    if (c) {
      const t = (now - c.t0) / 1000;
      if (t >= c.d) this.cur = null;
      else return this.gesture(c.g, t, c.d, c.k, c.dir, c.e, c.v, c.p, c.a);
    }
    const w = this.idle();
    if (this.holds.has('cheer')) this.pose(w, 'cheer', 1, 1);
    else if (this.holds.has('waving')) { const g = GESTURES.wave(1.2 + (this.t % 1.3), 9, I.rig, this.t); w.hands = this.side(g.hands); w.open = this.side(g.open) as boolean[]; w.bend += g.bend * 0.6; }
    return w;
  }
  private idle(): Want {
    const w = W0(), T = this.t, slow = this.quiet || this.holds.has('sleepy');
    const B = slow ? 6 : 3.2, amp = this.bold ? 1 : 0.8;
    w.sq = 1 + 0.016 * amp * Math.sin((T * Math.PI * 2) / B);
    w.bulge = 0.022 * amp * Math.sin((T * Math.PI * 2) / B);
    if (!slow) { w.bend = 2 * amp * Math.sin((T * Math.PI * 2) / 4.6); w.tilt = -1.6 * Math.sin((T * Math.PI * 2) / 7.4 + 0.8); }
    if (this.quiet) w.dip = 2.6;
    return w;
  }
  /** A free hand's want moved to the free side (held in the right hand: the left one plays it, mirrored). */
  private side<T>(a: (T | null)[]): (T | null)[] {
    if (this.info.hold !== 'one') return a;
    const r = a[1] ?? a[0];
    if (r && Array.isArray(r) && a[1]) return [[-(r as unknown as number[])[0], (r as unknown as number[])[1]] as unknown as T, null];
    return [r, null];
  }
  /** A drawn pose's arms on `w` (`q` how far: 1 there, 0 at rest; `sh` 1 once the hand has arrived and takes its shape). */
  private pose(w: Want, name: string, q: number, sh: number) {
    const P = this.info.poses[name];
    if (!P || q <= 0) return;
    w.at = P.map((a) => a?.H ?? null); w.el = P.map((a) => a?.E ?? null);
    w.shape = P.map((a) => (a ? (sh >= 1 ? a.hand : 'fist') : null));
    w.arm = 2.3;
  }
  private gesture(g: string, t: number, d: number, k: number, dir: number, e: number, v = 0, p = '', a?: number): Want {
    const I = this.info, R = I.rig;
    const mv = MOVES[g];
    if (mv) {
      const w = mv(t, d, R, this.t, k, { v, p: I.poses[p] ? p : '', a });
      w.hands = this.side(w.hands); w.open = this.side(w.open) as boolean[];
      // A personality's own pose at the end of the move: its drawn arms and its face.
      if (w.pose) { const [name, q, sh] = w.pose; this.pose(w, name, q, sh); if (!w.face && q > 0) w.face = I.faces[name] ?? ''; }
      return w;
    }
    if (g === 'boldhop') { const w = POSED.hop(t, d, R, this.t); w.hands = this.side(w.hands); w.open = this.side(w.open) as boolean[]; return w; }
    if (g === 'boldcheer') { const w = POSED.cheer(t, d, R, this.t); w.hands = this.side(w.hands); w.open = this.side(w.open) as boolean[]; return w; }
    if (g === 'hop') {
      // A small calm hop: a dip, up (no arms), a soft landing that wobbles out.
      const w = W0(), h = 6 + 14 * k, up = 0.18 * d, land = 0.7 * d;
      if (t < up) { w.sq = 0.92; w.bulge = 0.06; }
      else if (t < land) { const a = (t - up) / (land - up); w.lift = h * 4 * a * (1 - a); w.sq = 1.05; w.snap = 1.6; }
      else { w.sq = t < land + 0.08 ? 0.93 : 1; w.bulge = t < land + 0.08 ? 0.05 : 0; w.wob = 0.7; }
      w.face = 'happy';
      return w;
    }
    if (g === 'wave') {
      const w = GESTURES.wave(t, d, R, this.t);
      w.hands = this.side(w.hands); w.open = this.side(w.open) as boolean[];
      w.bend *= 0.7; w.tilt *= 0.7; w.face = 'happy';
      return w;
    }
    if (g === 'lean') {
      const w = W0(), on = seg(t, 0, 0.25 * d) * (1 - seg(t, 0.7 * d, d));
      w.bend = dir * 11 * on; w.tilt = dir * 5 * on; w.sq = 1 - 0.02 * on; w.face = 'wow';
      return w;
    }
    if (g === 'sink') {
      const w = W0(), on = seg(t, 0, 0.35 * d) * (1 - seg(t, 0.65 * d, d));
      w.sq = 1 - 0.05 * on; w.bulge = 0.04 * on; w.dip = 4 * on; w.tilt = -4 * on; w.face = 'calm';
      return w;
    }
    if (g === 'nod') {
      const w = W0(), a = this.idle();
      w.sq = a.sq; w.bulge = a.bulge;
      w.dip = t < 0.2 * d ? 3.2 : t < 0.45 * d ? -0.8 : 0; w.tilt = t < 0.2 * d ? -2 : 0;
      return w;
    }
    if (g === 'glance') {
      const w = this.idle(), on = t > 0.15 * d && t < 0.7 * d;
      w.tilt = dir * 4 * (on ? 1 : 0); w.bend += dir * 2 * (on ? 1 : 0);
      return w;
    }
    // A feeling: its script's body keys (the same as the drawn rig plays), its drawn pose's arms, its face; plus the body
    // bending into the head's tilt (the curve the drawn rig cannot make).
    const s = SCRIPTS[g as keyof typeof SCRIPTS];
    const w = W0();
    if (!s) return w;
    const tilt = step(s.keys.tilt, t) * e;
    w.sq = 1 + step(s.keys.sq, t) * e * (this.bold ? 1.4 : 1.15);
    w.lift = step(s.keys.lift, t) * e * (this.bold ? 1.3 : 1);
    w.dip = step(s.keys.dip, t) * e;
    w.tilt = -tilt; w.bend = -tilt * (this.bold ? 1.3 : 0.9); w.bulge = Math.max(0, 1 - w.sq) * 0.9;
    w.snap = 1.3;
    if (s.wave) {
      const v = GESTURES.wave(t, d, R, this.t);
      w.hands = this.side(v.hands); w.open = this.side(v.open) as boolean[]; w.bend += v.bend * 0.6;
      w.face = t < d - 0.3 ? 'happy' : '';
      return w;
    }
    if (s.pose) {
      const going = t < d - RET;
      if (going) this.pose(w, s.pose, 1, t > 0.2 ? 1 : 0);
      w.face = going ? I.faces[s.pose] ?? '' : '';
    }
    return w;
  }

  /** Draws the moment; false until its pictures are here. `still`: one resting frame (reduced motion). `again`: the same
   *  frame drawn once more (benches standing in for a slower phone). */
  draw(now: number, still = false, again = false): boolean {
    if (!this.b) { if (!this.ready()) return false; this.make(); }
    const b = this.b!;
    if (again) { this.paint(b); return true; }
    const dt = this.last ? Math.min(0.05, Math.max(0, (now - this.last) / 1000)) : 1 / 60;
    this.last = now;
    if (!still) this.t += dt;
    const w = still ? W0() : this.want(now);
    // The face: the gesture's, else one asked for (held, or for a while), else the resting one; only once its pictures are in.
    if (this.faceO && now > this.faceO.until) this.faceO = null;
    const hf = this.holds.has('cheer') || this.holds.has('waving') ? 'happy' : this.holds.has('sleepy') ? 'sleepy' : this.quiet ? 'calm' : '';
    w.face = this.faceOf(w.face || this.faceO?.xp || hf || this.restF);
    // The pupils dart round at rest (not while listening, dozing or acting).
    let look = [0, 0];
    if (!still && !this.cur && !this.quiet && !this.holds.has('sleepy') && !this.faceO) {
      const p = (this.t % 11.6) / 11.6;
      for (const [at, x, y] of DART) if (p >= at) look = [x, y];
    } else if (this.cur && w.look) look = w.look;
    else if (this.cur?.g === 'glance') { const t = (now - this.cur.t0) / 1000, d = this.cur.d; if (t > 0.15 * d && t < 0.7 * d) look = [4 * this.cur.dir, 0]; }
    b.look = look;
    if (still) for (let i = 0; i < 30; i++) b.step(1 / 60, w); else b.step(dt, w);
    this.paint(b);
    return true;
  }
  private paint(b: Bendy) {
    const { ctx, px, box } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.setTransform(px, 0, 0, px, -box[0] * px, -box[1] * px);
    b.draw(ctx);
  }
}
export { FEELS };
