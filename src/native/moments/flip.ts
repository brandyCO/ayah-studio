// A move that turns about the vertical axis (the coin toss, the Diamond's spin), resampled into 2D keyframes the
// phone can play: the turn becomes a horizontal squeeze (cos), each segment keeps its own easing.
import { easeOf } from '../moment';

type KF = Keyframe & { translate?: string; rotate?: string; scale?: string };

function bez(e: number[] | null, p: number) {
  if (!e) return p;
  const [x1, y1, x2, y2] = e;
  const f = (t: number, a: number, b: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  let lo = 0, hi = 1, t = p;
  for (let i = 0; i < 24; i++) { t = (lo + hi) / 2; if (f(t, x1, x2) < p) lo = t; else hi = t; }
  return f(t, y1, y2);
}
/** A turn about the vertical axis (a coin tossed, a gem spun) as the width it leaves: sampled densely. */
export function resampleFlip(kfs: (KF & { ry?: number })[]): KF[] {
  const n = kfs.length;
  const off = kfs.map((k, i) => (typeof k.offset === 'number' ? k.offset : n > 1 ? i / (n - 1) : 1));
  const track = (get: (k: KF & { ry?: number }) => number | undefined, d: number) => {
    const pts = kfs.map((k, i) => [off[i], get(k), easeOf(k.easing as string)] as const).filter((x) => x[1] !== undefined) as [number, number, number[] | null][];
    if (!pts.length) return () => d;
    if (pts[0][0] > 0) pts.unshift([0, d, null]);
    if (pts[pts.length - 1][0] < 1) pts.push([1, d, null]);
    return (t: number) => {
      let i = 0;
      while (i < pts.length - 2 && t > pts[i + 1][0]) i++;
      const [t0, v0, e] = pts[i], [t1, v1] = pts[i + 1];
      const p = t1 > t0 ? Math.max(0, Math.min(1, (t - t0) / (t1 - t0))) : 1;
      return v0 + (v1 - v0) * bez(e, p);
    };
  };
  const tr = (i: number) => (k: KF) => (k.translate === undefined ? undefined : parseFloat(String(k.translate).split(/\s+/)[i] ?? '0'));
  const sc = (i: number) => (k: KF) => { if (k.scale === undefined) return undefined; const a = String(k.scale).split(/\s+/).map(Number); return a[i] ?? a[0]; };
  const fx = track(tr(0), 0), fy = track(tr(1), 0), fsx = track(sc(0), 1), fsy = track(sc(1), 1);
  const fry = track((k) => k.ry, 0), fr = track((k) => (k.rotate === undefined ? undefined : parseFloat(String(k.rotate))), 0);
  const fop = track((k) => (k.opacity === undefined ? undefined : Number(k.opacity)), 1);
  const hasOp = kfs.some((k) => k.opacity !== undefined);
  const N = 36;
  return Array.from({ length: N + 1 }, (_, j) => {
    const t = j / N;
    const k: KF = { offset: t, translate: `${fx(t)}px ${fy(t)}px`, rotate: `${fr(t)}deg`, scale: `${fsx(t) * Math.cos((fry(t) * Math.PI) / 180)} ${fsy(t)}` };
    if (hasOp) k.opacity = fop(t);
    return k;
  });
}
