// Plays a costume's file (./suit) on a canvas: the web's player, and the one the phones' own are measured against.
import { Player } from './film';
import { passes, rgb, type Rgb } from './flat';
import { laid, lay, solid, type Laid } from './mesh';
import { read, type SuitFile, type SuitHead } from './suit';
import { Painter } from './webgl';

export class SuitPlayer {
  private brush: Painter; private at: Laid[]; private player: Player; private tex: WebGLTexture[] = []; private flat?: Rgb[]; readonly head: SuitHead;
  private constructor(private gl: WebGLRenderingContext, private f: SuitFile) { this.brush = new Painter(gl); this.at = f.parts.map(laid); this.player = new Player(f.film); this.flat = f.head.flat?.map(rgb); this.head = f.head; }
  static async open(gl: WebGLRenderingContext, file: ArrayBuffer): Promise<SuitPlayer> {
    const s = new SuitPlayer(gl, await read(file));
    for (const p of s.f.pics) {
      const im = await createImageBitmap(new Blob([p as BlobPart], { type: 'image/webp' }), { premultiplyAlpha: 'premultiply' }), t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); im.close();
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      s.tex.push(t);
    }
    return s;
  }
  /** Its moment `t` (seconds; past its opening it goes round), its frame `[x, y, k]`: the figure's origin on the canvas, `k` pixels a unit. */
  draw(t: number, x: number, y: number, k: number, bg?: Rgb) {
    const { brush, f } = this, M = this.player.to(t); brush.begin(k, x, y, bg);
    f.parts.forEach((p, i) => { if (this.player.shown(i)) lay(p, M, this.at[i]); });
    for (const s of passes(M.p, this.flat)) {
      brush.begin(k, x + s.dx * k, y); brush.between(k, y, s.from, s.to); let whole = true;
      f.parts.forEach((p, i) => {
        if (!this.player.shown(i)) return; const tint = p.plain ? undefined : s.tint;
        if (s.cut !== undefined && whole !== !!p.plain) { whole = !!p.plain; brush.between(k, y, s.from, whole ? s.to : s.cut); }
        const pic = (q: { svg: string }) => this.tex[+q.svg.slice(1)];
        brush.part(p, pic(p.pic), this.at[i], this.at[i].a, solid(p, M.p), tint ?? (p.kind === 'strip' ? p.shade?.tint : undefined));
        if (p.kind === 'strip' && p.other) brush.part(p, pic(p.other), this.at[i], this.at[i].b!, solid(p, M.p), tint);
      });
    }
    brush.between(k, y);
  }
  /** What a moment costs a phone: how many parts show, their points, and how many screens of its frame they cover. */
  cost(t: number) { const M = this.player.to(t), [, , w, h] = this.head.view, on = this.f.parts.filter((_, i) => this.player.shown(i)); return { parts: on.length, points: on.reduce((a, p) => a + (p.cols + 1) * (p.rows + 1), 0), cover: on.reduce((a, p) => a + p.pic.box[2] * p.pic.box[3], 0) / (w * h) }; }
  /** Where every point of every part that shows is, for another player's test. */
  points(t: number) { const M = this.player.to(t); return this.f.parts.map((p, i) => (this.player.shown(i) ? (lay(p, M, this.at[i]), [...this.at[i].xy]) : null)); }
  close() { for (const t of this.tex) this.gl.deleteTexture(t); this.tex = []; }
}
