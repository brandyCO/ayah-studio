// The bendy player (owner 2026-12-01: "like Duolingo, where the character becomes so bendy in a unique way, instead of
// just moving a stiff character"). The character is drawn on a canvas from its pieces (folkDraw: the body with its arms
// taken off, the head, the eyes, what lies over them) and moved like rubber, not like a puppet:
// - the body bends along a curve (its feet stay planted), squashes and stretches keeping its volume, and bulges in
//   the middle when it squashes;
// - the head rides the top of that curve, turned with it, and lags behind on a spring (it jiggles when the body stops);
// - the arms are soft hoses from the shoulders to the hands: each hand chases its target on a spring and the arm bows
//   behind it as it moves (drag), bending more when the hand comes near the shoulder;
// - every channel is a spring, so anticipation, overshoot and follow-through come out of the motion itself.
// Pure canvas 2D, so it can run in the folk player's worker. One clock: `step(dt)` moves the springs, `draw()` draws.
import type { EyesPart, Img, Part } from './folkPlay';

export interface BendyRig {
  kid: boolean; sh: number[][]; rest: number[][]; len: number; sleeve: string; shade: string; skin: string;
  w: number; ws: number; r: number; u2b: [number, number, number, number, number, number]; cape: string | null; mount: 'horse' | 'camel' | null;
  /** The face (the head's capsule, whatever is worn on it): its middle and half its size, in box units. */
  face: number[];
}
export interface BendyLook { body: Part | null; head: (face: string) => Part | null; eyes: (face: string) => EyesPart | null; over: (face: string) => Part | null }
/** How a personality moves (owner's four): softer or snappier springs, bigger or smaller bends. */
export interface Feel { k: number; damp: number; bend: number; arms: number; head: number }
export const FEELS: Record<string, Feel> = {
  calm: { k: 0.8, damp: 1.25, bend: 0.75, arms: 0.85, head: 0.8 },
  cheerful: { k: 1.1, damp: 0.8, bend: 1.15, arms: 1.15, head: 1.2 },
  thoughtful: { k: 0.9, damp: 1.1, bend: 0.9, arms: 0.9, head: 1 },
  playful: { k: 1.2, damp: 0.7, bend: 1.3, arms: 1.25, head: 1.3 },
};

class Spring {
  v = 0;
  constructor(public x: number, public k: number, public c: number) {}
  step(target: number, dt: number) { this.v += (this.k * (target - this.x) - this.c * this.v) * dt; this.x += this.v * dt; }
}

/** What a gesture asks of the body at a moment: targets for the springs (relative to rest), the face, how the hands go. */
export interface Want {
  lift: number; sq: number; bulge: number; bend: number; hip: number; tilt: number; face: string;
  /** Each hand's target from its shoulder, in arm lengths (1 = the arm straight), or null for its rest. */
  hands: (number[] | null)[];
  /** A hand's shape: a fist, or open with its fingers spread (a wave). */
  open: boolean[];
  /** Snappy springs this moment (a launch, a landing): the body's stiffness times this; `arm` the hands'. */
  snap: number; arm: number;
}
/** `t` seconds into a gesture lasting `d`; `T` the clock (a rider's gestures keep time with the gait). */
export type Gesture = (t: number, d: number, rig: BendyRig, T: number) => Want;

const W0 = (): Want => ({ lift: 0, sq: 1, bulge: 0, bend: 0, hip: 0, tilt: 0, face: '', hands: [null, null], open: [false, false], snap: 1, arm: 1 });
const ss = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const seg = (t: number, a: number, b: number) => ss((t - a) / (b - a));

/** The gestures, `t` seconds into one lasting `d` seconds. */
export const GESTURES: Record<string, Gesture> = {
  idle: (t) => { const w = W0(); w.sq = 1 + 0.018 * Math.sin(t * Math.PI * 2 / 3.2); w.bulge = 0.025 * Math.sin(t * Math.PI * 2 / 3.2); w.bend = 2.4 * Math.sin(t * Math.PI * 2 / 4.6); return w; },
  // A hop of joy: down into a squash, a stretch up and away, arms flung up, a squash on landing that wobbles out.
  hop: (t, _d, R) => {
    const w = W0(); w.face = 'laugh';
    const up = 0.3, top = 0.5, land = 0.68;
    if (t < up) { w.sq = 0.8; w.bulge = 0.16; w.tilt = 6; w.hands = R.sh.map((_, i) => [(i ? 1 : -1) * 0.6, 0.82]); w.face = 'happy'; }
    else if (t < land) {
      const a = (t - up) / (top - up), b = (t - top) / (land - top);
      w.lift = t < top ? 34 * (1 - (1 - a) * (1 - a)) : 34 * (1 - b * b);
      w.sq = t < top ? 1.24 : 1.06; w.bulge = -0.06; w.snap = 2.2; w.tilt = -4; w.arm = 2.4;
      w.hands = R.sh.map((_, i) => [(i ? 1 : -1) * 0.78, -0.68]); w.open = [true, true];
    } else { w.sq = t < land + 0.09 ? 0.76 : 1; w.bulge = t < land + 0.09 ? 0.18 : 0; w.snap = 2.4; }
    return w;
  },
  // A wave: the body leans into it in a curve, the arm a whip, the head tipped towards the hand.
  wave: (t, d) => {
    const w = W0(); w.face = 'happy';
    const on = seg(t, 0, 0.25) * (1 - seg(t, d - 0.3, d));
    const s = Math.sin((t - 0.25) * Math.PI * 2 * 2.3) * (t > 0.25 && t < d - 0.3 ? 1 : 0);
    w.bend = -9 * on + 3 * s * on; w.tilt = 9 * on; w.sq = 1 + 0.05 * on;
    w.hands = [null, on > 0.02 ? [0.55 + 0.24 * s, -0.95 * on + 0.1] : null]; w.open = [false, true];
    return w;
  },
  // A cheer: a crouch, then up tall with both arms shooting up, wiggling, the body shimmying under them.
  cheer: (t, d) => {
    const w = W0(); w.face = 'laugh';
    if (t < 0.18) { w.sq = 0.84; w.bulge = 0.12; w.hands = [[-0.55, 0.85], [0.55, 0.85]]; w.face = 'happy'; return w; }
    const on = 1 - seg(t, d - 0.35, d), s = Math.sin((t - 0.18) * Math.PI * 2 * 2.6);
    w.sq = 1 + 0.16 * on; w.snap = t < 0.3 ? 2 : 1; w.arm = t < 0.45 ? 2.6 : 1.3; w.lift = 10 * Math.max(0, Math.sin(Math.min(1, (t - 0.18) / 0.32) * Math.PI)) * on;
    w.bend = 6 * s * on; w.tilt = -5 * s * on;
    w.hands = on > 0.05 ? [[-0.6 - 0.14 * s, -0.86 * on], [0.6 - 0.14 * s, -0.86 * on]] : [null, null]; w.open = [true, true];
    return w;
  },
  // A happy wiggle: big C-curves side to side, the hands swinging the other way, the head counter-turning.
  wiggle: (t, d) => {
    const w = W0(); w.face = 'happy';
    const on = seg(t, 0, 0.2) * (1 - seg(t, d - 0.3, d)), s = Math.sin(t * Math.PI * 2 * 1.7);
    w.bend = 28 * s * on; w.hip = -7 * Math.sin(t * Math.PI * 2 * 1.7 - 0.6) * on; w.tilt = -12 * s * on; w.sq = 1 + 0.04 * Math.abs(s) * on; w.bulge = 0.05 * on;
    w.hands = [[-0.7 + 0.22 * s, 0.74], [0.7 + 0.22 * s, 0.74]].map((h) => (on > 0.05 ? [h[0], h[1] + (1 - on) * 0.15] : null));
    return w;
  },
  // In the saddle: the body whips with each stride of the canter (back as the hooves land, forward as they push off),
  // squashes a little on each landing; both hands low on the reins. A camel's slow sway rocks it side to side instead.
  ride: (t, d, R, T) => riding(T, R.mount === 'camel'),
  // Riding, one hand off the reins to wave, the body leaning into it.
  ridewave: (t, d, R, T) => {
    const w = riding(T, R.mount === 'camel'), on = seg(t, 0, 0.3) * (1 - seg(t, d - 0.35, d)), s = Math.sin((t - 0.3) * Math.PI * 2 * 2.3) * (t > 0.3 && t < d - 0.35 ? 1 : 0);
    w.face = 'happy'; w.bend += -7 * on + 2.5 * s * on; w.tilt += 8 * on;
    if (on > 0.02) { w.hands[1] = [0.5 + 0.22 * s, -0.95 * on + 0.15]; w.open = [false, true]; }
    return w;
  },
  // Riding, both arms up for a moment, stretching tall out of the saddle.
  ridecheer: (t, d, R, T) => {
    const w = riding(T, R.mount === 'camel'), on = seg(t, 0.12, 0.3) * (1 - seg(t, d - 0.4, d)), s = Math.sin(t * Math.PI * 2 * 2.6);
    w.face = 'laugh';
    if (t < 0.15) { w.sq = 0.88; w.bulge = 0.1; return w; }
    w.sq += 0.12 * on; w.arm = t < 0.4 ? 2.4 : 1.2; w.bend += 4 * s * on;
    if (on > 0.05) { w.hands = [[-0.8 - 0.1 * s, -0.62 * on], [0.8 - 0.1 * s, -0.62 * on]]; w.open = [true, true]; }
    return w;
  },
};
function riding(T: number, camel: boolean): Want {
  const w = W0();
  if (camel) {
    const s = Math.sin(2 * Math.PI * (T / 1.8 - 0.2));
    w.bend = 7 * s; w.hip = -2.5 * s; w.tilt = -4 * s; w.sq = 1 - 0.025 * Math.abs(Math.cos(2 * Math.PI * T / 1.8));
  } else {
    const tt = T % 6.4, e = tt < 4 ? Math.min(1, tt / 0.5) : Math.max(0, 1 - (tt - 4) / 0.5);
    const s = Math.sin(2 * Math.PI * (T / 0.8 - 0.3)), land = Math.max(0, Math.cos(2 * Math.PI * (T / 0.8 - 0.05)));
    w.bend = 5 + 9 * e * s; w.tilt = -5 * e * s; w.sq = 1 - 0.07 * e * land * land; w.bulge = 0.06 * e * land;
  }
  // Both hands low in front of the belly on the reins (the left hand in from the left shoulder, the right from the right).
  w.hands = [[0.1, 0.6], [-0.1, 0.6]];
  return w;
}

/** One bendy character. */
export class Bendy {
  private lift: Spring; private sq: Spring; private bulge: Spring; private bend: Spring; private hip: Spring; private tilt: Spring;
  private hx: Spring; private hy: Spring; private hs: Spring;
  private hands: { x: Spring; y: Spring }[];
  private neck = [100, 125];
  private t = 0;
  face = '';
  private open = [false, false];
  private eyeCache = new Map<string, { c: Img; x: number; y: number; w: number; h: number }>();
  private capePath: Path2D | null;
  private headC: number[] | null;
  /** `base`: where the body's curve starts (the feet, 250; a rider's seat). */
  constructor(private R: BendyRig, private L: BendyLook, private px: number, private feel: Feel = FEELS.calm, private base = 250) {
    const k = feel.k, c = feel.damp;
    this.lift = new Spring(0, 900 * k, 40 * c); this.sq = new Spring(1, 520 * k, 15 * c); this.bulge = new Spring(0, 420 * k, 14 * c);
    this.bend = new Spring(0, 160 * k, 11 * c); this.hip = new Spring(0, 200 * k, 12 * c); this.tilt = new Spring(0, 140 * k, 10 * c);
    this.neck = [100, R.kid ? 147.2 : 125];
    this.hx = new Spring(this.neck[0], 380 * k, 15 * c); this.hy = new Spring(this.neck[1], 380 * k, 15 * c); this.hs = new Spring(1, 300 * k, 9 * c);
    this.hands = R.rest.map((p) => ({ x: new Spring(p[0], 150 * k, 10.5 * c), y: new Spring(p[1], 150 * k, 10.5 * c) }));
    // The face's middle (from the neck) and its radius, for keeping raised hands off it.
    this.headC = [R.face[0] - this.neck[0], R.face[1] - this.neck[1], R.face[2]];
    this.capePath = R.cape ? (() => { const p = new Path2D(); p.addPath(new Path2D(R.cape!), new DOMMatrix(R.u2b)); return p; })() : null;
  }
  // ---------- the body's curve: a point at height v (0 = the feet, 1 = the neck) and its width there
  private get H() { return this.base - this.neck[1]; }
  private bx(v: number) { return (this.bend.x * v * v + this.hip.x * Math.sin(Math.PI * Math.min(1, Math.max(0, v)))) * this.feel.bend; }
  private wx(v: number) { const sy = Math.max(0.5, this.sq.x); return (1 / Math.sqrt(sy)) * (1 + this.bulge.x * Math.sin(Math.PI * Math.min(1, Math.max(0, v)))); }
  private Y(v: number) { return this.base - this.lift.x - v * this.H * this.sq.x; }
  /** Where a point of the resting body (box units) is now. */
  private at(x: number, y: number) { const v = (this.base - y) / this.H; return [100 + (x - 100) * this.wx(v) + this.bx(v), this.Y(v)]; }

  /** Moves the springs on by `dt` seconds towards what the gesture wants. */
  step(dt: number, w: Want) {
    const n = Math.max(1, Math.ceil(dt / (1 / 480))), h = dt / n;
    for (let i = 0; i < n; i++) this.tick(h, w);
    this.t += dt; this.face = w.face; this.open = w.open;
  }
  private tick(dt: number, w: Want) {
    const snap = w.snap;
    this.lift.x = w.lift; // the lift is the gesture's own path (a parabola), springs would round it off
    const k0 = this.sq.k; this.sq.k = k0 * snap; this.sq.step(w.sq, dt); this.sq.k = k0;
    this.bulge.step(w.bulge, dt); this.bend.step(w.bend, dt); this.hip.step(w.hip, dt); this.tilt.step(w.tilt, dt);
    // The head chases the top of the body's curve, and squashes after the body does.
    const nk = this.at(100, this.neck[1]);
    this.hx.step(nk[0], dt); this.hy.step(nk[1], dt); this.hs.step(this.sq.x, dt);
    // It stays on its neck: a lag of a few units, never a gap.
    const ox = this.hx.x - nk[0], oy = this.hy.x - nk[1], od = Math.hypot(ox, oy), M = 3.5 * this.feel.head;
    if (od > M) { this.hx.x = nk[0] + (ox / od) * M; this.hy.x = nk[1] + (oy / od) * M; this.hx.v *= 0.6; this.hy.v *= 0.6; }
    for (let i = 0; i < 2; i++) {
      const S = this.at(this.R.sh[i][0], this.R.sh[i][1]), hw = w.hands[i];
      // A child's raised hand reaches further (the head is big against the arm): up past the head, the arm stretching.
      const up = hw && hw[1] < 0 && this.R.kid ? 1.4 : 1;
      const T = hw ? [S[0] + hw[0] * this.R.len, S[1] + hw[1] * up * this.R.len] : this.at(this.R.rest[i][0], this.R.rest[i][1]);
      // A raised hand goes beside the head, never over the face.
      if (hw && this.headC) {
        const c = [this.hx.x + this.headC[0], this.hy.x + this.headC[1]], ex = T[0] - c[0], ey = T[1] - c[1], ed = Math.hypot(ex, ey) || 1, m = this.headC[2] + this.R.r * (w.open[i] ? 1.45 : 0.9);
        if (ed < m) { const sd = i ? 1 : -1, ux = ex * sd > 0 ? ex / ed : sd * 0.7, uy = ex * sd > 0 ? ey / ed : -0.7; T[0] = c[0] + ux * m; T[1] = c[1] + uy * m; }
      }
      const hx = this.hands[i].x, hy = this.hands[i].y, k0 = hx.k;
      hx.k = hy.k = k0 * w.arm; hx.step(T[0], dt); hy.step(T[1], dt); hx.k = hy.k = k0;
      // On its way too (a hand chasing its target, the body swaying under it): it slides round the face, never over it.
      if (this.headC) {
        const c = [this.hx.x + this.headC[0], this.hy.x + this.headC[1]], ex = hx.x - c[0], ey = hy.x - c[1], ed = Math.hypot(ex, ey) || 1;
        const m = this.headC[2] + this.R.r * (w.open[i] ? 1.35 : 0.8);
        if (ed < m && ey < this.headC[2] * 1.1) {
          const ux = ex / ed, uy = ey / ed, vin = hx.v * ux + hy.v * uy;
          hx.x = c[0] + ux * m; hy.x = c[1] + uy * m;
          if (vin < 0) { hx.v -= vin * ux; hy.v -= vin * uy; }
        }
      }
      // Hands never go through the floor.
      const floor = 250 - this.lift.x - this.R.r;
      if (this.base === 250) {
      if (hy.x > floor) { hy.x = floor; if (hy.v > 0) hy.v *= -0.2; }
      }
    }
  }

  /** Where the hands are now (to lay reins from them). */
  handsAt() { return this.hands.map((h) => [h.x.x, h.y.x]); }
  /** Draws the moment (box units: the canvas transform maps the figure's 290 × 308 box). */
  draw(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, only?: 'arms') {
    const R = this.R, L = this.L;
    if (only) {
      // Only the arms and hands (a rider's, again over the saddle cloth, under a clip the caller sets).
      const arms = [0, 1].map((i) => this.arm(i));
      for (const a of arms) this.hose(ctx, a, this.capePath ? 'fore' : 'all');
      for (let i = 0; i < 2; i++) this.hand(ctx, arms[i], i);
      return;
    }
    // The shadow on the ground, smaller while up.
    const up = Math.max(0, this.lift.x);
    if (this.base === 250) {
    ctx.save(); ctx.translate(100, 247.8); ctx.scale((1 - up / 130) * this.wx(0), 1 - up / 130);
    ctx.beginPath(); ctx.ellipse(0, 0, R.kid ? 46 : 56, 5.2, 0, 0, Math.PI * 2); ctx.fillStyle = `rgba(0,0,0,${0.16 * (1 - up / 100)})`; ctx.fill(); ctx.restore();
    }
    // Arms behind a hijab's cape are drawn in two: the upper arm under the head (the cape), the forearm over it.
    const arms = [0, 1].map((i) => this.arm(i));
    const cape = !!this.capePath;
    if (cape) for (const a of arms) this.hose(ctx, a, 'upper');
    this.body(ctx);
    if (!cape) for (const a of arms) this.hose(ctx, a, 'all');
    this.head(ctx);
    if (cape) for (const a of arms) this.hose(ctx, a, 'fore');
    for (let i = 0; i < 2; i++) this.hand(ctx, arms[i], i);
  }
  private body(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D) {
    const p = this.L.body;
    if (!p) return;
    // Slices from the feet up, each with its own width and shear, so the outline follows the curve.
    const N = 30, bm = p.bm, sw = (bm as { width: number }).width, sh = (bm as { height: number }).height;
    for (let i = 0; i < N; i++) {
      const y1 = p.y + p.h * (1 - i / N), y0 = p.y + p.h * (1 - (i + 1) / N); // y1 lower (bigger), y0 upper
      const v1 = (this.base - y1) / this.H, v0 = (this.base - y0) / this.H, vm = (v0 + v1) / 2;
      const [xb, Yb] = [100 + this.bx(v1), this.Y(v1)], [xt, Yt] = [100 + this.bx(v0), this.Y(v0)];
      const a = this.wx(vm), c = (xt - xb) / (y0 - y1), d = (Yt - Yb) / (y0 - y1);
      const ov = i < N - 1 ? 1.2 : 0; // (enough to cover the soft edge of the slice above, squashed or not)
      ctx.save();
      ctx.transform(a, 0, c, d, xb - a * 100 - c * y1, Yb - d * y1);
      const sy0 = ((y0 - ov - p.y) / p.h) * sh, sy1 = ((y1 - p.y) / p.h) * sh;
      ctx.drawImage(bm, 0, sy0, sw, sy1 - sy0, p.x, y0 - ov, p.w, y1 - y0 + ov);
      ctx.restore();
    }
  }
  private head(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D) {
    const L = this.L, f = this.face, n = this.neck;
    const h = L.head(f) ?? L.head(''), e = L.eyes(f) ?? L.eyes(''), o = L.head(f) ? L.over(f) : L.over('');
    // Turned with the curve at the top of the body, plus its own tilt; squashed a beat after the body.
    const slope = (2 * this.bend.x * this.feel.bend) / (this.H * this.sq.x);
    const ang = Math.atan(slope) * 0.9 + (this.tilt.x * this.feel.head * Math.PI) / 180;
    const hs = Math.max(0.6, this.hs.x), k = 1 + (hs - 1) * 0.45 * this.feel.head;
    // The head's own transform, as numbers (a cape below the chin blends from it to the body's).
    const ca = Math.cos(ang), sa = Math.sin(ang), qx = 1 / Math.sqrt(k), M = [ca * qx, sa * qx, -sa * k, ca * k, 0, 0];
    M[4] = this.hx.x - M[0] * n[0] - M[2] * n[1]; M[5] = this.hy.x - M[1] * n[0] - M[3] * n[1];
    if (h && this.capePath) this.cape(ctx, h, M);
    ctx.save();
    ctx.transform(M[0], M[1], M[2], M[3], M[4], M[5]);
    if (h && !this.capePath) ctx.drawImage(h.bm, h.x, h.y, h.w, h.h);
    if (e) {
      const blink = this.face === '' ? this.blink() : 1;
      ctx.save();
      if (blink !== 1) { ctx.translate(e.c[0], e.c[1]); ctx.scale(1, blink); ctx.translate(-e.c[0], -e.c[1]); }
      if (e.whole) ctx.drawImage(e.whole.bm, e.whole.x, e.whole.y, e.whole.w, e.whole.h);
      else { const m = this.eyesAt(e, f); if (m) ctx.drawImage(m.c, m.x, m.y, m.w, m.h); }
      ctx.restore();
    }
    if (o) ctx.drawImage(o.bm, o.x, o.y, o.w, o.h);
    ctx.restore();
  }
  /** A head with a cape (a hijab, a shemagh): above the chin it turns with the head; below, the cloth is pulled from the
   *  head's place to the body's, slice by slice, so it always lies on the shoulders however the body bends. */
  private cape(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, h: Part, M: number[]) {
    const n = this.neck, ys = Math.max(h.y, n[1] - 8), ye = Math.min(h.y + h.h, this.R.sh[0][1] + 4), yb = h.y + h.h;
    const bm = h.bm, sw = (bm as { width: number }).width, sh = (bm as { height: number }).height, sy = (y: number) => ((y - h.y) / h.h) * sh;
    // Above the chin: the head's own transform.
    if (ys > h.y) {
      ctx.save(); ctx.transform(M[0], M[1], M[2], M[3], M[4], M[5]);
      ctx.drawImage(bm, 0, 0, sw, sy(ys), h.x, h.y, h.w, ys - h.y); ctx.restore();
    }
    // A point of the cloth: from where the head carries it (w 0) to where the body does (w 1), eased.
    const map = (x: number, y: number) => {
      const u = Math.min(1, Math.max(0, (y - ys) / Math.max(1, ye - ys))), w = u * u * (3 - 2 * u);
      const hx = M[0] * x + M[2] * y + M[4], hy = M[1] * x + M[3] * y + M[5], b = this.at(x, y);
      return [hx + (b[0] - hx) * w, hy + (b[1] - hy) * w];
    };
    const N = 24, x0 = h.x, x1 = h.x + h.w, xc = (x0 + x1) / 2;
    for (let i = 0; i < N; i++) {
      // Each slice: its row as the middle of the slice lies, its upright from the middle of its top to the middle of its
      // bottom (so the error at the edges is shared both ways and the slices overlap by a unit).
      const yt = ys + ((yb - ys) * i) / N - (i || ys > h.y + 1.5 ? 1.2 : 0), y2 = ys + ((yb - ys) * (i + 1)) / N, ym = (yt + y2) / 2;
      const A = map(xc, yt), C = map(xc, y2), Rl = map(x0, ym), Rr = map(x1, ym);
      const ax = (Rr[0] - Rl[0]) / (x1 - x0), ay = (Rr[1] - Rl[1]) / (x1 - x0), cx = (C[0] - A[0]) / (y2 - yt), cy = (C[1] - A[1]) / (y2 - yt);
      ctx.save();
      ctx.transform(ax, ay, cx, cy, A[0] - ax * xc - cx * yt, A[1] - ay * xc - cy * yt);
      ctx.drawImage(bm, 0, sy(yt), sw, sy(y2) - sy(yt), x0, yt, h.w, y2 - yt);
      ctx.restore();
    }
  }
  private blink() { const q = (this.t % 4.2) / 4.2; return q > 0.6 && q < 0.64 ? 0.12 + 0.88 * Math.abs(q - 0.62) / 0.02 : 1; }
  private eyesAt(e: EyesPart, face: string) {
    let c = this.eyeCache.get(face);
    if (!c && e.white && e.pupil) {
      const W = e.white, Ld = e.lid, x = Math.min(W.x, Ld?.x ?? W.x), y = Math.min(W.y, Ld?.y ?? W.y);
      const w = Math.max(W.x + W.w, Ld ? Ld.x + Ld.w : 0) - x, h = Math.max(W.y + W.h, Ld ? Ld.y + Ld.h : 0) - y, k = this.px;
      const cv = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(Math.round(w * k), Math.round(h * k)) : Object.assign(document.createElement('canvas'), { width: Math.round(w * k), height: Math.round(h * k) });
      const g = cv.getContext('2d') as OffscreenCanvasRenderingContext2D;
      const put = (p: Part) => g.drawImage(p.bm, (p.x - x) * k, (p.y - y) * k, p.w * k, p.h * k);
      put(e.pupil); g.globalCompositeOperation = 'destination-in'; put(W); g.globalCompositeOperation = 'destination-over'; put(W);
      g.globalCompositeOperation = 'source-over'; if (Ld) put(Ld);
      c = { c: cv, x, y, w, h };
      this.eyeCache.set(face, c);
    }
    return c;
  }
  // ---------- the arms: a soft hose from the shoulder (on the curve) to the hand, bowed outward and dragged behind
  private arm(i: number) {
    const R = this.R, sd = i ? 1 : -1;
    const S = this.at(R.sh[i][0], R.sh[i][1]), Hs = this.hands[i], H = [Hs.x.x, Hs.y.x];
    const dx = H[0] - S[0], dy = H[1] - S[1], d = Math.hypot(dx, dy) || 1;
    // Its length: an arm can stretch like rubber, never shrink; a shorter reach bows it (the elbow, soft).
    const L = R.len, a = d < L ? d * Math.sqrt(((L / d) - 1) * 3 / 8) : 0;
    let nx = -dy / d, ny = dx / d;
    if (nx * sd + ny * 0.25 < 0) { nx = -nx; ny = -ny; } // the bow points out, away from the body
    // Drag: the hand's speed across the arm bows it the other way, like a hose swung.
    const vp = (Hs.x.v * nx + Hs.y.v * ny) * -0.03 * this.feel.arms;
    const bow = Math.max(-26, Math.min(30, 2 * a + 3 + vp));
    const C = [S[0] + dx / 2 + nx * bow, S[1] + dy / 2 + ny * bow];
    // The sleeve ends inside the hand.
    const cx = H[0] - C[0], cy = H[1] - C[1], cd = Math.hypot(cx, cy) || 1;
    const Wr = [H[0] - (cx / cd) * R.r * 0.55, H[1] - (cy / cd) * R.r * 0.55];
    return { S, C, W: Wr, H, ang: Math.atan2(cy, cx), sd };
  }
  private hose(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, A: ReturnType<Bendy['arm']>, part: 'all' | 'upper' | 'fore') {
    let [P0, P1, P2] = [A.S, A.C, A.W];
    if (part !== 'all') {
      const M = [(P0[0] + 2 * P1[0] + P2[0]) / 4, (P0[1] + 2 * P1[1] + P2[1]) / 4];
      if (part === 'upper') [P0, P1, P2] = [P0, [(P0[0] + P1[0]) / 2, (P0[1] + P1[1]) / 2], M];
      else [P0, P1, P2] = [M, [(P1[0] + P2[0]) / 2, (P1[1] + P2[1]) / 2], P2];
    }
    const path = () => { ctx.beginPath(); ctx.moveTo(P0[0], P0[1]); ctx.quadraticCurveTo(P1[0], P1[1], P2[0], P2[1]); };
    ctx.lineCap = part === 'fore' ? 'butt' : 'round'; ctx.lineJoin = 'round';
    path(); ctx.strokeStyle = this.R.shade; ctx.lineWidth = this.R.ws; ctx.stroke();
    path(); ctx.strokeStyle = this.R.sleeve; ctx.lineWidth = this.R.w; ctx.stroke();
  }
  private hand(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, A: ReturnType<Bendy['arm']>, i: number) {
    const R = this.R, [x, y] = A.H;
    ctx.fillStyle = R.skin;
    if (this.open[i]) {
      // Open, the fingers fanned (a wave, a cheer), as the figure's waving hand.
      ctx.lineCap = 'round'; ctx.strokeStyle = R.skin; ctx.lineWidth = 17.5 * 0.74;
      const base = [x - Math.cos(A.ang) * 6, y - Math.sin(A.ang) * 6];
      [-62, -24, 10, 44].forEach((g, j) => {
        const aa = A.ang + (g * Math.PI / 180) * -A.sd, Lf = [30, 40, 40, 32][j] * 0.74;
        ctx.beginPath(); ctx.moveTo(base[0], base[1]); ctx.lineTo(base[0] + Math.cos(aa) * Lf, base[1] + Math.sin(aa) * Lf); ctx.stroke();
      });
      ctx.beginPath(); ctx.arc(base[0], base[1], R.r * 0.78, 0, Math.PI * 2); ctx.fill();
    } else { ctx.beginPath(); ctx.arc(x, y, R.r, 0, Math.PI * 2); ctx.fill(); }
  }
}
