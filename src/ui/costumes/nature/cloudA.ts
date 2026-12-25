// ROUGH IDEA A (25 Dec): the cloud's own lobes are his arms all the time; no human arms, so he can fill the picture.
// The Rain Cloud (rare), worn by a boy. Black outline: a wide, lopsided cloud with a flat underside, big puffs that
// wobble on their own, two short legs in yellow rain boots and two puffy sleeves.
// The cloud has a mood of its own (its eyes sit above his face): sleepy and content, then gloomy (it sags and goes grey
// and rains on him alone, from the fringe over his forehead and from its underside onto his boots); he hugs it, it melts
// (eyes shut), goes white, puffs up and beams, and a big rainbow grows out from behind it on both sides.
// It arrives the way clouds do: drifting in low from the side, legs tucked up, then it lets down two legs and lands.
import { Egg, Lathe, View, curve, fill, inside, mass, oval, poly, shift, type P2, type P3, type Tone } from '../../costume3d';
import { mat, place, type V3 } from '../../rig/skeleton';
import { HEAD, type Art, type Costume, type Move, type Now, type Pose } from '../kit/build';
import { soft, type Stance, type SuitPose } from '../kit/frame';
import { leads } from '../kit/mover';
import { Hood, legTube, padFoot, woolCuff, openTo } from '../kit/parts';
import { tube } from '../../costume3d';

const WHITE: Tone = { c: '#F6F9FF', sh: '#6F86B4', op: 0.42, hi: '#FFFFFF' }, STORM: Tone = { c: '#9FAFC9', sh: '#3B4A6E', op: 0.5, hi: '#C2CEE2' };
const SLEEVE: Tone = { c: '#EEF3FD', sh: '#6F86B4', op: 0.45, hi: '#FFFFFF' }, SLEEVE_S: Tone = { c: '#CDD6E6', sh: '#4A5A80', op: 0.5, hi: '#E4EAF3' };
const BOOT: Tone = { c: '#E8453C', sh: '#7E1712', op: 0.45, hi: '#FF8A7E' };
const DROP: Tone = { c: '#7FC4F5', sh: '#2C6FB8', op: 0.5, hi: '#D8F0FF' }, PAPER = '#FFE9D6', INK = '#2A3352';

/** Only where his face sits and how the rim's puffs turn with his head: never drawn itself. */
const SHELL = new Lathe([[-114, 0, 0, 0, -4], [-106, 46, 44, 0, -4], [-86, 76, 72, 0, -3], [-52, 96, 90, 0, -2], [-4, 102, 96, 0, 0], [40, 98, 90, 0, 2], [72, 80, 72, 0, 3], [94, 52, 46, 0, 3], [106, 0, 0, 0, 3]]);
const HOOD = new Hood({ shell: SHELL, tone: WHITE, open: [60, 64, 10], rim: [68, 72, 9], rimTone: WHITE, lining: '#DCE4F2', well: '#E6ECF7', sh: [-8, -6] });
/** The cloud's body in the picture as it stands (a boy's size): ONE smooth outline, a few big soft lobes melted into each
 *  other (never a ring of separate balls, never a fleece of little curls), flat underneath. Made as a smooth union of
 *  shapes: each ray from its middle goes out to where the blended distance is zero. */
const B = 108, MID: V3 = [0, 10, 0];
const LOBES: [number, number, number][] = [[30, -100, 70], [-80, -52, 50], [100, -34, 46], [-152, 26, 58], [140, 34, 44], [-30, -66, 40], [-124, -14, 30], [86, -96, 28], [168, 56, 24]];
function cloudPts(): P2[] {
  const box = (x: number, y: number) => { const qx = Math.abs(x) - 116, qy = Math.abs(y - 96) - 14; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - 32; };
  const sd = (x: number, y: number) => { let k = 9, v = Math.exp(-box(x, y) / k); for (const [cx, cy, r] of LOBES) v += Math.exp(-(Math.hypot(x - cx, y - cy) - r) / k); return -k * Math.log(v); };
  const C: P2 = [0, 20], out: P2[] = [];
  for (let j = 0; j < 160; j++) {
    const a = (j / 160) * Math.PI * 2, dx = Math.cos(a), dy = Math.sin(a); let lo = 0, hi = 320;
    for (let n = 0; n < 30; n++) { const m = (lo + hi) / 2; if (sd(C[0] + dx * m, C[1] + dy * m) < 0) lo = m; else hi = m; }
    out.push([(C[0] + dx * lo) * 0.94, Math.min(B - 0.0006 * ((C[0] + dx * lo) * 0.94) ** 2, 10 + (C[1] + dy * lo - 10) * 0.92)]);
  }
  return out;
}
const CLOUD_D = curve(cloudPts(), true);
/** Its eyes, on its crown above his face (in the picture), a third again bigger than before and round. */
const EYES: P2[] = [[-14, -112], [24, -114]];

/** How he stands: square on his two short legs, feet apart, arms out a little from the cloud as if about to bounce. */
const STANCE: Stance<SuitPose> = { deg: -8, kid: true, pose: {
  still: true, xp: 'happy', post: { hip: 4, chest: -2, hips: -0.05, shoulders: 0.06 },
  arms: [{ s: [-206, 30, 0], e: [-230, 70, 10], h: [-206, 126, 30] }, { s: [206, 30, 0], e: [228, 80, 14], h: [240, 92, 52] }],
  legs: [[[-22, 140, 2], [-28, 170, 6], [-32, 199, 2]], [[22, 140, 0], [30, 162, 26], [28, 186, 10]]], feet: [{ yaw: 14 }, { yaw: 22 }],
  head: { x: 2, turn: 0, tilt: 3, gaze: [0, -0.2] },
} };

let gid = 0;
/** A lobe as it ends up in the picture (the outline is narrowed a little round his face). */
const lobe = (i: number): [number, number, number] => { const [x, y, r] = LOBES[i]; return [x * 0.94, 10 + (y - 10) * 0.92, r * 0.93]; };
/** The cloud, painted with volume: bright white on top with a round light on its crown, soft blue-grey towards a darker
 *  belly, one shade along its lower right edge, and a few big soft creases where one puff sits in front of another
 *  (the crown over its shoulders, its two big side puffs in front of the body). No small curls. */
function cloudArt(storm: boolean): string {
  const D = CLOUD_D, id = `cg${gid++}`, [top, mid, low, sh, hi] = storm ? ['#BCC8DC', '#A3B1C9', '#76869F', '#3B4A6E', '#D3DCEA'] : ['#F7FAFF', '#DFE7F4', '#AEBFDC', '#5F77A8', '#FFFFFF'];
  const grad = `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="-160" x2="0" y2="${B}"><stop offset="0" stop-color="${top}"/><stop offset=".4" stop-color="${top}"/><stop offset=".45" stop-color="${mid}"/><stop offset=".74" stop-color="${mid}"/><stop offset=".8" stop-color="${low}"/><stop offset="1" stop-color="${low}"/></linearGradient></defs>`;
  const disc = ([x, y, r]: [number, number, number], dx = 0, dy = 0, k = 1) => poly(oval(x + dx, y + dy, r * k, r * k, 64));
  // (a crease: the lobe's own edge, shaded just outside it on the side it lies over, clipped to a part of the picture)
  const crease = (i: number, dx: number, dy: number, cut: string) => { const L = lobe(i); return inside(cut, `<path d="${disc(L, dx, dy)}${disc(L)}" fill-rule="evenodd" fill="${sh}" fill-opacity=".13"/>`); };
  const [cx, cy, cr] = lobe(0), [lx, ly, lr] = lobe(3), [rx, ry, rr] = lobe(4);
  const creases = crease(0, 0, 11, `M${cx - cr - 30},${cy}H${cx + cr + 30}V${cy + cr + 20}H${cx - cr - 30}Z`)
    + crease(3, 13, 5, `M${lx},${ly - lr - 10}H${lx + lr + 24}V${ly + lr * 0.75}H${lx}Z`) + crease(4, -13, 5, `M${rx - rr - 24},${ry - rr - 10}H${rx}V${ry + rr * 0.75}H${rx - rr - 24}Z`);
  const light = fill(poly(oval(cx - cr * 0.28, cy - cr * 0.42, cr * 0.42, cr * 0.26, 40)), hi, ' fill-opacity=".85"');
  const lit = LOBES.map((_, i) => { const [x, y, r] = lobe(i), q = `${id}l${i}`; return `<defs><radialGradient id="${q}" cx="${x - r * 0.3}" cy="${y - r * 0.4}" r="${r * 1.05}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${hi}" stop-opacity=".8"/><stop offset=".55" stop-color="${hi}" stop-opacity=".25"/><stop offset="1" stop-color="${hi}" stop-opacity="0"/></radialGradient><radialGradient id="${q}s" cx="${x + r * 0.35}" cy="${y + r * 0.55}" r="${r * 0.9}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${sh}" stop-opacity=".22"/><stop offset="1" stop-color="${sh}" stop-opacity="0"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="${r * 1.1}" fill="url(#${q}s)"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${q})"/>`; }).join('');
  const belly = `<defs><linearGradient id="${id}b" gradientUnits="userSpaceOnUse" x1="0" y1="${B - 80}" x2="0" y2="${B}"><stop offset="0" stop-color="${sh}" stop-opacity="0"/><stop offset="1" stop-color="${sh}" stop-opacity=".38"/></linearGradient></defs><rect x="-320" y="${B - 80}" width="640" height="92" fill="url(#${id}b)"/>`;
  return grad + fill(D, storm ? '#6E7E9C' : '#A9BAD8') + inside(D, fill(shift(D, -16, -13), `url(#${id})`) + lit + creases + belly + light + `<path d="${shift(D, 8, 7)}M-400,-400H400V400H-400Z" fill-rule="evenodd" fill="${hi}" fill-opacity=".8"/>`);
}
function dropArt(x: number, y: number, k = 1): string {
  const d = `M${x},${y - 9 * k}C${x + 2 * k},${y - 4 * k} ${x + 6 * k},${y} ${x + 6 * k},${y + 4 * k}A${6 * k},${6 * k} 0 0 1 ${x - 6 * k},${y + 4 * k}C${x - 6 * k},${y} ${x - 2 * k},${y - 4 * k} ${x},${y - 9 * k}Z`;
  return mass([d], DROP, { dx: -2 * k, dy: -2 * k }) + fill(poly(oval(x - 2 * k, y + 2 * k, 1.4 * k, 2.6 * k, 12)), '#FFFFFF', ' fill-opacity=".8"');
}
/** A splash: a little crown of water thrown up where a drop lands. */
function splashArt(x: number, y: number, k = 1): string {
  const L = (a: number, l: number) => { const r = (a * Math.PI) / 180; return `<path d="M${x + Math.cos(r) * 5 * k},${y - Math.sin(r) * 4 * k}L${x + Math.cos(r) * l * k},${y - Math.sin(r) * l * 0.8 * k}" stroke="${DROP.c}" stroke-width="${3 * k}" stroke-linecap="round"/>`; };
  return L(25, 13) + L(70, 15) + L(110, 15) + L(155, 13) + fill(poly(oval(x - 15 * k, y - 15 * k, 2.4 * k, 2.6 * k, 12)), DROP.c) + fill(poly(oval(x + 15 * k, y - 14 * k, 2.2 * k, 2.4 * k, 12)), DROP.c);
}
/** A big rainbow round the cloud, its ends in little puffs. */
function bowArt([x, y]: V3): string {
  const C = ['#FF6B6B', '#FFB347', '#FFE45C', '#7BD88F', '#6FB7FF'], R = 186, w = 11, v = new View(0);
  const bands = C.map((c, i) => { const r = R - i * w - w / 2; return `<path d="M${x - r},${y + 6}A${r},${r} 0 0 1 ${x + r},${y + 6}" stroke="${c}" stroke-width="${w + 0.6}" fill="none"/>`; }).join('');
  const end = (d: number) => mass([[0, -6, 15], [d * 14, 4, 12], [-d * 12, 6, 11], [d * 2, 10, 13]].map(([dx, dy, r]) => new Egg([x + d * (R - 2.5 * w) + dx, y + 10 + dy, 0], [r, r * 0.9, r]).outline(v)), WHITE, { dx: -4, dy: -3 });
  return bands + end(-1) + end(1);
}
/** The cloud's eyes, one drawing for each mood and look, in the picture. `kind`: 0 content (round, wide open, two lights),
 *  1 gloomy (round, a heavy lid sloping down to the outside, worried brows), 2 beaming (bigger, three lights), 3 hugged
 *  (shut, happy arcs), 4 a blink. Under each, a soft blush on the cloud. */
function eyeArt(kind: number, look: number, lid: string, blush: string): string {
  return EYES.map(([x0, y], i) => {
    const d = i ? 1 : -1, x = x0 + look * 2, big = kind === 2 ? 1.1 : 1, rx = 15 * big, ry = 17.5 * big;
    const cheek = fill(poly(oval(x0 + d * 19, y + 21, 11, 6.5, 30)), blush, ' fill-opacity=".55"');
    if (kind === 3) return cheek + `<path d="M${x - 13},${y + 4}Q${x},${y - 12} ${x + 13},${y + 4}" stroke="${INK}" stroke-width="4.6" fill="none" stroke-linecap="round"/>`;
    if (kind === 4) return cheek + `<path d="M${x - 13},${y + 2}Q${x},${y + 8} ${x + 13},${y + 2}" stroke="${INK}" stroke-width="4.2" fill="none" stroke-linecap="round"/>`;
    if ((kind as number) !== 1) return cheek + fill(poly(oval(x + look * 2, y, 6.4 * big, 8.4 * big, 30)), INK) + fill(poly(oval(x + look * 2 - 2, y - 3, 2.2, 2.6, 12)), '#FFFFFF');
    const white = poly(oval(x, y, rx, ry, 48)), ix = x + look * 4.2, iy = y + 2.5;
    let inner = fill(poly(oval(ix, iy, 10.4 * big, 12 * big, 40)), '#3E63A8') + fill(poly(oval(ix, iy + 1, 6.2 * big, 7.4 * big, 32)), '#1C2440')
      + fill(poly(oval(ix - 3.8, iy - 4.6, 3.6 * big, 3.9 * big, 20)), '#FFFFFF') + fill(poly(oval(ix + 3.6, iy + 4.2, 1.8 * big, 1.9 * big, 14)), '#FFFFFF');
    if (kind === 2) inner += fill(poly(oval(ix + 4.4, iy - 5.2, 1.4, 1.5, 12)), '#FFFFFF');
    const cap = kind === 1 ? `M${x - 22},${y - 24}H${x + 22}V${y - 6 + d * 6}L${x - 22},${y - 6 - d * 5}Z` : '';
    const brow = kind === 1 ? `<path d="M${x - d * 12},${y - 27}Q${x},${y - 30} ${x + d * 12},${y - 21}" stroke="${INK}" stroke-width="3.6" fill="none" stroke-linecap="round"/>` : '';
    const rim = `<path d="${white}" fill="none" stroke="${INK}" stroke-opacity=".22" stroke-width="2.4"/>`;
    return cheek + inside(white, fill(white, '#FFFFFF') + inner + (cap ? fill(cap, lid) + `<path d="M${x - 22},${y - 6 - d * 5}L${x + 22},${y - 6 + d * 6}" stroke="${INK}" stroke-width="3.2"/>` : '')) + rim + brow;
  }).join('');
}
const box = (x: number, y: number, w: number, h: number): [number, number, number, number] => [x, y, w, h];

// ---------- the scene
const OPEN = 2.1, LOOP = 7.6;
const T = { bounce: 0.45, plink: 1.5, pour: 1.95, up: 3.0, away: 3.3, hug: 3.75, melt: 5.05, bow: 5.3, cheer: 5.75, back: 6.6 };
const O = { drift: 1.25, legs: 1.3, land: 1.72 };
/** Down, then up on his toes, arms flung out: happy. */
const BOUNCE: Pose = { py: -8, tall: 1.04, press: -0.02, heel0: 18, heel1: 18, hp: 3, hr: -5, a0: 220, b0: 252, a1: -40, b1: -72 };
/** A drop on the nose: he stops, one hand out palm up, looks up. */
const PLINK: Pose = { py: 2, tall: 1, press: 0, heel0: 0, heel1: 0, hp: 5, hr: 4, hy: -4, a0: 124, b0: 158, w0: 10, a1: 40, b1: 62 };
/** The rain pours: shoulders up, head down, arms pulled in, knees together. */
const HUDDLE: Pose = { px: 2, py: 8, roll: 3, bend: 6, tall: 0.95, press: 0.03, hp: -5, hr: 6, hh: 3, s0: -7, s1: -7, a0: 132, b0: 36, w0: 20, a1: 48, b1: 144, w1: -20, x0: 4, x1: -4 };
/** He looks up at it. */
const LOOK: Pose = { bend: 0, py: 4, tall: 0.98, press: 0.01, hp: 6, hr: -2, hh: 0, hy: 2, s0: -3, s1: -3 };
/** Both arms round his cloud, cheek pressed to it, eyes shut. */
const HUG: Pose = { px: 0, py: 3, roll: 0, bend: 0, tall: 1.0, press: 0.01, hp: 3, hr: -14, hy: 0, hx: -3, s0: 0, s1: 0, a0: 186, b0: 352, w0: 0, a1: 4, b1: 182, w1: 0, x0: 0, x1: 0 };
/** It melts: the squeeze lets go, he looks up. */
const MELT: Pose = { px: 0, py: 2, roll: 0, tall: 1.0, press: 0, hp: 6, hr: 2, hx: 0, hy: 0, a0: 200, b0: 232, w0: 0, a1: -20, b1: -52, w1: 0 };
/** Up off the floor, both arms up. */
const CHEER: Pose = { py: -6, up: 14, tall: 1.05, press: -0.02, hp: 4, hr: -4, a0: 246, b0: 264, a1: -66, b1: -84, heel0: 10, heel1: 10 };

const beats: Move[] = [
  // (the opening: drifting in from the left, low, the legs tucked up into it; down come the legs, and it lands)
  { at: -0.05, in: 0.02, feel: 'soft', to: { go: -460, up: 70, y0: -48, y1: -48, hp: 4, roll: -6 } },
  { at: 0.05, in: O.drift - 0.05, feel: 'soft', to: { go: 0, up: 56, roll: 4 } },
  { at: O.legs, in: 0.22, feel: 'pop', to: { y0: 0, y1: 0, up: 40, roll: 0 } },
  { at: O.land - 0.12, in: 0.12, feel: 'soft', to: { up: 0, press: 0.05, tall: 0.94, py: 6 } },
  { at: O.land, in: 0.3, feel: 'pop', to: { press: 0, tall: 1, py: 0, hp: 0 } },
  // (the round)
  { at: OPEN + T.bounce - 0.18, in: 0.16, feel: 'soft', to: { py: 8, press: 0.03, tall: 0.96 } },
  { at: OPEN + T.bounce, in: 0.2, feel: 'pop', to: BOUNCE },
  { at: OPEN + T.bounce + 0.42, in: 0.18, feel: 'soft', to: { py: 4, tall: 0.98, press: 0.01, heel0: 0, heel1: 0 } },
  { at: OPEN + T.bounce + 0.62, in: 0.18, feel: 'pop', to: BOUNCE },
  { at: OPEN + T.plink, in: 0.16, feel: 'snap', to: PLINK, lag: leads(0, 0.04, 0.06) },
  { at: OPEN + T.pour, in: 0.24, feel: 'snap', to: HUDDLE },
  { at: OPEN + T.up, in: 0.26, feel: 'soft', to: LOOK },
  { at: OPEN + T.hug, in: 0.3, feel: 'soft', to: HUG, lag: leads(0.04, 0, 0.06) },
  { at: OPEN + T.melt, in: 0.3, feel: 'soft', to: MELT },
  { at: OPEN + T.cheer - 0.14, in: 0.14, feel: 'soft', to: { py: 8, press: 0.04, tall: 0.95 } },
  { at: OPEN + T.cheer, in: 0.2, feel: 'pop', to: CHEER },
  { at: OPEN + T.cheer + 0.42, in: 0.18, feel: 'soft', to: { up: 0, py: 4, press: 0.02, tall: 0.98, heel0: 0, heel1: 0 } },
  { at: OPEN + T.back - 0.1, in: 0.22, feel: 'soft', to: { a0: 150, b0: 96, a1: 30, b1: 84 } },
  { at: OPEN + T.back + 0.12, in: 0.34, feel: 'soft', to: 'rest' },
];
/** Rain from the fringe over his forehead (x in his head's picture, size, speed), from the cloud's underside (x in the picture),
 *  and where it splashes on the floor. */
const FACE_RAIN: [number, number, number][] = [[-44, 0.8, 1.9], [-28, 1.1, 1.6], [-12, 0.9, 2.2], [6, 1.2, 1.7], [20, 0.7, 2.4], [34, 1, 1.8], [48, 0.85, 2.1]];
const UNDER_RAIN: [number, number, number][] = [[-128, 0.9, 1.6], [-98, 1, 1.5], [-70, 0.8, 1.85], [-40, 1.1, 1.4], [40, 0.9, 1.7], [70, 1, 1.55], [100, 0.85, 1.9], [130, 1, 1.65]];
const NOSE: P3 = [8, 26, 72];
/** The cloud's hugging lobes: where each turns from (in the cloud's own picture), and the angle it lies at when closed round him. */
const LOBE_P: P2[] = [[-134, 30], [134, 30]], LOBE_A = [20, 160], LOBE_L = 135;
let lid = 0;
const spring = (x: number) => (x <= 0 ? 0 : x >= 1.6 ? 1 : 1 - Math.exp(-4 * x) * Math.cos(5 * x));
function lobeArt(i: 0 | 1, storm: boolean, rest = false): string {
  const [px, py] = LOBE_P[i], a = LOBE_A[i], g = `lg${lid++}`, [top, low, sh, hi] = storm ? ['#C4CFE1', '#8F9FB9', '#55658A', '#DCE4F0'] : ['#FBFDFF', '#C9D5E8', '#7F95BE', '#FFFFFF'];
  const flip = i ? ' scale(1,-1)' : '';
  const fill = storm ? '#D9E1EE' : '#EEF3FA', edge = storm ? '#EEF2F8' : '#FFFFFF', shade = storm ? '#7C8BA8' : '#B7C4DB';
  void g; void top; void low; void sh; void hi;
  const T = (dx: number, dy: number) => `<g transform="translate(${px + dx},${py + dy}) rotate(${a})${flip}">`;
  // one solid shadow on the body under the lobe, then the lobe in one flat, lighter colour with a soft top light
  if (rest) { const A = 'M-14,0C-14,-20 40,-40 96,-42C152,-44 152,44 96,42C40,40 -14,20 -14,0Z';
    return (i ? T(0, 0) + `<path d="${A}" transform="translate(4,-12)" fill="${shade}"/></g>` : '') + T(0, 0) + `<path d="${A}" fill="${fill}"/><ellipse cx="96" cy="${i ? 16 : -16}" rx="40" ry="16" fill="${edge}" fill-opacity=".7"/></g>`; }
  return T(3, 13) + `<ellipse cx="58" cy="0" rx="80" ry="46" fill="${shade}"/></g>` +
    T(0, 0) + `<ellipse cx="58" cy="0" rx="80" ry="46" fill="${fill}"/>` +
    `<ellipse cx="50" cy="${i ? 18 : -18}" rx="56" ry="18" fill="${edge}" fill-opacity=".7"/></g>`;
}
const lobeBox = (i: 0 | 1): [number, number, number, number] => { const [px, py] = LOBE_P[i]; return [px - 200, py - 200, 400, 400]; };
/** The rings of white that spread out from where the lobes meet when the hug works. */
const WHITE_R = [50, 95, 150, 215, 300];

export const cloudA: Costume = {
  id: 'cloudA', who: { body: 2, skin: 4, hair: 2, hairC: 0, head: 0, outfit: 0, hold: 0, beard: 0 }, stance: STANCE, heads: [0, 32], swaps: [15], film: { bg: 'F9DC5C', at: [0, 0], high: 520 },
  own: (F) => ({
    ...Object.fromEntries(FACE_RAIN.map(([x], i) => [`rain${i}`, { on: 'head', at: F.inHead([x, -56, 74])[0] }])),
    ...Object.fromEntries(UNDER_RAIN.map(([x], i) => [`under${i}`, { on: 'waist', at: [x, B + 6, 40] as V3 }])),
    ...Object.fromEntries(UNDER_RAIN.map(([x], i) => [`splash${i}`, { on: 'floor', at: [x, F.ground + 2, 40] as V3 }])),
    nose: { on: 'head', at: F.inHead(NOSE)[0] }, body: { on: 'chest', at: MID }, puddle: { on: 'floor', at: [2, F.ground + 3, 0] as V3 }, bow: { on: 'chest', at: MID }, lobe0: { on: 'chest', at: [...LOBE_P[0], 0] as V3 }, lobe1: { on: 'chest', at: [...LOBE_P[1], 0] as V3 },
  }),
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, L = legTube([18, 17, 15.5, 14, 14]), D = legs.map((q) => tube(L.pts(q), L.w, v, 9));
    const near = F.near, far = F.far, foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, BOOT, '#9E2019', { toes: [[0, 16]] }));
    const cb = box(-250, -230, 500, 390), cdeep = (x: number) => 20 + 30 * Math.sqrt(Math.max(0, 1 - (x / 190) ** 2));
    // (its soft body moves: it sags when gloomy, swells when happy, and its lobes roll slowly round it, each its own way)
    const rad = (p: V3) => { const x = p[0] - 0, y = p[1] - 20, r = Math.hypot(x, y) || 1; return { x: x / r, y: y / r, a: Math.atan2(y, x), u: soft((r - 60) / 90) }; };
    const morph = [k.breath(0.03),
      { by: 'sag', d: (p: V3): V3 => [p[0] * 0.06, (B - p[1]) * 0.07 * soft((B - p[1]) / 80), 0] },
      { by: 'tuckside', d: (p: V3): V3 => { const ax = Math.abs(p[0]), w = Math.max(0, ax - 96) * Math.exp(-(((p[1] - 30) / 46) ** 2)); return [-Math.sign(p[0]) * w * 0.8, 0, 0]; } },
      { by: 'swell', d: (p: V3): V3 => [p[0] * 0.05, -(B - p[1]) * 0.07, 0] },
      // (squeezed in a hug: pulled in round its middle, bulging a little up and down)
      { by: 'squeeze', d: (p: V3): V3 => { const m = Math.exp(-(((p[1] - 10) / 70) ** 2)); return [-p[0] * 0.15 * m, (p[1] - 10) * 0.13 * (1 - m), 0]; } },
      { by: 'wob0', d: (p: V3): V3 => { const q = rad(p), w = Math.cos(q.a * 3) * 4 * q.u * (p[1] < B - 20 ? 1 : 0); return [q.x * w, q.y * w, 0]; } },
      { by: 'wob1', d: (p: V3): V3 => { const q = rad(p), w = Math.sin(q.a * 3) * 4 * q.u * (p[1] < B - 20 ? 1 : 0); return [q.x * w, q.y * w, 0]; } }];
    const eyes: Art[] = [];
    // (its eyes: content, gloomy, beaming in three looks each; hugged; a blink; they ride on the cloud, not on his head)
    [0, 1, 2].forEach((kind) => [-1, 0, 1].forEach((look, j) => eyes.push({ name: `eye${kind}${j}`, svg: eyeArt(kind, look, kind === 1 ? '#A7B5CE' : '#EEF3FB', kind === 1 ? '#8E9FC6' : '#FFB3C4'), on: 'body', placed: true, deep: () => 60, cell: 10, box: box(-60, -140, 120, 90), morph, when: { by: 'ceye', is: kind * 3 + j } })));
    eyes.push({ name: 'eye3', svg: eyeArt(3, 0, '', '#FFB3C4'), on: 'body', placed: true, deep: () => 60, cell: 10, box: box(-60, -140, 120, 90), morph, when: { by: 'ceye', is: 9 } },
      { name: 'eye4', svg: eyeArt(4, 0, '', '#FFB3C4'), on: 'body', placed: true, deep: () => 60, cell: 10, box: box(-60, -140, 120, 90), morph, when: { by: 'ceye', is: 10 } });
    // (his arms come out of the cloud's sides: behind it as he stands, so only what is past its edge shows; round its front in a hug)
    const and = (w: Art['when'], by: string, is: number): Art['when'] => (w ? { ...w, and: { by, is } } : { by, is });
    const arm = (i: 0 | 1, wrap: 0 | 1): Art[] => {
      const x = wrap ? 'F' : '', a = k.arm(i, [16, 15, 13], SLEEVE, { name: `arm${i}${x}`, when: { by: 'storm', is: 0, and: { by: 'tuck', is: 0 } } }) as Art;
      const b = k.arm(i, [16, 15, 13], SLEEVE_S, { name: `armS${i}${x}`, when: { by: 'storm', is: 1, and: { by: 'tuck', is: 0 } } }) as Art;
      const cuff = (t: Tone, st: number, n: string) => { const c = woolCuff(k, i, t, { open: openTo(k, i), c: 14, points: 4, tip: 7 }) as Art; return { ...c, name: `${c.name}${n}${x}`, when: { by: 'storm', is: st, and: { by: 'tuck', is: 0 } } }; };
      return [a, b, cuff(SLEEVE, 0, ''), cuff(SLEEVE_S, 1, 'S'), ...k.hand(i).map((h) => ({ ...h, name: `${h.name}${x}`, when: and(h.when, 'tuck', 0) }))];
    };
    // (where his fingers press into it in the hug: a soft dent, shaded under the fingertips, lit on its far rim)
    const dent = (i: 0 | 1): Art => { const [x, y] = i ? [114, -24] : [-95, 32];
      return { name: `dent${i}`, svg: inside(CLOUD_D, fill(poly(oval(x, y, 15, 10, 40)), '#2E3B5C', ' fill-opacity=".3"') + `<path d="M${x - 16},${y + 6}Q${x},${y + 17} ${x + 16},${y + 6}" stroke="#DCE4F1" stroke-width="3" fill="none" stroke-linecap="round" stroke-opacity=".8"/>`), on: 'body', placed: true, cell: 12, morph, box: box(x - 34, y - 26, 68, 56), when: { by: 'press', is: 1 } }; };
    // (in the hug his arms stay behind the cloud and reach round its sides: only his hands come over the edge onto its front)
    const fronts = (i: 0 | 1): Art[] => [
      k.arm(i, [16, 15, 13], SLEEVE, { name: `armF${i}`, from: 0.7, when: { by: 'storm', is: 0, and: { by: 'wrap', is: 1 } } }) as Art,
      k.arm(i, [16, 15, 13], SLEEVE_S, { name: `armSF${i}`, from: 0.7, when: { by: 'storm', is: 1, and: { by: 'wrap', is: 1 } } }) as Art,
      ...[[SLEEVE, 0, ''], [SLEEVE_S, 1, 'S']].map(([t, st, n]) => { const c = woolCuff(k, i, t as Tone, { open: openTo(k, i), c: 14, points: 4, tip: 7 }) as Art; return { ...c, name: `${c.name}${n}F`, when: { by: 'storm', is: st as number, and: { by: 'wrap', is: 1 } } }; }),
      ...k.hand(i).map((h) => ({ ...h, name: `${h.name}F`, when: and(h.when, 'wrap', 1) }))];
    const at = (n: string) => F.own[n].at;
    return [
      ...k.floor({ rx: 76, tint: '#3B4A6E' }).slice(0, 1),
      // (the puddle the rain makes round his boots)
      { name: 'puddle', svg: fill(poly(oval(at('puddle')[0], at('puddle')[1], 88, 11, 60)), '#8FCBF2', ' fill-opacity=".9"') + fill(poly(oval(at('puddle')[0] - 22, at('puddle')[1] - 2, 30, 3.2, 30)), '#D8F0FF', ' fill-opacity=".9"'), on: 'puddle', placed: true, cell: 20, box: box(at('puddle')[0] - 92, at('puddle')[1] - 14, 184, 28), when: { by: 'wet', is: 1 } },
      // (the rainbow, behind the cloud: it grows out on both sides)
      { name: 'bow', svg: bowArt(MID), on: 'bow', placed: true, cell: 14, box: box(MID[0] - 226, MID[1] - 236, 452, 286), when: { by: 'shine', is: 1 } },
      ...arm(0, 0), ...arm(1, 0),
      { name: 'legFar', svg: mass([D[far]], BOOT, { dx: -8, dy: -4 }), on: (p) => F.leg(far, p[0], p[1]), cell: 7 }, foot(far),
      { name: 'legNear', svg: mass([D[near]], BOOT, { dx: -8, dy: -4 }), on: (p) => F.leg(near, p[0], p[1]), cell: 7 }, foot(near),
      { name: 'cloud', svg: cloudArt(false), box: cb, deep: cdeep, on: 'body', morph, cell: 10, placed: true, when: { by: 'storm', is: 0 } },
      { name: 'cloudStorm', svg: cloudArt(true), box: cb, deep: cdeep, on: 'body', morph, cell: 10, placed: true, when: { by: 'storm', is: 1 } },
      // (white again, from where his hands are: rings of the bright cloud spreading out over the grey one)
      ...WHITE_R.map((R, k): Art => ({ name: `white${k}`, svg: `${[-1, 1].map((d) => `<radialGradient id="cwg${k}${d}" cx="${d * 6}" cy="78" r="${R}" gradientUnits="userSpaceOnUse"><stop offset=".6" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`).join('')}<mask id="cw${k}"><rect x="-300" y="-300" width="600" height="600" fill="url(#cwg${k}-1)"/><rect x="-300" y="-300" width="600" height="600" fill="url(#cwg${k}1)"/></mask><g mask="url(#cw${k})">${cloudArt(false)}</g>`, box: cb, deep: (x: number) => cdeep(x) + 0.002 + k * 0.001, on: 'body', morph, cell: 10, placed: true, when: { by: 'storm', is: 1 }, fade: `w${k}` })),
      ...eyes,
      // (the rain from its underside, falling straight down onto his boots, and where it splashes)
      ...UNDER_RAIN.map(([, z], i): Art => ({ name: `under${i}`, svg: dropArt(at(`under${i}`)[0], at(`under${i}`)[1], z), on: `under${i}`, cell: 40, placed: true, when: { by: 'rain', is: 1 } })),
      ...UNDER_RAIN.map((_, i): Art => ({ name: `splash${i}`, svg: splashArt(at(`splash${i}`)[0], at(`splash${i}`)[1], 0.9), on: `splash${i}`, cell: 40, placed: true, when: { by: 'rain', is: 1 } })),
      // (the cloud's own arms: its side lobes curl forward round him and close below his face)
      ...([0, 1] as const).flatMap((i) => [false, true].map((st): Art => ({ name: `lobe${i}${st ? 'S' : ''}R`, svg: lobeArt(i, st, true), on: `lobe${i}`, placed: true, cell: 10, deep: () => 70 + i, box: lobeBox(i), when: { by: 'lobe', is: 2, and: { by: 'storm', is: st ? 1 : 0 } } }))),
      ...([0, 1] as const).flatMap((i) => [false, true].map((st): Art => ({ name: `lobe${i}${st ? 'S' : ''}`, svg: lobeArt(i, st), on: `lobe${i}`, placed: true, cell: 10, deep: () => 70 + i, box: lobeBox(i), when: { by: 'lobe', is: 1, and: { by: 'storm', is: st ? 1 : 0 } } }))),
      ...([0, 1] as const).map((i): Art => ({ name: `lobe${i}W`, svg: lobeArt(i, false), on: `lobe${i}`, placed: true, cell: 10, deep: () => 70.5 + i, box: lobeBox(i), when: { by: 'lobe', is: 1, and: { by: 'storm', is: 1 } }, fade: 'w0' })),
      HEAD,
      // (the rain from the fringe over his forehead: straight down over his face; a splash on his nose)
      ...FACE_RAIN.map(([, z], i): Art => ({ name: `rain${i}`, svg: dropArt(at(`rain${i}`)[0], at(`rain${i}`)[1], z), on: `rain${i}`, cell: 40, placed: true, when: { by: 'rain', is: 1 } })),
      { name: 'noseSplash', svg: splashArt(at('nose')[0], at('nose')[1], 0.7), on: 'nose', cell: 40, placed: true, when: { by: 'rain', is: 1 } },
    ];
  },
  head(f, v, k, s) {
    const hb = box(-150, -180, 300, 290), [well, face] = HOOD.pieces(f, v, {}) as [Art, Art, Art], hole = HOOD.hole(v);
    const ring = [...HOOD.roll(v).matchAll(/(-?[\d.]+)[ ,](-?[\d.]+)/g)].map((m) => [+m[1], +m[2]] as P2), cxr = ring.reduce((a, p) => a + p[0], 0) / ring.length, cyr = ring.reduce((a, p) => a + p[1], 0) / ring.length;
    const puffs = (t: Tone) => { let o = ''; const top = ring.filter((p) => p[1] < cyr - 6).sort((a, b) => Math.atan2(a[1] - cyr, a[0] - cxr) - Math.atan2(b[1] - cyr, b[0] - cxr)); const N = 4; for (let j = 0; j < N; j++) { const p = top[Math.floor(((j + 0.5) / N) * top.length)], r = [24, 30, 28, 22][j], dd = Math.hypot(p[0] - cxr, p[1] - cyr) || 1, q: P2 = [p[0] + ((p[0] - cxr) / dd) * r * 0.55, p[1] + ((p[1] - cyr) / dd) * r * 0.55]; o += poly(oval(q[0], q[1], r, r * 0.92, 28)); } return fill(o, t.c) + inside(o, fill(shift(o, -5, -7), t.hi ?? '#FFFFFF', ' fill-opacity=".35"') + fill(shift(o, 4, 9), t.sh, ' fill-opacity=".1"')); };
    const rim = (t: Tone): string => inside(`M-400,-400H400V400H-400Z${hole}`, `<path d="${HOOD.roll(v)}${hole}" fill-rule="evenodd" fill="${t.c}"/>` + puffs(t)) + inside(hole, `<path d="M-300,-300H300V300H-300Z${shift(hole, 0, 6)}" fill-rule="evenodd" fill="${t.sh}" fill-opacity=".18"/>`);
    void s; void k;
    return [well, face, { name: 'rim', svg: rim(WHITE), on: 'head', deep: HOOD.deep(v), cell: 9, box: hb, when: { by: 'stormhead', is: s * 2 } }, { name: 'rimS', svg: rim(STORM), on: 'head', deep: HOOD.deep(v), cell: 9, box: hb, when: { by: 'stormhead', is: s * 2 + 1 } }];
  },
  play: {
    open: OPEN, loop: LOOP, beats, lag: {}, unrest: { speed: 0.9 }, breaths: 4,
    faces: {
      // (drifting in: a sly grin; landing: wide eyes)
      sly: { xp: 'happy', gaze: [0.6, -0.1] }, whee: { xp: 'excited', gaze: [0, -0.3], act: { mouth: 'cheer' } },
      grin: { xp: 'happy', gaze: [0, -0.2] }, hop: { xp: 'excited', gaze: [0.1, -0.4], act: { mouth: 'cheer' } },
      what: { xp: 'wow', gaze: [0.1, -0.9], act: { mouth: 'oh' } }, wet: { xp: 'think', gaze: [0, 0.5], act: { mouth: 'worry' } },
      sad: { xp: 'sleepy', gaze: [0, -1], act: { mouth: 'worry' } }, love: { xp: 'peace', gaze: [0, 0], act: { mouth: 'smile' } },
      wow: { xp: 'wow', gaze: [0.1, -1], act: { mouth: 'gasp' } }, yay: { xp: 'excited', gaze: [0, -0.6], act: { mouth: 'cheer' } }, part: { xp: 'excited', gaze: [0, -0.4], act: { mouth: 'part' } },
    },
    mood: [[0, 'sly'], [O.legs, 'whee'], [OPEN - 0.12, 'part'], [OPEN - 0.06, 'grin'], [OPEN + T.bounce - 0.1, 'grin'], [OPEN + T.bounce, 'hop'], [OPEN + T.bounce + 0.95, 'grin'],
      [OPEN + T.plink - 0.04, 'grin/shut'], [OPEN + T.plink + 0.04, 'what'], [OPEN + T.pour, 'wet'], [OPEN + T.up, 'sad'], [OPEN + T.hug, 'love'], [OPEN + T.melt + 0.1, 'part'], [OPEN + T.melt + 0.16, 'wow'],
      [OPEN + T.cheer, 'yay'], [OPEN + T.back - 0.1, 'part'], [OPEN + T.back - 0.04, 'grin'], [OPEN + T.back + 0.6, 'grin/half'], [OPEN + T.back + 0.64, 'grin/shut'], [OPEN + T.back + 0.7, 'grin']],
    hands: [[[0, 'loose'], [O.legs, 'open'], [OPEN - 0.35, 'loose'], [OPEN + T.bounce - 0.1, 'loose'], [OPEN + T.bounce, 'open'], [OPEN + T.plink, 'flat'], [OPEN + T.pour, 'fist'], [OPEN + T.hug, 'open'], [OPEN + T.cheer, 'open'], [OPEN + T.back, 'loose']],
      [[0, 'loose'], [O.legs, 'open'], [OPEN - 0.35, 'flat'], [OPEN + T.bounce - 0.1, 'flat'], [OPEN + T.bounce, 'open'], [OPEN + T.plink, 'loose'], [OPEN + T.pour, 'fist'], [OPEN + T.hug, 'open'], [OPEN + T.cheer, 'open'], [OPEN + T.back, 'flat']]],
    play({ C, beats, t }) {
      // (drifting, it bobs; on the floor the cloud's own breathing is slow)
      if (t < O.legs) { C.up += Math.sin(t * 7) * 5; C.roll += Math.sin(t * 5) * 2; }
      const shiver = beats(OPEN + T.pour + 0.25, 8, 0.09) * (1 - soft((t - OPEN - T.up) / 0.2)); C.px += shiver * 1.4; C.hr += shiver * 1.2;
      { const o = t - OPEN, h = soft((o - T.hug - 0.25) / 0.2) * (1 - soft((o - T.melt + 0.1) / 0.2)), w = Math.sin((o - T.hug - 0.25) * Math.PI * 2 / 0.75); C.roll = (C.roll ?? 0) + w * 3 * h; C.px += w * 4 * h; C.hr += w * 3 * h; }
    },
    own(q: Now) {
      const { t, p, P, F, C } = q, o = t - OPEN, ramp = (a: number, b: number, d: number) => soft((o - a) / d) * (1 - soft((o - b) / d));
      // (its mood: 0 content, 1 gloomy, 2 hugged, 3 beaming)
      const m = o < T.plink - 0.25 ? 0 : o < T.hug + 0.1 ? 1 : o < T.melt + 0.42 ? 2 : o < T.back + 0.3 ? 3 : 0, storm = m === 1 || m === 2 ? 1 : 0;
      p.stormhead = p.head * 2 + storm; p.storm = storm; p.rain = o > T.plink - 0.3 && o < T.melt ? 1 : 0; p.shine = o > T.bow && o < T.back + 0.45 ? 1 : 0;
      // (its eyes: which drawing, which way they look, its blinks)
      const blink = [OPEN + 0.95, OPEN + T.back + 0.8, 0.5].some((b) => Math.abs(t - b) < 0.07), look = m === 1 ? (o < T.away ? 0 : 2) : m === 0 ? (t < O.land ? 2 : 1) : 1;
      const id = blink && m !== 2 ? 10 : m === 2 ? 9 : m === 3 ? 6 + look : m === 1 ? 3 + look : look;
      p.ceye = id; WHITE_R.forEach((_, k) => { p[`w${k}`] = soft((o - (T.melt - 0.06 + k * 0.08)) / 0.1); }); p.wrap = o > T.hug + 0.06 && o < T.melt + 0.12 ? 1 : 0; p.press = o > T.hug + 0.32 && o < T.melt - 0.05 ? 1 : 0;
      // (its puffs: they swell when it is happy, sag when gloomy, squash in the hug and in his bounces, and wobble each its own way)
      const swell = -ramp(T.plink - 0.25, T.hug + 0.1, 0.4) + 1.1 * ramp(T.melt, T.back, 0.35), hug = ramp(T.hug, T.melt, 0.25), bob = (C.py ?? 0) * 0.004 - (C.up ?? 0) * 0.002;
      // (the cloud itself stays level: it follows his chest, but only leans a touch with him, never tips)
      { const a = place(P.pelvis, F.rests.pelvis, MID), lean = 0, sq = 1 - 0.04 * hug + bob * 0.5; P.body = mat([Math.cos(lean) * (2 - sq), -Math.sin(lean) * sq, 0, Math.sin(lean) * (2 - sq), Math.cos(lean) * sq, 0, 0, 0, 1], [a[0], a[1] + 4 * hug, 0]); }
      // (its body: sags grey, swells bright, and its lobes roll round it slowly, three waves a round so it joins)
      p.sag = Math.max(0, -swell); p.swell = Math.max(0, swell); p.squeeze = hug - (o > T.melt ? 0.75 * Math.exp(-(o - T.melt) / 0.2) * Math.sin(((o - T.melt) / 0.32) * Math.PI) : 0); { const w = ((t - OPEN) / LOOP) * Math.PI * 2 * 2; p.wob0 = Math.cos(w); p.wob1 = Math.sin(w); }
      { // (the lobes: they curl round him through below, close with a little overshoot, rock with him, then spring open)
        const cl = o < T.hug - 0.1 ? 0 : o < T.melt ? spring((o - T.hug + 0.1) / 0.42) : Math.max(0, 1 - soft((o - T.melt) / 0.26)), Rb = P.body;
        p.lobe = cl > 0.5 ? 1 : 2; p.tuckside = 0; p.tuck = 1;
        if (p.tuck) { p.hand0 = -1; p.hand1 = -1; }
        ([0, 1] as const).forEach((i) => {
          const k = Math.max(0, cl), sL = 0.6 + 0.4 * Math.min(1, k), sW = 0.86 + 0.14 * Math.min(1, k), d = (1 - Math.min(1, k)) * (i ? -1.5 : 4.1), a = (LOBE_A[i] * Math.PI) / 180;
          const ca = Math.cos(a), sa = Math.sin(a), cd = Math.cos(d), sd = Math.sin(d);
          // (in the picture: turn by d, then stretch sL along the lobe and sW across it)
          const S = [ca * ca * sL + sa * sa * sW, ca * sa * (sL - sW), ca * sa * (sL - sW), sa * sa * sL + ca * ca * sW];
          const L = [cd * S[0] - sd * S[2], cd * S[1] - sd * S[3], sd * S[0] + cd * S[2], sd * S[1] + cd * S[3]];
          const R = [Rb[0] * L[0] + Rb[1] * L[2], Rb[0] * L[1] + Rb[1] * L[3], Rb[2], Rb[3] * L[0] + Rb[4] * L[2], Rb[3] * L[1] + Rb[4] * L[3], Rb[5], Rb[6], Rb[7], Rb[8]];
          P[`lobe${i}`] = mat(R, place(Rb, MID, [...LOBE_P[i], 0] as V3));
        });
      }
      // (the rain: a first drop onto his nose, then it pours; straight down, as rain falls)
      const away = (n: string) => mat([1, 0, 0, 0, 1, 0, 0, 0, 1], [F.own[n].at[0], 900, 0]), first = o < T.pour;
      let nose = 0;
      FACE_RAIN.forEach(([x, z, sp], i) => {
        const n = `rain${i}`; if (!p.rain || i !== 3 || o > T.hug - 0.15) { P[n] = away(n); return; }
        const ph = first ? Math.min(1, Math.max(0, (o - (T.plink - 0.3)) / 0.3)) : ((o - T.pour) * sp + i * 0.37) % 1, toNose = i === 3 || i === 2, fall = toNose ? NOSE[1] + 56 : 128;
        const top = place(P.head, F.rests.head, F.own[n].at), g = Math.min(1, ph / 0.12) * (toNose && ph > 0.97 ? 0 : 1);
        P[n] = mat([g, 0, 0, 0, g, 0, 0, 0, 1], [top[0], top[1] + ph * fall, 0]);
        if (toNose) nose = Math.max(nose, first ? (o > T.plink - 0.02 ? 1 - soft((o - T.plink) / 0.25) : 0) : ph < 0.18 ? Math.sin((ph / 0.18) * Math.PI) : 0);
        void x; void z;
      });
      const nz = place(P.head, F.rests.head, F.own.nose.at); P.nose = p.rain ? mat([nose, 0, 0, 0, nose, 0, 0, 0, 1], nz) : away('nose');
      UNDER_RAIN.forEach(([, , sp], i) => {
        const n = `under${i}`, sn = `splash${i}`; if (!p.rain || first) { P[n] = away(n); P[sn] = away(sn); return; }
        const ph = ((o - T.pour) * sp + i * 0.29) % 1, top = place(P.waist, F.rests.waist, F.own[n].at), ground = place(P.floor, F.rests.floor, F.own[sn].at);
        P[n] = mat([1, 0, 0, 0, 1, 0, 0, 0, 1], [top[0], top[1] + ph * (ground[1] - top[1] - 4), 0]);
        const sp1 = ph < 0.2 && o - T.pour > 0.3 ? Math.sin((ph / 0.2) * Math.PI) : 0; P[sn] = mat([sp1, 0, 0, 0, sp1, 0, 0, 0, 1], [top[0], ground[1], 0]);
      });
      const pd = ramp(T.pour, T.melt + 0.5, 0.6); p.wet = pd > 0.01 ? 1 : 0; P.puddle = mat([pd, 0, 0, 0, pd, 0, 0, 0, 1], place(P.floor, F.rests.floor, F.own.puddle.at));
      // (the rainbow grows out from behind the cloud and sinks back)
      const g = soft((o - T.bow) / 0.45) * (1 - soft((o - T.back) / 0.4)), b = place(P.chest, F.rests.chest, MID);
      P.bow = mat([g, 0, 0, 0, g, 0, 0, 0, 1], [b[0], b[1] + (1 - g) * 40, 0]);
    }
  },
};
