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
import { flat, mix, mul, soft, turned, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { leads } from '../kit/mover';
import { Hood, clothCuff, padFoot } from '../kit/parts';
import { lit, turned as shadeOf } from '../kit/stuff';

const n = (x: number) => Math.round(x * 100) / 100;
const COAT: Tone = { c: '#2F5594', sh: '#141E52', op: 0.55, hi: '#6B93D6', back: '#3D63A6', ink: '#111A45' } as Tone;
const YEL: Tone = { c: '#FFC53D', sh: '#B4501C', op: 0.5, hi: '#FFE68C', ink: '#6A2E0E' } as Tone;
const BOOT: Tone = { c: '#E3443B', sh: '#6E0F1E', op: 0.5, hi: '#FF8C7C', ink: '#4A0A14' } as Tone;
const CW: Tone = { c: '#F6F8FE', sh: '#7486B4', op: 0.4, hi: '#FFFFFF', ink: '#34406A' } as Tone;
const CG: Tone = { c: '#AFC0DE', sh: '#4A5C8E', op: 0.42, hi: '#E4ECFA', ink: '#283357' } as Tone;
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
const LOBES: [number, number, number][] = [[-6, -54, 34], [-40, -36, 27], [30, -42, 30], [-62, -6, 23], [62, -6, 24], [-46, 24, 17], [-17, 32, 16], [14, 33, 17], [44, 25, 16]];
const sdCloud = (x: number, y: number) => {
  const k = 2.5;
  let d = Math.hypot(x / 1.12, y + 4) - 46;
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
const TAIL: P2[] = soften([[44, 22], [62, 40], [86, 54], [110, 52], [124, 36], [120, 20], [108, 16], [102, 24]], 8);
const TAIL_D = rope(TAIL, TAIL.map((_, i) => { const t = i / (TAIL.length - 1); return Math.max(1.6, 13 * (1 - t) ** 1.2 + 2 * Math.sin(t * Math.PI)); }), true);
/** Its paws: two stubby ones over the brim of his hood, each with two little toe lines. */
const PAWS: [number, number][] = [[-30, 52], [30, 54]];
const pawD = ([x, y]: [number, number]) => { const P: P2[] = [];
  for (let a = 200; a <= 340; a += 10) { const q = (a * Math.PI) / 180; P.push([x + Math.cos(q) * 17, y - 2 + Math.sin(q) * 14]); }
  for (const [tx, ty] of [[11, 10], [0, 13], [-11, 10]]) for (let a = -30; a <= 210; a += 30) { const q = (a * Math.PI) / 180; P.push([x + tx + Math.cos(q) * 6.4, y + ty - 2 + Math.sin(q) * 6.4]); }
  return poly(soften(P.filter((_, i) => i < 15 || true), 3)); };

function cloudArt(t: Tone): string {
  // (where it sits, his hood gives under it: a soft dent of shadow just below its belly)
  const dent = fill(poly(soften([[-54, 40], [0, 56], [54, 42], [50, 56], [0, 70], [-50, 54]], 6)), COAT.ink!, ' fill-opacity=".45"');
  const tail = mass([TAIL_D, poly(oval(TAIL[TAIL.length - 1][0] + 1, TAIL[TAIL.length - 1][1] - 2, 8, 8, 24))], t, { dx: -3, dy: -4, hi: 2 });
  const bumps = ['M-58,-24Q-50,-34 -40,-36', 'M50,-26Q58,-22 62,-12', 'M-20,-58Q-8,-66 6,-64'].map((d) => `<path d="${d}" fill="none" stroke="${t.sh}" stroke-width="3" stroke-linecap="round" stroke-opacity=".55"/>`).join('');
  return dent + tail + mass([CLOUD_D], t, { dx: -14, dy: -16, hi: 3.4, glow: [-24, -66, 54], over: bumps });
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
    // (a real sulk: brows pressed down to the middle, eyes away and down, a small mouth pushed out with its corners down, one cheek blown)
    for (const [x, y] of E) { const sd = x < 0 ? 1 : -1; s += fill(poly(oval(x, y, 6, 5.6, 28)), '#FFFFFF') + `<ellipse cx="${n(x)}" cy="${n(y)}" rx="6" ry="5.6" fill="none" stroke="${ink}" stroke-width="1.1" stroke-opacity=".45"/>`
      + fill(poly(oval(x + 3, y + 2.4, 3.1, 3.3, 20)), ink) + fill(poly(oval(x + 2.2, y + 1.4, 0.9, 0.9, 10)), '#FFFFFF') + fill(lid(x, y, y - 0.4), t.c) + `<path d="M${n(x - 6.2)},${n(y - 0.4)}L${n(x + 6.2)},${n(y - 0.4)}" stroke="${ink}" stroke-width="1.8" stroke-linecap="round"/>`
      + (sd > 0 ? fill(`M${x - 7},${y - 9}L${x + 7},${y - 9}L${x + 7},${y - 4.5}L${x - 7},${y - 9}Z`, t.c) + `<path d="M${n(x - 7.5)},${n(y - 8.6)}L${n(x + 7)},${n(y - 4.2)}" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>`
        : `<path d="M${n(x - 6.5)},${n(y - 13.5)}Q${n(x + 1)},${n(y - 12.5)} ${n(x + 7.5)},${n(y - 8.5)}" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>`); }
    s += fill(poly(oval(14, 10, 7.4, 6.4, 28)), t.c) + fill(poly(oval(12, 7.4, 2.4, 1.4, 12)), '#FFFFFF', ' fill-opacity=".6"') + blush(15, 10) + blush(-16, 5);
    s += `<path d="M0.6,14.6Q1.6,12.4 4.6,12.2Q7.6,12.4 8.6,14.6" fill="none" stroke="${ink}" stroke-width="1.9" stroke-linecap="round"/><path d="M2.6,14.2Q4.6,16.8 6.6,14.2" fill="${t.sh}" fill-opacity=".5" stroke="${ink}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  } else if (kind === 3) {
    for (const [x, y] of E) s += fill(poly(oval(x, y, 6, 4.2, 28)), '#FFFFFF') + fill(poly(oval(x + 3, y + 0.4, 2.8, 3, 20)), ink) + `<path d="M${n(x - 7)},${n(y - 4.4)}L${n(x + 7)},${n(y - 3.6)}" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/><path d="M${n(x - 6.4)},${n(y + 4)}L${n(x + 6.4)},${n(y + 3.6)}" stroke="${ink}" stroke-width="1.6" stroke-linecap="round"/>`;
    s += `<path d="M2,11L9,10.4" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>` + blush(-16, 4) + blush(16, 4);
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
  const [x, y] = o, top = y - h, w = 112, rim = top + 40, P: P2[] = [];
  for (let i = 0; i <= 24; i++) { const a = Math.PI + (i / 24) * Math.PI; P.push([x + Math.cos(a) * w, rim + Math.sin(a) * 38]); }
  // (its lower edge in six soft scallops)
  for (let j = 6; j > 0; j--) { const x0 = x - w + (j / 6) * 2 * w, x1 = x - w + ((j - 1) / 6) * 2 * w; for (let s = 1; s <= 6; s++) { const u = s / 6; P.push([mix(x0, x1, u), rim + 2 - Math.sin(u * Math.PI) * 7]); } }
  const can = poly(P), ribs = [-2, -1, 0, 1, 2].map((j) => { const bx = x + (j / 3) * w; return `M${n(x)},${n(top + 1)}Q${n(x + (j / 3) * w * 0.7)},${n(top + 8)} ${n(bx)},${n(rim + 2 - (Math.abs(j) === 3 ? 0 : 7) * 0 + 4)}`; }).join('');
  const shaft = `<path d="M${n(x)},${n(rim)}L${n(x)},${n(y + 10)}" stroke="#3A2A2A" stroke-width="3.2" stroke-linecap="round"/>`;
  const hook = `<path d="M${n(x)},${n(y + 8)}Q${n(x)},${n(y + 26)} ${n(x + 12)},${n(y + 24)}Q${n(x + 18)},${n(y + 22)} ${n(x + 16)},${n(y + 14)}" fill="none" stroke="${YEL.ink}" stroke-width="7" stroke-linecap="round"/><path d="M${n(x)},${n(y + 8)}Q${n(x)},${n(y + 26)} ${n(x + 12)},${n(y + 24)}Q${n(x + 18)},${n(y + 22)} ${n(x + 16)},${n(y + 14)}" fill="none" stroke="${YEL.c}" stroke-width="4.4" stroke-linecap="round"/>`;
  const tip = mass([poly(oval(x, top - 4, 3.6, 5.4, 16))], YEL, { dx: -1, dy: -1 });
  return part === 'shaft' ? shaft + hook : mass([can], BOOT, { dx: -10, dy: -8, hi: 2.6, glow: [x - 30, top + 6, 40], over: line(ribs, BOOT.sh!, 2.2) }) + tip;
}

/** The umbrella furled: hook in his fist, a short bare stick, the red canopy wrapped long and narrow round it with a strap
 *  and a button, the metal tip at the end. Drawn up from the fist (the bone turns it). */
function furled(o: P2): string {
  const [x, y] = o, top = y - 92, b0 = y - 22;
  const body = poly(soften([[x - 2.4, b0], [x - 7, b0 - 10], [x - 9, b0 - 30], [x - 6.5, top + 22], [x - 2, top + 6], [x + 2, top + 6], [x + 6.5, top + 22], [x + 9, b0 - 30], [x + 7, b0 - 10], [x + 2.4, b0]], 3));
  const folds = line(`M${n(x - 3)},${n(b0 - 6)}Q${n(x - 5)},${n(b0 - 34)} ${n(x - 1)},${n(top + 12)}M${n(x + 4)},${n(b0 - 10)}Q${n(x + 5)},${n(b0 - 40)} ${n(x + 2)},${n(top + 16)}`, BOOT.sh!, 1.6);
  const strap = mass([poly(soften([[x - 9.6, b0 - 38], [x + 9.6, b0 - 41], [x + 9.4, b0 - 33], [x - 9.4, b0 - 30]], 2))], YEL, { dx: -1, dy: -1 }) + fill(poly(oval(x + 4, b0 - 35.6, 2.4, 2.4, 12)), YEL.ink!);
  const stick = `<path d="M${n(x)},${n(b0 + 2)}L${n(x)},${n(y + 10)}M${n(x)},${n(top + 8)}L${n(x)},${n(top - 6)}" stroke="#3A2A2A" stroke-width="3.2" stroke-linecap="round"/>`;
  const hook = `<path d="M${n(x)},${n(y + 8)}Q${n(x)},${n(y + 24)} ${n(x + 11)},${n(y + 22)}Q${n(x + 17)},${n(y + 20)} ${n(x + 15)},${n(y + 13)}" fill="none" stroke="${YEL.ink}" stroke-width="7" stroke-linecap="round"/><path d="M${n(x)},${n(y + 8)}Q${n(x)},${n(y + 24)} ${n(x + 11)},${n(y + 22)}Q${n(x + 17)},${n(y + 20)} ${n(x + 15)},${n(y + 13)}" fill="none" stroke="${YEL.c}" stroke-width="4.4" stroke-linecap="round"/>`;
  return stick + hook + mass([body], BOOT, { dx: -3, dy: -2, hi: 2, over: folds }) + strap;
}

// ---------- the scene
// It sulks and rains on him; he droops, gets an idea, pulls out his umbrella and holds it over IT. It gapes, melts white and
// hugs his head (the hood squashed down over his eyes); the last drops make a small rainbow; it spots something and sulks again.
const KO = 3.2, LOOP = 10.4, L = (k: number) => KO + k;
const O = KO;
const CL0 = { storm: 1, rain: 1, umb: 1, uc: 1, ua: -140, ce: 0, sq: 0, lift: 0, tilt: 0, hd: 0, rb: 0, rg: 0, fl: 0, hc: 0, cdx: 0, cdy: 0 };
/** Soaked and sulked on: shoulders up, head a little down, eyes up at it from under the brim; the free hand out, feeling for rain. */
const SOAK: Pose = { a0: 112, b0: 168, a1: 68, b1: 12, s0: -8, s1: -8, hp: -6, hr: 5, hy: -4, hh: 3, tall: 0.97, py: 8, bend: 4, bend2: 3, roll: 2, heel0: 0, heel1: 0, ...CL0, px: 0, y0: 0, y1: 0, x0: 0, x1: 0 };
/** It huffs up and pours: he flinches, shoulders up, one foot up out of the puddle, the free hand up over his eyes. */
const HUFF: Pose = { a0: 128, b0: 150, a1: -50, b1: -124, s0: -16, s1: -16, hp: -12, hr: -4, hy: -6, hh: 5, tall: 0.95, py: -14, bend: 6, bend2: 5, roll: -3, heel1: 34, sq: -0.14, lift: -8, tilt: 5, y1: -16, px: -3, x1: 6 };
/** Drenched: everything sags; the free hand wrings out the other sleeve's cuff. It turns its back on him, tail flicking. */
const DRIP: Pose = { a0: 104, b0: 132, a1: 36, b1: 50, s0: 2, s1: 2, hp: -10, hr: 8, hy: -2, hh: 6, tall: 0.93, py: 22, bend: 7, bend2: 5, roll: 4, heel1: 0, sq: 0.06, lift: 0, tilt: -3, px: 8, y0: -12, x1: 10, fl: 1 };
/** An idea: he sinks, the near hand down at his side on the umbrella, the free hand's finger up, head on one side. */
const IDEA: Pose = { a0: 150, b0: 120, a1: 70, b1: -78, s0: -4, s1: -6, hp: 2, hr: -10, hy: 8, hh: 2, tall: 0.94, py: 32, bend: 8, bend2: 6, roll: -4, heel0: 0, tilt: -8, px: 0, y0: 0, x0: -6, x1: 4 };
/** The umbrella up over it: the near arm up, up on his toes, a kind smile; it turns round to see. */
const UMB: Pose = { u0: 44, f0: 42, u1: 40, f1: 38, a0: 214, b0: 246, w0: 0, a1: 40, b1: 12, s0: -4, s1: 2, hp: 8, hr: -4, hy: 6, hh: -3, tall: 1.03, py: -16, bend: -3, bend2: -3, roll: -1, heel0: 26, heel1: 10, umb: 1, uc: 0, ua: 12, tilt: 0, y0: -18, px: -2, x0: -10, x1: 0, fl: 0, ce: 1 };
/** It gapes: it rises off him a little, stretched tall; he settles, the free hand checks: no rain. */
const GAPE: Pose = { ce: 1, sq: -0.16, lift: -12, tilt: 4, heel0: 0, heel1: 0, tall: 1.01, py: 0, y1: -10, px: -8, y0: 0, x1: -6, a1: 52, b1: -14 };
/** The hug: white, it drops onto him and squeezes, the hood down over his eyes; his knees give; the free hand pats its paw. */
const HUG: Pose = { storm: 0, rain: 0, ce: 2, sq: 0.3, lift: 0, tilt: 0, hd: 1, a1: 10, b1: -70, f1: 38, s1: -12, hp: -4, hr: 8, hy: 0, hh: 6, tall: 0.92, py: 34, bend: 6, bend2: 6, roll: 5, heel1: 30, y1: -18, px: 4, x0: -8, x1: 10 };
/** Rocked in the hug: a step to one side, then the other, the squeeze pulsing. */
const ROCK1: Pose = { sq: 0.36, tilt: -6, roll: -5, px: -10, py: 28, y0: -14, y1: 0, hr: -6, heel0: 24, heel1: 0 };
const ROCK2: Pose = { sq: 0.28, tilt: 6, roll: 7, px: 8, py: 30, y0: 0, y1: -14, hr: 8, heel0: 0, heel1: 24 };
/** Let go: the hood comes up crooked over one eye; it still holds on; colour rises out of the puddle. */
const PEEK: Pose = { hd: 0, hc: 1, sq: 0.1, lift: 4, rb: 0.4, rg: 0.45, a1: 76, b1: 60, f1: 38, s1: -2, hp: 6, hr: -6, hy: 8, hh: -2, tall: 1.0, py: 6, bend: -2, bend2: -2, roll: 2, heel1: 0, heel0: 0, px: 4, y0: 0, y1: 0, tilt: 0 };
/** He pushes the hood straight with the free hand. */
const PUSH: Pose = { hc: 0, a1: -60, b1: -110, hr: 4, hy: 4, py: 0, px: 6, heel1: 14, y1: -10 };
/** The rainbow: big behind them both; he shades his eyes and leans to look, up on his toes. */
const BOW: Pose = { rb: 1, rg: 1, sq: 0.04, lift: 0, tilt: 8, a1: -72, b1: -98, w1: -70, hy: 16, hr: -6, hp: 10, heel0: 14, heel1: 0, roll: -3, px: 12, py: -10, y0: -12, y1: 0, x0: 6 };
/** It spots something: it leans out, narrowing its eyes; the rainbow fades. */
const SPOT: Pose = { ce: 3, tilt: 14, lift: -6, sq: -0.06, hy: 10, heel0: 0, px: 16, py: 12, x1: 6, a1: 72, b1: 40, rb: 0.4 };
/** And sulks again: grey, it puffs up and pours; the umbrella folds; he droops, the free hand out to the rain again. */
const RESULK: Pose = { storm: 1, rain: 1, ce: 0, rb: 0, rg: 0, sq: -0.12, lift: -6, tilt: 4, uc: 1, ua: -60, a1: 70, b1: 20, hp: -4, hr: 6, hy: -4, tall: 0.97, py: 16, heel1: 22, px: 2, y1: -14, x0: 0, x1: 0 };
// ---- the opening: he walks in dry and cheerful, the furled umbrella swinging; a small cloud drifts in behind him, looks for a
//      place, lands on his hood with a plop; his knees give and it starts to rain
const WALK: Pose = { ...SOAK, storm: 0.5, rain: 0, ce: 3, a0: 100, b0: 112, a1: 70, b1: 36, s0: -2, s1: -2, hp: 6, hr: -4, hy: 10, hh: -2, tall: 1.0, py: 0, cdx: 290, cdy: -100, sq: 0, ua: -150 };
const stepW = (at: number, i: 0 | 1, px: number): Move[] => [
  { at, in: 0.16, feel: 'soft', to: { [`y${i}`]: -18, [`heel${i}`]: 26, py: -6, px: px - 30, roll: i ? 4 : -4 } },
  { at: at + 0.16, in: 0.16, feel: 'snap', to: { [`y${i}`]: 0, [`heel${i}`]: 0, py: 4, px } }];
const beats: Move[] = [
  { at: 0, in: 0.001, feel: 'soft', to: { ...WALK, px: -330, x0: 0, x1: 0 } },
  ...stepW(0.0, 0, -260), ...stepW(0.34, 1, -190), ...stepW(0.68, 0, -120), ...stepW(1.02, 1, -50), ...stepW(1.36, 0, 0),
  { at: 0.3, in: 1.3, feel: 'soft', to: { cdx: 140, cdy: -84 } },
  { at: 1.72, in: 0.3, feel: 'soft', to: { hy: -8, hr: 6, py: 0, a1: 76, b1: 40, heel0: 0, heel1: 0 } },
  { at: 1.62, in: 0.4, feel: 'soft', to: { cdx: -70, cdy: -66, tilt: -10 } },
  { at: 2.02, in: 0.26, feel: 'soft', to: { cdx: 0, cdy: -78, tilt: 0, ce: 1 } },
  { at: 2.34, in: 0.12, feel: 'snap', to: { cdy: 0, sq: 0.36, hd: 0.45, py: 30, tall: 0.92, roll: 4, a0: 126, b0: 150, a1: 54, b1: 30, heel0: 14, heel1: 14 }, lag: leads(0, 0.04, 0.06) },
  { at: 2.48, in: 0.3, feel: 'pop', to: { sq: -0.08, hd: 0, py: 14, storm: 1, rain: 1, ce: 0, tall: 0.96, heel0: 0, heel1: 0 } },
  { at: 2.8, in: 0.36, feel: 'soft', to: SOAK },
  // ---- the loop
  { at: L(0.41), in: 0.3, feel: 'pop', to: HUFF, lag: leads(0, 0.04, 0.06) }, { at: L(0.74), in: 0.16, feel: 'soft', to: { y1: 0 } },
  { at: L(1.3), in: 0.45, feel: 'soft', to: DRIP }, { at: L(1.77), in: 0.16, feel: 'soft', to: { y0: 0 } },
  { at: L(2.45), in: 0.35, feel: 'soft', to: IDEA },
  { at: L(3.12), in: 0.28, feel: 'pop', to: UMB, lag: leads(0.03, 0, 0.04) }, { at: L(3.44), in: 0.18, feel: 'soft', to: { y0: 0, py: -4 } },
  { at: L(3.85), in: 0.25, feel: 'pop', to: GAPE }, { at: L(4.11), in: 0.16, feel: 'soft', to: { y1: 0 } },
  { at: L(4.95), in: 0.2, feel: 'pop', to: HUG, lag: leads(0, 0.03, 0.05) },
  { at: L(5.35), in: 0.36, feel: 'soft', to: ROCK1 }, { at: L(5.75), in: 0.36, feel: 'soft', to: ROCK2 },
  { at: L(6.17), in: 0.28, feel: 'pop', to: PEEK },
  { at: L(6.9), in: 0.3, feel: 'soft', to: PUSH }, { at: L(7.2), in: 0.16, feel: 'soft', to: { y1: 0, heel1: 0 } },
  { at: L(7.44), in: 0.5, feel: 'soft', to: BOW }, { at: L(8.0), in: 0.2, feel: 'soft', to: { y0: 0 } },
  { at: L(8.0), in: 0.3, feel: 'soft', to: SPOT },
  { at: L(8.6), in: 0.28, feel: 'pop', to: RESULK }, { at: L(8.91), in: 0.16, feel: 'soft', to: { y1: 0 } },
  { at: L(9.16), in: 0.45, feel: 'soft', to: SOAK },
  { at: L(9.8), in: 0.4, feel: 'soft', to: 'rest' }, { at: L(9.81), in: 0.4, feel: 'soft', to: SOAK },
];
/** Moves a bone in the picture: scaled (sx, sy), turned (deg) about `piv` (where it is now), then shifted. */
function about(M: ArrayLike<number>, piv: V3, sx: number, sy: number, deg: number, dx = 0, dy = 0): Float64Array {
  const c = Math.cos((deg * Math.PI) / 180), si = Math.sin((deg * Math.PI) / 180), D = [c * sx, -si * sy, si * sx, c * sy];
  const R = Array.from(M).slice(0, 9), out = R.slice();
  for (let j = 0; j < 3; j++) { out[j] = D[0] * R[j] + D[1] * R[3 + j]; out[3 + j] = D[2] * R[j] + D[3] * R[3 + j]; }
  const tx = M[9] - piv[0], ty = M[10] - piv[1];
  return mat(out, [piv[0] + D[0] * tx + D[1] * ty + dx, piv[1] + D[2] * tx + D[3] * ty + dy, M[11]]);
}
const mixHex = (a: string, b: string, t: number) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const cloudTone = (k: number): Tone => { const t = k / 4; return { c: mixHex(CW.c, CG.c, t), sh: mixHex(CW.sh!, CG.sh!, t), op: 0.41, hi: mixHex(CW.hi!, CG.hi!, t), ink: mixHex(CW.ink!, CG.ink!, t) } as Tone; };
/** A small rainbow, five soft bands. */
function rainbow(x: number, y: number, r: number): string {
  const w = r * 0.07;
  return ['#F26B6B', '#F7A94B', '#F6E05C', '#7FD69B', '#7FB2EE', '#A98AE6'].map((c, i) => { const R = r - i * w; return `<path d="M${n(x - R)},${n(y)}A${n(R)},${n(R)} 0 0 1 ${n(x + R)},${n(y)}" fill="none" stroke="${c}" stroke-width="${n(w + 0.6)}" stroke-opacity=".88"/>`; }).join('')
    + `<path d="M${n(x - r - w / 2)},${n(y)}A${n(r + w / 2)},${n(r + w / 2)} 0 0 1 ${n(x + r + w / 2)},${n(y)}" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-opacity=".5"/>`;
}
const RB_R = 230;

/** Where things go on him (set once his frame is known). */
const SPOTS = (F: Frame) => {
  const hand = (i: 0 | 1): V3 => { const [, e, w] = F.arms[i], a = Math.atan2(w[1] - e[1], w[0] - e[0]); return [w[0] + Math.cos(a) * 20, w[1] + Math.sin(a) * 20, 0]; };
  return { fist: hand(0), top: F.inHead([0, -96, 0])[0] };
};

export const cloudC: Costume = {
  id: 'cloudC', who: { body: 2, skin: 2, hair: 2, hairC: 0, head: 0, outfit: 0, hold: 0, beard: 0 }, stance: STANCE, heads: [0, 32], swaps: [15], film: { bg: 'F7E7A6', at: [0, -14], high: 560 },
  own(F) {
    const S = SPOTS(F);
    return { cl: { on: 'head', at: S.top }, hoodB: { on: 'head', at: F.inHead([0, 30, 0])[0] }, umbB: { on: 'world', at: S.fist }, canB: { on: 'world', at: [S.fist[0], S.fist[1] - 196, 0] as V3 }, rbB: { on: 'world', at: [2, F.ground + 2, 0] as V3 }, rnB: { on: 'world', at: S.top }, pud: { on: 'floor', at: [2, F.ground + 3, 0] as V3 } };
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
    // (squashed in the hug, the hood creases at both sides)
    const wrinkles = [-1, 1].map((sd) => { const [a, b, c] = F.inHead([sd * 64, -40, 18], [sd * 70, -18, 14], [sd * 66, 6, 12]).map((q) => [q[0], q[1]]);
      return `<path d="M${n(a[0])},${n(a[1])}Q${n(b[0] - sd * 10)},${n(b[1] - 6)} ${n(b[0])},${n(b[1])}M${n(b[0] - sd * 4)},${n(b[1] + 6)}Q${n(c[0] - sd * 12)},${n(c[1])} ${n(c[0])},${n(c[1] + 8)}" fill="none" stroke="${COAT.ink}" stroke-width="2.6" stroke-linecap="round"/>`; }).join('');
    const umb = (q: 'shaft' | 'top') => umbrella([S.fist[0], S.fist[1]], 196, q), ub: [number, number, number, number] = [S.fist[0] - 100, S.fist[1] - 215, 200, 250];
    return [
      ...k.floor({ rx: 80 }).slice(0, 1),
      { name: 'puddle', svg: pudd, on: 'pud', placed: true, cell: 20, box: [at('pud')[0] - 110, at('pud')[1] - 30, 220, 44], when: { by: 'rain', is: 1 } },
      ...[1, 2, 3].map((r) => ({ name: `rb${r}`, svg: `<g opacity="${[0, 0.35, 0.7, 1][r]}">${rainbow(at('rbB')[0], at('rbB')[1], RB_R)}</g>`, on: 'rbB', placed: true, cell: 24, box: [at('rbB')[0] - RB_R - 12, at('rbB')[1] - RB_R - 12, 2 * RB_R + 24, RB_R + 16], when: { by: 'rb', is: r } } as Piece)),
      boot(F.far), foot(F.far), boot(F.near), foot(F.near),
      { name: 'neck', svg: fill(new Lathe([[40, 19, 19], [60, 21, 20]]).outline(v), '#C27A22'), on: 'neck', cell: 40 },
      { name: 'coat', svg: coat, on: F.robe(0.2), deep: deepB, cell: 8, morph: [k.breath(0.03)] },
      k.arm(1, W, COAT), cuff(1),
      k.arm(0, W, COAT), cuff(0),
      HEAD,
      k.arm(1, W, COAT, { name: 'foreUp1', from: 0.55, when: { by: 'up1', is: 1 } }), Object.assign(clothCuff(k, 1, { tone: YEL, trim: COAT.ink!, w: [16, 18.5], long: 10, name: 'cuffUp1' }), { when: { by: 'up1', is: 1 } }) as Piece, ...k.hand(1),
      // (raised, his forearm comes up in front of the hood's edge)
      ...k.hand(0, { part: 'back' }),
      { name: 'umbS', svg: umb('shaft'), on: 'umbB', placed: true, cell: 20, box: ub, when: { by: 'open', is: 1 } },
      { name: 'furl', svg: furled([S.fist[0], S.fist[1]]), on: 'umbB', placed: true, cell: 20, box: [S.fist[0] - 30, S.fist[1] - 110, 60, 140], when: { by: 'open', is: 0 } },
      ...k.hand(0, { part: 'front' }),
      k.arm(0, W, COAT, { name: 'foreUp', from: 0.55, when: { by: 'umbOn', is: 1 } }), Object.assign(clothCuff(k, 0, { tone: YEL, trim: COAT.ink!, w: [16, 18.5], long: 10, name: 'cuffUp' }), { when: { by: 'umbOn', is: 1 } }) as Piece,
      ...[0, 1, 2, 3, 4].map((kd) => cpiece(`cloud${kd}`, cloudArt(cloudTone(kd)) + pawArt(cloudTone(kd)), 80, { by: 'sl', is: kd })),
      ...[0, 1, 2, 3].map((kd) => cpiece(`cface${kd}`, cloudFace(kd, CG), 81, { by: 'ce', is: kd })),
      { name: 'rain', svg: rain, on: 'rnB', placed: true, cell: 20, deep: () => 82, box: [tp[0] - 160, tp[1] + 60, 320, F.ground - tp[1] - 40], when: { by: 'rain', is: 1 } },
      { name: 'umb', svg: umb('top'), on: 'canB', placed: true, cell: 20, deep: () => 83, box: ub, when: { by: 'open', is: 1 } },
      { name: 'wrinkle', svg: wrinkles, on: 'hoodB', placed: true, cell: 20, deep: () => 79.5, box: [tp[0] - 120, tp[1], 240, 200], when: { by: 'hw', is: 1 } },
    ] as Piece[];
  },
  head(f, v) {
    return HOOD.pieces(f, v, {}).map((q) => ((q as { name?: string }).name === 'hood' ? Object.assign({}, q, { on: 'hoodB' }) : q)) as Piece[];
  },
  play: {
    open: O, loop: LOOP, base: { ...CL0 }, beats,
    faces: {
      soak: { xp: 'kind', gaze: [0.1, -0.9], act: { mouth: 'worry', lids: { l: [0.05, 0.5], r: [0.05, 0.5], arch: 0.4 } } },
      flinch: { xp: 'kind', gaze: [-0.2, -0.6], act: { mouth: 'worry', lids: { l: [1, 0.8], r: [0.8, 1], arch: 0 } } },
      think: { xp: 'think', gaze: [-0.6, 0.3], act: { mouth: 'flat' } },
      kind: { xp: 'happy', gaze: [0.2, -0.95], act: { mouth: 'smile', lids: { l: [0.2, 0.25], r: [0.2, 0.25], arch: 0.8 } } },
      wow: { xp: 'kind', gaze: [0, -0.9], act: { mouth: 'gasp', lids: { l: [1, 1], r: [1, 1], arch: 0 } } },
      joy: { xp: 'happy', gaze: [0.9, -0.5], act: { mouth: 'smile' } },
    },
    mood: [[0, 'joy'], [2.34, 'flinch'], [2.8, 'soak'], [L(0.41), 'flinch'], [L(1.3), 'soak'], [L(2.45), 'think'], [L(3.12), 'kind'], [L(4.95), 'wow'], [L(6.17), 'joy'], [L(8.6), 'soak'], [KO + LOOP, 'soak']],
    hands: [[[0, 'fist']], [[0, 'loose'], [2.34, 'open'], [2.8, 'flat'], [L(1.3), 'open'], [L(2.45), 'point'], [L(3.12), 'flat'], [L(4.95), 'flat'], [L(6.17), 'loose'], [L(6.9), 'on'], [L(7.44), 'flat'], [L(8.0), 'loose'], [L(8.6), 'flat']]],
    play({ t, C }) {
      const TAU = Math.PI * 2;
      // (walking in: the furled umbrella and the free arm swing with his steps)
      if (t < 1.75) { C.x0 += C.px ?? 0; C.x1 += C.px ?? 0; }
      if (t < 2.3) C.cdx = (C.cdx ?? 0) - (C.px ?? 0);
      if (t < 1.7) { const w = Math.sin(t * TAU * 1.47) * Math.min(1, (1.7 - t) / 0.3); C.ua += 14 * w; C.a1 -= 12 * w; C.b1 -= 16 * w; }
      // (back turned: its tail flicks, it huffs from side to side)
      if ((C.fl ?? 0) > 0.6) C.tilt += 5 * Math.sin((t - L(1.3)) * TAU * 2.4);
      // (drenched, he shakes the water off his hand)
      if (t > L(1.55) && t < L(2.15)) C.b1 += 16 * Math.sin((t - L(1.55)) * TAU * 4) * Math.min(1, (L(2.15) - t) / 0.15);
      // (in the hug the free hand pats its paw)
      if (t > L(5.15) && t < L(6.15)) C.b1 += 14 * Math.sin((t - L(5.15)) * TAU * 2.5) * Math.min(1, (L(6.15) - t) / 0.2);
    },
    own(q: Now) {
      const { P, p, C, F } = q;
      p.umbOn = (C.umb ?? 0) > 0.5 ? 1 : 0; p.ce = Math.round(C.ce ?? 0); p.sl = Math.max(0, Math.min(4, Math.round((C.storm ?? 1) * 4))); p.rain = (C.rain ?? 1) > 0.5 ? 1 : 0;
      p.rb = Math.max(0, Math.min(3, Math.round((C.rb ?? 0) * 3))); p.open = (C.uc ?? 0) < 0.5 ? 1 : 0; p.hw = (C.hd ?? 0) > 0.4 ? 1 : 0; { const b = (((C.b1 ?? 0) % 360) + 360) % 360; p.up1 = b > 140 && b < 300 && (C.a1 ?? 90) < 40 ? 1 : 0; }
      if ((C.fl ?? 0) > 0.5) p.ce = -1;
      const sq = C.sq ?? 0, hd = C.hd ?? 0, at = (k: string) => F.own[k].at;
      // (the hug squashes his whole head under it, and his hood slides down over his eyes)
      const neck: V3 = [P.hoodB[9], P.hoodB[10], 0];
      void neck;
      P.hoodB = about(P.hoodB, [P.hoodB[9], P.hoodB[10], 0], 1 + hd * 0.12, 1 - hd * 0.16, (C.hc ?? 0) * 24, (C.hc ?? 0) * 8, (C.hc ?? 0) * 16);
      // (the cloud sits on the hood: squashed wide or stretched tall about its seat, lifted, tilted)
      const seat: V3 = [P.cl[9], P.cl[10] + 30, 0];
      const fl = Math.cos(Math.max(0, Math.min(1, C.fl ?? 0)) * Math.PI);
      P.cl = about(P.cl, seat, (1 + sq * 0.7) * (Math.abs(fl) < 0.12 ? 0.12 * Math.sign(fl || 1) : fl), 1 - sq * 0.8, C.tilt ?? 0, C.cdx ?? 0, (C.lift ?? 0) + hd * 70 + (C.cdy ?? 0));
      // (the rain always falls from under the cloud, straight down: it follows the cloud's place only)
      { const top = place(P.cl, at('cl'), at('cl')), g = F.ground, sy = (g - top[1]) / Math.max(1, g - at('cl')[1]);
        P.rnB = mat([1, 0, 0, 0, sy, 0, 0, 0, 1], top); }
      const rg = Math.max(0.001, Math.min(1, C.rg ?? 0)), rbase: V3 = [at('rbB')[0], at('rbB')[1], 0];
      P.rbB = about(P.rbB, rbase, 0.55 + rg * 0.45, rg, 0);
      // (the umbrella stands in his fist; it opens and folds about its tip)
      const S = SPOTS(F), w = flat(place(P.hand0, F.rests.hand0, S.fist)), U = mat(turned(C.ua ?? 12), w);
      P.umbB = U; const uc = Math.max(0, Math.min(1, C.uc ?? 0)), tip = place(U, at('umbB'), at('canB'));
      const f2 = Math.min(1, uc * 2); P.canB = mat(mul(Array.from(U).slice(0, 9), [1 - f2 * 0.8, 0, 0, 0, 1 + f2 * 0.4, 0, 0, 0, 1]), tip);
      void soft; void inside; void leaf; void View; void shift;
    },
  },
};
