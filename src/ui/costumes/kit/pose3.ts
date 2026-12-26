// Poses for body3.ts told by places: where each hand is, where each ankle is. `posing(base)` keeps what a pose stands on.
import type { Pose } from './build';
import { kick, put, type Put } from './body3';

type V3 = [number, number, number];
type Free = Parameters<typeof kick>[2];
/** An ankle told from the middle of his hips: how far ahead of him, how far down; `toes`: how far they point up (0 ahead, -90 at the floor). */
export type Stride = [ahead: number, down: number, toes: number, apart?: number];
export function posing(base: Pose) {
  const all = (o: Pose) => ({ px: 0, py: 0, ...base, ...o }) as Record<string, number>;
  /** ... with his hands put there. */
  const at = (o: Pose, ...h: [Put?, Put?]): Pose => { const C = all(o); return { ...o, ...(h[0] ? put(C, 0, h[0]) : {}), ...(h[1] ? put(C, 1, h[1]) : {}) }; };
  /** ... with feet of their own to place. */
  const legs = (o: Pose, ...f: [Free?, Free?]): Pose => { const C = all(o); return { ...o, ...(f[0] ? kick(C, 0, f[0]) : { ok0: 0 }), ...(f[1] ? kick(C, 1, f[1]) : { ok1: 0 }) }; };
  /** ... with his legs in the air. */
  const strides = (o: Pose, ...f: Stride[]): Pose => {
    const C = all(o), y = (C.face * Math.PI) / 180, fw = [Math.sin(y), Math.cos(y)], out = [Math.cos(y), -Math.sin(y)], hip = 130 + C.py;
    return legs(o, ...(f.map(([a, d, toes, apart = 15], i) => { const q = (toes * Math.PI) / 180, w = (i ? 1 : -1) * apart, p: V3 = [C.px + fw[0] * a + out[0] * w, hip + d, C.pz + fw[1] * a + out[1] * w]; return { at: p, toes: [fw[0] * Math.cos(q), -Math.sin(q), fw[1] * Math.cos(q)] as V3, sole: [fw[0] * Math.sin(q), Math.cos(q), fw[1] * Math.sin(q)] as V3 }; }) as [Free, Free]));
  };
  return { at, legs, strides };
}
