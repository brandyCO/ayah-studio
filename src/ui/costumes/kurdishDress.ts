// The Kurdish dress, the woman's and the girl's half of the outfit (from photographs of women dancing at Nowruz and a
// Şırnak portrait of 1911): a long gathered dress strewn with flowers, a short open velvet waistcoat, a belt of gold
// medallions, sleeves that fall in long points from the wrist, a flowered roll round the brow with little gold drops. The
// woman's hair and neck stay under a cream scarf; the girl wears the roll on her own hair.
import { COSTUME_KIT } from '../figure';
import { Egg, Lathe, View, both, curve, fill, inside, line, mass, oval, poly, shift, soften, type P2, type P3, type Tone } from '../costume3d';
import { HEAD_D, bodyFit, headOf, openHand, sleeve, type Fig, type Limb, type Sleeve } from './common';
import { KURD, posed, type Cloth, type KurdPose } from './kurdish';

const SCARF: Tone = { c: '#FFF4E0', sh: '#C77F86', op: 0.32 }, GOLD: Tone = { c: '#F0AE2C', sh: '#A24E12', op: 0.42 }, DEEP = '#B9742A';
export const DRESS_REST: [Limb, Limb] = [
  { s: [-39, 84, 0], e: [-67, 107, 6], h: [-97, 121, 26] },
  { s: [39, 84, 0], e: [73, 105, 2], h: [47, 116, 43] },
];
const n = (x: number) => Math.round(x * 100) / 100;
const pt = (p: P2) => `${n(p[0])},${n(p[1])}`;
const TOP = new Lathe([[52, 28, 25], [64, 41, 35], [78, 49, 41], [92, 49, 41], [106, 44, 38], [118, 45, 39], [130, 50, 43]]);
const SKIRT0 = new Lathe([[108, 44, 38], [120, 50, 43], [138, 61, 53], [160, 70, 61], [184, 77, 68], [205, 82, 73]]);
/** The skirt full of air: every height on it is the resting skirt's, its hem lifted and thrown wide by `puff`, trailing to
 *  one side by `sway`. */
class Skirt extends Lathe {
  private m: (y: number) => number;
  constructor(puff: number, sway: number) {
    const k = (y: number) => Math.max(0, (y - 116) / 92), m = (y: number) => y - puff * 17 * k(y) ** 1.4;
    super(SKIRT0.rows.filter((_, i) => i % 5 === 0 || i === SKIRT0.rows.length - 1).map((r) => [m(r.y), r.a * (1 + puff * 0.34 * k(r.y)), r.b * (1 + puff * 0.34 * k(r.y)), sway * k(r.y) ** 1.3, 0] as [number, number, number, number, number]), 3);
    this.m = m;
  }
  private f = (y: undefined | number | ((t: number) => number)) => (y === undefined ? undefined : (t: number) => this.m(typeof y === 'function' ? y(t) : y));
  outline(v: View, a?: number | ((t: number) => number), b?: number | ((t: number) => number)) { return super.outline(v, this.f(a), this.f(b)); }
  ring(g: (t: number) => number, v: View) { return super.ring((t) => this.m(g(t)), v); }
  line(p: P2[], v: View) { return super.line(p.map(([t, y]) => [t, this.m(y)] as P2), v); }
  face(t: number, y: number, v: View) { return super.face(t, this.m(y), v); }
  decal(t: number, y: number, p: P2[], v: View) { return super.decal(t, this.m(y), p, v); }
  fold(p: P2[], v: View, w: number, b = false) { return super.fold(p.map(([t, y]) => [t, this.m(y)] as P2), v, w, b); }
}
const BELT = new Lathe([[101, 46.5, 40.5], [109, 47, 41], [118, 49.5, 43.5], [126, 52, 45.5]]);
const VEST = new Lathe([[53, 31, 28], [64, 44.5, 38.5], [78, 52, 44.5], [91, 50.5, 43], [108, 46, 40]]);
/** The waistcoat a hair wider: what is cut from it leaves no thread along its edge. */
const VESTX = new Lathe([[50, 31, 28], [64, 46.5, 40.5], [78, 54, 46.5], [91, 52.5, 45], [112, 48, 42]]);
const SCARF_HOOD = new Lathe([[-72, 0, 0], [-68, 25, 26, 0, -2], [-54, 46, 48, 0, -2], [-30, 57, 57, 0, -2], [0, 58, 56, 0, -2], [28, 56, 52, 0, -1], [46, 48.5, 44], [57, 46, 41], [66, 49, 43], [74, 55, 47]]);
const SLEEVE: [number, number, number] = [18, 16, 13.5];

export function kurdishDress(f: Fig, deg: number, o: KurdPose = {}): string {
  const v = new View(deg), L: Cloth = o.look ?? KURD.slate, D = L.dress ?? L.suit, fit = bodyFit(f), girl = f.body === 3, sw = o.fringe ?? 0, foot = o.feet ?? ([[0, 0, 0], [0, 0, 0]] as [P3, P3]), SKIRT = new Skirt(o.puff ?? 0, o.sway ?? 0);
  // (what runs round her sinks a little towards us, as on anything round)
  const bow = (y: number, k: number) => (th: number) => y + k * Math.cos(((th + deg) * Math.PI) / 180);
  // ---- her arms first: they darken what they lie on
  const lim = o.arms ?? DRESS_REST;
  const A = lim.map((l, i) => {
    const d = i ? 1 : -1, hole = VEST.patch(oval(90 * d, 83, 38, 17.5, 72), v), s0: P2 = [v.x(l.s), l.s[1]];
    let b: Bell | undefined;
    const s = sleeve(v, d, l, L.sleeve ?? D, { w: SLEEVE, hole, lit: [poly(oval(s0[0], s0[1] + 2, 21, 21, 28)), hole], more: (q) => { b = bell(q, sw); return [b.cloth]; } });
    const [under, over, hand] = armOf(v, f, d, l, s, b!, L);
    return { ...s, front: [...s.front, b!.lining, ...hand], hole, under, over };
  }).sort((p, q) => p.z - q.z);
  const inFront = A.filter((a) => !a.behind), cast = (x: number, y: number) => inFront.flatMap((a) => a.front.map((d) => shift(d, x, y)));
  const H = girl && f.head < 2 ? ownHair(f, v, L, o) : scarf(f, v, L, o);
  // ---- the toes of her shoes, under the hem
  const shoes = [-1, 1].map((d, i) => { const [X, Y, Z] = foot[i], e = new Egg([d * 28 + X, 208 + Y, 42 + Z], [16, 9, 26], -4 - Math.max(-34, Y * 1.1), d * 6); return [v.z(e.o), mass([e.outline(v)], L.sash, { dx: -3, dy: -3.5 })] as [number, string]; }).sort((a, b) => a[0] - b[0]).map((q) => q[1]).join('');
  // ---- the skirt: seven deep folds, a woven border, one row of large flowers
  const W = 7, wave = (y: number, k = 3) => (th: number) => bow(y, 3.5)(th) + k * Math.cos((th * Math.PI * W) / 180);
  const hem = SKIRT.outline(v, 106, wave(200)), under = SKIRT.outline(v, 185, wave(206, 3.4)), beltD = BELT.outline(v, bow(103, 2), bow(117, 2.6));
  const folds: string[] = [];
  let flowers = '';
  for (let i = 0; i < W; i++) {
    const t = ((i + 0.5) * 360) / W - 180, long = i % 2;
    folds.push(SKIRT.fold([[t, 203], [t - 1, 184], [t - 3, long ? 148 : 162]], v, 7), SKIRT.fold([[t + 23, 112], [t + 24, 128], [t + 27, long ? 144 : 152]], v, 5.4));
  }
  for (let i = 0; i < W; i++) {
    const t = (i * 360) / W - 180, big = i % 2;
    flowers += bloom(SKIRT, v, t, big ? 168 : 165, big ? 11 : 10, big ? L.sash.c : L.petals[1], big ? L.petals[0] : L.sash.c, i, L.petals[2]);
  }
  const border = fill(SKIRT.outline(v, wave(183), wave(196)), L.sash.c) + line(SKIRT.ring(wave(183), v), L.stitch, 3) + line(SKIRT.ring(wave(196.6), v), L.stitch, 3)
    + Array.from({ length: 21 }, (_, i) => (i * 360) / 21 - 180).map((t) => fill(SKIRT.decal(t, wave(189.8)(t), [[0, -4], [4, 0], [0, 4], [-4, 0]], v), L.petals[1])).join('');
  const skirt = mass([under], SCARF, { dx: -13, dy: -2, cast: [shift(hem, 1, 2.5)] }) + mass([hem], D, { dx: -9, dy: -3, over: flowers + border, cast: [...folds, shift(beltD, 1, 6), ...cast(3, 5)] });
  // ---- the bodice, the waistcoat open over it, the belt
  const vee = soften([[-36, 48], [-29, 68], [-16, 80], [0, 86], [16, 80], [29, 68], [36, 48]], 6), cape = H.cape ? [shift(H.cape, 1, 5)] : [];
  const bod = mass([TOP.outline(v, 52, 116)], D, { dx: -6, dy: -4, cast: [...cape, ...cast(3, 5)], over: line(TOP.line(vee, v), L.stitch, 3) }) + mass([TOP.patch(vee.map(([t, y]) => [t * 0.98, y - 0.8] as P2), v)], SCARF, { dx: 0, dy: 0, cast: cape });
  const gap = (s: number): P2[] => [[25 * s, 50], [22 * s, 70], [15 * s, 90], [9 * s, 112]], open = VESTX.patch([...gap(1), ...gap(-1).reverse()], v);
  const rim = [1, -1].map((s) => line(VESTX.line(soften(gap(s)), v), L.stitch, 7) + line(VEST.line([...oval(90 * s, 83, 41, 19, 72), [90 * s + 41, 83]] as P2[], v), L.stitch, 3.4)).join('');
  const motif = bloom(VEST, v, 180, 80, 9, L.petals[0], L.sash.c, 0, L.stitch) + [1, -1].map((s) => fill(VEST.decal(180 + 30 * s, 84, oval(0, 0, 3, 3, 14), v), L.petals[0])).join('');
  const vest = mass([VEST.outline(v, 53, 108)], L.sash, { dx: -6, dy: -4, cut: open || undefined, over: rim + motif, cast: [...cape, ...cast(3, 5)] });
  const M = 15, on: string[] = [];
  let coins = '';
  for (let i = 0; i < M; i++) {
    const t = (i * 360) / M, big = i === 0, r = big ? 10.5 : 5.4, y = bow(110, 2.3)(t);
    if (big && BELT.face(0, 110, v) < 0.14) continue;
    if (big) { on.push(BELT.decal(t, y, oval(0, 0, r, r, 48), v)); coins += fill(BELT.decal(t, y, oval(0, 0, r, r, 48), v), '#FFD65C') + fill(BELT.decal(t, y, oval(0, 0, r * 0.6, r * 0.6, 40), v), L.sash.c) + fill(BELT.decal(t, y, oval(-1.6, -1.8, 1.9, 1.9, 24), v), '#FF9AA0'); } else if (Math.abs(((t + 180) % 360) - 180) > 20) coins += fill(BELT.decal(t, y, oval(0, 0, r, r, 36), v), '#FFD65C') + fill(BELT.decal(t, y, oval(0, 0, r * 0.45, r * 0.45, 26), v), DEEP);
    const q = t + 180 / M, k = BELT.face(q, 118, v);
    if (k > 0.2) { const p = BELT.pt(q, bow(118, 2.6)(q)); on.push(poly(oval(v.x(p), p[1] + 2.4, 3.3 * Math.max(0.45, k), 4.2, 28))); }
  }
  const belt = mass([beltD, ...on], GOLD, { dx: -5, dy: -3, over: coins, cast: cast(3, 5) });
  // ---- together: an arm that starts behind her comes back over her from the elbow on
  const far = A.filter((a) => a.far || a.behind).map((a) => a.under + a.svg + a.over).join(''), low = shoes + legs(f, v, foot, o.puff ?? 0) + skirt;
  let s = bod + vest + belt;
  for (const a of A) if (!a.behind || !a.far) s += a.under + behindBody(a, [TOP.outline(v, 52, 116), VEST.outline(v, 53, 108), ...(a.far ? [hem, beltD] : [])]) + a.over;
  if (!H.cape) s = neck(f, v) + s;
  return posed(f, v, o, fit.wrap, far, low, s, H.svg);
}
/** A five-petalled flower with two leaves, laid on a body. */
function bloom(S: Lathe, v: View, t: number, y: number, r: number, c: string, eye: string, turn: number, leafC: string): string {
  if (S.face(t, y, v) < 0.1) return '';
  const lf = (a: number) => fill(S.decal(t, y, oval(r * 1.18 * Math.cos(a), r * 1.18 * Math.sin(a), r * 0.55, r * 0.27, 28, (a * 180) / Math.PI), v), leafC);
  return lf(0.5 + (turn % 3) * 0.5) + lf(2.9 + (turn % 3) * 0.5) + [0, 1, 2, 3, 4].map((k) => { const a = (k / 5) * 2 * Math.PI - Math.PI / 2 + (turn % 2) * 0.3; return fill(S.decal(t, y, oval(r * 0.56 * Math.cos(a), r * 0.56 * Math.sin(a), r * 0.45, r * 0.45, 30), v), c); }).join('') + fill(S.decal(t, y, oval(0, 0, r * 0.32, r * 0.32, 26), v), eye);
}
/** An arm where the body hides it: gone behind the body, back again in its armhole and wherever it lies in front. */
function behindBody(a: { svg: string; hole: string; front: string[] }, body: string[]): string {
  const id = `ab${(++uid).toString(36)}`, w = (d: string, c: string) => (d ? `<path d="${d}" fill="${c}"/>` : '');
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="-260" y="-260" width="520" height="620"><rect x="-260" y="-260" width="520" height="620" fill="#fff"/>${body.map((d) => w(d, '#000')).join('')}${a.hole ? `<path d="${a.hole}" fill="#fff" stroke="#fff" stroke-width="1"/>` : ''}${a.front.map((d) => w(d, '#fff')).join('')}</mask><g mask="url(#${id})">${a.svg}</g>`;
}
let uid = 0;

interface Bell { cloth: string; lining: string; edge: string; near: string; m: number; way: string }
/** The sleeve widens below the forearm and falls in a long point: one cloth with the arm from the elbow on; its mouth, a
 *  long drop round the wrist, shows the red lining when it faces us. */
function bell(s: Sleeve, sw: number): Bell {
  const [ux, uy] = s.dir, W = s.wrist, E = s.elbow, up = Math.abs(uy), r = SLEEVE[1];
  let nx = -uy, ny = ux;
  if (ny + 0.35 * Math.sign(W[0]) * nx < 0) { nx = -nx; ny = -ny; }
  const from = (p: P2) => (a: number, c: number): P2 => [p[0] + ux * a + nx * c, p[1] + uy * a + ny * c], at = from(W), en = from(E);
  const t0 = at(-7 * (1 - up), 10 + 9 * up), T: P2 = [t0[0] + sw * 14, t0[1] + 50], m = Math.abs(s.open) * s.w * 0.95 + 1.5;
  // (on from the elbow's own round without a corner)
  const q1 = en(0.1 * r, 1.8 * r), out = `C${pt(q1)} ${pt([T[0] + (q1[0] - T[0]) * 0.5, T[1] - 20])} ${pt(T)}`;
  const side = (k: number) => `C${pt([T[0] + (at(k, 0)[0] - T[0]) * 0.75, T[1] - 17])} ${pt(at(k * 1.15, s.w * 1.3))} ${pt(at(k, 0))}C${pt(at(k * 0.95, -s.w * 0.6))} ${pt(at(k * 0.55, -s.w))} ${pt(at(0, -s.w))}`;
  const back = (k: number) => `C${pt(at(k * 0.55, -s.w))} ${pt(at(k * 0.95, -s.w * 0.6))} ${pt(at(k, 0))}C${pt(at(k * 1.15, s.w * 1.3))} ${pt([T[0] + (at(k, 0)[0] - T[0]) * 0.75, T[1] - 17])} ${pt(T)}`;
  const loop = `M${pt(T)}${side(m)}${back(-m)}Z`, faces = s.open > -0.12;
  return { cloth: `M${pt(en(-0.4 * r, 0))}L${pt(en(-0.8 * r, 0.6 * r))}${out}${side(m)}L${pt(en(0, -0.4 * r))}Z`, lining: faces ? loop : '', edge: `M${pt(T)}${side(m)}`, near: faces ? `M${pt(at(0, -s.w))}${back(-m)}` : '', m, way: `M${pt(at(-0.5, -60))}L${pt(at(90, -60))}L${pt(at(90, 90))}L${pt(at(-0.5, 90))}Z` };
}
/** The whole arm: the sleeve, its mouth, then the cream cuff and the hand coming out of it; seen from behind the mouth, the
 *  sleeve lies over them. */
function armOf(v: View, f: Fig, d: number, l: Limb, s: Sleeve, b: Bell, L: Cloth): [under: string, over: string, hand: string[]] {
  const [ux, uy] = s.dir, W = s.wrist, T = (a: number, c: number): P2 => [W[0] + ux * a - uy * c, W[1] + uy * a + ux * c], side = d * (v.c < -0.05 ? -1 : 1), hip = l.hand === 'hip';
  // (on the hip the fingers lie forward along the belt, whatever way the arm comes)
  let ang = l.ang ?? Math.atan2(uy, ux);
  if (hip) { const g = Math.atan2(l.h[0] / 47, l.h[2] / 41) / (Math.PI / 180), q = BELT.pt(g * 0.3, l.h[1] + 7), x = v.x(q) - v.x(l.h); ang = Math.atan2(7, x); }
  const wave = l.hand === 'wave', lie = !l.hand || hip || wave || l.hand === 'heart' || l.hand === 'rest', at: P2 = lie ? [W[0] + ux * 6 + Math.cos(ang) * 13, W[1] + uy * 6 + Math.sin(ang) * 13] : [v.x(l.h), l.h[1]];
  const own = lie ? openHand(at, ang, f.skin, hip || l.hand === 'heart' ? (Math.cos(ang) > 0 ? -1 : 1) : ((Math.sin(ang) * side > 0 ? 1 : -1) as 1 | -1), { thumb: !hip, k: wave ? 1.04 : 0.98, curl: wave ? 0 : hip ? 0.38 : 0.3, spread: wave ? 1 : 0 }) : null;
  const hand = own?.svg ?? `<g transform="translate(${n(at[0])} ${n(at[1])}) scale(.9) translate(${n(-at[0])} ${n(-at[1])})">${COSTUME_KIT.hand(at[0], at[1], ang, f.skin, side, l.hand as 'fist')}</g>`;
  const cw = 10.4, k = b.lining ? -b.m - 6 : 0, cuff = mass([`M${pt(T(k, -cw + 1))}L${pt(T(7, -cw))}Q${pt(T(10, 0))} ${pt(T(7, cw))}L${pt(T(k, cw - 1))}Q${pt(T(k - 3, 0))} ${pt(T(k, -cw + 1))}Z`], SCARF, { dx: -2.4, dy: -2.4, over: line(`M${pt(T(6, -cw - 1))}Q${pt(T(9, 0))} ${pt(T(6, cw + 1))}`, L.stitch, 2.8) });
  const edge = line(b.edge, L.stitch, 3.4);
  // (the arm comes out from behind the near side of the mouth)
  return b.lining ? ['', mass([b.lining], L.sash, { dx: 4, dy: 12 }) + edge + both([b.lining, b.way], hand + cuff) + line(b.near, L.stitch, 3.4), own?.d ?? []] : [both([b.way], hand + cuff), edge, own?.d ?? []];
}
/** Under the lifted hem: her loose white trousers down to the shoes. */
function legs(f: Fig, v: View, foot: [P3, P3], puff: number): string {
  if (puff < 0.02 && foot.every((q) => q.every((x) => !x))) return '';
  return [-1, 1].map((d, i) => { const [X, Y, Z] = foot[i]; return new Lathe([[150, 28, 26, d * 24, 0], [184, 25, 24, d * 27 + X * 0.7, 6 + Z * 0.7], [203 + Y, 17, 17, d * 28 + X, 22 + Z]]).outline(v); }).map((d) => mass([d], SCARF, { dx: -4, dy: -3 })).join('');
}
function neck(f: Fig, v: View): string { return fill(new Lathe([[40, 19, 19], [70, 21, 20]]).outline(v), f.skin > 3 ? '#8E5530' : '#D97F5E'); }

/** The flowered roll round the brow, padded and round, its gold drops on the forehead. */
const ROLL = new Lathe([[-63, 47, 48, 0, -2], [-60.5, 55, 55, 0, -2], [-55, 61, 60.5, 0, -2], [-46, 64, 63, 0, -2], [-37, 62.5, 61.5, 0, -2], [-31, 57.5, 56.5, 0, -2], [-28, 51, 50, 0, -2]]);
function roll(v: View, L: Cloth): { svg: string; d: string; drops: string } {
  const lie = (y: number) => (t: number) => y - 3 * Math.cos((t * Math.PI) / 180), d = ROLL.outline(v, lie(-60), lie(-31)), K = 10;
  let fl = '';
  const beads: string[] = [], twist: string[] = [];
  let pins = '';
  for (let i = 0; i < K; i++) {
    const t = (i * 360) / K, y = lie(-46.5)(t), k = i % 3;
    twist.push(ROLL.fold([[t + 13, lie(-60)(t)], [t + 19, y], [t + 22, lie(-31)(t)]], v, 4.4, true));
    fl += bloom(ROLL, v, t, y, 8, L.petals[k], k ? L.petals[0] : L.sash.c, i, k === 2 ? L.petals[0] : L.petals[2]);
  }
  for (let t = -70; t <= 70; t += 14) { const y = lie(-31)(t), fc = ROLL.face(t, y, v); if (fc < 0.28) continue; const p = ROLL.pt(t, y, -2), x = v.x(p), w = 4.6 * Math.max(0.5, fc); pins += line(`M${n(x)},${n(y - 3)}v5`, DEEP, 1.8); beads.push(poly(oval(x, y + 6.4, w, 4.8, 30))); }
  return { d, drops: pins + mass(beads, { ...GOLD, c: '#FFD04F' }, { dx: -1.6, dy: -1.8 }), svg: mass([d], L.sash, { dx: -5, dy: -6, over: fl, cast: twist }) };
}
/** What darkens the face: one shape, whatever lies over it. */
const faceShade = (ds: string[], c: string, op: number) => `<g opacity="${op}">${ds.join('').replace(/fill="[^"]*"/g, `fill="${c}"`)}</g>`;
function scarf(f: Fig, v: View, L: Cloth, o: KurdPose): { svg: string; cape: string } {
  const bare: Fig = { ...f, head: 0, hair: 0 }, H = SCARF_HOOD, open = oval(0, 5, 41, 43, 80), rim = open.map(([x, y]) => [(Math.asin(Math.max(-1, Math.min(1, x / H.at(y).a))) * 180) / Math.PI, y] as P2);
  const hole = H.patch(rim, v), loop = rim.map(([t, y]) => { const p = H.pt(t, y); return [v.x(p), y] as P2; }), shows = v.c > -0.3;
  const cloth = H.outline(v, -72, (t) => 65 + 2.6 * Math.cos((t * Math.PI * 3) / 180 + 0.6) + 2 * Math.cos(((t + v.deg) * Math.PI) / 180)), R = roll(v, L);
  let s = '';
  if (shows) {
    s += fill(curve(loop, true), '#E9C3B4') + `<g transform="translate(${n(v.s * 5)} 0)">${both([shift(H.outline(v), -v.s * 5, 0)], headOf(bare, v.deg, o.xp))}</g>`;
    if (hole) s += inside(hole, inside(shift(HEAD_D, v.s * 5, 0), faceShade([`<path fill-rule="evenodd" d="M-200,-200H200V200H-200Z${shift(hole, 2, 5)}" fill=""/>`, fill(shift(R.d, 1, 7), '#000')], '#7A2E3A', 0.27)));
  }
  // (its folds run from the temple under the chin and cross to the far shoulder)
  const folds = [[[-64, -14], [-62, 18], [-46, 42], [-14, 56], [16, 60]], [[66, 27], [49, 43], [28, 51]], [[110, 6], [102, 34], [84, 55]], [[-122, 4], [-118, 32], [-105, 56]], [[150, -14], [158, 18], [150, 56]], [[214, -18], [206, 14], [214, 54]]].map((p, i) => H.fold(p as P2[], v, i ? 5 : 5.6, true));
  s += mass([cloth], SCARF, { dx: -8, dy: -5, cut: shows ? hole : undefined, cast: [...folds, shift(R.d, 1, 6)] });
  return { svg: s + (v.c > -0.95 ? R.drops : '') + R.svg, cape: cloth };
}
function ownHair(f: Fig, v: View, L: Cloth, o: KurdPose): { svg: string; cape: string } {
  const R = roll(v, L);
  return { svg: headOf({ ...f, head: 0 }, v.deg, o.xp) + (v.c > -0.5 ? inside(HEAD_D, fill(shift(R.d, 1, 6), '#4A1626', ' fill-opacity=".28"')) : '') + R.drops + R.svg, cape: '' };
}
