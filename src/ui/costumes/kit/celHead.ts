// A head in the bold look: a solid thing in space that turns, nods and leans, and NEVER changes its size or shape. Its skull and its
// beard are round lumps (`Lump`); what is seen of them is worked out from where they are, so its outline is the right one from every
// side: brow, cheek and beard before, the back of the head behind. A face is given in units along its curve (x) and down (y), the
// bone at [0, 56], and lies on that head: it goes round with it, and ends where the head ends. A feeling is a set of numbers (`Face`)
// that can be blended with the next: brows, lids, eyes, cheeks, jaw, lips. Besides these only the end of the beard and the cap give, a little.
import { between, hull, none, ribbon, through, type Cel, type Egg, type P2, type Ring, type Style, type Tone } from '../../rig/cel';

/** Everything a face can do. Heights are up, in units; `0` and `1` in a name: his right and his left (the first on the screen). */
export interface Face {
  /** Each brow above where it rests: its inner end, its middle, its outer end; how far the inner ends go to the nose. */ in0: number; mid0: number; out0: number; in1: number; mid1: number; out1: number; knit: number;
  /** How far each eye is open (1; more: startled); how shut eyes look (neither: calm): squeezed (0..1), laughing (0..1). */ eye0: number; eye1: number; tight: number; laugh: number; gx: number; gy: number; /** His upper lids: down at the nose (above 0: angry, set) or down outside (below 0: sad, worn out); his irises (1; smaller: startled). */ slant: number; ir: number; /** How far his cheeks push up under them. */ low: number;
  /** His mouth: half its width; how high its corners are; how far the middle of each lip is under its middle line; round like an "o" (0..1), square like clenched teeth (0..1); aside, down, on one side higher. */ mw: number; mc: number; mu: number; ml: number; mr: number; ms: number; mx: number; my: number; mk: number;
  /** How much shows (0..1): upper teeth, lower teeth, tongue, the gaps between teeth. */ up: number; lo: number; tongue: number; gaps: number;
  /** How far his chin goes down (0..6): it swings on its hinge before the ears, everything above his mouth stays where it is. */ jaw: number;
  /** What swings after him: the end of the beard aside and up, the cap up and tilted. */ bx: number; by: number; cu: number; ct: number;
}
export const REST: Face = { in0: 0, mid0: 0, out0: 0, in1: 0, mid1: 0, out1: 0, knit: 0, eye0: 1, eye1: 1, tight: 0, laugh: 0, gx: 0, gy: 0, slant: 0, ir: 1, low: 0, mw: 17, mc: 2, mu: 1, ml: 5, mr: 0, ms: 0, mx: 0, my: 0, mk: 0, up: 1, lo: 0, tongue: 0, gaps: 0, jaw: 0, bx: 0, by: 0, cu: 0, ct: 0 };
export interface HeadPaint { skin: Tone; hair: Tone; cap: Tone; band: Tone; dots: string; lash: string; iris: [string, string]; pupil: string; mouth: string; tooth: [string, string]; tongue: string; lip: string;
  /** What goes all round a head in a scarf or a hood; its edge round the face; how deep it is dark in there. */ cloth?: Tone; rim?: Tone }
/** A ring round the head: half its width, half its depth, where it is, how much higher in front, half its thickness, how far askew (degrees). */
export interface Band { w: number; d: number; y: number; up: number; half: number; tilt?: number }
/** A round part of the head: its middle and how far it goes to each side, down and to the front. */
export interface Lump { at: V3; r: V3 }
type V3 = [number, number, number];
/** What kind of head it is. Everything of the face stays where it is for all of them, so they are one family. */
export interface HeadMake {
  /** What is before the back of his head: his beard, his own cheeks and jaw, or cloth that goes all round and leaves his face free. */ is: 'beard' | 'bare' | 'cloth';
  /** The back of it (short hair, or the cloth) and that front, as round lumps; how far before its axis his face is from brow to chin (`[y, z]`). */ back: Lump[]; front: Lump[]; deep: number[][];
  /** The opening in the cloth: its middle, half its width and height, half the thickness of its edge. */ hole?: { y: number; w: number; h: number; edge: number };
  /** His eyes larger by so much, and lower; the thickness of his brows; the size of his nose, of his mouth; the flick of her lashes; no ears to be seen. */ eye?: number; eyeY?: number; brow?: number; nose?: number; mouth?: number; lash?: number; noEars?: boolean; /** His hair comes down before his ears. */ side?: boolean;
  /** Where what he wears throws its shade on his brow: its edge, how much higher that is in front, half its thickness (null: none). */ edge?: { y: number; up: number; half: number } | null;
  /** What he wears on his head, drawn over his eyes and under his brows, and what of it lies behind his head. */ wear?(h: CelHead, c: Cel): void; behind?(h: CelHead, c: Cel): void; over?(h: CelHead, c: Cel): void;
}
export interface HeadAt { /** Where its bone is, how far it is turned (degrees, to the right of the picture), rolled and nodded. */ x: number; y: number; yaw: number; roll: number; nod: number }

const D = Math.PI / 180, soft = (u: number) => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x); }, R = 50, flat = (c: string, op = 1): Style => ({ tone: { c, sh: c, hi: c, edge: c }, flat: true, inner: true, op });
/** The points of a path of M, L and C (absolute). */
const points = (d: string, each: number): P2[] => {
  const t = d.match(/[MLC]|-?[\d.]+/g)!, out: P2[] = []; let i = 0, c = 'M', p: P2 = [0, 0]; const num = () => +t[i++];
  while (i < t.length) { if (/[MLC]/.test(t[i])) c = t[i++]; if (c === 'C') { const a: P2 = [num(), num()], b: P2 = [num(), num()], e: P2 = [num(), num()], s = p; for (let k = 1; k <= each; k++) { const u = k / each, v = 1 - u; out.push([0, 1].map((j) => v ** 3 * s[j] + 3 * v * v * u * a[j] + 3 * v * u * u * b[j] + u ** 3 * e[j]) as P2); } p = e; } else { const e: P2 = [num(), num()]; out.push(e); p = e; } }
  return out;
};
/** `n` points spread evenly along a line. */
const even = (p: P2[], n: number): P2[] => { const l = [0]; for (let i = 1; i < p.length; i++) l.push(l[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return Array.from({ length: n }, (_, k) => { const x = (l[l.length - 1] * k) / (n - 1); let i = 1; while (i < l.length - 1 && l[i] < x) i++; const u = (x - l[i - 1]) / (l[i] - l[i - 1] || 1); return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * u, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * u]; }); };
const span = (n: number, f: (u: number) => P2): P2[] => Array.from({ length: n }, (_, i) => f(-1 + (2 * i) / (n - 1)));
const mirror = (p: P2[]): P2[] => p.map(([x, y]) => [-x, y]);
// (his left half, the other is its mirror picture)
const FACE = even(points('M-46 -42 C-50 -40 -62 -34 -65 -20 C-66 -11 -65 -4 -61 2 C-58 13 -52 23 -39 26 C-25 29 -12 22 0 22', 14), 34);
/** His skull with the short hair on it; his beard: round the jaw, and the end of it before his chin (that one gives a little). */
const SKULL: Lump[] = [{ at: [0, -12, -5], r: [50, 50, 50] }, { at: [0, 3, -5], r: [50.5, 35, 45] }], BEARD: Lump[] = [{ at: [0, 23, 13], r: [53, 31, 35] }, { at: [0, 42, 20], r: [40, 30, 31] }, { at: [0, 34, 17], r: [49, 32, 34] }];
/** Where he turns and nods about: the axis through his neck, the top of it. */
const NECK: V3 = [0, 18, -8], SIZE = 0.88;
/** How far before that axis his face is, from his brow down to the end of his beard. */
const DEEP = [[-60, 40], [-30, 45], [-8, 45], [10, 47], [30, 49], [52, 50], [66, 43], [78, 24]], along2 = (L: number[][], y: number) => { let i = 1; while (i < L.length - 1 && L[i][0] < y) i++; const u = Math.max(0, Math.min(1, (y - L[i - 1][0]) / (L[i][0] - L[i - 1][0]))); return L[i - 1][1] + (L[i][1] - L[i - 1][1]) * u; };
/** The cap: a ring round his head, higher in front than behind, and a dome on it. */
const CAP = { w: 56, d: 54.5, y: -35, up: 13, half: 6.2, top: 37 };
/** A man with a full beard; one without; a child, whose face is rounder, its eyes larger and lower; a head in a scarf; one in the hood of a suit. */
export const BEARDED: HeadMake = { is: 'beard', back: SKULL, front: BEARD, deep: DEEP, edge: CAP };
const BARE = [[-60, 38], [-30, 45], [0, 46], [20, 46], [38, 44], [54, 36], [66, 20]];
export const SHAVEN: HeadMake = { is: 'bare', back: SKULL, front: [{ at: [0, -4, 6], r: [48, 46, 40] }, { at: [0, 13, 8], r: [48.5, 31, 38] }, { at: [0, 28, 7], r: [46, 28, 37] }, { at: [0, 40, 12], r: [36, 21, 29] }], deep: BARE, side: true, edge: CAP };
export const CHILD: HeadMake = { is: 'bare', back: SKULL, front: [{ at: [0, -4, 6], r: [48.5, 46, 40] }, { at: [0, 21, 9], r: [49, 29, 36] }, { at: [0, 36, 13], r: [36, 22, 27] }], deep: BARE, eye: 1.13, eyeY: 2.5, brow: 0.78, nose: 0.76, mouth: 0.84, edge: CAP };
export const SCARFED: HeadMake = { is: 'cloth', back: [{ at: [0, -12, -7], r: [57, 57, 55] }, { at: [0, 12, -7], r: [56, 42, 49] }], front: [{ at: [0, 22, 4], r: [55, 38, 47] }, { at: [0, 41, 8], r: [42, 28, 38] }], deep: BARE, hole: { y: 5, w: 47, h: 51, edge: 4.6 }, mouth: 0.84, eye: 1.05, brow: 0.74, nose: 0.8, lash: 1, noEars: true, edge: null };
/** So many ways round, to find what is outside of a round thing. */
const WAYS = Array.from({ length: 36 }, (_, i): P2 => [Math.sin((i * Math.PI) / 18), -Math.cos((i * Math.PI) / 18)]);

/** A line over -1..1 worked out once and read from then on, closest together at its ends, where a lid is steepest. */
const along = (f: (v: number) => number) => { const N = 28, T = Float64Array.from({ length: N + 2 }, (_, i) => f(Math.sin((Math.min(1, (2 * i) / N - 1) * Math.PI) / 2))); return (v: number) => { const x = v <= -1 ? 0 : v >= 1 ? N : (Math.asin(v) / Math.PI + 0.5) * N, i = x | 0; return T[i] + (T[i + 1] - T[i]) * (x - i); }; };

export class CelHead {
  constructor(private c: Cel, private p: HeadPaint, private m: HeadMake = BEARDED) {}
  o!: HeadAt; f!: Face; private deep = (y: number) => along2(this.m.deep, y); private ca = 1; private sa = 0; private cy = 1; private sy = 0; private cn = 1; private sn = 0; private k = SIZE; private skullE: Egg[] = []; private beardE: Egg[] = []; private far = [new Float64Array(36), new Float64Array(36)];
  /** A place in the head's own space, seen: nodded and turned about his neck, rolled, in its place. The third number: how near it is. */
  seen([x, y, z]: V3): V3 { const [, ny, nz] = NECK, Y = y - ny, Z = z - nz, v = ny + Y * this.cn + Z * this.sn - 56, w = nz + Z * this.cn - Y * this.sn, h = x * this.cy + w * this.sy; return [this.o.x + (h * this.ca - v * this.sa) * this.k, this.o.y + (h * this.sa + v * this.ca) * this.k, (w * this.cy - x * this.sy) * this.k]; }
  /** A round part of him, seen. */
  lump({ at, r }: Lump): Egg { const [x, y] = this.seen(at), { ca, sa, cy, sy, cn, sn, k } = this, col = (h: number, v: number, q: number): P2 => [(h * ca - v * sa) * q * k, (h * sa + v * ca) * q * k], [a, d] = col(cy, 0, r[0]), [b, e] = col(-sn * sy, cn, r[1]), [c, f] = col(cn * sy, sn, r[2]); return { x, y, a: [a, b, c, d, e, f] }; }
  /** What is farthest to the right of a ring of these half widths (across, to the front) that lies round him: seen from there on it is behind. */
  brim(w: number, d: number) { return Math.atan2(w * this.cy, d * this.sy); }
  /** How far round the head a place of his face is; `side`: no farther than its edge. */
  private angle = (x: number, d: number) => { const l = x / R, b = this.brim(R, d); return Math.max(b - Math.PI, Math.min(b, l)); };
  /** What the jaw takes along. */
  private low = (y: number) => y + this.f.jaw * soft((y - 30) / 34);
  /** On his face: `out` how far it stands out from it. */
  on = ([x, y]: P2, out = 0): P2 => { const d = this.deep(y), l = this.angle(x, d), q = this.seen([(R + out) * Math.sin(l), y, (d + out) * Math.cos(l)]); return [q[0], q[1]]; };
  /** How far a place is outside of his skull and his beard, whichever is nearer (below 0: within), and which way out that is. */
  private out(p: P2): [number, number] { let best = Infinity, way = 0; for (const F of this.far) { let e = -Infinity, w = 0; for (let i = 0; i < 36; i++) { const q = p[0] * WAYS[i][0] + p[1] * WAYS[i][1] - F[i]; if (q > e) { e = q; w = i; } } if (e < best) { best = e; way = w; } } return [best, way]; }
  /** On his face, but no farther out than the outline of the head, less `by`: where he turns away there is no face behind it. */
  private inside = (q: P2, out: number, by0: number): P2 => { let p = this.on(q, out); const by = by0 + (this.m.is === 'cloth' ? 1.6 * this.m.hole!.edge * this.k : 0); for (let n = 0; n < 3; n++) { const [e, w] = this.out(p); if (e <= -by) break; p = [p[0] - WAYS[w][0] * (e + by), p[1] - WAYS[w][1] * (e + by)]; } return p; };
  /** How far a place is over the edge of what is seen of him (0..1): there his hair and his face end together, with nothing of their own. */
  private gone = (q: P2, out: number, by: number) => soft((this.out(this.on(q, out))[0] + by + 3) / 3);
  /** A line drawn on it: `[x, y, half its width]`. */
  line = (p: number[][], out: number, each = 3, ends = 2): Ring => ribbon(through(p, each).map(([x, y, r]) => [...this.on([x, y], out), Math.max(0, r) * this.k]), ends);
  round = (x: number, y: number, rx: number, ry: number, n: number, tilt = 0): Ring => { const a = this.o.roll * D + tilt, c = Math.cos(a) * this.k, s = Math.sin(a) * this.k; return hull(n, [{ x, y, a: [rx * c, -ry * s, 0, rx * s, ry * c, 0] }]); };

  draw(o: HeadAt, f: Face) {
    this.o = o; this.f = f; this.ca = Math.cos(o.roll * D); this.sa = Math.sin(o.roll * D); this.cy = Math.cos(o.yaw * D); this.sy = Math.sin(o.yaw * D); this.cn = Math.cos(o.nod * D); this.sn = Math.sin(o.nod * D); const front = (s: 1 | -1) => Math.cos((s * 84 + o.yaw) * D) > 0.1;
    const m = this.m, [jaw, chin, mid] = m.front; this.skullE = m.back.map((l) => this.lump(l));
    this.beardE = m.is === 'beard' ? [this.lump({ at: [0, jaw.at[1] + f.jaw * 0.3, jaw.at[2]], r: jaw.r }), this.lump({ at: [f.bx * 0.7, chin.at[1] + f.jaw - f.by * 0.7, chin.at[2]], r: chin.r }), this.lump({ at: [f.bx * 0.3, mid.at[1] + f.jaw * 0.65 - f.by * 0.3, mid.at[2]], r: mid.r })]
      // (a bare jaw swings on its hinge as well: the lower a lump, the farther)
      : m.front.map(({ at, r }) => this.lump({ at: [at[0], at[1] + f.jaw * soft((at[1] - 12) / 24) * 0.8, at[2]], r }));
    [this.skullE, this.beardE].forEach((E, n) => WAYS.forEach(([x, y], i) => { this.far[n][i] = Math.max(...E.map((e) => e.x * x + e.y * y + Math.hypot(e.a[0] * x + e.a[3] * y, e.a[1] * x + e.a[4] * y, e.a[2] * x + e.a[5] * y))); }));
    m.behind?.(this, this.c); if (!m.noEars) for (const s of [-1, 1] as const) if (!front(s)) this.ear(s);
    if (m.is === 'cloth') this.wrap(); else { this.hair(); this.skin(); }
    this.mouth(); this.nose(); for (const s of [-1, 1] as const) this.eye(s); if (m.is === 'cloth') { for (const s of [-1, 1] as const) this.brow(s); this.rim(); } if (m.wear) m.wear(this, this.c); else if (m.edge) this.cap(); if (m.is !== 'cloth') for (const s of [-1, 1] as const) this.brow(s);
    if (!m.noEars) for (const s of [-1, 1] as const) if (front(s)) this.ear(s); m.over?.(this, this.c);
  }
  private ear(s: 1 | -1) {
    const l = (s * 84 + this.o.yaw) * D, k = Math.abs(Math.sin(l)), [x, y] = this.seen([s * 52.5, 2, -6]), go = soft((Math.cos(l) + 0.42) / 0.3), w = 11 * (0.55 + 0.45 * k) * go, n = s < 0 ? 0 : 1;
    this.c.add(`ear${n}`, this.round(x, y, w, 12.3 * go, 20), { tone: this.p.skin, line: 1.1, shade: [2.6, 3], rim: 1.6 }).add(`earin${n}`, this.round(x + s * 0.6, y + 1.4, w * 0.5, 6.4 * go, 12), flat(this.p.skin.sh));
  }
  /** Skull and beard: one head of hair. Where the one lies in the other it has no edge. */
  private hair() {
    const { c, p } = this, one = (E: Egg[], n: number) => { const r = hull(40, E), w = r.w!, F = this.far[1 - n]; for (let i = 0; i < w.length; i++) { let e = -Infinity; for (let j = 0; j < 36; j++) e = Math.max(e, r.p[i * 2] * WAYS[j][0] + r.p[i * 2 + 1] * WAYS[j][1] - F[j]); w[i] *= soft((e + 1) / 5); } return r; }, S: Style = { tone: p.hair, line: 0, shade: [10, 11], rim: 2.4, lit: 'hair' };
    if (this.m.is === 'bare') { c.add('skull', hull(40, this.skullE), { ...S, line: 0.6 }); return; }
    c.add('skull', one(this.skullE, 0), S).add('beard', one(this.beardE, 1), S);
    // (big locks of it, lit from above: they run down and out from the corners of his mouth, and give with its end)
    const lock = (n: number, q: P2[], r: number) => c.add(`lock${n}`, ribbon(through([[...q[0], 0.2], [...q[1], r], [...q[2], 0.1]], 3).map(([x, y, w]) => { const k = soft((y - 40) / 40), P = this.seen([x + this.f.bx * k, this.low(y) - this.f.by * k, this.deep(y) * Math.sqrt(Math.max(0, 1 - (x / 56) ** 2))]); return [P[0], P[1], w * this.k * soft((-2 - this.out([P[0], P[1]])[0]) / 4)]; })), flat(p.hair.hi, 0.7));
    lock(0, [[-45, 20], [-42, 36], [-31, 52]], 2.4); lock(1, [[-28, 46], [-21, 60], [-9, 71]], 2.8); lock(2, [[41, 24], [38, 38], [29, 52]], 2);
  }
  /** What is bare of his face, from under the cap to where the beard begins; the shade the cap throws on it. */
  private skin() {
    if (this.m.is === 'bare') { this.c.add('face', hull(44, this.beardE), { tone: this.p.skin, line: 1.5, shade: [9, 7], rim: 2.2, lit: 'head' }); if (this.m.side) this.sides(); this.under(); return; }
    const { c, p, f } = this, q = [...FACE, ...mirror(FACE).reverse().slice(1)].map(([x, y]): P2 => [x, y - f.low * 3 * Math.exp(-(((Math.abs(x) - 38) / 16) ** 2))]), top = span(q.length, (u) => [u * 46, -44]);
    c.add('face', between(top.map((a) => this.inside(a, 0, 0.3)), q.map((a) => this.inside(a, 0, 0.3)), [top.map((a) => 1 - this.gone(a, 0, 0.3)), q.map((a) => 1 - this.gone(a, 0, 0.3))]), { tone: p.skin, inner: true, line: 1.5, shade: [9, 5], rim: 1.6, lit: 'head' });
    this.under();
  }
  /** Short hair before his ears, and the little shade under his lip: without them a bare cheek is one empty plane. */
  private sides() {
    const { c, p } = this; for (const s of [-1, 1] as const) {
      const line = (out: number) => through([[64 + 9 * out, -34], [63 + 8 * out, -18], [62.5 + 6 * out, -4], [63 + 2 * out, 9]].map(([x, y]) => [...this.inside([s * x, y], 0, 0.6)]), 4) as P2[], far = line(1.4), near = line(-1);
      c.add(`side${s < 0 ? 0 : 1}`, s < 0 ? between(far, near) : between(near, far), { tone: p.hair, inner: true, line: 0, shade: [3, 3], rim: 0, lit: 'hair' });
    }
    const y = 50 + this.f.jaw * 0.9 + Math.max(0, this.f.ml - 12) * 0.5; c.add('chin', this.line([[-9, y - 1.4, 0.3], [0, y + 1, 2.2], [9, y - 1.4, 0.3]], 1), flat(p.skin.sh, 0.75));
  }
  /** The shade of what he wears on his brow. */
  private under() {
    const E = this.m.edge, { c, p } = this; if (!E) return;
    const under = (l: number, d: number): P2 => this.inside([l * 76, E.y - E.up * Math.cos((l * 76) / R) + d], 0, 0.4);
    c.add('brow', between(span(13, (u) => under(u, 0)), span(13, (u) => under(u, E.half + 4.5 + 3 * (1 - u * u)))), flat(p.skin.edge, 0.4));
  }
  /** A round opening in the cloth, seen: `u` 0..1 round it, `by` wider. */
  /** (nearly flat, a little before the face: it hides his far cheek as he turns) */
  private open(u: number, by: number): P2 { const H = this.m.hole!, a = u * 2 * Math.PI, y = -Math.cos(a), x = Math.sin(a) * (H.w + by) * (1 - 0.16 * Math.max(0, y) * Math.abs(Math.sin(a))), v = (H.h + by) * y, q = this.seen([x, H.y + v + (y > 0 ? this.f.jaw * 0.5 * y : 0), 46 - 15 * (x / 50) ** 2 - 7 * (v / 50) ** 2]); return [q[0], q[1]]; }
  /** Cloth all round, and in its opening the face: darkest under its edge. */
  private wrap() {
    const { c, p } = this, S: Style = { tone: p.cloth!, line: 0, shade: [13, 12], rim: 2.6, lit: 'cloth' }, half = (s: 1 | -1, by: number) => span(25, (u) => { const t = (u + 1) / 4; return this.open(s < 0 ? 1 - t : t, by); });
    c.add('wrap', hull(44, [...this.skullE, ...this.beardE]), S);
    c.add('face', between(half(-1, 0), half(1, 0)), { tone: p.skin, inner: true, line: 0, shade: [9, 7], rim: 0, lit: 'head' });
  }
  private rim() { const { c, p, m } = this, e = m.hole!.edge; c.add('rim', ribbon(Array.from({ length: 49 }, (_, i) => [...this.open(i / 48, e * 0.75), e * this.k])), { tone: p.rim ?? p.cloth!, inner: true, line: 1.1, shade: [2.4, 2.4], rim: 1.6, cast: [2.2, 4.6], dark: 0.3 }); }
  private mouth() {
    const { c, p } = this, q0 = this.m.mouth ?? 1, f = q0 === 1 ? this.f : { ...this.f, mw: this.f.mw * q0, mc: this.f.mc * q0, mu: this.f.mu * q0, ml: this.f.ml * q0, mx: this.f.mx * q0 }, y0 = 34 + f.my, w = Math.max(2, f.mw), e = (a: number) => a + (0.2 - a) * f.ms, N = 19, yc = -f.mc, X = (u: number) => w * Math.sin((u * Math.PI) / 2), k = (x: number) => (-f.mk * x) / w;
    const U = (x: number) => yc + (f.mu - yc) * Math.max(0, 1 - (x / w) ** 2) ** e(1 - 0.5 * f.mr), L = (x: number) => Math.max(U(x), yc + (f.ml - yc) * Math.max(0, 1 - (x / w) ** 2) ** e(0.55)), at = (x: number, y: number): P2 => this.on([x + f.mx, y0 + y + k(x)], 5);
    const row = (g: (x: number) => number, r = 1) => span(N, (u) => { const x = X(u) * r; return at(x, g(x)); }), high = f.ml - f.mu, tooth = Math.min(high * (0.5 + 0.02 * f.ms), 9 + 2 * f.ms), T = (x: number) => Math.min(L(x), U(x) + f.up * tooth * Math.max(0, 1 - (x / w) ** 2) ** 0.18), B = (x: number) => Math.max(T(x), L(x) - f.lo * tooth * Math.max(0, 1 - (x / w) ** 2) ** 0.18);
    // (his lower lip, a warm edge that shows he has one under all that beard)
    c.add('lip', ribbon(span(7, (u) => [u * w * 0.55, 0]).map(([x], i) => [...at(x, L(x) + 3), [0.5, 1.8, 2.7, 3, 2.7, 1.8, 0.5][i] * Math.min(1, 0.35 + high / 14)])), flat(p.lip));
    c.add('mouth', between(row(U), row(L)), { ...flat(p.mouth), tone: { c: p.mouth, sh: p.mouth, hi: p.mouth, edge: p.hair.sh }, line: 1.8 });
    const tw = w * 0.72, tip = f.ml - f.tongue * high * 0.5, G = (x: number) => { const v = Math.min(1, Math.abs(x) / tw); return Math.min(L(x), Math.max(T(x), f.ml + (tip - f.ml) * Math.sqrt(1 - v * v) + (f.tongue > 0.05 ? 1.6 * Math.exp(-((x / (w * 0.12)) ** 2)) : 0) + (v >= 1 ? 99 : 0))); };
    const in0 = 0.72 + 0.28 * Math.min(1, f.gaps); c.add('tongue', between(row(G, 0.72), row(L, 0.72)), flat(p.tongue)).add('teeth', between(row(U), row(T)), flat(p.tooth[0])).add('teethlow', between(row(B, in0), row(L, in0)), flat(p.tooth[1]));
    [-0.62, -0.3, 0, 0.3, 0.62].forEach((u, i) => { const x = u * w, r = 0.95 * f.gaps; c.add(`gap${i}`, ribbon([0, 0.5, 1].map((v) => [...at(x * (1 + 0.02 * v), U(x) + (L(x) - U(x)) * v), r])), flat(p.mouth)); });
    c.add('bite', ribbon(row((x) => (T(x) + B(x)) / 2).filter((_, i) => i % 2 === 0).map(([x, y]) => [x, y, 1.05 * f.gaps])), flat(p.mouth));
    // (the moustache lies on the upper lip and goes where it goes)
    if (this.m.is === 'beard') for (const s of this.o.yaw > 0 ? [1, -1] : [-1, 1]) {
      const q = (u: number, dy: number, r: number) => { const x = s * w * u; return [x + f.mx, y0 + U(Math.max(-w, Math.min(w, x))) + k(x) + dy, r]; }, rise = 0.3 * f.mc, m = Math.min(1.12, 0.78 + w / 80);
      c.add(`mous${s < 0 ? 0 : 1}`, this.line([[s * 1.2 + f.mx * 0.4, y0 + f.mu - 6, 4.4 * m], q(0.45, -3.6, 5.5 * m), q(0.9, -2.6 - rise * 0.3, 3.9 * m), q(1.12 + 4 / w, -1 - rise, 0.6)], 7, 4), { tone: p.hair, inner: true, line: 0.9, cast: [0.5, 3], dark: 0.42, rim: 2, shade: [2, 3.2], soft: 0.2 });
    }
  }
  private nose() {
    const { c, p, f } = this, q = this.m.nose ?? 1, y = 15 - f.low * 1.5, a: P2[] = points(`M0 ${y - 12} C-5 ${y - 12} -8 ${y - 5} -11 ${y - 1} C-15 ${y + 3} -13 ${y + 10} -6 ${y + 9} C-3 ${y + 11} -1 ${y + 11} 0 ${y + 11}`, 5).map(([a, b]) => [a * q, y + 4 + (b - y - 4) * q]);
    c.add('nose', between(a.map((e) => this.on(e, 12)), mirror(a).map((e) => this.on(e, 12))), { tone: p.skin, inner: true, cast: [2, 5], dark: 0.22, line: 0.9, shade: [4, 4], rim: 1.8, lit: 'head' }); const [x, z] = this.on([-3, y - 3], 12); c.add('shine', this.round(x, z, 3 * q, 2 * q, 10, -0.5), flat('#FFF2DA', 0.75));
  }
  private eye(s: 1 | -1) {
    const { c, p, f } = this, n = s < 0 ? 0 : 1, open = Math.max(0, n ? f.eye1 : f.eye0), o = Math.min(1, open), far = Math.max(0, s * Math.sin(this.o.yaw * D)), X = s * (20 - 6 * far), cy = -5, hw = 14 * (1 - 0.16 * far), out = 3, calm = 1 - Math.min(1, f.tight + f.laugh), lid = (v: number) => Math.max(0, 1 - Math.abs(v) ** 2.8) ** 0.5, bow = (v: number) => Math.max(0, 1 - v * v);
    // (where the lids meet when they are shut: a calm line, an arch when he laughs, a crease from the nose outwards when he squeezes them)
    const shut = (v: number, lower: boolean) => cy + calm * (6 + 3 * bow(v)) + f.laugh * (9.5 - 14 * bow(v) ** 0.8) + f.tight * (7 + (lower ? 4 : -6) * (v + 1)), wide = 1 + 0.12 * Math.max(f.laugh, f.tight) * (1 - o), big = this.m.eye ?? 1, low0 = this.m.eyeY ?? 0, put = ([x, y]: P2): P2 => [X + (x - X) * big, cy + (y - cy) * big + low0];
    const cut = (v: number) => (f.slant > 0 ? f.slant * (1 - v) : -f.slant * (1 + v)) * 5.5, high = (v: number) => o * (cy + 2 - (16.5 * open + 2) * lid(v) + cut(v) * lid(v)) + (1 - o) * shut(v, false), low = (v: number) => o * (cy + 2 + (16.5 * open * (1 - 0.55 * f.low) - 2) * lid(v) ** 0.7 - 6 * f.low * bow(v)) + (1 - o) * shut(v, o < 0.5), up = along(high), lo = along(low), at = (v: number, y: number) => this.inside(put([X + s * v * hw * wide, y]), out, 1.6);
    const V = span(13, (u) => [Math.sin((u * Math.PI) / 2), 0]).map(([v]) => (s < 0 ? -v : v)), row = (g: (v: number) => number) => V.map((v) => at(v, g(v)));
    c.add(`white${n}`, between(row(up), row((v) => o * lo(v) + (1 - o) * up(v))), { tone: { c: '#FFFFFF', sh: '#D9D3EC', hi: '#FFFFFF', edge: p.skin.edge }, inner: true, line: 1.1 * o, shade: [2.2, 0], rim: 0, soft: 0 });
    c.add(`dim${n}`, between(row(up), row((v) => Math.min(lo(v), up(v) + 6.4 * open * o))), flat('#8B7FB8', 0.4));
    // (the ball looks out between the lids: they cut it, nothing else does)
    const ex = X + f.gx * 5, ey = cy + f.gy * 5 + 0.5, disc = (name: string, dy: number, rx: number, ry: number, col: string) => { const g = (u: number, k: number): P2 => { const x = ex + rx * Math.sin((u * Math.PI) / 2), v = Math.max(-1, Math.min(1, ((x - X) * s) / hw)), a = up(v), b = Math.max(a, o * lo(v) + (1 - o) * a), y = ey + dy + k * ry * Math.cos((u * Math.PI) / 2); return this.inside(put([x, Math.max(a, Math.min(b, y))]), out, 2.2); }; c.add(`${name}${n}`, between(span(9, (u) => g(u, -1)), span(9, (u) => g(u, 1))), flat(col)); };
    const I = f.ir; disc('iris', 0, 9.6 * I, 11.3 * I, p.iris[1]); disc('glow', 3 * I, 7.7 * I, 7.7 * I, p.iris[0]); disc('pupil', 0, 5.3 * I, 6.7 * I, p.pupil);
    const seen = soft(o * 2 - 0.5), spark = (name: string, dx: number, dy: number, r: number) => { const g = (u: number, k: number): P2 => { const x = ex + dx + r * seen * Math.sin((u * Math.PI) / 2), v = Math.max(-1, Math.min(1, ((x - X) * s) / hw)), a = up(v) + 1.2, y = ey + dy + k * 1.12 * r * seen * Math.cos((u * Math.PI) / 2); return this.inside(put([x, Math.max(a, y)]), out, 2.4); }; c.add(`${name}${n}`, between(span(7, (u) => g(u, -1)), span(7, (u) => g(u, 1))), flat('#FFFFFF')); }; spark('sparkA', -3.2 * I, -4.2 * o * I, 3.4 * I); spark('sparkB', 3 * I, 4.6 * o * I, 1.7 * I);
    // (his upper lid: the one strong line of the eye, thickest outside; squeezed, a second one meets it at the nose)
    const T = [-1.02, -0.56, 0, 0.62, 1.1], H0 = [0.16, 0.84, 1.02, 0.86, 0.12], W = [0.9, 1.9, 2.6, 3, 1.5], H1 = [-1, -0.55, 0, 0.6, 1.1], order = s < 0 ? [4, 3, 2, 1, 0] : [0, 1, 2, 3, 4], more = (1 - o) * (f.laugh * 0.5 + f.tight * 0.4);
    c.add(`lash${n}`, ribbon(through(order.map((i) => { const y1 = shut(Math.max(-1, Math.min(1, H1[i])), false) + (i === 4 ? f.laugh * 2 - f.tight * 1.4 : 0); return [T[i] * o + H1[i] * (1 - o), o * (cy - 16.5 * open * H0[i] + cut(Math.max(-1, Math.min(1, T[i]))) * Math.min(1, H0[i] * 1.1)) + (1 - o) * y1, W[i] + more * (i > 0 && i < 4 ? 1.6 : 0.3)]; }), 3).map(([v, y, r]) => [...at(v, y), r]), 2), flat(p.lash));
    if (this.m.lash) [0, 1].forEach((j) => { const v = 0.98 - j * 0.26, y = o * up(0.94 - j * 0.3) + (1 - o) * shut(v, false), l = this.m.lash! * (1 - 0.25 * j); c.add(`flick${n}${j}`, ribbon(through([[v, y + 1, 1.9], [v + 0.2 * l, y - 2.4 * l + (1 - o) * 3 * calm, 1.3], [v + 0.36 * l, y - 6.5 * l + (1 - o) * 7 * calm, 0.2]], 3).map(([a, b, r]) => [...at(a, b), r]), 2), flat(p.lash)); });
    const t = f.tight * (1 - o); c.add(`lash2${n}`, ribbon(through([-1, -0.5, 0, 0.5, 1.1].map((v, i) => [...at(v, shut(v, true)), [1.5, 2.7, 2.7, 2, 0.4][i] * t]), 2)), flat(p.lash));
    const folds = Math.max(0, f.low - 0.15) * (1 - o); c.add(`fold${n}`, ribbon(through([-0.7, 0, 0.7].map((v, i) => [...at(v, Math.max(lo(0) + 6 * f.low * o, shut(0, true)) + (i === 1 ? 2 : 4) + (1 - o) * 4 + 1), [0.1, 1.2, 0.1][i] * folds]), 4)), flat(p.skin.edge, 0.55));
    c.add(`crow${n}`, ribbon([[1.02, 5.5], [1.24, 5.5], [1.5, 5.2]].map(([v, y], i) => [...at(v, cy + y), [0.9, 0.8, 0.2][i] * t])), flat(p.skin.edge, 0.8));
  }
  private brow(s: 1 | -1) {
    const { c, p, f, m } = this, b = m.brow ?? 1, big = m.eye ?? 1, y = -28 * big + (m.eyeY ?? 0) + (big - 1) * 14, W = 15.5, X = 20, [a, q, e] = s < 0 ? [f.in0, f.mid0, f.out0] : [f.in1, f.mid1, f.out1];
    c.add(`brow${s < 0 ? 0 : 1}`, this.line([[s * (X - W - f.knit), y - a + 1, 2.4 * b], [s * (X - W * 0.4), y - q * 0.8 - a * 0.2, 4 * b], [s * (X + W * 0.45), y - q * 0.7 - e * 0.3 - 1, 3.6 * b], [s * (X + W + 2.5), y - e + 4, 0.8 * b]], 5, 4), { tone: p.hair, inner: true, cast: [1, 3], dark: 0.24, line: 0.9, rim: 1.6, shade: [1.4, 1.6], soft: 0.1 });
  }
  /** A place on something he wears about its middle at `y`: it is a thing of its own, lifted (`cu`) and tilted (`ct`) by a little, lying `tilt` askew. */
  worn([x, y, z]: V3, y0: number, tilt = 0): P2 { const t = (this.f.ct + tilt) * D, ct = Math.cos(t), st = Math.sin(t), Y = y - y0, q = this.seen([x * ct - Y * st, y0 + x * st + Y * ct - this.f.cu, z]); return [q[0], q[1]]; }
  /** Along a band round his head at `dy` below its middle, as far as it is seen: `u` from its left end (-1) to its right one. */
  ringAt(E: Band, u: number, dy = 0, more = 0): P2 { const l = this.brim(E.w, E.d) - Math.PI / 2 + (Math.PI / 2) * u; return this.worn([(E.w + more) * Math.sin(l), E.y - E.up * Math.cos(l) + dy, (E.d + more) * Math.cos(l) - 2], E.y, E.tilt); }
  /** A thick band that stands up all round: as high at its ends as before him, its corners round (from so far in). */
  band(name: string, E: Band, s: Style, n = 21, round = 9) {
    const h = E.half * 0.94, wide = Math.hypot(E.w * this.cy, E.d * this.sy), side = (d: 1 | -1) => span(n, (u) => { const k = 1 - Math.min(1, (wide * (1 - Math.abs(Math.sin((u * Math.PI) / 2)))) / round); return this.ringAt(E, u, d * h * Math.max(0.12, Math.sqrt(1 - k * k))); });
    this.c.add(name, between(side(-1), side(1)), s);
  }
  /** The dome over a band: all of an egg above it, `high` over it, from where the band goes behind him on one side to where it does on the other. */
  dome(name: string, E: Band, high: number, s: Style, less = 2.5) {
    const b = this.brim(E.w, E.d), tilt = this.f.ct + (E.tilt ?? 0), ends = [b - Math.PI, b].map((l) => Math.acos(((E.up * Math.cos(l) + 1) * E.w) / high ** 2)), [x, y] = this.worn([0, E.y, -2], E.y, E.tilt), e = this.lump({ at: [0, E.y, -2], r: [E.w - less, high, E.d - less] });
    const over = (u: number): P2 => { const a = (u < 0 ? u * ends[0] : u * ends[1]) + (this.o.roll + tilt) * D, dx = Math.sin(a), dy = -Math.cos(a), A = e.a, q = [A[0] * dx + A[3] * dy, A[1] * dx + A[4] * dy, A[2] * dx + A[5] * dy], l = Math.hypot(...q) || 1; return [x + (A[0] * q[0] + A[1] * q[1] + A[2] * q[2]) / l, y + (A[3] * q[0] + A[4] * q[1] + A[5] * q[2]) / l]; };
    this.c.add(name, between(span(31, over), span(31, (u) => this.ringAt({ ...E, w: E.w - less, d: E.d - less }, u, -1))), s);
  }
  /** The pearl diver's knitted cap. */
  private cap() {
    const { c, p } = this, E = CAP, high = E.top + E.up * 0.6; this.dome('dome', E, high, { tone: p.cap, line: 1.1, shade: [15, 8], rim: 2.4 });
    [0.42, 0.74].forEach((h, i) => { const w = Math.sqrt(1 - h * h) * 0.985, R = { ...E, w: (E.w - 2.5) * w, d: (E.d - 2.5) * w, up: E.up * (1 - h) }; c.add(`seam${i}`, ribbon(span(11, (u) => this.ringAt(R, u, -high * h)).map((q, j) => [...q, j && j < 10 ? 1 : 0.4])), flat(p.dots, 0.5)); });
    this.band('band', E, { tone: p.band, line: 1.1, shade: [6, 4], rim: 2, cast: [0, 5], dark: 0.34 });
    for (let i = 0; i < 28; i++) { const l = (i * 2 * Math.PI) / 28, k = Math.max(0, Math.cos(l) * this.cy - Math.sin(l) * this.sy), [X, Y] = this.worn([(E.w + 1) * Math.sin(l), E.y - E.up * Math.cos(l), (E.d + 1) * Math.cos(l) - 2], E.y); c.add(`dot${i}`, k < 0.12 ? none(8) : this.round(X, Y, 2.3 * k ** 0.7, 2.3, 8), flat(p.dots)); }
  }
}
