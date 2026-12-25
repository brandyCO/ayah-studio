// Everyday clothes drawn the costume way (Marwan 2026-12-24: "make the characters from the same place you made the
// costumes"): the same turned solids, sleeves that grow out of the shoulder, open hands, one hard shade, a stance of its
// own. Only the body, the clothes, the hands and the pose are new; the head is the figure's own (headOf), so the face,
// eyes, beard and proportions stay his. Stills only for now (bench/everyday.html); nothing in the app uses it yet.
//  - man, boy: the white thobe, its stand collar and buttoned placket, plain cuffs, brown shoes; the kufi is his own.
//  - woman, girl: a long abaya in her colour, the hijab as a soft hood round the face falling over the shoulders, the
//    toes of her shoes under the hem.
import { Egg, Lathe, View, both, curve, fill, inside, line, mass, oval, poly, shift, type P2, type P3, type Tone } from '../costume3d';
import { HEAD_D, behindBody, cuffHand, headAt, headOf, headShade, posed, sleeve, type Fig, type HeadPose, type Limb, type StandPose, type Xp } from './common';

export interface DayPose extends StandPose {
  xp?: Xp; arms?: [Limb, Limb];
  /** Each foot moved from where it stands, and how far its toes turn out (degrees). */
  feet?: [P3, P3]; toes?: [number, number];
  /** Taken apart for the skeleton (./everydayRig.ts): what moves by itself, each piece as drawn, without the arms. */
  rig?: Record<string, string>;
}
const n = (x: number) => Math.round(x * 100) / 100;
/** The figure's own cloth and headwear colours (figure.ts CLOTH, HEADC): the same choices, the costume's way of shading. */
export const CLOTH: [string, string][] = [['#FFFFFF', '#DCE6F3'], ['#F7EBD3', '#E6D3AE'], ['#E2C08E', '#CCA46C'], ['#A9B4C4', '#8E9AAD'],
  ['#33407A', '#26305F'], ['#3A3D4A', '#2A2C36'], ['#3CC37A', '#2BA663'], ['#4EA8F5', '#3189DA'], ['#D1435A', '#B12F46'], ['#7E63E0', '#6549C4']];
export const HEADC: [string, string][] = [['#FFFFFF', '#DCE6F3'], ['#33343F', '#22232B'], ['#33407A', '#26305F'], ['#2FB27A', '#22935F'],
  ['#D1435A', '#B12F46'], ['#7E63E0', '#6549C4'], ['#FF8FB1', '#EE7298'], ['#EBD3AC', '#D6BA8C']];
/** A cloth's one shade in its own richer, darker colour (the standard: never grey); white takes a cool blue. */
export function tone([c, d]: [string, string]): Tone {
  if (c === '#FFFFFF') return { c, sh: '#5B76B4', op: 0.25 };
  const k = (h: string) => [0, 2, 4].map((i) => parseInt(h.slice(1 + i, 3 + i), 16));
  const [a, b] = [k(c), k(d)], deep = a.map((x, i) => Math.max(0, Math.round(b[i] - (x - b[i]) * 2.2 - 18)));
  return { c, sh: `#${deep.map((x) => x.toString(16).padStart(2, '0')).join('')}`, op: 0.42 };
}
export const lighter = (t: Tone, k: number): string => `#${[0, 2, 4].map((i) => Math.min(255, Math.round(parseInt(t.c.slice(1 + i, 3 + i), 16) + (255 - parseInt(t.c.slice(1 + i, 3 + i), 16)) * k)).toString(16).padStart(2, '0')).join('')}`;
export const SHOE: Tone = { c: '#8A5634', sh: '#3B1610', op: 0.42, hi: '#B98058' }, SOLE: Tone = { c: '#5A3320', sh: '#2A0E08', op: 0.4 };
export const skinNeck = (f: Fig) => (f.skin > 3 ? '#8E5530' : '#D97F5E');

// ---------- the thobe (man, boy)
export const THOBE = new Lathe([[52, 30, 27], [63, 44, 37], [77, 53, 44], [93, 53, 44], [110, 50, 42], [128, 51, 43], [150, 55, 46], [176, 59, 50], [198, 62, 53], [206, 62.5, 53.5]]);
export const THOBE_ARM: [number, number, number] = [19, 16.5, 14.5];
export const THOBE_REST: [Limb, Limb] = [
  { s: [-42, 85, 0], e: [-68, 116, -2], h: [-73, 152, 14] },
  { s: [42, 85, 0], e: [70, 116, -2], h: [75, 152, 12] },
];
function thobe(f: Fig, deg: number, o: DayPose): string {
  const v = new View(deg, o.post), hv = new View(deg + (o.head?.turn ?? 0)), T = tone(CLOTH[f.outC] ?? CLOTH[0]), front = v.c;
  const foot = o.feet ?? ([[0, 0, 0], [0, 0, 0]] as [P3, P3]), toes = o.toes ?? [8, 8], arms = o.arms ?? THOBE_REST;
  const bow = (y: number, k: number) => (th: number) => y + k * Math.cos(((th + deg) * Math.PI) / 180);
  const seam = lighter({ ...T, c: T.sh }, 0.35), white = T.c === '#FFFFFF', trim = white ? '#C5D0E6' : seam;
  // ---- the arms first: they darken what they lie on
  const A = arms.map((l, i) => {
    const d = i ? 1 : -1, hole = THOBE.patch(oval(90 * d, 81, 27, 14, 72), v), s0 = v.at(l.s);
    const s = sleeve(v, d, l, T, { w: THOBE_ARM, hand: 17, hole, lit: [poly(oval(s0[0], s0[1] + 2, 23, 23, 28)), hole] });
    const c = cuffHand(v, f, d, l, s, { tone: T, w: [14.2, 15.4], long: 8, trim, lining: white ? '#E2E8F3' : lighter(T, 0.25) }, THOBE);
    return { ...s, front: [...s.front, ...c.d], shade: s.front, hs: [...c.hand, poly(oval(...s.wrist, 15, 15, 32))], hole, under: c.under, over: c.over, top: !!l.over };
  }).sort((p, q) => p.z - q.z);
  const cast = (x: number, y: number) => A.filter((a) => !a.behind).flatMap((a) => [...a.shade.map((d) => shift(d, x, y)), ...a.hs.map((d) => shift(d, x * 0.5, y * 0.5))]), head0 = headShade(f, v, o, 2, 10);
  // ---- the shoes under the hem
  const order = [0, 1].sort((a, b) => v.z([a ? 30 : -30, 0, 0]) - v.z([b ? 30 : -30, 0, 0]) || a - b);
  const shoes = order.map((i) => {
    const d = i ? 1 : -1, [X, Y, Z] = foot[i], yaw = d * toes[i], c = Math.cos((yaw * Math.PI) / 180), q = Math.sin((yaw * Math.PI) / 180), P = (x: number, y: number, z: number): P3 => [d * 27 + X + x * c + z * q, y + Y, 6 + Z - x * q + z * c];
    const e = new Egg(P(0, 207, 12), [17, 9, 26], -4, yaw), sole = new Egg(P(0, 213, 12), [18, 3.6, 27], 0, yaw);
    const svg = mass([sole.outline(v)], SOLE) + mass([e.outline(v)], SHOE, { dx: -3, dy: -3.4 });
    if (o.rig) o.rig[`shoe${i}`] = svg;
    return svg;
  }).join('');
  // ---- the robe: one long cloth from the collar to the ankle, a few long folds where it hangs from the hips
  const hemY = bow(203, 2.4), robeD = THOBE.outline(v, 52, hemY), folds: string[] = [];
  for (const [t, y0, y1, b] of [[-150, 140, 198, 5], [-96, 150, 200, -6], [-30, 156, 201, 4], [40, 146, 200, -5], [104, 152, 199, 6], [160, 142, 198, -5]]) folds.push(THOBE.fold([[t, y0], [t + b * 0.5, (y0 + y1) / 2], [t + b, y1]], v, 6));
  // (pulled across the chest by the arm that is raised or crossed: two short folds from the armhole)
  for (const a of A) if (!a.behind && a.top) folds.push(THOBE.fold([[a.z > 0 ? 70 : -70, 92], [a.z > 0 ? 48 : -48, 100], [a.z > 0 ? 30 : -30, 104]], v, 4));
  const hemLine = line(THOBE.ring(hemY, v), trim, 2.4);
  // the placket down the front: a seam with three buttons, and the stand collar round the neck
  const placket = THOBE.face(0, 100, v) > 0.05 ? line(THOBE.line([[0, 58], [0, 84], [0, 112], [0, 132]], v), T.c === '#FFFFFF' ? '#B7C4DE' : seam, 2.6)
    + [74, 92, 110].map((y) => fill(THOBE.decal(0, y, oval(0, 0, 2.8, 2.8, 18), v), white ? '#AFBCD8' : seam)).join('') : '';
  const robe = mass([robeD], T, { dx: -8, dy: -4, cast: [...folds, head0, ...cast(4, 8)], over: placket + hemLine });
  const neck = fill(new Lathe([[40, 20, 20], [70, 22, 21]]).outline(v), skinNeck(f));
  const COL = new Lathe([[47, 25.5, 24.5], [58, 29.5, 28], [62, 31.5, 29.5]]), colD = COL.outline(v);
  const collar = mass([colD], T, { dx: -3.5, dy: 0, cast: [head0], over: line(COL.ring(() => 61.2, v), trim, 1.8) });
  // (for the skeleton: the robe without the arms' shade on it, which moves with them)
  if (o.rig) Object.assign(o.rig, { neck, collar, robe: mass([robeD], T, { dx: -8, dy: -4, cast: [...folds.slice(0, 6), head0], over: placket + hemLine }) });
  // ---- together: an arm that starts behind him comes back over him from the elbow on
  const far = A.filter((a) => a.far || a.behind).map((a) => a.under + a.svg + a.over).join('');
  let s = neck + robe + collar, over = '';
  for (const a of A) if (!a.behind || !a.far) { const q = a.under + behindBody(a, [robeD]) + a.over; if (a.top) over += q; else s += q; }
  void front;
  return posed(f, v, o, far, shoes, s, headOf(f, hv.deg, o.xp, o.head), over);
}

// ---------- the abaya and the hijab (woman, girl)
export const ABAYA = new Lathe([[52, 28, 25], [64, 41, 35], [78, 48, 40], [94, 50, 42], [110, 52, 44], [130, 55, 47], [156, 60, 51], [182, 65, 56], [204, 70, 60], [212, 71, 61]]);
export const ABAYA_ARM: [number, number, number] = [17.5, 16, 15.5];
export const ABAYA_REST: [Limb, Limb] = [
  { s: [-39, 84, 0], e: [-64, 114, -2], h: [-69, 150, 14] },
  { s: [39, 84, 0], e: [66, 114, -2], h: [71, 150, 12] },
];
/** The hood: round the head, closing under the chin, then falling over the shoulders to the chest like a khimar. */
export const HOOD = new Lathe([[-72, 0, 0], [-68, 25, 26, 0, -2], [-54, 46, 48, 0, -2], [-30, 57, 57, 0, -2], [0, 58, 56, 0, -2], [26, 56, 52, 0, -1], [44, 49, 45], [58, 52, 45], [74, 59, 49], [90, 62, 51], [110, 63, 52], [130, 64, 53], [146, 64, 53]]);
function abaya(f: Fig, deg: number, o: DayPose): string {
  const v = new View(deg, o.post), hv = new View(deg + (o.head?.turn ?? 0)), T = tone(CLOTH[f.outC] ?? CLOTH[8]), girl = f.body === 3;
  const H = tone(HEADC[f.headC] ?? HEADC[1]), foot = o.feet ?? ([[0, 0, 0], [0, 0, 0]] as [P3, P3]), arms = o.arms ?? ABAYA_REST;
  const bow = (y: number, k: number) => (th: number) => y + k * Math.cos(((th + deg) * Math.PI) / 180);
  const band = lighter({ ...T, c: T.sh }, 0.25), trim = lighter(T, 0.45);
  // ---- the arms: wide abaya sleeves, a band at the wrist
  const A = arms.map((l, i) => {
    const d = i ? 1 : -1, hole = ABAYA.patch(oval(90 * d, 83, 30, 15, 72), v), s0 = v.at(l.s);
    const s = sleeve(v, d, l, T, { w: ABAYA_ARM, hand: 16, hole, lit: [poly(oval(s0[0], s0[1] + 2, 21, 21, 28)), hole] });
    const c = cuffHand(v, f, d, l, s, { tone: { ...T, c: band }, w: [15.4, 16.6], long: 7, trim, lining: lighter(T, 0.3) }, ABAYA);
    return { ...s, front: [...s.front, ...c.d], shade: s.front, hs: [...c.hand, poly(oval(...s.wrist, 15, 15, 32))], hole, under: c.under, over: c.over, top: !!l.over };
  }).sort((p, q) => p.z - q.z);
  const cast = (x: number, y: number) => A.filter((a) => !a.behind).flatMap((a) => [...a.shade.map((d) => shift(d, x, y)), ...a.hs.map((d) => shift(d, x * 0.5, y * 0.5))]);
  // ---- the toes of her shoes under the hem
  const shoes = [-1, 1].map((d, i) => { const [X, Y, Z] = foot[i], e = new Egg([d * 26 + X, 210 + Y, 40 + Z], [15, 8.5, 24], -4, d * 6), svg = mass([e.outline(v)], SHOE, { dx: -3, dy: -3.4 }); if (o.rig) o.rig[`shoe${i}`] = svg; return [v.z(e.o), svg] as [number, string]; }).sort((a, b) => a[0] - b[0]).map((q) => q[1]).join('');
  // ---- the abaya: long, falling straight from the shoulders, gently wider at the hem; a band down the front
  const W = 6, wave = (y: number, k = 2.4) => (th: number) => bow(y, 3)(th) + k * Math.cos((th * Math.PI * W) / 180);
  const robeD = ABAYA.outline(v, 52, wave(206)), folds: string[] = [];
  for (let i = 0; i < W; i++) { const t = ((i + 0.5) * 360) / W - 180, long = i % 2; folds.push(ABAYA.fold([[t, 207], [t - 1, 186], [t - 3, long ? 140 : 158]], v, 7)); }
  const front = ABAYA.face(0, 150, v) > 0.05 ? line(ABAYA.line([[-3.5, 100], [-3.5, 150], [-3.5, 205]], v), band, 4.6) + line(ABAYA.line([[3.5, 100], [3.5, 150], [3.5, 205]], v), trim, 1.6) : '';
  const hd = headAt(f, v, o), hood = hijab(f, hv, H, o, girl ? 124 : 143, o.rig), cape = shift(hood.cape, 1 + hd.x, 5 + hd.y);
  const robe = mass([robeD], T, { dx: -8, dy: -4, cast: [...folds, cape, ...cast(3, 6)], over: front + line(ABAYA.ring(wave(205.4), v), band, 2.6) });
  if (o.rig) o.rig.robe = mass([robeD], T, { dx: -8, dy: -4, cast: [...folds, cape], over: front + line(ABAYA.ring(wave(205.4), v), band, 2.6) });
  // ---- together
  const far = A.filter((a) => a.far || a.behind).map((a) => a.under + a.svg + a.over).join('');
  let s = robe, over = '';
  for (const a of A) if (!a.behind || !a.far) { const q = a.under + behindBody(a, [robeD]) + a.over; if (a.top) over += q; else s += q; }
    return posed(f, v, o, far, shoes, s, hood.svg, over);
}
/** The hijab: a soft hood framing the face, its folds running from the temple under the chin; the face is the figure's
 *  own, bare of its own headwear (its glasses kept). */
export function hijab(f: Fig, v: View, H: Tone, o: DayPose, low = 143, rig?: Record<string, string>): { svg: string; cape: string } {
  const bare: Fig = { ...f, head: 0, hair: 0 }, open = oval(0, 5, 41, 43, 80), rim = open.map(([x, y]) => [(Math.asin(Math.max(-1, Math.min(1, x / HOOD.at(y).a))) * 180) / Math.PI, y] as P2);
  const hole = HOOD.patch(rim, v), loop = rim.map(([t, y]) => { const p = HOOD.pt(t, y); return [v.x(p), y] as P2; }), shows = v.c > -0.3;
  const hem = (t: number) => low + 3 * Math.cos((t * Math.PI * 3) / 180 + 0.6) + 2.4 * Math.cos(((t + v.deg) * Math.PI) / 180);
  const cloth = HOOD.outline(v, -72, hem), inner = lighter({ ...H, c: H.sh }, 0.2);
  let s = '';
  if (shows) {
    const well = fill(curve(loop, true), inner), face = `<g transform="translate(${n(v.s * 5)} 0)">${both([shift(HOOD.outline(v), -v.s * 5, 0)], headOf(bare, v.deg, o.xp, o.head as HeadPose))}</g>`;
    const gloom = hole ? inside(hole, inside(shift(HEAD_D, v.s * 5, 0), `<g opacity=".24"><path fill-rule="evenodd" d="M-200,-200H200V200H-200Z${shift(hole, 2, 5)}" fill="${H.sh}"/></g>`)) : '';
    s += well + face + gloom;
    // (for the moving rig the face is cut just round the opening: cut at the hood's outline, its skin reached the very edge
    //  and slid out past the hood's trailing side as the head turned)
    const cx = loop.reduce((a, p) => a + p[0], 0) / loop.length, cy = loop.reduce((a, p) => a + p[1], 0) / loop.length, wide = loop.map(([x, y]) => [cx + (x - cx) * 1.16, cy + (y - cy) * 1.14] as P2);
    if (rig) Object.assign(rig, { well, face: `<g transform="translate(${n(v.s * 5)} 0)">${both([shift(curve(wide, true), -v.s * 5, 0)], headOf(bare, v.deg, o.xp, o.head as HeadPose))}</g>`, gloom });
  }
  const folds = [[[-64, -14], [-62, 18], [-46, 42], [-14, 56], [16, 60]], [[66, 27], [49, 43], [28, 51]], [[110, 6], [104, 60], [98, 136]], [[-122, 4], [-118, 60], [-114, 138]], [[150, -14], [158, 50], [152, 134]], [[214, -18], [206, 50], [212, 132]], [[-24, 70], [-30, 100], [-34, 140]], [[30, 66], [36, 100], [38, 138]], [[-70, 92], [-74, 116], [-78, 140]], [[74, 90], [78, 114], [82, 139]]].map((p, i) => HOOD.fold(p as P2[], v, i ? 5 : 5.6, true));
  const hoodSvg = mass([cloth], H, { dx: -8, dy: -5, cut: shows ? hole : undefined, cast: folds });
  s += hoodSvg;
  // (a gold pin where it closes, as the figure has it, only where it faces us)
  const hidden = o.arms?.some((l) => l.over && Math.hypot(l.h[0] - 34, l.h[1] - 50) < 40);
  const pin = !hidden && HOOD.face(34, 50, v) > 0.25 ? fill(HOOD.decal(34, 50, oval(0, 0, 4.4, 4.4, 20), v), '#FFC800') + fill(HOOD.decal(32.5, 48.6, oval(0, 0, 1.6, 1.6, 12), v), '#FFF1B0') : '';
  if (rig) rig.hood = hoodSvg + pin;
  return { svg: s + pin, cape: cloth };
}

/** The everyday character drawn the costume way, u units round the head's centre like the costumes. */
export function everyday(f: Fig, deg: number, o: DayPose = {}): string {
  return f.body % 2 ? abaya(f, deg, o) : thobe(f, deg, o);
}

/** How each stands when shown (the standard: never the same on both sides, each hand with something to do). */
export const DAY_STANCE: Record<'man' | 'woman' | 'boy' | 'girl', { deg: number; pose: DayPose }> = {
  // The salam: his right hand on his heart, the other easy at his side, the weight on one leg, a warm smile.
  man: { deg: 20, pose: {
    still: true, xp: 'happy', post: { hip: 8, chest: -3, hips: -0.1, shoulders: 0.09 },
    arms: [{ s: [-42, 85, 0], e: [-66, 116, 28], h: [12, 98, 50], hand: 'heart', ang: -0.75 }, { s: [42, 85, 0], e: [70, 118, 2], h: [63, 151, 26], hand: 'rest' }],
    feet: [[-6, 0, 8], [2, 0, -3]], toes: [18, 6], head: { turn: -8, tilt: -5 },
  } },
  // A small hello, her hand at her shoulder, the other at her waist; turned a little away, looking back at you.
  woman: { deg: -18, pose: {
    still: true, xp: 'happy', post: { hip: -9, chest: 4, hips: 0.11, shoulders: -0.1 },
    arms: [{ s: [-39, 84, 0], e: [-66, 118, 18], h: [-22, 154, 46], hand: 'rest', ang: 0.3 }, { s: [39, 84, 0], e: [72, 104, 16], h: [86, 58, 34], hand: 'wave', ang: -1.45, over: true }],
    head: { turn: 14, tilt: 7 },
  } },
  // Full of beans: one hand waving high, the other on his hip, up on his toes.
  boy: { deg: 18, pose: {
    still: true, xp: 'happy', post: { hip: -7, chest: 5, hips: 0.12, shoulders: -0.12 },
    arms: [{ s: [-42, 85, 0], e: [-98, 100, -6], h: [-77, 122, 2], hand: 'hip' }, { s: [42, 85, 0], e: [86, 56, 12], h: [104, 4, 22], hand: 'wave', ang: -1.5, over: true }],
    feet: [[4, 0, 0], [12, -3, 6]], toes: [6, 24], head: { turn: 6, tilt: 7 },
  } },
  // A small hello at her chest, the other hand easy at her side, a calm lean.
  girl: { deg: -16, pose: {
    still: true, xp: 'happy', post: { hip: 5, chest: -2, hips: -0.07, shoulders: 0.07 },
    arms: [{ s: [-39, 84, 0], e: [-62, 118, 6], h: [-62, 152, 18], hand: 'rest' }, { s: [39, 84, 0], e: [74, 108, 22], h: [70, 62, 44], hand: 'wave', ang: -1.35, over: true }],
    head: { turn: -4, tilt: -5 },
  } },
};

/** The quiet way each just stands (what people see most): weight on one leg, a slight turn, arms close to the sides with
 *  the hands loosely curled (open hands hanging in front read heavy), never mirrored. */
export const DAY_REST: Record<'man' | 'woman' | 'boy' | 'girl', { deg: number; pose: DayPose }> = {
  man: { deg: 14, pose: {
    still: true, xp: 'happy', post: { hip: 5, chest: -2, hips: -0.06, shoulders: 0.05 },
    arms: [{ s: [-42, 85, 0], e: [-54, 118, 6], h: [-55, 150, 12], hand: 'fist' }, { s: [42, 85, 0], e: [56, 118, 2], h: [58, 150, 8], hand: 'fist' }],
    feet: [[-4, 0, 4], [2, 0, -2]], toes: [14, 6], head: { turn: -6, tilt: -3 },
  } },
  woman: { deg: -14, pose: {
    still: true, xp: 'happy', post: { hip: -5, chest: 2, hips: 0.06, shoulders: -0.05 },
    arms: [{ s: [-39, 84, 0], e: [-64, 116, 2], h: [-68, 152, 8], hand: 'rest' }, { s: [39, 84, 0], e: [64, 116, 6], h: [56, 152, 22], hand: 'rest' }],
    head: { turn: 8, tilt: 4 },
  } },
  boy: { deg: 12, pose: {
    still: true, xp: 'happy', post: { hip: -5, chest: 3, hips: 0.07, shoulders: -0.06 },
    arms: [{ s: [-42, 85, 0], e: [-55, 118, 2], h: [-57, 150, 8], hand: 'fist' }, { s: [42, 85, 0], e: [55, 118, 6], h: [56, 150, 12], hand: 'fist' }],
    feet: [[2, 0, 0], [6, 0, 4]], toes: [8, 16], head: { turn: 4, tilt: 4 },
  } },
  girl: { deg: -14, pose: {
    still: true, xp: 'happy', post: { hip: 5, chest: -2, hips: -0.06, shoulders: 0.06 },
    arms: [{ s: [-39, 84, 0], e: [-64, 116, 6], h: [-58, 152, 22], hand: 'rest' }, { s: [39, 84, 0], e: [64, 116, 2], h: [68, 152, 8], hand: 'rest' }],
    head: { turn: -4, tilt: -4 },
  } },
};
