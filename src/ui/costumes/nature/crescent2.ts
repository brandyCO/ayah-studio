// The Crescent Night (rare), worn by a girl. Black outline: a round hood with a big golden crescent curving up round it, on a
// little bell of night sky that flares to the floor. Two colours: deep indigo and moon gold; the stars on her are the accent.
// The moon on her head is very sleepy and has a will of its own: it nods off, and its weight tips her over.
// It arrives the way the moon does: it rises.
import { Lathe, View, fill, inside, mass, oval, poly, shift, tube, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { mat, place, type V3 } from '../../rig/skeleton';
import { HEAD, deepLathe, type Costume, type Move, type Now, type Pose } from '../kit/build';
import { type Stance, type SuitPose } from '../kit/frame';
import { Hood, footAt, fur, legTube, padFoot, woolCuff, openTo } from '../kit/parts';
import { type Kit } from '../kit/build';

const NIGHT: Tone = { c: '#3A3F8F', sh: '#15174A', op: 0.5, hi: '#5A64C4' }, GOLD: Tone = { c: '#F6C64F', sh: '#A8641A', op: 0.42, hi: '#FFE89A' }, MOON: Tone = { c: '#FFC93C', sh: '#C46A10', op: 0.38, hi: '#FFF1B8' };
/** Her slipper: the soft gold foot with a cream pompom on its toe, the same drawing on her foot and on the floor. */
/** Her foot once the slipper has fallen: a soft cream sock as big as the slipper was, joined straight to her stocking. */
function sockFoot(k: Kit, i: 0 | 1): string {
  const v = k.F.view, H = k.F.pose, a = H.legs[i][2], q = H.feet?.[i] ?? { yaw: 10 }, yaw = (i ? 1 : -1) * q.yaw, P = footAt(a, yaw, k.F.stance.ball ?? 17, q.heel), [ox, oy] = v.at(P(0, 213, 2)), Z = 1.3;
  return `<g transform="translate(${ox.toFixed(1)} ${oy.toFixed(1)}) scale(${Z}) translate(${(-ox).toFixed(1)} ${(-oy).toFixed(1)})">` + padFoot(k, i, SOCK, "#E2CFA4", { toes: [[0, 15]] }) + `</g>`;
}
function slipper(k: Kit, i: 0 | 1): string {
  const v = k.F.view, H = k.F.pose, a = H.legs[i][2], q = H.feet?.[i] ?? { yaw: 10 }, yaw = (i ? 1 : -1) * q.yaw, P = footAt(a, yaw, k.F.stance.ball ?? 17, q.heel), [x, y] = v.at(P(0, 196, 30));
  const bump = Array.from({ length: 9 }, (_, j) => { const u = (j / 9) * Math.PI * 2; return `<circle cx="${(x + Math.cos(u) * 7).toFixed(1)}" cy="${(y + Math.sin(u) * 6).toFixed(1)}" r="4.6"/>`; }).join('');
  const [ox, oy] = v.at(P(0, 213, 2)), Z = 1.4;
  return `<g transform="translate(${ox.toFixed(1)} ${oy.toFixed(1)}) scale(${Z}) translate(${(-ox).toFixed(1)} ${(-oy).toFixed(1)})">` + padFoot(k, i, SLIPPER, '#C8841E', { toes: [[0, 15]] }) + `<g fill="#C9A070">${bump.replace(/r="4.6"/g, 'r="5.6"')}</g><g fill="#FFF4DC">${bump}<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7"/></g><circle cx="${(x - 3).toFixed(1)}" cy="${(y - 3).toFixed(1)}" r="2.6" fill="#fff"/></g>`;
}
const SOCK: Tone = { c: '#FFF3DA', sh: '#C9AE7E', op: 0.45 }, SLIPPER: Tone = { c: '#F6C64F', sh: '#A8641A', op: 0.42, hi: '#FFE89A' }, STOCK: Tone = { c: '#2A2E70', sh: '#101238', op: 0.5 };
const PAPER = '#D3EEF5', STAR = '#FFE38A', INK = '#2B2153';

/** The gown: a short neck, small shoulders, then one smooth bell of night down to just above her ankles. */
const GOWN = new Lathe([[62, 22, 20], [72, 32, 29, 0, 0], [86, 38, 34, 0, 1], [104, 46, 41, 0, 2], [126, 56, 50, 0, 3], [146, 70, 62, 0, 3], [162, 86, 76, 0, 3], [176, 96, 84, 0, 3], [186, 101, 87, 0, 2], [192, 98, 84, 0, 1], [194, 0, 0]]);
/** The hood: round and snug round her face, so her face is big in it. */
const SHELL = new Lathe([[-104, 0, 0, 0, -4], [-100, 24, 23, 0, -4], [-86, 44, 42, 0, -3], [-60, 60, 58, 0, -2], [-20, 68, 64, 0, 0], [22, 68, 62, 0, 1], [46, 60, 54, 0, 2], [58, 50, 44, 0, 2], [64, 38, 34, 0, 2], [66, 26, 24, 0, 2]]);
/** Her collar: a ring of gold petals round the neck, its points falling over the gown. */
const COLLAR = new Lathe([[58, 26, 24, 0, 2], [66, 36, 33, 0, 2], [76, 40, 36, 0, 2], [84, 38, 34, 0, 2]]);
const HOOD = new Hood({ shell: SHELL, tone: NIGHT, open: [52, 52, 6], rim: [59, 59, 4], rimTone: GOLD, lining: '#1A1C52', well: '#262A6E', sh: [-22, -10] });

/** How she stands: sleepy, her weight on one foot, head tipped, hands loosely together at her side. */
const STANCE: Stance<SuitPose> = { deg: -18, kid: true, pose: {
  still: true, xp: 'sleepy', post: { hip: 22, chest: 34, hips: 0.2, shoulders: -0.2 },
  arms: [{ s: [-34, 80, 0], e: [-92, 84, 30], h: [-146, 80, 40], hand: 'palm' }, { s: [34, 80, 0], e: [52, 112, -30], h: [50, 92, -50], hand: 'palm' }],
  legs: [[[-14, 150, 2], [-30, 170, 26], [-38, 198, 20]], [[14, 150, 0], [18, 176, 12], [22, 200, 6]]], feet: [{ yaw: -30, heel: 0.7 }, { yaw: 14, heel: 0.9 }],
  head: { x: -18, turn: 0, tilt: -18, gaze: [0, 0] },
} };

/** The crescent in her head's picture: its back rises behind her hood on the left, it curves over the top, its upper tip
 *  points up to the right. A, B: the tips; R: the outer curve; r: the inner one (flatter, so the back is thick). */
const MA: P2 = [-92, 22], MB: P2 = [112, -164], MR = 136, Mr = 420;
/** Where the moon is fixed to her hood (it nods about here) and where its face is, in her head's picture. */
const ROOT: P3 = [-30, -96, -20], MFACE: P2 = [-16, -150];
const moonD = (): string => `M${MA[0]},${MA[1]}A${MR},${MR} 0 0 1 ${MB[0]},${MB[1]}A${Mr},${Mr} 0 0 0 ${MA[0]},${MA[1]}Z`;
/** A soft four-pointed star. */
const star = (x: number, y: number, r: number) => `M${x},${y - r}Q${x + r * 0.18},${y - r * 0.18} ${x + r},${y}Q${x + r * 0.18},${y + r * 0.18} ${x},${y + r}Q${x - r * 0.18},${y + r * 0.18} ${x - r},${y}Q${x - r * 0.18},${y - r * 0.18} ${x},${y - r}Z`;
/** Its face: one sleepy eye on the thick of the moon and a small smile; `eye` 0 open, 1 heavy, 2 shut. */
function moonArt(at: (p: P2) => P2, eye: number): string {
  const tr = (d: string) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, a, b) => { const [x, y] = at([+a, +b]); return `${x.toFixed(2)},${y.toFixed(2)}`; });
  const D = tr(moonD()), inner = tr(`M${MA[0]},${MA[1]}A${Mr},${Mr} 0 0 1 ${MB[0]},${MB[1]}`), outer = tr(`M${MA[0]},${MA[1]}A${MR},${MR} 0 0 1 ${MB[0]},${MB[1]}`);
  const K = 1.35, [ex, ey] = at([MFACE[0] - 6, MFACE[1] + 8]), [mx, my] = at([MFACE[0] + 22, MFACE[1] + 26]);
  // (its glow: soft light all round it, so it shines like something precious against any sky)
  const halo = [[46, 0.1], [30, 0.14], [16, 0.22]].map(([w, o]) => `<path d="${D}" fill="none" stroke="#FFE9A0" stroke-opacity="${o}" stroke-width="${w}" stroke-linejoin="round"/>`).join('');
  let face = '';
  const lash = (x: number, y: number, dx: number) => `<path d="M${x},${y}l${dx},${7 * K}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
  if (eye === 0) face = fill(poly(oval(ex, ey, 16 * K, 20 * K, 30, -20)), INK) + fill(poly(oval(ex - 6, ey - 10, 7.5, 8, 16)), '#FFFFFF') + fill(poly(oval(ex + 7, ey + 10, 3.4, 3.4, 12)), '#FFFFFF');
  // (heavy: the eye half under its lid, the lid the moon's own gold with no seam)
  // (heavy: a white eye with its big pupil sunk low, the moon's gold lid over its top half, lashes on the lid's edge)
  else if (eye === 1) { const white = poly(oval(ex, ey, 15 * K, 19 * K, 30, -20)), lid = `M${ex - 34},${ey - 40}H${ex + 34}V${ey - 1}Q${ex},${ey - 6} ${ex - 34},${ey + 2}Z`;
    face = fill(white, '#FFFFFF') + inside(white, fill(poly(oval(ex + 2, ey + 11, 7.5 * K, 8.5 * K, 24)), INK) + fill(poly(oval(ex - 2, ey + 6, 3.6, 3.6, 14)), '#FFFFFF')) + `<path d="${white}" fill="none" stroke="${INK}" stroke-width="3"/>` + inside(poly(oval(ex, ey, 15 * K + 3, 19 * K + 3, 30, -20)), fill(lid, MOON.c)) + `<path d="M${ex - 21},${ey + 1}Q${ex},${ey - 5} ${ex + 21},${ey - 1.4}" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>` + lash(ex - 14, ey + 1, -3) + lash(ex - 4, ey - 1, -1.5); }
  else face = `<path d="M${ex - 22},${ey + 1}Q${ex},${ey + 17} ${ex + 22},${ey}" stroke="${INK}" stroke-width="5.4" fill="none" stroke-linecap="round"/>` + lash(ex - 13, ey + 8, -1.5) + lash(ex - 2, ey + 11, 0);
  face += fill(poly(oval(mx + 20, my - 18, 12, 8, 18)), '#FF8F6E', ' fill-opacity=".5"') + `<path d="M${mx - 12},${my}Q${mx},${my + 12} ${mx + 13},${my - 1}" stroke="${INK}" stroke-width="4.6" fill="none" stroke-linecap="round"/>`;
  // (polished gold: a pale glowing core along the inner edge, a white sheen on the outer curve, a warm shade under it)
  const rim = `<path d="${inner}" fill="none" stroke="#FFF6D2" stroke-width="10" stroke-opacity=".9"/>`, core = `<path d="${inner}" fill="none" stroke="#FFE27A" stroke-width="26" stroke-opacity=".7"/>`;
  const sheen = `<path d="${outer}" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-opacity=".75" stroke-dasharray="0 70 90 400" stroke-linecap="round"/>`;
  return halo + mass([D], MOON, { dx: -10, dy: -7, over: inside(D, core + rim + sheen) }) + inside(D, face);
}

/** The moon bed: a crescent nearly as tall as she is, curving behind her from above her head down to her hip; she leans
 *  back into its hollow. A, B: its tips; R the outer curve, r the inner one. Light in bands: a cool pale outer edge, a
 *  warm gold middle, a light core along the hollow. `face`: 0 none, 1 asleep (one closed curve). */
const BA: P2 = [-40, -190], BB: P2 = [-86, 150], BR = 205, Br = 175;
const arc = (r: number, back = false) => back ? `A${r},${r} 0 1 0 ${BA[0]},${BA[1]}` : `A${r},${r} 0 1 1 ${BB[0]},${BB[1]}`;
const band = (r1: number, r2: number) => `M${BA[0]},${BA[1]}${arc(r1)}${arc(r2, true)}Z`;
function bedArt(face: number): string {
  const D = band(BR, Br), A = (r: number, big: 0 | 1, sw: 0 | 1, to: P2) => `A${r},${r} 0 ${big} ${sw} ${to[0]},${to[1]}`;
  // (the far, outer side turns away from the light: a deep warm shade; the hollow's edge faces it: a pale gold line)
  const shade = `M${BA}${A(BR, 1, 1, BB)}${A(190, 1, 0, BA)}Z`, edge = `M${BA}${A(Br, 1, 1, BB)}${A(178, 1, 0, BA)}Z`;
  const BED: Tone = { c: '#FFC845', sh: '#B85E0C', op: 0.0, ink: '#B86A10', inkW: 1.6 };
  let s = mass([D], BED, { dx: 0, dy: 0, over: inside(D, fill(shade, '#D47A16') + fill(edge, '#FFF4CC')) });
  if (face) { const [x, y] = [128, -44]; s += `<path d="M${x - 22},${y}Q${x},${y + 15} ${x + 20},${y - 1}" stroke="${INK}" stroke-width="5.4" fill="none" stroke-linecap="round"/>` + `<path d="M${x - 6},${y + 34}Q${x + 4},${y + 42} ${x + 14},${y + 33}" stroke="${INK}" stroke-width="4.4" fill="none" stroke-linecap="round"/>` + fill(poly(oval(x + 18, y + 20, 10, 6, 18)), '#FF8F6E', ' fill-opacity=".45"'); s = s.replace(/$/, ''); }
  return s;
}

/** The moon pillow: a soft stuffed crescent of creamy moonlight cloth, one and a half times her height. Its fat belly
 *  stands on the floor at her side, its two slim tips curl in, the upper one high over her hood. Round crater patches are
 *  sewn on, a stitched seam runs round the outer edge only. A toy and a bed, never more. */
const PILLOW: Tone = { c: '#FBE7AE', sh: '#D6A85C', op: 0.42, hi: '#FFF8DC', ink: '#A47A34', inkW: 2.2 };
/** Its shape, from one curve: a middle line round MC (radius MRAD) from the upper tip, round the left, to the lower tip;
 *  the cloth is MW thick either side at the belly and thins smoothly to two slim points. In the pillow's own coordinates. */
const MC: P2 = [40, -20], MRAD = 250, MW = 72, MA0 = -76, MA1 = -224, PX = 82, PY = 46;
/** A point s (0 upper tip .. 1 lower tip) on the middle line, k = -1 inner edge .. 1 outer edge. */
const SA = 0.79, mp = (s: number, k: number): P2 => { const th = ((MA0 + (MA1 - MA0) * s) * Math.PI) / 180, r = MRAD + k * MW * Math.pow(Math.sin(Math.PI * s), 0.7) * (1 - 0.2 * Math.exp(-(((s - SA) / 0.045) ** 2))); return [MC[0] + r * Math.cos(th), MC[1] + r * Math.sin(th)]; };
const run = (k: number, a = 0, b = 1, n = 60) => Array.from({ length: n + 1 }, (_, i) => mp(a + ((b - a) * i) / n, k));
const line = (P: P2[]) => 'M' + P.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('L');
const PILL_D_PTS = (): P2[] => [...run(1, 0, 1, 40), ...run(-1, 0, 1, 40)];
const PILL_D = line([...run(1, 0, 1, 90), ...run(-1, 0, 1, 90).reverse()]) + 'Z';
const FOLD = 0.72, FOLD_DEG = 138, SLIP_HANG = 95, SLIP_TURN = 170;
/** Asleep in it, she pulls its lower tip up over herself like a blanket (param `blanket`): the tip curls into the hollow. */
const BLANKET = { by: 'blanket', d: (p: P3): P3 => {
  const q: P2 = [p[0] - PX, p[1] - PY]; let th = (Math.atan2(q[1] - MC[1], q[0] - MC[0]) * 180) / Math.PI; if (th > 0) th -= 360;
  const s = (th - MA0) / (MA1 - MA0); if (s <= FOLD) return [0, 0, 0];
  const w = ((Math.min(1, s) - FOLD) / (1 - FOLD)) ** 1.15, a = (-FOLD_DEG * w * Math.PI) / 180, o = mp(FOLD, -0.2), x = q[0] - o[0], y = q[1] - o[1];
  return [o[0] + x * Math.cos(a) - y * Math.sin(a) - q[0], o[1] + x * Math.sin(a) + y * Math.cos(a) - q[1], 0];
} };
/** A slipper on its own, as it drops off her foot: drawn round its middle, toe to the right. */
const SLIP_ART = `<path d="M-24,4C-26,-6 -14,-14 2,-13C16,-12 26,-6 25,3C24,10 14,12 0,12C-14,12 -23,11 -24,4Z" fill="#F6C64F"/><path d="M-24,4C-20,10 -8,12 0,12C14,12 24,10 25,3C18,9 4,9 -8,8C-16,7 -21,6 -24,4Z" fill="#A8641A" fill-opacity=".45"/><path d="M-14,-9C-6,-13 8,-13 16,-8" stroke="#FFE89A" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-24,4C-26,-6 -14,-14 2,-13C16,-12 26,-6 25,3C24,10 14,12 0,12C-14,12 -23,11 -24,4Z" fill="none" stroke="#C8841E" stroke-width="2"/>`;
/** Where on the outer edge her hidden hand comes round (nearest to her arm's height). */
const reach = (y: number): number => { let best = 0, d = 1e9; for (let i = 20; i <= 100; i++) { const s = i / 100, p = mp(s, 1); if (Math.abs(p[1] - y) < d) { d = Math.abs(p[1] - y); best = s; } } return best; };
/** Her fingertips: her arm passes behind the moon and her fingers come round its outer edge, bent over onto the front. */
function tipsArt(): string {
  const o = mp(SA, 1), sh = '#E39C78', sk = '#FFCA9F';
  return `<g transform="translate(${PX} ${PY})">` + [[-15, 0.9], [-4, 1], [7, 0.95], [17, 0.8]].map(([dy, l]) => {
    const x0 = o[0] - 7, y0 = o[1] + dy, x1 = o[0] + 9 * l, y1 = y0 + 4 * l, d = `M${x0},${y0 - 1}Q${o[0] + 2},${y0 - 6} ${x1},${y1}`;
    return `<path d="${d}" stroke="${sh}" stroke-width="10" fill="none" stroke-linecap="round" transform="translate(0 1.6)"/><path d="${d}" stroke="${sk}" stroke-width="8.6" fill="none" stroke-linecap="round"/>`;
  }).join('') + '</g>';
}
const MOON_PTS: P2[] = PILL_D_PTS().map(([x, y]) => [x + PX, y + PY]);
const MOON_FOOT: P2 = MOON_PTS.reduce((b, v) => (v[1] > b[1] ? v : b));
function pillowArt(glow = false): string { return `<g transform="translate(${PX} ${PY})">` + (glow ? `<filter id="moonGlow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="16"/></filter><path d="${PILL_D}" fill="#FFF6D2" stroke="#FFF6D2" stroke-width="30" stroke-linejoin="round" opacity=".5" filter="url(#moonGlow)"/>` : pillowInner(false)) + '</g>'; }
/** The curled tip again, drawn over her: the part of the moon she pulls over herself like a blanket. */
function coverArt(): string {
  const S0 = FOLD + 0.04, P = [...run(1.8, S0, 1, 40), [PX * 0 + mp(1, 0)[0] + 30, mp(1, 0)[1] + 30] as P2, ...run(-1.8, S0, 1, 40).reverse()];
  return `<defs><clipPath id="mpCover"><path d="${line(P)}Z"/></clipPath></defs><g transform="translate(${PX} ${PY})"><g clip-path="url(#mpCover)">${pillowInner(false)}</g></g>`;
}
/** The cradle's front rim: lying in it, she is tucked behind a soft lip of the moon that rises out of its inner edge. */
const RIM_DIP = 0, RIM0 = 0.44, RIM1 = 0.995, rimK = (s: number) => { const u = Math.max(0, Math.min(1, (s - RIM0) / 0.22)); const d = Math.max(0, Math.min(1, (s - 0.74) / 0.16)); return -1 - 0.62 * Math.pow(Math.sin((Math.PI / 2) * u), 0.7) + RIM_DIP * d * d * (3 - 2 * d); };
function rimArt(): string {
  const n = 50, top = Array.from({ length: n + 1 }, (_, i) => { const u = RIM0 + ((RIM1 - RIM0) * i) / n; return mp(u, rimK(u)); }), low = run(1.06, RIM0, RIM1, n).reverse();
  const D = line([...top, ...low]) + 'Z', T = line(top), lipIn = line(Array.from({ length: n + 1 }, (_, i) => { const u = RIM0 + ((RIM1 - RIM0) * i) / n; return mp(u, rimK(u) * 0.86 + 0.14 * -1 + 0.12); }));
  return `<defs><clipPath id="mpRim"><path d="${D}"/></clipPath></defs><g transform="translate(${PX} ${PY})">` + `<g clip-path="url(#mpRim)">${pillowInner(false)}</g>` + fill(line([...top, ...run(-0.6, RIM0, RIM1, n).reverse()]) + 'Z', PILLOW.c)
    + inside(D, `<path d="${lipIn}" stroke="#E7BD72" stroke-width="16" stroke-opacity=".55" fill="none" stroke-linecap="round"/><path d="${T}" stroke="#FFFBEA" stroke-width="12" stroke-opacity=".9" fill="none" stroke-linecap="round" transform="translate(0 4)"/>`)
    + `<path d="${lipIn}" stroke="#B0843C" stroke-width="2.4" stroke-dasharray="8 6" stroke-linecap="round" fill="none"/>`
    + `<path d="${T}" stroke="${PILLOW.ink}" stroke-width="${PILLOW.inkW}" fill="none" stroke-linecap="round"/></g>`;
}
function pillowInner(glow = true): string {
  const D = PILL_D;
  // (its own soft light round it, then the stuffed shading: a pale back along the outer curve, a warm hollow inside)
  const halo = `<filter id="moonGlow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="16"/></filter><path d="${D}" fill="#FFF6D2" stroke="#FFF6D2" stroke-width="30" stroke-linejoin="round" opacity=".5" filter="url(#moonGlow)"/>`;
  const back = `<path d="${line(run(0.45, 0.14, 0.78, 30))}" stroke="#FFFBEA" stroke-width="22" stroke-opacity=".7" fill="none" stroke-linecap="round"/>`;
  const hollow = `<path d="${line(run(-0.82, 0.06, 0.94, 40))}" stroke="#D9A85A" stroke-width="26" stroke-opacity=".5" fill="none" stroke-linecap="round"/>`;
  const lo = mp(0.86, 1), floor = fill(`M${lo[0] - 40},${lo[1] - 40}Q${lo[0]},${lo[1] + 6} ${lo[0] + 80},${lo[1]}L${lo[0] + 80},${lo[1] + 60}L${lo[0] - 60},${lo[1] + 60}Z`, '#C8924A', ' fill-opacity=".4"');
  // (round crater patches, sewn on: a paler disc, a soft shade on its lower side, running stitches round it)
  const crater = (q: P2, r: number) => { const [x, y] = q; return fill(poly(oval(x, y, r, r * 0.92, 20)), '#FFF4D2')
    + `<path d="M${x - r * 0.8},${y + r * 0.35}Q${x},${y + r * 1.05} ${x + r * 0.8},${y + r * 0.35}" stroke="#E2BE7A" stroke-width="${r * 0.28}" fill="none" stroke-linecap="round" stroke-opacity=".8"/>`
    + `<circle cx="${x}" cy="${y}" r="${r * 1.12}" stroke="#B88C42" stroke-width="2.2" stroke-dasharray="5 4" fill="none"/>`; };
  // (the seam: stitches round the outer edge only, with a pale edge beside them)
  const sd = line(run(0.8, 0.07, 0.93, 60));
  const seam = `<path d="${sd}" stroke="#FFF8DC" stroke-width="4" fill="none" transform="translate(2 2)"/><path d="${sd}" stroke="#B0843C" stroke-width="2.6" stroke-dasharray="8 6" stroke-linecap="round" fill="none"/>`;
  // (where her cheek and hood press in: a soft shade hugging the hood's curve, the cloth puffed up just outside it)
  const hc: P2 = [-12 - PX, -3 - PY], arc = (r: number) => { const P = Array.from({ length: 21 }, (_, i) => { const a = ((120 + (110 * i) / 20) * Math.PI) / 180; return [hc[0] + r * Math.cos(a), hc[1] + r * Math.sin(a)] as P2; }); return line(P); };
  const dent = `<path d="${arc(84)}" stroke="#C8924A" stroke-width="16" stroke-opacity=".5" fill="none" stroke-linecap="round"/><path d="${arc(100)}" stroke="#FFFBEA" stroke-width="8" stroke-opacity=".85" fill="none" stroke-linecap="round"/>`;
  return (glow ? halo : '') + mass([D], PILLOW, { dx: -10, dy: -6, over: inside(D, back + hollow + floor + seam + crater(mp(0.28, 0.2), 14) + crater(mp(0.5, 0.25), 22) + crater(mp(0.64, 0.35), 14) + dent) });
}
const FACE = Number((globalThis as any).location?.search?.match(/bedface=(\d)/)?.[1] ?? 0);
const OPEN = 3.6, LOOP = 8, GROUND = 208;
/** The round: the moon gets heavier, nods off and tips her over; she staggers, shoves it up, it wakes with a start; it settles. */
/** The round, after the opening drag (seconds from OPEN): the flump, the slow tip back, the cradle, the last rock up. */
const T = { peek: 0.45, blink: 0.8, nod: 1.05, crouch: 1.3, flump: 1.5, tip: 2.2, rock: 3.8, hang: 3.95, drop: 4.6, curl: 5.05, up: 5.6, land: 6.7, home: 7.55 };
/** How far to the right of where she stands the slipper lands: the moon puts her down right on it. */
const SLIP_DX = 62;
/** Her near foot's place while she stands at rest, kept as she passes through it, so the slipper lands exactly where that foot comes down. */
let REST_FOOT: number[] | null = null;
const LIE: Pose = { px: -64, py: -6, roll: -34, bend: -16, bend2: -6, up: 54, hr: -10, hp: -6, s0: -4, s1: 6, heel0: 30, heel1: 24, x1: 18, mt: -46 };
/** Lying down, her gown falls in round her legs instead of standing out like a bell (param `lie`, 0 standing, 1 lying). */
/** A long step stretches the gown back over her back leg and down below its knee (param `stride`, 0..1). */
const ss = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
const STRIDE = { by: 'stride', d: (p: P3): P3 => { const k = ss((p[1] - 96) / 100) ** 1.2, side = 0.25 + 0.75 * ss((33 - p[0]) / 82); return [-26 * k * side, (34 + 34 * side) * k, 0]; } };
const DRAPE = { by: 'lie', d: (p: P3): P3 => { const k = ss((p[1] - 98) / 92); return [(12 - p[0]) * 0.72 * k, -k * 18, 0]; } };
const Z: Pose = { sk: 0, bk: 0, sf: 0, sh: 0, mr: 0, roll: 0, bend: 0, bend2: 0, px: 0, py: 0, mt: 0, mx: 0, mq: 0, hy: 0, hr: 0, hp: 0, x0: 0, y0: 0, x1: 0, y1: 0, heel0: 0, heel1: 0, nh: 0, mg: 0, mn: 0, tk: 0 };
const DRAG: Pose = { ...Z, sk: 1, roll: 36, bend: 2, bend2: 0, px: 48, py: 2, mt: -117, mx: 74, hy: -30, hr: 6, hp: 10, a0: 212, b0: 232, a1: 200, b1: 236, x0: -46, heel0: 24, x1: 34, nh: 1, mg: 1, mn: 1 };
const FLUMP: Pose = { ...Z, px: -30, py: 4, roll: -18, bend: 0, tall: 0.97, hr: -10, mq: 0.26, mt: -6 };
const BOWL: Pose = { ...Z, mr: 1, roll: -102, px: 0, py: -22, mt: -108, mx: 190, x0: 132, y0: -168, x1: 98, y1: -158, a0: -40, b0: -30, a1: 20, b1: 100, hr: 8, nh: 1, mn: 1 };
const HANG: Pose = { ...BOWL, mt: -100, roll: -94, sh: 1 };
const GONE: Pose = { ...BOWL, mt: -100, roll: -94, sh: 1, sf: 1, x1: 70, y1: -86, heel1: -40 };
const TEST: Move[] | null = null;
const beats0: Move[] = [
  // (the opening: she drags it in by one tip, leaning right away from it in one line, back leg stretched, small steps; yawning)
  { at: -0.05, in: 0.02, feel: 'soft', to: { ...DRAG, go: -430, mx: DRAG.mx! - 430 } },
  { at: 0.0, in: 2.0, feel: 'drift', to: { go: 0, mx: DRAG.mx } },
  // (there: she lets go and stands it up beside her, then leans her cheek on it)
  { at: 2.35, in: 0.8, feel: 'soft', to: 'rest' },
  // (her far hand stays drawn until the moon has swung in behind it, then only its fingertips come round the moon's edge)
  { at: 2.36, in: 0.02, feel: 'soft', to: { mg: 1, nh: 1 } },
  { at: 3.04, in: 0.02, feel: 'soft', to: { mg: 0, nh: 0 } },
  // (the round: asleep on her feet, one sleepy look, she sees the moon, and lets all her weight fall into it)
  { at: OPEN + T.peek, in: 0.25, feel: 'soft', to: { hr: 6, hp: 4 } },
  { at: OPEN + T.nod, in: 0.22, feel: 'soft', to: { hr: 2, hp: 14 } },
  { at: OPEN + T.crouch, in: 0.2, feel: 'soft', to: { py: -6, tall: 1.03, hr: 2, hp: 0 } },
  { at: OPEN + T.flump, in: 0.16, feel: 'snap', to: { px: -30, py: 8, roll: -18, tall: 0.95, hr: -10, mq: 0.26, mt: -6 } },
  { at: OPEN + T.flump + 0.2, in: 0.24, feel: 'soft', to: { mq: -0.08, mt: 2, py: 4, tall: 0.98 } },
  { at: OPEN + T.flump + 0.46, in: 0.36, feel: 'soft', to: { mq: 0, mt: -4, py: 4, tall: 0.97 } },
  // (it tips back, slowly, and takes her with it: she ends lying in its hollow, the front rim over her like a cradle's edge)
  { at: OPEN + T.tip, in: 1.5, feel: 'soft', to: { ...BOWL, mr: 0, tall: 1 } },
  { at: OPEN + T.tip + 0.95, in: 0.02, feel: 'soft', to: { mr: 1 } },
  // (the slipper slides down her toe as it rocks, hangs, drops; the bare sock curls up and goes behind the rim)
  { at: OPEN + T.hang, in: 0.45, feel: 'soft', to: { sh: 1 } },
  { at: OPEN + T.drop, in: 0.45, feel: 'soft', to: { sf: 1 } },
  { at: OPEN + T.curl, in: 0.25, feel: 'soft', to: { x1: 110, y1: -154, heel1: -30 } },
  { at: OPEN + T.curl + 0.32, in: 0.3, feel: 'soft', to: { heel1: 0 } },
  // (the moon rocks up and puts her back on her feet, asleep, right into her slipper; she shuffles back to it)
  { at: OPEN + T.up, in: 1.1, feel: 'soft', to: { ...Z, sh: 1, sf: 1, go: SLIP_DX, a0: 100, b0: 96, a1: 80, b1: 210, mn: 1 } },
  { at: OPEN + T.land, in: 0.02, feel: 'soft', to: { sh: 0, sf: 0 } },
  { at: OPEN + T.land + 0.1, in: 0.75, feel: 'soft', to: { go: 0 } },
  { at: OPEN + T.home - 0.45, in: 0.4, feel: 'soft', to: { a1: 52, b1: 72 } },
  { at: OPEN + T.home - 0.12, in: 0.02, feel: 'soft', to: { tk: 1 } },
  { at: OPEN + T.home - 0.1, in: 0.16, feel: 'soft', to: { a1: 72, b1: 100 } },
  { at: OPEN + T.home + 0.06, in: 0.4, feel: 'soft', to: 'rest' },
  { at: OPEN + T.home + 0.08, in: 0.02, feel: 'soft', to: { tk: 0 } },
];

export const crescent2: Costume = {
  id: 'crescent2', who: { body: 3, skin: 1, hair: 4, hairC: 0, head: 0, beard: 0 }, stance: STANCE, heads: [0, 30], swaps: [15], film: { bg: 'B3AEE6', at: [-150, -20], high: 760 },
  own: (F) => ({ moon: { on: 'head', at: F.inHead(ROOT)[0] }, bed: { on: 'world', at: [0, 0, 0] }, slip: { on: 'world', at: [0, 0, 0] } }),
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, L = legTube([13, 12, 11, 10, 10]), D = legs.map((q) => tube(L.pts(q), L.w, v, 9)), hemAt = (th: number) => 188 - 7 * Math.max(0, Math.cos(((th + v.deg - 50) * Math.PI) / 180)) + 5 * Math.sin((4 * (th + v.deg) * Math.PI) / 180), gown = GOWN.outline(v, undefined, hemAt);
    // (stars on the night of her gown, a gold hem)
    const stars = [[-30, 112, 15], [28, 148, 10], [6, 94, 5.5], [-46, 150, 7]].map(([x, y, r]) => fill(star(x, y, r), STAR)).join('');
    const light = fill(poly(oval(40, 96, 22, 40, 30, -16)), '#6E78D8', ' fill-opacity=".8"');
    const folds = [[-28, 108, -42, 192], [18, 112, 32, 194], [52, 128, 74, 192]].map(([x0, y0, x1, y1]) => `<path d="M${x0},${y0}Q${x0 - 2},${(y0 + y1) / 2} ${x1},${y1}" stroke="${NIGHT.sh}" stroke-opacity=".75" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('');
    const hem = `<path d="${GOWN.ring((th) => hemAt(th) - 7, v)}" stroke="${GOLD.c}" stroke-width="7" fill="none"/>`;
    const far = F.far, near = F.near, foot = (i: 0 | 1) => i === near ? [{ ...k.foot(i, slipper(k, i)), when: { by: 'shoe', is: 1 } }, { ...k.foot(i, sockFoot(k, i)), name: `sock${i}`, when: { by: 'shoe', is: 0 } }] : [k.foot(i, slipper(k, i))];
    // (the moon: drawn as it stands on her head; it moves on a bone of its own)
    const home = (p: P2): P2 => { const q = F.inHead([p[0], p[1], -20])[0]; return [q[0], q[1]]; };
    const mb = (() => { const P = [MA, MB, [MFACE[0] - 60, MFACE[1] - 50] as P2, [10, -190] as P2].map(home), xs = P.map((p) => p[0]), ys = P.map((p) => p[1]); return [Math.min(...xs) - 50, Math.min(...ys) - 50, Math.max(...xs) - Math.min(...xs) + 100, Math.max(...ys) - Math.min(...ys) + 100] as [number, number, number, number]; })();
    return [
      { name: 'under', svg: `<rect x="-400" y="${GROUND + 3}" width="800" height="700" fill="${PAPER}"/>`, box: [-400, GROUND + 3, 800, 700], on: 'world', cell: 200, placed: true, when: { by: 'born', is: 0 } },
      { name: 'glow', svg: pillowArt(true), on: 'bed', placed: true, morph: [BLANKET], cell: 10, box: [-340, -360, 560, 640] },
      // (her arm passes behind the moon; only her fingertips come round its far edge)
      k.arm(0, [18, 20, 26], NIGHT), woolCuff(k, 0, GOLD, { open: openTo(k, 0), points: 5, tip: 6 }),
      { name: 'pillow', svg: pillowArt(), on: 'bed', placed: true, morph: [BLANKET], cell: 10, box: [-320, -340, 520, 600] },
      { name: 'tips', svg: tipsArt(), on: 'bed', placed: true, cell: 6, box: [-260, 20, 120, 160], when: { by: 'hug', is: 1 } },
      ...k.hand(0).map((a) => ({ ...a, when: { ...a.when!, and: { by: 'grab', is: 1 } } })),
      ...k.floor({ rx: 64, tint: '#2B2153' }).map((a) => ({ ...a, when: { by: 'born', is: 1 } })),
      { name: 'legFar', svg: mass([D[far]], STOCK, { dx: -6, dy: -4 }), on: (p) => F.leg(far, p[0], p[1]), cell: 7 }, ...foot(far),
      { name: 'legNear', svg: mass([D[near]], STOCK, { dx: -6, dy: -4 }), on: (p) => F.leg(near, p[0], p[1]), cell: 7 }, ...foot(near),
      // (as she settles her near hand slips down behind her gown before it goes out of sight)
      ...[...k.hand(1), k.arm(1, [18, 16, 13], NIGHT), woolCuff(k, 1, GOLD, { open: openTo(k, 1), points: 5, tip: 6 })].map((a) => { const w = (a as { when?: { by: string; is: number } }).when; return Object.assign({}, a, { name: `${(a as { name?: string }).name ?? 'arm1'}Tuck`, when: w ? { ...w, and: { by: 'tuck', is: 1 } } : { by: 'tuck', is: 1 } }); }) as ReturnType<typeof k.arm>[],
      { name: 'gown', svg: mass([gown], NIGHT, { dx: -16, dy: -6, cast: [headShade(f, v, F.pose, 4, 12)], over: light + folds + stars + hem }), on: (p) => F.trunk(p[1]), morph: [k.breath(), DRAPE, STRIDE], cell: 4 },
      { name: 'rim', svg: rimArt(), on: 'bed', placed: true, cell: 8, box: [-320, -340, 520, 600], when: { by: 'rimOn', is: 1 } },
      // (in the cradle her feet rest over the front rim: the rim line runs in front of her ankles, the cloth dented under her soles)
      ...([far, near] as (0 | 1)[]).flatMap((i) => [{ ...k.foot(i, `<ellipse cx="${(F.toe[i][0] - 4).toFixed(1)}" cy="${(F.toe[i][1] + 14).toFixed(1)}" rx="26" ry="9" fill="#9A6A2A" opacity="0.32"/>`), name: `dent${i}`, when: { by: 'rimOn', is: 1 } },
        ...foot(i).map((a, j) => Object.assign({}, a, { name: `over${i}_${j}`, when: { by: 'rimOn', is: 1, and: (a as { when?: { by: string; is: number } }).when } }))]),
      { name: 'collar', svg: mass([COLLAR.outline(v)], GOLD, { dx: -8, dy: -5, cast: [headShade(f, v, F.pose, 4, 12)] }) + fill(star(v.x(COLLAR.pt(-v.deg, 70)), 72, 7), '#FFF4C8'), deep: deepLathe(COLLAR, v), on: 'neck', cell: 10 },
      { name: 'slip', svg: slipper(k, near), on: 'slip', placed: true, cell: 4, when: { by: 'shoe', is: 0 } },
      HEAD,
      // (her near arm: out in front only while she drags it (a hand over her yawn) and as she lies in it)
      ...[...k.hand(1), k.arm(1, [18, 16, 13], NIGHT), woolCuff(k, 1, GOLD, { open: openTo(k, 1), points: 5, tip: 6 })].map((a) => Object.assign({}, a, { when: (a as { when?: { by: string; is: number } }).when ? { ...(a as { when: { by: string; is: number } }).when, and: { by: 'near', is: 1 } } : { by: 'near', is: 1 } }) as ReturnType<typeof k.foot>),
      // (her other arm is round the far side of the pillow, out of sight; the near one sinks into the cloth)
    ];
  },
  head(f, v) {
    const hs = [[-36, -62, 12], [30, -22, 5]].map(([th, y, r]) => { const p = SHELL.pt(th - v.deg, y); return SHELL.face(th - v.deg, y, v) > 0.5 ? fill(star(v.x(p), y, r), STAR) : ''; }).join('');
    // (the moon's light on her hood: one clear pale-blue plane along the side that faces it, following the hood's form)
    const o = SHELL.outline(v), ev = ' fill-rule="evenodd"';
    const glow = inside(shift(o, 12, 4), fill(o + shift(o, 38, 14), '#93A6F2', ev) + fill(o + shift(o, 20, 8), '#C9D6FF', ev));
    const [well, face, hood] = HOOD.pieces(f, v, { on: glow + hs });
    return [well, face, hood];
  },
  play: {
    open: OPEN, loop: LOOP, base: {}, beats: TEST ?? beats0, lag: { tip: 0.05, roll: 0.03 },
    faces: { drowsy: { xp: 'peace', gaze: [0, 0], act: { mouth: 'oh' } },
      peek: { xp: 'wow', gaze: [0.15, 1], act: { mouth: 'oh', lids: { l: [1, 1], r: [0.28, 0.3], arch: 0.3 }, smooth: true } }, calm: { xp: 'calm', gaze: [0, 0] }, dream: { xp: 'sleepy', gaze: [0, 0], act: { mouth: 'smile' } }, kind: { xp: 'kind', gaze: [0, 0] }, peace: { xp: 'peace', gaze: [0, 0] }, relief: { xp: 'relief', gaze: [0, 0] }, listen: { xp: 'listen', gaze: [0, 0] }, shy: { xp: 'shy', gaze: [0, 0] }, yawn: { xp: 'yawn', gaze: [0, 0] }, happy: { xp: 'happy', gaze: [0, 0] }, wow: { xp: 'wow', gaze: [-0.4, -0.8], act: { mouth: 'oh' } }, oops: { xp: 'wow', gaze: [-0.6, -0.6], act: { mouth: 'gasp' } }, push: { xp: 'set', gaze: [0, -0.9], act: { mouth: 'grit' } }, soft: { xp: 'happy', gaze: [-0.5, -0.9], act: { mouth: 'smile' } } },
    mood: [[0, 'peace'], [0.6, 'yawn'], [1.9, 'peace'], [2.9, 'dream'], [OPEN + T.peek, 'drowsy'], [OPEN + T.nod + 0.12, 'peace'], [OPEN + T.flump, 'relief'], [OPEN + T.flump + 0.5, 'dream'], [OPEN + T.drop + 0.5, 'peek'], [OPEN + T.drop + 1.05, 'dream'], [OPEN + T.up + 0.6, 'peace'], [OPEN + T.home, 'dream']],
    hands: [[[0, 'fist'], [2.9, 'open']], [[0, 'flat'], [2.3, 'open']]],
    play({ t, C }) {
      // (small steps while she drags it, and again as she shuffles back to it: one foot then the other)
      const step = (t0: number, t1: number, hz: number, h: number) => { if (t <= t0 || t >= t1) return; const k = Math.min(1, (t - t0) / 0.25) * Math.min(1, (t1 - t) / 0.3), w = (t - t0) * 2 * Math.PI * hz; C.heel0 += Math.max(0, Math.sin(w)) * h * k; C.heel1 += Math.max(0, -Math.sin(w)) * h * k; C.py += Math.abs(Math.sin(w)) * 3 * k; };
      step(0, 2.05, 1.5, 26); step(OPEN + T.land + 0.1, OPEN + T.land + 0.85, 1.4, 22);
      // (she comes up slowly, overshoots a hair and settles; the hem and the hood swing on after her)
      { const u = t - (OPEN + T.land) + 0.05; if (u > 0 && u < 1.4) { const a = Math.sin(u * 2 * Math.PI * 1.5) * Math.exp(-u * 3.2); C.roll = (C.roll ?? 0) - 5 * a; C.hr = (C.hr ?? 0) + 7 * a; C.py = (C.py ?? 0) + 2.5 * a; } }
      // (on the shuffle back one foot clearly leaves the floor)
      { const u = t - (OPEN + T.land + 0.18); if (u > 0 && u < 0.36) C.y0 = (C.y0 ?? 0) - Math.sin((u / 0.36) * Math.PI) * 13; }
      if (t < 2.05) { const k = Math.min(1, t / 0.3) * Math.min(1, (2.05 - t) / 0.4); C.mt += Math.sin(t * 2 * Math.PI * 2.6) * 1.5 * k; }
      // (the cradle: it rocks on its round back, smaller each swing, and she rocks with it, asleep)
      const r0 = OPEN + T.rock, r1 = OPEN + T.up;
      if (t > r0 && t < r1) { const u = (t - r0) / (r1 - r0), a = Math.sin(u * Math.PI * 3) * 6 * Math.min(1, u * 4) * (1 - u); C.mt += a; C.roll += a * 0.9; C.px += a * 1.4; }
    },
    own(q: Now) {
      const { t, p, P, C } = q;
      p.blanket = Math.max(0, Math.min(1, C.bk ?? 0)); p.stride = Math.max(0, Math.min(1, C.sk ?? 0)); p.rimOn = (C.mr ?? 0) > 0.5 ? 1 : 0; p.born = 1; p.hug = (C.nh ?? 0) < 0.5 ? 1 : 0; p.grab = (C.mg ?? 0) > 0.5 ? 1 : 0; p.near = (C.mn ?? 0) > 0.5 && (C.tk ?? 0) < 0.5 ? 1 : 0; p.tuck = (C.tk ?? 0) > 0.5 ? 1 : 0; p.lie = Math.max(0, Math.min(1, (-(C.mt ?? 0) - 20) / 70)); p.moonEye = 1; p.moonTip = 0; p.bedFace = FACE;
      // (the moon: squashed down onto the floor by her weight, tipped back on its round side, rolling as it goes)
      const a = ((C.mt ?? 0) * Math.PI) / 180, c = Math.cos(a), sn = Math.sin(a), sq = C.mq ?? 0, sx = 1 + sq * 0.5, sy = 1 - sq;
      const M = [c * sx, -sn * sy, sn * sx, c * sy], [fx, fy] = MOON_FOOT, tx = fx - (M[0] * fx + M[1] * fy), ty = fy - (M[2] * fx + M[3] * fy);
      const low = Math.max(...MOON_PTS.map(([x, y]) => M[2] * x + M[3] * y + ty));
      const dx = (C.mx ?? 0) + tx, dy = ty + GROUND - low;
      P.bed = mat([M[0], M[1], 0, M[2], M[3], 0, 0, 0, 1], [dx, dy, 0]);
      // (the slipper: hangs from her toe as it rocks, drops, turns over once and lands on the floor beside the moon)
      const sh = Math.max(0, Math.min(1, C.sh ?? 0)), sf = Math.max(0, Math.min(1, C.sf ?? 0)), n = q.F.near, ft = P[`foot${n}`], tc = q.F.toe[n];
      p.shoe = sh > 0.02 || sf > 0.02 ? 0 : 1;
      const rot = (g: number): number[] => [Math.cos(g), -Math.sin(g), Math.sin(g), Math.cos(g)], mul = (X: number[], Y: number[]) => [X[0] * Y[0] + X[1] * Y[2], X[0] * Y[1] + X[1] * Y[3], X[2] * Y[0] + X[3] * Y[2], X[2] * Y[1] + X[3] * Y[3]], ap = (X: number[], v: P2): P2 => [X[0] * v[0] + X[1] * v[1], X[2] * v[0] + X[3] * v[1]];
      if (ft && t > OPEN + 0.1 && t < OPEN + 0.4) REST_FOOT = [...ft];
      if (ft) {
        const Rf = [ft[0], ft[1], ft[3], ft[4]], tw: P2 = [ft[9], ft[10]], A0 = mul(Rf, rot((SLIP_HANG * Math.PI / 180) * sh)), c0 = ap(A0, [tc[0], tc[1]]), t0: P2 = [tw[0] - c0[0], tw[1] - c0[1]];
        const m = ap(A0, [tc[0] - 14, tc[1] + 2]), w0: P2 = [m[0] + t0[0], m[1] + t0[1]], Rr = rot((SLIP_TURN * Math.PI / 180) * sf), A = mul(Rr, A0), r = ap(Rr, [t0[0] - w0[0], t0[1] - w0[1]]);
        // (falls in an arc, a whole turn over, and lands the right way up just where her foot will come down)
        const e = sf * sf * (3 - 2 * sf), g0 = Math.atan2(A0[2], A0[0]), g1 = 2 * Math.PI * Math.ceil((g0 + Math.PI) / (2 * Math.PI)), g = g0 + (g1 - g0) * e, R = rot(g);
        const wc: [number, number] = [tw[0] + (tc[0] + SLIP_DX - tw[0]) * sf, tw[1] + (tc[1] - tw[1]) * sf * sf - 34 * Math.sin(Math.PI * sf)], o = ap(R, [tc[0], tc[1]]);
        if (REST_FOOT) { const F = REST_FOOT, B = ap([F[0], F[1], F[3], F[4]], [tc[0], tc[1]]); wc[0] += (F[9] - B[0]) * e; wc[1] += (F[10] - B[1] - 27) * e; }
        P.slip = sf > 0.001 ? mat([R[0], R[1], 0, R[2], R[3], 0, 0, 0, 1], [wc[0] - o[0], wc[1] - o[1], 0]) : mat([A0[0], A0[1], 0, A0[2], A0[3], 0, 0, 0, 1], [t0[0], t0[1], 0]);
      }
    },
  },
};
void View; void shift;
