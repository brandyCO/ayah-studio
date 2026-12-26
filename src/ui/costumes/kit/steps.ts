// Weight and steps. Measured on official clips (docs/costume-recipe.md, 13): in two of three pose changes a foot is taken off
// the floor and put down somewhere else, and the hips go 8 to 30 % of his height with it. A pose that only moves the head and
// the arms over two planted feet is a puppet. These give the beats for the lower half; the pose's own beats go beside them.
import type { Beat } from '../../rig/act';
import { at, expR, mat, place, type V3 } from '../../rig/skeleton';
import type { Now } from './build';
import { mul, soft } from './frame';

type To = Record<string, number>;
type B = Beat<string>;

/** One step: foot `i` (0 his right, 1 his left) goes to `x` (units from its place in the stance; `y`: how far from the floor it
 *  stays, for a foot held up), its heel first off the floor, last by the toes, down on the heel, then flat. `lift` how high it passes, `heel` how far
 *  its heel is up at the start, `strike` how far its toes are up as it lands; `flat` what its heel stays at (above 0: on tiptoe). */
export function step(i: 0 | 1, at: number, x: number, o: { in?: number; lift?: number; heel?: number; strike?: number; flat?: number; y?: number } = {}): B[] {
  const d = o.in ?? 0.26, y = o.y ?? 0, end = o.flat ?? 0;
  if (y) return [{ at, in: d, feel: 'pop', to: { [`x${i}`]: x } }, { at, in: d * 0.8, feel: 'pop', to: { [`y${i}`]: -y, [`heel${i}`]: o.flat ?? 34 } }];
  return [
    { at, in: d * 0.92, feel: 'soft', to: { [`x${i}`]: x } },
    { at, in: d * 0.42, feel: 'soft', to: { [`y${i}`]: -(o.lift ?? 13), [`heel${i}`]: o.heel ?? 26 } },
    { at: at + d * 0.44, in: d * 0.5, feel: 'drift', to: { [`y${i}`]: 0, [`heel${i}`]: end - (end ? 0 : (o.strike ?? 12)) } },
    ...(end ? [] : [{ at: at + d * 0.92, in: 0.07, feel: 'soft' as const, to: { [`heel${i}`]: 0 } }]),
  ];
}
/** His weight on one leg: the hips over it and up on that side, the back bent the other way, the shoulders level again, the head
 *  a little towards the free side. `k` how far (1: at ease; 1.6: a real lean). Spread into a pose. */
export const weight = (on: 0 | 1, k = 1, more: To = {}): To => { const s = on ? 1 : -1; return { px: s * 13 * k, py: 1.5 * k, roll: s * 6 * k, bend: -s * 7 * k, bend2: -s * 4 * k, hr: -s * 3 * k, ...more }; };
/** The dip before he goes anywhere, against the way he will go (`x`: which way, in units). */
export const windUp = (at: number, x: number, o: { in?: number; down?: number } = {}): B => ({ at, in: o.in ?? 0.13, feel: 'soft', to: { px: -x * 0.35, py: o.down ?? 12, roll: -Math.sign(x) * 5, tall: 0.95, press: 0.03 } });

/** He comes in on his own feet: `go` where he is now (what the channel `go` gets), and for each foot the places it is put down, one
 *  after the other: when it leaves the floor, when it is down, where (units from its place in the stance; the first is where it
 *  stands before). A foot on the floor stays where it is while he goes over it. */
export function strides(t: number, C: To, go: number, feet: [first: number, ...then: [from: number, to: number, x: number][]][], lift = 20): void {
  C.go += go;
  feet.forEach(([first, ...then], i) => {
    let x = first, y = 0, heel = 0;
    for (const [a, b, to] of then) { const u = (t - a) / (b - a); if (u <= 0) break; if (u >= 1) { x = to; continue; } const e = u * u * (3 - 2 * u); x += (to - x) * e; y = -lift * Math.sin(Math.PI * u) ** 0.8; heel = 34 * Math.max(0, 1 - u * 1.8) - 18 * Math.max(0, (u - 0.55) / 0.45) * (u < 0.94 ? 1 : (1 - u) / 0.06); }
    C[`x${i}`] += x - go; C[`y${i}`] += y; C[`heel${i}`] += heel;
  });
}

/** What hangs lower than the floor lies down on it, all to one side (`way`: 1 to the right), its length kept. The nearer a link of the
 *  chain `k` comes to the floor, the less it can swing the other way, so it never flips over. `room`: how far its cloth reaches past
 *  the chain. From a costume's `own`. */
export function onFloor({ K, F }: Now, k: string, way: 1 | -1, room = 10): void {
  const m = K[k].m, pts = F.chains[k].s.pts, floor = F.ground - room;
  let from: V3 = at(m[0]);
  m.forEach((M, i) => {
    const a = at(M), b = place(M, F.rests[`${k}.${i}`], pts[i + 1]), dx = (b[0] - a[0]) * way, dy = b[1] - a[1], L = Math.hypot(dx, dy), high = Math.max(-L, floor - from[1]);
    const least = high < L ? Math.sqrt(L * L - high * high) : -L * soft((high - L) / L), out = Math.max(dx, least), down = Math.min(high, Math.sign(dy || 1) * Math.sqrt(Math.max(0, L * L - out * out)));
    M.set(mat(mul(expR([0, 0, Math.atan2(down, out * way) - Math.atan2(dy, dx * way)]), M), from));
    from = [from[0] + out * way, from[1] + down, from[2]];
  });
}
