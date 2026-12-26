// The astronomer, second look: "The measuring". She wants to measure one star in total silence; every time she tilts the
// brass disc it throws a spot of light from the little lantern on the floor behind her back, and her kitten hunts it like mad.
// She hears something and turns: the kitten sits like a statue. The kitten always acts first.
// Stills first (poses 1, 3, 5): 1 sighting on tiptoe, one eye shut, kitten crouched before the spot; 3 she looks back, strict,
// the kitten bolt upright, fur on end, one paw on the spot; 5 the spot on her own nose, she goes cross-eyed, kitten in the air.
import { Egg, Lathe, curve, fill, inside, leaf, line, mass, oval, poly, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { HEAD_D, headShade } from '../common';
import { COSTUME_KIT } from '../../figure';
import { mat, place, type V3 } from '../../rig/skeleton';
import { HEAD, deepLathe, type Costume, type Move, type Now, type Piece, type Pose } from '../kit/build';
import { grown, soft, turned, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { leads } from '../kit/mover';
import { bareDeep, bareFace, clothCuff, legTube } from '../kit/parts';

const NIGHT: Tone = { c: '#0F5B4C', sh: '#06281F', op: 0.5, hi: '#3A8E92', ink: '#03201A', inkW: 1.5 }, HOODT: Tone = { c: '#14705C', sh: '#0A3A2E', op: 0.5, hi: '#4FA6A6', ink: '#03201A', inkW: 1.5 };
const BRASS: Tone = { c: '#E0A93C', sh: '#7A4A12', op: 0.5, hi: '#FFD777' }, DEEPB = '#A8701E', GOLD = '#FFD25A', STAR = '#FFE68A';
const SOLE: Tone = { c: '#5A2E1A', sh: '#2A1208', op: 0.4 }, TROU: Tone = { c: '#E9D9B8', sh: '#8E6E4E', op: 0.42, hi: '#FFF4DC', ink: '#5E4128', inkW: 1.3 }, BOOT: Tone = { c: '#7A3E22', sh: '#341608', op: 0.45, hi: '#B0704A', ink: '#2A1006', inkW: 1.4 }, PLATE: Tone = { c: '#1A2357', sh: '#070B26', op: 0.4 };
const n = (x: number) => Math.round(x * 100) / 100, SKIN_I = 3, SKIN: Tone = { c: COSTUME_KIT.skin[SKIN_I][0], sh: COSTUME_KIT.skin[SKIN_I][1], op: 0.8 }, RING_HAND: Tone = { c: COSTUME_KIT.skin[SKIN_I][0], sh: '#5E2C12', op: 0.85 };
/** The back of the hood follows the body late (units of `hb`). */
const HOOD_TRAIL = { by: 'hb', d: (_: V3, _x: number, y: number): V3 => [Math.max(0, Math.min(1, (y - 20) / 60)) * -1, 0, 0] };

/** The robe: loose from the shoulders, falling straight and a little wider to a hem on the floor; no waist. */
/** The tall robe for sighting (up on her toes): narrower and longer-looking, the hem lifted a hand's width. */
const ROBE_T = new Lathe([[48.0, 26, 24], [55.7, 41, 36], [66.5, 49, 42], [88.1, 52, 45], [119.0, 56, 48], [149.8, 59, 50], [152.9, 60, 51], [156.0, 57, 49]]);
/** The twisted robe for the look back: feet to the right, shoulders to the left. */
const ROBE_W = new Lathe([[48.0, 26, 24, -6], [55.7, 44, 38, -6], [66.5, 54, 46, -4], [88.1, 58, 50, 1], [119.0, 64, 54, 7], [149.8, 70, 59, 12], [162.9, 75, 62, 14], [166.0, 72, 60, 14]]);
let RIMN = 0;
/** The lantern's warm edge light: an orange stroke inside an outline, strongest at its lower right. */
const warm = (d: string, w = 9, o = 0.95) => { const id = `wr${RIMN++}`;
  return `<defs><clipPath id="c${id}"><path d="${d}"/></clipPath><linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1"><stop offset=".5" stop-color="#FF9A3C" stop-opacity="0"/><stop offset="1" stop-color="#FFAA50" stop-opacity="${o}"/></linearGradient></defs><path d="${d}" clip-path="url(#c${id})" fill="none" stroke="url(#g${id})" stroke-width="${w}"/>`; };
const ROBE = new Lathe([[48.0, 26, 24], [55.7, 44, 38], [66.5, 54, 46], [88.1, 58, 50], [119.0, 64, 54], [149.8, 70, 59], [162.9, 75, 62], [166.0, 72, 60]]);
const HEM = 166, DEG = 14;
/** The hood round her face, under her chin, onto the shoulders. */
const HOOD = new Lathe([[-81, 0, 0], [-80, 11.2, 11.1, 0, -2], [-78, 19.2, 19.0, 0, -2], [-75, 26.8, 26.6, 0, -2], [-71, 34.1, 33.7, 0, -2], [-66, 40.8, 40.4, 0, -2], [-60, 47.0, 46.5, 0, -2], [-53, 52.4, 51.9, 0, -2], [-45, 56.9, 56.4, 0, -2], [-36, 61, 61, 0, -2], [0, 63, 60, 0, -2], [26, 60, 56, 0, -1], [44, 55, 51], [58, 50, 47], [70, 49, 45], [82, 53, 48]]);
const OPEN = oval(2, 4, 47, 47, 80), RIM = OPEN.map(([x, y]) => [(Math.asin(Math.max(-1, Math.min(1, x / HOOD.at(y).a))) * 180) / Math.PI, y] as P2);

/** Still and tall, the weight back a little; the left hand up beside her head with the disc's ring between finger and thumb,
 *  the right laid flat on her chest. */
const STANCE: Stance<SuitPose> = { deg: DEG, pose: {
  still: true, xp: 'happy', post: { hip: -6, chest: 4, hips: 0.04, shoulders: -0.06 },
  arms: [{ s: [-36, 84, 0], e: [-54, 120, 20], h: [-14, 104, 42] }, { s: [36, 84, 0], e: [86, 50, 6], h: [128, -6, 10] }],
  legs: [[[-14, 138, 0], [-14, 168, 6], [-14, 199, 8]], [[14, 138, 0], [16, 168, 4], [18, 199, 4]]], feet: [{ yaw: 10 }, { yaw: 14 }],
  head: { turn: 14, tilt: -6, gaze: [0.4, -0.5] },
} };

/** The raised arm's sleeve: wide, hanging open from the wrist with its gold lining showing, the cloth falling below the
 *  forearm. `lining` = the inside seen in the mouth (behind the hand), else the cloth with its brass hem. */
function sleeveArt(F: Frame, lining: boolean): string {
  const [, e, w] = F.arms[1], L = Math.hypot(w[0] - e[0], w[1] - e[1]), ux = (w[0] - e[0]) / L, uy = (w[1] - e[1]) / L, nx = uy, ny = -ux;
  const at = (l: number, q: number): P2 => [e[0] + ux * l + nx * q, e[1] + uy * l + ny * q], m = at(L - 4, 0);
  // (the mouth: an open oval across the wrist; the lower lip hangs, the cloth drops from it in a soft bag to below the elbow)
  const lipT = at(L - 2, 15), lipB = at(L - 10, -19), bag: P2 = [e[0] - 4, e[1] + 54], back: P2 = [e[0] - 14, e[1] + 18];
  if (lining) return mass([poly(soften([lipT, at(L + 2, 4), at(L - 2, -12), lipB, at(L - 14, -8), at(L - 12, 8)], 4))], { c: '#F2C35A', sh: '#B07A1E', op: 0.5 }, { dx: 2, dy: 2 });
  const cloth = poly(soften([at(-6, 15), at(L * 0.5, 16), lipT, at(L - 5, 4), at(L - 9, -8), lipB, at(L * 0.62, -24), [bag[0] + 12, bag[1] - 6], bag, [bag[0] - 9, bag[1] - 8], back, at(-6, -14)], 7));
  const hem = `M${n(lipT[0])},${n(lipT[1])}Q${n(at(L - 1, -3)[0])},${n(at(L - 1, -3)[1])} ${n(lipB[0])},${n(lipB[1])}`;
  const fold = `M${n(at(L * 0.55, -6)[0])},${n(at(L * 0.55, -6)[1])}Q${n(bag[0] + 2)},${n(bag[1] - 14)} ${n(bag[0] - 2)},${n(bag[1] - 2)}`;
  void m;
  return mass([cloth], NIGHT, { dx: -6, dy: -5, over: warm(cloth, 8) + line(fold, NIGHT.sh, 2.2) + `<path d="M${n(at(L * 0.62, -24)[0])},${n(at(L * 0.62, -24)[1])}Q${n(bag[0] + 16)},${n(bag[1] - 4)} ${n(bag[0])},${n(bag[1])}" fill="none" stroke="#F2C35A" stroke-width="4.5" stroke-linecap="round"/>` + `<path d="${hem}" fill="none" stroke="${BRASS.c}" stroke-width="5" stroke-linecap="round"/>` });
}

/** A reed pen in the hand on her chest, its nib up. */
function penArt(F: Frame, from = -16): string {
  const [, e, w] = F.arms[0], a = Math.atan2(w[1] - e[1], w[0] - e[0]), c: P2 = [w[0] + Math.cos(a) * 20, w[1] + Math.sin(a) * 20], d = -1.15, ux = Math.cos(d), uy = Math.sin(d), nx = -uy, ny = ux;
  const at = (l: number, q: number): P2 => [c[0] + ux * l + nx * q, c[1] + uy * l + ny * q];
  return mass([poly([at(from, -3), at(26, -2.6), at(36, 0), at(26, 2.6), at(from, 3)])], { c: '#B9783A', sh: '#5A3010', op: 0.45, hi: '#E2A562' }, { dx: -1, dy: -1, over: fill(poly([at(30, -1), at(36, 0), at(30, 1)]), '#2A1408') + (from < 14 ? line(`M${n(at(17, -2.8)[0])},${n(at(17, -2.8)[1])}L${n(at(17, 2.8)[0])},${n(at(17, 2.8)[1])}`, '#5A3010', 1.4) : '') });
}

/** P3: the reed pen held out along the forearm, pointing like a teacher's. */
function pointerArt(F: Frame): string {
  const [, e, w] = F.arms[0], a = Math.atan2(w[1] - e[1], w[0] - e[0]), ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux, c: P2 = [w[0] + ux * 8, w[1] + uy * 8];
  const at = (l: number, q: number): P2 => [c[0] + ux * l + nx * q, c[1] + uy * l + ny * q];
  return mass([poly([at(0, -3.4), at(48, -2.8), at(60, 0), at(48, 2.8), at(0, 3.4)])], { c: '#B9783A', sh: '#5A3010', op: 0.45, hi: '#E2A562', ink: '#3A1E08', inkW: 1.2 }, { dx: -1, dy: -1, over: fill(poly([at(52, -1.3), at(60, 0), at(52, 1.3)]), '#2A1408') });
}
/** P5: the pen flying out of her open hand, a turn of the air behind it. */
function flyPen(x: number, y: number): string {
  const P = tilt([[x - 26, y - 3], [x + 18, y - 2.4], [x + 28, y], [x + 18, y + 2.4], [x - 26, y + 3]], x, y, -38);
  return line(`M${x - 34},${y + 30}q-8,-14 4,-24M${x - 22},${y + 34}q-6,-12 6,-20`, '#C9C4F0', 1.6, ' opacity=".6"') + mass([poly(P)], { c: '#B9783A', sh: '#5A3010', op: 0.45, hi: '#E2A562', ink: '#3A1E08', inkW: 1.2 }, { dx: -1, dy: -1 });
}
// ---------- the disc
const R = 58, A = 14, BIG = 3.4;
/** The disc's pieces are drawn BIG times over (sharp when it fills the frame) and carried at 1/BIG. */
const big = (c: P2, svg: string) => `<g transform="translate(${n(c[0])} ${n(c[1])}) scale(${BIG}) translate(${n(-c[0])} ${n(-c[1])})">${svg}</g>`;
const bigBox = (c: P2, x: number, y: number, w: number, h: number): [number, number, number, number] => [c[0] + (x - c[0]) * BIG, c[1] + (y - c[1]) * BIG, w * BIG, h * BIG];
/** Where the ring is (between finger and thumb) and the disc's middle, below it. */
function discAt(F: Frame): { ring: P2; c: P2 } {
  const [, e, w] = F.arms[1], a = Math.atan2(w[1] - e[1], w[0] - e[0]), ring: P2 = [w[0] + Math.cos(a) * 40, w[1] + Math.sin(a) * 40];
  return { ring, c: [ring[0], ring[1] + R + 17] };
}
/** The disc: a brass ring with its scale, the dark plate inside, the lace of the rete over it with star pointers, the sight
 *  hole in the middle; the throne on top and the ring she holds it by. */
function discArt(c: P2): string {
  const [x, y] = c, ring = (r: number) => poly(oval(x, y, r, r, 72)), hole = poly(oval(x, y, A, A, 40).reverse());
  const ticks = Array.from({ length: 36 }, (_, i) => { const a = (i * Math.PI) / 18, r0 = R - 3, r1 = R - (i % 3 ? 7 : 10); return `M${n(x + Math.cos(a) * r0)},${n(y + Math.sin(a) * r0)}L${n(x + Math.cos(a) * r1)},${n(y + Math.sin(a) * r1)}`; }).join('');
  const throne = poly(soften([[x - 15, y - R + 4], [x - 11, y - R - 8], [x - 5, y - R - 12], [x + 5, y - R - 12], [x + 11, y - R - 8], [x + 15, y - R + 4]], 4));
  const loop = `${poly(oval(x, y - R - 17, 7.5, 7.5, 30))}${poly(oval(x, y - R - 17, 4, 4, 24).reverse())}`;
  // (the rete: an off-centre ring, and from it flame-like pointers with a tiny star at each tip)
  const ec = ring(R * 0.52).replace(/(-?\d+\.?\d*),(-?\d+\.?\d*)/g, (_, a, b) => `${n(+a + 5)},${n(+b - 8)}`), ecIn = poly(oval(x + 5, y - 8, R * 0.52 - 3.6, R * 0.52 - 3.6, 60).reverse());
  const ptr = [[-0.9, 0.62], [0.35, 0.74], [2.1, 0.7], [-2.5, 0.6], [1.2, 0.56]].map(([a, k]) => { const tx = x + Math.cos(a) * R * k * 1.12, ty = y + Math.sin(a) * R * k * 1.12, bx = x + Math.cos(a) * R * 0.3, by = y + Math.sin(a) * R * 0.3, nx = -Math.sin(a) * 4, ny = Math.cos(a) * 4;
    return poly(soften([[bx + nx, by + ny], [(bx + tx) / 2 + nx * 0.8, (by + ty) / 2 + ny * 0.8], [tx, ty], [(bx + tx) / 2 - nx * 0.4, (by + ty) / 2 - ny * 0.4], [bx - nx, by - ny]], 3)) + poly(oval(tx, ty, 3.2, 3.2, 14)); }).join('');
  const plate = mass([`${ring(R - 11)}${hole}`], PLATE, { dx: 3, dy: 3, over: `<path d="${ring(R - 24)}" fill="none" stroke="#3B4A92" stroke-width="1.6"/>` });
  const rete = mass([`${ec}${ecIn}`, ptr, `${ring(A + 5)}${poly(oval(x, y, A, A, 40).reverse())}`], { ...BRASS, hi: '#FFE08F' }, { dx: -1.5, dy: -1.5 });
  const mater = mass([`${ring(R)}${poly(oval(x, y, R - 11, R - 11, 72).reverse())}`, throne, loop], BRASS, { dx: -5, dy: -4, over: line(ticks, DEEPB, 1.8) + `<path d="${ring(R - 0.5)}" fill="none" stroke="#FFE7A6" stroke-width="1.4" stroke-opacity=".6"/>` });
  return plate + rete + mater;
}
/** The alidade: a brass bar across the face of the disc with a sight vane at each end, turning about the pin. */
function alidade(c: P2): string {
  const [x, y] = c, bar = poly(soften([[x - R + 6, y - 3], [x - A - 2, y - 2.4], [x - A - 2, y + 2.4], [x - R + 6, y + 3]], 1)) + poly(soften([[x + A + 2, y - 2.4], [x + R - 6, y - 3], [x + R - 6, y + 3], [x + A + 2, y + 2.4]], 1));
  return mass([bar, poly(oval(x - R + 10, y, 3.4, 6, 14)), poly(oval(x + R - 10, y, 3.4, 6, 14))], { ...BRASS, c: '#F0BC52' }, { dx: -1, dy: -1.2 });
}
/** Its lids, for the opening (and a blink): two brass halves over the sight hole that part like an eye. */
const lidArt = (c: P2, up: boolean) => { const [x, y] = c, r = A + 1.5, P = Array.from({ length: 21 }, (_, i): P2 => { const a = Math.PI * (i / 20); return [x + Math.cos(a) * r, y + (up ? -1 : 1) * Math.sin(a) * r]; }); return mass([poly(P)], { ...BRASS, c: '#C98E2C' }, { dx: 0, dy: up ? 2 : -2 }) + line(`M${n(x - r)},${n(y)}H${n(x + r)}`, '#5A3008', 1.6); };
const LIDS = (c: P2, up: boolean) => ({ by: 'eo', d: (_: V3, _x: number, y: number): V3 => [0, up ? (c[1] - (A + 1.5) * BIG - y) : (c[1] + (A + 1.5) * BIG - y), 0] });


// ---------- the set: a small brass lantern on the floor in front of her, the light spot it throws off the disc
const LAMP: P2 = [200, 210];
function lampArt(): string {
  const [x, y] = LAMP, glow = `<defs><radialGradient id="lampG"><stop offset="0" stop-color="#FFD27A" stop-opacity=".55"/><stop offset=".45" stop-color="#FFB45A" stop-opacity=".2"/><stop offset="1" stop-color="#FF9A3C" stop-opacity="0"/></radialGradient><radialGradient id="poolG"><stop offset="0" stop-color="#FFB45A" stop-opacity=".45"/><stop offset="1" stop-color="#FFB45A" stop-opacity="0"/></radialGradient></defs><ellipse cx="${x - 10}" cy="${y}" rx="120" ry="16" fill="url(#poolG)"/><circle cx="${x}" cy="${y - 24}" r="72" fill="url(#lampG)"/>`;
  const base = poly(soften([[x - 15, y], [x - 13, y - 6], [x + 13, y - 6], [x + 15, y]], 2));
  const glass = poly(soften([[x - 11, y - 7], [x - 12, y - 30], [x - 8, y - 38], [x + 8, y - 38], [x + 12, y - 30], [x + 11, y - 7]], 4));
  const cap = poly(soften([[x - 13, y - 37], [x - 6, y - 48], [x + 6, y - 48], [x + 13, y - 37]], 3)), loop = poly(oval(x, y - 53, 5, 5, 20)) + poly(oval(x, y - 53, 2.6, 2.6, 16).reverse());
  const bars = line(`M${x - 4},${y - 8}V${y - 37}M${x + 4},${y - 8}V${y - 37}`, DEEPB, 1.6);
  const flame = fill(poly(soften([[x, y - 31], [x + 4.5, y - 20], [x, y - 13], [x - 4.5, y - 20]], 3)), '#FFF3C4') + fill(poly(oval(x, y - 18, 2.4, 3.6, 12)), '#FFB64A');
  return glow + fill(glass, '#FFE3A0', ' fill-opacity=".9"') + flame + bars + mass([base, cap, loop], BRASS, { dx: -2, dy: -2 }) + line(poly(soften([[x - 11, y - 7], [x - 12, y - 30], [x - 8, y - 38], [x + 8, y - 38], [x + 12, y - 30], [x + 11, y - 7]], 4)), DEEPB, 1.6);
}
/** A soft spot of warm light, centre 0,0 (placed by its own bone). */
const spotArt = (rx: number, ry: number) => `<ellipse cx="0" cy="0" rx="${rx * 1.6}" ry="${ry * 1.6}" fill="#FFE27A" fill-opacity=".45"/><ellipse cx="0" cy="0" rx="${rx}" ry="${ry}" fill="#FFF0B0" fill-opacity=".95"/><ellipse cx="0" cy="0" rx="${rx * 0.5}" ry="${ry * 0.5}" fill="#FFFFFF" fill-opacity=".85"/>`;

// ---------- the kitten: small and slim, sand coloured, dark ear tips, ears too big for it. Faces right; every pose drawn
// where it stands (picture units), the feet on the floor line.
const SAND: Tone = { c: '#E6C38A', sh: '#A8743E', op: 0.55, hi: '#FBE6BC', ink: '#5A3A1E', inkW: 1.2 }, TIP = '#4A2C18', PINK = '#EDA593', EYE = '#2A1A10';
const tilt = (P: P2[], cx: number, cy: number, deg: number): P2[] => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return P.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]); };
/** A big ear: outer triangle with a soft round tip, the dark tip, the pink inside. */
function ear(bx: number, by: number, deg: number, h: number, w: number): string {
  const P = tilt(soften([[bx - w, by], [bx - w * 0.35, by - h * 0.75], [bx, by - h], [bx + w * 0.4, by - h * 0.72], [bx + w, by]], 3), bx, by, deg);
  const tip = tilt(soften([[bx - w * 0.42, by - h * 0.66], [bx, by - h], [bx + w * 0.46, by - h * 0.64], [bx, by - h * 0.74]], 2), bx, by, deg);
  const inn = tilt(soften([[bx - w * 0.55, by - 1], [bx - w * 0.1, by - h * 0.6], [bx + w * 0.5, by - 1]], 3), bx, by, deg);
  return mass([poly(P)], SAND, { dx: -2, dy: -1.5, over: fill(poly(inn), PINK) + fill(poly(tip), TIP) });
}
/** A round eye: dark, big, two catch lights; `look` moves the pupil (x, y), `big` dilated. */
const eyeArt = (x: number, y: number, r: number, look: P2 = [0, 0], big = 1) => fill(poly(oval(x, y, r, r * 1.08, 20)), '#FFFFFF') + fill(poly(oval(x + look[0] * r * 0.3, y + look[1] * r * 0.3, r * 0.78 * big, r * 0.86 * big, 20)), EYE)
  + fill(poly(oval(x + look[0] * r * 0.3 - r * 0.28, y + look[1] * r * 0.3 - r * 0.32, r * 0.26, r * 0.26, 12)), '#FFFFFF') + fill(poly(oval(x + look[0] * r * 0.3 + r * 0.24, y + look[1] * r * 0.3 + r * 0.26, r * 0.12, r * 0.12, 8)), '#FFFFFF');
/** Muzzle: a small pink nose and a w mouth. */
const muzzle = (x: number, y: number, s = 1) => fill(poly(soften([[x - 2.6 * s, y], [x + 2.6 * s, y], [x, y + 2.6 * s]], 1)), PINK) + line(`M${x - 3.4 * s},${y + 4.4 * s}Q${x - 1.6 * s},${y + 6 * s} ${x},${y + 3 * s}Q${x + 1.6 * s},${y + 6 * s} ${x + 3.4 * s},${y + 4.4 * s}`, SAND.ink!, 1.2);
/** A thin tail as a tube along a path, a dark tip. */
function tailArt(P: P2[], w0: number, w1: number, puff = 0): string {
  const L: P2[] = [], R2: P2[] = [];
  P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * (i / (P.length - 1))) * (1 + puff * Math.sin((Math.PI * i) / (P.length - 1))), j = puff && i % 2 ? 1.5 : 1;
    L.push([p[0] - (dy / d) * w * j, p[1] + (dx / d) * w * j]); R2.push([p[0] + (dy / d) * w, p[1] - (dx / d) * w]); });
  const e = P[P.length - 1], tipAt = P[P.length - 3];
  const tip = poly(soften([...L.slice(-3), [e[0] + (e[0] - tipAt[0]) * 0.25, e[1] + (e[1] - tipAt[1]) * 0.25], ...R2.slice(-3).reverse()], 2));
  return mass([poly(soften([...L, [e[0] + (e[0] - tipAt[0]) * 0.25, e[1] + (e[1] - tipAt[1]) * 0.25], ...R2.reverse()], 2))], SAND, { dx: -1.5, dy: -1.5, over: fill(tip, TIP) });
}
/** A leg: a soft tube from a to b ending in a round paw. */
function leg(a: P2, b: P2, w: number, paw = 1.25): P2[] {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, W = w * paw;
  return soften([[a[0] + nx * w, a[1] + ny * w], [b[0] + nx * W, b[1] + ny * W], [b[0] + ux * W, b[1] + uy * W], [b[0] - nx * W, b[1] - ny * W], [a[0] - nx * w, a[1] - ny * w]], 3);
}
/** A bottle-brush tail: a thick tube along a path with fur spikes all round. */
function brushTail(P0: P2[], w: number): string {
  const L: P2[] = [], R2: P2[] = [], P: P2[] = [];
  for (let i = 0; i < P0.length - 1; i++) for (let j = 0; j < 4; j++) { const a = P0[i], b = P0[i + 1], u = j / 4; P.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); }
  P.push(P0[P0.length - 1]);
  P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, k = i % 2 ? 1.5 : 0.85, ww = w * (0.8 + 0.4 * Math.sin((Math.PI * i) / (P.length - 1))) * k;
    L.push([p[0] - (dy / d) * ww, p[1] + (dx / d) * ww]); R2.push([p[0] + (dy / d) * ww, p[1] - (dx / d) * ww]); });
  const e = P[P.length - 1], q = P[P.length - 2], tipE: P2 = [e[0] + (e[0] - q[0]) * 0.6, e[1] + (e[1] - q[1]) * 0.6];
  const tip = poly([...L.slice(-2), tipE, ...R2.slice(-2).reverse()]);
  return mass([poly(soften([...L, tipE, ...R2.reverse()], 2))], SAND, { dx: -2, dy: -2, over: fill(tip, TIP) });
}
/** The kitten's big round head: cheeks, ears, eyes, muzzle. `turn` 1 = facing right, -1 = left; `look` moves the pupils. */
function kitHead(hx: number, hy: number, turn: number, look: P2, r = 18, big = 1, earDeg = 0, mouth = ''): string {
  const head = poly(soften(oval(hx, hy, r, r * 0.88, 28), 3)), cheek = poly(soften([[hx - r * 0.95, hy + r * 0.2], [hx - r * 0.55, hy + r * 0.78], [hx + r * 0.55, hy + r * 0.78], [hx + r * 0.95, hy + r * 0.2]], 4));
  const ex = hx + turn * r * 0.18, es = r * 0.3;
  return ear(hx - r * 0.55, hy - r * 0.5, -18 + earDeg, r * 1.45, r * 0.5) + mass([head, cheek], SAND, { dx: -2, dy: -2 }) + ear(hx + r * 0.55, hy - r * 0.55, 16 + earDeg, r * 1.4, r * 0.5)
    + fill(poly(soften(oval(hx + turn * r * 0.2, hy + r * 0.5, r * 0.42, r * 0.26, 14), 1)), '#F7E1B4')
    + eyeArt(ex - es * 1.25, hy, r * 0.29, look, big) + eyeArt(ex + es * 1.25, hy - 0.5, r * 0.28, look, big) + (mouth.includes('h7') ? fill(poly(soften([[ex - 2.6 * r / 18, hy + r * 0.32], [ex + 2.6 * r / 18, hy + r * 0.32], [ex, hy + r * 0.32 + 2.6 * r / 18]], 1)), PINK) : muzzle(ex, hy + r * 0.32, r / 18)) + mouth;
}
/** Pose 1: crouched to pounce, a small round loaf with its bottom up, front paws flat, big head low, eyes on the spot. */
function kitCrouch(x: number, y: number): string {
  const body = poly(soften([[x - 24, y - 14], [x - 18, y - 27], [x - 4, y - 24], [x + 10, y - 15], [x + 12, y - 4], [x - 4, y - 2], [x - 22, y - 4]], 6));
  const haunch = poly(soften(oval(x - 15, y - 14, 11, 12, 20), 2));
  const farF = poly(leg([x + 2, y - 7], [x + 22, y - 3], 3.6)), nearF = poly(leg([x + 6, y - 6], [x + 28, y - 3], 3.8)), hindP = poly(soften(oval(x - 10, y - 2.5, 7, 3, 12), 1));
  return tailArt([[x - 24, y - 20], [x - 33, y - 30], [x - 36, y - 42], [x - 32, y - 50], [x - 26, y - 52]], 3.6, 3)
    + mass([farF], { ...SAND, c: '#D1A86E' }, { dx: -1, dy: -1 }) + mass([haunch, body, hindP, nearF], SAND, { dx: -3, dy: -3, over: warm(body, 5) })
    + kitHead(x + 22, y - 16, 1, [1, 0.6], 15.5, 1.15, 10)
    + line(`M${x - 34},${y - 30}q-4,4 0,8M${x - 40},${y - 33}q-5,6 0,13`, '#E8C98E', 1.6, ' opacity=".8"');
}
/** Pose 3: bolt upright, every hair on end, a bottle-brush tail, looking innocently away, one paw on the spot. */
function kitSit(x: number, y: number): string {
  const back: P2[] = [[x - 10, y], [x - 18, y - 10], [x - 20, y - 22], [x - 16, y - 34], [x - 6, y - 42]], spikes: P2[] = [];
  back.forEach((p, i) => { if (i) { const q = back[i - 1], m: P2 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; spikes.push([m[0] - 8, m[1] - 2]); } spikes.push(p); });
  const front: P2[] = [[x + 6, y - 44], [x + 13, y - 30], [x + 14, y - 14], [x + 12, y]], fs: P2[] = [];
  front.forEach((p, i) => { if (i) { const q = front[i - 1]; fs.push([(p[0] + q[0]) / 2 + 6, (p[1] + q[1]) / 2]); } fs.push(p); });
  const body = poly([...spikes, ...fs]);
  const farL = poly(leg([x + 4, y - 26], [x + 6, y - 2], 3.6)), paw = poly(leg([x + 10, y - 22], [x + 24, y - 3], 3.8));
  return brushTail([[x - 32, y - 2], [x - 36, y - 18], [x - 37, y - 36], [x - 36, y - 54], [x - 33, y - 68]], 7.5)
    + mass([farL], { ...SAND, c: '#D1A86E' }, { dx: -1, dy: -1 }) + mass([body, paw], SAND, { dx: -3, dy: -3, over: fill(poly(soften([[x - 2, y - 40], [x + 8, y - 38], [x + 10, y - 22], [x + 1, y - 18], [x - 6, y - 28]], 3)), '#F7E1B4') })
    + kitHead(x + 1, y - 56, -1, [-1.5, -1.5], 18, 1, 0, line(`M${x - 6},${y - 44}h7`, SAND.ink!, 1.4) + line(`M${x - 22},${y - 62}l-6,-3M${x + 22},${y - 62}l6,-3M${x - 23},${y - 55}l-6,1M${x + 23},${y - 55}l6,1`, SAND.ink!, 1.3));
}
/** Pose 5: in the air, short and round, all four paws stretched forward to her nose, tail straight back, eyes huge. */
function kitLeap(x: number, y: number): string {
  const T = (P: P2[]) => tilt(P, x, y, -18);
  const body = poly(T(soften([[x - 22, y + 2], [x - 12, y - 11], [x + 8, y - 12], [x + 20, y - 4], [x + 16, y + 8], [x - 6, y + 10], [x - 20, y + 9]], 6)));
  const f1 = poly(T(leg([x + 10, y - 2], [x + 50, y - 10], 4))), f2 = poly(T(leg([x + 6, y], [x + 46, y - 2], 3.8)));
  const h1 = poly(T(leg([x - 10, y + 6], [x + 14, y + 26], 4.4))), h2 = poly(T(leg([x - 14, y + 4], [x + 4, y + 28], 4.2)));
  const H = T([[x + 22, y - 6]])[0];
  return tailArt(T([[x - 20, y + 2], [x - 34, y + 2], [x - 48, y + 2], [x - 62, y + 2], [x - 72, y + 2]]), 3.6, 2.8)
    + mass([f2, h2], { ...SAND, c: '#D1A86E' }, { dx: -1, dy: -1 }) + mass([body, h1, f1], SAND, { dx: -3, dy: -3, over: warm(body, 5) + fill(poly(T(soften([[x - 6, y + 7], [x + 12, y + 5], [x + 14, y + 8], [x - 4, y + 10]], 2))), '#F7E1B4') })
    + kitHead(H[0], H[1], 1, [0.6, -0.2], 16, 1.25, -40, fill(poly(oval(H[0] + 3, H[1] + 9, 2.8, 2.4, 10)), '#B4473A'));
}

/** Pose 2: flying past behind her, stretched long, front paws far forward, hind legs far back, tail streaming. */
function kitFly(x: number, y: number): string {
  const body = poly(soften([[x - 34, y + 2], [x - 20, y - 9], [x + 10, y - 10], [x + 28, y - 4], [x + 30, y + 4], [x + 8, y + 8], [x - 22, y + 8]], 6));
  const f1 = poly(leg([x + 22, y], [x + 58, y - 6], 3.8)), f2 = poly(leg([x + 18, y + 3], [x + 52, y + 4], 3.6));
  const h1 = poly(leg([x - 26, y + 4], [x - 58, y + 10], 4.2)), h2 = poly(leg([x - 22, y + 6], [x - 52, y + 16], 4));
  return tailArt([[x - 32, y], [x - 50, y - 6], [x - 68, y - 8], [x - 86, y - 6], [x - 100, y - 4]], 3.6, 2.8) + line(`M${x - 70},${y + 20}h-26M${x - 60},${y + 28}h-30M${x - 74},${y - 22}h-20`, '#C9C4F0', 1.6, ' opacity=".55"')
    + mass([f2, h2], { ...SAND, c: '#D1A86E' }, { dx: -1, dy: -1 }) + mass([body, h1, f1], SAND, { dx: -3, dy: -3, over: warm(body, 5) })
    + kitHead(x + 36, y - 8, 1, [1, 0.3], 15, 1.2, -60);
}
/** Pose 4: sitting calm, smooth again, its head turned to follow the spot. */
function kitWatch(x: number, y: number): string {
  const body = poly(soften([[x - 10, y], [x - 18, y - 12], [x - 18, y - 28], [x - 10, y - 42], [x + 6, y - 44], [x + 13, y - 30], [x + 14, y - 14], [x + 12, y]], 6));
  const farL = poly(leg([x + 4, y - 26], [x + 6, y - 2], 3.6)), nearL = poly(leg([x + 10, y - 24], [x + 12, y - 2], 3.8));
  return tailArt([[x - 12, y - 2], [x - 26, y - 2], [x - 36, y - 6], [x - 40, y - 16], [x - 36, y - 26]], 4, 3.4)
    + mass([farL], { ...SAND, c: '#D1A86E' }, { dx: -1, dy: -1 }) + mass([body, nearL], SAND, { dx: -3, dy: -3, over: fill(poly(soften([[x - 2, y - 40], [x + 8, y - 38], [x + 10, y - 22], [x + 1, y - 18], [x - 6, y - 28]], 3)), '#F7E1B4') + warm(body, 6) })
    + `<g transform="rotate(14 ${x + 2} ${y - 56})">${kitHead(x + 2, y - 56, 1, [1.2, 0.9], 18, 1.1, 0)}</g>`;
}
/** The faint ray thrown by the disc: a thin warm wedge from its face to the spot. */
const ray = (a: P2, b: P2) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d;
  return `<path d="M${n(a[0] + nx * 10)},${n(a[1] + ny * 10)}L${n(b[0] + nx * 3)},${n(b[1] + ny * 3)}L${n(b[0] - nx * 3)},${n(b[1] - ny * 3)}L${n(a[0] - nx * 10)},${n(a[1] - ny * 10)}Z" fill="#FFE9A0" opacity=".2"/><path d="M${n(a[0])},${n(a[1])}L${n(b[0])},${n(b[1])}" stroke="#FFF1BE" stroke-width="1.6" opacity=".55"/>`; };
const SPOTS: V3[] = [[0, 0, 0], [-150, 208, 0], [70, 210, 0], [-148, 208, 0], [-132, 208, 0], [0, 0, 0]];
const RAYS: [P2, P2][] = [[[121, 20], [-150, 207]], [[110, 30], [70, 209]], [[87, 148], [-148, 207]], [[115, 25], [-132, 207]], [[196, 32], [64, 34]]];
/** The kitten drawn 1.3 times bigger about its own point. */
/** Pose 4's body without its head (the head turns on its own bone). */
function kitWatchBody(x: number, y: number): string {
  const body = poly(soften([[x - 10, y], [x - 18, y - 12], [x - 18, y - 28], [x - 10, y - 42], [x + 6, y - 44], [x + 13, y - 30], [x + 14, y - 14], [x + 12, y]], 6));
  const farL = poly(leg([x + 4, y - 26], [x + 6, y - 2], 3.6)), nearL = poly(leg([x + 10, y - 24], [x + 12, y - 2], 3.8));
  return tailArt([[x - 12, y - 2], [x - 26, y - 2], [x - 36, y - 6], [x - 40, y - 16], [x - 36, y - 26]], 4, 3.4)
    + mass([farL], { ...SAND, c: '#D1A86E' }, { dx: -1, dy: -1 }) + mass([body, nearL], SAND, { dx: -3, dy: -3, over: fill(poly(soften([[x - 2, y - 40], [x + 8, y - 38], [x + 10, y - 22], [x + 1, y - 18], [x - 6, y - 28]], 3)), '#F7E1B4') + warm(body, 6) });
}
/** On her hood: lying like a loaf, paws tucked, head forward, looking down through the disc with her. */
function kitLoaf(): string {
  const body = poly(soften(oval(0, -11, 21, 12, 24), 4)), paw = poly(soften(oval(15, -2, 8, 3.6, 12), 1)), haunch = poly(soften(oval(-12, -9, 10, 9, 16), 2));
  return mass([haunch, body, paw], SAND, { dx: -3, dy: -3, over: warm(body, 5) }) + kitHead(20, -22, 1, [0.9, 0.7], 15, 1, 6);
}
/** The loaf's tail, hanging down the back of the hood from its root at 0,0. */
const loafTail = () => tailArt([[0, 0], [-9, 6], [-14, 16], [-13, 28], [-9, 36]], 3.8, 3.2);
/** A little tuft that pops up on the frozen kitten's tail. */
const tuft = (x: number, y: number) => line(`M${x - 2},${y}q-3,-6 -2,-10M${x + 1},${y}q1,-7 3,-11M${x + 3},${y + 1}q3,-4 6,-6`, SAND.ink!, 1.3);
/** The reed pen alone, centred, for flying. */
const penAir = () => mass([poly([[-24, -3], [16, -2.4], [26, 0], [16, 2.4], [-24, 3]])], { c: '#B9783A', sh: '#5A3010', op: 0.45, hi: '#E2A562', ink: '#3A1E08', inkW: 1.2 }, { dx: -1, dy: -1, over: fill(poly([[20, -1], [26, 0], [20, 1]]), '#2A1408') });
/** Her own brows, drawn where the app's brows sit (so they follow any turn): `mb` per side [up, inner end higher, round]. */
type MB = [number, number, number];
function ownBrows(svg: string, mb?: [MB, MB]): string {
  if (!mb) return svg;
  const found: { d: string; tr: string; cx: number; cy: number; w: number }[] = [], re = /<path d="([^"]*)" fill="#(?:22160F|3A2019)"( transform="[^"]*")?\/>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(svg))) {
    const xs: number[] = [], ys: number[] = [];
    for (const [, c, a] of m[1].matchAll(/([MLQCAZ])([^MLQCAZ]*)/gi)) {
      const v = (a.match(/-?\d*\.?\d+(?:e-?\d+)?/g) ?? []).map(Number), step = { M: 2, L: 2, Q: 4, C: 6, A: 7 }[c.toUpperCase() as 'M'] ?? 0;
      for (let i = step; step && i <= v.length; i += step) { xs.push(v[i - 2]); ys.push(v[i - 1]); }
    }
    if (xs.length) found.push({ d: m[1], tr: m[2] ?? '', cx: (Math.min(...xs) + Math.max(...xs)) / 2, cy: (Math.min(...ys) + Math.max(...ys)) / 2, w: Math.max(...xs) - Math.min(...xs) });
  }
  if (!found.length) return svg;
  const mid = found.reduce((a, q) => a + q.cx, 0) / found.length;
  const pick = [found.filter((q) => q.cx < mid), found.filter((q) => q.cx >= mid)].map((g) => g.sort((a, b) => a.cy - b.cy)[0]).filter((q) => q && q.w > 6);
  const art = new Map(pick.map((q) => {
    const left = q.cx < mid, [up, tl, round] = mb[left ? 0 : 1], s2 = left ? 1 : -1;
    const L = q.w * 0.8, xo = q.cx - (s2 * L) / 2, xi = q.cx + (s2 * L) / 2, yo = q.cy - up + tl * 0.35, yi = q.cy - up - tl * 0.65;
    const top = -(2.2 + round * 3.4), th = 2.6, xm = (xo + xi) / 2, ym = (yo + yi) / 2;
    const d = `M${n(xo)},${n(yo)} Q${n(xm)},${n(ym + top * 2 - th)} ${n(xi)},${n(yi)} Q${n(xm)},${n(ym + top * 2 + th * 0.9)} ${n(xo)},${n(yo)}Z`;
    return [q.d, `<g${q.tr}><path d="${d}" fill="#3A2019" stroke="#3A2019" stroke-width="0.8" stroke-linejoin="round"/></g>`] as const;
  }));
  return svg.replace(re, (all, d: string) => art.get(d) ?? all);
}
/** The ray as a unit: 100 long along x from 0,0, set between disc and spot by its bone. */
const rayUnit = `<path d="M0,-9L100,-2.5L100,2.5L0,9Z" fill="#FFE9A0" opacity=".2"/><path d="M0,0L100,0" stroke="#FFF1BE" stroke-width="1.6" opacity=".55"/>`;
/** A soft poof of air where the kitten lands. */
const poofArt = `<circle cx="-20" cy="-2" r="10" fill="#E9E6FF" opacity=".55"/><circle cx="20" cy="-4" r="9" fill="#E9E6FF" opacity=".5"/><circle cx="0" cy="-12" r="11" fill="#F2F0FF" opacity=".5"/><circle cx="-34" cy="4" r="6" fill="#E9E6FF" opacity=".4"/><circle cx="34" cy="2" r="6" fill="#E9E6FF" opacity=".4"/>`;
/** Her shoes on their tips: heel lifted, toe on the floor (P1, sighting). */
const tipShoe = (x: number) => mass([poly(tilt(soften(oval(x, 204, 11.7, 5.9, 20), 2), x + 10, 208, -28))], SOLE, { dx: -2, dy: -2 });
const KS = 1.3, big2 = (c: P2, svg: string) => `<g transform="translate(${c[0]} ${c[1]}) scale(${KS}) translate(${-c[0]} ${-c[1]})">${svg}</g>`;
/** Running past, stretched (side view, facing right, feet on y 0): head forward, front paws reaching, belly down, hind legs pushing off. */
function kitRunA(): string {
  const body = poly(soften([[-30, -20], [-18, -31], [4, -33], [22, -29], [31, -21], [22, -13], [0, -12], [-22, -13]], 6)), haunch = poly(soften(oval(-20, -21, 11, 10, 18), 2));
  const f1 = poly(leg([20, -19], [52, -9], 3.8)), f2 = poly(leg([16, -17], [46, -4], 3.6)), h1 = poly(leg([-22, -17], [-54, -5], 4.2)), h2 = poly(leg([-18, -15], [-48, -1], 4));
  return tailArt([[-28, -24], [-44, -30], [-58, -34], [-72, -33], [-84, -29]], 3.6, 2.8) + line('M-66,-14h-24M-60,-6h-30M-74,-44h-18', '#C9C4F0', 1.6, ' opacity=".5"')
    + mass([f2, h2], { ...SAND, c: '#D1A86E' }, { dx: -1, dy: -1 }) + mass([haunch, body, h1, f1], SAND, { dx: -3, dy: -3, over: fill(poly(soften([[-14, -14], [14, -14], [16, -11], [-12, -11]], 2)), '#F7E1B4') + warm(body, 5) })
    + kitHead(39, -31, 1, [1, 0.2], 15, 1.12, -24);
}
/** Running past, gathered: a round arched back, all four paws together under the belly. */
function kitRunB(): string {
  const body = poly(soften([[-22, -21], [-12, -34], [8, -36], [22, -29], [25, -20], [12, -14], [-8, -14], [-21, -15]], 6)), haunch = poly(soften(oval(-13, -22, 11, 11, 18), 2));
  const f1 = poly(leg([16, -18], [4, -3], 3.8)), f2 = poly(leg([12, -17], [-2, -5], 3.6)), h1 = poly(leg([-14, -17], [6, -6], 4.2)), h2 = poly(leg([-17, -15], [0, -2], 4));
  return tailArt([[-19, -26], [-33, -33], [-47, -37], [-61, -37], [-72, -33]], 3.6, 2.8) + line('M-60,-14h-24M-54,-6h-28', '#C9C4F0', 1.6, ' opacity=".5"')
    + mass([f2, h2], { ...SAND, c: '#D1A86E' }, { dx: -1, dy: -1 }) + mass([haunch, body, h1, f1], SAND, { dx: -3, dy: -3, over: warm(body, 5) })
    + kitHead(32, -33, 1, [1, 0.3], 15, 1.12, -18);
}
/** The kitten's soft shadow on the floor. */
const kitShadow = '<ellipse cx="0" cy="0" rx="34" ry="5" fill="#15133A" opacity=".45"/>';
/** The loaf on her hood without its head (the head turns on its own bone). */
function kitLoafBody(): string {
  const body = poly(soften(oval(0, -11, 21, 12, 24), 4)), paw = poly(soften(oval(15, -2, 8, 3.6, 12), 1)), haunch = poly(soften(oval(-12, -9, 10, 9, 16), 2));
  return mass([haunch, body, paw], SAND, { dx: -3, dy: -3, over: warm(body, 5) });
}
/** The loaf's head blinking: lids of fur over both eyes, a soft closed line. */
function kitHeadBlink(r: number): string {
  const ex = r * 0.18, es = r * 0.3, L = [ex - es * 1.25, ex + es * 1.25];
  return kitHead(0, 0, 1, [0.9, 0.7], r, 1, 6) + L.map((x) => fill(poly(oval(x, 0, r * 0.36, r * 0.38, 16)), SAND.c) + line(`M${n(x - r * 0.28)},${n(r * 0.04)}Q${n(x)},${n(r * 0.2)} ${n(x + r * 0.28)},${n(r * 0.04)}`, SAND.ink!, 1.4)).join('');
}
/** Her hood pin, hanging from its point on a short gold cord: a small eight-pointed star that swings. */
const pinArt = (x: number, y: number) => { const P: P2[] = []; for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 - Math.PI / 2, r = i % 2 ? 2.6 : 7; P.push([x + Math.cos(a) * r, y + 11 + Math.sin(a) * r]); }
  return line(`M${n(x)},${n(y)}v5`, GOLD, 1.4) + mass([poly(P)], BRASS, { dx: -1, dy: -1 }); };
// ---------- the film: 11 s, quiet, mischief, dead silence
const LOOP = 11;
const Z0: Pose = { y0: 0, y1: 0, a0: 123, b0: 344, u0: 0, w0: 0, heel0: 0, heel1: 0, tall: 1, hp: 0, hr: 0, hy: 0, hh: 0, px: 0, py: 0, roll: 0, twist: 0, bend: 0, rsl: 0, x0: 0, x1: 0, a1: -36, b1: 305, w1: 0 };
/** Sighting on tiptoe, the free hand on her hip like a strict teacher. */
const SIGHT: Pose = { ...Z0, a0: 106, b0: -266, u0: -26, py: -8, heel0: 40, heel1: 4, tall: 1.12, hp: 2, hr: 10, hy: 4, px: 6, roll: 9, twist: 4, x0: -10, x1: 24, a1: -60, b1: 314, w1: 6 };
const STARTLE: Pose = { ...Z0, a0: 168, b0: -132, heel0: 20, y0: -40, x0: -30, x1: -4, py: -12, tall: 1.03, hp: -6, hr: 10, hy: -14, hh: 2, px: -6, roll: -14, twist: -6, bend: -10, rsl: -26, a1: -54, b1: 310, w1: 4 };
const BACK: Pose = { ...Z0, a0: 160, b0: -180, heel0: 0, heel1: 34, x1: 16, tall: 1.0, hp: 2, hr: -8, hy: -50, hh: -2, px: -10, roll: -12, twist: -44, bend: 2, rsl: -16, x0: -8, a1: 60, b1: 340, w1: 10 };
/** The test: the pen raised beside her face like a teacher's finger, wagging along with the spot. */
const SLY: Pose = { ...Z0, a0: 138, b0: -148, heel0: 0, heel1: 30, x0: -40, x1: 22, tall: 1.03, hp: 8, hr: -10, hy: -12, px: 4, roll: 10, twist: -6, rsl: -4, a1: -54, b1: 312, w1: 8 };
const SLYL: Pose = { ...SLY, w0: -24, roll: 2, hr: -22, hy: -4, px: -2 }, SLYR: Pose = { ...SLY, w0: 22, roll: 18, hr: 6, hy: -22, px: 10 };
const NOSE: Pose = { ...Z0, a0: 145, b0: -210, y1: -16, x1: 14, heel0: 10, heel1: 0, tall: 1.02, hp: -16, hr: 8, hy: 2, hh: 4, px: 18, py: 2, roll: 22, twist: 6, bend: -18, rsl: 12, a1: -30, b1: 300, w1: -10 };
const SQUASH: Pose = { ...SIGHT, a0: 145, b0: -210, u0: 0, heel0: 0, heel1: 0, tall: 0.94, hp: 14, py: 8, hh: -6 };
/** Straightening the hood's rim with her free hand, the disc still up. */
const FIX: Pose = { ...SIGHT, a0: 262, b0: -86, u0: 0, heel0: 0, heel1: 0, tall: 1.02, py: 0, hp: 4, hh: -2, roll: -3 };
const BREATH: Pose = { ...SIGHT, tall: 1.135, py: -10, hp: 4 };
/** At rest: the disc held out at shoulder height, clear of her face; flat on her feet, leaning toward it. */
const REST: Pose = { ...SIGHT, a1: -14, b1: 334, w1: 4, heel0: 0, heel1: 18, x0: -6, x1: 32, tall: 1.03, py: 0, hr: 4, hy: 10, roll: 8, px: 8 };
/** The look back, a beat later: she leans further away, the other foot taking her weight. */
const BACK2: Pose = { ...BACK, roll: -18, px: -16, heel1: 10, heel0: 30, x0: -16, hh: -4 };
const NOSE2: Pose = { ...NOSE, roll: 26, bend: -22, px: 22, hh: 6 };
/** The weight on her head: she freezes, stiff, the disc sinking. */
const FREEZE: Pose = { ...REST, a1: 8, b1: 352, a0: 118, b0: -260, tall: 1.0, roll: 0, px: 0, hy: 0, hh: -6, hp: -4, heel0: 0, heel1: 0, x0: 0, x1: 0 };
/** Balancing it: both arms thrown out, one foot up, the trunk tipping one way, then the other. */
const BAL_L: Pose = { ...FREEZE, a0: 158, b0: -200, a1: -46, b1: 304, roll: -24, px: -22, hy: -6, heel1: 40, x1: 26, y1: -44, heel0: 0 };
const BAL_R: Pose = { ...FREEZE, a0: 214, b0: -146, a1: 30, b1: 372, roll: 20, px: 2, hy: 8, heel0: 40, x0: -24, y0: -44, heel1: 0 };
const beats: Move[] = [
  { at: 0, in: 0.001, feel: 'soft', to: { ...REST } },
  { at: 0.55, in: 0.25, feel: 'pop', to: SIGHT },
  { at: 1.27, in: 0.16, feel: 'snap', to: STARTLE },
  { at: 1.9, in: 0.6, feel: 'soft', to: BACK },
  { at: 2.95, in: 0.3, feel: 'soft', to: BACK2 },
  { at: 3.28, in: 0.1, feel: 'snap', to: { w0: 22, roll: -24, px: -22 } },
  { at: 3.42, in: 0.1, feel: 'snap', to: { w0: -18 } },
  { at: 3.56, in: 0.1, feel: 'snap', to: { w0: 20 } },
  { at: 3.7, in: 0.14, feel: 'soft', to: { w0: 0 } },
  { at: 3.95, in: 0.35, feel: 'soft', to: SLY },
  { at: 4.42, in: 0.3, feel: 'soft', to: SLYL },
  { at: 4.75, in: 0.3, feel: 'soft', to: SLYR },
  { at: 5.1, in: 0.3, feel: 'soft', to: SLYL },
  { at: 5.42, in: 0.2, feel: 'soft', to: SLY },
  { at: 5.7, in: 0.22, feel: 'snap', to: NOSE },
  { at: 6.3, in: 0.4, feel: 'soft', to: NOSE2 },
  { at: 6.92, in: 0.1, feel: 'snap', to: SQUASH },
  { at: 7.1, in: 0.4, feel: 'soft', to: SIGHT },
  { at: 7.75, in: 0.12, feel: 'snap', to: FREEZE },
  { at: 8.2, in: 0.3, feel: 'pop', to: BAL_L },
  { at: 8.75, in: 0.3, feel: 'pop', to: BAL_R },
  { at: 9.3, in: 0.3, feel: 'soft', to: BAL_L },
  { at: 10.0, in: 0.6, feel: 'soft', to: REST },
];
const RB = [[48.0, 26], [55.7, 44], [66.5, 54], [88.1, 58], [119.0, 64], [149.8, 70], [162.9, 75], [166.0, 72]], RT = [[48.0, 26], [55.7, 43], [66.5, 51], [88.1, 55], [119.0, 60], [149.8, 65], [152.9, 66], [156.0, 63]];
const RW = [[48.0, -6], [55.7, -6], [66.5, -4], [88.1, 1], [119.0, 7], [149.8, 12], [162.9, 14], [166.0, 14]];
const lerpT = (T: number[][], y: number) => { if (y <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (y <= T[i][0]) { const [y0, v0] = T[i - 1], [y1, v1] = T[i]; return v0 + ((v1 - v0) * (y - y0)) / (y1 - y0); } return T[T.length - 1][1]; };
const hemW = (y: number) => Math.max(0, Math.min(1, (y - 102) / 49));
/** Towards the tall robe (sighting on tiptoe): narrower, the hem lifted. */
const tallD = (p: V3): V3 => { const y = Math.min(p[1], 166), y2 = 48 + ((y - 48) * 108) / 118; return [p[0] * (lerpT(RT, y2) / lerpT(RB, y) - 1), y2 - y, 0]; };
/** Towards the twisted robe (looking back): feet to the right, shoulders left. */
const twistD = (p: V3): V3 => [lerpT(RW, Math.min(p[1], 166)), 0, 0];
const ROBE_MORPH = [
  { by: 'rtu', d: (p: V3): V3 => tallD(p).map((q) => q * (1 - hemW(p[1]))) as V3 }, { by: 'rth', d: (p: V3): V3 => tallD(p).map((q) => q * hemW(p[1])) as V3 },
  { by: 'rwu', d: (p: V3): V3 => twistD(p).map((q) => q * (1 - hemW(p[1]))) as V3 }, { by: 'rwh', d: (p: V3): V3 => twistD(p).map((q) => q * hemW(p[1])) as V3 },
];
const SKIRT = { by: 'rs', d: (_: V3, _x: number, y: number): V3 => [Math.max(0, Math.min(1, (y - 80) / 90)) ** 1.6, 0, 0] };
const mul = (a: ArrayLike<number>, b: ArrayLike<number>) => [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]));
const ease = (u: number) => u * u * (3 - 2 * u);
/** A value through keys [t, v], eased between them. */
const key = (t: number, K: number[][]) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const [t0, v0] = K[i - 1], [t1, v1] = K[i]; return v0 + (v1 - v0) * ease((t - t0) / (t1 - t0)); } return K[K.length - 1][1]; };
/** After each move the hem swings on: [time the move lands, how far]. */
const HEMK = [[0.8, 10], [1.43, 16], [2.5, -12], [3.35, -8], [4.3, 10], [4.72, -6], [5.05, 6], [5.4, -6], [5.92, 12], [6.7, 8], [7.02, -14], [7.5, 8], [7.87, -10], [8.5, -16], [9.05, 18], [9.6, -16], [10.6, 8]];
const SWAY = [[0, 6], [1.22, 6], [1.3, -8], [1.7, -4], [2.4, 4], [4.3, 4], [4.6, 9], [4.95, 0], [5.3, 9], [5.6, 2], [5.75, -14], [7.2, -14], [7.5, 6], [11, 6]];
const SPOTX = [[0, 150], [1.26, 150], [1.28, -186], [2.3, -186], [2.45, -165], [4.4, -165], [4.7, -188], [5.05, -128], [5.4, -188], [5.6, -170]];
const HOME: P2 = [104, 210], CORNER: P2 = [-132, 210], SEAT: P2 = [-196, 210];
let PIN: P2 = [0, 0];
const win = (t: number, a: number, b: number) => (t >= a && t < b ? 1 : 0);

export const astronomerF: Costume = {
  id: 'astronomerF', who: { body: 1, skin: SKIN_I, hair: 0, beard: 0 }, stance: STANCE, heads: [-40, 0, 30], swaps: [-20, 15],
  film: { bg: '5B5496', at: [-14, 52], high: 530 },
  own(F) {
    const D = discAt(F), c: V3 = [D.c[0], D.c[1], 0];
    const w = { on: 'world', at: [0, 0, 0] as V3 };
    PIN = F.inHead(HOOD.pt(-58, -8) as V3)[0] as unknown as P2;
    return { disc: { on: 'hand1', at: c }, alid: { on: 'disc', at: c }, set: w, kit: w, kh: w, kh2: w, kt: w, ksh: w, spot: w, ray: w, pfly: w, poof: w, pinb: { on: 'head', at: [PIN[0], PIN[1], 0] as V3 } };
  },
  body(f, F, k) {
    const v = F.view, B = ROBE, deepB = deepLathe(B, v), shade = headShade(f, v, F.pose, 2, 10), legs = F.pose.legs, D = discAt(F);
    const foot = (i: 0 | 1) => { const a = legs[i][2], yaw = ((i ? 1 : -1) * ((F.pose.feet?.[i].yaw ?? 8) + 26) * Math.PI) / 180, c = Math.cos(yaw), q = Math.sin(yaw), Pp = (x: number, y: number, z: number): P3 => [a[0] + x * c + z * q, y, a[2] + 3 - x * q + z * c], yd = (yaw * 180) / Math.PI;
      return mass([new Egg(Pp(0, 211, 4), [10, 6.5, 8], -4, yd).outline(v)], SOLE, { dx: -2, dy: -2 }) + mass([new Egg(Pp(0, 207, 14), [11.2, 6.5, 17], -4, yd).outline(v)], BOOT, { dx: -2, dy: -2 }) + mass([new Egg(Pp(0, 207, 28), [9.4, 5.2, 10], -4, yd).outline(v)], BOOT, { dx: -1.5, dy: -2 }); };
    // ---- the robe: deep night blue, a scatter of small gold stars, a brass band and a row of stars at the hem
    const star4 = (th: number, y: number, r: number) => { const P: P2[] = []; for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, rr = i % 2 ? r * 0.38 : r; P.push([Math.cos(a) * rr, Math.sin(a) * rr]); } return fill(B.decal(th, y, P, v), GOLD); };
    const dots = [[-50, 92, 4], [-14, 112, 3.2], [28, 98, 3.6], [58, 120, 3], [-34, 134, 3.4], [12, 142, 4.4]];
    const robeOf = (B: Lathe, hem: number, fl: P2[][]) => {
      const d = B.outline(v, 48, hem), st = (th: number, y: number, r: number) => { const P: P2[] = []; for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, rr = i % 2 ? r * 0.38 : r; P.push([Math.cos(a) * rr, Math.sin(a) * rr]); } return fill(B.decal(th, y, P, v), GOLD); };
      const row = Array.from({ length: 18 }, (_, i) => (i * 360) / 18 - 180).map((t) => st(t, hem - 12, 4.2)).join('');
      const band = B.patch([...Array.from({ length: 37 }, (_, q): P2 => [-180 + q * 10, hem - 7]), ...Array.from({ length: 37 }, (_, q): P2 => [180 - q * 10, hem - 0.5])], v);
      return mass([d], NIGHT, { dx: -14, dy: -5, cast: [shade, ...fl.map((p) => B.fold(p, v, B === ROBE_W ? 9 : 5))], over: dots.filter(([, y]) => y < hem - 18).map(([t, y, r]) => st(t, y, r)).join('') + row + mass([band], BRASS, { dx: -1, dy: -1 }) + line(B.ring(() => hem - 18, v), BRASS.c, 2.4) + warm(d, 10) });
    };
    const fold4 = (y1: number) => [[-44, 116, -6], [-10, 120, 3], [24, 118, 5], [58, 114, 8]].map(([t, y0, b]): P2[] => [[t, y0], [t + b * 0.5, (y0 + y1) / 2], [t + b, y1]]);
    const robe = robeOf(B, HEM, [...fold4(HEM), [[-60, 165], [-24, 130], [10, 90]], [[14, 165], [44, 135], [64, 104]]]);
    const cuff = (i: 0 | 1) => clothCuff(k, i, { tone: NIGHT, trim: BRASS.c, w: [13, 25], long: 24, band: { tone: BRASS, w: 13.5, long: 5 } });
    const W: [number, number, number] = [15, 13.5, 12], far = F.far, near = F.near;
    const c = D.c, disc: Piece[] = [{ name: 'disc', svg: big(c, discArt(c) + warm(poly(oval(c[0], c[1], R + 1, R + 1, 60)), 9)), on: 'disc', cell: 30, placed: true, box: bigBox(c, c[0] - R - 4, c[1] - R - 30, 2 * R + 8, 2 * R + 34) }, { name: 'alid', svg: big(c, alidade(c)), on: 'alid', cell: 30, placed: true, box: bigBox(c, c[0] - R, c[1] - 8, 2 * R, 16) },
      { name: 'lidU', svg: big(c, lidArt(c, true)), on: 'lidU', cell: 12, placed: true, morph: [LIDS(c, true)], fade: 'lv', box: bigBox(c, c[0] - A - 4, c[1] - A - 4, 2 * A + 8, A + 6) },
      { name: 'lidL', svg: big(c, lidArt(c, false)), on: 'lidL', cell: 12, placed: true, morph: [LIDS(c, false)], fade: 'lv', box: bigBox(c, c[0] - A - 4, c[1] - 2, 2 * A + 8, A + 6) }];
    const pen = (from: number, name: string): Piece => ({ name, svg: penArt(F, from), on: 'hand0', cell: 30, placed: true, fade: 'pn' });
    const arm = (i: 0 | 1): Piece[] => i === 0 ? [...k.hand(0, { part: 'back' }).map((q) => ({ ...q, fade: 'hv' })), pen(-16, 'pen'), ...k.hand(0, { part: 'front' }).map((q) => ({ ...q, fade: 'hv' })), k.arm(0, W, NIGHT), cuff(0), pen(13, 'nib'), { name: 'pointer', svg: pointerArt(F), on: 'hand0', cell: 30, placed: true, fade: 'pp' }]
      : [{ name: 'lining', svg: sleeveArt(F, true), on: 'fore1', cell: 30, placed: true }, ...k.hand(1, { part: 'back', tone: RING_HAND }), ...k.hand(1, { part: 'front', tone: RING_HAND }), k.arm(1, W, NIGHT), { name: 'sleeve1', svg: sleeveArt(F, false), on: 'fore1', cell: 30, placed: true }];
    const kp = (name: string, svg: string, fade: string, bx: number[], on = 'kit'): Piece => ({ name, svg: big2([0, 0], svg), on, cell: 5, placed: true, fade, box: bx.map((q) => q * KS) as [number, number, number, number] });
    const feet = [far, near].map((i) => ({ ...k.foot(i, foot(i)), fade: 'ft' }));
    // ---- loose cream trousers to the ankle, tucked into short brown boots (the robe ends at the lower shin)
    const LT = legTube([24, 23, 21, 20, 21]), TD = legs.map((q) => tube(LT.pts(q), LT.w, v, 9));
    const shaft = legs.map(([, kn, an]) => tube([[an[0] + (kn[0] - an[0]) * 0.36, an[1] + (kn[1] - an[1]) * 0.36, an[2] + (kn[2] - an[2]) * 0.36], [an[0], an[1] + 4, an[2]]], [11.7, 12.6], v, 6));
    const trou = (i: 0 | 1): Piece[] => [{ name: `trou${i}`, svg: mass([TD[i]], TROU, { dx: -6, dy: -4 }) + mass([shaft[i]], BOOT, { dx: -3, dy: -3 }), on: (p) => F.leg(i, p[0], p[1]), cell: 7 }];
    return [
      { name: 'ground', svg: `<defs><radialGradient id="grG"><stop offset="0" stop-color="#6E66AA" stop-opacity=".9"/><stop offset="1" stop-color="#6E66AA" stop-opacity="0"/></radialGradient></defs><ellipse cx="-10" cy="214" rx="320" ry="30" fill="url(#grG)"/>`, on: 'set', cell: 10, placed: true, box: [-340, 180, 660, 66] },
      ...k.floor({ rx: 74 }),
      { name: 'lamp', svg: lampArt(), on: 'set', cell: 10, placed: true, box: [LAMP[0] - 140, LAMP[1] - 100, 280, 122] },
      { name: 'spotFloor', svg: spotArt(22, 6), on: 'spot', cell: 10, placed: true, fade: 'spf', box: [-40, -14, 80, 28] },
      ...(far === 1 ? arm(1) : []), ...(far === 0 ? arm(0) : []),
      ...trou(far), ...trou(near),
      ...feet,
      { name: 'tip0', svg: tipShoe(-14), on: 'set', cell: 10, placed: true, fade: 'tt', box: [-34, 190, 44, 24] }, { name: 'tip1', svg: tipShoe(22), on: 'set', cell: 10, placed: true, fade: 'tt', box: [2, 190, 44, 24] },
      { name: 'neck', svg: fill(new Lathe([[40, 18, 18], [60, 20, 19]]).outline(v), SKIN.c), on: 'neck', cell: 40 },
      { name: 'robe', svg: robe, on: F.robe(0.25), deep: deepB, cell: 7, morph: [k.breath(0.02), SKIRT, ...ROBE_MORPH] },
      HEAD,
      { name: 'pin', svg: pinArt(PIN[0], PIN[1]), on: 'pinb', cell: 6, placed: true, fade: 'pin', box: [PIN[0] - 10, PIN[1] - 2, 20, 24] },
      { name: 'spotNose', svg: spotArt(6, 5), on: 'spot', cell: 6, placed: true, fade: 'spn', box: [-14, -12, 28, 24] },
      ...(near === 1 ? arm(1) : []), ...(near === 0 ? arm(0) : []),
      ...disc.slice(0, 2),
      { name: 'ray', svg: rayUnit, on: 'ray', cell: 10, placed: true, box: [-2, -12, 104, 24] },
      { name: 'penFly', svg: penAir(), on: 'pfly', cell: 10, placed: true, fade: 'pf', box: [-28, -6, 56, 12] },
      kp('kc', kitCrouch(0, 0), 'kc', [-62, -66, 120, 72]),
      { name: 'ksh', svg: kitShadow, on: 'ksh', cell: 10, placed: true, fade: 'ksh', box: [-40, -8, 80, 16] },
      kp('kfa', kitRunA(), 'kfa', [-96, -56, 160, 62]),
      kp('kfb', kitRunB(), 'kfb', [-84, -58, 134, 64]),
      kp('ks', kitSit(0, 0), 'ks', [-50, -84, 84, 90]),
      kp('ktf', tuft(-38, -74), 'tf', [-46, -88, 16, 16]),
      kp('kw', kitWatchBody(0, 0), 'kw', [-46, -50, 64, 54]),
      kp('kwh', kitHead(0, 0, 1, [1.2, 0.9], 18, 1.1, 0), 'kw0', [-26, -44, 52, 64], 'kh'),
      kp('kwb', kitHead(0, 0, 1, [0.9, -0.7], 18, 1.6, 0), 'kw1', [-26, -44, 52, 64], 'kh'),
      kp('kl', kitLeap(0, 0), 'kl', [-80, -52, 140, 90]),
      kp('ko', kitLoafBody(), 'ko', [-30, -26, 56, 30]),
      kp('koh', kitHead(0, 0, 1, [0.9, 0.7], 15, 1, 6), 'koh', [-24, -38, 48, 56], 'kh2'),
      kp('kob', kitHeadBlink(15), 'kob', [-24, -38, 48, 56], 'kh2'),
      kp('kot', loafTail(), 'ko', [-22, -6, 30, 48], 'kt'),
      { name: 'poof', svg: poofArt, on: 'poof', cell: 8, placed: true, fade: 'pof', box: [-44, -26, 88, 40] },
    ];
  },
  head(f, v) {
    const hole = HOOD.patch(RIM, v), cloth = HOOD.outline(v), shows = v.c > -0.3;
    const under = `<g opacity=".28"><path fill-rule="evenodd" d="M-200,-200H200V200H-200Z${shift(hole, 3, 6)}" fill="#1A1440"/></g>`;
    const folds = [[[-66, -14], [-64, 18], [-48, 44], [-16, 58], [14, 62]], [[64, 26], [48, 44], [26, 54]], [[150, -14], [156, 20], [150, 54]]].map((p) => HOOD.fold(p as P2[], v, 6));
    const edge = HOOD.patch([...RIM, ...RIM.map(([t, y]) => [t * 1.1, y * 1.07 + 1] as P2).reverse()], v);
    const band2 = HOOD.patch([...RIM.map(([t, y]) => [t * 1.2, y * 1.13] as P2), ...RIM.map(([t, y]) => [t * 1.26, y * 1.17] as P2).reverse()], v);
    const _pin = (() => { const p = HOOD.pt(-58, -8), [x, y] = v.at(p), P: P2[] = []; for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 - Math.PI / 2, r = i % 2 ? 2.6 : 7; P.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } return v.z(p) > 0 ? fill(poly(P), GOLD) : ''; })();
    return [
      { name: 'well', svg: fill(curve(RIM.map(([t, y]) => { const p = HOOD.pt(t, y); return [v.x(p), y] as P2; }), true), '#0F4438'), deep: () => 20, on: 'head' },
      { name: 'face', svg: (q) => `<g transform="translate(${n(v.s * 5)} 0)">${inside(HEAD_D, ownBrows(bareFace(f, v, q, under), (q as { mb?: [MB, MB] }).mb))}</g>`, deep: bareDeep(v), on: 'head', cell: 9 },
      { name: 'hood', svg: mass([cloth], HOODT, { dx: -9, dy: -7, cut: shows ? hole : undefined, cast: folds, over: (shows && edge ? mass([edge], BRASS, { dx: -2, dy: -2 }) : '') + (shows && band2 ? fill(band2, GOLD) : '') }), deep: (x: number, y: number) => deepLathe(HOOD, v)(x, Math.max(y, -58)), on: 'head', cell: 9, morph: [HOOD_TRAIL, { by: 'hd', d: (_: V3, _x: number, y: number): V3 => [0, 30 * Math.max(0, Math.min(1, (y + 84) / 36)) * Math.max(0, Math.min(1, (52 - y) / 70)), 0] }] },
    ];
  },
  play: {
    open: 0.01, loop: LOOP, base: { rsl: 0, sway: 0 }, beats, lag: { rsl: 0.08 },
    faces: {
      sight: { xp: 'happy', gaze: [0.75, -0.35], act: { mouth: 'flat', lids: { l: [1, 1], r: [0.1, 0.1], shut: true } } },
      sightw: { xp: 'happy', gaze: [0.75, -0.35], mb: [[1, 1, 0.6], [2, 1, 0.6]], act: { mouth: 'smile', lids: { l: [1, 1], r: [0.1, 0.1], shut: true } } },
      startle: { xp: 'wow', gaze: [-0.7, 0.3], mb: [[7, 1, 0.9], [7, 1, 0.9]], act: { mouth: 'oh', lids: { l: [0, 0], r: [0, 0] } } },
      strict: { xp: 'think', gaze: [-0.9, 0.1], mb: [[-1, -3, 0.2], [-1, -3, 0.2]], act: { mouth: 'flat', lids: { l: [0.35, 0.3], r: [0.35, 0.3] } } },
      sly: { xp: 'proud', gaze: [-0.85, 0.45], mb: [[-2, -3, 0.2], [6, 0, 0.9]], act: { mouth: 'smile', lids: { l: [0, 0], r: [0, 0] } } },
      nose: { xp: 'wow', gaze: [-0.15, 0.85], mb: [[5, 2, 0.8], [5, 2, 0.8]], act: { mouth: 'oh' } },
      shut: { xp: 'wow', gaze: [0, 0], act: { mouth: 'oh', lids: { l: [1, 1], r: [1, 1], shut: true } } },
      warm: { xp: 'kind', gaze: [0.25, -0.2], mb: [[3, 1.5, 0.7], [3, 1.5, 0.7]], act: { mouth: 'smile' } },
      freeze: { xp: 'wow', gaze: [0, -0.7], mb: [[7, 1, 0.9], [7, 1, 0.9]], act: { mouth: 'grit', lids: { l: [0, 0], r: [0, 0] } } },
      wobble: { xp: 'wow', gaze: [-0.4, -0.65], mb: [[5, 2, 0.8], [5, 2, 0.8]], act: { mouth: 'wobble' } },
    } as unknown as NonNullable<Costume['play']>['faces'],
    mood: [[0, 'warm'], [0.5, 'warm/half'], [0.55, 'sight'], [1.31, 'startle'], [2.35, 'strict'], [4.1, 'sly'], [5.85, 'nose'], [6.92, 'shut'], [7.08, 'sightw'], [7.7, 'sightw/half'], [7.75, 'freeze'], [8.2, 'wobble'], [9.95, 'wobble/half'], [10.0, 'warm']],
    hands: [[[0, 'half'], [1.3, 'open'], [1.95, 'fist'], [5.85, 'open'], [7.3, 'loose'], [8.1, 'open'], [10.3, 'half']], [[0, 'fist']]],
    own(q: Now) {
      const { t, C, P, F, p } = q, D = discAt(F), M = P.disc;
      const swd = key(t, SWAY) + (t >= 7.6 && t < 10 ? 3.5 * Math.sin((2 * Math.PI * (t - 7.6)) / 2.4) : 0);
      const sw = (swd * Math.PI) / 180, rc = place(M, F.rests.disc, [D.ring[0], D.ring[1], 0]), mc: V3 = [M[9], M[10], M[11]];
      const rot = mul(mul(Array.from(M).slice(0, 9), turned((sw * 180) / Math.PI)), [1 / BIG, 0, 0, 0, 1 / BIG, 0, 0, 0, 1 / BIG]), pos: V3 = [rc[0] + (mc[0] - rc[0]) * Math.cos(sw) - (mc[1] - rc[1]) * Math.sin(sw), rc[1] + (mc[0] - rc[0]) * Math.sin(sw) + (mc[1] - rc[1]) * Math.cos(sw), mc[2]];
      P.disc = mat(rot, pos); P.alid = mat(mul(rot, turned(30)), pos);
      // ---- the robe: one cloth that changes shape over 6 frames, the hem 3 frames behind the shoulders; it blows after the kitten
      const TALL = [[0, 0], [0.5, 0], [0.75, 1], [1.28, 1], [1.48, 0], [7.1, 0], [7.3, 1], [7.7, 1], [7.9, 0], [11, 0]], TW = [[0, 0], [2.2, 0], [2.4, 1], [3.92, 1], [4.12, 0], [11, 0]];
      p.rtu = key(t, TALL); p.rth = key(t - 0.1, TALL); p.rwu = key(t, TW); p.rwh = key(t - 0.1, TW);
      const ub = t - 1.4, blow = ub > 0 && ub < 2 ? -30 * Math.exp(-ub * 3.2) * Math.cos(2 * Math.PI * ub * 1.3) : 0;
      let hs = 0; for (const [ts, A] of HEMK) { const u = t - ts; if (u > 0 && u < 2.5) hs += A * Math.exp(-u * 2.6) * Math.sin(2 * Math.PI * 1.4 * u); }
      p.rs = Math.max(-30, Math.min(30, ((C.rsl ?? 0) - (C.px ?? 0)) * 1.5 + blow + hs)); p.hb = (p.rs ?? 0) * 0.5;
      const sight = (t >= 0.62 && t < 1.37) || (t >= 7.2 && t < 7.8);
      void sight; p.tt = 0; p.ft = 1; p.hv = 1;
      p.pn = win(t, 3.95, 5.85); p.pp = win(t, 2.3, 3.95); p.pf = win(t, 5.85, 6.9);
      // ---- the hood pushed down over her eyes for 4 frames when the kitten lands
      p.hd = t < 6.92 || t >= 7.12 ? 0 : t < 6.95 ? (t - 6.92) / 0.03 : t < 7.05 ? 1 : 1 - (t - 7.05) / 0.07;
      // ---- the hood pin swings a few times after each stop
      const STOPS = [[1.43, 14], [2.62, -10], [4.32, 6], [5.92, -12], [7.0, 16], [7.86, -8]];
      let pa = 0; for (const [ts, A] of STOPS) { const u = t - ts; if (u > 0 && u < 3) pa += A * Math.exp(-u * 2.4) * Math.sin(2 * Math.PI * 1.5 * u); }
      const PM = P.pinb; P.pinb = mat(mul(Array.from(PM).slice(0, 9), turned(pa)), [PM[9], PM[10], PM[11]]); p.pin = 1;
      // ---- the spot: on the floor, or on her nose
      const head = (xyz: V3) => place(P.head, F.rests.head, F.inHead(xyz)[0]);
      const nose = head([6, 10, 60]), onNose = t >= 5.75 && t < 7.4;
      p.spf = onNose ? 0 : 1; p.spn = onNose ? 1 : 0;
      const sx = key(t, SPOTX), spot: V3 = onNose ? [nose[0], nose[1], 0] : [t >= 7.4 ? 150 : sx, 208, 0];
      P.spot = mat(turned(0), spot);
      const dx = spot[0] - pos[0], dy = spot[1] - pos[1], L = Math.hypot(dx, dy) || 1;
      P.ray = mat([dx / 100, -dy / L, 0, dy / 100, dx / L, 0, 0, 0, 1], [pos[0], pos[1], 0]);
      // ---- the pen tossed from her open hand and caught again, turning
      const hd = P.hand0, hp: P2 = [hd[9], hd[10]], u = Math.max(0, Math.min(1, (t - 5.85) / 1.05));
      P.pfly = mat(turned(u * 540), [hp[0] - 10 * u, hp[1] - 70 * Math.sin(Math.PI * u) - 10, 0]);
      // ---- the kitten
      const hood = head([0, -86, 20]); hood[1] += 6 * p.hd;
      for (const n2 of ['kc', 'kfa', 'kfb', 'ks', 'tf', 'kw', 'kw0', 'kw1', 'kl', 'ko', 'koh', 'kob', 'pof', 'ksh']) p[n2] = 0;
      let x = HOME[0], y = HOME[1], m = 1, deg = 0, shY = 210;
      if (t < 1.3) { p.kc = 1; deg = 3 * Math.sin(t * Math.PI * 6); }
      else if (t < 1.62) { const w = (t - 1.3) / 0.32, v2 = 1 - (1 - w) * (1 - w); m = -1; x = HOME[0] + (CORNER[0] - HOME[0]) * v2; y = 210 - 9 * Math.sin(Math.PI * w); if (Math.floor((t - 1.3) / 0.08) % 2) p.kfb = 1; else p.kfa = 1; p.ksh = 1; }
      else if (t < 2.47) { p.kc = 1; m = -1; x = CORNER[0]; deg = 4 * Math.sin((t - 1.62) * Math.PI * 7); }
      else if (t < 4.05) { p.ks = 1; x = SEAT[0]; p.tf = t >= 3.5 ? 1 : 0; }
      else if (t < 6.5) { p.kw = 1; x = SEAT[0]; p.kw0 = t < 5.75 ? 1 : 0; p.kw1 = 1 - p.kw0; }
      else if (t < 6.92) { p.kl = 1; const v2 = ease((t - 6.5) / 0.42); x = SEAT[0] + (hood[0] - SEAT[0]) * v2; y = 196 + (hood[1] - 196) * v2 - 70 * Math.sin(Math.PI * v2); deg = -10 + 20 * v2; p.ksh = Math.max(0, 1 - v2 * 3); }
      else if (t < 10.0) { p.ko = 1; x = hood[0]; y = hood[1]; p.pof = t < 7.3 ? 1 - (t - 6.92) / 0.38 : 0; const bl = (t >= 8.3 && t < 8.4) || (t >= 9.62 && t < 9.72); p.kob = bl ? 1 : 0; p.koh = 1 - p.kob; }
      else if (t < 10.45) { p.kl = 1; const w = (t - 10.0) / 0.45, v2 = ease(w); x = hood[0] + (HOME[0] - hood[0]) * v2; y = hood[1] + (196 - hood[1]) * v2 - 120 * Math.sin(Math.PI * v2); deg = -20 + 50 * v2; p.ksh = Math.max(0, (w - 0.5) * 2); shY = 210; }
      else { p.kc = 1; deg = 3 * Math.sin(t * Math.PI * 6); }
      // (one squashed or stretched frame at every change, about its feet)
      const SQ = [[1.3, 1.37, 1.24, 0.8], [1.62, 1.7, 1.24, 0.76], [6.5, 6.57, 0.84, 1.22], [6.92, 7.0, 1.24, 0.74], [10.0, 10.07, 0.86, 1.2], [10.45, 10.54, 1.24, 0.76]];
      let ssx = 1, ssy = 1;
      for (const [a, b, X, Y] of SQ) if (t >= a && t < b) { const f2 = 1 - ease((t - a) / (b - a)); ssx = 1 + (X - 1) * f2; ssy = 1 + (Y - 1) * f2; }
      if (t >= 2.47 && t < 2.515) { ssx = 0.82; ssy = 0.78; } else if (t >= 2.515 && t < 2.78) { const f2 = 1 - ease((t - 2.515) / 0.265); ssx = ssy = 1 + 0.16 * f2; }
      P.kit = mat(mul(turned(deg / 2), [m * ssx, 0, 0, 0, ssy, 0, 0, 0, 1]), [x, y, 0]);
      P.ksh = mat([1 - (210 - y) / 80, 0, 0, 0, 1, 0, 0, 0, 1], [x - m * 4, shY, 0]);
      // (the watching head follows the spot, a tenth of a second late)
      const look = Math.max(-16, Math.min(16, (key(t - 0.1, SPOTX) + 160) * 0.45));
      P.kh = mat(turned((t >= 5.75 ? -10 : look) / 2), [SEAT[0] + 2 * KS, 210 - 56 * KS, 0]);
      // (on the hood: the head follows the disc's slow swing, a beat late)
      const lag = key(t - 0.15, SWAY) + (t >= 7.75 && t < 10.15 ? 3.5 * Math.sin((2 * Math.PI * (t - 7.75)) / 2.4) : 0), hl = Math.max(-14, Math.min(14, (lag - 6) * 1.6));
      P.kh2 = mat(turned(hl / 2), [x + 20 * KS * ssx, y - 22 * KS * ssy, 0]);
      // (the tail tip twitches once, a pause, then twice)
      const pulse = (t0: number) => (t >= t0 && t < t0 + 0.22 ? 26 * Math.sin((Math.PI * (t - t0)) / 0.22) : 0);
      const tw = pulse(8.0) + pulse(9.0) + pulse(9.3);
      P.kt = mat(turned(tw / 2), [x - 18 * KS, y - 6 * KS, 0]);
      P.poof = mat(turned(0), [hood[0], hood[1], 0]);
    },
  },
};
