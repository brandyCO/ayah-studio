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

const NIGHT: Tone = { c: '#0F5B4C', sh: '#06281F', op: 0.5, hi: '#2E8A74' }, HOODT: Tone = { c: '#14705C', sh: '#0A3A2E', op: 0.5, hi: '#43A088' };
const BRASS: Tone = { c: '#E0A93C', sh: '#7A4A12', op: 0.5, hi: '#FFD777' }, DEEPB = '#A8701E', GOLD = '#FFD25A', STAR = '#FFE68A';
const SOLE: Tone = { c: '#5A2E1A', sh: '#2A1208', op: 0.4 }, PLATE: Tone = { c: '#1A2357', sh: '#070B26', op: 0.4 };
const n = (x: number) => Math.round(x * 100) / 100, SKIN_I = 3, SKIN: Tone = { c: COSTUME_KIT.skin[SKIN_I][0], sh: COSTUME_KIT.skin[SKIN_I][1], op: 0.8 }, RING_HAND: Tone = { c: COSTUME_KIT.skin[SKIN_I][0], sh: '#5E2C12', op: 0.85 };
/** The back of the hood follows the body late (units of `hb`). */
const HOOD_TRAIL = { by: 'hb', d: (_: V3, _x: number, y: number): V3 => [Math.max(0, Math.min(1, (y - 20) / 60)) * -1, 0, 0] };

/** The robe: loose from the shoulders, falling straight and a little wider to a hem on the floor; no waist. */
const ROBE = new Lathe([[48, 26, 24], [58, 40, 35], [72, 48, 41], [100, 50, 43], [140, 54, 46], [180, 58, 49], [203, 62, 52], [207, 59, 50]]);
const HEM = 204, DEG = 14;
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
  return mass([cloth], NIGHT, { dx: -6, dy: -5, over: line(fold, NIGHT.sh, 2.2) + `<path d="M${n(at(L * 0.62, -24)[0])},${n(at(L * 0.62, -24)[1])}Q${n(bag[0] + 16)},${n(bag[1] - 4)} ${n(bag[0])},${n(bag[1])}" fill="none" stroke="#F2C35A" stroke-width="4.5" stroke-linecap="round"/>` + `<path d="${hem}" fill="none" stroke="${BRASS.c}" stroke-width="5" stroke-linecap="round"/>` });
}

/** A reed pen in the hand on her chest, its nib up. */
function penArt(F: Frame, from = -16): string {
  const [, e, w] = F.arms[0], a = Math.atan2(w[1] - e[1], w[0] - e[0]), c: P2 = [w[0] + Math.cos(a) * 20, w[1] + Math.sin(a) * 20], d = -1.15, ux = Math.cos(d), uy = Math.sin(d), nx = -uy, ny = ux;
  const at = (l: number, q: number): P2 => [c[0] + ux * l + nx * q, c[1] + uy * l + ny * q];
  return mass([poly([at(from, -3), at(26, -2.6), at(36, 0), at(26, 2.6), at(from, 3)])], { c: '#B9783A', sh: '#5A3010', op: 0.45, hi: '#E2A562' }, { dx: -1, dy: -1, over: fill(poly([at(30, -1), at(36, 0), at(30, 1)]), '#2A1408') + (from < 14 ? line(`M${n(at(17, -2.8)[0])},${n(at(17, -2.8)[1])}L${n(at(17, 2.8)[0])},${n(at(17, 2.8)[1])}`, '#5A3010', 1.4) : '') });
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
  const [x, y] = LAMP, glow = `<circle cx="${x}" cy="${y - 26}" r="44" fill="#FFD77A" fill-opacity=".16"/><circle cx="${x}" cy="${y - 26}" r="24" fill="#FFE7A0" fill-opacity=".28"/>`;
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
/** Pose 1: crouched to pounce, bottom up, front paws flat, head low, ears forward, eyes huge on the spot. */
function kitCrouch(x: number, y: number): string {
  // (bottom up and back, chest on the floor, the front paws flat and tense)
  const body = poly(soften([[x - 22, y - 24], [x - 12, y - 30], [x + 2, y - 24], [x + 12, y - 14], [x + 16, y - 6], [x + 8, y - 2], [x - 8, y - 5], [x - 20, y - 10]], 6));
  const hind = poly(soften([[x - 26, y - 18], [x - 24, y - 6], [x - 20, y], [x - 6, y], [x - 10, y - 7], [x - 12, y - 18]], 4)), paws = poly(soften([[x + 4, y - 7], [x + 30, y - 4], [x + 31, y], [x + 2, y]], 2));
  const hx = x + 24, hy = y - 16;
  const head = poly(soften(oval(hx, hy, 16, 14, 26), 3)), cheek = poly(soften([[hx - 10, hy + 6], [hx + 16, hy + 3], [hx + 15, hy + 12], [hx - 5, hy + 14]], 3));
  return tailArt([[x - 20, y - 22], [x - 32, y - 25], [x - 44, y - 24], [x - 53, y - 28], [x - 56, y - 37]], 3.6, 2.6)
    + mass([hind, body, paws], SAND, { dx: -3, dy: -3, over: line(`M${x + 21},${y - 1}v-3M${x + 27},${y - 1}v-3`, SAND.ink!, 1) })
    + ear(hx - 7, hy - 9, 22, 27, 8.5) + mass([head, cheek], SAND, { dx: -2, dy: -2 }) + ear(hx + 7, hy - 10, 34, 26, 8.5)
    + eyeArt(hx + 1, hy - 1, 5.6, [1, 0.4], 1.15) + eyeArt(hx + 12, hy - 2, 5.1, [1, 0.4], 1.15) + muzzle(hx + 16, hy + 5, 0.85)
    // (the wiggle: small arcs by its raised bottom)
    + line(`M${x - 30},${y - 36}q-3,4 0,8M${x - 36},${y - 38}q-4,6 0,12`, '#7A4A2A', 1.6, ' opacity=".7"');
}
/** Pose 3: bolt upright, chest out, looking away up to the left as if nothing happened; fur still on end; one paw on the spot. */
function kitSit(x: number, y: number): string {
  const back: P2[] = [[x - 12, y], [x - 18, y - 12], [x - 19, y - 24], [x - 16, y - 36], [x - 10, y - 46]], spikes: P2[] = [];
  back.forEach((p, i) => { if (i) { const q = back[i - 1], m: P2 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; spikes.push([m[0] - 5, m[1] - 1]); } spikes.push(p); });
  const body = poly([...spikes, [x - 2, y - 50], [x + 8, y - 44], [x + 12, y - 30], [x + 13, y - 14], [x + 10, y]]);
  const haunch = poly(soften(oval(x - 8, y - 10, 11, 10, 20), 2)), leg = poly(soften([[x + 2, y - 30], [x + 9, y - 30], [x + 9, y], [x + 1, y]], 2));
  const paw = poly(soften([[x + 9, y - 14], [x + 20, y - 9], [x + 24, y - 4], [x + 20, y - 1], [x + 9, y - 6]], 3));
  const hx = x + 1, hy = y - 62, head = poly(soften(oval(hx, hy, 17, 15, 26), 3)), cheek = poly(soften([[hx - 15, hy + 3], [hx - 9, hy + 12], [hx + 6, hy + 12], [hx + 10, hy + 6]], 3));
  const fluff = line(`M${hx - 13},${hy - 4}l-4,-3M${hx + 13},${hy - 4}l4,-3M${hx - 14},${hy + 3}l-4,1M${hx + 14},${hy + 3}l4,1`, SAND.ink!, 1.3);
  return tailArt([[x - 14, y - 3], [x - 26, y - 6], [x - 34, y - 18], [x - 36, y - 34], [x - 32, y - 48]], 4.2, 3.8, 0.5)
    + mass([haunch, body, leg, paw], SAND, { dx: -3, dy: -3, over: fill(poly(soften([[x - 4, y - 46], [x + 8, y - 42], [x + 10, y - 26], [x + 2, y - 22], [x - 6, y - 32]], 3)), '#F7E1B4') })
    + ear(hx - 9, hy - 9, -16, 28, 8.5) + mass([head, cheek], SAND, { dx: -2, dy: -2 }) + ear(hx + 8, hy - 10, 12, 27, 8.5) + fluff
    + eyeArt(hx - 10, hy - 1, 5.4, [-1, -0.9]) + eyeArt(hx + 2, hy - 2, 5.4, [-1, -0.9]) + muzzle(hx - 10, hy + 6, 0.8);
}
/** Pose 5: in the air, long and stretched, front paws reaching up to her nose, back legs trailing, ears back. */
function kitLeap(x: number, y: number): string {
  const B = tilt(soften([[x - 30, y + 2], [x - 18, y - 9], [x + 6, y - 11], [x + 24, y - 6], [x + 28, y + 2], [x + 6, y + 6], [x - 20, y + 9]], 6), x, y, -28);
  const front = tilt(soften([[x + 18, y - 6], [x + 46, y - 10], [x + 50, y - 6], [x + 46, y - 2], [x + 20, y + 3]], 3), x, y, -28);
  const hind = tilt(soften([[x - 24, y + 2], [x - 46, y + 10], [x - 52, y + 13], [x - 48, y + 16], [x - 20, y + 10]], 3), x, y, -28);
  const H = tilt([[x + 30, y - 12]], x, y, -28)[0], hx = H[0], hy = H[1];
  const head = poly(soften(oval(hx, hy, 16, 14, 24), 3));
  return tailArt(tilt([[x - 26, y + 4], [x - 42, y], [x - 58, y - 2], [x - 72, y + 2], [x - 80, y + 8]], x, y, -28), 3.4, 2.4)
    + mass([poly(hind), poly(B), poly(front)], SAND, { dx: -3, dy: -3, over: fill(poly(tilt(soften([[x - 6, y + 5], [x + 18, y + 3], [x + 22, y + 6], [x - 4, y + 8]], 2), x, y, -28)), '#F7E1B4') })
    + ear(hx - 8, hy - 6, -62, 22, 7) + mass([head], SAND, { dx: -2, dy: -2 }) + ear(hx + 2, hy - 10, -48, 21, 7)
    + eyeArt(hx + 1, hy - 1, 5.6, [0.8, -0.6], 1.15) + eyeArt(hx + 12, hy - 5, 5, [0.8, -0.6], 1.15) + muzzle(hx + 12, hy + 3, 0.8)
    + fill(poly(oval(hx + 9, hy + 5, 2.8, 2.4, 10)), '#B4473A');
}

/** The kitten drawn 1.3 times bigger about its own point. */
const KS = 1.3, big2 = (c: P2, svg: string) => `<g transform="translate(${c[0]} ${c[1]}) scale(${KS}) translate(${-c[0]} ${-c[1]})">${svg}</g>`;
// ---------- the scene (stills for now: one pose a second)
const LOOP = 3.6, P1 = 0.6, P3 = 1.8, P5 = 3.0;
const KIT1: P2 = [-200, 210], KIT3: P2 = [-168, 210], KIT5: P2 = [-66, 70];
const Z0: Pose = { heel0: 0, heel1: 0, tall: 1, hp: 0, hr: 0, hy: 0, hh: 0, px: 0, py: 0, roll: 0, twist: 0, bend: 0, rsl: 0, x0: 0, x1: 0, a1: -36, b1: 305, w1: 0 };
const SIGHT: Pose = { ...Z0, heel0: 34, heel1: 34, tall: 1.04, hp: 6, hr: 10, hy: 4, px: 2, roll: 2, twist: 4, a1: -60, b1: 314, w1: 6 };
const BACK: Pose = { ...Z0, heel0: 0, heel1: 10, tall: 1.0, hp: 2, hr: -8, hy: -50, hh: -2, px: -6, roll: -4, twist: -24, bend: 2, rsl: -10, x0: -8, a1: -40, b1: 305, w1: 10 };
const NOSE: Pose = { ...Z0, heel0: 10, heel1: 0, tall: 1.02, hp: -8, hr: 2, hy: 2, hh: 4, px: 8, py: 2, roll: 6, twist: 6, bend: -3, rsl: 8, x1: 8, a1: -30, b1: 300, w1: -10 };
const beats: Move[] = [
  { at: 0, in: 0.001, feel: 'soft', to: { ...SIGHT } },
  { at: P1 + 0.4, in: 0.3, feel: 'soft', to: BACK },
  { at: P3 + 0.4, in: 0.3, feel: 'soft', to: NOSE },
  { at: P5 + 0.3, in: 0.25, feel: 'soft', to: SIGHT },
];
const SKIRT = { by: 'rs', d: (_: V3, _x: number, y: number): V3 => [Math.max(0, Math.min(1, (y - 90) / 116)) ** 1.6, 0, 0] };
const mul = (a: ArrayLike<number>, b: ArrayLike<number>) => [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]));
const stage = (t: number) => (t < P1 + 0.55 ? 1 : t < P3 + 0.55 ? 3 : 5);

export const astronomerB: Costume = {
  id: 'astronomerB', who: { body: 1, skin: SKIN_I, hair: 0, beard: 0 }, stance: STANCE, heads: [-40, 0, 30], swaps: [-20, 15],
  film: { bg: 'C9788A', at: [-40, 8], high: 520 },
  own(F) {
    const D = discAt(F), c: V3 = [D.c[0], D.c[1], 0];
    return { disc: { on: 'hand1', at: c }, alid: { on: 'disc', at: c }, kit: { on: 'world', at: [0, 0, 0] }, spot: { on: 'world', at: [0, 0, 0] } };
  },
  body(f, F, k) {
    const v = F.view, B = ROBE, bodyD = B.outline(v, 48, HEM), deepB = deepLathe(B, v), shade = headShade(f, v, F.pose, 2, 10), legs = F.pose.legs, D = discAt(F);
    const foot = (i: 0 | 1) => { const a = legs[i][2], yaw = ((i ? 1 : -1) * (F.pose.feet?.[i].yaw ?? 8) * Math.PI) / 180, c = Math.cos(yaw), q = Math.sin(yaw), Pp = (x: number, y: number, z: number): P3 => [a[0] + x * c + z * q, y, a[2] + 3 - x * q + z * c], yd = (yaw * 180) / Math.PI;
      return mass([new Egg(Pp(0, 210, 14), [13, 6.5, 22], -4, yd).outline(v)], SOLE, { dx: -2, dy: -2 }); };
    // ---- the robe: deep night blue, a scatter of small gold stars, a brass band and a row of stars at the hem
    const star4 = (th: number, y: number, r: number) => { const P: P2[] = []; for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, rr = i % 2 ? r * 0.38 : r; P.push([Math.cos(a) * rr, Math.sin(a) * rr]); } return fill(B.decal(th, y, P, v), GOLD); };
    const dots = [[-50, 96, 4], [-14, 122, 3.2], [28, 104, 3.6], [58, 132, 3], [-34, 150, 3.4], [12, 160, 4.4], [46, 172, 3], [-62, 168, 3], [-20, 182, 2.8]].map(([t, y, r]) => star4(t, y, r)).join('');
    const hemRow = Array.from({ length: 18 }, (_, i) => (i * 360) / 18 - 180).map((t) => star4(t, 192, 4.2)).join('');
    const band = B.patch([...Array.from({ length: 37 }, (_, q): P2 => [-180 + q * 10, 197]), ...Array.from({ length: 37 }, (_, q): P2 => [180 - q * 10, HEM - 0.5])], v);
    const folds = [[-44, 140, 200, -6], [-10, 146, 202, 3], [24, 142, 200, 5], [58, 138, 198, 8]].map(([t, y0, y1, b]) => B.fold([[t, y0], [t + b * 0.5, (y0 + y1) / 2], [t + b, y1]], v, 5));
    const robe = mass([bodyD], NIGHT, { dx: -14, dy: -5, cast: [shade, ...folds], over: dots + hemRow + mass([band], BRASS, { dx: -1, dy: -1 }) + line(B.ring(() => 186, v), BRASS.c, 2.4) });
    const cuff = (i: 0 | 1) => clothCuff(k, i, { tone: NIGHT, trim: BRASS.c, w: [13, 25], long: 24, band: { tone: BRASS, w: 13.5, long: 5 } });
    const W: [number, number, number] = [15, 13.5, 12], far = F.far, near = F.near;
    const c = D.c, disc: Piece[] = [{ name: 'disc', svg: big(c, discArt(c)), on: 'disc', cell: 30, placed: true, box: bigBox(c, c[0] - R - 4, c[1] - R - 30, 2 * R + 8, 2 * R + 34) }, { name: 'alid', svg: big(c, alidade(c)), on: 'alid', cell: 30, placed: true, box: bigBox(c, c[0] - R, c[1] - 8, 2 * R, 16) },
      { name: 'lidU', svg: big(c, lidArt(c, true)), on: 'lidU', cell: 12, placed: true, morph: [LIDS(c, true)], fade: 'lv', box: bigBox(c, c[0] - A - 4, c[1] - A - 4, 2 * A + 8, A + 6) },
      { name: 'lidL', svg: big(c, lidArt(c, false)), on: 'lidL', cell: 12, placed: true, morph: [LIDS(c, false)], fade: 'lv', box: bigBox(c, c[0] - A - 4, c[1] - 2, 2 * A + 8, A + 6) }];
    const pen = (from: number, name: string): Piece => ({ name, svg: penArt(F, from), on: 'hand0', cell: 30, placed: true });
    const arm = (i: 0 | 1): Piece[] => i === 0 ? [...k.hand(0, { part: 'back' }), pen(-16, 'pen'), ...k.hand(0, { part: 'front' }), k.arm(0, W, NIGHT), cuff(0), pen(13, 'nib')]
      : [{ name: 'lining', svg: sleeveArt(F, true), on: 'fore1', cell: 30, placed: true }, ...k.hand(1, { part: 'back', tone: RING_HAND }), ...k.hand(1, { part: 'front', tone: RING_HAND }), k.arm(1, W, NIGHT), { name: 'sleeve1', svg: sleeveArt(F, false), on: 'fore1', cell: 30, placed: true }];
    return [
      ...k.floor({ rx: 74 }),
      { name: 'lamp', svg: lampArt(), on: 'kit', cell: 10, placed: true, box: [LAMP[0] - 50, LAMP[1] - 74, 100, 80] },
      { name: 'spotFloor', svg: spotArt(22, 6), on: 'spot', cell: 10, placed: true, fade: 'spf', box: [-40, -14, 80, 28] },
      { name: 'kit1', svg: big2(KIT1, kitCrouch(KIT1[0], KIT1[1])), on: 'kit', cell: 5, placed: true, fade: 'k1', box: [KIT1[0] - 104, KIT1[1] - 70, 170, 74] },
      { name: 'kit3', svg: big2(KIT3, kitSit(KIT3[0], KIT3[1])), on: 'kit', cell: 5, placed: true, fade: 'k3', box: [KIT3[0] - 66, KIT3[1] - 140, 120, 144] },
      ...(far === 1 ? arm(1) : []), ...(far === 0 ? arm(0) : []),
      k.foot(far, foot(far)), k.foot(near, foot(near)),
      { name: 'neck', svg: fill(new Lathe([[40, 18, 18], [60, 20, 19]]).outline(v), SKIN.c), on: 'neck', cell: 40 },
      { name: 'robe', svg: robe, on: F.robe(0.25), deep: deepB, cell: 8, morph: [k.breath(0.02), SKIRT] },
      HEAD,
      { name: 'spotNose', svg: spotArt(6, 5), on: 'spot', cell: 6, placed: true, fade: 'spn', box: [-14, -12, 28, 24] },
      ...(near === 1 ? arm(1) : []), ...(near === 0 ? arm(0) : []),
      ...disc.slice(0, 2),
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
    open: 0.01, loop: LOOP, base: { rsl: 0, sway: 0 }, beats, lag: { rsl: 0.2 },
    faces: {
      sight: { xp: 'happy', gaze: [0.75, -0.35], act: { mouth: 'flat', lids: { l: [1, 1], r: [0.1, 0.1], shut: true } } },
      strict: { xp: 'think', gaze: [-0.9, 0.1], act: { mouth: 'flat', lids: { l: [0.35, 0.3], r: [0.35, 0.3] } } },
      nose: { xp: 'wow', gaze: [-0.15, 0.85], act: { mouth: 'oh' } },
    },
    mood: [[0, 'sight'], [P1 + 0.45, 'strict'], [P3 + 0.45, 'nose'], [P5 + 0.35, 'sight']],
    hands: [[[0, 'fist']], [[0, 'fist']]],
    own(q: Now) {
      const { t, C, P, F, p } = q, D = discAt(F), M = P.disc, st = stage(t);
      const sw = ((st === 5 ? -14 : st === 3 ? 4 : 6) * Math.PI) / 180, rc = place(M, F.rests.disc, [D.ring[0], D.ring[1], 0]), mc: V3 = [M[9], M[10], M[11]];
      const rot = mul(mul(Array.from(M).slice(0, 9), turned((sw * 180) / Math.PI)), [1 / BIG, 0, 0, 0, 1 / BIG, 0, 0, 0, 1 / BIG]), pos: V3 = [rc[0] + (mc[0] - rc[0]) * Math.cos(sw) - (mc[1] - rc[1]) * Math.sin(sw), rc[1] + (mc[0] - rc[0]) * Math.sin(sw) + (mc[1] - rc[1]) * Math.cos(sw), mc[2]];
      P.disc = mat(rot, pos); P.alid = mat(mul(rot, turned(30)), pos);
      p.rs = Math.max(-26, Math.min(26, ((C.rsl ?? 0) - (C.px ?? 0)) * 1.5)); p.hb = (p.rs ?? 0) * 0.5;
      p.k1 = st === 1 ? 1 : 0; p.k3 = st === 3 ? 1 : 0; p.k5 = st === 5 ? 1 : 0; p.spf = st === 5 ? 0 : 1; p.spn = st === 5 ? 1 : 0;
      const nose = place(P.head, F.rests.head, F.inHead([6, 10, 60])[0]);
      P.spot = st === 5 ? mat(turned(0), [nose[0], nose[1], 0]) : mat(turned(0), st === 1 ? [-150, 208, 0] : [KIT3[0] + 24, 208, 0]);
    },
  },
};
