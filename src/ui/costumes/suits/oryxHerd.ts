// The oryx's arrival: three oryxes, cut out of paper, go by in step. The dark one stops and lets the others walk on, looks round
// at us, and rears up; what comes down is him (oryx2.ts). Each of them is drawn once and moves on bones of its own: rump and
// chest, neck, head, four legs of two links, a tail of two.
import { curve, fill, oval, poly, rope, soften, type P2 } from '../../costume3d';
import { mat, place, type Mat, type V3 } from '../../rig/skeleton';
import type { Now, Piece } from '../kit/build';
import { add, joint, limb, mix, mul, soft, turned as turn } from '../kit/frame';

/** One of them as drawn: facing left, standing, the middle of its body over 0, its hooves on the floor. */
const G = 214, HIP: V3 = [50, 106, 0], WAIST: V3 = [8, 96, 0], NECK: V3 = [-50, 88, 0], POLL: V3 = [-93, 17, 0], DOCK: V3 = [77, 74, 0], TUFT: V3 = [93, 128, 0];
/** Its legs: from where, over which joint, to where; the far ones a little further in. Front ones bend forward, hind ones back. */
const LEG: [V3, V3, V3][] = [[[-46, 114, 0], [-49, 162, 0], [-49, G, 0]], [[-34, 114, 0], [-36, 162, 0], [-36, G, 0]], [[54, 112, 0], [70, 159, 0], [62, G, 0]], [[42, 112, 0], [58, 159, 0], [50, G, 0]]];
const SIDE = [1, 1, -1, -1], names = (j: number) => ({ rump: `h${j}rump`, chest: `h${j}chest`, neck: `h${j}neck`, head: `h${j}head`, look: `h${j}look`, eyes: `h${j}eyes`, tail: `h${j}tail`, tuft: `h${j}tuft`, floor: `h${j}floor`, up: (i: number) => `h${j}up${i}`, low: (i: number) => `h${j}low${i}` });
interface Paper { c: string; far: string; mark: string }
const PAPER: Paper[] = [{ c: '#43293A', far: '#5E3E54', mark: '#43293A' }, { c: '#E0784A', far: '#B9552F', mark: '#7A2B2E' }, { c: '#FFF8EC', far: '#E2CFC6', mark: '#43293A' }];

const smooth = (P: P2[], n = 8) => poly(soften([...P, P[0]], n));
/** A soft band along some places, `w` half as wide there. */
const band = (P: P2[], w: number[]) => { const S = soften(P, 7), m = S.length - 1; return rope(S, S.map((_, j) => { const u = (j / m) * (w.length - 1), k = Math.min(w.length - 2, Math.floor(u)); return mix(w[k], w[k + 1], u - k); })); };
function legArt(i: number, p: Paper): string {
  const [a, b, c] = LEG[i], far = i % 2 === 1, front = i < 2, at = (A: V3, B: V3, u: number): P2 => [mix(A[0], B[0], u), mix(A[1], B[1], u)];
  const P: P2[] = [[a[0], a[1] - 6], at(a, b, 0.45), at(a, b, 0.8), [b[0], b[1]], at(b, c, 0.22), at(b, c, 0.55), at(b, c, 0.8), at(b, c, 0.93)], W = front ? [15, 10.5, 7, 6.6, 5, 4.1, 4.9, 4.3] : [21, 13, 7.4, 6.8, 5.2, 4.3, 5, 4.4];
  const x = c[0], hoof = poly([[x - 4.4, 199], [x + 4.2, 199], [x + 6.4, G], [x - 9.4, G], [x - 8.4, 208]]), col = far ? p.far : p.c;
  // (the dark cuff over its knee, as every oryx wears it)
  const cuff = p.mark === p.c ? '' : fill(band([at(a, b, 0.78), [b[0], b[1]], at(b, c, 0.3)], front ? [7.4, 6.9, 5.2] : [7.8, 7.1, 5.4]), p.mark, far ? ' fill-opacity=".8"' : '');
  return fill(band(P, W), col) + cuff + fill(hoof, p.mark === p.c ? col : p.mark, far && p.mark !== p.c ? ' fill-opacity=".85"' : '');
}
/** Its trunk: a level back with a small hump at the withers, a deep chest, the flank drawn up. */
const TRUNK: P2[] = [[-54, 64], [-36, 55], [-16, 60], [14, 65], [42, 61], [64, 63], [78, 75], [80, 94], [74, 114], [58, 128], [42, 122], [26, 116], [2, 127], [-24, 137], [-48, 134], [-66, 116], [-70, 92]];
function trunkArt(p: Paper): string {
  // (the dark line along its flank)
  const flank = p.mark === p.c ? '' : fill(band([[-31, 122], [-14, 120], [8, 112], [34, 103]], [0.4, 4.8, 4.6, 0.4]), p.mark);
  return fill(smooth(TRUNK), p.c) + flank;
}
const neckArt = (p: Paper) => fill(smooth([[-20, 62], [-42, 46], [-60, 26], [-72, 6], [-88, -2], [-104, 10], [-103, 28], [-96, 48], [-88, 72], [-78, 100], [-58, 118], [-32, 100]]), p.c);
/** From the side: a long straight wedge of a head, one horn, one ear. */
function sideArt(p: Paper): string {
  const dark = p.mark, horn = curve([[-97, 4], [-90, -40], [-78, -88], [-61, -138], [-66, -90], [-76, -42], [-82, 4]].map(([x, y]): P2 => [x, y]), true);
  const face = smooth([[-76, 8], [-86, -4], [-100, -3], [-114, 8], [-134, 27], [-150, 41], [-153, 51], [-145, 56], [-130, 53], [-110, 45], [-90, 39], [-78, 26]], 7), ear = fill(band([[-84, 8], [-70, -2], [-54, -8], [-36, -7]], [3, 7.2, 8, 0.4]), p.c);
  const mask = dark === p.c ? '' : fill(smooth([[-88, 2], [-98, 4], [-103, 17], [-104, 34], [-98, 40], [-92, 28], [-88, 14]], 7), dark) + fill(smooth([[-122, 18], [-138, 32], [-144, 39], [-134, 37], [-122, 28]], 6), dark) + fill(poly(oval(-150, 48, 4.2, 4.6, 20)), dark);
  return fill(horn, dark) + ear + fill(face, p.c) + mask;
}
/** And from the front: a narrow shield, two ears held out, two horns. */
function frontArt(p: Paper): string {
  const h = (d: number) => fill(curve([[-93 + d * 3, 2], [-93 + d * 8, -40], [-93 + d * 15, -90], [-93 + d * 25, -140], [-93 + d * 24.6, -90], [-93 + d * 19, -40], [-93 + d * 15, 4]], true), p.c), e = (d: number) => fill(band([[-93 + d * 12, 10], [-93 + d * 30, 0], [-93 + d * 48, -4], [-93 + d * 66, 1]], [4, 8.6, 8.8, 0.4]), p.c);
  return h(-1) + h(1) + e(-1) + e(1) + fill(smooth([[-93, -5], [-77, 0], [-73, 14], [-78, 34], [-83, 54], [-86, 66], [-93, 70], [-100, 66], [-103, 54], [-108, 34], [-113, 14], [-109, 0]], 7), p.c)
    // (its near cheek, or the head would be lost on the neck behind it)
    + fill(band([[-75, 22], [-80, 42], [-84, 60], [-93, 69]], [0.3, 1.7, 1.7, 0.4]), p.far);
}
const EYES: P2 = [-93, 17];
const eyesArt = () => [-1, 1].map((d) => fill(poly(oval(EYES[0] + d * 10.6, EYES[1], 5.2, 7.4, 30, d * 34)), '#FFF3DC') + fill(poly(oval(EYES[0] + d * 9.6, EYES[1] - 0.4, 3.3, 4.6, 24)), '#43293A') + fill(poly(oval(EYES[0] + d * 9.6 - 1.2, EYES[1] - 2.2, 1.2, 1.4, 14)), '#FFF3DC')).join('');
const tailArt = (p: Paper) => fill(band([[70, 68], [83, 82], [90, 106], [92, 130]], [5.4, 4, 3.2, 3]), p.c) + fill(curve([[90, 122], [99, 136], [100, 154], [92, 172], [85, 154], [86, 136]], true), p.mark);

/** Its own bones, all in the picture; each of them where its joint is drawn. */
export function herdBones(): Record<string, { on: string; at: V3 }> {
  const o: Record<string, { on: string; at: V3 }> = {}, put = (k: string, at: V3) => { o[k] = { on: 'world', at }; };
  PAPER.forEach((_, j) => { const n = names(j); put(n.rump, HIP); put(n.chest, WAIST); put(n.neck, NECK); put(n.head, POLL); put(n.tail, DOCK); put(n.tuft, TUFT); put(n.floor, [0, G + 1, 0]); if (!j) { put(n.look, POLL); put(n.eyes, [...EYES, 0]); } LEG.forEach((l, i) => { put(n.up(i), l[0]); put(n.low(i), l[1]); }); });
  return o;
}
/** The pieces: seen while the param `herd` is 1 (he himself is not, meanwhile). */
export function herdPieces(): Piece[] {
  const when = { by: 'herd', is: 1 }, own = { placed: true, always: true, plain: true, when };
  return [2, 1, 0].flatMap((j): Piece[] => {
    const p = PAPER[j], n = names(j), share = (a: string, b: string, u: number): [string, number][] => [[a, 1 - u], [b, u]];
    const leg = (i: number): Piece => ({ ...own, name: `h${j}leg${i}`, svg: legArt(i, p), on: (q) => share(n.up(i), n.low(i), soft((q[1] - LEG[i][1][1] + 8) / 16)), cell: 5 });
    return [
      { ...own, name: n.floor, svg: `<ellipse cx="4" cy="${G + 1}" rx="92" ry="8" fill="#16243F" fill-opacity=".14"/>`, on: n.floor, cell: 90 },
      leg(1), leg(3), { ...own, name: `h${j}tailart`, svg: tailArt(p), on: (q) => share(n.tail, n.tuft, soft((q[1] - 112) / 30)), cell: 6 },
      { ...own, name: `h${j}neckart`, svg: neckArt(p), on: (q) => { const u = soft((q[1] - 34) / 66); return [[n.chest, u], [n.neck, 1 - u]]; }, cell: 7 },
      { ...own, name: `h${j}trunk`, svg: trunkArt(p), on: (q) => share(n.chest, n.rump, soft((q[0] + 20) / 56)), cell: 8 }, leg(2), leg(0),
      { ...own, name: `h${j}headart`, svg: sideArt(p), on: n.head, cell: 40, ...(j ? {} : { when: { ...when, and: { by: 'herdLook', is: 0 } } }) },
      ...(j ? [] : [{ ...own, name: 'h0front', svg: frontArt(p), on: n.look, cell: 40, when: { ...when, and: { by: 'herdLook', is: 1 } } }, { ...own, name: 'h0eyesart', svg: eyesArt(), on: n.eyes, cell: 40, when: { ...when, and: { by: 'herdLook', is: 1 } } }] as Piece[]),
    ];
  });
}

/** When it happens, in seconds. */
export const HERD = { stop: 0.66, look: 0.66, blink: 0.9, sit: 1.05, rear: 1.15, out: 1.48 };
const S = 0.92, V = 540, STRIDE = 196, ROW = 266, END = -52;
/** From one value to the next, each on its way by the time it is due. */
const path = (t: number, K: [number, number, number?][]) => { let v = K[0][1]; for (const [at, to, d = 0.12] of K.slice(1)) v = mix(v, to, soft((t - at) / d)); return v; };
const ring = (t: number, at: number, k: number, hz: number, die: number) => (t < at ? 0 : k * Math.exp(-(t - at) / die) * Math.sin((t - at) * 2 * Math.PI * hz));

/** Where all of them are at a moment. */
export function herdAt(q: Now): void {
  const { t, P, p } = q; p.herd = t < HERD.out ? 1 : 0; p.herdLook = 0; if (!p.herd) return;
  p.spin = 99; // (he is not seen himself)
  const d = 0.17, far = V * (HERD.stop - d / 2), gone = (x: number) => { const a = HERD.stop - d, u = Math.min(Math.max(0, x - a), d); return V * Math.min(x, a) + V * (u - (u * u) / (2 * d)); };
  PAPER.forEach((_, j) => {
    const n = names(j), me = j === 0, way = me ? gone(t) : V * t, on = me ? 1 - soft((t - HERD.stop + 0.1) / 0.16) : 1, X = END + far - way - (j ? j * ROW : 0), F = way / STRIDE + 0.1, M = (k: string, m: Mat) => { P[k] = m; };
    // ---- how it holds itself: the body as a whole, the chest on the rump, the neck, the head
    const c = 2 * Math.PI * 2 * F, up = me ? path(t, [[0, 0], [HERD.sit, 1, 0.1], [HERD.rear, 0, 0.12]]) : 0, rear = me ? soft((t - HERD.rear) / 0.14) : 0, hop = me ? soft((t - HERD.out + 0.08) / 0.08) : 0, over = me ? ring(t, HERD.rear + 0.12, 5, 3.6, 0.12) : 0, stop = me ? ring(t, HERD.stop - 0.08, 1, 3, 0.1) : 0;
    const s = S * (1 + 0.2 * rear + 0.09 * hop), bob = on * 3.6 * Math.cos(c) - 1.5, pitch = on * 1.6 * Math.sin(c + 0.6) - stop * 5 - 7 * up * (1 - rear) * -1 + rear * (50 + over), bend = -stop * 3 + rear * 9 - up * 3 + hop * -6;
    const R = (deg: number, w = 1, h = 1) => mul(turn(deg), [s * w, 0, 0, 0, s * h, 0, 0, 0, 1]), press = 1 - 0.1 * up + 0.05 * hop;
    const hip: V3 = [X + s * HIP[0] + 12 * up - 6 * rear, G - s * (G - HIP[1]) * press + s * bob + 13 * up + 12 * rear * (1 - hop) - 12 * hop, 0], rump = mat(R(pitch), hip); M(n.rump, rump);
    const chest = mat(R(pitch + bend), place(rump, HIP, WAIST)); M(n.chest, chest);
    const nod = on * 4 * Math.sin(c - 0.9) + stop * 9, neck = mat(R(pitch * 0.58 + bend * 0.5 + nod * 0.6 + (me ? path(t, [[0, 0], [HERD.look - 0.03, 9, 0.12], [HERD.sit, -12, 0.12], [HERD.rear, -8, 0.14]]) : 0)), place(chest, WAIST, NECK)); M(n.neck, neck);
    const poll = place(neck, NECK, POLL), tip = pitch * 0.1 + nod * 0.7 + (me ? path(t, [[0, 0], [HERD.sit, -10, 0.12], [HERD.rear, 6, 0.16]]) : 0);
    M(n.head, mat(R(tip), poll));
    if (me) {
      // ---- it looks round: the wedge folds up, the shield opens out of it, a little too far, and back
      // (it never narrows to a strip: the other drawing of it comes in on a blink)
      const u = (t - HERD.look) / 0.1, back = (t - HERD.sit + 0.02) / 0.1, w = back > 0 ? 1 - 2 * Math.min(1, back) : u < 0 ? -1 : -1 + 2 * Math.min(1, u); p.herdLook = w > 0 ? 1 : 0;
      const k = Math.max(0.78, Math.abs(w)), z = p.herdLook ? 1.2 : 1, wide = k * (1 + ring(t, HERD.look + 0.09, 0.14, 5, 0.07) * (w > 0 ? 1 : 0)), H = mat(R(p.herdLook ? -4 + ring(t, HERD.look + 0.08, 5, 4, 0.1) + 5 * soft((t - HERD.blink) / 0.1) : tip, wide * z, z), poll); M(p.herdLook ? n.look : n.head, H); if (!p.herdLook) M(n.look, H);
      const shut = Math.max(0, ...[HERD.look + 0.05, HERD.blink, HERD.sit + 0.03].map((b) => 1 - Math.abs(t - b) / 0.055)), E = mat(mul(H, [1, 0, 0, 0, Math.max(0.08, 1 - shut), 0, 0, 0, 1]), place(H, POLL, [...EYES, 0])); M(n.eyes, E);
    }
    // ---- the tail
    const wag = on * 9 * Math.sin(c * 0.5) + stop * 16 + (me ? path(t, [[0, 0], [HERD.rear, -46, 0.16]]) : 0) + over * 3, tail = mat(R(pitch * 0.25 + wag), place(rump, HIP, DOCK)); M(n.tail, tail); M(n.tuft, mat(R(pitch * 0.12 + wag * 1.7 + on * 6 * Math.sin(c * 0.5 - 1)), place(tail, DOCK, TUFT)));
    // ---- the legs: two and two across, each hoof staying where it is put down
    LEG.forEach((l, i) => {
      const fore = i < 2, body = fore ? chest : rump, H = place(body, fore ? WAIST : HIP, l[0]), f = (((F + (i === 0 || i === 3 ? 0 : 0.5)) % 1) + 1) % 1, swing = STRIDE * 0.48, w = (f - 0.48) / 0.52, stand = X + s * l[2][0];
      const x = f < 0.48 ? swing * (f / 0.48 - 0.5) : swing * (0.5 - soft(w)), lift = f < 0.48 ? 0 : Math.sin(Math.PI * w);
      let foot: V3 = [stand + on * x, G - on * lift * (fore ? 30 : 22) * s, 0];
      if (me && fore && rear > 0) { // (its front legs go up with it, folded, the near one higher)
        const g = add(H, [(i ? -62 : -46) * s, (i ? -4 : 42) * s + over, 0]); foot = [mix(foot[0], g[0], rear), mix(foot[1], g[1], rear), 0];
        if (hop) foot = [foot[0] - 14 * hop, foot[1] - 26 * hop, 0];
      }
      if (me && !fore) foot = [foot[0] - (i === 2 ? 2 : 24) * s * rear, foot[1] - 9 * hop, 0];
      const m = joint(H, foot, 48 * s * 1.02, (fore ? 52 : 56) * s * 1.02, SIDE[i]), a = limb(l[0], l[1], H, m), b = limb(l[1], l[2], m, foot), big = (B: Mat): Mat => mat(mul(B, [s, 0, 0, 0, 1, 0, 0, 0, 1]), [B[9], B[10], B[11]]);
      M(n.up(i), big(a)); M(n.low(i), big(b));
    });
    M(n.floor, mat([s * (1 - 0.35 * rear), 0, 0, 0, s, 0, 0, 0, 1], [X + 34 * rear, G + 1, 0]));
  });
  // (his own shade on the floor waits outside)
  for (const k of ['floor', 'sole0', 'sole1']) if (P[k]) P[k][9] += 3000;
}
