// A horse's four legs under a rider: each one a band bent round its real joints (haunch, stifle, hock, fetlock behind; shoulder,
// knee, fetlock in front), its hoof put down where it stands. A hoof on the floor stays where it is while the horse moves over it;
// a front leg can also be held up and folded (`free`), from the horse's own shoulder.
import { fill, leaf, line, mass, poly, soften, type P2, type P3, type Tone } from '../../costume3d';
import type { Art, Kit, Piece } from '../kit/build';
import { D, soft, turned as turn } from '../kit/frame';
import type { Now } from '../kit/build';
import { mat, place, type Mat, type V3 } from '../../rig/skeleton';

/** `root`: where it leaves the body, `sole`: the middle of its hoof on the floor, both as they are drawn. */
export interface Leg { id: string; hind: boolean; near: boolean; root: P2; sole: P2; long: number[] }
export const LEGS: Leg[] = [
  { id: 'hf', hind: true, near: false, root: [-44, 128], sole: [-44, 203], long: [31, 30, 25] }, { id: 'ff', hind: false, near: false, root: [84, 134], sole: [88, 203], long: [32, 26] },
  { id: 'hn', hind: true, near: true, root: [-66, 130], sole: [-78, 208], long: [31, 30, 25] }, { id: 'fn', hind: false, near: true, root: [70, 138], sole: [62, 208], long: [32, 26] },
];
const N = 11, HIGH = 15, long = (l: Leg) => l.long[1] + l.long[2];
/** Its haunch, from the hip down to the stifle: round, the leg comes out from under it. Drawn straight down from the hip. */
function haunch(l: Leg, coat: Tone, warm: P3): string {
  const [x, y] = l.root, L = l.long[0], T: P2[] = soften([[x + 22, y - 8], [x + 24, y + 6], [x + 20, y + L - 2], [x + 6, y + L + 11], [x - 9, y + L + 7], [x - 21, y + L - 9], [x - 25, y + 6]], 8);
  // (no line at the top: there it is one with the rump)
  return mass([poly([...T, ...soften([[x - 25, y + 6], [x - 22, y - 14], [x - 6, y - 24], [x + 14, y - 20], [x + 22, y - 8]], 8)])], { ...coat, ink: undefined, hi: undefined }, { dx: -7, dy: -7, dusk: warm }) + line(poly(T, false), coat.ink!, 2.7);
}
/** Its forearm, from the shoulder to the knee: thick above, the knee a round cap that sits over the lower leg. Drawn straight down. */
function forearm(l: Leg, coat: Tone, warm: P3): string {
  const [x, y] = l.root, L = l.long[0], T: P2[] = soften([[x + 19, y - 2], [x + 16.5, y + L * 0.56], [x + 14.5, y + L - 3], [x + 11, y + L + 9], [x, y + L + 13], [x - 11, y + L + 9], [x - 13.4, y + L - 2], [x - 14.6, y + L * 0.5], [x - 18, y - 2]], 8);
  // (no line at the top: there it is one with the chest)
  return mass([poly([...T, ...soften([[x - 18, y - 2], [x - 15, y - 13], [x - 3, y - 18], [x + 13, y - 13], [x + 19, y - 2]], 8)])], { ...coat, ink: undefined, hi: undefined }, { dx: -6, dy: -5, dusk: warm }) + line(poly(T, false), coat.ink!, 2.7);
}
/** Its lower front leg, from the knee to the fetlock. */
function shin(l: Leg, coat: Tone, warm: P3): string {
  const [x, y0] = l.root, y = y0 + l.long[0], L = l.long[1];
  return mass([poly(soften([[x, y - 9], [x + 11.6, y - 2], [x + 10.6, y + L * 0.5], [x + 11, y + L], [x, y + L + 5], [x - 11, y + L], [x - 10.6, y + L * 0.5], [x - 11.6, y - 2], [x, y - 9]], 7))], coat, { dx: -5, dy: 0, dusk: warm });
}
/** A hind leg below its haunch, as one band: how wide it is at each place, seen from the side (`y` up: what is behind it when it stands). */
function band(l: Leg, coat: Tone, warm: P3): string {
  const W = [[0, 11, 13], [0.2, 12, 14], [0.42, 11.4, 12.6], [0.54, 10.6, 14.6], [0.64, 9.8, 11], [0.84, 9.4, 9.4], [1, 10.6, 10.6]], L = long(l);
  const front = soften(W.map(([t, a]): P2 => [t * L, -a]), 7), back = soften(W.map(([t, , b]): P2 => [t * L, b]), 7);
  return mass([poly([...front, ...back.reverse()])], coat, { dx: 0, dy: 6, dusk: warm });
}
/** The near hind quarter of a horse that stands on its hind legs, drawn once more for that pose and as one shape: from the croup down to the
 *  knee in front, back to the hock, down into the hair. (The round haunch over a folded leg reads as two round halves from behind.) */
const REAR = { hip: [-70.8, 125.3] as P2, stifle: [-57.1, 153.1] as P2, hock: [-82.2, 169.4] as P2, tilt: -51.5 };
function quarter(coat: Tone, warm: P3): string {
  const back = soften([[-66, 90], [-84, 97], [-98, 110], [-105, 125], [-104, 140], [-98.5, 153], [-96.5, 161], [-99, 169], [-95, 176], [-88, 183], [-85.6, 193]], 8), front = soften([[-63, 193], [-63, 184], [-65.5, 176.5], [-57, 168.5], [-45, 161], [-37.4, 152], [-34.6, 142], [-36, 126], [-34, 104]], 8);
  return mass([poly([...back, ...front])], { ...coat, ink: undefined, hi: undefined }, { dx: -8, dy: -6, dusk: warm }) + line(poly(back, false), coat.ink!, 2.7) + line(poly(front, false), coat.ink!, 2.7);
}
const FAR = '#9A452B', far = (t: Tone): Tone => ({ ...t, c: t.back ?? t.c, hi: undefined });
const rise = (y: number, a: number, b: number) => soft((y - a) / (b - a));
/** It goes with the body above, with the haunch in front, and with the hock below. */
export const rearArt = (coat: Tone, warm: P3, when: Art['when']): Art => ({ name: 'quarter', svg: quarter(coat, warm), cell: 7, placed: true, when, on: ([x, y]) => { const low = rise(y - 0.35 * (x + 70), 156, 172), knee = rise(y + 0.5 * (x + 70), 122, 158) * (1 - low); return [['q_top', 1 - low - knee], ['q_knee', knee], ['q_hock', low]]; } });
/** The hoof, its fetlock at 0,0, and the long hair that falls over it. */
const hoofArt = (t: Tone) => { const y = HIGH; return mass([poly([...soften([[-11, y - 17], [9.5, y - 17], [15, y - 7], [18, y - 2.4]], 6), [17.6, y - 0.6], [16, y], [-13.4, y], [-15, y - 0.6], [-15.4, y - 2.4], ...soften([[-15.4, y - 2.4], [-14, y - 9], [-11, y - 17]], 5)])], t, { dx: -5, dy: -2, shine: fill(leaf([[-9, y - 9], [-9.8, y - 4]], 2.8, true), '#C9A2C6', ' fill-opacity=".8"') }); };
const hairArt = (t: Tone) => {
  const tips: P2[] = []; for (let j = 0; j <= 32; j++) { const u = (j / 32) * 4, c = Math.min(3, Math.floor(u)), q = u - c, up = q < 0.6 ? q / 0.6 : (1 - q) / 0.4; tips.push([-15 + 31 * (j / 32) - 2 * up, -2 + [8, 12, 11, 7][c] * up ** 0.8]); }
  return mass([poly([[-9, -20], [-13, -12], [-15, -2], ...tips, [16, -2], [13.4, -11], [10, -19], [6, -12], [2, -22], [-3, -13]])], t, { dx: -6, dy: -1 });
};

/** What a leg is made of; `when`: in front of the blanket or behind it; `up`: when its haunch is there (not while the horse stands on its hind legs). */
export function legArt(k: Kit, l: Leg, tones: { coat: Tone; hair: Tone; hoof: Tone; warm: P3 }, when?: Art['when'], name = l.id, up?: Art['when']): Piece[] {
  const c = l.near ? tones.coat : { ...far(tones.coat), c: FAR }, at = `<g transform="translate(${l.sole[0]} ${l.sole[1] - HIGH})">`;
  const art = (part: string, svg: string, cell: number): Art => ({ name: `${part}-${name}`, svg, on: `${part}_${l.id}`, cell, placed: true, when });
  const foot = [art('hoof', `${at}${hoofArt(tones.hoof)}</g>`, 14), art('hair', `${at}${hairArt(l.near ? tones.hair : { ...tones.hair, c: tones.hair.back ?? tones.hair.c })}</g>`, 9)];
  if (!l.hind) return [art('shin', shin(l, c, tones.warm), 12), ...foot, art('fore', forearm(l, c, tones.warm), 12)];
  return [{ ...k.ribbon(l.id, band(l, c, tones.warm), { long: long(l), wide: 46, n: N, cols: 44, when: l.near ? up : when, always: true }), name: `leg-${name}` }, { ...art('haunch', haunch(l, c, tones.warm), 12), when: up ?? when }, ...foot];
}
/** Its own bones: every hoof and the hair over it, and the shade under each. */
export const legBones = () => ({ ...Object.fromEntries(['q_top', 'q_knee', 'q_hock'].map((b) => [b, { on: 'barrel', at: [0, 0, 0] as V3 }])), ...Object.fromEntries(LEGS.flatMap((l) => {
  const bone = (part: string, x: number, y: number) => [`${part}_${l.id}`, { on: 'barrel', at: [x, y, 0] as V3 }], [x, y] = l.root;
  return [bone('hoof', l.sole[0], l.sole[1] - HIGH), bone('hair', l.sole[0], l.sole[1] - HIGH), bone('shade', ...l.sole), ...(l.hind ? [bone('haunch', x, y)] : [bone('fore', x, y), bone('shin', x, y + l.long[0])])];
})) });
export const legShades = (): Art[] => LEGS.map((l) => ({ name: `shade-${l.id}`, svg: `<ellipse cx="${l.sole[0] + 1}" cy="${l.sole[1] - 1}" rx="24" ry="5" fill="#16243F" fill-opacity=".22"/>`, on: `shade_${l.id}`, cell: 60, placed: true, always: true, plain: true }));

/** A line through three joints, its corner rounded: the bend starts `r` before the joint and ends `r` after it. */
function bent([a, b, c]: P2[], r: number): P2[] {
  const to = (p: P2, q: P2, k: number): P2 => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = Math.min(k, d * 0.9) / d; return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; }, s = to(b, a, r), e = to(b, c, r), b2: P2 = [b[0] * 1.24 - (s[0] + e[0]) * 0.12, b[1] * 1.24 - (s[1] + e[1]) * 0.12];
  return [a, ...Array.from({ length: 13 }, (_, i): P2 => { const t = i / 12, k = 1 - t; return [k * k * s[0] + 2 * k * t * b2[0] + t * t * e[0], k * k * s[1] + 2 * k * t * b2[1] + t * t * e[1]]; }), c];
}
/** Where a leg is now: `x`, `y` how far its hoof is from its place, `turn` how far the hoof is tipped (its toe down: above 0); `free`: how
 *  much it is held up instead, its upper part turned `up` degrees forward from straight down and folded `fold` degrees at the knee. */
export interface Held { x: number; y: number; turn: number; free?: number; up?: number; fold?: number }
export function stand({ P, F, L }: Now, body: Mat, held: Record<string, Held>): void {
  const tilt = Math.atan2(body[3], body[0]), dir = (a: number): P2 => [-Math.sin(a), Math.cos(a)], add = (a: P2, d: P2, k: number): P2 => [a[0] + d[0] * k, a[1] + d[1] * k], mix2 = (a: P2, b: P2, k: number): P2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  for (const l of LEGS) {
    const h = held[l.id], out = 26 * (h.free ?? 0), r = place(body, F.rests.barrel, [l.root[0] + out, l.root[1] - out * 0.4, 0]), A: P2 = [r[0], r[1]], a = h.turn * D, sole: P2 = [l.sole[0] + h.x, l.sole[1] + h.y], toe = h.turn > 0 ? 14 : -12, tip: P2 = [sole[0] + toe, sole[1]];
    // (a tipped hoof turns about its toe or its heel, whichever is on the floor)
    let J: P2 = [tip[0] - toe * Math.cos(a) + HIGH * Math.sin(a), tip[1] - toe * Math.sin(a) - HIGH * Math.cos(a)], hoof = a;
    const two = (from: P2, to: P2, p: number, q: number, way: 1 | -1): P2 => { const dx = to[0] - from[0], dy = to[1] - from[1], d = Math.min(Math.hypot(dx, dy), (p + q) * 0.998) || 1, c = Math.acos(Math.max(-1, Math.min(1, (p * p + d * d - q * q) / (2 * p * d)))), g = Math.atan2(dy, dx) - way * c; return [from[0] + Math.cos(g) * p, from[1] + Math.sin(g) * p]; };
    let pts: P2[];
    if (l.hind) {
      const [p, q, c] = l.long, d = Math.hypot(J[0] - A[0], J[1] - A[1]), lean = (12 + 34 * soft((78 - d) / 34)) * D + a * 0.5, hock: P2 = [J[0] - Math.sin(lean) * c, J[1] - Math.cos(lean) * c];
      const stifle = two(A, hock, p, q, 1); pts = [stifle, hock, J];
      if (l.near) {
        // (each part of the drawing for the hind legs turns about its own joint from where it was drawn)
        const to = (bone: string, from: P2, now: P2, d: number) => { const R = turn(d), c = Math.cos(d * D), s = Math.sin(d * D); P[bone] = mat(R, [now[0] - c * from[0] + s * from[1], now[1] - s * from[0] - c * from[1], 0]); }, way = (a: P2, b: P2) => Math.atan2(a[0] - b[0], b[1] - a[1]) / D;
        to('q_top', REAR.hip, A, tilt / D - REAR.tilt); to('q_knee', REAR.stifle, stifle, way(A, stifle) - way(REAR.hip, REAR.stifle)); to('q_hock', REAR.hock, hock, 0);
      }
      P[`haunch_${l.id}`] = mat(turn(Math.atan2(A[0] - stifle[0], stifle[1] - A[1]) / D), [A[0], A[1], 0]);
    } else {
      const f = h.free ?? 0, big = 1 + 0.5 * f, [p, q] = l.long.map((n) => n * big); let knee = two(A, J, p, q, 1);
      if (f > 0) { const u = tilt - (h.up ?? 0) * D, v = u + (h.fold ?? 0) * D, K = add(A, dir(u), p), E = add(K, dir(v), q); knee = mix2(knee, K, f); J = mix2(J, E, f); J[1] = Math.min(J[1], l.sole[1] - HIGH); hoof = a * (1 - f) + (v + 0.35) * f; }
      // (as far as it reaches: high up it hangs over the floor)
      const far = Math.hypot(J[0] - A[0], J[1] - A[1]) / ((p + q) * 1.1); if (far > 1) { J = [A[0] + (J[0] - A[0]) / far, A[1] + (J[1] - A[1]) / far]; knee = two(A, J, p, q, 1); }
      // (a held-up leg is nearer to us: longer, and a little thicker)
      const limb = (a: P2, b: P2, n: number): Mat => { const w = 1 + 0.12 * f, d = Math.hypot(b[0] - a[0], b[1] - a[1]), k = d / n, u = (b[0] - a[0]) / d, v = (b[1] - a[1]) / d; return mat([v * w, u * k, 0, -u * w, v * k, 0, 0, 0, 1], [a[0], a[1], 0]); };
      P[`fore_${l.id}`] = limb(A, knee, l.long[0]); P[`shin_${l.id}`] = limb(knee, J, l.long[1]); pts = [A, knee, J];
    }
    // (one smooth line through its joints, its points evenly spread)
    if (l.hind) { const S = bent(pts, 9), far = S.map((s, i) => (i ? Math.hypot(s[0] - S[i - 1][0], s[1] - S[i - 1][1]) : 0)); for (let i = 1; i < far.length; i++) far[i] += far[i - 1];
    // (the far leg of a horse that stands up goes on under the blanket: there is no haunch over it then)
    const up = l.near ? 0 : soft((-tilt / D - 12) / 14);
    const all = far[far.length - 1]; L[l.id] = Array.from({ length: N }, (_, j): V3 => { if (up && !j) return [pts[0][0] + (A[0] - pts[0][0]) * up, pts[0][1] + (A[1] - pts[0][1]) * up, 0]; const w = up ? (all * (j - 1 + 1 - up)) / (N - 2 + 1 - up) : (all * j) / (N - 1); let i = 1; while (i < far.length - 1 && far[i] < w) i++; const u = (w - far[i - 1]) / (far[i] - far[i - 1] || 1); return [S[i - 1][0] + (S[i][0] - S[i - 1][0]) * u, S[i - 1][1] + (S[i][1] - S[i - 1][1]) * u, 0]; }); }
    const e = pts[pts.length - 2], shin = Math.atan2(J[0] - e[0], J[1] - e[1]), up = Math.max(0, F.ground - (J[1] + HIGH)) ;
    P[`hoof_${l.id}`] = mat(turn(hoof / D), [J[0], J[1], 0]); P[`hair_${l.id}`] = mat(turn((-shin * 0.7 + hoof * 0.3) / D), [J[0], J[1], 0]);
    const s = Math.max(0.001, 1 - up / 46); P[`shade_${l.id}`] = mat([s, 0, 0, 0, s, 0, 0, 0, 1], [J[0], l.sole[1], 0]);
  }
}
