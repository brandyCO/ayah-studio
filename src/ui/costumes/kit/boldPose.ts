// Limbs of a body3.ts figure put where a still wants them, its bones as long as they are: an arm by its wrist, a leg by its ankle, each
// bent to the side its joint goes to; a hand by where its fingers and its palm look, with the fingers of another moment laid on it.
import type { Bones, P3 } from './bold';

type M12 = number[];
const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], by = (a: P3, k: number): P3 => [a[0] * k, a[1] * k, a[2] * k], add = (a: P3, b: P3): P3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const unit = (a: P3): P3 => by(a, 1 / (Math.hypot(...a) || 1)), cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const at = (m: ArrayLike<number>): P3 => [m[9], m[10], m[11]];
/** A bone from its x, y and z directions and its place (rows first, as body3.ts has them). */
const bone = (x: P3, y: P3, z: P3, p: P3): M12 => [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2], ...p];
/** A bone that runs along `y`, its front as near to `z` as that allows. */
const along = (y: P3, z: P3, p: P3): M12 => { const Y = unit(y), Z = unit(sub(z, by(Y, dot(z, Y)))); return bone(cross(Y, Z), Y, Z, p); };
const spot = (m: ArrayLike<number>, a: P3): P3 => [m[9] + m[0] * a[0] + m[1] * a[1] + m[2] * a[2], m[10] + m[3] * a[0] + m[4] * a[1] + m[5] * a[2], m[11] + m[6] * a[0] + m[7] * a[1] + m[8] * a[2]];
/** Where a bone is seen from another, and a bone seen from another put into the picture. */
const within = (o: ArrayLike<number>, m: ArrayLike<number>): M12 => { const d = sub(at(m), at(o)), c = (M: ArrayLike<number>, j: number): P3 => [M[j], M[3 + j], M[6 + j]], out: M12 = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) out.push(dot(c(o, i), c(m, j))); return [...out, ...[0, 1, 2].map((i) => dot(c(o, i), d))]; };
const laid = (o: ArrayLike<number>, m: M12): M12 => { const out: M12 = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) out.push(o[i * 3] * m[j] + o[i * 3 + 1] * m[3 + j] + o[i * 3 + 2] * m[6 + j]); return [...out, ...spot(o, [m[9], m[10], m[11]])]; };
/** The middle joint of two bones of lengths `a` and `b` from `from` to `to` (no farther than they reach), bent towards `out`. */
function joint(from: P3, to: P3, a: number, b: number, out: P3): { mid: P3; end: P3 } {
  const d = sub(to, from), far = Math.min(Math.hypot(...d), (a + b) * 0.995), n = unit(d), u = (a * a - b * b + far * far) / (2 * far), h = Math.sqrt(Math.max(0, a * a - u * u)), s = unit(sub(out, by(n, dot(out, n))));
  return { mid: add(from, add(by(n, u), by(s, h))), end: add(from, by(n, far)) };
}
const span = (P: Bones, a: string, b: string) => Math.hypot(...sub(at(P[a]), at(P[b])));

export interface ArmTo { /** Its wrist; to where the elbow points; where its fingers and its palm look. */ wrist: P3; elbow: P3; fingers: P3; palm: P3; /** The moment its fingers are taken from. */ grip?: Bones }
export interface LegTo { /** Its ankle; to where the knee points; where its toes point, and which way its sole looks. */ ankle: P3; knee: P3; toes: P3; sole?: P3 }
const FINGERS = (i: 0 | 1) => [...[0, 1, 2, 3].flatMap((k) => [`fi${i}${k}`, `fj${i}${k}`]), `ta${i}`, `tb${i}`];

export function armTo(P: Bones, i: 0 | 1, to: ArmTo): void {
  const from = at(P[`ua${i}`]), { mid, end } = joint(from, to.wrist, span(P, `ua${i}`, `fa${i}`), span(P, `fa${i}`, `wr${i}`), to.elbow), grip = to.grip ?? P, own = Object.fromEntries(FINGERS(i).map((q) => [q, within(grip[`pa${i}`], grip[q])]));
  P[`ua${i}`] = along(sub(mid, from), to.elbow, from); P[`fa${i}`] = along(sub(end, mid), to.elbow, mid); P[`wr${i}`] = along(sub(end, mid), to.palm, end);
  const y = unit(to.fingers), x = unit(sub(to.palm, by(y, dot(to.palm, y)))), X = i ? by(x, -1) : x; // (his left hand is the other's mirror picture)
  P[`pa${i}`] = bone(X, y, cross(X, y), end); for (const q of FINGERS(i)) P[q] = laid(P[`pa${i}`], own[q]);
}
export function legTo(P: Bones, i: 0 | 1, to: LegTo): void {
  const from = at(P[`th${i}`]), { mid, end } = joint(from, to.ankle, span(P, `th${i}`, `sn${i}`), span(P, `sn${i}`, `ft${i}`), to.knee), toe = within(P[`ft${i}`], P[`tt${i}`]);
  P[`th${i}`] = along(sub(mid, from), to.knee, from); P[`sn${i}`] = along(sub(end, mid), to.knee, mid);
  const z = unit(to.toes), sole = to.sole ?? [0, 1, 0]; P[`ft${i}`] = along(sub(sole, by(z, dot(sole, z))), z, end); P[`tt${i}`] = bone([P[`ft${i}`][0], P[`ft${i}`][3], P[`ft${i}`][6]], [P[`ft${i}`][1], P[`ft${i}`][4], P[`ft${i}`][7]], [P[`ft${i}`][2], P[`ft${i}`][5], P[`ft${i}`][8]], spot(P[`ft${i}`], [0, Math.max(14, toe[10]), Math.max(12, toe[11])]));
}
/** Bones moved together. */
export function moved(P: Bones, bones: string[], [x, y, z]: P3): void { for (const q of bones) P[q] = Array.from(P[q], (v, i) => (i === 9 ? v + x : i === 10 ? v + y : i === 11 ? v + z : v)); }
/** Bones turned together in the picture, `deg` clockwise about a place. */
export function turned(P: Bones, bones: string[], [cx, cy]: [number, number], deg: number): void {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  for (const q of bones) { const m = Array.from(P[q]), out = [...m]; for (let j = 0; j < 3; j++) { out[j] = m[j] * c - m[3 + j] * s; out[3 + j] = m[j] * s + m[3 + j] * c; } const x = m[9] - cx, y = m[10] - cy; out[9] = cx + x * c - y * s; out[10] = cy + x * s + y * c; P[q] = out; }
}
/** All of him above his legs; one leg; one arm (its hand with it). */
export const TRUNK = ['hips', 'hem', 'belly', 'ribs', 'head', 'sh0', 'sh1', 'th0', 'th1', 'ua0', 'ua1', 'fa0', 'fa1', 'wr0', 'wr1', 'pa0', 'pa1', ...FINGERS(0), ...FINGERS(1)];
