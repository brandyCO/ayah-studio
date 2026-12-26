// A bearded man's head in the bold look (boldHead.ts, his own features) as shapes that move: every shape is given in units along its
// curve (x) and up and down (y), the bone at [0, 56], and laid round a head that turns. His face is a set of numbers (`Face`) that
// can be blended from one feeling to the next: brows, lids, eyes, cheeks, jaw, lips, teeth, tongue, and what swings after him.
import { between, hull, none, ribbon, through, type Cel, type P2, type Ring, type Style, type Tone } from '../../rig/cel';

/** Everything a face can do. Heights are up, in units; `0` and `1` in a name: his right and his left (the first on the screen). */
export interface Face {
  /** Each brow above where it rests: its inner end, its middle, its outer end; how far the inner ends go to the nose. */ in0: number; mid0: number; out0: number; in1: number; mid1: number; out1: number; knit: number;
  /** How far each eye is open (1; more: startled); how shut eyes look (neither: calm): squeezed (0..1), laughing (0..1). */ eye0: number; eye1: number; tight: number; laugh: number; gx: number; gy: number; /** His upper lids: down at the nose (above 0: angry, set) or down outside (below 0: sad, worn out); his irises (1; smaller: startled). */ slant: number; ir: number; /** How far his cheeks push up under them. */ low: number;
  /** His mouth: half its width; how high its corners are; how far the middle of each lip is under its middle line; round like an "o" (0..1), square like clenched teeth (0..1); aside, down, on one side higher. */ mw: number; mc: number; mu: number; ml: number; mr: number; ms: number; mx: number; my: number; mk: number;
  /** How much shows (0..1): upper teeth, lower teeth, tongue, the gaps between teeth. */ up: number; lo: number; tongue: number; gaps: number;
  jaw: number; sx: number; sy: number;
  /** What swings after him: the end of the beard aside and up, the cap up and tilted. */ bx: number; by: number; cu: number; ct: number;
}
export const REST: Face = { in0: 0, mid0: 0, out0: 0, in1: 0, mid1: 0, out1: 0, knit: 0, eye0: 1, eye1: 1, tight: 0, laugh: 0, gx: 0, gy: 0, slant: 0, ir: 1, low: 0, mw: 17, mc: 2, mu: 1, ml: 5, mr: 0, ms: 0, mx: 0, my: 0, mk: 0, up: 1, lo: 0, tongue: 0, gaps: 0, jaw: 0, sx: 1, sy: 1, bx: 0, by: 0, cu: 0, ct: 0 };
export interface HeadPaint { skin: Tone; hair: Tone; cap: Tone; band: Tone; dots: string; lash: string; iris: [string, string]; pupil: string; mouth: string; tooth: [string, string]; tongue: string; lip: string }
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
const SKULL = even(points('M-1 -62 L-36 -60 C-48 -46 -51 0 -50 26 C-46 58 -22 70 -1 70', 14), 30);
const LOW = even(points('M-48 -42 C-51 -24 -53 0 -54 14 C-55 26 -55 36 -53 44 C-51 58 -42 68 -34 71 C-31 72.5 -28 71.5 -26 70 C-20 78 -10 81.5 0 81.5', 14), 34), FACE = even(points('M-38 -42 C-38 -42 -50 -34 -54 -18 C-57 -2 -52 18 -38 24 C-24 28 -12 22 0 22', 14), 34);
/** Half as wide as the outline is at each height (every half unit from -42 down), and what is left of his turn there. */
const TOP = -42, WIDE = Float64Array.from({ length: 250 }, (_, k) => { const Y = TOP + k / 2; let i = 1; while (i < LOW.length - 1 && LOW[i][1] < Y) i++; const u = Math.max(0, Math.min(1, (Y - LOW[i - 1][1]) / (LOW[i][1] - LOW[i - 1][1] || 1))); return -(LOW[i - 1][0] + (LOW[i][0] - LOW[i - 1][0]) * u); }), wide = (Y: number) => { const x = Math.max(0, Math.min(248.9, (Y - TOP) * 2)), i = x | 0; return WIDE[i] + (WIDE[i + 1] - WIDE[i]) * (x - i); };
const DOME = even(points('M-55 -38 C-58 -64 -35 -84 -1 -84', 20), 30), CAP = { w: 57, y: -30, h: 12, arch: 8 };

/** A line over -1..1 worked out once and read from then on, closest together at its ends, where a lid is steepest. */
const along = (f: (v: number) => number) => { const N = 28, T = Float64Array.from({ length: N + 2 }, (_, i) => f(Math.sin((Math.min(1, (2 * i) / N - 1) * Math.PI) / 2))); return (v: number) => { const x = v <= -1 ? 0 : v >= 1 ? N : (Math.asin(v) / Math.PI + 0.5) * N, i = x | 0; return T[i] + (T[i + 1] - T[i]) * (x - i); }; };

export class CelHead {
  constructor(private c: Cel, private p: HeadPaint) {}
  private o!: HeadAt; private f!: Face; private ca = 1; private sa = 0; private st = 0;
  /** From the head's own frame into the picture: the squash, the roll, the place. */
  private put = ([x, y]: P2): P2 => { const X = x * this.f.sx, Y = (y - 56) * this.f.sy; return [this.o.x + X * this.ca - Y * this.sa, this.o.y + X * this.sa + Y * this.ca]; };
  /** What the jaw takes along. */
  private jaw = ([x, y]: P2): P2 => { const j = this.f.jaw, k = soft((y - 30) / 34); return [x * (1 + 0.0022 * j * k), y + j * k]; };
  /** How far round the head a place is. */
  private angle = (x: number) => { const l = x / R + this.o.yaw * D; return l < -Math.PI / 2 ? -Math.PI / 2 : l > Math.PI / 2 ? Math.PI / 2 : l; };
  /** Round the head: `out` how far it stands out from it. */
  private on = ([x, y]: P2, out = 0): P2 => { const l = this.angle(x); return this.put([(R + out) * Math.sin(l), y + this.o.nod * Math.cos(l)]); };
  /** The same, but no farther out than the outline of hair and beard, less `by`: where he turns away there is no face behind it. */
  private inside = ([x, y]: P2, out: number, by: number, down = 0): P2 => { const l = this.angle(x), Y = y + this.o.nod * Math.cos(l), side = this.st * 9 * soft((Y + 10) / 70), w = wide(Y) - by; return this.put([Math.max(side - w, Math.min(side + w, (R + out) * Math.sin(l))), Y + down]); };
  /** How far a place is over the edge of what is seen of him (0..1): there his hair and his face end together, with nothing of their own. */
  private gone = ([x, y]: P2, out: number, by: number) => { const l = this.angle(x), Y = y + this.o.nod * Math.cos(l); return soft((Math.abs((R + out) * Math.sin(l) - this.st * 9 * soft((Y + 10) / 70)) - wide(Y) + by + 3) / 3); };
  /** On its outline: only his chin goes with his look, and the end of the beard swings. */
  private edge = ([x, y]: P2): P2 => { const k = soft((y - 14) / 66); return this.put([x + this.st * 9 * soft((y + 10) / 70) + this.f.bx * k * k, y - this.f.by * k * k]); };
  /** A line drawn on it: `[x, y, half its width]`. */
  private line = (p: number[][], out: number, each = 3, ends = 2): Ring => ribbon(through(p, each).map(([x, y, r]) => [...this.on([x, y], out), Math.max(0, r)]), ends);
  private round = (x: number, y: number, rx: number, ry: number, n: number, tilt = 0): Ring => { const a = this.o.roll * D + tilt, c = Math.cos(a), s = Math.sin(a); return hull(n, [{ x, y, a: [rx * c, -ry * s, 0, rx * s, ry * c, 0] }]); };

  draw(o: HeadAt, f: Face) {
    this.o = o; this.f = f; this.ca = Math.cos(o.roll * D); this.sa = Math.sin(o.roll * D); this.st = Math.sin(o.yaw * D); const front = (s: 1 | -1) => Math.cos((s * 84 + o.yaw) * D) > 0.1;
    for (const s of [-1, 1] as const) if (!front(s)) this.ear(s);
    this.skull(); this.beard(); this.mouth(); this.nose(); for (const s of [-1, 1] as const) this.eye(s); this.cap(); for (const s of [-1, 1] as const) this.brow(s);
    for (const s of [-1, 1] as const) if (front(s)) this.ear(s);
  }
  private ear(s: 1 | -1) {
    const l = (s * 84 + this.o.yaw) * D, k = Math.abs(Math.sin(l)), [x, y] = this.put([(R + 4) * Math.sin(l), 1 + this.o.nod * 0.3]), go = soft((Math.cos(l) + 0.42) / 0.3), w = 11 * (0.55 + 0.45 * k) * go, n = s < 0 ? 0 : 1;
    this.c.add(`ear${n}`, this.round(x, y, w, 12.3 * go, 20), { tone: this.p.skin, line: 1.1, shade: [2.6, 3], rim: 1.6 }).add(`earin${n}`, this.round(x + s * 0.6, y + 1.4, w * 0.5, 6.4 * go, 12), flat(this.p.skin.sh));
  }
  private skull() {
    const { c, p } = this, l = SKULL.map((q) => this.edge(this.jaw(q))), r = mirror(SKULL).map((q) => this.edge(this.jaw(q)));
    c.add('skull', between(l, r), { tone: p.skin, line: 1.1, shade: [11, 6], rim: 2, cast: [2, 6], lit: 'head' });
    // (the shade the cap throws on his brow)
    c.add('brow', between(span(13, (u) => this.on([u * 74, -44])), span(13, (u) => this.on([u * 74, -31 + 9 * u * u]))), flat(p.skin.edge, 0.4));
  }
  private beard() {
    const { c, p, f } = this, low = [...LOW, ...mirror(LOW).reverse().slice(1)].map((q) => this.edge(this.jaw(q))), win = [...FACE, ...mirror(FACE).reverse().slice(1)].map(([x, y]): P2 => [x, y - f.low * 3 * Math.exp(-(((Math.abs(x) - 38) / 16) ** 2))]), up = win.map((q) => this.inside(q, 2, 0.4)), w = win.map((q) => 1 - this.gone(q, 2, 0.4));
    c.add('beard', between(low, up, [w, w]), { tone: p.hair, line: 1.3, shade: [10, 11], rim: 2.2, lit: 'beard' });
    // (big locks of it, lit from above: they run down and out from the corners of his mouth, and swing with its end)
    const lock = (n: number, q: P2[], r: number) => c.add(`lock${n}`, ribbon(through([[...q[0], 0.2], [...q[1], r], [...q[2], 0.1]], 3).map(([x, y, w]) => { const k = soft((y - 14) / 66), e = this.inside([x, y], 1, 5, this.jaw([x, y])[1] - y), a = f.bx * k * k * 0.8, b = -f.by * k * k * 0.8; return [e[0] + a * this.ca - b * this.sa, e[1] + a * this.sa + b * this.ca, w * (1 - this.gone([x, y], 1, 5))]; })), flat(p.hair.hi, 0.75));
    lock(0, [[-47, 22], [-45, 38], [-37, 55]], 2.1); lock(1, [[-33, 44], [-26, 58], [-15, 67]], 2.4); lock(2, [[47, 24], [45, 38], [38, 54]], 1.8);
  }
  private mouth() {
    const { c, p, f } = this, y0 = 34 + f.my, w = Math.max(2, f.mw), e = (a: number) => a + (0.2 - a) * f.ms, N = 19, yc = -f.mc, X = (u: number) => w * Math.sin((u * Math.PI) / 2), k = (x: number) => (-f.mk * x) / w;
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
    for (const s of this.o.yaw > 0 ? [1, -1] : [-1, 1]) {
      const q = (u: number, dy: number, r: number) => { const x = s * w * u; return [x + f.mx, y0 + U(Math.max(-w, Math.min(w, x))) + k(x) + dy, r]; }, rise = 0.3 * f.mc, m = Math.min(1.12, 0.78 + w / 80);
      c.add(`mous${s < 0 ? 0 : 1}`, this.line([[s * 1.2 + f.mx * 0.4, y0 + f.mu - 6, 4.4 * m], q(0.45, -3.6, 5.5 * m), q(0.9, -2.6 - rise * 0.3, 3.9 * m), q(1.12 + 4 / w, -1 - rise, 0.6)], 7, 4), { tone: p.hair, inner: true, line: 0.9, cast: [0.5, 3], dark: 0.42, rim: 2, shade: [2, 3.2], soft: 0.2 });
    }
  }
  private nose() {
    const { c, p, f } = this, y = 15 - f.low * 1.5, a: P2[] = points(`M0 ${y - 12} C-5 ${y - 12} -8 ${y - 5} -11 ${y - 1} C-15 ${y + 3} -13 ${y + 10} -6 ${y + 9} C-3 ${y + 11} -1 ${y + 11} 0 ${y + 11}`, 5);
    c.add('nose', between(a.map((q) => this.on(q, 12)), mirror(a).map((q) => this.on(q, 12))), { tone: p.skin, inner: true, cast: [2, 5], dark: 0.22, line: 0.9, shade: [4, 4], rim: 1.8, lit: 'head' }); const [x, z] = this.on([-3, y - 3], 12); c.add('shine', this.round(x, z, 3, 2, 10, -0.5), flat('#FFF2DA', 0.75));
  }
  private eye(s: 1 | -1) {
    const { c, p, f } = this, n = s < 0 ? 0 : 1, open = Math.max(0, n ? f.eye1 : f.eye0), o = Math.min(1, open), far = Math.max(0, s * Math.sin(this.o.yaw * D)), X = s * (20 - 6 * far), cy = -5, hw = 14 * (1 - 0.16 * far), out = 3, calm = 1 - Math.min(1, f.tight + f.laugh), lid = (v: number) => Math.max(0, 1 - Math.abs(v) ** 2.8) ** 0.5, bow = (v: number) => Math.max(0, 1 - v * v);
    // (where the lids meet when they are shut: a calm line, an arch when he laughs, a crease from the nose outwards when he squeezes them)
    const shut = (v: number, lower: boolean) => cy + calm * (6 + 3 * bow(v)) + f.laugh * (9.5 - 14 * bow(v) ** 0.8) + f.tight * (7 + (lower ? 4 : -6) * (v + 1)), wide = 1 + 0.12 * Math.max(f.laugh, f.tight) * (1 - o);
    const cut = (v: number) => (f.slant > 0 ? f.slant * (1 - v) : -f.slant * (1 + v)) * 5.5, high = (v: number) => o * (cy + 2 - (16.5 * open + 2) * lid(v) + cut(v) * lid(v)) + (1 - o) * shut(v, false), low = (v: number) => o * (cy + 2 + (16.5 * open * (1 - 0.55 * f.low) - 2) * lid(v) ** 0.7 - 6 * f.low * bow(v)) + (1 - o) * shut(v, o < 0.5), up = along(high), lo = along(low), at = (v: number, y: number) => this.inside([X + s * v * hw * wide, y], out, 1.6);
    const V = span(13, (u) => [Math.sin((u * Math.PI) / 2), 0]).map(([v]) => (s < 0 ? -v : v)), row = (g: (v: number) => number) => V.map((v) => at(v, g(v)));
    c.add(`white${n}`, between(row(up), row((v) => o * lo(v) + (1 - o) * up(v))), { tone: { c: '#FFFFFF', sh: '#D9D3EC', hi: '#FFFFFF', edge: p.skin.edge }, inner: true, line: 1.1 * o, shade: [2.2, 0], rim: 0, soft: 0 });
    c.add(`dim${n}`, between(row(up), row((v) => Math.min(lo(v), up(v) + 6.4 * open * o))), flat('#8B7FB8', 0.4));
    // (the ball looks out between the lids: they cut it, nothing else does)
    const ex = X + f.gx * 5, ey = cy + f.gy * 5 + 0.5, disc = (name: string, dy: number, rx: number, ry: number, col: string) => { const g = (u: number, k: number): P2 => { const x = ex + rx * Math.sin((u * Math.PI) / 2), v = Math.max(-1, Math.min(1, ((x - X) * s) / hw)), a = up(v), b = Math.max(a, o * lo(v) + (1 - o) * a), y = ey + dy + k * ry * Math.cos((u * Math.PI) / 2); return this.inside([x, Math.max(a, Math.min(b, y))], out, 2.2); }; c.add(`${name}${n}`, between(span(9, (u) => g(u, -1)), span(9, (u) => g(u, 1))), flat(col)); };
    const I = f.ir; disc('iris', 0, 9.6 * I, 11.3 * I, p.iris[1]); disc('glow', 3 * I, 7.7 * I, 7.7 * I, p.iris[0]); disc('pupil', 0, 5.3 * I, 6.7 * I, p.pupil);
    const seen = soft(o * 2 - 0.5), spark = (name: string, dx: number, dy: number, r: number) => { const g = (u: number, k: number): P2 => { const x = ex + dx + r * seen * Math.sin((u * Math.PI) / 2), v = Math.max(-1, Math.min(1, ((x - X) * s) / hw)), a = up(v) + 1.2, y = ey + dy + k * 1.12 * r * seen * Math.cos((u * Math.PI) / 2); return this.inside([x, Math.max(a, y)], out, 2.4); }; c.add(`${name}${n}`, between(span(7, (u) => g(u, -1)), span(7, (u) => g(u, 1))), flat('#FFFFFF')); }; spark('sparkA', -3.2 * I, -4.2 * o * I, 3.4 * I); spark('sparkB', 3 * I, 4.6 * o * I, 1.7 * I);
    // (his upper lid: the one strong line of the eye, thickest outside; squeezed, a second one meets it at the nose)
    const T = [-1.02, -0.56, 0, 0.62, 1.1], H0 = [0.16, 0.84, 1.02, 0.86, 0.12], W = [0.9, 1.9, 2.6, 3, 1.5], H1 = [-1, -0.55, 0, 0.6, 1.1], order = s < 0 ? [4, 3, 2, 1, 0] : [0, 1, 2, 3, 4], more = (1 - o) * (f.laugh * 0.5 + f.tight * 0.4);
    c.add(`lash${n}`, ribbon(through(order.map((i) => { const y1 = shut(Math.max(-1, Math.min(1, H1[i])), false) + (i === 4 ? f.laugh * 2 - f.tight * 1.4 : 0); return [T[i] * o + H1[i] * (1 - o), o * (cy - 16.5 * open * H0[i] + cut(Math.max(-1, Math.min(1, T[i]))) * Math.min(1, H0[i] * 1.1)) + (1 - o) * y1, W[i] + more * (i > 0 && i < 4 ? 1.6 : 0.3)]; }), 3).map(([v, y, r]) => [...at(v, y), r]), 2), flat(p.lash));
    const t = f.tight * (1 - o); c.add(`lash2${n}`, ribbon(through([-1, -0.5, 0, 0.5, 1.1].map((v, i) => [...at(v, shut(v, true)), [1.5, 2.7, 2.7, 2, 0.4][i] * t]), 2)), flat(p.lash));
    const folds = Math.max(0, f.low - 0.15) * (1 - o); c.add(`fold${n}`, ribbon(through([-0.7, 0, 0.7].map((v, i) => [...at(v, Math.max(lo(0) + 6 * f.low * o, shut(0, true)) + (i === 1 ? 2 : 4) + (1 - o) * 4 + 1), [0.1, 1.2, 0.1][i] * folds]), 4)), flat(p.skin.edge, 0.55));
    c.add(`crow${n}`, ribbon([[1.02, 5.5], [1.24, 5.5], [1.5, 5.2]].map(([v, y], i) => [...at(v, cy + y), [0.9, 0.8, 0.2][i] * t])), flat(p.skin.edge, 0.8));
  }
  private brow(s: 1 | -1) {
    const { c, p, f } = this, y = -28, W = 15.5, X = 20, [a, q, e] = s < 0 ? [f.in0, f.mid0, f.out0] : [f.in1, f.mid1, f.out1];
    c.add(`brow${s < 0 ? 0 : 1}`, this.line([[s * (X - W - f.knit), y - a + 1, 2.4], [s * (X - W * 0.4), y - q * 0.8 - a * 0.2, 4], [s * (X + W * 0.45), y - q * 0.7 - e * 0.3 - 1, 3.6], [s * (X + W + 2.5), y - e + 4, 0.8]], 5, 4), { tone: p.hair, inner: true, cast: [1, 3], dark: 0.24, line: 0.9, rim: 1.6, shade: [1.4, 1.6], soft: 0.1 });
  }
  private cap() {
    const { c, p, f } = this, turn = Math.sin(this.o.yaw * D), E = CAP, t = f.ct * D, ct = Math.cos(t), st = Math.sin(t), lift = (q: P2): P2 => { const x = q[0], y = q[1] + 36; return this.put([x * ct - y * st, x * st + y * ct - 36 - f.cu]); }, up = (q: P2): P2 => lift([q[0] - turn * 4 * soft((-40 - q[1]) / 40), q[1] - f.cu * 0.25 * soft((-40 - q[1]) / 40)]), bow = (x: number) => E.arch * (1 - (x / E.w) ** 2);
    c.add('dome', between(DOME.map(up), mirror(DOME).map(up)), { tone: p.cap, line: 1.1, shade: [15, 8], rim: 2.4 });
    [0.45, 0.78].forEach((u, i) => { const w = E.w * Math.sqrt(1 - u * u) * 0.99, y = E.y - 10 + (-84 - E.y + 10) * u; c.add(`seam${i}`, ribbon(span(9, (v) => [w * v, y - E.arch * 0.8 * (1 - v * v)]).map((q) => [...up(q), 1])), flat(p.dots, 0.5)); });
    // (a rolled edge: as thick at its ends as in the middle, its ends round)
    const r = E.h / 2;
    c.add('band', ribbon(span(17, (u) => [(E.w - r * 0.55) * Math.sin((u * Math.PI) / 2), 0]).map(([x]) => [...lift([x, E.y - r - bow(x)]), r]), 5), { tone: p.band, line: 1.1, shade: [9, 4.5], rim: 2, cast: [0, 5], dark: 0.34 });
    for (let i = -8; i <= 8; i++) { const l = (i * 11.5) / R + this.o.yaw * D, k = Math.max(0, Math.cos(l)), x = (E.w + 1) * Math.sin(l), [X, Y] = lift([x, E.y - r - bow(x)]); c.add(`dot${i + 8}`, k < 0.12 ? none(8) : this.round(X, Y, 2.3 * k ** 0.7, 2.3, 8), flat(p.dots)); }
  }
}
