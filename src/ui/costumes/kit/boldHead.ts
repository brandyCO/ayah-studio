// A bearded man's head in the bold look (bold.ts), drawn from the front and laid round a head that turns: every shape is given in
// units along its curve (x) and up and down (y), the bone at [0, 56]. Two drawings of the same man:
//   own    his own features where they are, with a line round them, light and shade, and a face that moves as a whole
//   plain  the same man simplified and pushed: one shape for hair and beard, a big nose, plain eyes, brows like two blocks
// What he feels is a Mood: brows, eyes, mouth, how far his jaw is down, how far the whole head is squashed or drawn out.
import { Bold, limb, poly, round, through, type P2, type P3, type Tone } from './bold';

export interface Mood {
  /** Each brow (his right one first on the screen): how high its inner end, its middle and its outer end are above where they rest; how far the inner end goes to the nose. */ brows: [[number, number, number, number], [number, number, number, number]];
  eyes: 'open' | 'tight' | 'laugh'; gaze?: P2; /** How wide open; how far his cheeks push up under them. */ wide?: number; low?: number;
  mouth: 'grin' | 'grit' | 'laugh'; /** Its size, and how far it is drawn aside and up on one side. */ big?: P2; skew?: number; shift?: P2;
  jaw?: number; /** Wider and higher (1 as he is). */ sx?: number; sy?: number; flush?: number;
}
export interface HeadPaint { skin: Tone; hair: Tone; cap: Tone; band: Tone; dots: string; lash: string; iris: [string, string]; pupil: string; mouth: string; gum: string; tooth: [string, string]; tongue: string; lip: string }
export interface HeadAt { /** Where its bone is, how far it is turned (degrees, to the right of the picture), rolled and nodded. */ at: P2; yaw: number; roll: number; nod?: number }
const D = Math.PI / 180, soft = (u: number) => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x); };
/** The points of a path of M, L and C (absolute), its corners kept. */
export function points(d: string, each = 12): P2[] {
  const t = d.match(/[MLC]|-?[\d.]+/g)!, out: P2[] = []; let i = 0, c = 'M', p: P2 = [0, 0]; const num = () => +t[i++];
  while (i < t.length) { if (/[MLC]/.test(t[i])) c = t[i++]; if (c === 'C') { const a: P2 = [num(), num()], b: P2 = [num(), num()], e: P2 = [num(), num()], s = p; for (let k = 1; k <= each; k++) { const u = k / each, v = 1 - u; out.push([0, 1].map((j) => v ** 3 * s[j] + 3 * v * v * u * a[j] + 3 * v * u * u * b[j] + u ** 3 * e[j]) as P2); } p = e; } else { const e: P2 = [num(), num()]; if (c === 'L') for (let k = 1; k < 6; k++) out.push([p[0] + ((e[0] - p[0]) * k) / 6, p[1] + ((e[1] - p[1]) * k) / 6]); out.push(e); p = e; } }
  return out;
}
const mirror = (p: P2[]): P2[] => [...p, ...[...p].reverse().map(([x, y]): P2 => [-x, y])];

export class BoldHead {
  /** Half the head's width. */ R: number;
  constructor(private b: Bold, private o: HeadAt, private m: Mood, private c: HeadPaint, readonly plain: boolean) { this.R = plain ? 52 : 50; }
  /** From the head's own frame into the picture: the squash, the roll, the place. */
  private put = ([x, y]: P2): P2 => { const { sx = 1, sy = 1 } = this.m, k = this.plain ? 1.07 : 1, X = x * sx * k, Y = (y - 56) * sy * k, a = this.o.roll * D; return [this.o.at[0] + X * Math.cos(a) - Y * Math.sin(a), this.o.at[1] + X * Math.sin(a) + Y * Math.cos(a)]; };
  /** What the jaw takes along. */
  private jaw = ([x, y]: P2): P2 => { const j = this.m.jaw ?? 0, k = soft((y - 30) / 34); return [x * (1 + 0.0022 * j * k), y + j * k]; };
  /** Round the head: `out` how far it stands out from it. */
  on = ([x, y]: P2, out = 0): P2 => { const l = Math.max(-90, Math.min(90, x / this.R / D + this.o.yaw)) * D; return this.put([(this.R + out) * Math.sin(l), y + (this.o.nod ?? 0) * Math.cos(l)]); };
  /** On its outline: only his chin goes with his look. */
  private edge = ([x, y]: P2): P2 => this.put([x + Math.sin(this.o.yaw * D) * 9 * soft((y + 10) / 70), y]);
  private wrap = (d: string | P2[], out = 0, jaw = false) => poly((typeof d === 'string' ? points(d) : d).map((p) => this.on(jaw ? this.jaw(p) : p, out)));
  private line = (p: P3[], out = 0, jaw = false) => limb((through(p, 5) as P3[]).map(([x, y, r]) => { const q = this.on(jaw ? this.jaw([x, y]) : [x, y], out); return [q[0], q[1], r]; }), 2);
  private ear(side: 1 | -1) {
    const { b, c, o, plain, R } = this, l = (side * 84 + o.yaw) * D, k = Math.abs(Math.sin(l)), at = this.put([(R + (plain ? 5 : 4)) * Math.sin(l), (plain ? 4 : 1) + (o.nod ?? 0) * 0.3]), r = plain ? 12 : 11, w = r * (0.55 + 0.45 * k);
    b.part(poly(round(at, w, r * 1.12, o.roll * D)), c.skin, { shade: [2.5, 3], cast: null, over: `<path d="${poly(round([at[0] + side * 0.6, at[1] + 1.4], w * 0.5, r * 0.58, o.roll * D))}" fill="${c.skin.sh}"/>` });
  }
  draw() {
    const { b, c, o, m, plain } = this, front = (s: 1 | -1) => Math.cos((s * 84 + o.yaw) * D) > 0.12;
    for (const s of [-1, 1] as const) if (!front(s)) this.ear(s);
    this.skull(); this.beard(); this.mouth(); this.nose(); this.eyes(); this.cap(); this.brows();
    for (const s of [-1, 1] as const) if (front(s)) this.ear(s);
    void plain; void c; void m; return b;
  }
  private skull() {
    const { b, c, plain, R } = this, d = poly(mirror(points(plain ? 'M-36 -60 C-50 -46 -52 0 -52 24 C-48 52 -24 66 0 66' : 'M-36 -60 C-48 -46 -51 0 -50 26 C-46 58 -22 70 0 70')).map((p) => this.edge(this.jaw(p))));
    const under = this.wrap(plain ? `M-90 -60 L90 -60 L90 -24 C40 -33 -40 -33 -90 -24` : `M-90 -60 L90 -60 L90 -22 C40 -31 -40 -31 -90 -22`);
    b.part(d, c.skin, { shade: [11, 6], rim: [2, 1], over: `<path d="${under}" fill="${c.skin.edge}" fill-opacity=".45"/>` }); void R;
  }
  /** The edge of hair and beard on his face, one shape: down from the cap past his temple and ear, along the cheek, up to under his nose. */
  private top(): P2[] { return this.plain ? mirror(points('M-90 -42 L-43 -42 C-50 -36 -52 -28 -52 -14 C-52 8 -47 19 -34 20 C-22 21 -10 20 0 20')) : mirror(points('M-90 -42 L-38 -42 C-37 -42 -50 -34 -54 -18 C-57 -2 -52 18 -38 24 C-24 28 -12 22 0 22')); }
  private beard() {
    const { b, c, plain, m } = this, push = (m.low ?? 0) * 3;
    const outline = plain
      ? mirror(points('M-49 -42 C-51 -24 -52 -8 -55 8 C-59 22 -66 32 -66 46 C-66 63 -51 71 -36 66 C-31 83 -16 91 0 91'))
      : mirror(points('M-48 -42 C-51 -24 -53 0 -54 14 C-55 26 -55 36 -53 44 C-51 58 -42 68 -34 71 C-31 71 -28 70 -26 68 C-20 77 -10 81 0 81'));
    const low = outline.map((p) => this.edge(this.jaw(p))), up = this.top().map(([x, y]) => this.on([x, y - push * Math.exp(-(((Math.abs(x) - 38) / 16) ** 2))], plain ? 4 : 2)).reverse();
    // (big locks of it, lit from above: they run down and out from the corners of his mouth)
    const lock = (x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, r: number) => this.line([[x0, y0, 0.4], [x1, y1, r], [x2, y2, 0.3]], 4, true);
    const locks = plain ? [lock(-60, 34, -60, 50, -50, 64, 3.4)] : [lock(-47, 22, -45, 38, -37, 55, 2.1), lock(-33, 44, -25, 60, -12, 70, 2.4), lock(47, 24, 45, 38, 38, 54, 1.8)];
    b.part(poly([...low, ...up]), c.hair, { shade: [10, 11], rim: [2.4, 2], cast: null, line: 1.6, over: locks.map((d) => `<path d="${d}" fill="${c.hair.hi}" fill-opacity=".8"/>`).join('') });
  }
  private mouth() {
    const { b, c, m, plain } = this, [w, h] = (m.big ?? [24, 22]).map((v) => v * (plain ? 1.1 : 1)), k = m.skew ?? 0, [sx, sy] = m.shift ?? [0, 0], y = (plain ? 37 : 34) + sy, F = (d: string) => this.wrap(points(d, 14).map(([x, q]): P2 => [x + sx, q + y - (k * x) / w]), 5);
    let d: string, in_ = '';
    if (m.mouth === 'grit') {
      // (teeth on teeth, the corners dragged out and down)
      d = `M${-w} ${h * 0.16} C${-w - 1} ${-h * 0.3} ${-w * 0.8} ${-h * 0.52} ${-w * 0.5} ${-h * 0.5} C${-w * 0.2} ${-h * 0.42} ${w * 0.2} ${-h * 0.42} ${w * 0.5} ${-h * 0.5} C${w * 0.8} ${-h * 0.52} ${w + 1} ${-h * 0.3} ${w} ${h * 0.16} C${w} ${h * 0.58} ${w * 0.8} ${h * 0.66} ${w * 0.55} ${h * 0.6} C${w * 0.2} ${h * 0.48} ${-w * 0.2} ${h * 0.48} ${-w * 0.55} ${h * 0.6} C${-w * 0.8} ${h * 0.66} ${-w} ${h * 0.58} ${-w} ${h * 0.16}`;
      const cut = [-0.62, -0.3, 0, 0.3, 0.62].map((u) => this.line([[u * w + sx, y - h * 0.6 - k * u, 1], [u * w * 1.02 + sx, y + h * 0.7 - k * u, 1]], 5)).join(''), mid = this.line([[-w * 1.1 + sx, y + h * 0.12 + k, 1.1], [0 + sx, y + 0.02 * h, 1.1], [w * 1.1 + sx, y + h * 0.12 - k, 1.1]], 5);
      in_ = `<path d="${F(d)}" fill="${c.tooth[0]}"/><path d="${F(`M${-w - 4} ${h * 0.3} L${w + 4} ${h * 0.3} L${w + 4} ${h} L${-w - 4} ${h}`)}" fill="${c.tooth[1]}"/><path d="${cut}${mid}" fill="${c.mouth}"/>`;
    } else {
      const j = m.mouth === 'laugh' ? 0.62 : 0.8, top = m.mouth === 'laugh' ? 0.1 : 0.16; // (how fast its corners come in; how far the upper edge sags)
      d = `M${-w} ${-h * 0.1} C${-w * 0.55} ${h * top} ${w * 0.55} ${h * top} ${w} ${-h * 0.1} C${w * 1.02} ${h * j * 0.75} ${w * 0.6} ${h * 0.95} 0 ${h * 0.95} C${-w * 0.6} ${h * 0.95} ${-w * 1.02} ${h * j * 0.75} ${-w} ${-h * 0.1}`;
      const t = h * (m.mouth === 'laugh' ? 0.3 : 0.46);
      in_ = `<path d="${F(`M${-w * 0.7} ${h * 1.05} C${-w * 0.6} ${h * 0.5} ${-w * 0.12} ${h * 0.5} 0 ${h * 0.62} C${w * 0.12} ${h * 0.5} ${w * 0.6} ${h * 0.5} ${w * 0.7} ${h * 1.05}`)}" fill="${c.tongue}"/>`
        + `<path d="${F(`M${-w - 3} ${-h * 0.3} L${w + 3} ${-h * 0.3} L${w * 0.97} ${t * 0.62} C${w * 0.5} ${t * 1.25} ${-w * 0.5} ${t * 1.25} ${-w * 0.97} ${t * 0.62}`)}" fill="${c.tooth[0]}"/>`;
    }
    const shape = F(d), dark: Tone = { c: c.mouth, sh: c.mouth, hi: c.mouth, edge: c.hair.sh };
    // (his lower lip, a warm edge that shows he has one under all that beard)
    b.add(`<path d="${this.line([[-w * 0.5 + sx, y + h * (m.mouth === 'grit' ? 0.68 : 0.93) + 2.5, 1], [sx, y + h * (m.mouth === 'grit' ? 0.6 : 1.02) + 3, 3], [w * 0.5 + sx, y + h * (m.mouth === 'grit' ? 0.68 : 0.93) + 2.5, 1]], 5)}" fill="${c.lip}"/>`);
    b.part(shape, dark, { inner: true, cast: null, line: 2, soft: 0, shade: [0, 0], rim: [0, 0], over: in_ });
    this.moustache(w, h, k, sx, y);
  }
  private moustache(w: number, h: number, k: number, sx: number, y: number) {
    const { b, c, plain, m } = this, lift = m.mouth === 'grit' ? -h * 0.46 : -h * 0.02, e = m.mouth === 'grit' ? 4 : -4, r = plain ? 8.4 : 5.6;
    for (const s of this.o.yaw > 0 ? [1, -1] : [-1, 1]) {
      const at = (u: number, dy: number, q: number): P3 => [s * w * u + sx, y + lift - k * s * u + dy, q];
      const d = this.line([[s * 1.5 + sx * 0.4, y + lift - (plain ? 7 : 6), r * 0.8], at(0.45, plain ? -4.5 : -3.5, r), at(0.86, -2 + e * 0.4, r * 0.66), at(1.16, e, 0.8)], plain ? 9 : 7);
      b.part(d, c.hair, { inner: true, cast: [0.5, 3], dark: 0.45, line: 1.2, rim: [1.4, 2.2], shade: [2, 3.4], soft: 0.2 });
    }
  }
  private nose() {
    const { b, c, plain, m } = this, y = (plain ? 17 : 15) - (m.low ?? 0) * 1.5, t = { ...c.skin, c: c.skin.c };
    const d = plain ? this.wrap(`M0 ${y - 13} C9 ${y - 13} 16 ${y - 7} 16 ${y} C16 ${y + 8} 9 ${y + 11} 0 ${y + 11} C-9 ${y + 11} -16 ${y + 8} -16 ${y} C-16 ${y - 7} -9 ${y - 13} 0 ${y - 13}`, 15) : this.wrap(`M0 ${y - 12} C5 ${y - 12} 8 ${y - 5} 11 ${y - 1} C15 ${y + 3} 13 ${y + 10} 6 ${y + 9} C3 ${y + 11} -3 ${y + 11} -6 ${y + 9} C-13 ${y + 10} -15 ${y + 3} -11 ${y - 1} C-8 ${y - 5} -5 ${y - 12} 0 ${y - 12}`, 12);
    const shine = this.on([plain ? -5 : -3, y - (plain ? 5 : 3)], plain ? 15 : 12);
    b.part(d, t, { inner: true, cast: [2, 5], dark: 0.24, line: plain ? 1.8 : 1.2, shade: plain ? [5, 6] : [4, 4], rim: [1.6, 2], over: `<path d="${poly(round(shine, plain ? 4.6 : 3, plain ? 2.8 : 2, -0.5))}" fill="#FFF2DA" fill-opacity=".75"/>` });
    void m;
  }
  private eyes() {
    const { b, c, m, plain } = this, low = m.low ?? 0, W = m.wide ?? 1, cy = plain ? -9 : -5;
    for (const s of [-1, 1] as const) {
      const x = s * (plain ? 15.5 : 20), hw = plain ? 14.5 : 14, hh = (plain ? 18 : 16.5) * W, out = 3;
      if (m.eyes === 'open') {
        const bottom = cy + hh * (1 - 0.55 * low), white = plain ? this.wrap(`M${x} ${cy - hh} C${x + hw * 1.1} ${cy - hh} ${x + hw * 1.1} ${bottom} ${x} ${bottom} C${x - hw * 1.1} ${bottom} ${x - hw * 1.1} ${cy - hh} ${x} ${cy - hh}`, out)
          : this.wrap(`M${x - hw} ${cy + 2} C${x - hw} ${cy - hh * 0.9} ${x - hw * 0.5} ${cy - hh} ${x} ${cy - hh} C${x + hw * 0.5} ${cy - hh} ${x + hw} ${cy - hh * 0.9} ${x + hw} ${cy + 2} C${x + hw} ${cy + 6} ${x + hw - 1} ${bottom - 1} ${x + hw - 2} ${bottom + 1} C${x + hw * 0.4} ${bottom - 5 * low - 1} ${x - hw * 0.4} ${bottom - 5 * low - 1} ${x - hw + 2} ${bottom + 1} C${x - hw + 1} ${bottom - 1} ${x - hw} ${cy + 6} ${x - hw} ${cy + 2}`, out);
        const [gx, gy] = m.gaze ?? [0, 0], e = this.on([x + gx * 5, cy + gy * 5 + 0.5], out), f = Math.cos((x / this.R) + this.o.yaw * D) ** 0.5, a = this.o.roll * D, ir = plain ? 8 : 9.6, at = (dx: number, dy: number, rx: number, ry: number, col: string, o = 1) => `<path d="${poly(round([e[0] + dx, e[1] + dy], rx * (dx ? 1 : f), ry, a))}" fill="${col}"${o < 1 ? ` fill-opacity="${o}"` : ''}/>`;
        const shade = `<path d="${this.wrap(`M${x - hw - 4} ${cy - hh - 4} L${x + hw + 4} ${cy - hh - 4} L${x + hw + 4} ${cy - hh * 0.62} C${x + 6} ${cy - hh * 0.72} ${x - 6} ${cy - hh * 0.72} ${x - hw - 4} ${cy - hh * 0.62}`, out)}" fill="#8B7FB8" fill-opacity=".4"/>`;
        const ball = plain ? at(0, 0, ir, ir * 1.36, c.pupil) + at(-2.8, -5, 3.1, 3.5, '#FFFFFF') : at(0, 0, ir, ir * 1.18, c.iris[1]) + at(0, 3, ir * 0.8, ir * 0.8, c.iris[0]) + at(0, 0, ir * 0.55, ir * 0.7, c.pupil) + at(-3.2, -4.2, 3.4, 3.8, '#FFFFFF') + at(3, 4.6, 1.7, 1.7, '#FFFFFF', 0.95);
        b.part(white, { c: '#FFFFFF', sh: '#D9D3EC', hi: '#FFFFFF', edge: c.skin.edge }, { inner: true, cast: null, line: 1.3, shade: [2.2, 0], rim: [0, 0], soft: 0, over: shade + ball });
        // (his upper lid: the one strong line of the eye, thickest outside)
        b.add(`<path d="${this.line([[x - s * hw * (plain ? 0.82 : 1.02), cy - hh * (plain ? 0.6 : 0.18), 0.8], [x - s * hw * 0.56, cy - hh * 0.86, 1.8], [x, cy - hh * 1.02, 2.5], [x + s * hw * 0.68, cy - hh * 0.84, 3], [x + s * hw * 1.12, cy - hh * 0.1, 1.6]], out)}" fill="${c.lash}"/>`);
        if (low > 0.2) b.add(`<path d="${this.line([[x - hw * 0.85, bottom + 3.6, 0.3], [x, bottom + 1.4 - 4 * low, 1.1], [x + hw * 0.85, bottom + 3.6, 0.3]], out)}" fill="${c.skin.edge}" fill-opacity=".75"/>`);
      } else if (m.eyes === 'laugh') {
        const r = plain ? 3.6 : 3.1, y = cy + 4;
        b.add(`<path d="${this.line([[x - 14.5, y + 5.5, 1], [x - 9, y - 4, r], [x, y - 8.5, r * 1.1], [x + 9, y - 4, r], [x + 14.5, y + 5.5, 1]], out)}" fill="${c.lash}"/><path d="${this.line([[x - 9, y + 8.5, 0.3], [x, y + 5, 1.2], [x + 9, y + 8.5, 0.3]], out)}" fill="${c.skin.edge}" fill-opacity=".8"/>`);
      } else {
        // (squeezed shut: brow and cheek meet in one thick crease that runs to his nose, with two folds at its outer end)
        const r = plain ? 3.8 : 3.2, y = cy + 6, q = (dx: number, dy: number, w: number): P3 => [x + s * dx, y + dy, w];
        b.add(`<path d="${this.line([q(-12.5, 1, 1.6), q(-3, -0.5, r), q(7, -5, r * 0.8), q(15, -11, 0.5)], out)}${this.line([q(-12.5, 1, 1.6), q(-2, 2.5, r * 0.9), q(7, 5, r * 0.7), q(15, 9.5, 0.5)], out)}" fill="${c.lash}"/><path d="${this.line([q(12, -1.5, 1), q(19, -1.5, 0.3)], out)}${this.line([q(-10, 9.5, 0.4), q(0, 12, 1.1), q(9, 13, 0.3)], out)}" fill="${c.skin.edge}" fill-opacity=".85"/>`);
      }
    }
  }
  private brows() {
    const { b, c, m, plain } = this, y = plain ? -32 : -28;
    for (const s of [-1, 1] as const) {
      const [a, q, e, inn] = m.brows[s < 0 ? 0 : 1], X = plain ? 21 : 20, W = plain ? 13 : 15.5;
      if (plain) {
        const top = (u: number, v: number): P2 => [X * s + s * u, v], d = this.wrap(points(((i: P2, j: P2, k: P2, l: P2) => `M${i} C${top(-W * 0.4, y - q - 7)} ${top(W * 0.4, y - q - 7)} ${j} C${top(W + 3, y - e + 1)} ${top(W + 1, y - e + 5)} ${k} C${top(W * 0.4, y - q + 5)} ${top(-W * 0.4, y - q + 5)} ${l} C${top(-W - inn - 3, y - a + 3)} ${top(-W - inn - 3, y - a - 3)} ${i}`)(top(-W - inn, y - a - 5.5), top(W, y - e - 3), top(W - 1, y - e + 4), top(-W - inn, y - a + 5.5))), 7);
        b.part(d, c.hair, { inner: true, cast: [1, 4], dark: 0.3, line: 1.6, rim: [1.4, 2], shade: [2, 2.6], soft: 0.1 });
      } else {
        const d = this.line([[s * (X - W - inn), y - a + 1, 2.4], [s * (X - W * 0.4), y - q * 0.8 - a * 0.2, 4], [s * (X + W * 0.45), y - q * 0.7 - e * 0.3 - 1, 3.6], [s * (X + W + 2.5), y - e + 4, 0.8]], 5);
        b.part(d, c.hair, { inner: true, cast: [1, 3], dark: 0.24, line: 1.1, rim: [1, 1.5], shade: [1.4, 1.6], soft: 0.1 });
      }
    }
  }
  private cap() {
    const { b, c, plain } = this, turn = Math.sin(this.o.yaw * D), up = (p: P2): P2 => this.put([p[0] - turn * 4 * soft((-40 - p[1]) / 40), p[1]]);
    // (a dome, and a thick rolled edge round it that hangs a little over)
    const E = plain ? { w: 55, y: -30, h: 17, top: -90, arch: 9 } : { w: 57, y: -30, h: 12, top: -84, arch: 8 }, dome = poly(mirror(points(`M${-E.w + 2} ${E.y - 8} C${-E.w - 1} ${E.y - 34} ${-E.w * 0.62} ${E.top} 0 ${E.top}`, 36)).map(up));
    const bow = (x: number) => E.arch * (1 - (x / E.w) ** 2), edge = (y: number, w: number): P2[] => Array.from({ length: 41 }, (_, i) => { const x = -w + (2 * w * i) / 40; return [x, y - bow(x)] as P2; });
    const row = (y: number, r: number, k: number) => Array.from({ length: 19 }, (_, i) => (i - 9) * (plain ? 17 : 11.5)).map((x) => { const l = x / this.R + this.o.yaw * D; if (Math.cos(l) < 0.12) return ''; const X = (E.w + 1) * Math.sin(l); return `<path d="${poly(round(this.put([X, y - bow(X)]), r * Math.cos(l) ** 0.7, r * k, this.o.roll * D))}" fill="${c.dots}"/>`; }).join('');
    const seams = (plain ? [] : [0.45, 0.78]).map((u) => { const w = E.w * Math.sqrt(1 - u * u) * 1.02, y = E.y - 10 + (E.top - E.y + 10) * u; return limb((through(Array.from({ length: 9 }, (_, i) => { const x = -w + (2 * w * i) / 8; return [x, y - E.arch * 0.8 * (1 - (x / w) ** 2), 1]; }), 3) as P3[]).map(([x, q, r]) => [...up([x, q]), r] as P3), 2); });
    b.part(dome, c.cap, { shade: [15, 8], rim: [2.4, 2.4], cast: null, over: seams.map((d) => `<path d="${d}" fill="${c.dots}" fill-opacity=".55"/>`).join('') });
    const lo = edge(E.y, E.w + 2), hi = edge(E.y - E.h, E.w + 1.5).reverse(), r = E.h / 2, cheek = (s: 1 | -1): P2[] => Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * Math.PI - Math.PI / 2; return [s * (E.w + 1.7 + Math.cos(a) * 4), E.y - r + Math.sin(a) * r * s * s]; }) as P2[];
    b.part(poly([...lo, ...cheek(1).reverse(), ...hi, ...cheek(-1)].map((p) => this.put(p))), c.band, { shade: [9, 4.5], rim: [1.4, 2.2], cast: [0, 5], dark: 0.34, over: row(E.y - E.h / 2, plain ? 4 : 2.3, 1) });
  }
}
