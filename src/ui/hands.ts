// The characters' hands as shapes, in hand units (a hand 25 across at its knuckles): one set of numbers for the still
// pictures (figure.ts), the page's bendy player (bendy.ts) and the phones' players (StageBendy.java, StagePlugin.swift).
// A hand is drawn twice: its outline once in the skin's shade, then again in the skin moved a little (`shift`), so a hard
// darker edge lies on one side of it and parts the fingers; then the parts lying on the hand (a tucked thumb) the same
// way, then the creases in the shade.

/** A shape: [0, cx, cy, rx, ry] an ellipse, [1, x0, y0, x1, y1, w] a stroke with round ends, [2, x, y, w, h, r] a
 *  rounded box. */
export type HPrim = [0, number, number, number, number] | [1, number, number, number, number, number] | [2, number, number, number, number, number];
export interface HandSpec { sil: HPrim[]; inner: HPrim[]; lines: [number, number, number, number][]; shift: [number, number] }

const d2r = Math.PI / 180;
/** An open hand along the forearm (x out to the fingertips): a palm, four fingers fanned by `spread`, the thumb set lower
 *  on side `t` (+1 / -1), the edge on the little finger's side and at the fingertips. */
export function openHandSpec(t: number, spread = 1): HandSpec {
  const th = 58 * t * d2r, sil: HPrim[] = [[0, 2, 0, 19, 21], [1, -2, 15 * t, -2 + Math.cos(th) * 21, 15 * t + Math.sin(th) * 21, 12.5]];
  const Y = [11, 3.6, -3.8, -11], A = [15, 5, -6, -18], L = [26, 30, 28, 21];
  for (let j = 0; j < 4; j++) { const a = A[j] * t * spread * d2r, y0 = Y[j] * t; sil.push([1, 13, y0, 13 + Math.cos(a) * L[j], y0 + Math.sin(a) * L[j], 11.5]); }
  return { sil, inner: [], lines: [], shift: [-1.4, 1.6 * t] };
}
/** Pointing along the forearm: a fist, the index straight out on side `t` (the side up), the thumb tucked across the
 *  curled fingers, three creases parting the middle, ring and little fingers. */
export function pointSpec(t: number): HandSpec {
  return {
    sil: [[0, 3, 0, 20, 21], [1, 6, 10 * t, 44, 10 * t, 14.5]],
    inner: [[1, -6, 15 * t, 11, 2 * t, 11.5]],
    lines: [[13, 2.5 * t, 21, 2.5 * t], [14, -5 * t, 22, -5 * t], [13, -12.5 * t, 20, -12.5 * t]],
    shift: [-1.4, 1.6 * t],
  };
}
/** A thumbs up, upright whatever the arm does (not turned with it): a squarer fist, the thumb rising from its top corner
 *  on side `i` and leaning a little out, three creases for the four curled fingers, the edge low and to the right. */
export function thumbSpec(i: number): HandSpec {
  return {
    sil: [[2, -23, -17, 46, 40, 16], [1, i * 11, -8, i * 8, -45, 17]],
    inner: [],
    lines: [[-i * 20, -4, i * 4, -4], [-i * 20, 5, i * 4, 5], [-i * 20, 14, i * 4, 14]],
    shift: [-1.5, -1.7],
  };
}
/** Holding a book, a plate or a box from below, upright (not turned with the arm): the heel of the hand under its edge,
 *  the fingers behind it and the thumb over the front leaning in towards the middle (`inw` +1 / -1: where the middle
 *  is), with one crease where the thumb leaves the palm. The mushaf is held this way, both hands, never by a corner. */
export function gripSpec(inw: number): HandSpec {
  return {
    sil: [[2, -19, -4, 38, 28, 13]],
    inner: [[1, inw * 6, 2, inw * 13, -19, 12.5]],
    lines: [[-inw * 12, 15, inw * 6, 15]],
    shift: [-1.5, -1.7],
  };
}
/** The three creases that part a closed hand's four fingers (figure.ts animeHand): [y, x where it starts]. */
export const FIST_CREASES = (t: number): [number, number][] => [[-t * 6.5, 14], [t * 1, 15], [t * 8.5, 16]];

/** A hand spec as SVG (still pictures), in the frame the caller sets. */
export function handSvg(H: HandSpec, S: string, Sd: string): string {
  const n = (v: number) => (Math.round(v * 100) / 100).toString();
  const prim = (p: HPrim, c: string, dx: number, dy: number) => p[0] === 0 ? `<ellipse cx="${n(p[1] + dx)}" cy="${n(p[2] + dy)}" rx="${p[3]}" ry="${p[4]}" fill="${c}"/>`
    : p[0] === 1 ? `<path d="M${n(p[1] + dx)},${n(p[2] + dy)} L${n(p[3] + dx)},${n(p[4] + dy)}" stroke="${c}" stroke-width="${p[5]}" stroke-linecap="round"/>`
      : `<rect x="${n(p[1] + dx)}" y="${n(p[2] + dy)}" width="${p[3]}" height="${p[4]}" rx="${p[5]}" fill="${c}"/>`;
  const [sx, sy] = H.shift, all = (ps: HPrim[]) => ps.map((p) => prim(p, Sd, 0, 0)).join('') + ps.map((p) => prim(p, S, sx, sy)).join('');
  return all(H.sil) + all(H.inner)
    + H.lines.map(([a, b, c, d]) => `<path d="M${n(a + sx)},${n(b + sy)} L${n(c + sx)},${n(d + sy)}" stroke="${Sd}" stroke-width="2.6" stroke-linecap="round"/>`).join('');
}
/** A hand spec on a canvas, in the frame the caller sets (hand units). */
export function handCanvas(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, H: HandSpec, S: string, Sd: string) {
  const prim = (p: HPrim, dx: number, dy: number) => {
    ctx.beginPath();
    if (p[0] === 0) { ctx.ellipse(p[1] + dx, p[2] + dy, p[3], p[4], 0, 0, Math.PI * 2); ctx.fill(); }
    else if (p[0] === 1) { ctx.lineWidth = p[5]; ctx.moveTo(p[1] + dx, p[2] + dy); ctx.lineTo(p[3] + dx, p[4] + dy); ctx.stroke(); }
    else {
      if ((ctx as CanvasRenderingContext2D).roundRect) (ctx as CanvasRenderingContext2D).roundRect(p[1] + dx, p[2] + dy, p[3], p[4], p[5]);
      else ctx.rect(p[1] + dx, p[2] + dy, p[3], p[4]);
      ctx.fill();
    }
  };
  const [sx, sy] = H.shift;
  ctx.lineCap = 'round';
  for (const ps of [H.sil, H.inner]) for (const [c, dx, dy] of [[Sd, 0, 0], [S, sx, sy]] as const) { ctx.fillStyle = c; ctx.strokeStyle = c; for (const p of ps) prim(p, dx, dy); }
  ctx.strokeStyle = Sd; ctx.lineWidth = 2.6;
  for (const [a, b, c, d] of H.lines) { ctx.beginPath(); ctx.moveTo(a + sx, b + sy); ctx.lineTo(c + sx, d + sy); ctx.stroke(); }
}
