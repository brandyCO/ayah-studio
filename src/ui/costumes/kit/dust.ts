// Dust: a fall, a jump or a hard step throws up a few flat little clouds. They shoot out along the floor, are stopped by the air,
// swell and are eaten away to nothing; no fading, so they stay as clean as the rest of the drawing.
import type { Now } from './build';
import { mat, type V3 } from '../../rig/skeleton';

export interface Burst { /** When and where on the floor (picture x, y). */ at: number; x: number; y: number; /** How far they shoot to each side, how high they rise, how big, how long they last. */ wide: number; high?: number; size: number; long?: number; /** Where they mostly go (-1 left .. 1 right). */ to?: number }
/** How many clouds a burst has: the first ones lie behind him, the last ones before him. */
const COUNT = 7, BEFORE = 2, n = (x: number) => x.toFixed(1);
/** A cloud of a few round lumps, 20 across, its underside in shade. */
const cloud = (k: number, light: string, shade: string) => {
  const r = [[-7.5, 1.5, 6], [1, -3, 9.5], [8.5, 2, 5]].map(([x, y, q], i) => [x, y * (k % 2 ? 0.6 : 1), q * (1 + 0.12 * Math.sin(k * 2.3 + i * 1.9))]), all = (dy: number) => r.map(([x, y, q]) => `M${n(x - q)} ${n(y + dy)} a${n(q)} ${n(q)} 0 1 0 ${n(q * 2)} 0 a${n(q)} ${n(q)} 0 1 0 ${n(-q * 2)} 0Z`).join('');
  return `<path d="${all(0)}M-9 2 L9 2 L9 7 L-9 7Z" fill="${shade}"/><path d="${r.map(([x, y, q]) => { const p = q * 0.8; return `M${n(x - p)} ${n(y - q * 0.2)} a${n(p)} ${n(p)} 0 1 0 ${n(p * 2)} 0 a${n(p)} ${n(p)} 0 1 0 ${n(-p * 2)} 0Z`; }).join('')}" fill="${light}"/>`;
};
export class Dust {
  constructor(readonly id: string, readonly bursts: Burst[], readonly light = '#F4E6C8', readonly shade = '#DCC59A') {}
  own = () => Object.fromEntries(Array.from({ length: COUNT }, (_, j) => [`${this.id}${j}`, { on: 'world', at: [0, 0, 0] as V3 }]));
  private art = (from: number, to: number) => Array.from({ length: to - from }, (_, i) => ({ name: `${this.id}${from + i}`, svg: cloud(from + i, this.light, this.shade), on: `${this.id}${from + i}`, cell: 30, placed: true as const }));
  /** What goes behind him and what before him in the costume's list of pieces. */
  behind = () => this.art(0, COUNT - BEFORE); before = () => this.art(COUNT - BEFORE, COUNT);
  step({ P, t }: Now) {
    const b = this.bursts.filter((q) => t >= q.at && t < q.at + (q.long ?? 0.5) * 1.25).pop();
    for (let j = 0; j < COUNT; j++) {
      let s = 0.001, x = 0, y = 0;
      if (b) {
        // (each one its own: how far, how big, how long; the outer ones low and small, the inner ones higher)
        const own = (k: number) => 0.5 + 0.5 * Math.sin(j * 12.9 + k * 7.7), way = ((j * 3) % COUNT) / (COUNT - 1) * 2 - 1, far = Math.max(-1, Math.min(1, way * 0.9 + (b.to ?? 0) * 0.5)), life = (b.long ?? 0.5) * (0.55 + 0.75 * own(1)), u = (t - b.at) / life;
        if (u < 1) { const gone = 1 - Math.exp(-(t - b.at) / 0.11); x = b.x + far * b.wide * gone; y = b.y - (b.high ?? 12) * (0.1 + 1.3 * (1 - 0.6 * Math.abs(way)) * own(2)) * gone - 5 * u; s = b.size * (1.05 - 0.4 * Math.abs(way)) * (0.8 + 0.4 * own(3)) * Math.min(1, u / 0.16) ** 0.6 * (1 - Math.max(0, (u - 0.3) / 0.7) ** 1.7); }
      }
      P[`${this.id}${j}`] = mat([s, 0, 0, 0, s, 0, 0, 0, 1], [x, y, 0]);
    }
  }
}
