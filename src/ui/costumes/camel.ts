// The Camel (rare): a whole suit, not a robe with a hat. The hood is the camel's own head, unimpressed under its heavy
// lids, and the wearer looks out from under its big split lip; two legs on two-toed feet, a hump with its woven saddle
// cloth, a rope tail. Its joke: he smiles, the camel does not.
import { Egg, Lathe, View, curve, fill, inside, line, mass, oval, poly, shift, stack, tube, both, type P2, type P3, type Tone } from '../costume3d';
import { HEAD_D, bodyFit, headOf, limb, type Fig, type Limb, type Xp } from './common';

const SAND: Tone = { c: '#E9BE80', sh: '#A2532A', op: 0.3 }, MUZ: Tone = { c: '#F6DDB0', sh: '#A2532A', op: 0.26 };
const BELLY = '#F9E9C8', DARK = '#9A6234', WOOL: Tone = { c: '#A86F3C', sh: '#4E2412', op: 0.34 }, HOOF: Tone = { c: '#7C5233', sh: '#331608', op: 0.4 };
const RED: Tone = { c: '#D8434A', sh: '#5E1033', op: 0.36 }, CREAM = '#FFF3DC', INK = '#3A2320', GOLD: Tone = { c: '#F6BE3B', sh: '#A24E12', op: 0.4 };
// (the sleeves a step deeper than the body, so an arm in front of it always reads)
const SLEEVE: Tone = { c: '#DDAC69', sh: '#A2532A', op: 0.34 };
const LINING = '#8A4A2C', LIP = '#C4705A';

export interface CamelPose {
  xp?: Xp; arms?: [Limb, Limb];
  /** The camel's lids: 0 open, 1 shut; `chew` moves its lip sideways (-1..1), `lip` lifts it (0..1). */
  lid?: number; chew?: number; lip?: number; look?: number; ear?: number;
  /** The tail's swing (-1..1) and the hump's wobble (units). */
  tail?: number; hump?: number;
  /** Its lips blown out, one after the other (-1..1); the tassels' swing (-1..1). */
  flap?: number; tass?: number;
  /** The green twig between its lips: how far it is swung up or down (degrees); none when left out. */
  twig?: number;
  /** The body's height against its rest, pressed or stretched from the soles; the head's own place and tilt on it. */
  sq?: number; head?: { x?: number; y?: number; tilt?: number };
  /** Each foot moved from where it stands (his right, his left). */
  feet?: [P3, P3];
}
export const CAMEL_REST: [Limb, Limb] = [
  { s: [-48, 90, 0], e: [-72, 124, 2], h: [-83, 164, 12] },
  { s: [48, 90, 0], e: [72, 124, 2], h: [83, 164, 12] },
];

const BODY = new Lathe([[56, 38, 34], [74, 54, 47], [98, 64, 55], [122, 71, 60], [140, 72, 60], [155, 65, 56], [166, 50, 44], [173, 28, 26], [177, 0, 0]]);
const legOf = (d: number, [x, y, z]: P3) => new Lathe(([[126, 30, 38, d * 41, 0], [148, 37, 41, d * 38, 0], [165, 37, 37, d * 39.5, 0], [176, 31, 31, d * 42, 0], [186, 26, 26, d * 43.5, 1], [195, 25, 24, d * 43.5, 2]] as [number, number, number, number, number][])
  .map(([h, a, b, X, Z]) => { const k = Math.min(1, Math.max(0, (h - 130) / 56)); return [h + y * k, a, b, X + x * k, Z + z * k]; }));
const HOOD = new Lathe([[-90, 0, 0], [-85, 30, 30, 0, -2], [-70, 52, 52, 0, -2], [-44, 64, 62, 0, -1], [-10, 66, 62], [20, 63, 56, 0, 4], [44, 55, 47, 0, 8], [66, 48, 42, 0, 6]]);

export function camel(f: Fig, deg: number, o: CamelPose = {}): string {
  const v = new View(deg), front = v.c, fit = bodyFit(f);
  const chew = (o.chew ?? 0) * 9, lift = (o.lip ?? 0) * 7, foot = o.feet ?? [[0, 0, 0], [0, 0, 0]] as [P3, P3];
  // ---- the body and legs, one mass
  const legs = [-1, 1].map((d, i) => legOf(d, foot[i]).outline(v)), body = BODY.outline(v);
  const belly = BODY.patch(Array.from({ length: 48 }, (_, i) => { const t = (i / 48) * 2 * Math.PI, q = (x: number) => Math.sign(x) * Math.abs(x) ** 0.78; return [41 * q(Math.cos(t)), 122 + 46 * q(Math.sin(t))] as P2; }), v);
  const feet = [-1, 1].map((d, i) => {
    const [X, Y, Z] = foot[i], at = (keys: [number, number, number, number, number][]) => new Lathe(keys.map(([h, a, b, x, z]) => [h + Y, a, b, x + X, z + Z]));
    // two broad toes, spread a little, the wool of the leg falling over them
    const toes = [-1, 1].map((k) => new Egg([d * 43.5 + k * 11.5 + X, 206.5 + Y, 9 + Z], [15.5, 11, 29], Math.min(34, -Y * 1.3), k * 9)).sort((a, b) => v.z(a.o) - v.z(b.o));
    const fet = at([[180, 27, 27, d * 43.5, 2], [195, 28.5, 28.5, d * 43.5, 4], [207, 27.5, 28, d * 43.5, 5]]), top = (th: number) => 185.5 + Y + 4.5 * Math.cos((th * Math.PI) / 180), hem = (y: number, o: number) => (th: number) => y + Y + (Math.abs((((th / 34 + o) % 1) + 1) % 1 - 0.5) - 0.25) * 14;
    const hoof = fill(at([[188, 25.5, 26, d * 43.5, 2], [207, 26, 26, d * 43.5, 4]]).outline(v), HOOF.c) + toes.map((e) => mass([e.outline(v)], HOOF, { dx: -3, dy: -4 })).join('');
    return [v.z([d * 43 + X, 0, 6 + Z]), hoof, fill(fet.outline(v, 192 + Y, hem(203, 0.5)), '#8B5530') + mass([fet.outline(v, top, hem(198, 0))], WOOL, { dx: -4, dy: -3 })] as [number, string, string];
  }).sort((a, b) => a[0] - b[0]);
  const hoofs = feet.map((q) => q[1]).join(''), wool = feet.map((q) => q[2]).join('');
  // ---- the hump and its saddle cloth
  const hw = o.hump ?? 0, hump = new Egg([0, 90 - hw, -61 + hw * 0.4], [47, 55 + hw, 43], -14);
  const humpSvg = saddle(hump, v);
  // ---- the tail
  const tw = (o.tail ?? 0) * 16, tail: P3[] = [[0, 146, -46], [34, 163 - tw * 0.2, -78], [80 + tw * 0.4, 152 - tw * 0.6, -86], [104 + tw * 0.5, 117 - tw, -74]];
  const T = tail[3], tuft = [new Egg([T[0] + 5, T[1] - 13, T[2] + 2], [12, 18, 12], 0, 0, 18), new Egg([T[0] - 6, T[1] - 8, T[2]], [9, 14, 9], 0, 0, -14), new Egg([T[0] + 14, T[1] - 4, T[2]], [9, 13, 9], 0, 0, 40)];
  const tailSvg = mass([tube(tail, [9, 7, 6, 5.5], v)], SAND, { dx: -2, dy: -3 }) + mass(tuft.map((e) => e.outline(v)), WOOL, { dx: -3, dy: -3 });
  const tailZ = v.z([20, 0, -66]);
  // ---- the arms, growing out of the shoulders
  const A = (o.arms ?? CAMEL_REST).map((l, i) => limb(v, f, i ? 1 : -1, l, SLEEVE, { w: [22, 16.5], cuff: (w, d) => cuff(v, w, d) })).sort((a, b) => a.z - b.z);
  const near = (z: number) => z > -26, humpNear = v.z([0, 0, -52]) >= 6;
  // ---- the woolly collar, over the hood's lower edge
  const COL = new Lathe([[40, 50, 48, 0, 4], [54, 61, 56, 0, 4], [70, 67, 61, 0, 2], [98, 62, 56]]);
  const shag = (k: number, y: number, h: number) => (th: number) => y + (Math.abs((((th / k + 0.5) % 1) + 1) % 1 - 0.5) - 0.25) * h;
  const colD = COL.outline(v, (th) => shag(40, 47, 10)(th) + 14 * Math.max(0, Math.cos((th * Math.PI) / 180)) ** 4, (th) => shag(30, 79, 30)(th) + 5 * Math.cos((th * Math.PI) / 180));
  const collar = mass([colD], WOOL, { dx: -6, dy: -4,
    inner: Array.from({ length: 12 }, (_, i) => i * 30 - 165).map((t) => line(COL.line([[t + 5, 60], [t + 1, 68], [t + 4, 76]], v), DARK, 3.2)).join('') });
  // ---- together, the farthest first
  const h = hoodOf(f, v, o, chew, lift);
  let s = tailZ < 0 ? tailSvg : '';
  if (!humpNear) s += humpSvg;
  s += A.filter((a) => !near(a.z)).map((a) => a.svg).join('');
  if (front <= -0.15) s += hoofs;
  s += mass([...legs, body], SAND, { dx: -7, dy: -5, inner: fill(belly, BELLY) + A.filter((a) => near(a.z)).map((a) => a.cast).join('') });
  if (front > -0.15) s += hoofs;
  s += wool;
  if (tailZ >= 0 && !humpNear) s += tailSvg;
  s += A.filter((a) => near(a.z)).map((a) => a.svg).join('');
  if (humpNear) s += tailSvg + humpSvg;
  // the collar's shade on the shoulders and the chest
  s += both([body, ...A.filter((a) => near(a.z) || a.z < -26).map((a) => a.d), hump.outline(v, 2)], fill(shift(colD, 3, 8), WOOL.sh, ` fill-opacity=".26"${fit.back}`));
  // pressed or stretched from the soles; the head rides on the neck and keeps its own shape
  const sq = o.sq ?? 1, G = f.body > 1 ? 183 : 214, hd = o.head ?? {};
  const B = (d: string) => (sq === 1 ? d : `<g transform="translate(0 ${G}) scale(${n(1 / Math.sqrt(sq))} ${n(sq)}) translate(0 ${-G})">${d}</g>`);
  const hx = hd.x ?? 0, hy = (hd.y ?? 0) + (52 - G) * (sq - 1), H = (d: string) => (d && (hx || hy || hd.tilt) ? `<g transform="translate(${n(hx)} ${n(hy)}) rotate(${n(hd.tilt ?? 0)} 0 56)">${d}</g>` : d);
  const C = hx || hy || hd.tilt ? `<g transform="translate(${n(hx * 0.6)} ${n(hy)}) rotate(${n((hd.tilt ?? 0) * 0.35)} 0 56)">${collar}</g>` : collar;
  return H(h.far) + B(fit.wrap(s)) + H(h.back) + C + H(h.front);
}

const n = (x: number) => Math.round(x * 100) / 100;
const arc = (a: number, b: number, y: (t: number) => number, k = 12): P2[] => Array.from({ length: k + 1 }, (_, i) => { const t = i / k; return [a + (b - a) * t, y(t * 2 - 1)] as P2; });

/** The wool at the sleeve's end: a short shaggy band across the arm, its tips towards the hand. */
function cuff(v: View, w: P3, d: P3): string {
  const l = Math.hypot(...d) || 1, x = v.x(w), y = w[1];
  let ux = v.x(d) / l, uy = d[1] / l;
  const m = Math.hypot(ux, uy); if (m < 0.2) return ''; ux /= m; uy /= m;
  const at = (a: number, c: number): P2 => [x + ux * a - uy * c, y + uy * a + ux * c], tip = [15, 21, 15, 23, 15, 21, 15], q: P2[] = [at(0, -17.5), at(-2, 0), at(0, 17.5)];
  tip.forEach((t, i) => q.push(at(t, 19 - i * (38 / 6))));
  return mass([poly(q)], WOOL, { dx: -3, dy: -3 });
}

/** The woven cloth over the hump: red, a cream and black band, tassels along its edge. */
function saddle(h: Egg, v: View): string {
  // (a ring round the hump at each latitude; the cloth hangs from the crown to the second)
  const at = (th: number, lat: number): P3 => { const c = Math.cos(lat), t = (th * Math.PI) / 180; return [c * Math.sin(t), -Math.sin(lat), c * Math.cos(t)]; };
  const ring = (lat: number) => { let d = '', run: P2[] = []; for (let t = -180; t <= 180; t += 6) { const q = at(t, lat); if (h.face(q, v) > 0.02) { const p = h.pt(q, 1.012); run.push([v.x(p), p[1]]); } else { if (run.length > 1) d += curve(run); run = []; } } return d + (run.length > 1 ? curve(run) : ''); };
  const low = -0.34;
  // the cloth's outline: the hump's own, down to its lower ring
  const out = h.outline(v, 2.5);
  let near: P2[] = [];
  for (let t = -180; t < 180; t += 5) { const q = at(t + v.deg * -1, low); const p = h.pt(q, 1.02); if (v.z(p) - v.z(h.o) >= -1) near.push([v.x(p), p[1]]); }
  near = near.sort((a, b) => a[0] - b[0]);
  if (near.length < 2) return '';
  const cut = `M-260,-260H260V${n(near[near.length - 1][1])}L${near.slice().reverse().map((p) => `${n(p[0])},${n(p[1])}`).join('L')}L-260,${n(near[0][1])}Z`;
  const woven = line(ring(-0.2), INK, 13) + line(ring(-0.2), CREAM, 9) + diamonds(h, v, at) + line(ring(0.12), GOLD.c, 3.2) + line(ring(-0.52 + 0.2), RED.c, 3);
  let tassels = '';
  for (let t = -170; t < 190; t += 20) {
    const q = at(t, low), fc = h.face(q, v);
    if (fc < 0.06) continue;
    const p = h.pt(q, 1.03), x = v.x(p), y0 = p[1], w = 3.4 * Math.min(1, 0.45 + fc);
    tassels += fill(`M${n(x - w * 0.6)},${n(y0 - 1)}L${n(x + w * 0.6)},${n(y0 - 1)}L${n(x + w * 1.2)},${n(y0 + 12)}Q${n(x)},${n(y0 + 15)} ${n(x - w * 1.2)},${n(y0 + 12)}Z`, t % 40 === 10 || t % 40 === -30 ? GOLD.c : INK);
  }
  return mass([h.outline(v)], SAND, { dx: -5, dy: -5 }) + tassels + inside(cut, mass([out], RED, { dx: -5, dy: -5, inner: woven }));
}
function diamonds(h: Egg, v: View, at: (th: number, lat: number) => P3): string {
  let s = '';
  for (let t = -180; t < 180; t += 15) {
    const pt = (dt: number, dl: number): P2 => { const p = h.pt(at(t + dt, -0.2 + dl), 1.012); return [v.x(p), p[1]]; };
    if (h.face(at(t, -0.2), v) < 0.08) continue;
    s += fill(`M${[pt(-5, 0), pt(0, -0.075), pt(5, 0), pt(0, 0.075)].map((p) => `${n(p[0])},${n(p[1])}`).join('L')}Z`, RED.c);
  }
  return s;
}

/** The camel's head, worn as a hood: what goes under the woolly collar, and what hangs over it (the lip, the crest). */
function hoodOf(f: Fig, v: View, o: CamelPose, chew: number, lift: number): { far: string; back: string; front: string } {
  // The opening: the wearer's face from brow to chin (degrees round the hood, height).
  const open: P2[] = oval(0, 8, 45, 47.5, 120), rim = open.map(([x, y]) => { const r = HOOD.at(y); return [deg((x / r.a)), y] as P2; });
  const hole = HOOD.patch(rim, v), loop = rim.map(([t, y]) => { const p = HOOD.pt(t, y); return [v.x(p), y] as P2; });
  const shows = v.c > -0.35;
  // ears, small and set back, out to the sides
  const ear = [-1, 1].map((d) => {
    const flick = d > 0 ? (o.ear ?? 0) * 14 : 0, roll = d * -32 - d * flick, m: P3 = [d * 66, -78 - flick * 0.5, -20];
    const e = new Egg(m, [19, 11.5, 9], 0, 0, roll), q = new Egg([m[0] + d, m[1], -14], [12, 6, 5], 0, 0, roll);
    return [v.z(m), (v.z(m) > 0 ? inside(HOOD.outline(v), fill(shift(e.outline(v), 4, 5), SAND.sh, ' fill-opacity=".3"')) : '') + mass([e.outline(v)], SAND, { dx: -3, dy: -3, inner: v.c > 0.2 ? fill(q.outline(v), '#E89A84') : '' })] as [number, string];
  });
  // the long nose, the two great lips hanging over his brow, the lower lip under his chin
  const bridge = new Egg([0, -61, 44], [35, 19, 44], 12), fl = o.flap ?? 0, lips = [-1, 1].map((d) => new Egg([d * 18.5 + chew * 0.8, -45 - lift - fl * d * 7 + chew * d * 0.35, 80 - lift * 0.4 + Math.abs(fl) * 5], [26.5, 18 + fl * d * 3, 27], 14, d * 9, d * 8 + fl * 10 + chew * 0.8));
  const jaw = new Egg([-chew * 1.15, 57 + Math.abs(chew) * 0.6 + lift * 0.3, 40], [43, 21, 36], 6, 0, -chew * 0.8); // (a camel's jaw slides across, against the lip)
  const nose = [-1, 1].map((d) => fill(lips[d < 0 ? 0 : 1].decal([d * 0.12, -0.78, 0.6], oval(0, 0, 6.6, 3.1, 22, -16).map(([a, b]) => [a * -d, b + (a * a) * 0.03] as P2), v), INK)).join('');
  let cleft = '';
  if (v.c > 0.2) {
    const q = [[-0.2, 0.75], [0.25, 0.8], [0.7, 0.55]].map(([y, z]) => { const p = lips[0].pt([0.72, y, z]); return [v.x([chew * 0.8, 0, p[2]]), p[1]] as P2; });
    cleft = line(curve(q), SAND.sh, 3.4, ' stroke-opacity=".75"');
  }
  const dots = [-1, 1].map((d) => [[0.5, 0.05, 0.85], [0.75, 0.2, 0.62], [0.42, 0.36, 0.86]].map((q) => { const e = lips[d < 0 ? 0 : 1], w: P3 = [d * q[0], q[1], q[2]]; if (e.face(w, v) < 0.25) return ''; const p = e.pt(w); return `<circle cx="${n(v.x(p))}" cy="${n(p[1])}" r="1.9" fill="${SAND.sh}" fill-opacity=".5"/>`; }).join('')).join('');
  // (the twig it chews sticks out at one side: what makes the chewing show from far away)
  let twig = '';
  if (o.twig !== undefined && nosyOf(v)) {
    const p = lips[0].pt([-0.42, 0.62, 0.62]), x = v.x(p), dx = v.x([-0.8, 0, 0.6]);
    twig = twigArt(x, p[1], Math.sign(dx || -1) * Math.max(0.35, Math.abs(dx)), o.twig, 1.15);
  }
  const muzzle = twig + mass([bridge.outline(v)], SAND, { dx: -4, dy: -4 }) + noseband(bridge, v) + mass(lips.map((e) => e.outline(v)), MUZ, { dx: -5, dy: -5 }) + nose + cleft + dots;
  // (the lower lip: a crescent hanging round the chin, cut by the opening's own edge)
  const jawSvg = mass([jaw.outline(v)], MUZ, { dx: -5, dy: -6, cut: shows ? hole : undefined,
    inner: (shows ? line(HOOD.line([...rim, rim[0]], v), LIP, 9 * Math.min(1, Math.max(0, v.c * 2.2)) + 0.01) : '') });
  const eyes = [-1, 1].map((d) => eye(v, d, o.lid ?? 0.36, o.look ?? 0));
  // the wool on its crown, running down the back of the neck
  const egg = (x: number, y: number, z: number, a: number, b: number, c: number, r = 0) => new Egg([x, y, z], [a, b, c], 0, 0, r).outline(v);
  const lock = mass([egg(-17, -87, 4, 14, 12, 14, -22), egg(17, -87, 2, 14, 12, 14, 22), egg(0, -95, 4, 15, 15, 15), egg(-8, -82, 24, 12, 13, 11, -8), egg(10, -81, 22, 12, 13, 11, 10), egg(0, -88, -22, 18, 14, 16)], WOOL, { dx: -4, dy: -4 });
  const crestD = [[-74, -44], [-54, -57], [-30, -62], [-6, -62], [18, -55], [40, -45]].map(([y, z], i) => egg(i % 2 ? 2 : -2, y, z, 17 - i * 0.6, 16, 12));
  const crest = mass(crestD, WOOL, { dx: -4, dy: -4 });
  const strap = [-1, 1].map((d) => fill(HOOD.patch([[d * 58, -52], [d * 67, -56], [d * 71, 14], [d * 63, 14]], v), RED.c)).join('');
  const poll = fill(HOOD.patch([...arc(62, 298, (t) => -64 + 11 * t * t, 24), ...arc(298, 62, (t) => -55 + 11 * t * t, 24)], v), RED.c);
  const rings = [-1, 1].map((d) => { const p = HOOD.pt(d * 63, -53, 1.5), fc = HOOD.face(d * 63, -53, v); return fc < 0.12 ? '' : mass([`M${n(v.x(p) - 7.5 * Math.min(1, 0.35 + fc))},${n(p[1])}a${n(7.5 * Math.min(1, 0.35 + fc))},7.5 0 1 0 ${n(15 * Math.min(1, 0.35 + fc))},0a${n(7.5 * Math.min(1, 0.35 + fc))},7.5 0 1 0 ${n(-15 * Math.min(1, 0.35 + fc))},0Z`], GOLD, { dx: -2, dy: -2 }); }).join('');
  const farEar = ear.filter((e) => e[0] < -4).map((e) => e[1]).join(''), nearEar = ear.filter((e) => e[0] >= -4).map((e) => e[1]).join('');
  const nosy = v.c > -0.25;
  let s = (v.c > 0 ? crest : '') + farEar + (nosy ? '' : muzzle);
  if (shows) {
    s += fill(curve(loop, true), LINING) + line(curve(loop, true), LINING, 7) + `<g transform="translate(${n(v.s * 7)} 0)">${both([shift(HOOD.outline(v), -v.s * 7, 0), Math.abs(v.s) > (f.body % 2 ? 0.82 : 0.6) ? `M0,-40H${v.s > 0 ? 80 : -80}V50H0Z` : ''], headOf(f, v.deg, o.xp))}</g>`;
    // the hood's edge and the great lip lay their shade on his face
    if (hole) s += inside(hole, inside(shift(HEAD_D, v.s * (7 - 9 * v.s ** 4), 0), `<path fill-rule="evenodd" d="M-200,-200H200V200H-200Z${shift(hole, 6, 9)}" fill="${LINING}" fill-opacity=".34"/>` + inside(shift(hole, 6, 9), fill(lips.map((e) => shift(e.outline(v), 3, 12)).join(''), LINING, ' fill-opacity=".34"'))));
  }
  s += mass([HOOD.outline(v)], SAND, { dx: -8, dy: -6, cut: shows ? hole : undefined, inner: strap + poll }) + (shows ? line(HOOD.line([...rim, rim[0]], v), WOOL.c, 5) : '');
  s += rings;
  if (v.c <= 0) s += crest;
  s += nearEar;
  const parts: [number, string][] = [[v.z([0, 0, 10]), lock], ...eyes];
  if (nosy) parts.push([v.z([0, 0, 50]) + (v.c > 0 ? 30 : 0), muzzle]);
  return { far: nosy ? '' : jawSvg, back: s, front: (nosy ? jawSvg : '') + tassels(v, o.tass ?? 0) + stack(parts) };
}
const nosyOf = (v: View) => v.c > -0.25;
/** A twig of acacia, its foot at (x, y), pointing out along `dir` (-1 left … 1 right, shorter as it turns away), swung `a` degrees. */
export function twigArt(x: number, y: number, dir: number, a: number, k = 1): string {
  const G: Tone = { c: '#6CC04A', sh: '#2F7D32', op: 0.75 }, leaf = (u: number, w: number, L: number, B: number, r: number) => {
    const c = Math.cos(r), q = Math.sin(r), P = (i: number, j: number) => `${n(u + i * c - j * q)},${n(w + i * q + j * c)}`;
    return `<path d="M${P(0, 0)}Q${P(L * 0.45, -B)} ${P(L, 0)}Q${P(L * 0.45, B)} ${P(0, 0)}Z" fill="${G.c}"/><path d="M${P(0, 0)}Q${P(L * 0.45, B)} ${P(L, 0)}Z" fill="${G.sh}"/>`;
  };
  const leaves = [[17, 0.9], [17, -0.9], [29, 0.8], [29, -0.8], [40, 0]].map(([u, t], i) => leaf(u, 0, i === 4 ? 19 : 17, i === 4 ? 10 : 9.5, t)).join('');
  return `<g transform="translate(${n(x)} ${n(y)}) scale(${n(dir * k)} ${n(k)}) rotate(${n(a)})"><path d="M-8,0Q18,3 42,0" fill="none" stroke="#6B4423" stroke-width="4.4" stroke-linecap="round"/>${leaves}</g>`;
}
const deg = (sin: number) => (Math.asin(Math.max(-1, Math.min(1, sin))) * 180) / Math.PI;

function eye(v: View, d: number, lid: number, look: number): [number, string] {
  const o: P3 = [d * 45, -78, 18], ball = new Egg(o, [20, 20, 20]), z = v.z(o), dir: P3 = [d * 0.36, 0.1, 0.92], fc = ball.face(dir, v);
  const D = ball.outline(v);
  let inner = '';
  if (fc > -0.3) {
    const c = ball.pt(dir), x = v.x(c) + look * 3 * Math.max(0, fc), k = Math.max(0, fc), w = 14.5 * (0.3 + 0.7 * k), y = c[1] + 1, h = 14.5;
    const white = `M${n(x - w)},${n(y)}a${n(w)},${h} 0 1 0 ${n(2 * w)},0a${n(w)},${h} 0 1 0 ${n(-2 * w)},0Z`, ly = y - h + 2 * h * lid;
    inner = fill(white, '#3E2620') + inside(white, `<ellipse cx="${n(x)}" cy="${n(y + 12)}" rx="${n(w * 0.8)}" ry="9" fill="#8A5A3C"/>`)
      + inside(white, `<ellipse cx="${n(x - w * 0.34)}" cy="${n(Math.min(ly + 7.5, y + 7.5))}" rx="${n(3.6 * Math.min(1, w / 14))}" ry="${n(4 * Math.min(1, (1.2 - lid) * 1.5))}" fill="#fff"/><circle cx="${n(x + w * 0.36)}" cy="${n(y + 8.5)}" r="1.9" fill="#fff"/>`)
      + inside(D, fill(`M${n(x - 40)},${n(y - 44)}H${n(x + 40)}V${n(ly - 9)}Q${n(x)},${n(ly + 9.5)} ${n(x - 40)},${n(ly - 9)}Z`, '#DDAB6A'))
      + line(`M${n(x - w * 0.98)},${n(ly - 2.6)}Q${n(x)},${n(ly + 3.6)} ${n(x + w * 0.98)},${n(ly - 2.6)}`, INK, 3);
    // the lashes sweep out past the lid
    if (fc > 0.1) inner += line([0, 1].map((q) => `M${n(x + d * w * (0.95 - q * 0.45))},${n(ly - 2.6 + q * 1.8)}q${n(d * 4)},${n(0.5 + q * 1.5)} ${n(d * (8 - q * 2.5))},${n(-1.5 + q * 5)}`).join(''), INK, 2.7);
  }
  return [z, mass([D], SAND, { dx: -4, dy: -4 }) + inner];
}
function noseband(e: Egg, v: View): string {
  const run: P2[] = [];
  for (let a = -110; a <= 110; a += 6) { const t = (a * Math.PI) / 180, q: P3 = [Math.sin(t), -Math.cos(t), 0.42]; if (e.face(q, v) > -0.02) { const p = e.pt(q, 1.03); run.push([v.x(p), p[1]]); } }
  return run.length > 2 ? line(curve(run), RED.c, 8) + line(curve(run), CREAM, 2.4, ' stroke-dasharray="0.1 7"') : '';
}
function tassels(v: View, sw: number): string {
  let s = '';
  for (const d of [-1, 1]) {
    const th = d * 67, y = 14, fc = HOOD.face(th, y, v);
    if (fc < 0.12) continue;
    const p = HOOD.pt(th, y, 3), x = v.x(p), w = 7 * Math.min(1, 0.5 + fc * 0.6);
    s += `<g transform="rotate(${n(sw * 26)} ${n(x)} ${y})">` + mass([`M${n(x - w * 0.55)},${y + 4}L${n(x + w * 0.55)},${y + 4}Q${n(x + w * 1.3)},${y + 18} ${n(x + w * 1.05)},${y + 31}L${n(x + w * 0.4)},${y + 28.5}L${n(x)},${y + 32}L${n(x - w * 0.4)},${y + 28.5}L${n(x - w * 1.05)},${y + 31}Q${n(x - w * 1.3)},${y + 18} ${n(x - w * 0.55)},${y + 4}Z`], RED, { dx: -2.5, dy: -1 })
      + mass([`M${n(x - w)},${y}a${n(w)},7 0 1 0 ${n(2 * w)},0a${n(w)},7 0 1 0 ${n(-2 * w)},0Z`], GOLD, { dx: -2, dy: -2 }) + '</g>';
  }
  return s;
}
