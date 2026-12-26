// A film of bones in one small file (docs/costume-body.md, "The bold look"): what moves is worked out once on our side
// (trackpack.ts), a phone only reads where every joint is, sixty times a second, and draws the shapes on them (cel.ts). Eleven
// seconds of the pearl diver with fingers, toes, face, dust and rope are about fifty kilobytes: no picture, no physics, no
// decoder on the phone.
//   the file: [length of the JSON, 4 bytes][JSON][numbers]. Each moving number is one line through time: how much its change
//   changes from moment to moment (`d` 2; `d` 1: its change), as small whole numbers, seven bits to a byte.
/** One number of a bone or of the figure: what it is (`k`: 0-2 its joint's place, 3-5 its turn, 6-8 how much wider, taller, deeper it
 *  is), and either where it stays (`v`) or how fine it is kept (`s`: so many steps to one) and which way (`d`). */
export interface Line { k: number; v?: number; s?: number; d?: 1 | 2 }
export interface TrackHead { v: 1; fps: number; n: number; /** Every bone after the one it hangs from (a place in this list, -1: none). */ bones: { name: string; on: number; lines: Line[] }[]; more: { name: string; line: Line }[] }

interface Live { to: Float64Array; k: number; s: number; at: number }
export class Track {
  /** Its length in seconds; it goes round. */ readonly long: number; readonly head: TrackHead;
  /** Every bone at the moment asked for: its three ways (row after row) and its joint. */ readonly P: Record<string, Float64Array> = {}; readonly more: Record<string, number> = {};
  private d: Int32Array; private live: Live[] = []; private own: Float64Array[]; private M: Float64Array[]; private side: Float64Array;
  constructor(file: ArrayBuffer) {
    const len = new DataView(file).getUint32(0, true), h: TrackHead = (this.head = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 4, len)))), b = new Uint8Array(file, 4 + len); this.long = (h.n - 1) / h.fps;
    const lines = [...h.bones.flatMap((q) => q.lines), ...h.more.map((q) => q.line)].filter((l) => l.s), d = (this.d = new Int32Array(lines.length * h.n)); let o = 0, row = 0;
    const read = (l: Line) => { const at = row++ * h.n; let x = 0, v = 0; for (let i = 0; i < h.n; i++) { let q = 0, m = 1, c = 0; do { c = b[o++]; q += (c & 127) * m; m *= 128; } while (c > 127); q = q % 2 ? -(q + 1) / 2 : q / 2; if (l.d === 1) x += q; else { v += q; x += v; } d[at + i] = x; } return at; };
    this.own = h.bones.map((q) => { const a = new Float64Array([0, 0, 0, 0, 0, 0, 1, 1, 1]); for (const l of q.lines) { if (l.s) this.live.push({ to: a, k: l.k, s: 1 / l.s, at: read(l) }); else a[l.k] = l.v!; } return a; });
    this.side = new Float64Array(h.more.length); h.more.forEach((q, i) => { if (q.line.s) this.live.push({ to: this.side, k: i, s: 1 / q.line.s, at: read(q.line) }); else this.side[i] = q.line.v!; });
    this.M = h.bones.map((q) => (this.P[q.name] = new Float64Array(12)));
  }
  at(t: number): this {
    const h = this.head, x = (((t % this.long) + this.long) % this.long) * h.fps, i = Math.min(h.n - 2, Math.floor(x + 1e-6)), u = Math.max(0, x - i), d = this.d;
    for (const l of this.live) { const a = d[l.at + i]; l.to[l.k] = (a + (d[l.at + i + 1] - a) * u) * l.s; }
    h.more.forEach((q, j) => { this.more[q.name] = this.side[j]; });
    for (let j = 0; j < h.bones.length; j++) {
      // (its turn: about which way, how far; then on what it hangs from)
      const a = this.own[j], on = h.bones[j].on, m = this.M[j], q = Math.sqrt(a[3] * a[3] + a[4] * a[4] + a[5] * a[5]), s = q < 1e-9 ? 1 : Math.sin(q) / q, c = q < 1e-9 ? 0.5 : (1 - Math.cos(q)) / (q * q), X = a[3], Y = a[4], Z = a[5], C = Math.cos(q);
      const r0 = (C + c * X * X) * a[6], r1 = (c * X * Y - s * Z) * a[7], r2 = (c * X * Z + s * Y) * a[8], r3 = (c * X * Y + s * Z) * a[6], r4 = (C + c * Y * Y) * a[7], r5 = (c * Y * Z - s * X) * a[8], r6 = (c * X * Z - s * Y) * a[6], r7 = (c * Y * Z + s * X) * a[7], r8 = (C + c * Z * Z) * a[8];
      if (on < 0) { m[0] = r0; m[1] = r1; m[2] = r2; m[3] = r3; m[4] = r4; m[5] = r5; m[6] = r6; m[7] = r7; m[8] = r8; m[9] = a[0]; m[10] = a[1]; m[11] = a[2]; continue; }
      const p = this.M[on], w = this.own[on], k0 = 1 / w[6], k1 = 1 / w[7], k2 = 1 / w[8]; // (what hangs from a bone does not grow with it)
      for (let g = 0; g < 3; g++) { const e = p[g * 3] * k0, f = p[g * 3 + 1] * k1, l = p[g * 3 + 2] * k2; m[g * 3] = e * r0 + f * r3 + l * r6; m[g * 3 + 1] = e * r1 + f * r4 + l * r7; m[g * 3 + 2] = e * r2 + f * r5 + l * r8; m[9 + g] = p[9 + g] + e * a[0] + f * a[1] + l * a[2]; }
    }
    return this;
  }
}
