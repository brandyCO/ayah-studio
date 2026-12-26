// Things drawn as flat shapes (src/ui/rig/cel.ts), put on the page by scripts: __cel is filled by each costume's bench part.
import { Cel, CelPainter, fine, Layout } from '../src/ui/rig/cel';
import { CelBody, type Bones } from '../src/ui/costumes/kit/celBody';
const W = window as unknown as Record<string, unknown>;
export function still(m: Cel, [x, y, w, h]: number[], k: number, bg: string) {
  const c = document.createElement('canvas'); c.width = w * k; c.height = h * k; c.style.cssText = `display:block;background:${bg}`; document.body.replaceChildren(c);
  const gl = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true })!, l = new Layout([m], 0.5 / k), o = l.set(m), show = new CelPainter(gl, l.size); show.take(fine(l.xy), l.col, o); show.draw(k, -x * k, -y * k);
  // (no shade may leave its shape: which do, and how far)
  const out: string[] = []; for (const g of m.groups) for (const q of g.shapes) { const kept = l.get(q.name), n = kept.n, p = q.ring.p; let far = 0; if (!kept.gone && !kept.style.flat && Math.max(...p) - Math.min(...p) > 2) for (let v = kept.body.at + n; v < kept.body.at + 4 * n; v++) { const X = l.xy[v * 2], Y = l.xy[v * 2 + 1]; let on = false, d = Infinity; for (let i = 0, j = n - 1; i < n; j = i++) { const ax = p[j * 2], ay = p[j * 2 + 1], bx = p[i * 2], by = p[i * 2 + 1]; if (ay > Y !== by > Y && X < ((bx - ax) * (Y - ay)) / (by - ay) + ax) on = !on; const L = (bx - ax) ** 2 + (by - ay) ** 2 || 1, u = Math.max(0, Math.min(1, ((X - ax) * (bx - ax) + (Y - ay) * (by - ay)) / L)); d = Math.min(d, Math.hypot(ax + u * (bx - ax) - X, ay + u * (by - ay) - Y)); } if (!on && d > far) far = d; } if (far > 0.7) out.push(`${q.name} ${far.toFixed(1)}`); }
  return { out, verts: l.verts, tris: o.n / 3, runs: o.runs.length, shapes: l.kept.length, points: l.kept.reduce((s, q) => s + q.n, 0) };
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
import { Diver, diverFilm } from '../src/ui/costumes/world/pearldiver5Film';
import { DiverMaker } from '../src/ui/costumes/world/pearldiver5Make';
import { Track } from '../src/ui/rig/track';
import { packTrack, type Row } from '../src/ui/rig/trackpack';
import { HANGS } from '../src/ui/costumes/kit/celBody';
let diver: Diver | undefined, maker: DiverMaker | undefined, film: Track | undefined;
const made = async () => (maker ??= new DiverMaker(await fetch('./mocap/wait.json').then((r) => r.json())));
/** The film itself at some moments (seconds), side by side: `near` a box, or a bone and how much round it. */
W.__film = async (T: number[], near: (number | string)[], k: number, cols: number, bg = '#86CFC6', kept = true) => {
  diver ??= new Diver(); if (kept) film ??= new Track(await fetch('../src/ui/costumes/world/pearldiver5.track').then((r) => r.arrayBuffer())); else await made(); const see = (t: number) => { const f = kept ? film! : maker!; return f.at(t + f.long); }, on = typeof near[0] === 'string' ? near[0] : '', B = near.map(Number), w = B[on ? 1 : 2] * k, h = B[on ? 2 : 3] * k, s = document.createElement('canvas'), g = s.getContext('2d')!; s.width = w * cols; s.height = h * Math.ceil(T.length / cols); g.fillStyle = bg; g.fillRect(0, 0, s.width, s.height); const out: string[] = [];
  T.forEach((t, i) => { const now = see(t), m = diver!.draw(now), P = on ? now.P[on] : [], r = still(m, on ? [P[9] - B[1] / 2, P[10] - B[2] / 2, B[1], B[2]] : B, k, bg), x = (i % cols) * w, y = Math.floor(i / cols) * h; g.drawImage(document.querySelector('canvas')!, x, y); g.fillStyle = '#0008'; g.font = '15px sans-serif'; g.fillText(String(t), x + 5, y + 16); if (r.out.length) out.push(`${t}: ${r.out.join(', ')}`); }); return [out, s.toDataURL('image/jpeg', 0.92)];
};
/** Pictures `from`, `from` + 1, … of the film (sixtieths of a second), each as a phone draws it, `high` units in a square of `size` pixels round `mid`. */
let reel: { figure: ReturnType<typeof diverFilm>; lay: Layout; paint: CelPainter; canvas: HTMLCanvasElement; pic: CanvasRenderingContext2D } | undefined;
W.__long = async () => (film ??= new Track(await fetch('../src/ui/costumes/world/pearldiver5.track').then((r) => r.arrayBuffer()))).long;
W.__reel = async (from: number, n: number, size: number, high: number, mid: [number, number], bg = '#86CFC6') => {
  const k = size / high; if (!reel) { const figure = diverFilm(await fetch('../src/ui/costumes/world/pearldiver5.track').then((r) => r.arrayBuffer())), lay = new Layout([figure.at(0)], 0.5 / k), canvas = document.createElement('canvas'), flat = document.createElement('canvas'); canvas.width = canvas.height = flat.width = flat.height = size; reel = { figure, lay, canvas, pic: flat.getContext('2d', { alpha: false })!, paint: new CelPainter(canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true })!, lay.size) }; for (let i = from - 30; i < from; i++) lay.set(figure.at(((i / 60) + figure.long) % figure.long)); }
  const { figure, lay, paint, canvas, pic } = reel, [ax, ay] = figure.about!, out: string[] = [];
  for (let i = from; i < from + n; i++) { const o = lay.set(figure.at(i / 60)), z = figure.zoom!(i / 60), xy = fine(lay.xy); paint.take(xy, lay.col, o); paint.take(xy, lay.col, o); paint.draw(k * z, (ax * (1 - z) - mid[0] + high / 2) * k, (ay * (1 - z) - mid[1] + high / 2) * k); pic.fillStyle = bg; pic.fillRect(0, 0, size, size); pic.drawImage(canvas, 0, 0); out.push(pic.canvas.toDataURL('image/jpeg', 0.96).slice(23)); }
  return out;
};
/** His feelings side by side: `yaw` turned so far. */
W.__faces = (names: string[], yaw: number, k: number, cols: number, bg = '#86CFC6') => {
  names = names.length ? names : Object.keys(MOODS); const w = 150 * k, h = 176 * k, s = document.createElement('canvas'), g = s.getContext('2d')!; s.width = w * cols; s.height = h * Math.ceil(names.length / cols); g.fillStyle = bg; g.fillRect(0, 0, s.width, s.height); const out: string[] = [];
  names.forEach((n, i) => { const m = new Cel().group('body', ['#2B1230', 3]); drawHead(m, { x: 0, y: 0, yaw, roll: 0, nod: 0 }, { ...REST, ...MOODS[n] }); const r = still(m, [-75, -146, 150, 176], k, bg), x = (i % cols) * w, y = Math.floor(i / cols) * h; g.drawImage(document.querySelector('canvas')!, x, y); g.fillStyle = '#0008'; g.font = '17px sans-serif'; g.fillText(n, x + 6, y + 20); if (r.out.length) out.push(`${n}: ${r.out.join(', ')}`); }); return [out, s.toDataURL('image/jpeg', 0.92)];
};
/** The film as the small file a phone plays (only the bones that are looked at). */
W.__pack = async () => {
  const d = new Diver(), mk = await made(), used = new Set<string>(), rows: Row[] = [], first = mk.at(mk.long); d.draw({ ...first, P: new Proxy(first.P, { get: (o, k: string) => (used.add(k), o[k]) }) as Track['P'] });
  for (const k of [...used]) for (let q = HANGS[k]; q; q = HANGS[q]) used.add(q);
  for (let i = 0; i <= Math.round(mk.long * 60); i++) { const r = mk.at(mk.long + i / 60); rows.push({ P: Object.fromEntries([...used].map((k) => [k, Array.from(r.P[k]).slice(0, 12)])), more: r.more }); }
  const { file, sizes } = packTrack(rows, 60, { on: HANGS, fine: (b) => (/^(fj|tb|tt)/.test(b) ? [16, 160, 64] : /^(fi|ta)/.test(b) ? [16, 300, 64] : /^(end|drop)/.test(b) ? [12, 64, 64] : /^dust/.test(b) ? [8, 16, 64] : [16, 1024, 256]), more: (k) => (/^(eye|ms|mr|up|lo|tongue|gaps|laugh|tight|gx|gy|ir|low|slant)/.test(k) ? 100 : /^s[xy]/.test(k) ? 400 : k === 'zoom' ? 1000 : /yaw|nod/.test(k) ? 16 : 10) });
  const u = new Uint8Array(file); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return { sizes: sizes.slice(0, 30), data: btoa(s) };
};
import { CelHead, CHILD, SCARFED, SHAVEN, type HeadMake } from '../src/ui/costumes/kit/celHead';
import { PAINT as DIVER } from '../src/ui/costumes/world/pearldiver5Art';
/** The kinds of heads from some sides, with a feeling. */
W.__kinds = (yaws: number[], moods: string[], k: number, bg = '#86CFC6') => {
  const L: [HeadMake, object][] = [[SHAVEN, {}], [CHILD, { skin: { c: '#E3A46E', sh: '#BE744A', hi: '#FBCB9A', edge: '#8A4425', back: '#D48A5A' } }], [SCARFED, { cloth: { c: '#FBF3EE', sh: '#C9B6D6', hi: '#FFFFFF', edge: '#6B4A7E', back: '#E9D6E2' } }]];
  const w = 160 * k, h = 176 * k, s = document.createElement('canvas'), g = s.getContext('2d')!; s.width = w * yaws.length; s.height = h * L.length; g.fillStyle = bg; g.fillRect(0, 0, s.width, s.height); const out: string[] = [];
  L.forEach(([make, more], j) => yaws.forEach((yaw, i) => { const m = new Cel().group('body', ['#2B1230', 3]); new CelHead(m, { ...DIVER, ...more }, make).draw({ x: 0, y: 0, yaw, roll: 0, nod: 0 }, { ...REST, ...MOODS[moods[i % moods.length]] }); const r = still(m, [-80, -136, 160, 176], k, bg); g.drawImage(document.querySelector('canvas')!, i * w, j * h); if (r.out.length) out.push(`${j} ${yaw}: ${r.out.join(', ')}`); }));
  return [out, s.toDataURL('image/jpeg', 0.92)];
};
// ---------- the other costumes beside him, as stills
import { stands } from '../src/ui/costumes/kit/celStill';
import { drawStill, type Still } from '../src/ui/costumes/kit/celStill';
const wait = () => fetch('./mocap/wait.json').then((r) => r.json());
/** Every costume in the bold look by its file's name without the 5 (`lion5.ts`: lion), and the pearl diver at two moments of his film. */
const FILES = Object.fromEntries(Object.entries(import.meta.glob<{ still?: Still }>('../src/ui/costumes/{suits,animals,nature,world}/*5.ts')).map(([f, get]) => [f.replace(/.*\/|5\.ts$/g, ''), get]));
const FAMILY: Record<string, () => Promise<{ draw(m: Cel): void; bg: string }>> = {
...Object.fromEntries([['diver', 0.3], ['balance', 7.6]].map(([n, t]) => [n, async () => { film ??= new Track(await fetch('../src/ui/costumes/world/pearldiver5.track').then((r) => r.arrayBuffer())); const m = (diver ??= new Diver()).draw(film.at((t as number) + film.long)); return { bg: '#86CFC6', draw: (o: Cel) => { o.groups.push(...m.groups); } }; }])),
};
const family = async (n: string) => { if (FAMILY[n]) return FAMILY[n](); const { still: s } = await FILES[n](), w = await wait(); return { bg: s!.bg, draw: (m: Cel) => drawStill(s!, m, w) }; };
W.__family = async (names: string[], box: number[], k: number, cols: number) => {
  const w = box[2] * k, h = box[3] * k, s = document.createElement('canvas'), g = s.getContext('2d')!, out: string[] = []; s.width = w * cols; s.height = h * Math.ceil(names.length / cols);
  for (const [i, n] of names.entries()) { const f = await family(n), m = new Cel(); f.draw(m); const r = still(m, box, k, f.bg), x = (i % cols) * w, y = Math.floor(i / cols) * h; g.fillStyle = f.bg; g.fillRect(x, y, w, h); g.drawImage(document.querySelector('canvas')!, x, y); if (r.out.length) out.push(`${n}: ${r.out.join(', ')}`); } return [out, s.toDataURL('image/jpeg', 0.93)];
};

/** All of them on one sheet at the same size: the pearl diver twice, the others under him. */
W.__sheet = async (names: string[], k: number) => {
  const w = 380 * k, h = 390 * k, top = 462 * k, s = document.createElement('canvas'), g = s.getContext('2d')!, out: string[] = []; s.width = 2 * w; s.height = top + h * Math.ceil(names.length / 2);
  const put = async (n: string, box: number[], x: number, y: number) => { const f = await family(n), m = new Cel(); f.draw(m); const r = still(m, box, k, f.bg); g.fillStyle = f.bg; g.fillRect(x, y, box[2] * k, box[3] * k); g.drawImage(document.querySelector('canvas')!, x, y); if (r.out.length) out.push(`${n}: ${r.out.join(', ')}`); };
  await put('diver', [-210, -225, 380, 462], 0, 0); await put('balance', [-160, -225, 380, 462], w, 0); for (const [i, n] of names.entries()) await put(n, [-190, -150, 380, 390], (i % 2) * w, top + Math.floor(i / 2) * h); return [out, s.toDataURL('image/jpeg', 0.94)];
};
