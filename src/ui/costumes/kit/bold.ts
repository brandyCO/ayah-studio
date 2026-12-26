// The bold look (docs/costume-body.md, "The bold look"): big simple shapes with one dark line round the whole of him, and inside it
// no ink at all: parts are told apart by their own darker edge, one clean shade, a light along the upper edge and the shade a part
// throws on what lies under it. Stills only so far. Every shape is a hull of eggs on the bones of body3.ts or a round limb between
// two joints, the same things ../../rig/form.ts is made of, so what is drawn here can be moved there later.
export type P2 = [number, number];
export type P3 = [number, number, number];
export type Bones = Record<string, ArrayLike<number>>;
/** `edge`: the line where it lies on another part of him; `back`: the light that comes back into its shade. */
export interface Tone { c: string; sh: string; hi: string; edge: string; back?: string }
export interface Look {
  /** How broad its shade is (to the right and below) and how broad the light on its upper edge. */ shade?: P2; rim?: P2;
  /** Drawn on it, cut to its shape. */ over?: string;
  /** Its own line (0: it runs on into what is under it). */ line?: number;
  /** The shade it throws on the parts under it: how far aside and below. */ cast?: P2 | null; dark?: number;
  /** Not a part of his outline (a mouth, an eye). */ inner?: boolean;
  /** Light above, dark below, softly: 0 none. */ soft?: number;
}
const n = (x: number) => +x.toFixed(2);
export const poly = (p: P2[]) => `M${p.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}Z`;
const TURN = 64;
/** The hull of a cloud of points, always the same way round (so shapes laid over one another never cut holes). */
export function hullOf(p: P2[]): P2[] {
  const q = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]), side = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (l: P2[]) => { const h: P2[] = []; for (const r of l) { while (h.length > 1 && side(h[h.length - 2], h[h.length - 1], r) <= 0) h.pop(); h.push(r); } return h.slice(0, -1); };
  return [...half(q), ...half(q.reverse())];
}
export const round = ([x, y]: P2, r: number, ry = r, tilt = 0): P2[] => Array.from({ length: TURN }, (_, i) => { const a = (i / TURN) * 2 * Math.PI, c = Math.cos(a) * r, s = Math.sin(a) * ry; return [x + c * Math.cos(tilt) - s * Math.sin(tilt), y + c * Math.sin(tilt) + s * Math.cos(tilt)]; });
/** A smooth curve through its points (each a list of numbers: a place, a width ...). */
export function through<T extends number[]>(p: T[], each = 10): T[] {
  const out: T[] = [];
  for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < each; j++) { const t = j / each, [a, b, c, d] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]]; out.push(b.map((_, k) => b[k] + 0.5 * t * (c[k] - a[k] + t * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + t * (3 * (b[k] - c[k]) + d[k] - a[k])))) as T); }
  out.push(p[p.length - 1]); return out;
}
/** A round limb along a curve: each place `[x, y, half its width]`. */
export const limb = (p: P3[], each = 8): string => { const c = through(p, each); return c.slice(1).map((b, i) => poly(hullOf([...round([c[i][0], c[i][1]], Math.max(0.2, c[i][2])), ...round([b[0], b[1]], Math.max(0.2, b[2]))]))).join(''); };
export const joined = (...eggs: P2[][]) => poly(hullOf(eggs.flat()));

/** The figure as it is put together: its bones, its parts from behind to in front. */
export class Bold {
  defs = ''; private count = 0; private ink: string[] = []; private art: string[] = [];
  /** `grown`: bones drawn larger than they are, about a place that stays (a hand about its wrist, a foot about its sole). */
  constructor(readonly P: Bones, private id: string, private grown: Record<string, { about: P2; k: number }> = {}) {}
  /** Where a place of a bone is in the picture. */
  spot(bone: string, a: P3 = [0, 0, 0]): P2 {
    const M = this.P[bone], q: P2 = [M[9] + M[0] * a[0] + M[1] * a[1] + M[2] * a[2], M[10] + M[3] * a[0] + M[4] * a[1] + M[5] * a[2]], g = this.grown[bone];
    return g ? [g.about[0] + (q[0] - g.about[0]) * g.k, g.about[1] + (q[1] - g.about[1]) * g.k] : q;
  }
  z(bone: string, a: P3 = [0, 0, 0]) { const M = this.P[bone]; return M[11] + M[6] * a[0] + M[7] * a[1] + M[8] * a[2]; }
  /** An egg on a bone, as it is seen. */
  egg(bone: string, a: P3, r: P3 | number): P2[] {
    const M = this.P[bone], k = this.grown[bone]?.k ?? 1, R = (typeof r === 'number' ? [r, r, r] : r).map((x) => x * k), c = this.spot(bone, a), A = [0, 1].map((i) => [0, 1, 2].map((j) => M[i * 3 + j] * R[j]));
    return Array.from({ length: TURN }, (_, i) => { const t = (i / TURN) * 2 * Math.PI, w = [0, 1, 2].map((j) => A[0][j] * Math.cos(t) + A[1][j] * Math.sin(t)), l = Math.hypot(...w) || 1; return [c[0] + (A[0][0] * w[0] + A[0][1] * w[1] + A[0][2] * w[2]) / l, c[1] + (A[1][0] * w[0] + A[1][1] * w[1] + A[1][2] * w[2]) / l]; });
  }
  clip(d: string, move = ''): string { const id = `${this.id}${this.count++}`; this.defs += `<clipPath id="${id}"><path d="${d}"${move ? ` transform="${move}"` : ''}/></clipPath>`; return id; }
  /** A shape in its tone: the light that comes back, its shade, then what the light reaches with its lit edge. */
  paint(d: string, t: Tone, o: Look = {}): string {
    const [sx, sy] = o.shade ?? [4, 5], [rx, ry] = o.rim ?? [1.4, 1.7], whole = this.clip(d), lit = this.clip(d, `translate(${-sx} ${-sy})`), g = `${this.id}${this.count++}`, soft = o.soft ?? 0.5;
    this.defs += `<linearGradient id="${g}" x1=".3" y1="0" x2=".62" y2="1"><stop offset="0" stop-color="#FFF6DC" stop-opacity="${n(0.22 * soft)}"/><stop offset=".45" stop-color="#FFF6DC" stop-opacity="0"/><stop offset="1" stop-color="${t.sh}" stop-opacity="${n(0.75 * soft)}"/></linearGradient>`;
    return `<g clip-path="url(#${whole})"><path d="${d}" fill="${t.back ?? t.sh}"/><path d="${d}" transform="translate(-1.5 -1.8)" fill="${t.sh}"/><g clip-path="url(#${lit})"><path d="${d}" fill="${t.hi}"/><path d="${d}" fill="${t.c}" transform="translate(${rx} ${ry})"/></g><path d="${d}" fill="url(#${g})"/>${o.over ?? ''}</g>`;
  }
  part(d: string, t: Tone, o: Look = {}) {
    const cast = o.cast === undefined ? ([2.5, 5] as P2) : o.cast, w = o.line ?? 1.7;
    if (cast && this.ink.length) this.art.push(`<g clip-path="url(#${this.clip(this.ink.join(''))})"><path d="${d}" transform="translate(${cast[0]} ${cast[1]})" fill="#2A0F2E" fill-opacity="${o.dark ?? 0.3}"/></g>`);
    if (!o.inner) this.ink.push(d);
    if (w) this.art.push(`<path d="${d}" fill="none" stroke="${t.edge}" stroke-width="${w * 2}" stroke-linejoin="round"/>`);
    this.art.push(this.paint(d, t, o)); return this;
  }
  /** Drawn as it is, over all so far. */
  add(svg: string) { this.art.push(svg); return this; }
  /** All of him in his outline: `w` wide, a little heavier below. */
  svg(ink: string, w: number): string { const d = this.ink.join(''), l = (y: number) => `<path d="${d}" transform="translate(0 ${n(y)})" fill="${ink}" stroke="${ink}" stroke-width="${w * 2}" stroke-linejoin="round"/>`; return `<defs>${this.defs}</defs>${l(0)}${l(w * 0.45)}${this.art.join('')}`; }
}
