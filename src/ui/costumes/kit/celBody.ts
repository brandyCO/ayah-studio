// A man's body in the bold look, on the bones of body3.ts, for ../../rig/cel.ts: arms with hands, legs with feet, skin that runs on
// without a seam from the shoulder to the fingertip and from the knee to the toes. Every part is a hull of eggs on its bones; where
// one grows out of another its edge fades (`to`), so a joint is a crease, not a cut. Clothes are the costume's own.
import { hull, type Cel, type Egg, type P2, type Ring, type Style, type Tone } from '../../rig/cel';

export type P3 = [number, number, number];
export type Bones = Record<string, ArrayLike<number>>;
/** A shape and how near to us it is: the parts of a limb lie in that order. */
export interface Piece { name: string; ring: Ring; style: Style; z: number }

/** What each of a body's bones hangs from (Body3 makes them; rig/trackpack.ts keeps them so). */
export const HANGS: Record<string, string> = { ribs: 'hips', belly: 'hips', hem: 'hips', head: 'ribs' };
for (const i of [0, 1]) {
  const row = (...b: string[]) => b.forEach((q, k) => { if (k) HANGS[q] = b[k - 1]; }); row('hips', `th${i}`, `sn${i}`, `ft${i}`, `tt${i}`); row('ribs', `sh${i}`, `ua${i}`, `fa${i}`, `wr${i}`, `pa${i}`, `ta${i}`, `tb${i}`); row('belly', `end${i}0`, `end${i}1`, `end${i}2`);
  for (const k of [0, 1, 2, 3]) row(`pa${i}`, `fi${i}${k}`, `fj${i}${k}`);
}

export class CelBody {
  /** `grown`: bones drawn larger than they are, about a place that stays (a hand about its wrist, a foot about its sole). */
  private grown: Record<string, { x: number; y: number; k: number }> = {}; private last: Record<string, string[]>;
  /** `last` keeps the order of a limb's parts from moment to moment: two that lie equally far do not take turns. */
  constructor(readonly P: Bones, readonly skin: Tone, o: { hand: number; foot: number }, last: Record<string, string[]> = {}) {
    this.last = last;
    for (const i of [0, 1]) { const w = this.at(`wr${i}`), f = this.at(`ft${i}`, [0, 17, 2]); for (const q of [`pa${i}`, `wr${i}`, `ta${i}`, `tb${i}`, ...[0, 1, 2, 3].flatMap((k) => [`fi${i}${k}`, `fj${i}${k}`])]) this.grown[q] = { x: w[0], y: w[1], k: o.hand }; for (const q of [`ft${i}`, `tt${i}`]) this.grown[q] = { x: f[0], y: f[1], k: o.foot }; }
  }
  at(bone: string, a: P3 = [0, 0, 0]): P2 { const M = this.P[bone], x = M[9] + M[0] * a[0] + M[1] * a[1] + M[2] * a[2], y = M[10] + M[3] * a[0] + M[4] * a[1] + M[5] * a[2], g = this.grown[bone]; return g ? [g.x + (x - g.x) * g.k, g.y + (y - g.y) * g.k] : [x, y]; }
  z(bone: string, a: P3 = [0, 0, 0]) { const M = this.P[bone]; return M[11] + M[6] * a[0] + M[7] * a[1] + M[8] * a[2]; }
  /** A way of a bone as it is seen (shorter the more it points at us). */
  way(bone: string, a: P3): P2 { const M = this.P[bone]; return [M[0] * a[0] + M[1] * a[1] + M[2] * a[2], M[3] * a[0] + M[4] * a[1] + M[5] * a[2]]; }
  /** How much a way of a bone points at us (-1..1). */
  near(bone: string, a: P3) { const M = this.P[bone]; return M[6] * a[0] + M[7] * a[1] + M[8] * a[2]; }
  /** The way from one place to another as it is seen, for `to`. */
  toward(from: [string, P3], to: [string, P3], much = 1): P2 { const a = this.at(...from), b = this.at(...to), l = Math.hypot(b[0] - a[0], b[1] - a[1], this.z(...to) - this.z(...from)) || 1; return [((b[0] - a[0]) / l) * much, ((b[1] - a[1]) / l) * much]; }
  egg(bone: string, a: P3, r: P3 | number, w = 1, to?: P2): Egg { const M = this.P[bone], k = this.grown[bone]?.k ?? 1, [x, y] = this.at(bone, a), [p, q, s] = typeof r === 'number' ? [r * k, r * k, r * k] : [r[0] * k, r[1] * k, r[2] * k]; return { x, y, a: [M[0] * p, M[1] * q, M[2] * s, M[3] * p, M[4] * q, M[5] * s], w, to }; }
  /** The parts laid from behind to in front (`what`: whose order this is; `dim`: how far all of them lie in shade). */
  lay(c: Cel, what: string, parts: Piece[], dim = 0, give = 1.6) {
    const was = this.last[what], z = new Map(parts.map((p) => [p.name, p.z])); let o = [...parts].sort((a, b) => a.z - b.z).map((p) => p.name);
    if (was && was.length === o.length) { o = [...was]; for (let k = 0; k < o.length; k++) for (let i = 0; i + 1 < o.length; i++) if (z.get(o[i])! > z.get(o[i + 1])! + give) [o[i], o[i + 1]] = [o[i + 1], o[i]]; }
    this.last[what] = o; for (const n of o) { const p = parts.find((q) => q.name === n)!; if (dim) p.ring.dim = dim; c.add(p.name, p.ring, p.style); }
  }

  /** How far limb `i` lies in the shade of what is before it: the leg behind the other one, the arm behind his chest. */
  behind(what: 'leg' | 'arm', i: 0 | 1) { const deep = (j: number) => (what === 'leg' ? (this.z(`th${j}`, [0, 22, 0]) + this.z(`sn${j}`, [0, 18, 0])) / 2 : (this.z(`fa${j}`) + this.z(`wr${j}`)) / 2), by = what === 'leg' ? deep(1 - i) - deep(i) - 5 : this.z('ribs') - deep(i) + 6, u = Math.max(0, Math.min(1, by / 24)); return 0.62 * u * u * (3 - 2 * u); }

  /** His arm from out of the sleeve to the wrist. */
  arm(i: 0 | 1, from = 15): Piece[] {
    const ua = `ua${i}`, fa = `fa${i}`, wr = `wr${i}`, lit = `skin-a${i}`, S: Style = { tone: this.skin, line: 0.9, shade: [4.4, 4.2], rim: 2, lit }, up = this.way(ua, [0, -1, 0]);
    return [
      { name: `ua${i}`, z: this.z(ua, [0, 26, 0]), style: S, ring: hull(16, [this.egg(ua, [0, from, 0], [9.4, 1, 9.4], 0), this.egg(ua, [0, 24, 0], 9.7), this.egg(fa, [0, 0, -0.6], [9.9, 9.9, 10.4], 1, this.way(fa, [0, 1, 0]))]) },
      // (strongest a third below the elbow, drawn in at the wrist)
      { name: `fa${i}`, z: this.z(fa, [0, 14, 0]), style: { ...S, cast: [1.6, 2.4], dark: 0.2 }, ring: hull(20, [this.egg(fa, [0, 0, -0.6], [9.9, 9.9, 10.4], 1, up), this.egg(fa, [0, 11, 0], [12, 11, 12.4]), this.egg(wr, [0, -1, 0], [7.4 / 1.34, 4, 8.4 / 1.34], 1, this.way(fa, [0, 1, 0]))]) },
    ];
  }
  /** His hand: the back of it a wedge that opens to the knuckles, fingers that taper and part only where they leave it, a thumb on its own root. */
  hand(i: 0 | 1): Piece[] {
    const p = `pa${i}`, lit = `skin-a${i}`, S: Style = { tone: this.skin, line: 0.8, shade: [2.6, 2.8], rim: 1.5, lit }, out: Piece[] = [], bones = [0, 1, 2, 3], on = this.way(p, [0, 1, 0]);
    // (how far the fingers are folded away behind it: then the row of knuckles is an edge)
    const away = bones.reduce((m, k) => m + Math.max(0, Math.min(1, (this.z(p, [0, 14, 0]) - this.z(`fj${i}${k}`) - 1) / 5)), 0) / 4;
    out.push({ name: `pa${i}`, z: this.z(p, [0, 10, 0]), style: { ...S, shade: [3.6, 3.6] }, ring: hull(24, [this.egg(p, [0, -1, 0.2], [5.6, 4.4, 6.5], 1, this.way(p, [0, -1, 0])), this.egg(p, [0, 6, 0.6], [6.2, 6, 7.6]), this.egg(p, [0, 14.6, 6.6], [5, 4.6, 5.2], 1, [on[0] * (1 - away), on[1] * (1 - away)]), this.egg(p, [0, 12.8, -6.2], [4.6, 4.4, 4.8], 1, [on[0] * (1 - away), on[1] * (1 - away)])]) });
    const R = [[4.7, 4.5, 3.5], [4.8, 4.6, 3.6], [4.7, 4.4, 3.5], [4.3, 4, 3.1]], L = [8.2, 8.8, 8.4, 7];
    for (const k of bones) {
      const a = `fi${i}${k}`, b = `fj${i}${k}`, [r0, r1, r2] = R[k], bent = 1 - Math.max(0, Math.min(1, this.dot(a, b))), back = this.way(a, [0, -1, 0]), z = this.z(b, [0, 1, 0]);
      out.push({ name: `fi${i}${k}`, z: this.z(a, [0, 7, 0]), style: S, ring: hull(14, [this.egg(a, [0, -3, 0], [r0 * 0.94, r0 * 0.94, r0 * 0.94], 0), this.egg(a, [0, 1.5, 0], r0, 0.45, back), this.egg(b, [0, 0, 0], r1, 1, this.way(a, [0, 1, 0]))]) });
      out.push({ name: `fj${i}${k}`, z: z + (this.z(b, [0, L[k], 0]) - z) * 0.6, style: S, ring: hull(16, [this.egg(b, [0, 0, 0], r1, 1, bent < 0.98 ? this.way(b, [0, -1 + bent, 0]) : undefined), this.egg(b, [0, L[k] * 0.55, 0], [r1 * 0.94, r1 * 0.9, r1 * 0.96]), this.egg(b, [0, L[k] + 1, 0], r2)]) });
    }
    const a = `ta${i}`, b = `tb${i}`, root = this.toward([a, [0, 0, 0]], [p, [0, 8, 0]], 1.15);
    // (a thumb that points straight at us would be a ball on his wrist: then it lies along the hand, the more the less is seen of it)
    const g = this.grown[a].k, [x0, y0] = this.at(a), [x1, y1] = this.at(b, [0, 8.6, 0]), seen = Math.hypot(x1 - x0, y1 - y0), whole = Math.hypot(seen, (this.z(b, [0, 8.6, 0]) - this.z(a)) * g) || 1, u = Math.max(0, Math.min(1, (0.68 - seen / whole) / 0.5)), far = 0.62 * whole * u * u * (3 - 2 * u), lies = (e: Egg, k: number): Egg => ({ ...e, x: e.x + on[0] * far * k, y: e.y + on[1] * far * k });
    out.push({ name: `ta${i}`, z: this.z(a, [0, 5, 0]) + 0.6, style: S, ring: hull(16, [this.egg(p, [0, 3, 2.5], [5.2, 4.8, 5.4], 0), this.egg(a, [0, 1, -0.6], [5.6, 5, 5.8], 0.7, root), lies(this.egg(b, [0, 0, 0], 4.9, 1, this.way(a, [0, 1, 0])), 0.45)]) });
    out.push({ name: `tb${i}`, z: this.z(b, [0, 5, 0]) + 1, style: S, ring: hull(16, [lies(this.egg(b, [0, 0, 0], 4.9, 1, this.way(b, [0, -1, 0])), 0.45), lies(this.egg(b, [0, 5, 0], [4.7, 4.6, 5.1]), 0.78), lies(this.egg(b, [0, 8.6, 0], [3.6, 3.6, 3.9]), 1)]) });
    return out;
  }
  /** How far a bone goes the way of the one before it. */
  private dot(a: string, b: string) { const A = this.P[a], B = this.P[b]; return A[1] * B[1] + A[4] * B[4] + A[7] * B[7]; }

  /** His calf from under the trousers, his ankle and foot: heel, arch, instep, ball, five toes from the big one down. */
  leg(i: 0 | 1, from = 15): Piece[] {
    const sn = `sn${i}`, ft = `ft${i}`, tt = `tt${i}`, x = i ? -1 : 1, lit = `skin-l${i}`, S: Style = { tone: this.skin, line: 0.9, shade: [3.8, 3.6], rim: 1.9, lit }, up = this.way(sn, [0, -1, 0]), toes = this.way(tt, [0, 0, 1]), out: Piece[] = [];
    out.push({ name: `sn${i}`, z: this.z(sn, [0, 24, 0]), style: S, ring: hull(18, [this.egg(sn, [0, from, -1], [9.6, 1, 9.6], 0), this.egg(sn, [0, 20, -2], [9.6, 6, 10]), this.egg(ft, [0, 0, -1], [6, 6, 6.4], 1, this.way(sn, [0, 1, 0]))]) });
    out.push({ name: `heel${i}`, z: this.z(ft, [0, 6, -4]), style: S, ring: hull(18, [this.egg(ft, [0, 0, -1], [6, 6, 6.4], 1, up), this.egg(ft, [0, 10, -8.4], [6.8, 7, 6.6]), this.egg(ft, [0, 8.6, 3], [6.8, 7, 6], 0.2)]) });
    out.push({ name: `ft${i}`, z: this.z(ft, [0, 8, 8]), style: S, ring: hull(20, [this.egg(ft, [0, 0.6, 0.4], [5.8, 5.6, 6], 1, up), this.egg(sn, [0, 27.5, 1.6], [6, 2, 5.4], 0), this.egg(ft, [0, 9, 0], [6.8, 6.4, 6], 0), this.egg(ft, [x * 1.2, 7, 7], [7.6, 6.6, 6]), this.egg(ft, [x * 4, 12, 14.4], [6, 5, 5.6], 1, toes), this.egg(ft, [x * -5.4, 12.8, 11.4], [5.4, 4.2, 5], 1, toes)]) });
    const T = [[5.4, 9, 4.7], [-0.8, 9.2, 3.5], [-4.6, 7.4, 3.3], [-7.9, 5, 3.05], [-10.7, 2.2, 2.8]];
    T.forEach(([tx, tz, r], k) => out.push({ name: `t${i}${k}`, z: this.z(tt, [x * tx, -r, tz]), style: { ...S, shade: [2, 2.2], rim: 1.3, line: 0.8 }, ring: hull(k ? 14 : 16, [this.egg(tt, [x * tx * 0.9, -r - (k ? 0.6 : 1), tz - (k ? 9 : 11)], [r, r * 0.9, r], 0), this.egg(tt, [x * tx, -r, tz - 3], [r, r * 0.94, r * 0.9], 0.75, this.way(tt, [0, 0, -1])), this.egg(tt, [x * tx, -r, tz + 0.4], [r * 1.02, r, r * 0.96])]) }));
    return out;
  }
}
