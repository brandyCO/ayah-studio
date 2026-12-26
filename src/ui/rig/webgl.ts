// Draws a rig's parts on a canvas: one small mesh of triangles a part, its picture on it.
import { type Laid, type Part, type Pic } from './mesh';

/** A piece's picture as a texture, `px` pixels a unit. */
export async function texture(gl: WebGLRenderingContext, pic: Pic, px: number): Promise<{ t: WebGLTexture; w: number; h: number }> {
  const [x, y, w, h] = pic.box, W = Math.max(1, Math.ceil(w * px)), H = Math.max(1, Math.ceil(h * px)), im = new Image();
  im.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${W}" height="${H}">${pic.svg}</svg>`)}`; await im.decode();
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d')!.drawImage(im, 0, 0, W, H);
  const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  return { t, w: W, h: H };
}
const VS = 'attribute vec2 p,u;attribute float a;uniform vec4 m;varying vec2 U;varying float A;void main(){gl_Position=vec4(p*m.xy+m.zw,0,1);U=u;A=a;}';
const FS = 'precision mediump float;varying vec2 U;varying float A;uniform sampler2D t;uniform vec4 k;void main(){vec4 c=texture2D(t,U);gl_FragColor=mix(c,vec4(k.rgb,1.)*c.a,k.a)*A;}';
interface Mesh { uv: WebGLBuffer; ix: WebGLBuffer; n: number; xy: WebGLBuffer; a: WebGLBuffer; one: Float32Array }
export class Painter {
  private pr: WebGLProgram; private made = new Map<Part, Mesh>(); private at: Record<string, number> = {}; private un: Record<string, WebGLUniformLocation> = {};
  constructor(public gl: WebGLRenderingContext) {
    const sh = (k: number, s: string) => { const o = gl.createShader(k)!; gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = (this.pr = gl.createProgram()!);
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    for (const k of ['p', 'u', 'a']) this.at[k] = gl.getAttribLocation(pr, k); for (const k of ['m', 't', 'k']) this.un[k] = gl.getUniformLocation(pr, k)!;
  }
  private mesh(p: Part): Mesh {
    let m = this.made.get(p); if (m) return m;
    const gl = this.gl, { cols: c, rows: r } = p, uv = new Float32Array((c + 1) * (r + 1) * 2), ix = new Uint16Array(c * r * 6), buf = () => gl.createBuffer()!;
    for (let j = 0, i = 0; j <= r; j++) for (let k = 0; k <= c; k++) { uv[i++] = k / c; uv[i++] = j / r; }
    for (let j = 0, i = 0; j < r; j++) for (let k = 0; k < c; k++) { const q = j * (c + 1) + k; ix.set([q, q + 1, q + c + 1, q + 1, q + c + 2, q + c + 1], i); i += 6; }
    // (a form is painted along its columns: one coat after the other)
    if (p.kind === 'form') for (let k = 0, i = 0; k < c; k++) for (let j = 0; j < r; j++) { const q = j * (c + 1) + k; ix.set([q, q + 1, q + c + 1, q + 1, q + c + 2, q + c + 1], i); i += 6; }
    m = { uv: buf(), ix: buf(), xy: buf(), a: buf(), n: ix.length, one: new Float32Array((c + 1) * (r + 1)) };
    gl.bindBuffer(gl.ARRAY_BUFFER, m.uv); gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ix); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
    this.made.set(p, m); return m;
  }
  /** The canvas ready: `k` pixels a unit, the figure's origin at (x, y). */
  begin(k: number, x: number, y: number, bg?: [number, number, number]) {
    const gl = this.gl, W = gl.drawingBufferWidth, H = gl.drawingBufferHeight;
    gl.viewport(0, 0, W, H); gl.useProgram(this.pr); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); if (bg) { gl.clearColor(...bg, 1); gl.clear(gl.COLOR_BUFFER_BIT); }
    gl.uniform4f(this.un.m, (2 * k) / W, (-2 * k) / H, (2 * x) / W - 1, 1 - (2 * y) / H); gl.uniform1i(this.un.t, 0);
  }
  /** Only between two heights of the figure (units; none: everywhere). `k`, `y`: as `begin` had them. */
  between(k: number, y: number, from?: number, to?: number) {
    const gl = this.gl, H = gl.drawingBufferHeight; if (from === undefined && to === undefined) { gl.disable(gl.SCISSOR_TEST); return; }
    const a = Math.round(Math.max(0, y + (from ?? -1e4) * k)), b = Math.round(Math.min(H, y + (to ?? 1e4) * k)); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, H - b, gl.drawingBufferWidth, Math.max(0, b - a));
  }
  /** One part: its picture, how much of it shows (at each point, and altogether), and a colour laid over it. */
  part(p: Part, tex: WebGLTexture, at: Laid, a: Float32Array, op = 1, tint?: [number, number, number]) {
    const gl = this.gl, m = this.mesh(p), put = (b: WebGLBuffer, d: Float32Array | null, k: string, n: number) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); if (d) gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(this.at[k]); gl.vertexAttribPointer(this.at[k], n, gl.FLOAT, false, 0, 0); };
    for (let i = 0; i < a.length; i++) m.one[i] = a[i] * op;
    put(m.xy, at.xy, 'p', 2); put(m.uv, at.uv ?? null, 'u', 2); put(m.a, m.one, 'a', 1); gl.uniform4f(this.un.k, tint?.[0] ?? 0, tint?.[1] ?? 0, tint?.[2] ?? 0, tint ? 1 : 0);
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ix); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
  }
}
