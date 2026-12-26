// Things drawn as flat shapes (src/ui/rig/cel.ts), put on the page by scripts: __cel is filled by each costume's bench part.
import { Cel, CelPainter, Layout, show } from '../src/ui/rig/cel';
import { CelBody, type Bones } from '../src/ui/costumes/kit/celBody';
const W = window as unknown as Record<string, unknown>;
export function still(m: Cel, [x, y, w, h]: number[], k: number, bg: string) {
  const c = document.createElement('canvas'); c.width = w * k; c.height = h * k; c.style.cssText = `display:block;background:${bg}`; document.body.replaceChildren(c);
  const gl = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true })!, l = new Layout([m], 0.5 / k), o = show(l, m, new CelPainter(gl), k, -x * k, -y * k);
  // (no shade may leave its shape: which do, and how far)
  const out: string[] = []; for (const g of m.groups) for (const q of g.shapes) { const kept = l.get(q.name), n = kept.n, p = q.ring.p; let far = 0; if (!kept.style.flat && Math.max(...p) - Math.min(...p) > 2) for (let v = kept.body.at + n; v < kept.body.at + 4 * n; v++) { const X = l.xy[v * 2], Y = l.xy[v * 2 + 1]; let on = false, d = Infinity; for (let i = 0, j = n - 1; i < n; j = i++) { const ax = p[j * 2], ay = p[j * 2 + 1], bx = p[i * 2], by = p[i * 2 + 1]; if (ay > Y !== by > Y && X < ((bx - ax) * (Y - ay)) / (by - ay) + ax) on = !on; const L = (bx - ax) ** 2 + (by - ay) ** 2 || 1, u = Math.max(0, Math.min(1, ((X - ax) * (bx - ax) + (Y - ay) * (by - ay)) / L)); d = Math.min(d, Math.hypot(ax + u * (bx - ax) - X, ay + u * (by - ay) - Y)); } if (!on && d > far) far = d; } if (far > 0.7) out.push(`${q.name} ${far.toFixed(1)}`); }
  return { out, verts: l.verts, tris: o.ix.length / 3, runs: o.runs.length, shapes: l.kept.length, points: l.kept.reduce((s, q) => s + q.n, 0) };
}
const SKIN = { c: '#D08A52', sh: '#A4552F', hi: '#F2B981', edge: '#8A4425', back: '#C2703F' };
/** Bare limbs only: hands and feet judged by themselves. */
W.__limbs = (P: Bones, box: number[], k: number, bg = '#86CFC6') => { const m = new Cel().group('body', ['#2B1230', 3]), b = new CelBody(P, SKIN, { hand: 1.34, foot: 1.22 }); for (const i of [0, 1] as const) { b.lay(m, `leg${i}`, b.leg(i)); b.lay(m, `arm${i}`, b.arm(i)); b.lay(m, `hand${i}`, b.hand(i)); } return still(m, box, k, bg); };
import { posed, type Moment } from '../src/ui/costumes/kit/pearldiverBold';
W.__posed = posed as (f: Record<Moment, Bones>, w: Moment) => Bones;
import { drawDiver, drawPearl } from '../src/ui/costumes/world/pearldiver5Art';
import { REST, type Face } from '../src/ui/costumes/kit/celHead';
const FACES: Record<Moment, Partial<Face>> = {
  proud: { in0: 2, mid0: 6, out0: 3, in1: 4, mid1: 9, out1: 5, gx: -0.08, gy: 0.05, low: 0.5, eye0: 1.04, eye1: 1.04, mw: 27, mc: 2.5, mu: 3.5, ml: 23, mk: 3, mx: 2, tongue: 0.85, jaw: 5, sy: 1.02 },
  strain: { in0: -9, mid0: -2, out0: 5, in1: -9, mid1: -2, out1: 5, knit: 5, eye0: 0, eye1: 0, tight: 1, low: 1, mw: 27, mc: 0, mu: -11, ml: 13, ms: 1, lo: 1, gaps: 1, sx: 1.07, sy: 0.93 },
  joy: { in0: 8, mid0: 13, out0: 7, in1: 8, mid1: 13, out1: 7, knit: -1, eye0: 0, eye1: 0, laugh: 1, low: 0.9, mw: 27, mc: 3.4, mu: 1.7, ml: 32, tongue: 0.75, jaw: 13, sx: 0.98, sy: 1.04 },
};
const AT = { proud: [-12, -8, -3, -118, 126, 0, 1, 1, 0], strain: [26, 9, 5, -130.8, 126, 1, 0, 1, 0], joy: [-24, 5, -5, 46.7, 126, 0, 1, 0, 1] };
W.__him = ([film, w]: [Record<Moment, Bones>, Moment], box: number[], k: number, bg = '#86CFC6') => { const P = posed(film, w), [yaw, roll, nod, px, py, f0, f1, o0, o1] = AT[w], m = new Cel(); drawPearl(m, px, py, 0); drawDiver(m, { P, head: { x: P.head[9], y: P.head[10], yaw, roll, nod }, face: { ...REST, ...FACES[w] }, front: [!!f0, !!f1], over: [o0, o1] }); return still(m, box, k, bg); };
