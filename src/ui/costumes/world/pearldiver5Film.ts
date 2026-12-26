// The pearl diver's film in the bold look (docs/costume-body.md, "The bold look"): pearldiver5.ts gives his story and how his bones
// move, pearldiver5Face.ts what he feels; here is what is seen of it at every moment, drawn by pearldiver5Art.ts.
import { Cel, hull } from '../../rig/cel';
import type { Clip } from '../../rig/skeleton';
import type { Costume } from '../kit/build';
import type { Bones } from '../kit/celBody';
import { FaceTrack } from '../kit/celFace';
import type { Face } from '../kit/celHead';
import { ballShade, clouds, drops, flatOn, floorShade, hung, type Sweat } from '../kit/celScene';
import { Frame } from '../kit/frame';
import { SuitMover } from '../kit/mover';
import { drawDiver, drawPearl, INK } from './pearldiver5Art';
import { BLINKS, MOOD, MOODS } from './pearldiver5Face';
import { ENDS, GIVE, LOOP, ON, pearldiver5, R, STOP } from './pearldiver5';

/** His bones at a moment, and the channels his head goes by. */
export interface Seen { t: number; P: Bones; C: Record<string, number> }
/** Something on a spring that stays behind and swings through: where it is, how fast it goes. */
class Loose { x = 0; v = 0; constructor(private w: number, private z: number, private most: number) {} step(push: number, dt: number) { this.v += (push - this.w * this.w * this.x - 2 * this.z * this.w * this.v) * dt; this.x += this.v * dt; if (Math.abs(this.x) > this.most) { this.x = Math.sign(this.x) * this.most; this.v *= 0.5; } return this.x; } }
/** Where it makes him sweat: the great push, and the run on top of it. */
const SWEAT: Sweat[] = [{ from: 2.98, to: GIVE - 0.12, each: 0.17 }, { from: ON + 0.2, to: ON + 0.8, each: 0.17 }, { from: STOP + 0.05, to: STOP + 0.5, each: 0.17 }];
const STEP = 1 / 60, D = Math.PI / 180;

/** Works him out, moment after moment. */
export class Diver {
  private seen!: Seen; readonly mover: SuitMover; private order: Record<string, string[]> = {}; private track = new FaceTrack(MOODS, MOOD, BLINKS, LOOP); private now = NaN;
  // (the end of his beard, his cap, all of his head)
  private bx = new Loose(13, 0.34, 15); private by = new Loose(15, 0.4, 9); private cu = new Loose(24, 0.5, 9); private ct = new Loose(17, 0.36, 9); private sq = new Loose(26, 0.42, 0.13); private was?: { x: number; y: number; vx: number; vy: number; a: number; w: number };
  constructor(wait: Clip) {
    const play = pearldiver5.play, c: Costume = { ...pearldiver5, play: { ...play, own: (n) => { play.own!(n); this.seen = { t: n.t, P: n.P, C: { ...n.C } }; } } }, F = new Frame(c.stance, c.heads, c.swaps, c.reach);
    F.hang(c.chains?.(F) ?? {}, c.own?.(F) ?? {}); this.mover = new SuitMover(c, F, wait);
  }
  /** Which arms are seen before his chest, and what of them before his head: by how near they are, with some give so nothing flickers. */
  private near = { front: [true, true] as [boolean, boolean], over: [0, 0] as [number, number] };
  private depth(P: Bones) {
    const z = (b: string, y = 0) => P[b][11] + P[b][7] * y, n = this.near;
    for (const i of [0, 1] as const) { const arm = (z(`ua${i}`) + z(`fa${i}`) + z(`pa${i}`)) / 3 - P.ribs[11], hand = z(`pa${i}`, 9) - P.head[11]; n.front[i] = arm > (n.front[i] ? -7 : 0); n.over[i] = hand > (n.over[i] ? 6 : 14) ? 1 : 0; }
    return n;
  }
  /** What hangs on his head stays behind as it goes, and swings on as it stops: seen from the head, everything is pushed the other way. */
  private swing(dt: number) {
    const H = this.seen.P.head, a = Math.atan2(H[3], H[0]), was = this.was, vx = was ? (H[9] - was.x) / dt : 0, vy = was ? (H[10] - was.y) / dt : 0, w = was ? (a - was.a) / dt : 0; this.was = { x: H[9], y: H[10], vx, vy, a, w }; if (!was) return;
    const ax = (vx - was.vx) / dt, ay = (vy - was.vy) / dt, aw = (w - was.w) / dt, c = Math.cos(a), s = Math.sin(a), X = ax * c + ay * s, Y = -ax * s + ay * c, most = (v: number, m: number) => Math.max(-m, Math.min(m, v));
    this.bx.step(most(-X * 0.5 + aw * 14, 2600), dt); this.by.step(most(Y * 0.32, 1900), dt); this.cu.step(most(Y * 0.3, 2600), dt); this.ct.step(most(-aw * 9 + X * 0.12, 1800), dt); this.sq.step(most(-Y * 0.0085, 60), dt);
  }
  at(t: number): Seen {
    // (asked for a moment by itself: what swings needs the second before it)
    if (!(t >= this.now && t - this.now < 0.06)) { this.now = t - 1.1; this.was = undefined; this.mover.to(this.now); }
    while (this.now < t - 1e-9) { const dt = Math.min(STEP, t - this.now); this.now += dt; this.mover.to(this.now); if (dt > 0.002) this.swing(dt); }
    return this.seen;
  }
  face(): Face { const f = this.track.at(this.seen.t), q = this.sq.x; return { ...f, bx: f.bx + this.bx.x, by: f.by + this.by.x, cu: f.cu + Math.max(-1, this.cu.x), ct: f.ct + this.ct.x, sx: f.sx * (1 - q * 0.7), sy: f.sy * (1 + q) }; }
  draw(t: number): Cel {
    const { P, C } = this.at(t), H = P.head, m = new Cel(), roll = Math.atan2(H[3], H[0]) / D;
    const B = P.pearlB, on = (b: string, y = 0, z = 0): [number, number, number] => [0, 1, 2].map((k) => P[b][9 + k] + P[b][k * 3 + 1] * y + P[b][k * 3 + 2] * z) as [number, number, number], mid: [number, number, number] = [B[9], B[10], 0];
    m.group('behind'); floorShade(m, 'under', P); m.add('underPearl', hull(28, [flatOn(B[9], R * 0.78)]), m.groups[0].shapes[0].style);
    drawPearl(m, B[9], B[10], Math.atan2(P.swirlB[3], P.swirlB[0]) / D);
    for (const i of [0, 1] as const) ballShade(m, `touch${i}`, mid, R, [{ p: on(`pa${i}`, 9), off: 6, size: 17 }]);
    ballShade(m, 'step', mid, R, [0, 1].map((i) => ({ p: on(`ft${i}`, 8, 6), off: 2, size: 20 })));
    ballShade(m, 'lies', mid, R, [{ p: on('ribs'), off: 25, size: 40 }, { p: on('hips'), off: 22, size: 34 }, { p: on('head', -30), off: 38, size: 36 }]);
    m.group('behind', ['#A9824F', 2]); clouds(m, 'dust', P, 0, 5);
    drawDiver(m, { P, head: { x: H[9], y: H[10], yaw: C.hy - 14, roll, nod: C.hp }, face: this.face(), ...this.depth(P), ends: ENDS.map((e) => hung(P, e.h.bones, e.h.long)) }, this.order);
    m.group('front', ['#A9824F', 2]); clouds(m, 'dust', P, 5, 7);
    m.group('front', [INK, 2.2]); drops(m, ((this.seen.t % LOOP) + LOOP) % LOOP, SWEAT, { x: H[9], y: H[10], roll }); return m;
  }
}
