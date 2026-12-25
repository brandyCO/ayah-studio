// The little mountain goat that takes the boy's turban for a mountain (kurdishBoy2.ts): a kid, not a small goat. A big head, a
// round belly, four long legs that are mostly knee, two stubs of horns, ears that say what it thinks. Every piece is drawn once,
// facing right, and once more lit for the other way; its hooves stay where they are put and the rest of it goes by them.
import { fill, inside, leaf, line, mass, oval, poly, rope, soften, type P2, type P3, type Tone } from '../../costume3d';
import type { Now, Piece } from '../kit/build';
import { D, add, joint, limb, mix, mul, soft, turned as turn } from '../kit/frame';
import { hairs } from '../kit/stuff';
import { mat, place, type Mat, type V3 } from '../../rig/skeleton';

const COAT: Tone = { c: '#9A5430', sh: '#3B1238', op: 0.5, hi: '#DE9A62', back: '#8A4A52', ink: '#2E0F22', inkW: 2 }, FAR: Tone = { ...COAT, c: '#753A2B', hi: undefined, back: undefined };
const HORN: Tone = { c: '#E9CFA0', sh: '#7A4348', op: 0.55, hi: '#FFF3D2', ink: '#2E0F22', inkW: 1.9 }, HOOF: Tone = { c: '#4A2A40', sh: '#140820', op: 0.6, hi: '#A27C98', ink: '#1C0A1C', inkW: 1.9 }, ROSE: Tone = { c: '#E58A86', sh: '#7A2447', op: 0.5, hi: '#FFC4B4', ink: '#2E0F22', inkW: 1.7 };
const MILK = '#FFF1D8', INK = '#2E0F22', WARM: P3 = [0.72, 0.56, 0.66];

/** As it is drawn: facing right, its hooves on 0, up is negative. */
const HIP: V3 = [-13, -67, 0], WAIST: V3 = [6, -68, 0], NECK: V3 = [25, -82, 0], POLL: V3 = [32, -106, 0], DOCK: V3 = [-30, -76, 0], EARS: V3[] = [[15, -125, 0], [44, -142, 0]];
/** Its legs: near front, far front, near hind, far hind; from where, over which joint, to where. */
const LEG: [V3, V3, V3][] = [[[18, -60, 0], [19, -31, 0], [16, 0, 0]], [[31, -60, 0], [36, -32, 0], [34, 0, 0]], [[-18, -61, 0], [-29, -28, 0], [-24, 0, 0]], [[-5, -58, 0], [-13, -28, 0], [-5, 0, 0]]];
const BEND = [-1, -1, 1, 1], HIGH = 8;
/** What its eyes do. */
export const GOAT_EYES = ['open', 'proud', 'wide', 'shut', 'glad', 'down'] as const;
export type GoatEye = (typeof GOAT_EYES)[number];

/** Its head: drawn round its poll, a little bigger than the rest. */
const HD = (P: P2[]) => P.map(([x, y]): P2 => [32 + 1.1 * (x - 37), -108 + 1.1 * (y + 98)]);
const at = (A: V3, B: V3, u: number): P2 => [mix(A[0], B[0], u), mix(A[1], B[1], u)];

/** All of it, for one way it faces (1: to the right). */
function goat(s: 0 | 1): Piece[] {
  const m = ([x, y]: P2): P2 => [s ? x : -x, y], S = (P: P2[], n = 7) => soften(P.map(m), n), ring = (P: P2[], n = 7) => poly(S([...P, P[0]], n)), dir = s ? 1 : -1;
  const own = { placed: true, always: true, when: { by: 'gs', is: s } }, wrap = (svg: string) => (s ? svg : `<g transform="scale(-1,1)">${svg}</g>`), N = (k: string) => `${k}${s}`;
  const share = (a: string, b: string, u: number): [string, number][] => [[a, 1 - u], [b, u]];
  // ---- body and neck in one line: a round belly under a short back
  const TOP: P2[] = [[-31, -66], [-32, -77], [-24, -86], [-10, -87], [3, -84], [12, -88], [16, -98], [18, -110]], LOW: P2[] = [[45, -108], [44, -96], [41, -85], [40, -72], [35, -58], [25, -44], [8, -35], [-10, -36], [-24, -47], [-31, -66]];
  const trunk = poly([...S(TOP), ...S(LOW)]), belt = poly([...S([[-13, -94], [-11, -82], [-15, -66], [-12, -52], [-15, -34]], 8), ...S([[11, -32], [8, -48], [11, -62], [6, -76], [9, -94]], 8)]);
  const wool = (L: P2[], len: number, by: P2, c = COAT.hi!, w = 1.7) => fill(hairs(S(L), 9, len, [by[0] * dir, by[1]], w), c);
  const T0 = [...S([[40, -86], [44, -80], [48, -70]], 6), ...S([[42, -74], [44, -66], [43, -57]], 5), ...S([[37, -63], [36, -58], [33, -53]], 5)], tufts = line(poly(T0, false), INK, 4) + mass([poly([...T0, ...S([[33, -53], [24, -66], [28, -80], [40, -86]], 6)])], { ...COAT, ink: undefined, hi: undefined, c: COAT.c }, { dx: -4, dy: -4, dusk: WARM, dark: [leaf(S([[47, -80], [42, -68], [35, -54]], 6), 13, true)] });
  const body = mass([trunk], COAT, { dx: -7, dy: -10, hi: 2.4, over: fill(belt, MILK), dusk: WARM, cast: [leaf(S([[20, -104], [30, -95], [40, -93], [50, -98]]), 15, true)], marks: '' })
    // (its breast is not smooth: two tufts that stand out of the line)
    + tufts
    + inside(trunk, wool([[-26, -76], [-21, -68], [-21, -58]], 6, [-0.3, 1]));
  // ---- a leg: a thin one over a big knee
  const leg = (i: number): Piece => {
    const [a, b, c] = LEG[i], far = i % 2 === 1, front = i < 2, t = far ? FAR : COAT, P: P2[] = [[a[0] + (front ? 0 : 3), a[1] - 9], at(a, b, 0.2), at(a, b, 0.62), at(a, b, 0.86), [b[0], b[1]], at(b, c, 0.2), at(b, c, 0.44), at(b, c, 0.74)];
    const W = front ? [9.5, 7.4, 3.6, 4.2, 6.7, 4, 2.5, 3.1] : [14, 11.5, 4.8, 4.3, 6.8, 4, 2.5, 3.1], L = S(P, 8), n = L.length - 1, w = L.map((_, j) => { const u = (j / n) * (W.length - 1), k = Math.min(W.length - 2, Math.floor(u)), q = u - k; return mix(W[k], W[k + 1], q * q * (3 - 2 * q)); }), d = rope(L, w);
    const edge = (o: 1 | -1) => poly(L.map(([x, y], j): P2 => { const [x0, y0] = L[Math.max(0, j - 1)], [x1, y1] = L[Math.min(n, j + 1)], l = Math.hypot(x1 - x0, y1 - y0) || 1; return [x - (o * (y1 - y0) / l) * w[j], y + (o * (x1 - x0) / l) * w[j]]; }).slice(Math.round(n * (far ? 0 : front ? 0.2 : 0.24))), false);
    const x = c[0], toe: P2[] = [[-3.6, -HIGH - 2.4], [3.6, -HIGH - 2.4], [6, -4.6], [7.6, -1], [7, 0.4], [-4.6, 0.4], [-5.2, -1], [-4.6, -5]], hoof = poly(S([...toe.map(([u, v]): P2 => [x + u, v]), [x - 3.6, -HIGH - 2.4]], 5));
    const cap = fill(leaf(S([[b[0] + 5, b[1] - 1.6], [b[0] + 1.2, b[1] + 5], [b[0] - 4, b[1] + 4.4]], 7), 2.2, true), INK, ' fill-opacity=".75"');
    const svg = mass([hoof], HOOF, { dx: -3, dy: -1, dusk: WARM }) + line(poly(S([[x + 2.2, -8], [x + 3, -4], [x + 2.6, 0]], 5), false), INK, 1.7)
      + (far ? mass([d], t, { dx: -3, dy: -4, dusk: WARM }) : line(edge(1), INK, 4) + line(edge(-1), INK, 4) + mass([d], { ...t, ink: undefined, hi: undefined }, { dx: -4, dy: -3, dusk: WARM }) + inside(d, line(edge(dir > 0 ? 1 : -1), COAT.hi!, 3.4, ' stroke-opacity=".0"')))
      + (far ? '' : cap);
    return { ...own, name: N(`gleg${i}`), svg: wrap(svg), cell: 4, on: ([, y]) => { const low = soft((y - b[1] + 7) / 14), foot = soft((y + HIGH + 5) / 5); return [[`g_up${i}`, (1 - low) * (1 - foot)], [`g_low${i}`, low * (1 - foot)], [`g_hoof${i}`, foot]]; } };
  };
  // ---- its tail: a short flag, pale inside
  const TAILP = S([[-27, -75], [-36, -82], [-42, -92], [-40, -103]], 8), tail = mass([rope(TAILP, TAILP.map((_, j) => { const u = j / (TAILP.length - 1); return Math.max(0.4, 7.6 * (0.7 + 0.5 * Math.sin(u * 2.6)) * (1 - u ** 3)); }))], COAT, { dx: -3, dy: -3, over: fill(leaf(S([[-36, -82], [-41, -91], [-39, -101]], 7), 6, true), MILK), dusk: WARM });
  // ---- its head, half towards us: a domed brow, a short nose, a chin that sticks out
  const SKULL: P2[] = HD([[14, -108], [16, -121], [26, -131], [40, -134], [53, -129], [61, -118], [68, -110], [77, -105], [81, -97], [79, -90], [74, -86], [62, -83], [48, -82], [34, -84], [21, -92]]), skull = ring(SKULL), nose = ring(HD([[68, -110], [76, -108.6], [82, -102.6], [81, -96.4], [75, -97], [69, -102]]), 6);
  const cheek = leaf(S(HD([[43, -84], [38, -91], [40, -98]]), 7), 2.2, true), frown = fill(leaf(S(HD([[79, -91], [72, -92.4], [66, -90], [63, -85.6]]), 8), 2.9, true), INK) + fill(poly(oval(...m(HD([[77.4, -102]])[0]), 1.9, 1.4, 14, dir * 0.6)), INK);
  const head = mass([skull], COAT, { dx: -7, dy: -8, hi: 2.4, dusk: WARM, cast: [leaf(S(HD([[24, -90], [40, -82], [62, -82], [78, -86]]), 7), 8, true)], marks: fill(cheek, INK, ' fill-opacity=".55"') }) + mass([nose], ROSE, { dx: -2, dy: -3 }) + frown;
  const eye = (k: GoatEye): string => {
    const one = (x: number, y: number, w: number, h: number, far: boolean): string => {
      const e = (a: number, b: number): P2 => [x + a, y + b];
      if (k === 'shut') return fill(leaf(S([e(-w, -1), e(-w * 0.2, 3.6), e(w, 1)], 8), 3.6, true), INK);
      if (k === 'glad') return fill(leaf(S([e(-w, 3), e(-w * 0.1, -4.4), e(w, 2)], 8), 3.8, true), INK);
      const big = k === 'wide' ? 1.14 : 1, ball = poly(oval(...m(e(0, 0)), w * big, h * big, 36)), look: P2 = k === 'down' ? [0.8, 3.6] : k === 'proud' ? [1.6, 1.4] : [1.8, 0], r = k === 'wide' ? 0.8 : 1;
      const p = m(e(look[0], look[1])), dot = (a: number, b: number, dx: number, dy: number, c: string) => fill(poly(oval(p[0] + dx, p[1] + dy, a, b, 26)), c);
      const lid = k === 'proud' || k === 'down' ? poly(S([e(-w * 1.5, k === 'down' ? 0 : -4.6), e(0, k === 'down' ? 0.6 : -2.2), e(w * 1.5, k === 'down' ? 1.6 : 0.6), e(w * 1.6, -h * 2), e(-w * 1.6, -h * 2), e(-w * 1.5, k === 'down' ? 0 : -4.6)], 5)) : '';
      const edge = lid ? leaf(S([e(-w * 1.18, k === 'down' ? 0 : -4), e(0, k === 'down' ? 0.8 : -2), e(w * 1.12, k === 'down' ? 1.4 : 0.2)], 8), 3.8, true) : leaf(S([e(-w * 1.14 * big, 1), e(-w * 0.72 * big, -h * 0.8 * big), e(0, -h * 1.04 * big), e(w * 0.78 * big, -h * 0.72 * big), e(w * 1.12 * big, 1)], 8), 3.6, true);
      return fill(ball, INK, ` stroke="${INK}" stroke-width="2.6"`) + inside(ball, fill(ball, '#F2A93B') + fill(poly(oval(...m(e(0, h * 0.6)), w * 0.9, h * 0.5, 24)), '#FFD873') + dot(w * 0.7 * r, h * 0.6 * r, 0, 0, '#2A0C1E') + dot(w * (far ? 0.3 : 0.27), h * 0.25, -w * 0.3, -h * 0.3, '#fff') + dot(w * 0.13, h * 0.12, w * 0.3, h * 0.24, '#fff') + (lid ? fill(lid, '#7A3E2A') : '')) + fill(edge, INK);
    };
    return one(54.4, -130, 4.4, 8.2, true) + one(41, -122, 9.2, 10.6, false);
  };
  const horn = (x: number, y: number, far: boolean) => { const H = S([[x, y + 5], [x - 0.6, y - 4], [x - 3.4, y - 11], [x - 8, y - 16]], 8), W = H.map((_, j) => { const u = j / (H.length - 1); return Math.max(1, 6 * (1 - 0.5 * u ** 2)); }); return mass([rope(H, W)], far ? { ...HORN, c: '#C9A27C', hi: undefined } : HORN, { dx: -2, dy: -2, marks: [0.42, 0.66].map((u) => { const [a, b] = H[Math.round(u * (H.length - 1))]; return line(poly(soften([[a - 5.6, b - 1.6], [a, b + 1.2], [a + 5.6, b - 1.2]], 5), false), '#8A5240', 1.5); }).join('') }); };
  // (long soft ears, drawn straight out behind; they turn about their roots)
  const ear = (i: 0 | 1): Piece => { const [x, y] = EARS[i], q = i ? 1 : -1, l = i ? 0.8 : 1, P = S([[x, y], [x + q * 11 * l, y - (i ? 6 : 3)], [x + q * 25 * l, y - (i ? 9 : 1)], [x + q * 40 * l, y + (i ? -5 : 7)]], 9), n = P.length - 1, W = (k: number) => P.map((_, j) => { const u = j / n; return Math.max(0.6, k * (0.5 + 0.62 * Math.sin(Math.min(1, u * 1.5) * Math.PI / 2)) * (1 - u ** 3.4)); });
    return { ...own, name: N(`gear${i}`), svg: wrap(mass([rope(P, W(i ? 7 : 10))], i ? { ...FAR, c: '#84452C' } : COAT, { dx: -2, dy: -4, dusk: WARM, over: i ? '' : fill(rope(P.slice(8).map(([a, b]): P2 => [a, b + 2.2]), W(5).slice(8)), ROSE.c) })), on: `g_ear${i}`, cell: 6 }; };
  const tuft = [[[31, -148], [41, -152], [51, -147], [56, -138]], [[29, -148], [37, -147], [43, -141], [44, -133]]].map((q) => { const L = S(q as P2[], 8), n = L.length - 1; return mass([rope(L, L.map((_, j) => Math.max(0.3, 5.6 * (0.6 + 0.4 * Math.sin(Math.min(1, (j / n) * 2) * Math.PI / 2)) * (1 - (j / n) ** 2.2))))], { ...COAT, c: '#B06A3C', inkW: 1.7 }, { dx: -2, dy: -3 }); }).join('');
  const P = (name: string, svg: string, on: Piece extends infer Q ? string : never, cell: number, when?: object): Piece => ({ ...own, name: N(name), svg: wrap(svg), on, cell, ...(when ? { when: { ...when, and: own.when } } : {}) } as Piece);
  return [
    { ...own, name: N('gtail'), svg: wrap(tail), on: 'g_tail', cell: 5 }, leg(1), leg(3),
    { ...own, name: N('gbody'), svg: wrap(body), cell: 6, on: ([x, y]) => { const n = soft((-y - 78 + (x - 25) * 0.25) / 24) * soft((x - 4) / 14), c = soft((x + 18) / 34); return [['g_rump', (1 - n) * (1 - c)], ['g_chest', (1 - n) * c], ['g_neck', n]]; } },
    leg(2), leg(0), ear(1), P('ghorn1', horn(41, -148, true), 'g_head', 9), P('gskull', head, 'g_head', 9), ...GOAT_EYES.map((k, i) => P(`geye${i}`, eye(k), 'g_head', 9, { by: 'ge', is: i })),
    P('ghorn0', horn(25, -146, false), 'g_head', 9), P('gtuft', tuft, 'g_tuft', 8), ear(0),
  ];
}
/** Its pieces: the shade it throws is not among them, since it hardly ever stands on the floor. */
export const goatPieces = (): Piece[] => [...goat(1), ...goat(0)];
const BONES: Record<string, V3> = { rump: HIP, chest: WAIST, neck: NECK, head: POLL, tuft: [33, -148, 0], tail: DOCK, ear0: EARS[0], ear1: EARS[1], ...Object.fromEntries(LEG.flatMap((l, i) => [[`up${i}`, l[0]], [`low${i}`, l[1]], [`hoof${i}`, [l[2][0], -HIGH, 0] as V3]])) };
export const goatBones = (): Record<string, { on: string; at: V3 }> => Object.fromEntries(Object.entries(BONES).map(([k, v]) => [`g_${k}`, { on: 'world', at: v }]));

/** How it holds itself. `at`: the middle of its body in the picture; angles in degrees, a positive one lifts its front (`up`), its neck, its chin. */
export interface Goat { at: P2; /** 1: it looks to the right, -1 to the left; in between it is turning round. */ way: number; up: number; /** Its back: rounded (positive) or hollow. */ arch?: number; neck?: number; head?: number; /** Where each hoof is, in the picture (near front, far front, near hind, far hind). */ hoof: P2[]; /** How each hoof is tipped (its toe down). */ tip?: number[]; /** Its ears: 1 up and forward, 0 out to the sides, -1 hanging, each. */ ears?: [number, number]; tail?: number; eye?: GoatEye; /** Its body pressed together (0.9) or stretched (1.1). */ tall?: number; size?: number }
export function goatAt(q: Now, g: Goat): void {
  const { P, p } = q, k = g.size ?? 0.66, [X, Y] = g.at, tall = g.tall ?? 1, wide = 1 / Math.sqrt(tall), out = (n: string, M: Mat) => { P[`g_${n}`] = mat(mul([g.way, 0, 0, 0, 1, 0, 0, 0, 1], M), [X + g.way * M[9], Y + M[10], 0]); }, R = (deg: number, a = 1, b = 1) => mul(turn(-deg), [k * a, 0, 0, 0, k * b, 0, 0, 0, 1]);
  p.gs = g.way > 0 ? 1 : 0; p.ge = GOAT_EYES.indexOf(g.eye ?? 'open');
  const arch = g.arch ?? 0, mid: V3 = [-1, -67, 0], base = mat(R(g.up, wide, tall), [0, 0, 0]), rump = mat(R(g.up + arch, wide, tall), place(base, mid, HIP)), chest = mat(R(g.up - arch, wide, tall), place(base, mid, WAIST));
  const neck = mat(R(g.up * 0.35 + (g.neck ?? 0)), place(chest, WAIST, NECK)), tip = g.head ?? 0, head = mat(R(tip), place(neck, NECK, POLL)), [e0, e1] = g.ears ?? [0, 0];
  out('rump', rump); out('chest', chest); out('neck', neck); out('head', head); out('tuft', mat(R(tip), place(head, POLL, BONES.tuft)));
  // (the near ear is drawn pointing back, the far one forward: up is the other way round for them)
  out('ear0', mat(R(tip - e0 * 48), place(head, POLL, EARS[0]))); out('ear1', mat(R(tip + e1 * 42), place(head, POLL, EARS[1]))); out('tail', mat(R(g.up * 0.6 - (g.tail ?? 0)), place(rump, HIP, DOCK)));
  LEG.forEach((l, i) => {
    const fore = i < 2, H = place(fore ? chest : rump, fore ? WAIST : HIP, l[0]), foot: V3 = [(g.hoof[i][0] - X) / g.way, g.hoof[i][1] - Y, 0], t = -(g.tip?.[i] ?? 0), F = mat(R(t), add(foot, [Math.sin(t * D) * -HIGH * k, -Math.cos(t * D) * HIGH * k, 0]));
    const l1 = Math.hypot(l[1][0] - l[0][0], l[1][1] - l[0][1]) * k, l2 = Math.hypot(l[2][0] - l[1][0], l[2][1] - l[1][1]) * k, J = joint(H, foot, l1 * 1.02, l2 * 1.02, BEND[i]), thick = (B: Mat): Mat => mat(mul(B, [k, 0, 0, 0, 1, 0, 0, 0, 1]), [B[9], B[10], B[11]]);
    out(`up${i}`, thick(limb(l[0], l[1], H, J))); out(`low${i}`, thick(limb(l[1], l[2], J, foot))); out(`hoof${i}`, F);
  });
}
