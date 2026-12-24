// The Kashmiri outfit (everyday), the man: a long straight pheran of plum wool down to his shins, its neck and the slit at
// its front worked in gold tilla, its wide sleeves hanging EMPTY because his arms are tucked inside round a kangri, the
// wicker firepot every Kashmiri keeps warm under the pheran in winter; a karakul cap, its crown pinched along the middle.
// Its one strong shape: a tall plain block with two limp sleeves and a round warm belly. Its joke: where are his arms?
import { Egg, Lathe, View, fill, inside, leaf, line, mass, oval, poly, rope, shift, soften, type P2, type P3, type Tone } from '../../costume3d';
import { suitFace, type Acting } from '../suitFace';
import { HEAD_D, headOf, headShade, openHand, posed, type Fig, type HeadPose, type StandPose, type Xp } from '../common';

export const WOOL: Tone = { c: '#7C3E6E', sh: '#2E0F3E', op: 0.46, hi: '#9C5A8C' }, TILLA: Tone = { c: '#F2B33D', sh: '#9A4A12', op: 0.42, hi: '#FFD978' };
const LINING = '#3A1640', SHALWAR: Tone = { c: '#F6EDE0', sh: '#9C7F9E', op: 0.34 }, LEATHER: Tone = { c: '#8A4A2B', sh: '#3A1414', op: 0.5, hi: '#A8603A' };
export const KARAKUL: Tone = { c: '#8E8798', sh: '#2E2440', op: 0.5, hi: '#B3ACBD' };

export interface KashPose extends StandPose {
  xp?: Xp; head?: HeadPose;
  /** Each empty sleeve: how far it swings out from hanging straight (degrees, + away from him), and how it flaps at its
   *  mouth (-1..1). */
  sleeves?: [number, number]; flap?: [number, number];
  /** How far each foot is moved (his right, his left), toes turned out (degrees). */
  feet?: [P3, P3]; toes?: [number, number];
  /** How full the pheran is in front: his arms round the kangri (0 flat, 1 the picture). */
  belly?: number;
  /** The cap moved, turned, larger. */
  hat?: { x?: number; y?: number; r?: number; k?: number };
  /** The warm breath of the kangri rising out of his neck (0 none, 1 the picture); its sway. */
  steam?: number; drift?: number;
  /** The one hand that has come out, through the slit at his neck, with its cup of pink noon chai: where the hand is (u
   *  units, screen), the cup's tilt (degrees). Without it both hands stay inside. */
  chai?: { at: P2; tilt?: number };
  /** How warm the light under the hem is (0..1): the kangri inside. */
  warm?: number;
  ground?: boolean;
  /** Drawn for the skeleton: each piece that moves by itself, under its name (and `__sl0`/`__sl1`: each sleeve's middle line). */
  rig?: Record<string, string>;
  /** His face acted (lids, mouth) and lit like the camel's. */
  act?: Acting; lit?: boolean;
}
const n = (x: number) => Math.round(x * 100) / 100;
/** The pheran: straight and long, falling from the shoulders, pushed out in front where he holds the kangri. */
const pheranOf = (belly: number) => new Lathe(([[48, 25, 24], [58, 38, 34], [72, 49, 41], [88, 52, 43], [108, 54, 45], [124, 56, 48], [140, 58, 49], [160, 61, 49], [180, 64, 48], [192, 66, 48]] as [number, number, number][])
  .map(([y, a, b]) => { const k = Math.exp(-(((y - 124) / 20) ** 2)) * belly; return [y, a + k * 4, b + k * 12, 0, k * 12] as [number, number, number, number, number]; }));
const HOLE = (d: number) => oval(90 * d, 80, 25, 13, 60);

export function kashmiri(f: Fig, deg: number, o: KashPose = {}): string {
  const v = new View(deg, o.post), hv = new View(deg + (o.head?.turn ?? 0)), front = v.c, B = pheranOf(o.belly ?? 1);
  const bow = (y: number, k: number) => (th: number) => y + k * Math.cos(((th + deg) * Math.PI) / 180);
  const head0 = headShade(f, v, o, 2, 10), bodyD = B.outline(v, 48, bow(192, 2.6));
  // ---- the empty sleeves: wide wool tubes from the shoulder seam, hanging, their open mouths dark inside, a gold band
  const SL = [-1, 1].map((d, i) => {
    const sw = ((o.sleeves?.[i] ?? 6) * Math.PI) / 180, fl = o.flap?.[i] ?? 0, top = B.pt(78 * d, 82, -6);
    const P3s: P3[] = [], L = 104;
    for (let k = 0; k <= 12; k++) {
      const t = k / 12, a = sw * (0.4 + 0.6 * t) + fl * 0.35 * t * t;
      P3s.push([top[0] + d * (Math.sin(a) * L * t + 3 * t - 5 * t * t * t), top[1] + Math.cos(a) * L * t - 2, top[2] * 0.6 + 4 + 16 * t * t * t + fl * 8 * t * t]);
    }
    const P = soften(P3s.map((p) => v.at(p)), 3), W = P.map((_, k) => { const t = k / (P.length - 1); return 18.5 - 5 * Math.sin(Math.PI * Math.min(1, t * 1.15)) + 6 * Math.max(0, t - 0.75) / 0.25; });
    const tube = bandOf(P, W), end = P[P.length - 1], prev = P[P.length - 3], ang = Math.atan2(end[1] - prev[1], end[0] - prev[0]);
    // (the mouth: an oval across the end, seen a little from below since it hangs; the band of tilla round it)
    const ux = Math.cos(ang), uy = Math.sin(ang), wq = W[W.length - 1], open = 0.62 + 0.2 * Math.abs(fl), T = (a: number, w: number): P2 => [end[0] + ux * a - uy * w, end[1] + uy * a + ux * w];
    const mouth = poly(oval(1, 0, wq * open * 0.72, wq * 0.74, 36).map(([x, y]) => T(x, y))), band = poly(oval(-3.5, 0, wq * open + 3.5, wq + 0.6, 44).map(([x, y]) => T(x, y)));
    const z = v.z(top);
    if (o.rig) o.rig[`__sl${i}`] = JSON.stringify(P.filter((_, k) => k % 3 === 0 || k === P.length - 1).map((q) => [n(q[0]), n(q[1])]));
    return { d, i, tube, mouth, band, end, z, hole: B.patch(HOLE(d), v), all: [tube, band, mouth] };
  }).sort((p, q) => p.z - q.z);
  const castS = (x: number, y: number) => SL.filter((s) => s.z > -10).flatMap((s) => s.all.map((d) => shift(d, x, y)));
  // ---- the legs under the hem: loose white shalwar gathered at the ankle, soft pointed leather shoes
  const feet = o.feet ?? ([[0, 0, 0], [0, 0, 0]] as [P3, P3]), toes = o.toes ?? [10, 10];
  const order = [0, 1].sort((a, b) => v.z([a ? 26 : -26, 0, 0]) - v.z([b ? 26 : -26, 0, 0]) || a - b);
  const legs = order.map((i) => {
    const d = i ? 1 : -1, [X, Y, Z] = feet[i];
    const leg = new Lathe([[184, 23, 23, d * 25, 0], [192, 22, 22, d * 25 + X * 0.5, Z * 0.5], [200, 19, 19, d * 25 + X, 2 + Z], [204 + Y, 15, 15, d * 25 + X, 3 + Z]]);
    const yaw = d * toes[i], c = Math.cos((yaw * Math.PI) / 180), q = Math.sin((yaw * Math.PI) / 180), Pp = (x: number, y: number, z: number): P3 => [d * 25 + X + x * c + z * q, y + Y, 5 + Z - x * q + z * c];
    const shoe = new Egg(Pp(0, 206.5, 10), [16, 9, 26], -3, yaw), tip = new Egg(Pp(0, 205, 33), [7.5, 6, 11], -26, yaw), sole = new Egg(Pp(0, 212.4, 10), [16.6, 3.4, 27], 0, yaw);
    return mass([leg.outline(v)], SHALWAR, { dx: -6, dy: 0, cast: [shift(bodyD, 0, 7)] }) + mass([sole.outline(v)], { c: '#4A2016', sh: '#200808', op: 0.4 }) + mass([shoe.outline(v), tip.outline(v)], LEATHER, { dx: -3, dy: -3.4, cast: [shift(leg.outline(v), 0, 3)] });
  }).join('');
  // ---- the pheran: plain wool, gold round the neck and down the slit, two big tilla flowers, a gold line at the hem
  // (the slit open a finger's width: the kangri's glow shows through it, the brightest thing on him)
  const slitL: P2[] = soften([[-4.5, 56], [-4, 76], [-1.2, 100], [0, 104]], 6), slitR = slitL.map(([t, y]) => [-t, y] as P2).reverse();
  const glowD = B.patch([...slitL, ...slitR], v), glow = fill(glowD, '#F2873A') + fill(B.patch(soften([[-1.8, 60], [-1.6, 80], [0, 98], [1.6, 80], [1.8, 60]], 5), v), '#FFD57A');
  const neckRing = (y: number): P2[] => Array.from({ length: 37 }, (_, k) => { const t = -180 + k * 10; return [t, y + 3 * Math.cos((t * Math.PI) / 180)]; });
  const band = B.patch([...neckRing(50), ...neckRing(59.5).reverse()], v), edges = [-1, 1].map((q) => B.patch([...slitL.map(([t, y]) => [t * (q > 0 ? -1 : 1), y] as P2), ...slitL.map(([t, y]) => [(t - 6.5) * (q > 0 ? -1 : 1), y - 1.5] as P2).reverse()], v));
  const stitch = Array.from({ length: 24 }, (_, k) => fill(B.decal(-180 + k * 15 + 7, 55.2, oval(0, 0, 2.2, 2.2, 12), v), WOOL.c)).join('');
  // (the buta: a big gold teardrop each side of the slit, its tip curling up and out, a plum heart in it)
  const drop = (s: number, r: number): P2[] => { const P: P2[] = []; for (let k = 0; k <= 44; k++) { const a = (k / 44) * 2 * Math.PI, rr = r * (0.62 + 0.38 * Math.cos(a)); P.push([s * (rr * Math.sin(a) * 0.95 + (Math.cos(a) > 0.6 ? s * 0 : 0)), -rr * Math.cos(a) * 1.15 + r * 0.4]); } return P; };
  const butaAt = (s: number) => { const th = s * 25, y = 84, tip = B.line(soften([[th + s * 2, y - 12], [th + s * 9, y - 19], [th + s * 16, y - 17], [th + s * 15, y - 11]], 6), v); return fill(B.decal(th, y, drop(s, 12.5), v), TILLA.c) + line(tip, TILLA.c, 4.4) + fill(B.decal(th, y + 1, drop(s, 5.5), v), WOOL.c) + fill(B.decal(th, y + 1.5, oval(0, 0, 2.4, 2.4, 14), v), TILLA.c); };
  const tillaLines = glow + mass([band, ...edges], TILLA, { dx: -2, dy: -2.4, over: stitch });
  const hem = line(B.ring(bow(186, 2.4), v), TILLA.c, 3.4);
  // (the round of the kangri under the wool: lit on its upper side, the cloth falling off it in two curved folds)
  const bel = o.belly ?? 1, round = bel > 0.05 ? fill(B.decal(14, 120, oval(0, 0, 24 * bel, 17 * bel, 30, -14), v), WOOL.hi!, ' fill-opacity=".55"') : '';
  const under = bel > 0.05 ? [B.fold([[-14, 138], [6, 143], [30, 139]], v, 5, true), B.fold([[-6, 147], [12, 152], [32, 148]], v, 4, true)] : [];
  const warmHem = (o.warm ?? 1) > 0.05 ? [[178, 0.1], [184, 0.16], [189, 0.22]].map(([y0, a]) => fill(B.patch([...Array.from({ length: 37 }, (_, k): P2 => [-180 + k * 10, y0]), ...Array.from({ length: 37 }, (_, k): P2 => [180 - k * 10, 194])], v), '#FF9B45', ` fill-opacity="${n(a * (o.warm ?? 1))}"`)).join('') : '';
  // (the folds: from the belly down where the cloth hangs off it; under the arms; a long one each side)
  const folds = [[-40, 150, 182, -6], [-12, 152, 186, 3], [22, 150, 184, 5], [50, 148, 182, 8], [130, 108, 150, -4], [-130, 108, 150, 4]].map(([t, y0, y1, b]) => B.fold([[t, y0], [t + b * 0.5, (y0 + y1) / 2], [t + b, y1]], v, 5.4));
  const pheran = mass([bodyD], WOOL, { dx: -8, dy: -4, cast: [head0, ...castS(4, 5), ...folds, ...under], over: round + warmHem + tillaLines + butaAt(-1) + butaAt(1) + hem + (front < -0.3 ? fill(B.decal(180, 84, drop(1, 12), v), TILLA.c) : '') });
  // (the inside of the neck, where the steam comes out)
  const neck = fill(new Lathe([[40, 20, 20], [62, 22, 21]]).outline(v), f.skin > 3 ? '#8E5530' : '#D97F5E');
  // ---- the sleeves together with the body: each comes out from under the pheran's shoulder
  const sleeves = SL.map((s) => {
    const body = mass([s.tube], WOOL, { dx: -6, dy: -5, cast: [head0] }) + mass([s.band], TILLA, { dx: -2, dy: -2 }) + fill(s.mouth, LINING);
    return { z: s.z, svg: body, far: s.z < -14, i: s.i };
  });
  const behind = sleeves.filter((s) => s.far).map((s) => s.svg).join(''), before = sleeves.filter((s) => !s.far).map((s) => s.svg).join('');
  // ---- the kangri's warm breath out of the neck: two soft curls
  const st = o.steam ?? 1, dr = o.drift ?? 0, sx = v.at(B.pt(14, 96, 2)), steam = st > 0.02 ? [0, 1].map((k) => { const x0 = sx[0] + 26 + k * 12 + dr * 4, y0 = 64, pts: P2[] = soften([[x0, y0], [x0 + 10 + dr * 6, y0 - 16 - k * 6], [x0 + 2 + dr * 12, y0 - 34 - k * 10], [x0 + 14 + dr * 18, y0 - 52 - k * 12]], 7); return `<path d="${leaf(pts.slice(0, Math.max(3, Math.round(pts.length * st))), 7 - k * 1.6, true)}" fill="#FFF4E8" fill-opacity="${n(0.55 * st)}"/>`; }).join('') : '';
  // ---- the cap: karakul, longer than wide, its top pinched into a crease, tight curls all over
  const T = karakul(hv, o.hat), head0h = headOf(f.hair ? { ...f, hair: 1 } : f, hv.deg, o.xp, o.head), head = o.lit || o.act ? suitFace(head0h, f, hv.deg, '', o.act) : head0h;
  const ground = o.ground === false ? '' : '';
  const wm = o.warm ?? 1, warmth = wm > 0.01 ? `<ellipse cx="4" cy="205" rx="52" ry="12" fill="#FF9B45" fill-opacity="${n(0.34 * wm)}"/><ellipse cx="4" cy="200" rx="44" ry="9" fill="#FFC86E" fill-opacity="${n(0.3 * wm)}"/>` : '';
  let chai = '';
  if (o.chai && front > -0.3) {
    // (a cream shirt sleeve out of the slit, the hand round a small cup, the tea's pink and its breath)
    const from = v.at(B.pt(16, 66, 1)), at = o.chai.at, wr: P2 = [at[0] - 20, at[1] + 6], arm = rope(soften([from, [from[0] + (wr[0] - from[0]) * 0.5 + 5, from[1] + (wr[1] - from[1]) * 0.5], wr], 6), Array.from({ length: 13 }, (_, k) => 13.5 - k * 0.2));
    const tl = ((o.chai.tilt ?? -8) * Math.PI) / 180, C = (x: number, y: number): P2 => [at[0] + 6 + x * Math.cos(tl) - y * Math.sin(tl), at[1] - 22 + x * Math.sin(tl) + y * Math.cos(tl)];
    const cup = poly([...soften([C(-15, -14), C(-14, 3), C(-9, 12), C(9, 12), C(14, 3), C(15, -14)], 5)]), rim = poly(oval(0, 0, 15, 4.4, 24).map(([x, y]) => C(x, y - 14))), tea = poly(oval(0, 0, 12.6, 3.2, 22).map(([x, y]) => C(x, y - 13.4)));
    const h = openHand(at, (-12 * Math.PI) / 180, f.skin, -1, { thumb: true, k: 1.05, curl: 0.55 }), CUP: Tone = { c: '#FFF8EE', sh: '#8E6A9E', op: 0.36 };
    const breath = [0, 1].map((k) => { const c = C(-4 + k * 8, -19), pts = soften([c, [c[0] + 4, c[1] - 9], [c[0] - 2, c[1] - 18], [c[0] + 5, c[1] - 27 - k * 4]], 6); return `<path d="${leaf(pts, 4.6 - k, true)}" fill="#FFFFFF" fill-opacity=".7"/>`; }).join('');
    const cuffD = rope(soften([[wr[0] - 7, wr[1] + 3], [wr[0] - 2, wr[1] + 1], [wr[0] + 1, wr[1] - 2]], 4), Array(13).fill(9)), armSvg = mass([arm], { ...SHALWAR, hi: '#FFFFFF' }, { dx: -4, dy: -3, cast: [shift(cuffD, -2, 3)] }) + mass([cuffD], TILLA, { dx: -2, dy: -2 });
    chai = armSvg + h.svg + mass([cup], CUP, { dx: -3, dy: -2, over: line(poly(soften([C(-14.4, -5), C(0, -3.4), C(14.4, -5)], 4), false), '#3D8DB5', 3.6) }) + fill(rim, '#F3E6D6') + fill(tea, '#E79AA6') + breath;
    if (o.rig) { o.rig.arm = posed(f, v, o, '', '', '', '', armSvg); o.rig.cup = posed(f, v, o, '', '', '', '', chai.slice(armSvg.length)); o.rig.__cup = JSON.stringify([at, C(0, -14), from]); }
  }
  const top = neck + behind + pheran + before;
  if (o.rig) {
    const R = o.rig, P = (low: string, top: string, head: string, over = '') => posed(f, v, o, '', low, top, head, over);
    R.legs = P(legs, '', ''); R.warm = P(warmth, '', ''); R.body = P('', neck + pheran, '');
    for (const q of sleeves) R[`sleeve${q.i}`] = P('', q.svg, ''); R.__far = String(sleeves.filter((q) => q.far).map((q) => q.i).join(','));
    R.head = P('', '', head + (hv.c > -0.6 ? inside(HEAD_D, `<g opacity=".3" transform="translate(2 7)">${T.edge}</g>`) : '')); R.cap = P('', '', T.svg); R.steam = P('', '', '', steam);
  }
  return ground + posed(f, v, o, '', legs + warmth, top, head + (hv.c > -0.6 ? inside(HEAD_D, `<g opacity=".3" transform="translate(2 7)">${T.edge}</g>`) : '') + T.svg, (o.chai ? '' : steam) + chai);
}

/** A smooth band through points, `W` half wide at each, its first end round, its last cut square: one outline, no seams. */
function bandOf(P: P2[], W: number[]): string {
  const L: P2[] = [], R: P2[] = [], m = P.length - 1;
  for (let i = 0; i <= m; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(m, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; L.push([P[i][0] + nx * W[i], P[i][1] + ny * W[i]]); R.push([P[i][0] - nx * W[i], P[i][1] - ny * W[i]]); }
  const a = P[0], b = P[1], t = Math.atan2(b[1] - a[1], b[0] - a[0]), cap: P2[] = Array.from({ length: 13 }, (_, k) => { const q = t - Math.PI / 2 - (k / 12) * Math.PI; return [a[0] + Math.cos(q) * W[0], a[1] + Math.sin(q) * W[0]]; });
  return poly([...cap, ...L, ...R.reverse()]);
}

/** The karakul cap: a stiff boat of tight curls, longer front to back than across, its crown pinched along the middle. */
function karakul(v: View, hat: KashPose['hat'] = {}): { svg: string; edge: string } {
  const C = new Lathe([[-80, 43, 55, 0, -3], [-77, 48.5, 59, 0, -3], [-64, 50, 60, 0, -3], [-50, 51, 60, 0, -3], [-44, 51.5, 60.5, 0, -3]]);
  const out = C.outline(v, (th) => -84 + 7 * Math.abs(Math.sin(((th) * Math.PI) / 180)), -44), top = C.ring((th) => -82 + 7 * Math.abs(Math.sin((th * Math.PI) / 180)), v);
  // (curls: rows of small round loops, each with its own dark turn, a little off from row to row)
  let curls = '';
  for (const [y, m, r] of [[-71, 17, 4.8], [-60, 18, 4.8], [-49.5, 18, 4.4]] as [number, number, number][]) for (let k = 0; k < m; k++) {
    const t = (k + (y % 2 ? 0.5 : 0)) * (360 / m) + (y === -67 ? 10 : 0);
    if (C.face(t, y, v) < 0.12) continue;
    curls += line(C.line(Array.from({ length: 9 }, (_, j) => { const a = (-0.9 + j * 0.26) * Math.PI; const per = 0.9; return [t + (r * Math.cos(a)) / per, y + r * 0.8 * Math.sin(a)] as P2; }), v), '#5A506A', 2.6);
  }
  const crease = C.fold([[0, -82], [0, -80], [0, -78]], v, 4) + line(top ? C.line(Array.from({ length: 19 }, (_, k) => [-90 + k * 10, -78.5 + 6 * Math.abs(Math.sin(((-90 + k * 10) * Math.PI) / 180))] as P2), v) : '', '#4A4058', 2.4);
  const h = hat, tf = h.x || h.y || h.r || h.k ? ` transform="translate(${n(h.x ?? 0)} ${n(h.y ?? 0)}) rotate(${n(h.r ?? 0)} 0 -44) translate(0 -44) scale(${n(h.k ?? 1)}) translate(0 44)"` : '';
  const svg = mass([out], KARAKUL, { dx: -6, dy: -5, over: curls + crease });
  return { svg: tf ? `<g${tf}>${svg}</g>` : svg, edge: tf ? `<g${tf}>${fill(out, '#3A1420')}</g>` : fill(out, '#3A1420') };
}
