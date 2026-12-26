// The astronomer, second look: "The measuring". She wants to measure one star in total silence; every time she tilts the
// brass disc it throws a spot of light from the little lantern on the floor behind her back, and her kitten hunts it like mad.
// She hears something and turns: the kitten sits like a statue. The kitten always acts first.
// Stills first (poses 1, 3, 5): 1 sighting on tiptoe, one eye shut, kitten crouched before the spot; 3 she looks back, strict,
// the kitten bolt upright, fur on end, one paw on the spot; 5 the spot on her own nose, she goes cross-eyed, kitten in the air.
import { Egg, Lathe, curve, fill, inside, leaf, line, mass, oval, poly, shift, soften, type P2, type P3, type Tone } from '../../costume3d';
import { HEAD_D, headShade } from '../common';
import { COSTUME_KIT } from '../../figure';
import { mat, place, type V3 } from '../../rig/skeleton';
import { HEAD, deepLathe, type Costume, type Move, type Now, type Piece, type Pose } from '../kit/build';
import { grown, soft, turned, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { leads } from '../kit/mover';
import { bareDeep, bareFace, clothCuff } from '../kit/parts';

const NIGHT: Tone = { c: '#0F5B4C', sh: '#06281F', op: 0.5, hi: '#3A8E92', ink: '#03201A', inkW: 1.5 }, HOODT: Tone = { c: '#14705C', sh: '#0A3A2E', op: 0.5, hi: '#4FA6A6', ink: '#03201A', inkW: 1.5 };
const BRASS: Tone = { c: '#E0A93C', sh: '#7A4A12', op: 0.5, hi: '#FFD777' }, DEEPB = '#A8701E', GOLD = '#FFD25A', STAR = '#FFE68A';
const SOLE: Tone = { c: '#5A2E1A', sh: '#2A1208', op: 0.4 }, PLATE: Tone = { c: '#1A2357', sh: '#070B26', op: 0.4 };
const n = (x: number) => Math.round(x * 100) / 100, SKIN_I = 3, SKIN: Tone = { c: COSTUME_KIT.skin[SKIN_I][0], sh: COSTUME_KIT.skin[SKIN_I][1], op: 0.8 }, RING_HAND: Tone = { c: COSTUME_KIT.skin[SKIN_I][0], sh: '#5E2C12', op: 0.85 };
/** The back of the hood follows the body late (units of `hb`). */
const HOOD_TRAIL = { by: 'hb', d: (_: V3, _x: number, y: number): V3 => [Math.max(0, Math.min(1, (y - 20) / 60)) * -1, 0, 0] };

/** The robe: loose from the shoulders, falling straight and a little wider to a hem on the floor; no waist. */
/** The tall robe for sighting (up on her toes): narrower and longer-looking, the hem lifted a hand's width. */
const ROBE_T = new Lathe([[48, 26, 24], [58, 41, 36], [72, 49, 42], [100, 52, 45], [140, 56, 48], [180, 59, 50], [184, 60, 51], [188, 57, 49]]);
/** The twisted robe for the look back: feet to the right, shoulders to the left. */
const ROBE_W = new Lathe([[48, 26, 24, -6], [58, 44, 38, -6], [72, 54, 46, -4], [100, 58, 50, 1], [140, 64, 54, 7], [180, 70, 59, 12], [197, 75, 62, 14], [201, 72, 60, 14]]);
let RIMN = 0;
/** The lantern's warm edge light: an orange stroke inside an outline, strongest at its lower right. */
const warm = (d: string, w = 9, o = 0.95) => { const id = `wr${RIMN++}`;
  return `<defs><clipPath id="c${id}"><path d="${d}"/></clipPath><linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1"><stop offset=".5" stop-color="#FF9A3C" stop-opacity="0"/><stop offset="1" stop-color="#FFAA50" stop-opacity="${o}"/></linearGradient></defs><path d="${d}" clip-path="url(#c${id})" fill="none" stroke="url(#g${id})" stroke-width="${w}"/>`; };
const ROBE = new Lathe([[48, 26, 24], [58, 44, 38], [72, 54, 46], [100, 58, 50], [140, 64, 54], [180, 70, 59], [197, 75, 62], [201, 72, 60]]);
const HEM = 200, DEG = 14;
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
const LAMP: P2 = [150, 210];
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
const KS = 1.3, big2 = (c: P2, svg: string) => `<g transform="translate(${c[0]} ${c[1]}) scale(${KS}) translate(${-c[0]} ${-c[1]})">${svg}</g>`;
// ---------- the scene (stills for now: one pose a second)
const LOOP = 6, P1 = 0.6, P2 = 1.8, P3 = 3.0, P4 = 4.2, P5 = 5.4;
const KIT1: P2 = [-200, 210], KIT2: P2 = [-60, 132], KIT3: P2 = [-176, 210], KIT4: P2 = [-200, 210], KIT5: P2 = [-150, 74];
const Z0: Pose = { y0: 0, y1: 0, a0: 123, b0: 344, heel0: 0, heel1: 0, tall: 1, hp: 0, hr: 0, hy: 0, hh: 0, px: 0, py: 0, roll: 0, twist: 0, bend: 0, rsl: 0, x0: 0, x1: 0, a1: -36, b1: 305, w1: 0 };
const SIGHT: Pose = { ...Z0, a0: 70, b0: 345, py: -8, heel0: 40, heel1: 40, tall: 1.12, hp: 6, hr: 10, hy: 4, px: 2, roll: 2, twist: 4, a1: -60, b1: 314, w1: 6 };
const BACK: Pose = { ...Z0, a0: 160, b0: 180, heel0: 0, heel1: 10, tall: 1.0, hp: 2, hr: -8, hy: -50, hh: -2, px: -6, roll: -4, twist: -44, bend: 2, rsl: -16, x0: -8, a1: 60, b1: 340, w1: 10 };
const NOSE: Pose = { ...Z0, a0: 145, b0: 510, y1: -16, x1: 14, heel0: 10, heel1: 0, tall: 1.02, hp: -16, hr: 8, hy: 2, hh: 4, px: 18, py: 2, roll: 22, twist: 6, bend: -18, rsl: 12, a1: -30, b1: 300, w1: -10 };
const STARTLE: Pose = { ...Z0, heel0: 6, tall: 1.02, hp: -6, hr: 10, hy: -10, hh: 2, px: 8, roll: 8, twist: 8, bend: -4, rsl: 26, a1: -50, b1: 310, w1: 4 };
const SLY: Pose = { ...Z0, heel0: 10, heel1: 10, tall: 1.03, hp: 8, hr: -8, hy: -12, px: -2, roll: -3, twist: -6, rsl: -4, a1: -54, b1: 312, w1: 8 };
const beats: Move[] = [
  { at: 0, in: 0.001, feel: 'soft', to: { ...SIGHT } },
  { at: P1 + 0.4, in: 0.25, feel: 'soft', to: STARTLE },
  { at: P2 + 0.4, in: 0.3, feel: 'soft', to: BACK },
  { at: P3 + 0.4, in: 0.3, feel: 'soft', to: SLY },
  { at: P4 + 0.4, in: 0.3, feel: 'soft', to: NOSE },
  { at: P5 + 0.3, in: 0.25, feel: 'soft', to: SIGHT },
];
const SKIRT = { by: 'rs', d: (_: V3, _x: number, y: number): V3 => [Math.max(0, Math.min(1, (y - 90) / 116)) ** 1.6, 0, 0] };
const mul = (a: ArrayLike<number>, b: ArrayLike<number>) => [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]));
const stage = (t: number) => (t < P1 + 0.55 ? 1 : t < P2 + 0.55 ? 2 : t < P3 + 0.55 ? 3 : t < P4 + 0.55 ? 4 : 5);

export const astronomerB: Costume = {
  id: 'astronomerB', who: { body: 1, skin: SKIN_I, hair: 0, beard: 0 }, stance: STANCE, heads: [-40, 0, 30], swaps: [-20, 15],
  film: { bg: '2E2D5C', at: [-40, 8], high: 520 },
  own(F) {
    const D = discAt(F), c: V3 = [D.c[0], D.c[1], 0];
    return { disc: { on: 'hand1', at: c }, alid: { on: 'disc', at: c }, kit: { on: 'world', at: [0, 0, 0] }, spot: { on: 'world', at: [0, 0, 0] } };
  },
  body(f, F, k) {
    const v = F.view, B = ROBE, deepB = deepLathe(B, v), shade = headShade(f, v, F.pose, 2, 10), legs = F.pose.legs, D = discAt(F);
    const foot = (i: 0 | 1) => { const a = legs[i][2], yaw = ((i ? 1 : -1) * (F.pose.feet?.[i].yaw ?? 8) * Math.PI) / 180, c = Math.cos(yaw), q = Math.sin(yaw), Pp = (x: number, y: number, z: number): P3 => [a[0] + x * c + z * q, y, a[2] + 3 - x * q + z * c], yd = (yaw * 180) / Math.PI;
      return mass([new Egg(Pp(0, 210, 14), [13, 6.5, 22], -4, yd).outline(v)], SOLE, { dx: -2, dy: -2 }); };
    // ---- the robe: deep night blue, a scatter of small gold stars, a brass band and a row of stars at the hem
    const star4 = (th: number, y: number, r: number) => { const P: P2[] = []; for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, rr = i % 2 ? r * 0.38 : r; P.push([Math.cos(a) * rr, Math.sin(a) * rr]); } return fill(B.decal(th, y, P, v), GOLD); };
    const dots = [[-50, 96, 4], [-14, 122, 3.2], [28, 104, 3.6], [58, 132, 3], [-34, 150, 3.4], [12, 160, 4.4], [46, 172, 3], [-62, 168, 3], [-20, 182, 2.8]];
    const robeOf = (B: Lathe, hem: number, fl: P2[][]) => {
      const d = B.outline(v, 48, hem), st = (th: number, y: number, r: number) => { const P: P2[] = []; for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, rr = i % 2 ? r * 0.38 : r; P.push([Math.cos(a) * rr, Math.sin(a) * rr]); } return fill(B.decal(th, y, P, v), GOLD); };
      const row = Array.from({ length: 18 }, (_, i) => (i * 360) / 18 - 180).map((t) => st(t, hem - 12, 4.2)).join('');
      const band = B.patch([...Array.from({ length: 37 }, (_, q): P2 => [-180 + q * 10, hem - 7]), ...Array.from({ length: 37 }, (_, q): P2 => [180 - q * 10, hem - 0.5])], v);
      return mass([d], NIGHT, { dx: -14, dy: -5, cast: [shade, ...fl.map((p) => B.fold(p, v, 5))], over: dots.filter(([, y]) => y < hem - 18).map(([t, y, r]) => st(t, y, r)).join('') + row + mass([band], BRASS, { dx: -1, dy: -1 }) + line(B.ring(() => hem - 18, v), BRASS.c, 2.4) + warm(d, 10) });
    };
    const fold4 = (y1: number) => [[-44, 140, -6], [-10, 146, 3], [24, 142, 5], [58, 138, 8]].map(([t, y0, b]): P2[] => [[t, y0], [t + b * 0.5, (y0 + y1) / 2], [t + b, y1]]);
    const robe = robeOf(B, HEM, fold4(HEM)), robeT = robeOf(ROBE_T, 188, fold4(186));
    const robeW = robeOf(ROBE_W, HEM, [[[-60, 198], [-20, 150], [20, 92]], [[-28, 199], [14, 150], [46, 98]], [[6, 199], [44, 156], [70, 116]]]);
    const cuff = (i: 0 | 1) => clothCuff(k, i, { tone: NIGHT, trim: BRASS.c, w: [13, 25], long: 24, band: { tone: BRASS, w: 13.5, long: 5 } });
    const W: [number, number, number] = [15, 13.5, 12], far = F.far, near = F.near;
    const c = D.c, disc: Piece[] = [{ name: 'disc', svg: big(c, discArt(c)), on: 'disc', cell: 30, placed: true, box: bigBox(c, c[0] - R - 4, c[1] - R - 30, 2 * R + 8, 2 * R + 34) }, { name: 'alid', svg: big(c, alidade(c)), on: 'alid', cell: 30, placed: true, box: bigBox(c, c[0] - R, c[1] - 8, 2 * R, 16) },
      { name: 'lidU', svg: big(c, lidArt(c, true)), on: 'lidU', cell: 12, placed: true, morph: [LIDS(c, true)], fade: 'lv', box: bigBox(c, c[0] - A - 4, c[1] - A - 4, 2 * A + 8, A + 6) },
      { name: 'lidL', svg: big(c, lidArt(c, false)), on: 'lidL', cell: 12, placed: true, morph: [LIDS(c, false)], fade: 'lv', box: bigBox(c, c[0] - A - 4, c[1] - 2, 2 * A + 8, A + 6) }];
    const pen = (from: number, name: string): Piece => ({ name, svg: penArt(F, from), on: 'hand0', cell: 30, placed: true, fade: 'pn' });
    const arm = (i: 0 | 1): Piece[] => i === 0 ? [...k.hand(0, { part: 'back' }), pen(-16, 'pen'), ...k.hand(0, { part: 'front' }), k.arm(0, W, NIGHT), cuff(0), pen(13, 'nib'), { name: 'pointer', svg: pointerArt(F), on: 'hand0', cell: 30, placed: true, fade: 'pp' }]
      : [{ name: 'lining', svg: sleeveArt(F, true), on: 'fore1', cell: 30, placed: true }, ...k.hand(1, { part: 'back', tone: RING_HAND }), ...k.hand(1, { part: 'front', tone: RING_HAND }), k.arm(1, W, NIGHT), { name: 'sleeve1', svg: sleeveArt(F, false), on: 'fore1', cell: 30, placed: true }];
    return [
      { name: 'ground', svg: `<defs><radialGradient id="grG"><stop offset="0" stop-color="#4A4884" stop-opacity=".9"/><stop offset="1" stop-color="#4A4884" stop-opacity="0"/></radialGradient></defs><ellipse cx="-20" cy="214" rx="300" ry="30" fill="url(#grG)"/>`, on: 'kit', cell: 10, placed: true, box: [-330, 180, 620, 66] },
      ...k.floor({ rx: 74 }),
      { name: 'lamp', svg: lampArt(), on: 'kit', cell: 10, placed: true, box: [LAMP[0] - 140, LAMP[1] - 100, 280, 122] },
      { name: 'spotFloor', svg: spotArt(22, 6), on: 'spot', cell: 10, placed: true, fade: 'spf', box: [-40, -14, 80, 28] },
      { name: 'kit1', svg: big2(KIT1, kitCrouch(KIT1[0], KIT1[1])), on: 'kit', cell: 5, placed: true, fade: 'k1', box: [KIT1[0] - 104, KIT1[1] - 70, 170, 74] },
      { name: 'kit4', svg: big2(KIT4, kitWatch(KIT4[0], KIT4[1])), on: 'kit', cell: 5, placed: true, fade: 'k4', box: [KIT4[0] - 70, KIT4[1] - 140, 130, 144] },
      { name: 'kit3', svg: big2(KIT3, kitSit(KIT3[0], KIT3[1])), on: 'kit', cell: 5, placed: true, fade: 'k3', box: [KIT3[0] - 66, KIT3[1] - 140, 120, 144] },
      ...(far === 1 ? arm(1) : []), ...(far === 0 ? arm(0) : []),
      k.foot(far, foot(far)), k.foot(near, foot(near)),
      { name: 'neck', svg: fill(new Lathe([[40, 18, 18], [60, 20, 19]]).outline(v), SKIN.c), on: 'neck', cell: 40 },
      { name: 'kit2', svg: big2(KIT2, kitFly(KIT2[0], KIT2[1])), on: 'kit', cell: 5, placed: true, fade: 'k2', box: [KIT2[0] - 150, KIT2[1] - 60, 260, 100] },
      { name: 'robe', svg: robe, on: F.robe(0.25), deep: deepB, cell: 8, morph: [k.breath(0.02), SKIRT], when: { by: 'rb', is: 0 } },
      { name: 'robeT', svg: robeT, on: F.robe(0.25), deep: deepLathe(ROBE_T, v), cell: 8, morph: [k.breath(0.02), SKIRT], when: { by: 'rb', is: 1 } },
      { name: 'robeW', svg: robeW, on: F.robe(0.25), deep: deepLathe(ROBE_W, v), cell: 8, morph: [k.breath(0.02), SKIRT], when: { by: 'rb', is: 2 } },
      HEAD,
      { name: 'spotNose', svg: spotArt(6, 5), on: 'spot', cell: 6, placed: true, fade: 'spn', box: [-14, -12, 28, 24] },
      ...(near === 1 ? arm(1) : []), ...(near === 0 ? arm(0) : []),
      ...disc.slice(0, 2),
      { name: 'penFly', svg: flyPen(-92, 124), on: 'kit', cell: 10, placed: true, fade: 'pf', box: [-150, 70, 90, 70] },
      ...RAYS.map(([a, b], i): Piece => ({ name: `ray${i}`, svg: ray(a, b), on: 'kit', cell: 10, placed: true, fade: `ry${i}`, box: [Math.min(a[0], b[0]) - 14, Math.min(a[1], b[1]) - 14, Math.abs(a[0] - b[0]) + 28, Math.abs(a[1] - b[1]) + 28] })),
      { name: 'kit5', svg: big2(KIT5, kitLeap(KIT5[0], KIT5[1])), on: 'kit', cell: 5, placed: true, fade: 'k5', box: [KIT5[0] - 120, KIT5[1] - 94, 210, 150] },
    ];
  },
  head(f, v) {
    const hole = HOOD.patch(RIM, v), cloth = HOOD.outline(v), shows = v.c > -0.3;
    const under = `<g opacity=".28"><path fill-rule="evenodd" d="M-200,-200H200V200H-200Z${shift(hole, 3, 6)}" fill="#1A1440"/></g>`;
    const folds = [[[-66, -14], [-64, 18], [-48, 44], [-16, 58], [14, 62]], [[64, 26], [48, 44], [26, 54]], [[150, -14], [156, 20], [150, 54]]].map((p) => HOOD.fold(p as P2[], v, 6));
    const edge = HOOD.patch([...RIM, ...RIM.map(([t, y]) => [t * 1.1, y * 1.07 + 1] as P2).reverse()], v);
    const band2 = HOOD.patch([...RIM.map(([t, y]) => [t * 1.2, y * 1.13] as P2), ...RIM.map(([t, y]) => [t * 1.26, y * 1.17] as P2).reverse()], v);
    const pin = (() => { const p = HOOD.pt(-58, -8), [x, y] = v.at(p), P: P2[] = []; for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 - Math.PI / 2, r = i % 2 ? 2.6 : 7; P.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } return v.z(p) > 0 ? fill(poly(P), GOLD) : ''; })();
    return [
      { name: 'well', svg: fill(curve(RIM.map(([t, y]) => { const p = HOOD.pt(t, y); return [v.x(p), y] as P2; }), true), '#0F4438'), deep: () => 20, on: 'head' },
      { name: 'face', svg: (q) => `<g transform="translate(${n(v.s * 5)} 0)">${inside(HEAD_D, bareFace(f, v, q, under))}</g>`, deep: bareDeep(v), on: 'head', cell: 9 },
      { name: 'hood', svg: mass([cloth], HOODT, { dx: -9, dy: -7, cut: shows ? hole : undefined, cast: folds, over: (shows && edge ? mass([edge], BRASS, { dx: -2, dy: -2 }) : '') + (shows && band2 ? fill(band2, GOLD) : '') + pin }), deep: (x: number, y: number) => deepLathe(HOOD, v)(x, Math.max(y, -58)), on: 'head', cell: 9, morph: [HOOD_TRAIL] },
    ];
  },
  play: {
    open: 0.01, loop: LOOP, base: { rsl: 0, sway: 0, rb: 0 }, beats, lag: { rsl: 0.2 },
    faces: {
      sight: { xp: 'happy', gaze: [0.75, -0.35], act: { mouth: 'flat', lids: { l: [1, 1], r: [0.1, 0.1], shut: true } } },
      strict: { xp: 'think', gaze: [-0.9, 0.1], act: { mouth: 'flat', lids: { l: [0.35, 0.3], r: [0.35, 0.3] } } },
      startle: { xp: 'wow', gaze: [-0.7, -0.1], act: { mouth: 'oh', lids: { l: [0, 0], r: [0, 0] } } },
      sly: { xp: 'happy', gaze: [-0.75, 0.55], act: { mouth: 'smile', lids: { l: [0.5, 0.45], r: [0.5, 0.45] } } },
      nose: { xp: 'wow', gaze: [-0.15, 0.85], act: { mouth: 'oh' } },
    },
    mood: [[0, 'sight'], [P1 + 0.45, 'startle'], [P2 + 0.45, 'strict'], [P3 + 0.45, 'sly'], [P4 + 0.45, 'nose'], [P5 + 0.35, 'sight']],
    hands: [[[0, 'fist'], [P4 + 0.5, 'open'], [P5 + 0.3, 'fist']], [[0, 'fist']]],
    own(q: Now) {
      const { t, C, P, F, p } = q, D = discAt(F), M = P.disc, st = stage(t);
      const sw = ([0, 6, -6, 4, 12, -14][st] * Math.PI) / 180, rc = place(M, F.rests.disc, [D.ring[0], D.ring[1], 0]), mc: V3 = [M[9], M[10], M[11]];
      const rot = mul(mul(Array.from(M).slice(0, 9), turned((sw * 180) / Math.PI)), [1 / BIG, 0, 0, 0, 1 / BIG, 0, 0, 0, 1 / BIG]), pos: V3 = [rc[0] + (mc[0] - rc[0]) * Math.cos(sw) - (mc[1] - rc[1]) * Math.sin(sw), rc[1] + (mc[0] - rc[0]) * Math.sin(sw) + (mc[1] - rc[1]) * Math.cos(sw), mc[2]];
      P.disc = mat(rot, pos); P.alid = mat(mul(rot, turned(30)), pos);
      p.rs = Math.max(-26, Math.min(26, ((C.rsl ?? 0) - (C.px ?? 0)) * 1.5)); p.hb = (p.rs ?? 0) * 0.5;
      for (let i = 1; i <= 5; i++) { p[`k${i}`] = st === i ? 1 : 0; p[`ry${i - 1}`] = st === i ? 1 : 0; }
      p.spf = st === 5 ? 0 : 1; p.spn = st === 5 ? 1 : 0; p.rb = st === 1 ? 1 : st === 3 ? 2 : 0;
      p.pn = st === 2 || st === 4 ? 1 : 0; p.pp = st === 3 ? 1 : 0; p.pf = st === 5 ? 1 : 0;
      const nose = place(P.head, F.rests.head, F.inHead([6, 10, 60])[0]);
      P.spot = st === 5 ? mat(turned(0), [nose[0], nose[1], 0]) : mat(turned(0), SPOTS[st]);
    },
  },
};
