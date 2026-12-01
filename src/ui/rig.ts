// The character's feelings (v5, owner approval 2026-12-01; the rig of 2026-11-15 before it). Duolingo's way, in our
// own art: each feeling is a drawn pose (figure.ts `POSES`, the sheet he approved), reached pose to pose — rest, an
// arc on the way, a touch past it, the pose — while the body squashes, lifts and settles on springs and the head
// tilts and nods behind it. Calm ("too much jumping"): small moves, one beat each, never sad on a mistake.
// Speed: the arm drawings are made once per pose the first time it plays, each step on its own HTML layer shown by
// a stepped opacity animation, and the body and head move on their own layers (`layer()` in actor.ts), so the
// compositor plays all of it without repainting. Reduced motion: nothing moves.
import { own, reduced } from './juice';
import { napeOf, oneHand, poseRig, POSE_FACE, tf, type Fig, type PoseName, type RigArm } from './figure';
import type { Persona } from '../data/persona';

/** Body channels: squash (−0.1 = 10 % shorter), lift (view-box units up), head tilt (degrees, + towards the
 *  character's right = screen left) and dip (units down). */
type Ch = 'sq' | 'lift' | 'tilt' | 'dip';
type Keys = [number, number][];
export type Gesture = 'wave' | 'hello' | 'cheer' | 'happy' | 'encourage' | 'proud' | 'think' | 'surprised' | 'salam' | 'dua'
  | 'heart' | 'pump' | 'point' | 'thumb' | 'greet'
  | 'grateful' | 'shy' | 'determined' | 'excited' | 'relief' | 'welcome' | 'listen' | 'sleepy';

// Spring stiffness and damping: the body soft with a little overshoot, the head lagging behind it.
const K: Record<Ch, [number, number]> = { sq: [420, 17], lift: [300, 20], tilt: [140, 12], dip: [200, 15] };

interface Script { dur: number; keys: Partial<Record<Ch, Keys>>; pose?: PoseName; wave?: boolean }

const SCRIPTS: Record<Gesture, Script> = {
  // One hand up, the forearm waving from the elbow (the drawn wave, `.fg-wa`); the head tips towards it.
  wave: { dur: 2.3, wave: true, keys: { tilt: [[0, 0], [0.12, -5], [1.8, 0]], sq: [[0, 0], [0.04, -0.035], [0.16, 0.015], [0.3, 0]] } },
  hello: { dur: 2.3, wave: true, keys: { tilt: [[0, 0], [0.12, -5], [1.8, 0]], sq: [[0, 0], [0.04, -0.035], [0.16, 0.015], [0.3, 0]] } },
  // A right answer: arms open, a quick bounce.
  happy: { dur: 1.4, pose: 'happy', keys: { sq: [[0, -0.05], [0.08, 0.04], [0.3, 0]], lift: [[0, 0], [0.08, 3], [0.5, 0]], tilt: [[0.06, -4], [1.0, 0]] } },
  // Lesson finished, a new league: hands on the hips, chest up, chin up.
  proud: { dur: 2.2, pose: 'proud', keys: { sq: [[0, -0.04], [0.1, 0.03], [1.6, 0]], lift: [[0.1, 1.5], [1.6, 0]], dip: [[0.1, -2], [1.6, 0]], tilt: [[0.3, -2], [1.6, 0]] } },
  // Promotion, a khatm: both arms up, a small lift (no jump).
  cheer: { dur: 2.1, pose: 'cheer', keys: { sq: [[0, -0.07], [0.12, 0.05], [0.4, 0], [1.5, -0.03], [1.7, 0]], lift: [[0.12, 6], [0.6, 0]], dip: [[0.12, -2], [0.6, 0]] } },
  // A mistake: never sad. An open hand ("it's all right"), the head tilted kindly, a soft nod.
  encourage: { dur: 1.9, pose: 'encourage', keys: { tilt: [[0.12, 7], [1.4, 0]], dip: [[0.5, 2.5], [0.8, 0], [1.0, 2], [1.2, 0]], sq: [[0.1, -0.025], [0.4, 0]] } },
  // A hint, loading: hand at the chin, the head tilted.
  think: { dur: 2.2, pose: 'think', keys: { tilt: [[0.15, 6], [1.8, 0]], dip: [[0.15, 1], [1.8, 0]] } },
  // A rare prize: hands up beside the face, a little jump back.
  surprised: { dur: 1.6, pose: 'surprised', keys: { sq: [[0, -0.06], [0.08, 0.06], [0.35, 0]], lift: [[0.06, 5], [0.45, 0]], dip: [[0.06, -2], [0.5, 0]] } },
  // Opening the app, a friend: hand on the heart and a slow bow.
  salam: { dur: 2.2, pose: 'salam', keys: { dip: [[0.2, 4], [1.4, 0]], tilt: [[0.2, -3], [1.4, 0]], sq: [[0.1, 0.015], [1.4, 0]] } },
  // After the adhan: both hands raised, cupped, the head bowed.
  dua: { dur: 2.6, pose: 'dua', keys: { dip: [[0.3, 3], [2.2, 0]] } },
  // The launch screen (scripts/opening-v5.mjs): the salam, quicker, the head back up while the hand stays on the heart.
  greet: { dur: 1.6, pose: 'salam', keys: { dip: [[0.12, 4], [0.7, 0]], tilt: [[0.12, -3], [0.7, 0]], sq: [[0.06, 0.015], [0.7, 0]] } },
  // The personalities' own ways of being happy.
  heart: { dur: 2.0, pose: 'heart', keys: { dip: [[0.25, 3.5], [0.9, 0], [1.1, 2], [1.5, 0]] } },
  pump: { dur: 1.5, pose: 'pump', keys: { sq: [[0, -0.06], [0.08, 0.05], [0.3, 0]], lift: [[0.08, 6], [0.5, 0]], tilt: [[0.1, 4], [1.0, 0]] } },
  point: { dur: 1.7, pose: 'point', keys: { dip: [[0.2, 2.5], [0.45, 0]], tilt: [[0.1, 3], [1.2, 0]] } },
  thumb: { dur: 1.6, pose: 'thumb', keys: { tilt: [[0.1, -5], [1.3, 0]], sq: [[0, -0.03], [0.1, 0.02], [0.35, 0]] } },
  // Phase 2 (owner go 2026-12-01). A gift from a friend: both hands on the heart, a small bow.
  grateful: { dur: 2.2, pose: 'grateful', keys: { dip: [[0.2, 3.5], [1.5, 0]], tilt: [[0.2, -2], [1.5, 0]], sq: [[0.1, 0.015], [1.4, 0]] } },
  // A compliment, a new outfit: hands together low, the head tipped down and to one side.
  shy: { dur: 2.0, pose: 'shy', keys: { tilt: [[0.15, 6], [1.5, 0]], dip: [[0.15, 2], [1.5, 0]], sq: [[0.1, -0.02], [0.5, 0]] } },
  // A lesson starts, a streak at risk: a fist up, a hand on the hip, chest up.
  determined: { dur: 1.9, pose: 'determined', keys: { sq: [[0, -0.04], [0.1, 0.03], [0.4, 0]], lift: [[0.1, 2], [0.5, 0]], dip: [[0.1, -1.5], [1.4, 0]], tilt: [[0.1, -2], [1.3, 0]] } },
  // Before a chest opens: fists by the cheeks, two small bounces on the toes.
  excited: { dur: 1.8, pose: 'excited', keys: { sq: [[0, -0.05], [0.08, 0.04], [0.3, -0.02], [0.45, 0.02], [0.6, 0]], lift: [[0.08, 3], [0.3, 0], [0.45, 2], [0.7, 0]] } },
  // A streak saved at the last minute: a hand wipes the forehead, a long breath out.
  relief: { dur: 2.2, pose: 'relief', keys: { dip: [[0.2, 2], [1.0, 3], [1.7, 0]], sq: [[0.15, 0.02], [0.9, -0.03], [1.6, 0]], tilt: [[0.2, -3], [1.5, 0]] } },
  // Back after days away: arms open wide.
  welcome: { dur: 2.0, pose: 'welcome', keys: { sq: [[0, -0.04], [0.1, 0.03], [0.4, 0]], lift: [[0.1, 3], [0.6, 0]], tilt: [[0.1, -3], [1.4, 0]] } },
  // A listening exercise, a recital: a hand behind the ear, the head tilted to hear.
  listen: { dur: 2.4, pose: 'listen', keys: { tilt: [[0.15, 8], [1.9, 0]], dip: [[0.15, 1], [1.9, 0]] } },
  // Late at night: a big stretch with a yawn.
  sleepy: { dur: 2.6, pose: 'sleepy', keys: { sq: [[0, 0.03], [0.6, 0.05], [1.9, 0]], lift: [[0.2, 2], [1.9, 0]], tilt: [[0.4, -4], [2.0, 0]] } },
};

/** How big each personality moves (the springs' targets). */
const ENERGY: Record<Persona, number> = { calm: 0.75, cheerful: 1.2, thoughtful: 0.85, playful: 1.05 };
/** How each personality is happy: its own way first, then the open arms every other time. */
const SIGNATURE: Record<Persona, Gesture> = { calm: 'heart', cheerful: 'pump', thoughtful: 'point', playful: 'thumb' };
let happyTurn = 0;
/** The gesture a personality plays for a feeling. */
export function acted(g: Gesture, p: Persona): Gesture {
  if (g !== 'happy') return g;
  return happyTurn++ % 2 === 0 ? SIGNATURE[p] : 'happy';
}

/** The target of a channel at time t: the last key at or before t. */
function target(keys: Keys | undefined, t: number, e: number): number {
  if (!keys) return 0;
  let v = 0;
  for (const [kt, kv] of keys) if (t >= kt) v = kv;
  return v * e;
}

const FPS = 30, DT = 1 / 240;
/** The springs chased through the script: one frame of every channel per 1/30 s. */
function simulate(s: Script, e: number): Record<Ch, number[]> {
  const chs = Object.keys(K) as Ch[];
  const x = Object.fromEntries(chs.map((c) => [c, 0])) as Record<Ch, number>;
  const v = { ...x };
  const out = Object.fromEntries(chs.map((c) => [c, [] as number[]])) as Record<Ch, number[]>;
  const n = Math.round(s.dur * FPS);
  let t = 0;
  for (let f = 0; f <= n; f++) {
    for (const c of chs) out[c].push(x[c]);
    const next = (f + 1) / FPS;
    while (t < next - 1e-9) {
      for (const c of chs) {
        const [k, d] = K[c];
        v[c] += (-k * (x[c] - target(s.keys[c], t, e)) - d * v[c]) * DT;
        x[c] += v[c] * DT;
      }
      t += DT;
    }
  }
  // Everything ends exactly at rest.
  for (const c of chs) out[c][n] = 0;
  return out;
}

type Frames = Record<'mv' | 'hn' | 'sh', Keyframe[]>;
const framed = new Map<string, Frames>();
/** A gesture's keyframes, written once per gesture and personality. */
function frames(name: Gesture, e: number): Frames {
  const key = `${name}|${e}`;
  let k = framed.get(key);
  if (k) return k;
  const F = simulate(SCRIPTS[name], e);
  const n = F.sq.length;
  // Only the frames a straight line between neighbours would not give back (within a hair): the compositor draws
  // the in-betweens (2026-11-26).
  const kept = (series: [number[], number][]) => {
    const keep = new Set([0, n - 1]);
    const walk = (a: number, b: number) => {
      if (b - a < 2) return;
      let worst = -1, at = -1;
      for (let i = a + 1; i < b; i++) {
        const u = (i - a) / (b - a);
        for (const [v, tol] of series) {
          const d = Math.abs(v[i] - (v[a] + (v[b] - v[a]) * u)) / tol;
          if (d > worst) { worst = d; at = i; }
        }
      }
      if (worst > 1) { keep.add(at); walk(a, at); walk(at, b); }
    };
    walk(0, n - 1);
    return [...keep].sort((x, y) => x - y);
  };
  const fr = (f: (i: number) => Keyframe, series: [number[], number][]) => kept(series).map((i) => ({ ...f(i), offset: n > 1 ? i / (n - 1) : 0 }));
  const A = 0.25, L = 0.15, S = 0.004;
  const pct = (u: number, of: number) => `${(u / of * 100).toFixed(3)}%`;
  k = {
    mv: fr((i) => {
      const sy = 1 + F.sq[i], sx = 1 / Math.sqrt(Math.max(0.5, sy));
      return { transform: `translateY(${pct(-F.lift[i], 262)}) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})` };
    }, [[F.lift, L], [F.sq, S]]),
    hn: fr((i) => ({ rotate: `${(-F.tilt[i]).toFixed(2)}deg`, translate: `0 ${pct(F.dip[i] - F.lift[i] * 0.15, 262)}` }), [[F.tilt, A], [F.dip, L], [F.lift, L / 0.15]]),
    sh: fr((i) => ({ scale: `${(1 - F.lift[i] / 40).toFixed(3)}` }), [[F.lift, 0.04]]),
  };
  framed.set(key, k);
  return k;
}

// ---------- the jointed arms (owner 2026-12-01: the four drawings a pose was shown in read as "not even 30 frames
// per second"). An arm's pieces (figure.ts `poseRig`) each sit on an HTML layer; the arm's way from rest to the pose
// is worked out once at 60 points a second (a spring: out quickly with a little overshoot, back softly) and every
// piece gets keyframes that turn it about its joint, move it and stretch it, which the compositor plays at the
// screen's own rate. Nothing is redrawn while it moves.
const ARM_OUT: [number, number] = [340, 23], ARM_BACK: [number, number] = [300, 32];
/** When the arms go back to rest, before the end (seconds). */
const RET = 0.42;
const AFPS = 60;
/** How far the arm is from rest to the pose at each 1/60 s: 0 rest, 1 the pose, a little past 1 the follow-through. */
function armPath(dur: number): number[] {
  const n = Math.round(dur * AFPS), out: number[] = [];
  let x = 0, v = 0, t = 0;
  for (let f = 0; f <= n; f++) {
    out.push(x);
    const next = (f + 1) / AFPS;
    while (t < next - 1e-9) {
      const back = t >= dur - RET, [k, d] = back ? ARM_BACK : ARM_OUT;
      v += (-k * (x - (back ? 0 : 1)) - d * v) * DT;
      x += v * DT;
      t += DT;
    }
  }
  out[0] = 0; out[n] = 0;
  return out;
}

type Box = [number, number, number, number];
const FULL: Box = [0, 0, 200, 262];
const pc = (v: number) => `${(v * 100).toFixed(3)}%`;
/** Places `el` (w × h box units) in the frame `fr` with its point (ax, ay) at (x, y), turning about that point. */
function place(el: HTMLElement, fr: Box, w: number, h: number, ax: number, ay: number, x: number, y: number) {
  const st = el.style;
  st.left = pc((x - ax - fr[0]) / fr[2]); st.top = pc((y - ay - fr[1]) / fr[3]);
  st.width = pc(w / fr[2]); st.height = pc(h / fr[3]);
  st.transformOrigin = `${pc(ax / w)} ${pc(ay / h)}`;
}

/** A moving part: its turn (degrees), shift (box units, along its parent's own axes) and stretch at rest and in the
 *  pose; which of the arm's two clocks it follows (`p` the upper arm, `f` the forearm, a little ahead). Every value is
 *  a straight line between the two ends on that clock, so the curve itself lives in the animation's easing. */
interface Part { el: HTMLElement; fr: Box; clock: 'p' | 'f'; r?: [number, number]; t?: [number, number]; s?: [number, number] }
function frameAt(q: Part, k: number): Keyframe {
  const at = (v: [number, number]) => v[0] + (v[1] - v[0]) * k;
  const f: Keyframe = {};
  if (q.r) f.rotate = `${at(q.r).toFixed(2)}deg`;
  if (q.t) f.translate = `${pc(at(q.t) / q.fr[2])} 0`;
  if (q.s) f.scale = `${at(q.s).toFixed(4)} 1`;
  return f;
}
const DEG = 180 / Math.PI;
const cast = (k: string) => document.createElement(k);

/** One arm's pieces as joints inside joints, in the frame `fr`, appended to `into`: the upper arm turns about the
 *  shoulder, the forearm about the elbow, the wrist rides at the forearm's end, so the compositor turns whole limbs
 *  and nothing slides apart. `shade`: the same arm as a shade one step darker (on the robe or the cape), `fore`: only
 *  the forearm, the wrist and the hand. */
function armPieces(arm: RigArm, into: HTMLElement, fr: Box, o: { fore?: boolean; shade?: 'torso' | 'cape' }, parts: Part[]) {
  const { S, from: a, to: b } = arm;
  const shade = !!o.shade;
  const wd = shade ? arm.ws : arm.w, color = shade ? arm.shade : arm.sleeve;
  const joint = (parent: HTMLElement) => { const j = cast('span'); j.className = 'fg-j'; j.style.transformOrigin = `${pc((S[0] - fr[0]) / fr[2])} ${pc((S[1] - fr[1]) / fr[3])}`; parent.append(j); return j; };
  const dot = (parent: HTMLElement, r: number, c: string, x = S[0], y = S[1], cls = 'fg-rd') => { const e = cast('i'); e.className = cls; e.style.background = c; place(e, fr, 2 * r, 2 * r, r, r, x, y); parent.append(e); return e; };
  // A straight piece from the joint along +x, `len` long at most; stretched to its length (the round ends are dots).
  const bar = (parent: HTMLElement, len: number, from = 0) => { const e = cast('i'); e.style.background = color; place(e, fr, len, wd, 0, wd / 2, S[0] + from, S[1]); parent.append(e); return e; };
  // Upper arm: turns about the shoulder.
  const U = joint(into);
  parts.push({ el: U, fr, clock: 'p', r: [a.au * DEG, b.au * DEG] });
  if (!o.fore) {
    if (!shade) dot(into, wd / 2, color);
    // The shade starts a little way down the upper arm (round the shoulder it rose as a lump by the collar).
    const c = shade ? Math.min(0.45 * Math.min(a.lu, b.lu), 14 * arm.r / 25) : 0, L = Math.max(4, a.lu - c, b.lu - c);
    parts.push({ el: bar(U, L, c), fr, clock: 'p', s: [(a.lu - c) / L, (b.lu - c) / L] });
  }
  // Elbow: at the upper arm's end, turned back to the frame's own axes, then the forearm's angle.
  const E1 = joint(U);
  parts.push({ el: E1, fr, clock: 'p', t: [a.lu, b.lu], r: [-a.au * DEG, -b.au * DEG] });
  const E2 = joint(E1);
  parts.push({ el: E2, fr, clock: 'f', r: [a.af * DEG, b.af * DEG] });
  if (!(shade && o.fore)) dot(E2, wd / 2, color);
  // The forearm's length along its angle: negative while the wrist is behind the elbow, where the sleeve doubles
  // back; a negative stretch flips the piece the same way.
  const Lf = Math.max(4, Math.abs(a.lf), Math.abs(b.lf));
  parts.push({ el: bar(E2, Lf), fr, clock: 'f', s: [a.lf / Lf, b.lf / Lf] });
  const W = joint(E2);
  parts.push({ el: W, fr, clock: 'f', t: [a.lf, b.lf] });
  if (shade) { dot(W, wd / 2, color); return; }
  // The hand under the sleeve: a fist on the way, the pose's own hand once there (drawn at its final angle).
  const reach = 34 * arm.r / 25;
  dot(W, arm.r, arm.skin, S[0] + reach, S[1], 'fg-rd fg-fist');
  if (arm.hand) {
    const hb = arm.hand.box, H = arm.hand.H;
    const el = cast('span'); el.className = 'fg-rp fg-hand'; el.innerHTML = arm.hand.svg;
    place(el, fr, hb[2], hb[3], H[0] - hb[0], H[1] - hb[1], S[0] + reach, S[1]);
    el.style.rotate = `${(-arm.hand.af * DEG).toFixed(2)}deg`;
    W.append(el);
  }
  // The wrist: the sleeve's round end, a cuff, a watch.
  const R = 30, sz = 2 * R * arm.r / 25;
  const wrist = cast('span'); wrist.className = 'fg-rp';
  wrist.innerHTML = `<svg viewBox="${-R} ${-R} ${2 * R} ${2 * R}" aria-hidden="true"><circle r="19" fill="${arm.sleeve}"/>`
    + (arm.cuff ? `<rect x="-13" y="-19" width="10" height="38" fill="${arm.cuff}"/>` : '')
    + (arm.watch ? '<g transform="translate(8 0)"><rect x="-6" y="-18" width="12" height="36" rx="6" fill="#2a2d38"/><circle r="8.5" fill="#E8B04A"/><circle r="6" fill="#FFF8E6"/></g>' : '')
    + '</svg>';
  place(wrist, fr, sz, sz, sz / 2, sz / 2, S[0], S[1]);
  W.append(wrist);
}

/** The arm's way from rest to the pose and back as an easing: the compositor follows it at the screen's own rate
 *  (CSS linear(), Chrome 113+, Safari 17.2+). Older engines get the same way as keyframes. */
const LINEAR = typeof CSS !== 'undefined' && CSS.supports?.('animation-timing-function', 'linear(0, 1)');
/** The points of a 0…1 curve sampled evenly that a straight line between neighbours would not give back. */
function simplify(v: number[], tol: number): number[] {
  const n = v.length, keep = [0, n - 1];
  const walk = (a: number, b: number) => {
    if (b - a < 2) return;
    let worst = 0, wi = -1;
    for (let i = a + 1; i < b; i++) { const d = Math.abs(v[i] - (v[a] + (v[b] - v[a]) * (i - a) / (b - a))); if (d > worst) { worst = d; wi = i; } }
    if (worst > tol) { keep.push(wi); walk(a, wi); walk(wi, b); }
  };
  walk(0, n - 1);
  return keep.sort((x, y) => x - y);
}

interface Rig { groups: HTMLElement[]; play: (ms: number) => Animation[] }
const rigs = new WeakMap<Element, Map<string, Rig>>();
/** The arm's two clocks for a gesture's length, worked out once: as easings, or as keyframe points. */
interface Clock { path: number[]; ease: { p: string; f: string }; pts: { p: number[]; f: number[]; at: number[] } }
const clocks = new Map<number, Clock>();
function clockOf(dur: number): Clock {
  let c = clocks.get(dur);
  if (c) return c;
  const path = armPath(dur), n = path.length, fp = path.map(tf);
  const ease = (v: number[]) => { const k = simplify(v, 0.002); return `linear(${k.map((i) => `${v[i].toFixed(4)} ${(i / (n - 1) * 100).toFixed(2)}%`).join(', ')})`; };
  const at = simplify(path, 0.004);
  c = { path, ease: { p: ease(path), f: ease(fp) }, pts: { p: at.map((i) => path[i]), f: at.map((i) => fp[i]), at: at.map((i) => i / (n - 1)) } };
  clocks.set(dur, c);
  return c;
}

/** A pose's jointed arms on this character, built the first time it plays (for this length of gesture). */
function poseRigOn(lay: Element, fig: Fig, pose: PoseName, dur: number, one = false): Rig | null {
  const bb = lay.querySelector<HTMLElement>('.fg-bb');
  if (!bb) return null;
  let m = rigs.get(lay);
  if (!m) rigs.set(lay, m = new Map());
  const key = `${pose}|${dur}|${one ? 1 : 0}`;
  const had = m.get(key);
  if (had) return had;
  const R = poseRig(fig, pose, one), C = clockOf(dur), path = C.path, n = path.length;
  const grp = (cls: string) => { const g = document.createElement('span'); g.className = `fg-rg ${cls}`; g.hidden = true; return g; };
  // Behind the body (it hides the shoulders), in front of it under the head (a cape's arms), and over the head.
  const behind = grp('fg-rb'), mid = grp('fg-rm'), over = grp('fg-ro');
  const parts: Part[] = [];
  const steps: [HTMLElement, [number, number][]][] = [];
  const nape = napeOf(fig);
  const still = (into: HTMLElement, x: { svg: string; box: Box }) => {
    const el = document.createElement('span');
    el.className = 'fg-rp'; el.innerHTML = x.svg;
    place(el, FULL, x.box[2], x.box[3], 0, 0, x.box[0], x.box[1]);
    into.append(el);
    return el;
  };
  // A box holding an arm's shade, masked to the cloth it lies on.
  const shadeBox = (into: HTMLElement, mk: { mask: string; box: Box }) => {
    const k = document.createElement('span');
    k.className = 'fg-rk';
    const b = mk.box;
    k.style.left = pc(b[0] / 200); k.style.top = pc(b[1] / 262); k.style.width = pc(b[2] / 200); k.style.height = pc(b[3] / 262);
    k.style.maskImage = k.style.webkitMaskImage = `url("${mk.mask}")`;
    into.append(k);
    return k;
  };
  if (nape) still(behind, nape);
  R.still.forEach((x) => still(behind, x));
  const at = (p: number) => { for (let i = 0; i < n; i++) if (path[i] >= p) return i; return n - 1; };
  const backAt = (p: number) => { const r0 = Math.round((dur - RET) * AFPS); for (let i = r0; i < n; i++) if (path[i] < p) return i; return n - 1; };
  for (const arm of R.arms) {
    const wrap = () => { const g = document.createElement('span'); g.className = 'fg-rw'; chains.push(g); return g; };
    const chains: HTMLElement[] = [];
    let g: HTMLElement;
    if (!arm.front) {
      g = wrap();
      armPieces(arm, g, FULL, {}, parts);
      behind.append(g);
    } else {
      // An arm across the body is still behind it at rest: the resting drawing until it sets off, and again once it
      // is back.
      const on = at(0.02), off = backAt(0.02);
      const r = still(behind, arm.rest);
      steps.push([r, [[0, 1], [on, 0], [off, 1]]]);
      g = wrap();
      armPieces(arm, shadeBox(g, R.torso), R.torso.box, { shade: 'torso' }, parts);
      armPieces(arm, g, FULL, {}, parts);
      steps.push([g, [[0, 0], [on, 1], [off, 0]]]);
      if (arm.cape && R.cape) {
        mid.append(g);
        const f = wrap();
        armPieces(arm, shadeBox(f, R.cape), R.cape.box, { fore: true, shade: 'cape' }, parts);
        armPieces(arm, f, FULL, { fore: true }, parts);
        steps.push([f, [[0, 0], [on, 1], [off, 0]]]);
        over.append(f);
      } else over.append(g);
    }
    if (arm.hand) {
      // The pose's own hand from the moment the arm arrives until it sets off back.
      const there = at(0.96), leave = Math.round((dur - RET) * AFPS);
      for (const c of chains) {
        c.querySelectorAll<HTMLElement>('.fg-hand').forEach((q) => steps.push([q, [[0, 0], [there, 1], [leave, 0]]]));
        c.querySelectorAll<HTMLElement>('.fg-fist').forEach((q) => steps.push([q, [[0, 1], [there, 0], [leave, 1]]]));
      }
    }
  }
  bb.insertBefore(behind, bb.firstChild);
  bb.insertBefore(mid, bb.querySelector(':scope > .fg-hd'));
  bb.insertBefore(over, bb.querySelector(':scope > .fg-pt'));
  const groups = [behind, mid, over].filter((x) => x.childElementCount);
  [behind, mid, over].forEach((x) => { if (!x.childElementCount) x.remove(); });
  const off = (i: number) => (n > 1 ? i / (n - 1) : 0);
  const shows = steps.map(([el, ks]): [HTMLElement, Keyframe[]] => [el, [...ks.map(([i, v]) => ({ opacity: v, offset: off(i), easing: 'step-end' })), { opacity: ks[ks.length - 1][1], offset: 1 }]]);
  // At rest between gestures every piece sits where the gesture ends (at rest).
  for (const q of parts) Object.assign(q.el.style, frameAt(q, 0));
  for (const [el, kf] of shows) el.style.opacity = String(kf[kf.length - 1].opacity);
  const rig: Rig = {
    groups,
    play: (ms) => [
      ...parts.map((q) => LINEAR
        ? q.el.animate([frameAt(q, 0), frameAt(q, 1)], { duration: ms, easing: C.ease[q.clock] })
        : q.el.animate(C.pts[q.clock].map((k, i) => ({ ...frameAt(q, k), offset: C.pts.at[i] })), { duration: ms, easing: 'linear' })),
      ...shows.map(([el, kf]) => el.animate(kf, { duration: ms, easing: 'linear' })),
    ],
  };
  m.set(key, rig);
  return rig;
}

const playing = new WeakMap<Element, { anims: Animation[]; t: number; done: () => void }>();

/** Works a gesture out ahead of time (while nothing else is happening), so playing it later costs almost nothing. */
export function warmGesture(name: Gesture, p: Persona = 'calm') {
  frames(name, ENERGY[p]);
}

export interface GestureOpts { fig?: Fig | null; persona?: Persona; face?: (xp: string | null, ms: number) => void; ride?: boolean }

/** Plays a gesture on a layered character (`root` holds `.fg-lay`). Returns its length in ms (0 when nothing moved). */
export function gesture(root: Element, name: Gesture, o: GestureOpts = {}): number {
  const lay = root.querySelector('.fg-lay');
  if (!lay || reduced()) return 0;
  const p = o.persona ?? 'calm';
  const s = SCRIPTS[name];
  if (s.pose && !o.fig) return 0;
  const ms = s.dur * 1000;
  stop(root);
  const q = (sel: string) => lay.querySelector<HTMLElement>(sel);
  const anims: Animation[] = [];
  // Each part takes over its own layer: a move left there (a hop, a nod) stops, so the layer keeps one motion
  // and the graphics chip runs it (motion engine pass 2026-11-19).
  // A channel that stays still (a feeling that never lifts the body) is not played at all: a still animation is not
  // given to the graphics chip, and beside the jointed arms it made the phone restyle the character every frame
  // (3× the main-thread work on a 12× slower phone, 2026-12-01).
  const still = (kf: Keyframe[]) => kf.every((f) => { const { offset: _o, ...a } = f; const { offset: _p, ...b } = kf[0]; return JSON.stringify(a) === JSON.stringify(b); });
  const play = (el: HTMLElement | null, kf: Keyframe[], easing = 'linear') => {
    if (el && !still(kf)) { own(el); anims.push(el.animate(kf, { duration: ms, easing })); }
  };
  const k = frames(name, ENERGY[p]);
  let done = () => { /* nothing to put back */ };
  // Something held (a mushaf, a masbaha, a lantern) stays in the hands: the drawn arms carry it, and a pose or a wave
  // would take them away with it for the whole feeling (room-life finding 2026-12-01). Held in one hand, the free arm
  // plays the feeling; held in both, the body, head and face act.
  // A rider holds the reins instead (an item waits until it gets down), so its arms are free to act: the reins fade.
  const held = !o.ride && !!o.fig && o.fig.hold > 0 && o.fig.hold !== 4;
  const one = held && oneHand(o.fig!);
  if (s.pose && (!held || one)) {
    const rig = poseRigOn(lay, o.fig!, s.pose, s.dur, one);
    if (rig) {
      const cls = one ? 'posing1' : 'posing';
      anims.push(...rig.play(ms));
      rig.groups.forEach((g) => { g.hidden = false; });
      lay.classList.add(cls);
      done = () => { lay.classList.remove(cls); rig.groups.forEach((g) => { g.hidden = true; }); };
    }
  } else if (s.wave && !held) {
    // The drawn wave: a class on every copy (the raised-arm copy shows the waving arm, its layer swings).
    const set = (on: boolean) => root.querySelectorAll('svg.fg, .fg-lay').forEach((e) => e.classList.toggle('waving', on));
    set(true);
    done = () => set(false);
  }
  play(q('.fg-mv'), k.mv);
  // The head on its own layer inside its idle sway; a squashed body squashes the head less.
  play(q('.fg-hn'), k.hn);
  play(lay.querySelector<HTMLElement>(':scope > .fg-sh > i'), k.sh);
  const xp = s.pose ? POSE_FACE[s.pose] : 'happy';
  o.face?.(xp, ms - (s.pose ? RET * 1000 : 300));
  const t = window.setTimeout(() => { done(); playing.delete(root); }, ms);
  playing.set(root, { anims, t, done });
  return ms;
}

/** Stops a gesture at once (back to rest). */
export function stop(root: Element) {
  const p = playing.get(root);
  if (!p) return;
  for (const a of p.anims) a.cancel();
  clearTimeout(p.t);
  p.done();
  playing.delete(root);
}
