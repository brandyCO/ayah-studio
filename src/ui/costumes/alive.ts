// A costume alive: a drawing cut into the pieces that move by themselves, and their motion as loops the phone plays on
// its own clock (the living pictures' format, ../livingKit.ts: each piece is one picture, moved, turned, scaled and faded).
// Nothing is keyed by hand twice: a costume says what each part is after (a target over time); springs chase it, so
// weight, overshoot and follow-through come out of one place, and what hangs from a part trails it by itself.
import type { Key, Loop, Part } from '../livingKit';

/** How a drawing's units (head at 0, ground near 216) sit in the living picture's box of 200. */
export const K = 0.62, OX = 100, OY = 64;
export const at200 = (x: number, y: number): [number, number] => [OX + x * K, OY + y * K];

export type Prop = 'x' | 'y' | 'r' | 'sx' | 'sy' | 'op';
/** A part of a costume: its loops while it rests, and its tracks for one tap (`act`: for as long as they last they take
 *  the part over, eased in and out, then hand it back to its loops, wherever those have got to). */
export interface AlivePart extends Part { name?: string; act?: Loop[]; kids?: AlivePart[] }

// ---------- the drawing, cut
export interface Cut { name: string; svg: string; /** Where it turns, box units. */ o?: [number, number]; box: [number, number, number, number] }
const NS = 'http://www.w3.org/2000/svg';
const wrap = (inner: string) => `<svg viewBox="0 0 200 200" xmlns="${NS}"><g transform="translate(${OX} ${OY}) scale(${K})">${inner}</g></svg>`;
/** A drawing whose moving pieces are marked (`data-l`, `data-o`), as one picture a piece, in drawing order. */
export function cutUp(drawing: string): Cut[] {
  const host = document.createElement('div');
  host.style.cssText = 'position:absolute;left:0;top:0;width:200px;height:200px;visibility:hidden;pointer-events:none';
  host.innerHTML = wrap(drawing).replace('<svg ', '<svg width="200" height="200" style="display:block;overflow:visible" ');
  document.body.append(host);
  const svg = host.firstElementChild as SVGSVGElement, zero = svg.getBoundingClientRect(), ids = new Map<string, Element>(), out: Cut[] = [];
  svg.querySelectorAll('[id]').forEach((e) => { if (!ids.has(e.id)) ids.set(e.id, e); });
  const top = svg.firstElementChild!;
  for (const el of Array.from(svg.querySelectorAll<SVGGElement>('[data-l]'))) {
    // Itself, inside bare copies of what it stands in (their moves and windows), with the windows and masks it names.
    let node = el.cloneNode(true) as Element;
    node.querySelectorAll('[data-l]').forEach((e) => e.remove());
    for (let up = el.parentElement!; up !== top; up = up.parentElement!) { const c = up.cloneNode(false) as Element; c.removeAttribute('data-l'); c.append(node); node = c; }
    const defs = new Map<string, string>(), need = (s: string) => { for (const m of s.matchAll(/url\(#([\w-]+)\)/g)) if (!defs.has(m[1])) { const d = ids.get(m[1])?.outerHTML ?? ''; defs.set(m[1], d); need(d); } };
    const s = node.outerHTML; need(s);
    const own = new Set(Array.from(node.querySelectorAll('[id]')).map((e) => e.id));
    const m = el.getScreenCTM()!, o = el.dataset.o?.split(',').map(Number), r = el.getBoundingClientRect();
    out.push({
      name: el.dataset.l!, svg: wrap([...defs].filter(([id]) => !own.has(id)).map((q) => q[1]).join('') + s),
      o: o && [m.a * o[0] + m.c * o[1] + m.e - zero.left, m.b * o[0] + m.d * o[1] + m.f - zero.top],
      box: [r.left - zero.left, r.top - zero.top, r.width, r.height],
    });
  }
  host.remove();
  return out;
}
/** Two pictures of one piece: what `pick` names, and the rest. */
export function split(svg: string, pick: string): [only: string, rest: string] {
  const doc = () => { const d = document.createElement('div'); d.innerHTML = svg; return d; }, a = doc(), b = doc();
  b.querySelectorAll(pick).forEach((e) => e.remove());
  a.querySelectorAll('path,rect,circle,ellipse,line').forEach((e) => { if (!e.closest(pick) && !e.closest('clipPath,mask,defs')) e.remove(); });
  return [a.innerHTML, b.innerHTML];
}

// ---------- motion
export type F = (t: number) => number;
const HZ = 240;
export const smooth = (q: number) => { const x = Math.min(1, Math.max(0, q)); return x * x * (3 - 2 * x); };
/** What a part is after: [from second, value, taking so long] one after another, round the loop. */
export const goals = (rest: number, ...g: [at: number, to: number, over?: number][]): F => (t) => {
  let v = rest;
  for (const [a, to, over = 0] of g) if (t >= a) v += (to - v) * (over ? smooth((t - a) / over) : 1);
  return v;
};
/** A value over one round of `P` seconds, HZ times a second. */
export class Chan {
  constructor(public v: Float64Array) {}
  at(t: number) { const n = this.v.length, q = ((t * HZ) % n + n) % n, i = Math.floor(q), u = q - i; return this.v[i] * (1 - u) + this.v[(i + 1) % n] * u; }
}
export const chan = (P: number, f: F): Chan => { const n = Math.round(P * HZ), v = new Float64Array(n); for (let i = 0; i < n; i++) v[i] = f(i / HZ); return new Chan(v); };
/** A spring after a target: `hz` how quick it is, `z` how much it holds back (1 lands without passing it). For a loop it is
 *  run round until it repeats itself; for one answer (`once`) it starts at rest. */
export function chase(c: Chan, hz: number, z: number, once = false): Chan {
  const n = c.v.length, w = 2 * Math.PI * hz, dt = 1 / HZ, out = new Float64Array(n);
  let x = c.v[0], v = 0;
  for (let k = once ? 1 : 0; k < 2; k++) for (let i = 0; i < n; i++) { v += (w * w * (c.v[i] - x) - 2 * z * w * v) * dt; x += v * dt; out[i] = x; }
  return new Chan(out);
}
/** What hangs from a moving place: it swings the other way as the place speeds up, then settles (degrees for a `drive` in
 *  units, hung `len` units long). */
export function hang(drive: Chan, hz: number, z: number, gain: number, once = false): Chan {
  const n = drive.v.length, w = 2 * Math.PI * hz, dt = 1 / HZ, out = new Float64Array(n), D = drive.v, wrapI = (i: number) => (once ? Math.min(n - 1, Math.max(0, i)) : (i + n) % n);
  let x = 0, v = 0;
  for (let k = once ? 1 : 0; k < 3 - (once ? 1 : 0); k++) for (let i = 0; i < n; i++) {
    const a = (D[wrapI(i + 2)] - 2 * D[i] + D[wrapI(i - 2)]) / (4 * dt * dt);
    v += (-w * w * x - 2 * z * w * v - gain * a) * dt; x += v * dt; out[i] = x;
  }
  return new Chan(out);
}
/** A value as few keys as hold it (straight lines between them, never further off than `tol`). */
export function keys(c: Chan, set: Prop, tol: number, once = false): Key[] {
  const v = c.v, n = v.length, keep = new Set([0, n]), get = (i: number) => (i < n ? v[i] : once ? v[n - 1] : v[0]);
  const cut = (a: number, b: number) => {
    let far = 0, at = -1;
    for (let i = a + 1; i < b; i++) { const d = Math.abs(get(i) - (get(a) + ((get(b) - get(a)) * (i - a)) / (b - a))); if (d > far) { far = d; at = i; } }
    if (far > tol) { keep.add(at); cut(a, at); cut(at, b); }
  };
  // (from quarter to quarter first: a line from end to end may pass a whole swing by)
  const q = Array.from({ length: 17 }, (_, i) => Math.round((i / 16) * n)); q.forEach((i) => keep.add(i));
  for (let i = 0; i < 16; i++) cut(q[i], q[i + 1]);
  const all = [...keep].sort((a, b) => a - b), r = (x: number) => +x.toFixed(set === 'sx' || set === 'sy' ? 4 : 2);
  // (a quarter that says nothing new is left out again)
  return all.filter((i, j) => { if (!j || j === all.length - 1) return true; const [a, b] = [all[j - 1], all[j + 1]]; return Math.abs(get(i) - (get(a) + ((get(b) - get(a)) * (i - a)) / (b - a))) > tol * 0.2; })
    .map((i) => ({ t: +(i / n).toFixed(5), [set]: r(get(i)) }));
}
export type Moves = Partial<Record<Prop, Chan>>;
const TOL: Record<Prop, number> = { x: 0.07, y: 0.07, r: 0.1, sx: 0.0007, sy: 0.0007, op: 0.02 };
/** A part's moves as loops of `P` seconds (x and y given in the drawing's units). Both ways of a move share their keys. */
export const loops = (P: number, m: Moves, once = false): Loop[] => ([['x', 'y'], ['sx', 'sy'], ['r'], ['op']] as Prop[][]).flatMap((g) => {
  const c = g.filter((p) => m[p]).map((p) => ({ p, c: p === 'x' || p === 'y' ? new Chan(m[p]!.v.map((q) => q * K)) : m[p]! }));
  if (!c.length) return [];
  const own = c.map((q) => keys(q.c, q.p, TOL[q.p], once));
  if (own.length === 1) return [{ d: P * 1000, k: own[0] }];
  const t = [...new Set(own.flat().map((k) => k.t))].sort((a, b) => a - b), r = (p: Prop, x: number) => +x.toFixed(p[0] === 's' ? 4 : 2), end = c[0].c.v.length - 1;
  return [{ d: P * 1000, k: t.map((q) => ({ t: q, ...Object.fromEntries(c.map((z) => [z.p, r(z.p, once && q === 1 ? z.c.v[end] : z.c.at(q * P))])) })) }];
});
/** Shown only between these moments (a face swapped in the blink of an eye). */
export const shown = (P: number, ...when: [number, number][]): Loop => {
  const k: Key[] = [], on = (t: number) => when.some(([a, b]) => t >= a && t < b), E = [...new Set([0, ...when.flat(), P])].filter((t) => t >= 0 && t <= P).sort((a, b) => a - b);
  for (const t of E) { const q = t / P; if (t > 0) k.push({ t: +(q - 1e-5).toFixed(6), op: on(t - 1e-3) ? 1 : 0 }); if (t < P) k.push({ t: +q.toFixed(6), op: on(t) ? 1 : 0 }); }
  if (!k.length || k[k.length - 1].t < 1) k.push({ t: 1, op: k.length ? k[k.length - 1].op : 0 });
  return { d: P * 1000, k };
};
