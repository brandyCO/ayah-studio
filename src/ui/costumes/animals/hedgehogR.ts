// The Hedgehog, round 2 (worn by the old man with the white beard). Dignity against a reflex: he wants one proper
// portrait; an old wooden camera on three legs flashes when he is not ready, and every flash rolls him into a ball.
// Spines: thick soft quilted points in three rows. Stills first (pose 1, the ball, looking at the print).
import { Egg, Lathe, View, fill, mass, oval, poly, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { deepEgg, deepLathe, type Costume, type Move, type Pose } from '../kit/build';
import { Frame, grown, soft, turned, type Stance, type SuitPose } from '../kit/frame';
import { mat, type V3 } from '../../rig/skeleton';
import { reach } from '../kit/real';
import { inkArm } from '../kit/stuff';
import { COSTUME_KIT } from '../../figure';
import { Hood, ankleWool, fur, hoodEye, legTube, openTo, padFoot, pinch, watch, woolCuff, type EyeSpec } from '../kit/parts';

const FUR: Tone = { c: '#E8C08E', sh: '#8A5228', op: 0.4, hi: '#F8DDB6', ink: '#5A3218', inkW: 1.6 }, CREAM: Tone = { c: '#FBEBCC', sh: '#C49260', op: 0.3, hi: '#FFF7E6', ink: '#6A3A22', inkW: 1.4 };
const SPINE: Tone = { c: '#6E3F74', sh: '#2A1230', op: 0.5, hi: '#9466A0', ink: '#24102A', inkW: 1.6 }, APPLE: Tone = { c: '#E2433A', sh: '#7E1515', op: 0.45, hi: '#FF8C72' };
const SCARF: Tone = { c: '#4FA24A', sh: '#1F5A26', op: 0.42, hi: '#8BD47A', ink: '#153E1A', inkW: 1.6 }, LIMB: Tone = { c: '#C98E58', sh: '#6A3A1A', op: 0.42, hi: '#E6B07A', ink: '#4A2410', inkW: 1.6 }, LEAFT: Tone = { c: '#63B04A', sh: '#2A5E22', op: 0.4, hi: '#9AD87A' }, INK = '#24102A', TIP = '#F6E2BC', DARKS = '#3E1F46', BEARD: Tone = { c: '#F7F4EE', sh: '#B4ADB8', op: 0.42, hi: '#FFFFFF', ink: '#6E6670', inkW: 1.5 }, WARM: P3 = [0.86, 0.78, 0.7];

/** A pear: narrow at the shoulders, wide and low in the seat. */
const TORSO = new Lathe([[50, 24, 23], [62, 32, 30, 0, 0], [84, 41, 38, 0, 1], [106, 52, 48, 0, 3], [128, 62, 57, 0, 4], [148, 64, 58, 0, 3], [162, 50, 45, 0, 1], [172, 0, 0]]);
/** The hedgehog's head: round, a little long at the back, a soft brow. */
const SKULL = new Lathe([[-96, 0, 0, 0, -8], [-90, 42, 44, 0, -8], [-74, 68, 70, 0, -8], [-48, 80, 82, 0, -7], [-14, 82, 84, 0, -5], [18, 77, 77, 0, -2], [42, 66, 63, 0, 1], [58, 52, 48, 0, 3], [66, 36, 32, 0, 3]]);
const COLLAR = new Lathe([[50, 34, 32, 0, 3], [58, 43, 41, 0, 3], [70, 46, 44, 0, 2], [84, 42, 41, 0, 2]]);
const HOOD = new Hood({ shell: SKULL, tone: FUR, open: [53, 51, 9], rim: [62, 60, 4], rimTone: { ...CREAM, c: '#FFF1D8', hi: '#FFFFFF' }, lining: '#4A2914', well: '#B5804F', dusk: WARM });
/** Small, round, kind black eyes, low on the hood beside the snout. */
const EYE: EyeSpec = { at: [40, -66, 58], r: 15, dir: [0.5, 0.05, 0.86], w: 11, h: 12, iris: '#1A0F08', ball: { ...FUR, sh: '#A56A3C' }, lid: '#B98656', lit: '#D9A777', ink: INK, open: { glow: '#6E4A30', pupil: '#0C0704' }, pupil: [0.4, 0.46] };

// ---------- spines: a back of spikes standing off him, drawn round an egg; each spike a long thin point pointing out from the
// egg's centre, swept back and up, laid in rows so the outline is a halo of real points.
const BACK = new Egg([0, 96, -34], [70, 92, 58]);
const CROWN = new Egg([0, -58, -26], [74, 62, 74]);
/** One quilted point: a fat soft teardrop from its foot on the egg out to a round tip, a stitched seam down the middle. */
function spike(e: Egg, d: P3, len: number, w: number, v: View, sweep: P3): [number, string] {
  const foot = e.pt(d, 0.9), tipDir = d.map((x, i) => x / (Math.hypot(...d) || 1) + sweep[i]) as P3, n = Math.hypot(...tipDir) || 1;
  const tip: P3 = [foot[0] + (tipDir[0] / n) * len, foot[1] + (tipDir[1] / n) * len, foot[2] + (tipDir[2] / n) * len];
  const [fx, fy] = v.at(foot), [tx, ty] = v.at(tip), dx = tx - fx, dy = ty - fy, l = Math.hypot(dx, dy) || 1, px = (-dy / l) * w, py = (dx / l) * w;
  const lit = (dx * -0.6 + dy * -0.8) < 0 ? 1 : -1, bend = (px > 0 ? 1 : -1) * 0.5, P = (u: number, s: number): P2 => [fx + dx * u + px * (s + bend * u * u), fy + dy * u + py * (s + bend * u * u)];
  const out = poly(soften([P(-0.05, 1.05), P(0.4, 1.02), P(0.78, 0.6), P(1.04, 0.08), P(1.04, -0.08), P(0.78, -0.6), P(0.4, -1.02), P(-0.05, -1.05)], 5));
  const half = poly(soften([P(0, lit * 0.92), P(0.4, lit * 0.9), P(0.76, lit * 0.52), P(0.98, 0), P(0.4, 0), P(0, 0)], 4));
  const tipD = poly(soften([P(0.7, 0.42), P(1.0, 0.07), P(1.0, -0.07), P(0.7, -0.42), P(0.64, 0)], 3));
  const seam = `<path d="M${P(0.08, 0).map((q) => q.toFixed(1)).join(',')} L${P(0.66, 0).map((q) => q.toFixed(1)).join(',')}" stroke="${DARKS}" stroke-width="2.2" stroke-dasharray="3.5 3" stroke-linecap="round" fill="none" opacity=".75"/>`;
  return [v.z(foot) + v.z(tip) * 0.2, fill(out, INK) + fill(poly(soften([P(0, 0.9), P(0.4, 0.88), P(0.76, 0.5), P(0.97, 0), P(0.76, -0.5), P(0.4, -0.88), P(0, -0.9)], 4)), SPINE.c) + fill(half, SPINE.hi!) + fill(tipD, TIP) + seam];
}
/** A coat of spikes on an egg: rows from `lat0` to `lat1` (-1 top .. 1 bottom), only the back half (z behind `cut`). */
function coat(e: Egg, v: View, rows: number, lat0: number, lat1: number, len: number, w: number, sweep: P3, back = 0.1): string {
  const S: [number, string][] = [];
  for (let r = 0; r < rows; r++) {
    const lat = lat0 + ((lat1 - lat0) * r) / Math.max(1, rows - 1), c = Math.sqrt(Math.max(0.02, 1 - lat * lat)), m = Math.round(3 + 4.5 * c);
    for (let i = 0; i < m; i++) {
      const t = ((i + (r % 2) * 0.5) / m) * Math.PI * 2, d: P3 = [c * Math.sin(t), lat, c * Math.cos(t)];
      if (d[2] > back) continue;
      const k = 0.92 + 0.08 * Math.sin(i * 7.3 + r * 3.1);
      S.push(spike(e, d, len * k, w, v, sweep));
    }
  }
  return S.sort((a, b) => a[0] - b[0]).map((q) => q[1]).join('');
}
/** The cape: nine big soft cones, three rows, big above and smaller below, all swept back and a little up. */
const CAPE: [number, number, number, number][] = [
  // [lat (-1 top .. 1 bottom), around (0 straight back, + to his right), length, half width]
  [-0.62, -0.62, 84, 36], [-0.7, 0, 92, 38], [-0.62, 0.62, 84, 36],
  [-0.1, -0.78, 72, 32], [0, 0, 78, 34], [-0.1, 0.78, 72, 32],
  [0.5, -0.6, 58, 27], [0.56, 0, 62, 28], [0.5, 0.6, 58, 27],
];
function spinesArt(v: View): string {
  const S = CAPE.map(([lat, t, len, w]) => { const c = Math.sqrt(1 - lat * lat), d: P3 = [c * Math.sin(t), lat, -c * Math.cos(t)]; return spike(BACK, d, len, w, v, [0, -0.55, -0.9]); });
  return mass([BACK.outline(v)], SPINE, { dx: -10, dy: -8 }) + S.sort((a, b) => a[0] - b[0]).map((q) => q[1]).join('');
}
// ---------- the ball he arrives in: the same spines all round a sphere, his tucked face a cream patch with a nose and a
// shut eye at the front. Drawn round the floor point under him (bone `ball`), turned about its own centre.
const BALL = new Egg([0, 0, 0], [84, 84, 84]);
const spot = (F: Frame) => { const a = F.ankle; return [(a[0][0] + a[1][0]) / 2, F.ground] as P2; };
/** A flat soft cone for the ball: foot at (fx, fy), pointing along angle `a`, the same look as a cape cone. */
function cone2(fx: number, fy: number, a: number, len: number, w: number): string {
  const dx = Math.cos(a) * len, dy = Math.sin(a) * len, px = -Math.sin(a) * w, py = Math.cos(a) * w, lit = Math.cos(a) * -0.6 + Math.sin(a) * -0.8 < 0 ? 1 : -1;
  const P = (u: number, t: number): P2 => [fx + dx * u + px * t, fy + dy * u + py * t];
  const out = poly(soften([P(-0.05, 1.05), P(0.4, 1.0), P(0.78, 0.58), P(1.04, 0.08), P(1.04, -0.08), P(0.78, -0.58), P(0.4, -1.0), P(-0.05, -1.05)], 5));
  const body = poly(soften([P(0, 0.9), P(0.4, 0.86), P(0.76, 0.48), P(0.97, 0), P(0.76, -0.48), P(0.4, -0.86), P(0, -0.9)], 4));
  const half = poly(soften([P(0, lit * 0.86), P(0.4, lit * 0.84), P(0.74, lit * 0.48), P(0.96, 0), P(0.4, 0), P(0, 0)], 4));
  const tip = poly(soften([P(0.7, 0.4), P(1.0, 0.07), P(1.0, -0.07), P(0.7, -0.4), P(0.64, 0)], 3));
  return fill(out, INK) + fill(body, SPINE.c) + fill(half, SPINE.hi!) + fill(tip, TIP);
}
/** The ball: round, every cone pointing straight out in an even star; the face is a dark gap between two cones with two
 *  startled eyes in it and the beard hanging out below. */
/** A pupil of the ball's eye (with its glint): its own piece in the film, so the eyes can look left and right while the ball sits still. */
const ballPupil = (x: number, gy2: number) => fill(poly(oval(x + 1.5, gy2 - 4, 3.6, 4, 10)), '#1A0F08') + fill(poly(oval(x - 1, gy2 - 7.5, 1.4, 1.4, 8)), '#FFFFFF');
function ballPupils(F: Frame): string { const [cx, gy] = spot(F), gx = Math.cos(2.0) * 34, gy2 = Math.sin(2.0) * 34; return `<g transform="translate(${cx.toFixed(1)},${gy.toFixed(1)})">${ballPupil(gx - 13, gy2) + ballPupil(gx + 13, gy2)}</g>`; }
function ballArt(F: Frame): string { const [cx, gy] = spot(F); return `<g transform="translate(${cx.toFixed(1)},${gy.toFixed(1)})">${ballBody(false)}</g>`; }
function ballBody(pupils = true): string {
  const R0 = 62, N = 14;
  const core = fill(poly(oval(0, 0, R0 + 6, R0 + 6, 40)), INK) + fill(poly(oval(0, 0, R0 + 2, R0 + 2, 40)), SPINE.sh) + fill(poly(oval(-8, -8, R0 - 10, R0 - 10, 40)), SPINE.c);
  let back = '', front = '';
  for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2 + 0.11; back += cone2(Math.cos(a) * (R0 - 14), Math.sin(a) * (R0 - 14), a, 58, 23); }
  // the face sits low, between the cones, turned to the camera
  const gapA = 2.0, gx = Math.cos(gapA) * 34, gy2 = Math.sin(gapA) * 34, near = (x: number, y: number) => Math.hypot(x - gx, y - gy2) < 30;
  // two more rows on the front, shorter toward the middle, a little uneven, pointing out at us
  const jit = (k: number) => Math.sin(k * 12.9898) * 0.5;
  // the front: cones pointing straight at us (a round base, a cream tip dot), on an even grid, and an even ring round the face
  const headOn = (x: number, y: number, r: number) => { const d = Math.hypot(x, y) || 1, ux = x / d, uy = y / d, o = Math.min(1, d / R0) * r * 0.55, tx = x + ux * o, ty = y + uy * o;
    return fill(poly(oval(x, y, r + 2.4, r + 2.4, 18)), INK) + fill(poly(oval(x, y, r, r, 18)), SPINE.sh) + fill(poly(oval((x + tx) / 2, (y + ty) / 2, r * 0.86, r * 0.86, 18)), SPINE.c) + fill(poly(oval((x + tx) / 2 - r * 0.25, (y + ty) / 2 - r * 0.28, r * 0.5, r * 0.42, 14)), SPINE.hi!) + fill(poly(oval(tx, ty, r * 0.4, r * 0.4, 12)), INK) + fill(poly(oval(tx, ty, r * 0.3, r * 0.3, 12)), TIP); };
  const dots: [number, number][] = [];
  for (let row = -4; row <= 4; row++) for (let col = -4; col <= 4; col++) { const x = col * 21 + (row % 2 ? 10.5 : 0) + jit(row * 7 + col) * 2, y = row * 18.5 + jit(col * 5 + row) * 2; if (Math.hypot(x, y) > R0 - 6 || Math.hypot(x - gx, y - gy2) < 44) continue; dots.push([x, y]); }
  void headOn; dots.sort((p, q) => Math.hypot(q[0], q[1]) - Math.hypot(p[0], p[1])).forEach(([x, y]) => { const d = Math.hypot(x, y), a = d < 3 ? -2.2 : Math.atan2(y, x), L = 12 + d * 0.42; front += cone2(x - Math.cos(a) * L * 0.35, y - Math.sin(a) * L * 0.35, a, L, 10 + d * 0.04); });
  for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2 - Math.PI / 2, x = gx + Math.cos(a) * 34, y = gy2 + Math.sin(a) * 30; if (Math.hypot(x, y) > R0 - 6 || (a > 0.3 && a < 2.8)) continue; front += cone2(x, y, a, 22, 11); }
  const gap = fill(poly(soften([[gx - 30, gy2 - 4], [gx - 16, gy2 - 20], [gx + 14, gy2 - 22], [gx + 30, gy2 - 6], [gx + 22, gy2 + 12], [gx - 20, gy2 + 12]], 10)), '#1B0A20');
  const eye = (x: number) => fill(poly(oval(x, gy2 - 5, 10, 11.5, 14)), '#FFFFFF') + (pupils ? ballPupil(x, gy2) : '');
  const brow = (x: number, d: number) => `<path d="M${x - 9},${gy2 - 19 + d} Q${x},${gy2 - 30} ${x + 9},${gy2 - 19 - d}" fill="none" stroke="#F4F1EA" stroke-width="4.4" stroke-linecap="round"/>`;
  // the beard bristles out of the gap like a brush: full, down and out to the sides, the outer tufts curling up
  const bx = gx, by = gy2 + 10, strands = [-30, 0, 25, 50, 72, 90, 108, 130, 155, 185, 210].map((deg, k) => {
    const a = (deg * Math.PI) / 180, L = 30 + 14 * Math.sin(Math.min(1, Math.max(0, (deg + 30) / 240)) * Math.PI) + jit(k) * 4, w = 9.5;
    const ex = Math.cos(a) * L, ey = Math.sin(a) * L * 0.9 + (deg < 10 || deg > 170 ? -6 : 0), px = -Math.sin(a) * w, py = Math.cos(a) * w;
    return poly(soften([[bx - px * 0.6, by - py * 0.6], [bx + ex * 0.55 - px, by + ey * 0.55 - py], [bx + ex, by + ey], [bx + ex * 0.55 + px, by + ey * 0.55 + py], [bx + px * 0.6, by + py * 0.6]], 4));
  });
  const beard = mass([...strands, poly(oval(bx, by + 4, 22, 14, 18))], BEARD, { dx: -3, dy: -4 });
  const face = gap + beard + eye(gx - 13) + eye(gx + 13) + brow(gx - 13, 2) + brow(gx + 13, -2);
  return `${back}${core}${front}${face}`;
}
function crownArt(v: View, mode = 0): string {
  const lie = mode === 1 ? 1 : 0;
  if (mode >= 2) {
    // smoothed down: every cone lies flat along the hood, pointing back; only the last one, low at the back, has sprung up again
    const [hx, hy] = v.at(CROWN.o), list = ([[-0.2, -0.2, 46, 24], [-0.55, -0.1, 52, 26], [-0.85, 0, 56, 28], [-1, 0, 58, 28], [-0.85, 2.6, 52, 26]] as const).map(([lat, t, len, w]) => {
      const c = Math.sqrt(1 - lat * lat), d: P3 = [c * Math.sin(t), lat, c * Math.cos(t)], [rx, ry] = v.at([CROWN.o[0] + CROWN.r[0] * d[0] * 0.92, CROWN.o[1] + CROWN.r[1] * d[1] * 0.92, CROWN.o[2] + CROWN.r[2] * d[2] * 0.92]);
      const r = Math.atan2(ry - hy, rx - hx), a = r + Math.PI / 2 - 0.25;
      // (the last one, low at the back, springs up again: it stands straight out from the hood, a little long)
      if (mode === 3 && t > 2) return [rx, cone2(rx - Math.cos(r) * 6, ry - Math.sin(r) * 6, r - 0.15, 70, 30)] as [number, string];
      return [rx, cone2(rx, ry, a, len, w)] as [number, string]; });
    return list.sort((p, q) => q[0] - p[0]).map((q) => q[1]).join('');
  }
  const S = ([[-0.9, 2.6, 46, 22], [-0.97, 0, 58, 27], [-0.82, -0.5, 66, 30], [-0.82, 0.5, 66, 30], [-0.5, -0.4, 74, 32], [-0.5, 0.4, 74, 32], [-0.15, 0, 78, 34]] as const).map(([lat, t, len, w]) => { const c = Math.sqrt(1 - lat * lat), d0: P3 = [c * Math.sin(t), lat, -c * Math.cos(t)], m = 0, dd: P3 = [d0[0] * (1 - m), d0[1] * (1 - m) - 0.35 * m, d0[2] * (1 - m) + m], n = Math.hypot(...dd), d: P3 = [dd[0] / n, dd[1] / n, dd[2] / n]; return spike(CROWN, d, len, w, v, [0, -0.2, -1.5]); });
  // three short thick cones over the forehead, set apart, tips forward and up (their cream shows): flat cones on projected roots
  const FO: P3 = [0, -50, 10], FR: P3 = [56, 52, 56];
  const [mx, my] = v.at([FO[0], FO[1] - FR[1] * 0.9, FO[2] + 12]); void FR;
  const Fr = ([[-52, 24, 30, 21, -2.2], [-21, 7, 33, 22, -1.88], [10, 1, 35, 23, -1.56]] as const).map(([dx, dy, len, w, ang]) => [dy, cone2(mx + dx, my + dy + lie * 8, ang + lie * 1.2, len * (1 - lie * 0.45), w)] as [number, string]);
  return [...S.sort((a, b) => a[0] - b[0]).map((q) => q[1]), ...Fr.sort((a, b) => a[0] - b[0]).map((q) => q[1])].join('');
}

// ---------- his beard, made big: full and wide down onto his chest, outside the hood (the joke the suit is built round).
// Head space: the chin near y 46, the face opening ~53 wide; laid on a gently curved sheet in front of the face.
function beardArt(v: View, s: { up?: number } = {}): string {
  const curve = (x: number, y: number): P3 => [x, y - 22, 66 - (x * x) / 150 - Math.max(0, y - 60) * 0.2];
  const outline: P2[] = [[-40, 26], [-54, 44], [-64, 68], [-64, 94], [-54, 116], [-36, 132], [-16, 144], [0, 148], [16, 144], [36, 132], [54, 116], [64, 94], [64, 68], [54, 44], [40, 26], [30, 46], [14, 56], [0, 58], [-14, 56], [-30, 46]];
  void s;
  const D = poly(soften(outline.map(([x, y]) => v.at(curve(x, y)) as P2), 14));
  const strand = (pts: P2[]) => `<path d="M${pts.map((p) => v.at(curve(p[0], p[1])).map((q) => q.toFixed(1)).join(',')).join(' L')}" stroke="#C9C3CC" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".8"/>`;
  return mass([D], BEARD, { dx: -6, dy: -7 }) + strand([[-34, 70], [-40, 96], [-36, 112]]) + strand([[-12, 74], [-14, 104], [-10, 124]]) + strand([[14, 74], [16, 104], [12, 124]]) + strand([[36, 70], [42, 96], [38, 112]]);
}

/** One end of the green scarf, out from under the beard and flying back past his side. */
function scarfEnd(v: View): string {
  // a flat band of cloth (top and bottom edges, no round tube), two folds where it turns, a fringe on its cut end
  const S: P3[] = [[12, 66, 52], [28, 80, 48], [48, 88, 34], [70, 86, 12], [90, 76, -8]], W = [10, 12, 14, 15, 16], tw = [0, 0.15, -0.25, 0.1, 0.2];
  const top = S.map((p, i) => v.at([p[0] + tw[i] * W[i], p[1] - W[i], p[2]]) as P2), bot = S.map((p, i) => v.at([p[0] - tw[i] * W[i], p[1] + W[i], p[2]]) as P2);
  const D = poly([...top, ...bot.slice().reverse()]);
  const fold = (i: number, a: number) => { const [x0, y0] = top[i], [x1, y1] = bot[i]; return `<path d="M${(x0 + (x1 - x0) * 0.1).toFixed(1)},${(y0 + (y1 - y0) * 0.1).toFixed(1)} Q${((x0 + x1) / 2 + a).toFixed(1)},${((y0 + y1) / 2).toFixed(1)} ${(x0 + (x1 - x0) * 0.75).toFixed(1)},${(y0 + (y1 - y0) * 0.75).toFixed(1)}" stroke="${SCARF.sh}" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".75"/>`; };
  const [ex0, ey0] = top[4], [ex1, ey1] = bot[4];
  const fringe = Array.from({ length: 6 }, (_, k) => { const t = (k + 0.5) / 6, x = ex0 + (ex1 - ex0) * t, y = ey0 + (ey1 - ey0) * t; return `<path d="M${x.toFixed(1)},${y.toFixed(1)} l${(9 + (k % 2) * 3).toFixed(1)},${(-2 + t * 4).toFixed(1)}" stroke="${SCARF.ink ?? SCARF.sh}" stroke-width="4.4" stroke-linecap="round"/><path d="M${x.toFixed(1)},${y.toFixed(1)} l${(9 + (k % 2) * 3).toFixed(1)},${(-2 + t * 4).toFixed(1)}" stroke="${SCARF.c}" stroke-width="2.2" stroke-linecap="round"/>`; }).join('');
  return fringe + mass([D], SCARF, { dx: -3, dy: -4 }) + fold(1, 4) + fold(3, -4) + `<path d="M${top.map((p) => p.map((q) => q.toFixed(1)).join(',')).join(' L')}" stroke="${SCARF.hi ?? '#fff'}" stroke-width="1.6" fill="none" opacity=".5"/>`;
}

// ---------- the camera: round-shouldered, old, wooden, on three thin legs; a brass lens. No face: posture only (tilt, lean).
const CAM_DX = -275, CAM_H = 196, CS = 0.76;
const camAt = (F: Frame): V3 => { const [cx, gy] = spot(F); return [cx + CAM_DX, gy - CAM_H, 0]; };
const WOOD: Tone = { c: '#A9683A', sh: '#5A2C14', op: 0.45, hi: '#D8955E' }, BRASS: Tone = { c: '#D9A441', sh: '#7A5010', op: 0.45, hi: '#FFE08A' };
const sc = (x: number, y: number, g: string) => `<g transform="translate(${x},${y}) scale(${CS}) translate(${-x},${-y})">${g}</g>`;
function camArt(F: Frame): string {
  const [x, y] = camAt(F), box = poly(soften([[x - 64, y - 30], [x - 46, y - 54], [x + 40, y - 56], [x + 60, y - 32], [x + 60, y + 36], [x + 42, y + 56], [x - 44, y + 56], [x - 64, y + 34]], 26));
  const bel = poly([[x + 56, y - 34], [x + 84, y - 26], [x + 84, y + 28], [x + 56, y + 36]]), lens = poly(oval(x + 92, y + 1, 16, 28, 20)), glass = poly(oval(x + 96, y + 1, 10, 19, 18));
  const top = poly(soften([[x - 30, y - 50], [x - 22, y - 68], [x + 2, y - 72], [x + 14, y - 50]], 10)), grain = [-30, 2, 30].map((d) => `<path d="M${x - 54},${y + d} Q${x},${y + d - 6} ${x + 52},${y + d + 2}" stroke="#8A5028" stroke-width="2.4" fill="none" opacity=".55"/>`).join('');
  const folds = [0, 1, 2].map((i) => `<path d="M${x + 64 + i * 7},${y - 30 + i * 1.5} V${y + 32 - i * 1.5}" stroke="#2E1A10" stroke-width="2" opacity=".5"/>`).join('');
  return sc(x, y, mass([top], WOOD, { dx: -3, dy: -3 }) + mass([bel], { c: '#3E2A20', sh: '#140A06', op: 0.4, hi: '#6A4A3A' }, { dx: -3, dy: -3 }) + folds + mass([box], WOOD, { dx: -8, dy: -7, inner: grain }) + mass([lens], BRASS, { dx: -4, dy: -4 }) + fill(glass, '#24303A') + `<path d="M${x - 14},${y + 50} H${x + 54}" stroke="#2E1A10" stroke-width="4.5" stroke-linecap="round"/>` + fill(poly(oval(x + 93, y - 7, 3.5, 6, 10)), '#FFFFFF', ' fill-opacity=".7"'));
}
function legsArt(F: Frame): string {
  const [x, y] = camAt(F), [, gy] = spot(F), top = y + 50 * CS;
  return [[-50, -4], [8, 2], [54, -2]].map(([dx, k]) => `<path d="M${x + k},${top} L${x + dx},${gy}" stroke="#4A2A16" stroke-width="7" stroke-linecap="round"/><path d="M${x + k - 1.5},${top} L${x + dx - 1.5},${gy - 4}" stroke="#A66A3E" stroke-width="2.4" stroke-linecap="round"/>`).join('');
}
function flashArt(F: Frame): string {
  const [x, y] = camAt(F), c = [x + 108, y + 1], rays = Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2 + 0.2, L = i % 2 ? 30 : 52; return `<path d="M${(c[0] + Math.cos(a) * 12).toFixed(1)},${(c[1] + Math.sin(a) * 12).toFixed(1)} L${(c[0] + Math.cos(a) * L).toFixed(1)},${(c[1] + Math.sin(a) * L).toFixed(1)}" stroke="#FFF3C4" stroke-width="${i % 2 ? 5 : 7}" stroke-linecap="round" opacity=".9"/>`; }).join('');
  return sc(x, y, fill(poly(oval(c[0], c[1], 26, 26, 20)), '#FFE9A8', ' fill-opacity=".55"') + rays + fill(poly(oval(c[0], c[1], 11, 11, 14)), '#FFFFFF'));
}
// ---------- the print: a white-bordered card; in it a perfect spiky ball with a white beard sticking out
const PIC: P3 = [0, 0, 0];
const picAt = (F: Frame): V3 => { const [cx, gy] = spot(F); return [cx + 260, gy - 330, 0]; };
function picArt(F: Frame): string {
  // a straight card with soft corners; the photo is the very ball drawing, smaller (the joke: exactly him); his thumb over the lower corner
  const [x, y] = picAt(F), w = 55, h = 67, rr = (x0: number, y0: number, x1: number, y1: number, r: number) => `M${x0 + r},${y0} H${x1 - r} Q${x1},${y0} ${x1},${y0 + r} V${y1 - r} Q${x1},${y1} ${x1 - r},${y1} H${x0 + r} Q${x0},${y1} ${x0},${y1 - r} V${y0 + r} Q${x0},${y0} ${x0 + r},${y0}Z`;
  const card = rr(x - w, y - h, x + w, y + h, 7), ph = rr(x - w + 8, y - h + 8, x + w - 8, y + h - 26, 3), id = 'hhpic';
  const sk = (COSTUME_KIT.skin[2] as unknown as [string, string])[0], tx = x + w - 4, ty = y + h - 30;
  const thumb = `<g transform="translate(${tx},${ty}) rotate(-70)"><rect x="-7" y="-16" width="14" height="26" rx="7.5" fill="${sk}" stroke="#5A3218" stroke-width="2.2"/><path d="M-3.5,-11 Q0,-14 3.5,-11" stroke="#E7B9A0" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`;
  return `<path d="${card}" transform="translate(3,4)" fill="#00000030"/><path d="${card}" fill="#FFFDF7" stroke="#5A3218" stroke-width="2.2"/><clipPath id="${id}"><path d="${ph}"/></clipPath><g clip-path="url(#${id})"><path d="${ph}" fill="#B5DDD0"/><rect x="${x - w}" y="${y + 18}" width="${2 * w}" height="${h}" fill="#9DBFA6"/><g transform="translate(${x},${y - 6}) scale(0.4)">${ballBody()}</g></g><path d="${ph}" fill="none" stroke="#8A8274" stroke-width="1.5"/>` + thumb;
}

const STANCE: Stance<SuitPose> = { deg: -40, pose: {
  still: true, xp: 'calm', post: { hip: 4, chest: 8, hips: 0.06, shoulders: 0.02 },
  arms: [{ s: [-36, 76, 0], e: [-64, 108, 30], h: [-24, 102, 70] }, { s: [34, 72, 0], e: [60, 106, 24], h: [18, 104, 70] }],
  legs: [[[-30, 154, 2], [-34, 178, 8], [-34, 199, 2]], [[30, 154, 0], [38, 178, 8], [40, 199, -4]]], feet: [{ yaw: 8 }, { yaw: 24 }],
  head: { x: 0, turn: 0, tilt: 0, gaze: [0, 0] },
} };
const FRAME = new Frame(STANCE, [0], []);
const BR = 112;
const CURL: Pose = { up: -120, py: 70, press: 0.08, tall: 0.9, hp: -24, hh: 14, a0: 215, b0: 300, a1: -35, b1: 240, lid: 0.9 };
const Z: Pose = { roll: 0, bend: 0, bend2: 0, twist: 0, px: 0, py: 0, tall: 1, press: 0, hp: 0, hy: 0, hr: 0, x0: 0, y0: 0, x1: 0, y1: 0, heel0: 0, heel1: 0, up: 0, hh: 0, lid: 0 };
/** 1 Proud: chest forward, chin up, weight on the back leg, front foot turned out; a hand on his beard, the other behind his back. */
const PROUD: Pose = reach(FRAME, { ...Z, roll: 18, px: -6, bend: 0.2, tall: 1.08, hp: 8, x0: -46, x1: 24, a0: 55, b0: 330, u0: 52, f0: 5, w0: 0 }, [undefined, { at: [34, 120], z: -96, on: 'world' }]);
/** 5 Looks at the print held at chest height out to the side; head tilted, one brow up. */
const LOOK: Pose = reach(FRAME, { ...Z, roll: -4, bend: 6, bend2: 4, px: -4, tall: 1.0, hp: 14, hy: -20, hr: -6, x0: -18, x1: 20 }, [{ at: [-62, 64], z: 70, on: 'world' }, { at: [40, 126], z: -70, on: 'world' }]);
/** Chin raised even higher for the portrait (the camera tilts its head, he answers). */
const CHIN: Pose = { ...PROUD, hy: (PROUD.hy ?? 0) - 9, roll: (PROUD.roll ?? 0) + 3 };
/** Offended, upright, both hands behind his back: he shakes his head slowly so the cones lie down. */
const OFF: Pose = reach(FRAME, { ...Z, roll: 8, px: -6, tall: 1.06, hp: 4, hy: -4, x0: -38, x1: 24, a0: 55, b0: 330, u0: 52, f0: 5, w0: 0 }, [undefined, { at: [34, 120], z: -96, on: 'world' }]);
/** A step to the camera and the near hand takes the print hanging out of its slot. */
const TAKE0: Pose = reach(FRAME, { ...Z, roll: -22, bend: -0.1, px: -96, py: 6, tall: 1.0, hp: 10, hy: -12, x0: -84, x1: 26, heel1: 1 }, [{ at: [-232, 56], z: 60, on: 'world' }, { at: [-64, 66], z: -100, on: 'world' }]);
const TAKE: Pose = TAKE0;
/** Tucks the print away under his cape: the near hand goes behind his back. */
const STOW: Pose = reach(FRAME, { ...Z, roll: 12, px: -6, tall: 1.06, hp: 6, hy: -6, x0: -34, x1: 22, a0: 55, b0: 330, u0: 52, f0: 5, w0: 0 }, [undefined, { at: [34, 120], z: -96, on: 'world' }]);
/** 4 Leans to the lens: trunk bent far forward but above horizontal, one leg out behind, head lifted so the eye meets the glass, the beard hanging. */
const LEAN: Pose = reach(FRAME, { ...Z, roll: -44, bend: -0.2, px: -62, py: 10, tall: 1.0, hp: 20, hy: -36, hr: 4, x0: -60, x1: 66, heel1: 1, a0: 55, b0: 330, u0: 52, f0: 5, w0: 0 }, [undefined, { at: [-30, 66], z: -100, on: 'world' }]);
// the film (12.6 s): proud; the camera tilts its head, he lifts his chin; FLASH, he is a ball, it falls, bounces twice, wobbles,
// sits; only its eyes look left and right; he unrolls slowly, offended, shakes his head so the cones lie down, the last springs
// up; he freezes; back to the pose; a long wait; he leans in to inspect the lens; FLASH: nothing moves but his beard, which
// stands on end and sinks slowly; a print slides out of the slot; he steps over, takes it, looks, holds, a tiny nod; tucks it
// under his cape, rolls up with relish, turns his beard to the lens; the camera nods; FLASH.
const T = { pop: 0.15, tilt: 0.85, chin: 1.1, f1: 1.75, unroll: 3.25, off: 3.95, front: 4.17, flat: 4.5, spring: 4.95, back: 5.5, lean: 6.8, inspect: 7.3, f2: 7.8, slide: 8.6, take: 9.0, grab: 9.36, look: 9.8, nod: 10.95, stow: 11.25, curl: 11.5, ball: 11.64, nod2: 12.0, f3: 12.3 };
const LOOP = 12.6;
const beats: Move[] = [
  { at: 0, in: 0.01, feel: 'snap', to: { ...PROUD, ...Z, ...CURL, u0: 52, f0: 5, w0: 0, bh: 0, wbv: 0, ct: 0 } },
  { at: T.pop, in: 0.3, feel: 'snap', to: { ...PROUD, bh: 1, wbv: 1, ct: 0 } },
  { at: T.tilt, in: 0.35, feel: 'soft', to: { ct: 30 } },
  { at: T.chin, in: 0.4, feel: 'soft', to: { ...CHIN } },
  { at: T.f1, in: 0.01, feel: 'snap', to: { ...PROUD, ...Z, ...CURL, u0: 52, f0: 5, w0: 0, bh: 0, wbv: 0, ct: 0 } },
  { at: T.unroll, in: 0.7, feel: 'drift', to: { ...OFF, bh: 1 } },
  { at: T.off, in: 0.16, feel: 'soft', to: { hr: 12 } },
  { at: T.off + 0.18, in: 0.16, feel: 'soft', to: { hr: -12 } },
  { at: T.off + 0.36, in: 0.16, feel: 'soft', to: { hr: 11 } },
  { at: T.off + 0.54, in: 0.16, feel: 'soft', to: { hr: -9 } },
  { at: T.off + 0.72, in: 0.14, feel: 'soft', to: { hr: 0 } },
  { at: T.back, in: 0.35, feel: 'soft', to: { ...PROUD, bh: 1, wbv: 1 } },
  { at: T.lean, in: 0.5, feel: 'soft', to: { ...LEAN, bh: 1, wbv: 0 } },
  { at: T.inspect, in: 0.3, feel: 'soft', to: { hy: (LEAN.hy ?? 0) + 6, hr: (LEAN.hr ?? 0) - 5 } },
  { at: T.take, in: 0.36, feel: 'soft', to: { ...TAKE, bh: 0 } },
  { at: T.grab + 0.04, in: 0.4, feel: 'soft', to: { ...LOOK, bh: 0 } },
  { at: T.nod, in: 0.1, feel: 'soft', to: { hy: (LOOK.hy ?? 0) + 7 } },
  { at: T.nod + 0.12, in: 0.16, feel: 'soft', to: { hy: LOOK.hy ?? 0 } },
  { at: T.stow, in: 0.25, feel: 'soft', to: { ...STOW, bh: 1, wbv: 1 } },
  { at: T.curl, in: 0.14, feel: 'snap', to: { ...PROUD, ...Z, ...CURL, u0: 52, f0: 5, w0: 0, bh: 0, wbv: 0 } },
  { at: T.nod2, in: 0.1, feel: 'soft', to: { ct: -16 } },
  { at: T.nod2 + 0.12, in: 0.14, feel: 'soft', to: { ct: 0 } },
];
const ease = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
/** The ball at time t: shown?, its bottom's height, its squash, its roll (deg), where its eyes look (-1 left … 1 right). */
function ballAt(t: number): { on: boolean; h: number; sy: number; r: number; be: number } {
  const off = { on: false, h: 0, sy: 1, r: 0, be: 0 };
  if (t < T.pop) return { on: true, h: 0, sy: 1, r: 0, be: 0 };
  if (t >= T.ball) { const u = (t - T.ball) / 0.36, back = u >= 1 ? 1 : 1 - Math.cos(u * Math.PI * 1.5) * Math.exp(-u * 3.2); return { on: true, h: 0, sy: t - T.ball < 0.06 ? 0.86 : 1, r: -80 * (1 - back), be: 0 }; }
  const t0 = T.f1 + 0.03; if (t < t0 || t >= T.unroll) return off;
  // falls from where his middle was, bounces twice, then wobbles to rest
  const g = 4840, H0 = 70, tf = Math.sqrt((2 * H0) / g), b1 = 2 * Math.sqrt((2 * 40) / g), b2 = 2 * Math.sqrt((2 * 12) / g), t1 = t0 + tf, t2 = t1 + b1, t3 = t2 + b2;
  const r = -36 * (1 - ease((t - t0) / (t3 - t0 + 0.2)));
  if (t < t1) { const d = t - t0; return { on: true, h: H0 - 0.5 * g * d * d, sy: 1.08, r, be: 0 }; }
  const hop = (a: number, b: number) => { const d = t - a, v = (g * (b - a)) / 2; return v * d - 0.5 * g * d * d; };
  if (t < t2) return { on: true, h: Math.max(0, hop(t1, t2)), sy: t - t1 < 0.05 ? 0.76 : 1.04, r, be: 0 };
  if (t < t3) return { on: true, h: Math.max(0, hop(t2, t3)), sy: t - t2 < 0.04 ? 0.88 : 1, r, be: 0 };
  const w = t - t3, sy = 1 - 0.1 * Math.exp(-w * 7) * Math.cos(w * 26);
  const be = t < 2.72 ? 0 : t < 2.98 ? -ease((t - 2.72) / 0.08) : t < 3.18 ? -1 + 2 * ease((t - 2.98) / 0.08) : 1 - ease((t - 3.18) / 0.08);
  return { on: true, h: 0, sy, r, be };
}

export const hedgehogR: Costume = {
  id: 'hedgehogR', who: { body: 0, skin: 2, hair: 1, hairC: 6, beard: 3, age: 1, brows: 2 }, stance: STANCE, heads: [0], swaps: [],
  film: { bg: 'B5DDD0', at: [-90, 30], high: 560 },
  own: (F) => { const [cx, gy] = spot(F); return { ball: { on: 'world', at: [cx, gy, 0] }, low: { on: 'world', at: [cx, gy, 0] }, cam: { on: 'world', at: camAt(F) }, pic: { on: 'world', at: picAt(F) } }; },
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, L = legTube([25, 24.5, 22, 20, 19]), D = legs.map((q) => tube(L.pts(q), L.w, v, 9)), torso = TORSO.outline(v), collarD = COLLAR.outline(v, undefined, fur(10, 86, 7, v.deg, 10, 2));
    const bib = mass([TORSO.patch(soften([[-30, 66], [-36, 92], [-46, 120], [-48, 146], [-30, 162], [0, 166], [30, 162], [48, 146], [46, 120], [36, 92], [30, 66]], 7), v)], CREAM, { dx: -8, dy: -7, hi: 0 });
    const far = F.far, near = F.near, trunkDeep = deepLathe(TORSO, v), nearLeg = deepEgg([24, 170, 4], [30, 40, 26], v), wraps = [0, 1].map((i) => ankleWool(k, i as 0 | 1, CREAM, { w: 24, points: 6 }));
    const foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, SPINE, '#E9C79A', { toes: [[-12, 10], [0, 11], [12, 10]], long: 0.9, cast: [shift(wraps[i].D, 2, 4)] })), wrap = (i: 0 | 1) => ({ name: `wrap${i}`, svg: wraps[i].svg, on: `cuff${i}`, cell: 40 });
    const [cx, gy] = spot(F), ball = ballArt(F), bbox: [number, number, number, number] = [cx - 150, gy - 150, 300, 300];
    const [skinC, skinS] = COSTUME_KIT.skin[f.skin] as unknown as [string, string], skin: Tone = { c: skinC, sh: skinS, op: 0.95, ink: '#7E3A2C', inkW: 1.5 };
    const W3: [number, number, number] = [17, 14.5, 13], sleeve = (i: 0 | 1, w?: { by: string; is: number }) => [...inkArm(k, i, W3, LIMB, w ? { name: `bk${i}ink`, when: w } : {}), k.arm(i, W3, LIMB, w ? { name: `bk${i}slv`, when: w } : {})];
    // (proud, hands behind his back: the near arm drawn before the body so the body hides the forearm and hand)
    const behind = { by: 'bh', is: 1 }, ahead = { by: 'bh', is: 0 }, hid = <T extends object>(L: T[], n: string, w: object) => L.map((p, j) => ({ ...p, name: `${n}${j}`, when: w }));
    const cuff = (i: 0 | 1) => woolCuff(k, i, CREAM, { c: 16, open: openTo(k, i), points: 5, down: 10 });
    const home = F.pose.head?.gaze?.[0] !== 0.99;
    return [
      ...k.floor({ rx: 96 }),
      { name: 'camLegs', svg: legsArt(F), on: 'low', placed: true, cell: 12, box: [cx + CAM_DX - 90, gy - 200, 180, 210] as [number, number, number, number] },
      { name: 'spines', svg: spinesArt(v), deep: deepEgg(BACK.o, BACK.r, v), on: (p) => F.trunk(Math.min(160, Math.max(56, p[1]))), cell: 8, box: [-240, -60, 480, 320], fade: 'spb' },
      ...k.hand(1, { tone: skin }), ...sleeve(1), cuff(1),
      { name: 'legFar', svg: mass([D[far]], LIMB, { dx: -10, dy: -6, cast: [shift(torso, 3, 9), pinch(v, legs[far])] }), on: (p) => F.leg(far, p[0], p[1]), cell: 7 }, foot(far), wrap(far),
      { name: 'legNear', svg: mass([D[near]], LIMB, { dx: -10, dy: -6, cast: [shift(torso, 3, 9), pinch(v, legs[near])] }), deep: nearLeg, on: (p) => F.leg(near, p[0], p[1]), cell: 7 },
      ...hid(k.hand(0, { tone: skin }), 'bkh', behind), ...sleeve(0, behind), { ...cuff(0), name: 'bkc0', when: behind },
      { name: 'body', svg: mass([torso], FUR, { dx: -99, dy: 0, cast: [shift(collarD, 3, 8)], inner: v.z([0, 0, 100]) - v.z([0, 0, 0]) > -20 ? bib : '', dusk: WARM }), deep: trunkDeep, on: (p) => F.trunk(Math.min(160, p[1])), morph: [k.breath()], cell: 6.5 }, foot(near), wrap(near),
      { name: 'collar', svg: mass([collarD], SCARF, { dx: -99, dy: 0, lit: [shift(COLLAR.outline(v), -22, 6)], cast: [headShade(f, v, F.pose, 4, 13)] }), deep: deepLathe(COLLAR, v), on: 'chest', cell: 10 },
      { name: 'scarfEnd', svg: scarfEnd(v), on: 'chest', cell: 6 },
      'head',
      ...[...k.hand(0, { tone: skin }), ...sleeve(0)].map((p) => ({ ...p, when: ahead })), { ...cuff(0), when: ahead },
      ...(home ? [{ name: 'skirt', svg: fill(`M${cx - 300},${gy - 420}H${cx + 300}V${gy + 300}H${cx - 300}Z`, '#B5DDD0'), on: 'low', placed: true, cell: 60, fade: 'skf', box: [cx - 302, gy - 422, 604, 724] as [number, number, number, number] }] : []),
      ...(home ? [{ name: 'skirtLow', svg: fill(`M${cx - 300},${gy + 1}H${cx + 300}V${gy + 300}H${cx - 300}Z`, '#B5DDD0'), on: 'low', placed: true, cell: 60, fade: 'skl', box: [cx - 302, gy - 2, 604, 304] as [number, number, number, number] }] : []),
      { name: 'camLegs2', svg: legsArt(F), on: 'low', placed: true, cell: 12, fade: 'skf', box: [cx + CAM_DX - 90, gy - 200, 180, 210] as [number, number, number, number] },
      { name: 'picSlot', svg: picArt(F), on: 'pic', placed: true, cell: 6, fade: 'pka', box: [picAt(F)[0] - 70, picAt(F)[1] - 82, 140, 164] as [number, number, number, number] },
      { name: 'cam', svg: camArt(F), on: 'cam', placed: true, cell: 8, box: [cx + CAM_DX - 80, gy - CAM_H - 90, 220, 170] as [number, number, number, number] },
      { name: 'flash', svg: flashArt(F), on: 'cam', placed: true, cell: 8, fade: 'fl', box: [cx + CAM_DX + 40, gy - CAM_H - 70, 140, 140] as [number, number, number, number] },
      { name: 'pic', svg: picArt(F), on: 'pic', placed: true, cell: 6, fade: 'pk', box: [picAt(F)[0] - 70, picAt(F)[1] - 82, 140, 164] as [number, number, number, number] },
      ...(home ? [{ name: 'ballShadow', svg: fill(poly(oval(cx, gy + 2, 92, 13, 24)), '#9DAF8E', ' fill-opacity=".55"'), on: 'low', placed: true, cell: 20, fade: 'skf', box: [cx - 100, gy - 14, 200, 30] as [number, number, number, number] }] : []),
      ...(home ? [{ name: 'ball', svg: ball, on: 'ball', placed: true, cell: 14, fade: 'blf', box: bbox }] : []),
      ...(home ? [{ name: 'ballEyes', svg: ballPupils(F), on: 'ball', placed: true, cell: 6, fade: 'blf', morph: [{ by: 'be', d: () => [4.5, 0.5, 0] as V3 }], box: [cx - 60, gy - 20, 60, 40] as [number, number, number, number] }] : []),
    ];
  },
  head(f, v, k, s) {
    const z = (p: P3) => v.z(p), cone: P3[] = [[0, -62, 62], [0, -66, 76], [0, -71, 84]], nose = new Egg([0, -60, 76], [8, 7, 6]);
    const ears = [-1, 1].map((d) => { const e = new Egg([d * 68, -76, -8], [22, 22, 15], 0, d * 30); return [z(e.o), mass([e.outline(v)], FUR, { dx: -4, dy: -4, inner: fill(new Egg([e.o[0], e.o[1] + 2, e.o[2] + 5], [13, 13, 4], 0, d * 30).outline(v), '#B8744A') })] as [number, string]; });
    const crownStage = (m: number, fade: string) => ({ name: `crown${m}`, on: 'head', svg: crownArt(v, m), deep: deepEgg(CROWN.o, CROWN.r, v), cell: 8, box: [-240, -260, 480, 300] as [number, number, number, number], fade });
    const crownLie = { name: 'crownLie', on: 'head', svg: crownArt(v, 2), deep: deepEgg(CROWN.o, CROWN.r, v), cell: 8, box: [-240, -260, 480, 300] as [number, number, number, number], fade: 'cl' };
    const crown = { name: 'crown', on: 'head', svg: crownArt(v), deep: deepEgg(CROWN.o, CROWN.r, v), cell: 8, box: [-240, -260, 480, 300] as [number, number, number, number], fade: 'sp' };
    const [well, face, hood] = HOOD.pieces(f, v, {});
    void tube; void cone; const snoutP = { name: 'snout', on: 'head', svg: mass([nose.outline(v)], { c: '#2A1810', sh: '#000000', op: 0.4, hi: '#6A4A3A' }, { dx: -2, dy: -2, inner: fill(poly(oval(v.at(nose.o)[0] - 2.5, v.at(nose.o)[1] - 2.5, 2.2, 1.6, 10)), '#FFFFFF', ' fill-opacity=".7"') }), deep: deepEgg([0, -68, 76], [20, 18, 20], v), cell: 8 };
    // (on end after the second flash: every hair stands straight out from the chin, the beard fans wide, then sinks slowly)
    const beardP = { name: 'bigBeard', on: 'head', svg: beardArt(v, s), cell: 6, box: [-160, -60, 320, 260] as [number, number, number, number], morph: [{ by: 'bu', d: (_p: V3, x: number, y: number) => [x * 1.15 * Math.min(1, Math.max(0, (y - 10) / 60)), -Math.max(0, y - 30) * 0.18 - Math.abs(x) * 0.55 * Math.min(1, Math.max(0, (y - 10) / 60)), 0] as V3 }] };
    const earsP = { name: 'ears', on: 'head', svg: ears.sort((a, b) => a[0] - b[0]).map((q) => q[1]).join(''), cell: 10 };
    const eyes: [number, ReturnType<typeof hoodEye>][] = [[z([-40, 0, 58]), hoodEye(EYE, 0, v, k, s)], [z([40, 0, 58]), hoodEye(EYE, 1, v, k, s)]];
    // (turned away, in the tail chase: the back of the hood under its spikes, no face, the snout behind)
    if (z([0, 0, 100]) - z([0, 0, 0]) < -20) return [snoutP, hood, earsP, crown];
    void beardP;
    void eyes; void snoutP;
    // (his own brows: white, raised and level, over the kit's dark ones: dignity, not annoyance)
    const skc = (COSTUME_KIT.skin[f.skin] as unknown as [string, string])[0], wb = (x0: number, x1: number, y: number) => `<path d="M${x0},${y + 1.5} Q${(x0 + x1) / 2},${y - 2.5} ${x1},${y}" fill="none" stroke="${INK}" stroke-width="7.6" stroke-linecap="round"/><path d="M${x0},${y + 1.5} Q${(x0 + x1) / 2},${y - 2.5} ${x1},${y}" fill="none" stroke="#FBF8F2" stroke-width="5" stroke-linecap="round"/>`;
    const lidl = (x0: number, x1: number, y: number) => `<path d="M${x0},${y} Q${(x0 + x1) / 2},${y + 2.2} ${x1},${y}" fill="none" stroke="#5A2E1C" stroke-width="2" stroke-linecap="round"/>`;
    const browsP = { name: 'wbrows', svg: fill(poly(oval(-46.5, 1.5, 13, 4.6, 20)), skc) + fill(poly(oval(-18.5, 0.5, 11.5, 4.6, 20)), skc) + lidl(-59, -35, 5.6) + lidl(-30, -8, 4.6) + wb(-57, -39, -6) + wb(-27, -11, -7.5), deep: () => z([0, 0, 120]), on: 'head', cell: 5, fade: 'wb' };
    const brow2 = { name: 'wbrow2', svg: fill(poly(oval(-12, -1, 11, 4.4, 20)), skc) + `<path d="M-23,-6 Q-13,-14 -2,-9" fill="none" stroke="${INK}" stroke-width="7.6" stroke-linecap="round"/><path d="M-23,-6 Q-13,-14 -2,-9" fill="none" stroke="#FBF8F2" stroke-width="5" stroke-linecap="round"/>`, deep: () => z([0, 0, 120]), on: 'head', cell: 5, fade: 'wb2' };
    return [well, face, browsP, brow2, hood, crown, crownStage(1, 'cf'), crownLie, crownStage(3, 'cs'), earsP, beardP];
  },
  play: {
    open: 0.01, loop: LOOP, base: { bh: 0, wbv: 0, lid: 0, ct: 0 }, beats,
    faces: {
      proud: { xp: 'happy', gaze: [-0.7, 0.2], act: { mouth: 'flat' } },
      off: { xp: 'set', gaze: [0.15, 0.05], act: { mouth: 'flat' } },
      side: { xp: 'set', gaze: [0.9, -0.45], act: { mouth: 'flat' } },
      peer: { xp: 'calm', gaze: [-1, -0.1], act: { mouth: 'flat' } },
      study: { xp: 'calm', gaze: [-1, 0.1], act: { mouth: 'flat' } },
    },
    mood: [[0, 'proud'], [T.unroll, 'off'], [T.spring + 0.06, 'side'], [T.back, 'proud'], [T.lean, 'peer'], [T.take, 'study'], [T.stow, 'proud']],
    hands: [[[0, 'half'], [T.take, 'flat'], [T.stow, 'half']], [[0, 'flat'], [T.look, 'half'], [T.stow, 'flat']]],
    own(q) {
      const { P, F, C } = q, [cx, gy] = spot(F), ca = camAt(F), t = ((q.t % LOOP) + LOOP) % LOOP, B = ballAt(t);
      P.ball = mat(grown(turned(B.r / 2), 1 / Math.sqrt(B.sy), B.sy), [cx, gy - BR * B.sy - B.h, 0] as V3);
      P.low = mat(grown(turned(0), 1, 1), [cx, gy, 0] as V3);
      P.cam = mat(grown(turned(C.ct / 2), 1, 1), ca);
      // the print: slides down out of the slot under the lens (behind the camera's body), hangs, is taken, grows as it comes up to his eyes
      const H = P.hand0, slide = ease((t - T.slide) / 0.38), sx = ca[0] + 15, sy0 = ca[1] + 70 * slide - 4, held = ease((t - T.grab) / 0.12), sz = 0.5 + 0.5 * ease((t - T.grab) / (T.look - T.grab));
      const hx = H[9] - 74 * sz, hy = H[10] - 84 * sz;
      P.pic = mat(grown(turned(0), sz, sz), [sx + (hx - sx) * held, sy0 + (hy - sy0) * held, 0] as V3);
      const flash = [T.f1, T.f2, T.f3].some((f) => t >= f && t < f + 0.1), cr = t < T.front ? 0 : t < T.flat ? 1 : t < T.spring ? 2 : 3;
      const bu = t < T.f2 + 0.03 ? 0 : t < T.f2 + 0.08 ? (t - T.f2 - 0.03) / 0.05 : 1 - ease((t - T.f2 - 0.08) / 0.95);
      Object.assign(q.p, {
        blf: B.on ? 1 : 0, skf: B.on ? 1 : 0, skl: 0, be: B.be, fl: flash ? 1 : 0, bh: C.bh > 0.5 ? 1 : 0, bu,
        spb: B.on ? 0 : 1, sp: !B.on && cr === 0 ? 1 : 0, cf: !B.on && cr === 1 ? 1 : 0, cl: !B.on && cr === 2 ? 1 : 0, cs: !B.on && cr === 3 ? 1 : 0,
        pka: t >= T.slide && t < T.grab ? 1 : 0, pk: t >= T.grab && t < T.stow + 0.06 ? 1 : 0,
        wb: C.wbv > 0.5 && C.bh > 0.5 ? 1 : 0, wb2: t >= T.look && t < T.stow ? 1 : 0,
      });
    },
  },
};
export type { Pose };
