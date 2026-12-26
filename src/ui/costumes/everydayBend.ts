// A body that bends: the everyday drawings (./everyday.ts) are turned solids on one upright axis, so on their own they can
// only stand. Here that axis is laid along a bent line instead: the chest leans over the hips, the lap runs forward from
// them and the shins drop from the knees, and every place on the body goes with the part of the line at its height. So a
// man can sit on the floor, lean on a wall or run bent forward in the same drawing, at any angle.
//
// Only places are moved (`at`); the view's own sides (`x`, `z`) stay those of the upright body, since solids also ask them
// for directions (an egg's axes). An egg rides with its centre and keeps its own shape.
import { View, type P2, type P3, type Posture } from '../dayCostume3d';

export interface Bend {
  /** Where the body bends at the hips (units down from the head's centre). */ hip?: number;
  /** How far the chest leans over the hips (degrees; towards his front above 0). */ lean?: number;
  /** The lap: how far the thighs turn forward from hanging down (90: sitting), and how long they are. */ sit?: number; thigh?: number;
  /** The shins' angle from hanging straight down (towards his front above 0). */ shin?: number;
  /** All of him lower (units), and moved towards his front (z). */ drop?: number; fwd?: number;
  /** How long each bend is (units of body line): soft, the cloth goes round it. */ soft?: number;
  /** The whole body leaning to his right side (degrees; his left below 0) from the floor, turning about one foot (`px`): the soles stay flat. */
  side?: number; px?: number;
  /** How much the cloth below the hips hangs back towards upright while leaning sideways (0 none, 1 plumb at the hem). */
  hang?: number;
  /** How thick the lap is against the standing skirt (a sitting man's thighs are thinner than his robe's bell). */ lap?: number;
  /** His chest and shoulders turned against his hips (degrees, the same way as the view's own turn): the hips stay at the view's angle. */ twist?: number;
  /** A camera low by the floor, looking up at him: what is near the floor is drawn wider, what is high narrower (0 none, 0.1 to 0.2 a low camera). */ cam?: number;
}
const RAD = Math.PI / 180, sm = (t: number) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };

export class Bent extends View {
  private P = new Map<number, [number, number, number]>();
  private lo = -140;
  /** `arms`: the arms are carried by the chest whatever their height (a hand down by the knee does not turn with the lap). */
  constructor(deg: number, post: Posture | undefined, public b: Bend, public arms = false) {
    super(deg, post);
    const H = b.hip ?? 140, T = b.thigh ?? 32, w = b.soft ?? 9, up = -(b.lean ?? 0) * RAD, th = (b.sit ?? 0) * RAD, sh = (b.shin ?? 0) * RAD;
    const phi = (s: number) => arms ? up : up + (th - up) * sm((s - H + w) / (2 * w)) + (sh - th) * sm((s - H - T + w) / (2 * w));
    // (the line from the hips up and down, a unit at a time)
    let y = H, z = 0; this.P.set(Math.round(H), [y, z, phi(H)]);
    for (let s = H - 1; s >= this.lo; s--) { const a = phi(s + 0.5); y -= Math.cos(a); z -= Math.sin(a); this.P.set(s, [y, z, phi(s)]); }
    y = H; z = 0; for (let s = H + 1; s <= 300; s++) { const a = phi(s - 0.5); y += Math.cos(a); z += Math.sin(a); this.P.set(s, [y, z, phi(s)]); }
  }
  /** Where a place of the upright body goes. */
  map(p: P3): P3 {
    const s = Math.max(this.lo, Math.min(299, p[1])), i = Math.floor(s), f = s - i, A = this.P.get(i)!, B = this.P.get(i + 1)!, y = A[0] + (B[0] - A[0]) * f, z = A[1] + (B[1] - A[1]) * f, a = A[2] + (B[2] - A[2]) * f;
    const H = this.b.hip ?? 140, w = this.b.soft ?? 9, k = this.arms ? 1 : 1 + ((this.b.lap ?? 1) - 1) * sm((s - H + w) / (2 * w)), d = p[2] * k;
    let X = p[0], Y = y - d * Math.sin(a) + (this.b.drop ?? 0);
    if (this.b.side) { const al = this.b.side * RAD * (1 - (this.b.hang ?? 0.45) * sm((Y - 130) / 75)) * sm((214 - Y) / 8), px = this.b.px ?? 0, c = Math.cos(al), q = Math.sin(al), dx = X - px, dy = Y - 214; X = px + dx * c + dy * q; Y = 214 - dx * q + dy * c; }
    return [X, Y, z + d * Math.cos(a) + (this.b.fwd ?? 0)];
  }
  /** How far round the body is turned at a height of the upright body: the hips' own angle below, the chest's above. */
  twistAt(y: number): number { const t = this.b.twist ?? 0, H = this.b.hip ?? 140; return this.arms ? t : t * sm((H - 8 - y) / 46); }
  at(p: P3): P2 {
    const q = this.map(p), t = this.twistAt(p[1]), a = (this.deg + t) * RAD, c = t ? Math.cos(a) : this.c, s = t ? Math.sin(a) : this.s;
    let X: number, Y: number;
    if (!this.post) { X = q[0] * c + q[2] * s; Y = q[1]; } else { const [m, k] = this.stand(q[1]); X = (q[0] + m) * c + q[2] * s; Y = q[1] + k * q[0]; }
    const cam = this.b.cam ?? 0;
    return cam ? [X * (1 + (cam * (Y - 96)) / 118), Y] : [X, Y];
  }
  /** How the body line turns at a height, as seen (degrees, clockwise): what a flat picture laid on it turns by. */
  turn(y: number): number { const a = this.at([0, y - 4, 0]), b = this.at([0, y + 4, 0]); return Math.atan2(b[0] - a[0], b[1] - a[1]) / -RAD; }
}
