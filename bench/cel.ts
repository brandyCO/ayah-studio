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
const FACES: Record<Moment, Partial<Face>> = { proud: MOODS.proud, strain: MOODS.push, joy: MOODS.joy };
const AT = { proud: [-12, -8, -3, -118, 126, 0, 1, 1, 0], strain: [26, 9, 5, -130.8, 126, 1, 0, 1, 0], joy: [-24, 5, -5, 46.7, 126, 0, 1, 0, 1] };
W.__him = ([film, w]: [Record<Moment, Bones>, Moment], box: number[], k: number, bg = '#86CFC6') => { const P = posed(film, w), [yaw, roll, nod, px, py, f0, f1, o0, o1] = AT[w], m = new Cel(); drawPearl(m, px, py, 0); drawDiver(m, { P, head: { x: P.head[9], y: P.head[10], yaw, roll, nod }, face: { ...REST, ...FACES[w] }, front: [!!f0, !!f1], over: [o0, o1] }); return still(m, box, k, bg); };

import { MOODS } from '../src/ui/costumes/world/pearldiver5Face';
import { drawHead } from '../src/ui/costumes/world/pearldiver5Art';
import { Diver } from '../src/ui/costumes/world/pearldiver5Film';
let diver: Diver | undefined;
/** The film itself at some moments (seconds), side by side: `near` a box, or a bone and how much round it. */
W.__film = async (T: number[], near: (number | string)[], k: number, cols: number, bg = '#86CFC6') => {
  diver ??= new Diver(await fetch('./mocap/wait.json').then((r) => r.json())); const on = typeof near[0] === 'string' ? near[0] : '', B = near.map(Number), w = B[on ? 1 : 2] * k, h = B[on ? 2 : 3] * k, s = document.createElement('canvas'), g = s.getContext('2d')!; s.width = w * cols; s.height = h * Math.ceil(T.length / cols); g.fillStyle = bg; g.fillRect(0, 0, s.width, s.height); const out: string[] = [];
  T.forEach((t, i) => { const m = diver!.draw(t + 11.4), P = on ? diver!.at(t + 11.4).P[on] : [], r = still(m, on ? [P[9] - B[1] / 2, P[10] - B[2] / 2, B[1], B[2]] : B, k, bg), x = (i % cols) * w, y = Math.floor(i / cols) * h; g.drawImage(document.querySelector('canvas')!, x, y); g.fillStyle = '#0008'; g.font = '15px sans-serif'; g.fillText(String(t), x + 5, y + 16); if (r.out.length) out.push(`${t}: ${r.out.join(', ')}`); }); return [out, s.toDataURL('image/jpeg', 0.92)];
};
/** His feelings side by side: `yaw` turned so far. */
W.__faces = (names: string[], yaw: number, k: number, cols: number, bg = '#86CFC6') => {
  names = names.length ? names : Object.keys(MOODS); const w = 150 * k, h = 176 * k, s = document.createElement('canvas'), g = s.getContext('2d')!; s.width = w * cols; s.height = h * Math.ceil(names.length / cols); g.fillStyle = bg; g.fillRect(0, 0, s.width, s.height); const out: string[] = [];
  names.forEach((n, i) => { const m = new Cel().group('body', ['#2B1230', 3]); drawHead(m, { x: 0, y: 0, yaw, roll: 0, nod: 0 }, { ...REST, ...MOODS[n] }); const r = still(m, [-75, -146, 150, 176], k, bg), x = (i % cols) * w, y = Math.floor(i / cols) * h; g.drawImage(document.querySelector('canvas')!, x, y); g.fillStyle = '#0008'; g.font = '17px sans-serif'; g.fillText(n, x + 6, y + 20); if (r.out.length) out.push(`${n}: ${r.out.join(', ')}`); }); return [out, s.toDataURL('image/jpeg', 0.92)];
};
