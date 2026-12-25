// The Rain Cloud (rare), round 2: two characters. A boy in a big storm-blue raincoat lined in warm yellow (hood up, wide
// sleeves, tall red boots, both hands free), and his cloud: a small moody one, about as big as his head and shoulders, that
// lies on his hood like a heavy cat, its soft sides hanging over the edge, two stubby paws on his brim, a wisp of tail.
// Its story: it sulks, goes grey and rains on him. He is soaked; he looks up, opens a small umbrella, and holds it over the
// cloud instead of himself. It is surprised, goes white and squeezes his head, his hood sliding over his eyes; the last
// drops make a small rainbow. Then it sees something, and sulks again.
import { Lathe, View, fill, inside, leaf, line, mass, oval, poly, rope, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { mat, place, type V3 } from '../../rig/skeleton';
import { HEAD, deepLathe, type Art, type Costume, type Move, type Now, type Piece, type Pose } from '../kit/build';
import { flat, mix, soft, turned, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { leads } from '../kit/mover';
import { Hood, clothCuff, padFoot } from '../kit/parts';
import { lit, turned as shadeOf } from '../kit/stuff';

const n = (x: number) => Math.round(x * 100) / 100;
const COAT: Tone = { c: '#2F5594', sh: '#141E52', op: 0.55, hi: '#6B93D6', back: '#3D63A6', ink: '#111A45' } as Tone;
const YEL: Tone = { c: '#FFC53D', sh: '#B4501C', op: 0.5, hi: '#FFE68C', ink: '#6A2E0E' } as Tone;
const BOOT: Tone = { c: '#E3443B', sh: '#6E0F1E', op: 0.5, hi: '#FF8C7C', ink: '#4A0A14' } as Tone;
const CW: Tone = { c: '#F6F8FE', sh: '#7486B4', op: 0.4, hi: '#FFFFFF', ink: '#34406A' } as Tone;
const CG: Tone = { c: '#A6B1C8', sh: '#3A4466', op: 0.42, hi: '#C8D1E3', ink: '#272E4C' } as Tone;
const DROP: Tone = { c: '#86C8F4', sh: '#2C6FB8', op: 0.5, hi: '#DDF2FF' }, INK = '#1E2442';

/** The coat: loose, straight down from the shoulders and a little wider at the hem, to just over the knee. */
const COATL = new Lathe([[46, 24, 22], [58, 41, 34], [74, 51, 42], [98, 53, 44], [122, 57, 47], [146, 63, 51], [162, 68, 54], [168, 69, 54]]);
const HEMY = 164, CS = 0.74;
/** The hood: roomy, a soft point at the back of the crown. */
const SHELL = new Lathe([[-92, 20, 22, 0, -14], [-88, 32, 34, 0, -13], [-78, 46, 48, 0, -10], [-58, 62, 62, 0, -6], [-26, 71, 70, 0, -2], [14, 71, 66, 0, 1], [40, 63, 56, 0, 4], [58, 52, 46, 0, 5], [66, 43, 38, 0, 4], [70, 24, 21, 0, 4]]);
const HOOD = new Hood({ shell: SHELL, tone: COAT, open: [53, 53, 5], rim: [61, 60, 4], rimTone: YEL, lining: '#6B3410', well: '#C27A22', sh: [-20, -10] });

const STANCE: Stance<SuitPose> = { deg: 18, kid: true, pose: {
  still: true, xp: 'happy', post: { hip: 4, chest: -3, hips: -0.05, shoulders: 0.06 },
  arms: [{ s: [-40, 84, 0], e: [-60, 120, 10], h: [-62, 154, 24] }, { s: [40, 84, 0], e: [60, 120, 6], h: [64, 154, 18] }],
  legs: [[[-22, 138, 2], [-28, 168, 6], [-30, 199, 4]], [[22, 138, 0], [28, 168, 4], [30, 199, 2]]], feet: [{ yaw: 10 }, { yaw: 18 }],
  head: { turn: 0, tilt: 0, gaze: [0, -0.3] },
} };

// ---------- the cloud, drawn round the top of his hood (local units, y down; the middle of its belly on the hood is 0,0)
/** Its bumps (x, y, r): a fat crown, two soft sides hanging down over the hood's edges, small ones at the joins. */
const LOBES: [number, number, number][] = [[0, -26, 56], [-34, -50, 32], [32, -54, 30], [-56, -4, 32], [58, -2, 31], [-52, 30, 26], [54, 32, 25]];
const sdCloud = (x: number, y: number) => {
  const k = 8, qx = Math.abs(x) - 36, qy = Math.abs(y - 18) - 6;
  let d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - 20;
  for (const [cx, cy, r] of LOBES) { const e = Math.hypot(x - cx, y - cy) - r, h = Math.max(0, Math.min(1, 0.5 + (e - d) / (2 * k))); d = e * (1 - h) + d * h - k * h * (1 - h); }
  return d;
};
function cloudPts(): P2[] {
  const C: P2 = [0, 8], out: P2[] = [];
  for (let j = 0; j < 240; j++) {
    const a = (j / 240) * 2 * Math.PI, ux = Math.cos(a), uy = Math.sin(a); let lo = 0, hi = 220;
    for (let s = 0; s < 26; s++) { const m = (lo + hi) / 2; if (sdCloud(C[0] + ux * m, C[1] + uy * m) < 0) lo = m; else hi = m; }
    out.push([C[0] + ux * lo, C[1] + uy * lo]);
  }
  return out;
}
const CPTS = cloudPts(), CLOUD_D = poly(CPTS);
/** A bump's own shade: a crescent along its lower right, inside it. */
function crescent(cx: number, cy: number, r: number, k = 0.3): string {
  const P: P2[] = []; for (let a = -10; a <= 150; a += 8) { const q = (a * Math.PI) / 180; P.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]); }
  for (let a = 150; a >= -10; a -= 8) { const q = (a * Math.PI) / 180; P.push([cx - r * k * 0.7 + Math.cos(q) * r * 0.94, cy - r * k + Math.sin(q) * r * 0.94]); }
  return poly(soften(P, 4));
}
/** Its tail: one wisp from its right side, curling up at the end. */
const TAIL: P2[] = soften([[70, 44], [92, 56], [112, 52], [124, 36], [120, 20], [108, 16], [102, 24]], 8);
const TAIL_D = rope(TAIL, TAIL.map((_, i) => { const t = i / (TAIL.length - 1); return Math.max(1.4, 9 * (1 - t) ** 1.3 + 2 * Math.sin(t * Math.PI)); }), true);
/** Its paws: two stubby ones over the brim of his hood, each with two little toe lines. */
const PAWS: [number, number][] = [[-30, 52], [30, 54]];
const pawD = ([x, y]: [number, number]) => { const P: P2[] = [];
  for (let a = 200; a <= 340; a += 10) { const q = (a * Math.PI) / 180; P.push([x + Math.cos(q) * 17, y - 2 + Math.sin(q) * 14]); }
  for (const [tx, ty] of [[11, 10], [0, 13], [-11, 10]]) for (let a = -30; a <= 210; a += 30) { const q = (a * Math.PI) / 180; P.push([x + tx + Math.cos(q) * 6.4, y + ty - 2 + Math.sin(q) * 6.4]); }
  return poly(soften(P.filter((_, i) => i < 15 || true), 3)); };

function cloudArt(t: Tone): string {
  // (where it sits, his hood gives under it: a soft dent of shadow just below its belly)
  const dent = fill(poly(soften([[-54, 40], [0, 56], [54, 42], [50, 56], [0, 70], [-50, 54]], 6)), COAT.ink!, ' fill-opacity=".45"');
  const tail = mass([TAIL_D], t, { dx: -3, dy: -4, hi: 2 });
  const bumps = ['M-74,-12Q-70,-26 -58,-32', 'M62,-36Q72,-28 74,-14', 'M12,-74Q24,-80 36,-74'].map((d) => `<path d="${d}" fill="none" stroke="${t.sh}" stroke-width="3" stroke-linecap="round" stroke-opacity=".55"/>`).join('');
  return dent + tail + mass([CLOUD_D], t, { dx: -14, dy: -16, hi: 3.4, glow: [-36, -56, 60], over: bumps });
}
function pawArt(t: Tone): string {
  return PAWS.map((p) => mass([pawD(p)], t, { dx: -4, dy: -5, hi: 2 }) + [-5.5, 5.5].map((d) => `<path d="M${n(p[0] + d)},${n(p[1] + 3)}l0,6" stroke="${t.sh}" stroke-width="2.2" stroke-linecap="round" stroke-opacity=".7"/>`).join('')).join('');
}
/** Its face, one for each mood: 0 sulking (low heavy lids, a pout), 1 surprised (round, wide, a little o), 2 hugging (shut,
 *  happy). Small and simple, high on its front, never as big as his. */
function cloudFace(kind: number, t: Tone): string {
  const K = 1.8, ink = INK, g = (inner: string) => `<g transform="translate(0 6) scale(${K})">${inner}</g>`;
  const E: P2[] = [[-13, -6], [13, -6]], blush = (x: number, y: number) => fill(poly(oval(x, y, 5.5, 3.2, 24)), kind === 0 ? '#7484AC' : '#FFAFC0', ' fill-opacity=".6"');
  let s = '';
  if (kind === 0) {
    // (sulking: heavy flat lids over white eyes looking away and down, a pout pushed to one side, that cheek puffed)
    const lid = (x: number, y: number, cut: number) => { const P: P2[] = []; for (let j = 0; j <= 28; j++) { const q = Math.PI + (j / 28) * Math.PI, py = y + Math.sin(q) * 5.6; P.push([x + Math.cos(q) * 6.2, Math.min(py, cut)]); } return poly(P); };
    for (const [x, y] of E) { const cut = y - 0.6 + (x < 0 ? -0.5 : 0.5); s += fill(poly(oval(x, y, 6.2, 5.6, 28)), '#FFFFFF') + fill(poly(oval(x + 1.8, y + 1.8, 3.4, 3.6, 20)), ink) + fill(poly(oval(x + 0.9, y + 0.8, 1, 1, 10)), '#FFFFFF')
      + fill(lid(x, y, cut), t.c) + fill(lid(x, y, cut), t.sh!, ' fill-opacity=".3"') + `<path d="M${n(x - 7)},${n(cut - 0.5)}L${n(x + 7)},${n(cut + 0.4)}" stroke="${ink}" stroke-width="2.3" stroke-linecap="round"/>`
      + `<ellipse cx="${n(x)}" cy="${n(y)}" rx="6.2" ry="5.6" fill="none" stroke="${ink}" stroke-width="1.1" stroke-opacity=".45"/>`; }
    // (the pout, pushed to its right, that cheek blown round)
    s += fill(poly(oval(13, 9, 7.6, 6.4, 28)), t.c) + `<path d="M7,13.6Q13,17 20.6,11.6" fill="none" stroke="${t.sh}" stroke-width="1.5" stroke-linecap="round" stroke-opacity=".8"/>` + fill(poly(oval(11, 6.4, 2.4, 1.4, 12)), '#FFFFFF', ' fill-opacity=".55"') + blush(15, 9) + blush(-16, 4);
    s += fill('M2.4,11.6Q5.6,8 9,10.8Q8.6,14.2 5.4,14.4Q2.6,14.2 2.4,11.6Z', '#3B2A3A') + `<path d="M2.4,11.6Q5.6,8 9,10.8" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>`;
  } else if (kind === 1) {
    for (const [x, y] of E) s += fill(poly(oval(x, y - 1, 6.4, 7.4, 28)), '#FFFFFF') + `<ellipse cx="${x}" cy="${y - 1}" rx="6.4" ry="7.4" fill="none" stroke="${ink}" stroke-width="1.2" stroke-opacity=".5"/>` + fill(poly(oval(x, y - 1.6, 3.4, 4, 20)), ink) + fill(poly(oval(x - 1.2, y - 3, 1.2, 1.3, 10)), '#FFFFFF');
    s += fill(poly(oval(0, 9, 3, 3.6, 20)), ink) + blush(-17, 4) + blush(17, 4);
  } else {
    for (const [x, y] of E) s += `<path d="M${n(x - 5.5)},${n(y + 1)}Q${n(x)},${n(y - 5)} ${n(x + 5.5)},${n(y + 1)}" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>`;
    s += `<path d="M-5,6Q0,12 5,6" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>` + blush(-17, 4) + blush(17, 4);
  }
  return g(s);
}
function dropArt(x: number, y: number, k = 1): string {
  const d = `M${n(x)},${n(y - 9 * k)}C${n(x + 2 * k)},${n(y - 4 * k)} ${n(x + 6 * k)},${n(y)} ${n(x + 6 * k)},${n(y + 4 * k)}A${n(6 * k)},${n(6 * k)} 0 0 1 ${n(x - 6 * k)},${n(y + 4 * k)}C${n(x - 6 * k)},${n(y)} ${n(x - 2 * k)},${n(y - 4 * k)} ${n(x)},${n(y - 9 * k)}Z`;
  return mass([d], DROP, { dx: -2 * k, dy: -2 * k }) + fill(poly(oval(x - 2 * k, y + 2 * k, 1.3 * k, 2.4 * k, 12)), '#FFFFFF', ' fill-opacity=".85"');
}
const streak = (x: number, y: number, l: number) => `<path d="M${n(x)},${n(y)}L${n(x - l * 0.12)},${n(y + l)}" stroke="${DROP.c}" stroke-width="3.2" stroke-linecap="round"/>`;
function splashArt(x: number, y: number, k = 1): string {
  const L = (a: number, l: number) => { const r = (a * Math.PI) / 180; return `<path d="M${n(x + Math.cos(r) * 4 * k)},${n(y - Math.sin(r) * 3 * k)}L${n(x + Math.cos(r) * l * k)},${n(y - Math.sin(r) * l * 0.8 * k)}" stroke="${DROP.c}" stroke-width="${n(2.6 * k)}" stroke-linecap="round"/>`; };
  return L(30, 10) + L(75, 12) + L(105, 12) + L(150, 10);
}
/** The umbrella: a small red one, six panels, the fist round its shaft at `o`, its top `h` above. */
function umbrella(o: P2, h: number, part: 'shaft' | 'top'): string {
  const [x, y] = o, top = y - h, w = 90, rim = top + 38, P: P2[] = [];
  for (let i = 0; i <= 24; i++) { const a = Math.PI + (i / 24) * Math.PI; P.push([x + Math.cos(a) * w, rim + Math.sin(a) * 38]); }
  // (its lower edge in six soft scallops)
  for (let j = 6; j > 0; j--) { const x0 = x - w + (j / 6) * 2 * w, x1 = x - w + ((j - 1) / 6) * 2 * w; for (let s = 1; s <= 6; s++) { const u = s / 6; P.push([mix(x0, x1, u), rim + 2 - Math.sin(u * Math.PI) * 7]); } }
  const can = poly(P), ribs = [-2, -1, 0, 1, 2].map((j) => { const bx = x + (j / 3) * w; return `M${n(x)},${n(top + 1)}Q${n(x + (j / 3) * w * 0.7)},${n(top + 8)} ${n(bx)},${n(rim + 2 - (Math.abs(j) === 3 ? 0 : 7) * 0 + 4)}`; }).join('');
  const shaft = `<path d="M${n(x)},${n(rim)}L${n(x)},${n(y + 10)}" stroke="#3A2A2A" stroke-width="3.2" stroke-linecap="round"/>`;
  const hook = `<path d="M${n(x)},${n(y + 8)}Q${n(x)},${n(y + 26)} ${n(x + 12)},${n(y + 24)}Q${n(x + 18)},${n(y + 22)} ${n(x + 16)},${n(y + 14)}" fill="none" stroke="${YEL.ink}" stroke-width="7" stroke-linecap="round"/><path d="M${n(x)},${n(y + 8)}Q${n(x)},${n(y + 26)} ${n(x + 12)},${n(y + 24)}Q${n(x + 18)},${n(y + 22)} ${n(x + 16)},${n(y + 14)}" fill="none" stroke="${YEL.c}" stroke-width="4.4" stroke-linecap="round"/>`;
  const tip = mass([poly(oval(x, top - 4, 3.6, 5.4, 16))], YEL, { dx: -1, dy: -1 });
  return part === 'shaft' ? shaft + hook : mass([can], BOOT, { dx: -10, dy: -8, hi: 2.6, glow: [x - 30, top + 6, 40], over: line(ribs, BOOT.sh!, 2.2) }) + tip;
}

// ---------- the scene
const O = 0.6, LOOP = 4;
/** Soaked and sulked on: shoulders up, arms hanging heavy, head a little down, eyes up at it from under the brim. */
const SOAK: Pose = { a0: 112, b0: 168, a1: 68, b1: 12, s0: -8, s1: -8, hp: -6, hr: 5, hy: -4, hh: 3, tall: 0.97, py: 4, bend: 4, bend2: 3, roll: 2, umb: 0, ce: 0, storm: 1, rain: 1 };
/** The umbrella up over it: the near arm straight up, his chin up, a kind smile; the other hand open, the rain on it. */
const UMB: Pose = { u0: 44, f0: 42, u1: 40, f1: 38, a0: 214, b0: 246, w0: 0, a1: 40, b1: 12, s0: -4, s1: 2, hp: 8, hr: -4, hy: 6, hh: -3, tall: 1.02, py: 0, bend: -3, bend2: -3, roll: -1, umb: 1, ce: 1, storm: 1, rain: 1 };
const beats: Move[] = [
  { at: 0, in: 0.001, feel: 'soft', to: SOAK },
  { at: 2.2, in: 0.4, feel: 'pop', to: UMB, lag: leads(0.03, 0, 0.04) },
  { at: 4.0, in: 0.4, feel: 'soft', to: 'rest' }, { at: 4.01, in: 0.4, feel: 'soft', to: SOAK },
];

/** Where things go on him (set once his frame is known). */
const SPOTS = (F: Frame) => {
  const hand = (i: 0 | 1): V3 => { const [, e, w] = F.arms[i], a = Math.atan2(w[1] - e[1], w[0] - e[0]); return [w[0] + Math.cos(a) * 20, w[1] + Math.sin(a) * 20, 0]; };
  return { fist: hand(0), top: F.inHead([0, -96, 0])[0] };
};

export const cloudC: Costume = {
  id: 'cloudC', who: { body: 2, skin: 2, hair: 2, hairC: 0, head: 0, outfit: 0, hold: 0, beard: 0 }, stance: STANCE, heads: [0, 32], swaps: [15], film: { bg: 'F7E7A6', at: [0, -40], high: 560 },
  own(F) {
    const S = SPOTS(F);
    return { cl: { on: 'head', at: S.top }, umbB: { on: 'world', at: S.fist }, pud: { on: 'floor', at: [2, F.ground + 3, 0] as V3 } };
  },
  body(f, F, k) {
    const v = F.view, B = COATL, legs = F.pose.legs, shade = headShade(f, v, F.pose, 2, 10), bodyD = B.outline(v, 48, HEMY), deepB = deepLathe(B, v), S = SPOTS(F), at = (q: string) => F.own[q].at;
    // ---- the boots: tall red rain boots from under the coat to the floor, a darker band round the top, a yellow pull tab
    const mid = (p: P3, q: P3, t: number) => p.map((x, m) => x + (q[m] - x) * t) as P3;
    const boot = (i: 0 | 1): Art => {
      const [, kn, a] = legs[i], T = tube([mid(kn, a, -0.2), mid(kn, a, 0.4), mid(kn, a, 0.95)], [17, 16, 15], v, 8), top = v.at(mid(kn, a, 0.08)), dn = v.at(mid(kn, a, 0.3)), ang = (Math.atan2(dn[1] - top[1], dn[0] - top[0]) * 180) / Math.PI - 90;
      const band = `<g transform="translate(${n(top[0])},${n(top[1])}) rotate(${n(ang)})"><path d="M-18.5,-6Q0,-9 18.5,-6L18,6Q0,9.5 -18,6Z" fill="#A8222A"/><path d="M-18,2Q0,5.5 18,2L18,6Q0,9.5 -18,6Z" fill="${BOOT.sh}" fill-opacity=".5"/><path d="M-18.5,-6Q0,-9 18.5,-6L18,6Q0,9.5 -18,6Z" fill="none" stroke="${BOOT.ink}" stroke-width="2.4" stroke-linejoin="round"/><path d="M${i ? 9 : -14},-8l5,0l0,7l-5,0Z" fill="${YEL.c}" stroke="${YEL.ink}" stroke-width="1.6"/></g>`;
      const svg = `<path d="${T}" fill="${BOOT.ink}" stroke="${BOOT.ink}" stroke-width="5" stroke-linejoin="round"/>` + mass([T], { ...BOOT, ink: undefined } as Tone, { dx: -6, dy: -2, hi: 2.4 }) + band;
      return { name: `boot${i}`, svg, on: (p) => F.leg(i, p[0], p[1]), cell: 7 } as Art;
    };
    const foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, BOOT, '#8E1C1A', { toes: [[0, 16]] }));
    // ---- the coat: storm blue, a yellow lining showing where its fronts part below the last toggle and turned back at the
    //      cuffs; a placket with three yellow toggles, two big pockets with flaps, yellow stitching round the hem
    const pocket = (s: number) => B.patch(soften([[s * 16, 128], [s * 46, 126], [s * 48, 154], [s * 18, 156]].map(([t, y]) => [t, y] as P2), 4), v);
    const flap = (s: number) => B.patch(soften([[s * 14, 122], [s * 48, 120], [s * 47, 131], [s * 32, 134], [s * 15, 132]].map(([t, y]) => [t, y] as P2), 3), v);
    const part = B.patch(soften([[-1.5, 134], [6, 166], [-9, 166]], 3), v);
    const toggles = [74, 96, 118].map((y) => mass([B.patch(soften([[-7, y - 2.6], [7, y - 2.6], [7.5, y + 2.6], [-7.5, y + 2.6]], 2), v)], YEL, { dx: -1, dy: -1.4 }) + line(B.line([[-2, y - 6], [-2, y + 6]], v), COAT.ink!, 1.6)).join('');
    const placket = line(B.line([[-2, 52], [-2, 140]], v), COAT.ink!, 2.2) + line(B.line([[4, 54], [4, 138]], v), COAT.sh!, 1.4);
    const stitch = line(B.ring(() => HEMY - 6, v), YEL.c, 1.6).replace('stroke-width', 'stroke-dasharray="5 4" stroke-width');
    const folds = [[[50, 92], [26, 120], [4, 150]], [[-40, 100], [-22, 130], [-8, 158]], [[60, 134], [40, 150], [24, 162]]].map((P) => B.fold(P as P2[], v, 6));
    const coat = mass([bodyD], COAT, { ...lit(shadeOf(B, v), 'cloth', COAT), cast: [shade, ...folds, ...[1, -1].map((s) => shift(flap(s), 0, 5))], over: fill(part, YEL.c) + fill(shift(part, 1.5, 2), YEL.sh!, ' fill-opacity=".4"') + placket + toggles + stitch
      + [1, -1].map((s) => mass([pocket(s)], COAT, { dx: -3, dy: -3 }) + mass([flap(s)], COAT, { dx: -2, dy: -3 }) + line(B.line([[s * 20, 128], [s * 44, 127]], v), YEL.c, 1.3)).join('') });
    const W: [number, number, number] = [20, 20, 19], cuff = (i: 0 | 1) => clothCuff(k, i, { tone: YEL, trim: COAT.ink!, w: [16, 18.5], long: 10 });
    // ---- the cloud: on its own bone on his head
    const tp = S.top, cl = (svg: string) => `<g transform="translate(${n(tp[0])} ${n(tp[1] - 4)}) scale(${CS})">${svg}</g>`, cbox: [number, number, number, number] = [tp[0] - 160, tp[1] - 140, 330, 260];
    const cpiece = (name: string, svg: string, deep: number, when?: Art['when']): Art => ({ name, svg: cl(svg), on: 'cl', placed: true, cell: 10, deep: () => deep, box: cbox, ...(when ? { when } : {}) });
    // ---- the rain: off both sides of it, past his shoulders to the floor; drips off his brim; splashes on his shoulders
    const rain = (() => {
      const [x0, y0] = tp, g = F.ground; let s = '';
      // (from under its hanging sides straight down onto his shoulders and sleeves, on past him to the floor)
      for (const [dx, dy, l] of [[-62, 70, 26], [-74, 112, 30], [-58, 160, 28], [-80, 204, 30], [-66, 252, 30], [-84, 296, 28], [64, 74, 26], [78, 118, 30], [60, 168, 28], [84, 212, 30], [70, 262, 30], [88, 300, 28]]) if (y0 + dy + l < g - 6) s += streak(x0 + dx, y0 + dy, l);
      s += dropArt(x0 - 90, y0 + 150, 1) + dropArt(x0 + 98, y0 + 246, 1) + dropArt(x0 - 96, y0 + 276, 0.95) + dropArt(x0 + 92, y0 + 150, 0.95);
      // (splashes where it lands on his shoulders; drips off his brim in front of his cheeks)
      s += splashArt(x0 - 66, y0 + 160, 0.9) + splashArt(x0 + 70, y0 + 166, 0.9) + dropArt(x0 - 46, y0 + 136, 0.85) + dropArt(x0 + 48, y0 + 146, 0.75);
      return s;
    })();
    const pudd = (() => { const [x, y] = at('pud'); return fill(poly(oval(x, y, 92, 11, 60)), '#8FCBF2', ' fill-opacity=".9"') + fill(poly(oval(x - 24, y - 2, 30, 3, 30)), '#DDF2FF', ' fill-opacity=".9"') + `<ellipse cx="${n(x + 46)}" cy="${n(y + 1)}" rx="14" ry="3.4" fill="none" stroke="#DDF2FF" stroke-width="2"/>` + splashArt(x - 60, y - 2, 0.9) + splashArt(x + 64, y - 1, 0.9); })();
    const umb = (q: 'shaft' | 'top') => umbrella([S.fist[0], S.fist[1]], 196, q), ub: [number, number, number, number] = [S.fist[0] - 100, S.fist[1] - 215, 200, 250];
    return [
      ...k.floor({ rx: 80 }).slice(0, 1),
      { name: 'puddle', svg: pudd, on: 'pud', placed: true, cell: 20, box: [at('pud')[0] - 110, at('pud')[1] - 30, 220, 44], when: { by: 'rain', is: 1 } },
      boot(F.far), foot(F.far), boot(F.near), foot(F.near),
      { name: 'neck', svg: fill(new Lathe([[40, 19, 19], [60, 21, 20]]).outline(v), '#C27A22'), on: 'neck', cell: 40 },
      { name: 'coat', svg: coat, on: F.robe(0.2), deep: deepB, cell: 8, morph: [k.breath(0.03)] },
      k.arm(1, W, COAT), cuff(1), ...k.hand(1),
      k.arm(0, W, COAT), cuff(0),
      HEAD,
      // (raised, his forearm comes up in front of the hood's edge)
      k.arm(0, W, COAT, { name: 'foreUp', from: 0.55, when: { by: 'umbOn', is: 1 } }), Object.assign(clothCuff(k, 0, { tone: YEL, trim: COAT.ink!, w: [16, 18.5], long: 10, name: 'cuffUp' }), { when: { by: 'umbOn', is: 1 } }) as Piece,
      ...k.hand(0, { part: 'back' }),
      { name: 'umbS', svg: umb('shaft'), on: 'umbB', placed: true, cell: 20, box: ub, when: { by: 'umbOn', is: 1 } },
      ...k.hand(0, { part: 'front' }),
      cpiece('cloudG', cloudArt(CG) + pawArt(CG), 80, { by: 'storm', is: 1 }), cpiece('cloudW', cloudArt(CW) + pawArt(CW), 80, { by: 'storm', is: 0 }),
      ...[0, 1, 2].map((kd) => cpiece(`cface${kd}`, cloudFace(kd, CG), 81, { by: 'ce', is: kd })),
      { name: 'rain', svg: rain, on: 'cl', placed: true, cell: 20, deep: () => 82, box: [tp[0] - 160, tp[1] + 60, 320, F.ground - tp[1] - 40], when: { by: 'rain', is: 1 } },
      { name: 'umb', svg: umb('top'), on: 'umbB', placed: true, cell: 20, deep: () => 83, box: ub, when: { by: 'umbOn', is: 1 } },
    ] as Piece[];
  },
  head(f, v) {
    return HOOD.pieces(f, v, {});
  },
  play: {
    open: O, loop: LOOP, base: { umb: 0, ce: 0, storm: 1, rain: 1 }, beats,
    faces: {
      soak: { xp: 'kind', gaze: [0.1, -0.9], act: { mouth: 'worry', lids: { l: [0.05, 0.5], r: [0.05, 0.5], arch: 0.4 } } },
      kind: { xp: 'happy', gaze: [0.2, -0.95], act: { mouth: 'smile', lids: { l: [0.2, 0.25], r: [0.2, 0.25], arch: 0.8 } } },
    },
    mood: [[0, 'soak'], [2.2, 'kind'], [4.0, 'soak'], [O + LOOP, 'soak']],
    hands: [[[0, 'flat'], [2.2, 'fist'], [4.0, 'flat']], [[0, 'flat'], [2.2, 'flat'], [4.0, 'flat']]],
    own(q: Now) {
      const { P, p, C, F } = q;
      p.umbOn = (C.umb ?? 0) > 0.5 ? 1 : 0; p.ce = Math.round(C.ce ?? 0); p.storm = (C.storm ?? 1) > 0.5 ? 1 : 0; p.rain = (C.rain ?? 1) > 0.5 ? 1 : 0;
      // (the umbrella stands upright in his fist, whatever the arm does)
      const S = SPOTS(F), w = flat(place(P.hand0, F.rests.hand0, S.fist));
      P.umbB = mat(turned(22), w);
      void soft; void inside; void leaf; void View; void shift;
    },
  },
};
