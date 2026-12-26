// A costume's positions as bones, one by one, before it has a film: what docs/costume-body.md calls "stills first". Give the poses and
// where the feet stand; the body (body3.ts) and its limits do the rest, the drawing is the costume's own.
import type { Clip } from '../../rig/skeleton';
import { plain } from '../suits/plain';
import type { Cel } from '../../rig/cel';
import { Body3, stills, type Plan } from './body3';
import type { Costume, Pose } from './build';
import type { Bones } from './celBody';
import type { Face, HeadAt } from './celHead';
import { floorShade } from './celScene';
import { Frame } from './frame';
import { SuitMover } from './mover';

export interface Stand { P: Bones; C: Record<string, number> }
/** `small`: how much smaller than a grown man (a woman 0.94, a child 0.82); `wait`: the small unrest of a real person (bench/mocap). */
export function stands(L: { to: Pose; feet: Plan['feet'] }[], base: Pose, small: number, wait: Clip): Stand[] {
  const { plan, ...when } = stills(L), body = new Body3(plan, undefined, undefined, small); let seen!: Stand;
  const c: Costume = { ...plain, real: body, play: { ...when, base, lag: {}, faces: plain.play.faces, mood: [[0, 'warm']], own: (n) => { body.step(n); seen = { P: Object.fromEntries(Object.entries(n.P).map(([k, m]) => [k, Array.from(m)])), C: { ...n.C } }; } } };
  const F = new Frame(c.stance, c.heads, c.swaps, c.reach); F.hang(c.chains?.(F) ?? {}, c.own?.(F) ?? {}); const m = new SuitMover(c, F, wait);
  return L.map((_, n) => { for (let t = n - 0.3; t <= n + 0.8 + 1e-9; t += 1 / 60) m.to(t); return seen; });
}

/** A costume's first drawing, which its file exports as `still`: scripts/cel-sheet.mjs finds it there by the file's name. */
export interface Still {
  bg: string; base: Pose; small?: number; pose: { to: Pose; feet: Plan['feet'] }; face: Partial<Face>;
  /** How his head is turned (to the right of the picture), rolled and nodded. */ head: Pick<HeadAt, 'yaw' | 'roll' | 'nod'>;
  draw(c: Cel, P: Bones, head: HeadAt, face: Partial<Face>): void;
}
/** That drawing with the shade under it. */
export function drawStill(s: Still, c: Cel, wait: Clip) {
  const [{ P }] = stands([s.pose], s.base, s.small ?? 1, wait); c.group('behind'); floorShade(c, 'shade', P); s.draw(c, P, { x: P.head[9], y: P.head[10], ...s.head }, s.face);
}
