// The pearl diver's film worked out: pearldiver5.ts gives his story and how his bones move, pearldiver5Face.ts what he feels, here
// comes what swings after him. All of it is kept in one small file (rig/trackpack.ts, `node scripts/cel-track.mjs pearldiver5`);
// a phone runs none of this, only pearldiver5Film.ts.
import type { Clip } from '../../rig/skeleton';
import type { Row } from '../../rig/trackpack';
import type { Costume } from '../kit/build';
import { FaceTrack } from '../kit/celFace';
import type { Face } from '../kit/celHead';
import { sweatAt, type Sweat } from '../kit/celScene';
import { Frame } from '../kit/frame';
import { SuitMover } from '../kit/mover';
import { BLINKS, MOOD, MOODS } from './pearldiver5Face';
import { cam, GIVE, LOOP, ON, pearldiver5, STOP } from './pearldiver5';

/** Something on a spring that stays behind and swings through: where it is, how fast it goes. */
class Loose { x = 0; v = 0; constructor(private w: number, private z: number, private most: number) {} step(push: number, dt: number) { this.v += (push - this.w * this.w * this.x - 2 * this.z * this.w * this.v) * dt; this.x += this.v * dt; if (Math.abs(this.x) > this.most) { this.x = Math.sign(this.x) * this.most; this.v *= 0.5; } return this.x; } }
/** Where it makes him sweat: the great push, and the run on top of it. */
const SWEAT: Sweat[] = [{ from: 2.98, to: GIVE - 0.12, each: 0.17 }, { from: ON + 0.2, to: ON + 0.8, each: 0.17 }, { from: STOP + 0.05, to: STOP + 0.5, each: 0.17 }];
const STEP = 1 / 60, D = Math.PI / 180;

export class DiverMaker {
  readonly long = LOOP; private seen!: { t: number; P: Record<string, ArrayLike<number>>; C: Record<string, number> }; private mover: SuitMover; private track = new FaceTrack(MOODS, MOOD, BLINKS, LOOP); private now = NaN;
  // (the end of his beard, his cap, all of his head)
  private bx = new Loose(13, 0.34, 15); private by = new Loose(15, 0.4, 9); private cu = new Loose(24, 0.5, 9); private ct = new Loose(17, 0.36, 9); private sq = new Loose(26, 0.42, 0.13); private was?: { x: number; y: number; vx: number; vy: number; a: number; w: number };
  constructor(wait: Clip) {
    const play = pearldiver5.play, c: Costume = { ...pearldiver5, play: { ...play, own: (n) => { play.own!(n); this.seen = { t: n.t, P: n.P, C: { ...n.C } }; } } }, F = new Frame(c.stance, c.heads, c.swaps, c.reach);
    F.hang(c.chains?.(F) ?? {}, c.own?.(F) ?? {}); this.mover = new SuitMover(c, F, wait);
  }
  /** What hangs on his head stays behind as it goes, and swings on as it stops: seen from the head, everything is pushed the other way. */
  private swing(dt: number) {
    const H = this.seen.P.head, a = Math.atan2(H[3], H[0]), was = this.was, vx = was ? (H[9] - was.x) / dt : 0, vy = was ? (H[10] - was.y) / dt : 0, w = was ? (a - was.a) / dt : 0; this.was = { x: H[9], y: H[10], vx, vy, a, w }; if (!was) return;
    const ax = (vx - was.vx) / dt, ay = (vy - was.vy) / dt, aw = (w - was.w) / dt, c = Math.cos(a), s = Math.sin(a), X = ax * c + ay * s, Y = -ax * s + ay * c, most = (v: number, m: number) => Math.max(-m, Math.min(m, v));
    this.bx.step(most(-X * 0.5 + aw * 14, 2600), dt); this.by.step(most(Y * 0.32, 1900), dt); this.cu.step(most(Y * 0.3, 2600), dt); this.ct.step(most(-aw * 9 + X * 0.12, 1800), dt); this.sq.step(most(-Y * 0.0085, 60), dt);
  }
  /** One moment of him: every bone, how his head is turned and all his face. */
  at(t: number): Row {
    // (asked for a moment by itself: what swings needs the second before it)
    if (!(t >= this.now && t - this.now < 0.06)) { this.now = t - 1.1; this.was = undefined; this.mover.to(this.now); }
    while (this.now < t - 1e-9) { const dt = Math.min(STEP, t - this.now); this.now += dt; this.mover.to(this.now); if (dt > 0.002) this.swing(dt); }
    const { C, t: at } = this.seen, P = { ...this.seen.P }, H = P.head, f = this.track.at(at), q = this.sq.x; sweatAt(P, ((at % LOOP) + LOOP) % LOOP, SWEAT, { x: H[9], y: H[10], roll: Math.atan2(H[3], H[0]) / D });
    const face: Face = { ...f, bx: f.bx + this.bx.x, by: f.by + this.by.x, cu: f.cu + Math.max(-1, this.cu.x), ct: f.ct + this.ct.x, sx: f.sx * (1 - q * 0.7), sy: f.sy * (1 + q) };
    return { P, more: { yaw: C.hy - 14, nod: C.hp, zoom: cam(((t % this.long) + this.long) % this.long).zoom, ...face } };
  }
}
