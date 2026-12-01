// The character's feelings (v5, owner approval 2026-12-01; the rig of 2026-11-15 before it). Duolingo's way, in our
// own art: each feeling is a drawn pose (figure.ts `POSES`, the sheet he approved), reached pose to pose — rest, an
// arc on the way, a touch past it, the pose — while the body squashes, lifts and settles on springs and the head
// tilts and nods behind it. Calm ("too much jumping"): small moves, one beat each, never sad on a mistake.
// Speed: the arm drawings are made once per pose the first time it plays, each step on its own HTML layer shown by
// a stepped opacity animation, and the body and head move on their own layers (`layer()` in actor.ts), so the
// compositor plays all of it without repainting. Reduced motion: nothing moves.
import { own, reduced } from './juice';
import { poseSteps, POSE_FACE, type Fig, type PoseName } from './figure';
import type { Persona } from '../data/persona';

/** Body channels: squash (−0.1 = 10 % shorter), lift (view-box units up), head tilt (degrees, + towards the
 *  character's right = screen left) and dip (units down). */
type Ch = 'sq' | 'lift' | 'tilt' | 'dip';
type Keys = [number, number][];
export type Gesture = 'wave' | 'hello' | 'cheer' | 'happy' | 'encourage' | 'proud' | 'think' | 'surprised' | 'salam' | 'dua'
  | 'heart' | 'pump' | 'point' | 'thumb' | 'greet';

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

// When each step of a pose shows (seconds): rest → on the way → a touch past it → the pose, and back the same way.
const ON = [0, 0.07, 0.13, 0.2], OFF_B = 0.3, OFF_R = 0.22;
/** A stepped show / hide for each of the four step layers, by time. */
function stepFrames(dur: number): Keyframe[][] {
  const at = (t: number) => Math.min(1, Math.max(0, t / dur));
  const out: [number, number][][] = [
    [[0, 1], [ON[1], 0], [dur - OFF_R, 1]],
    [[0, 0], [ON[1], 1], [ON[2], 0], [dur - OFF_B, 1], [dur - OFF_R, 0]],
    [[0, 0], [ON[2], 1], [ON[3], 0]],
    [[0, 0], [ON[3], 1], [dur - OFF_B, 0]],
  ];
  return out.map((ks) => [...ks.map(([t, v]) => ({ opacity: v, offset: at(t), easing: 'step-end' })), { opacity: ks[ks.length - 1][1], offset: 1 }]);
}

/** The drawn steps of a pose on this character, built the first time it is needed. */
function poseLayers(lay: Element, fig: Fig, pose: PoseName): HTMLElement[] {
  const bb = lay.querySelector('.fg-bb');
  if (!bb) return [];
  let have = [...bb.querySelectorAll<HTMLElement>(`:scope > .fg-pz[data-p="${pose}"]`)];
  if (have.length) return have;
  const { back, front } = poseSteps(fig, pose);
  const group = (steps: string[]) => {
    const z = document.createElement('span');
    z.className = 'fg-pz'; z.dataset.p = pose; z.hidden = true;
    z.innerHTML = steps.map((s) => `<span class="fg-ps">${s}</span>`).join('');
    return z;
  };
  // Behind the head (after the body and its twinkles), and in front of it (after what is held over a cape).
  const b = group(back), f = group(front);
  bb.insertBefore(b, bb.querySelector(':scope > .fg-hd'));
  bb.insertBefore(f, bb.querySelector(':scope > .fg-pt'));
  have = [b, f];
  return have;
}

const playing = new WeakMap<Element, { anims: Animation[]; t: number; done: () => void }>();

/** Works a gesture out ahead of time (while nothing else is happening), so playing it later costs almost nothing. */
export function warmGesture(name: Gesture, p: Persona = 'calm') {
  frames(name, ENERGY[p]);
}

export interface GestureOpts { fig?: Fig | null; persona?: Persona; face?: (xp: string | null, ms: number) => void }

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
  const play = (el: HTMLElement | null, kf: Keyframe[], easing = 'linear') => {
    if (el) { own(el); anims.push(el.animate(kf, { duration: ms, easing })); }
  };
  const k = frames(name, ENERGY[p]);
  let done = () => { /* nothing to put back */ };
  if (s.pose) {
    const zs = poseLayers(lay, o.fig!, s.pose);
    const steps = stepFrames(s.dur);
    for (const z of zs) {
      z.hidden = false;
      [...z.children].forEach((c, i) => play(c as HTMLElement, steps[i]));
    }
    lay.classList.add('posing');
    done = () => { lay.classList.remove('posing'); zs.forEach((z) => { z.hidden = true; }); };
  } else if (s.wave) {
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
  o.face?.(xp, ms - (s.pose ? OFF_B * 1000 : 300));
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
