// The pearl diver in the bold look, as stills to choose from (docs/costume-body.md, "The bold look"): the same body and the same three
// moments of his film (pearldiver4.ts), drawn anew. `own`: his own face; `plain`: the same man simplified. Not a costume, not in the app.
import { Bold, joined, limb, poly, round, through, type Bones, type P2, type P3, type Tone } from './bold';
import { BoldHead, type HeadPaint, type Mood } from './boldHead';
import { armTo, legTo, moved, turned, TRUNK } from './boldPose';

const INK = '#2B1230';
const SKIN: Tone = { c: '#D08A52', sh: '#A4552F', hi: '#F2B981', edge: '#74311F', back: '#C2703F' }, NAVY: Tone = { c: '#2F6FE0', sh: '#2143A6', hi: '#7DB1FF', edge: '#152A73', back: '#3E5FD0' }, CUFF: Tone = { c: '#4C8CF5', sh: '#2A55BE', hi: '#A6CCFF', edge: '#152A73', back: '#4A74DC' };
const LINEN: Tone = { c: '#F6E3C4', sh: '#CFA788', hi: '#FFF9EC', edge: '#84523F', back: '#E6C3A4' }, ROLL: Tone = { c: '#FFF8EA', sh: '#DCBCA4', hi: '#FFFFFF', edge: '#84523F', back: '#EED6C2' }, ROPE: Tone = { c: '#F7B84E', sh: '#C8742A', hi: '#FFE39A', edge: '#7A3A18', back: '#E39A3C' }, HAIR: Tone = { c: '#3C2824', sh: '#1E1216', hi: '#75503F', edge: '#170C12', back: '#4B3340' };
const PAINT: HeadPaint = {
  skin: SKIN, hair: HAIR, cap: { c: '#FFFDF6', sh: '#BDB2E4', hi: '#FFFFFF', edge: '#5B4C8F', back: '#DCD4F4' }, band: { c: '#FFFDF6', sh: '#B4A7E0', hi: '#FFFFFF', edge: '#5B4C8F', back: '#DCD4F4' }, dots: '#7F6CC9', lash: '#1E1216',
  iris: ['#B8713A', '#6E3B1E'], pupil: '#1A0E14', mouth: '#4A1022', gum: '#C94B57', tooth: ['#FFFFFF', '#D8D6EE'], tongue: '#F0696B', lip: '#A9502F',
};
export type Moment = 'proud' | 'strain' | 'joy';
interface Scene { yaw: number; roll: number; nod: number; mood: Mood; /** The order his limbs are drawn in, `trunk` and `head` among them. */ order: string[]; pearl: P2; head?: P2 }
export const SCENES: Record<Moment, Scene> = {
  // (it is his: chin up, brows up, the whole face open)
  proud: { yaw: -12, roll: -8, nod: -3, order: ['leg0', 'leg1', 'trunk', 'arm0', 'arm1', 'head', 'hand0', 'hand1'], pearl: [-118, 126], head: [0, -1],
    mood: { brows: [[2, 6, 3, 0], [4, 9, 5, 0]], eyes: 'open', gaze: [-0.08, 0.05], low: 0.5, wide: 1.04, mouth: 'grin', big: [27, 25], skew: 3, shift: [2, 0], jaw: 5, sy: 1.02, sx: 1 } },
  // (all he has: the whole face pulled together round his nose, teeth on teeth)
  strain: { yaw: 26, roll: 9, nod: 5, order: ['arm1', 'hand1', 'leg1', 'leg0', 'trunk', 'arm0', 'head', 'hand0'], pearl: [-130.8, 126], head: [0, 0],
    mood: { brows: [[-9, -2, 5, 5], [-9, -2, 5, 5]], eyes: 'tight', low: 1, mouth: 'grit', big: [27, 24], skew: 0, shift: [0, 0], jaw: 0, sx: 1.07, sy: 0.93, flush: 1 } },
  // (he believes he has it: a laugh that takes the whole head along)
  joy: { yaw: -24, roll: 5, nod: -5, order: ['arm0', 'hand0', 'leg0', 'leg1', 'trunk', 'arm1', 'head', 'hand1'], pearl: [46.7, 126], head: [0, 0],
    mood: { brows: [[8, 13, 7, -1], [8, 13, 7, -1]], eyes: 'laugh', low: 0.9, mouth: 'laugh', big: [27, 34], shift: [0, 0], jaw: 13, sx: 0.98, sy: 1.04 } },
};

/** The pearl as before, in the same light as he: one shade, its colours turning in it, a bright window of light. */
function pearl([x, y]: P2, id: string): string {
  const R = 84, b = new Bold({}, id), arc = (r: number, a0: number, a1: number, w: number) => limb(through(Array.from({ length: 7 }, (_, i): P3 => { const a = ((a0 + ((a1 - a0) * i) / 6) * Math.PI) / 180, u = i / 6; return [x + Math.cos(a) * r, y + Math.sin(a) * r, 0.4 + w * Math.sin(Math.PI * u) ** 0.6]; }), 4) as P3[], 2);
  const glow = `<radialGradient id="${id}g" cx="${x - 28}" cy="${y - 34}" r="128" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".45" stop-color="#FBF1E6"/><stop offset=".75" stop-color="#E9D4E4"/><stop offset="1" stop-color="#B99BCB"/></radialGradient>`;
  b.defs += glow;
  b.part(poly(round([x, y], R)), { c: '#FBF1E6', sh: '#C9ABD2', hi: '#FFFFFF', edge: INK, back: '#F6CFC0' }, { shade: [12, 14], rim: [3, 3], over: `<circle cx="${x}" cy="${y}" r="${R}" fill="url(#${id}g)" fill-opacity=".6"/><path d="${arc(60, 150, 262, 4.6)}" fill="#F7B9CF" fill-opacity=".75"/><path d="${arc(58, 282, 372, 5)}" fill="#A9E4DE" fill-opacity=".8"/><path d="${arc(56, 28, 128, 4.6)}" fill="#D7B8F0" fill-opacity=".7"/><path d="${poly(round([x - 36, y - 42], 17, 9.5, -0.72))}" fill="#FFFFFF"/><path d="${poly(round([x - 56, y - 18], 5, 3.4, -1.1))}" fill="#FFFFFF"/>` });
  return b.svg(INK, 3);
}

/** The moment of the film pushed to a clearer outline: hands and feet that are seen, every limb by itself. The joints stay his. */
export function posed(film: Record<Moment, Bones>, when: Moment): Bones {
  const P: Bones = { ...film[when] }, open = film.joy, fist = film.proud;
  if (when === 'proud') {
    turned(P, TRUNK, [4, 180], -5);
    armTo(P, 0, { wrist: [-110, 42, 22], elbow: [0.2, 1, 0.2], fingers: [-0.95, 0.3, 0.06], palm: [0.12, 0.5, -0.85], grip: open });
    legTo(P, 0, { ankle: [-14, 197, 8], knee: [-0.3, 0, 0.9], toes: [-0.5, 0, 0.85] });
    legTo(P, 1, { ankle: [44, 194, 10], knee: [0.5, -0.4, 0.9], toes: [0.78, -0.46, 0.44], sole: [0.4, 0.9, 0] });
  } else if (when === 'strain') {
    moved(P, TRUNK, [0, -10, 0]);
    armTo(P, 0, { wrist: [-88, 142, 46], elbow: [0.1, 1, 0.3], fingers: [-0.72, -0.66, 0.2], palm: [-0.2, 0.05, -1], grip: open });
    armTo(P, 1, { wrist: [78, 122, 4], elbow: [0.1, 1, 0], fingers: [0.45, -0.88, 0.1], palm: [-0.35, 0, 0.94], grip: fist });
    legTo(P, 0, { ankle: [76, 194, 22], knee: [0.3, -1, 0.3], toes: [0.74, -0.62, 0.26], sole: [0.6, 0.8, 0] });
    legTo(P, 1, { ankle: [20, 197, -24], knee: [1, -0.4, 0.2], toes: [1, 0, 0.15] });
  } else {
    armTo(P, 1, { wrist: [146, -102, 24], elbow: [0.3, 1, 0], fingers: [0.5, -0.86, 0.12], palm: [-0.15, 0, 1], grip: open });
    legTo(P, 0, { ankle: [46, 22, -20], knee: [-0.4, 0, 0.9], toes: [-0.8, 0.04, 0.6] });
    legTo(P, 1, { ankle: [92, 6, -30], knee: [0.7, -0.6, 0.6], toes: [0.6, 0.7, 0.3], sole: [0.7, 0.6, -0.5] });
  }
  return P;
}

/** All of the still: pearl, shades on the floor, him. `film`: his bones at the three moments. */
export function pearldiverBold(film: Record<Moment, Bones>, when: Moment, plain: boolean): string {
  const P = posed(film, when), S = SCENES[when], id = `${when[0]}${plain ? 'b' : 'a'}`, about = (bone: string, a: P3): P2 => [P[bone][9] + P[bone][0] * a[0] + P[bone][1] * a[1] + P[bone][2] * a[2], P[bone][10] + P[bone][3] * a[0] + P[bone][4] * a[1] + P[bone][5] * a[2]], grown: Record<string, { about: P2; k: number }> = {};
  const HK = plain ? 1.5 : 1.34, FK = plain ? 1.34 : 1.22;
  for (const i of [0, 1]) { for (const q of [`pa${i}`, `wr${i}`, `ta${i}`, `tb${i}`, ...[0, 1, 2, 3].flatMap((k) => [`fi${i}${k}`, `fj${i}${k}`])]) grown[q] = { about: about(`wr${i}`, [0, 0, 0]), k: HK }; for (const q of [`ft${i}`, `tt${i}`]) grown[q] = { about: about(`ft${i}`, [0, 17, 2]), k: FK }; }
  const b = new Bold(P, id, grown), at = (bone: string, a: P3 = [0, 0, 0], r = 0): P3 => [...b.spot(bone, a), r];
  const leg = (i: 0 | 1) => {
    const x = i ? -1 : 1, ft = `ft${i}`, tt = `tt${i}`, sn = `sn${i}`;
    // (a bare calf that narrows to the ankle, a big foot: heel, instep, ball; the big toe, then the others as one row with notches)
    const toes = ([[5.6, 8, 5.2], [-1.6, 7.4, 4.1], [-6, 4.8, 3.8], [-9.8, 1.4, 3.5]] as const).filter((_, k) => !plain || k < 3).map(([tx0, tz, r0], k): [number, number, number] => (plain && k ? [tx0 * 1.35 - 0.6, tz - k, r0 * 1.2] : [tx0, tz, r0])).map(([tx, tz, r]) => ({ d: joined(b.egg(tt, [x * tx, -r, tz - 9], [r, r, r]), b.egg(tt, [x * tx, -r, tz], [r * 1.05, r, r])), z: b.z(tt, [x * tx, -r, tz]) })).sort((p, q) => p.z - q.z);
    const calf = limb([at(sn, [0, 14, -1], 10.5), at(sn, [0, 23, -1.5], 9.6), at(sn, [0, 31, -0.5], 7.8), at(ft, [0, 3, 0], 8)]), foot = joined(b.egg(ft, [0, 10, -7], [7.6, 7, 7]), b.egg(ft, [x * 1, 6, 4], [7.4, 7, 7])) + joined(b.egg(ft, [x * 1, 6, 4], [7.4, 7, 7]), b.egg(ft, [0, 11.4, 13], [10.6, 5.6, 6]), b.egg(ft, [0, 11, -7], [7, 6, 7]));
    const back = toes.length && b.z(tt, [0, -4, 8]) < b.z(ft, [0, 6, 0]) - 4; // (he shows us his heel)
    if (back) for (const t of toes) b.part(t.d, SKIN, { shade: [2, 2.4], rim: [1.2, 1.4], line: 1.2, cast: null });
    b.part(calf + foot, SKIN, { shade: [3.6, 3.4], rim: [1.8, 1.6], cast: [2, 3] });
    if (!back) for (const t of toes) b.part(t.d, SKIN, { shade: [2, 2.4], rim: [1.2, 1.4], line: 1.2, cast: null });
    // (a puffed trouser leg gathered under the knee, its rolled end a thick ring)
    const th = `th${i}`, puff = limb([at(th, [0, 0, 0], 18), at(th, [0, 16, 0], 19.5), at(th, [0, 32, 1], 18.5), at(sn, [0, 2, 0], 18), at(sn, [0, 7, 0], 14.5)]);
    b.part(puff, LINEN, { shade: [8, 5], rim: [2, 2], cast: [1, 4], over: plain ? '' : fold([[at(sn, [x * -10, 3, 10]), at(sn, [x * -2, 6, 14]), at(sn, [x * 7, 3, 12])]], LINEN.sh, 2.2) });
    b.part(joined(b.egg(sn, [0, 14, 0], [16, 3.4, 16]), b.egg(sn, [0, 19, 0], [15.4, 3.4, 15.4])), ROLL, { shade: [6, 3], rim: [1.4, 1.8], cast: [1, 5] });
  };
  const fold = (L: P3[][], c: string, w: number) => L.map((l) => `<path d="${limb(l.map(([x, y], i): P3 => [x, y, i === 0 || i === l.length - 1 ? 0.3 : w]))}" fill="${c}"/>`).join('');
  const pleat = (L: P3[][], c: string) => L.map((l) => `<path d="${limb(l)}" fill="${c}"/>`).join('');
  const arm = (i: 0 | 1) => {
    const ua = `ua${i}`, fa = `fa${i}`, wr = `wr${i}`;
    // (thin out of the sleeve, strong below the elbow, drawn in at the wrist)
    b.part(limb([at(ua, [0, 16, 0], 9), at(ua, [0, 27, 0], 9), at(fa, [0, 0, -1], 10.4), at(fa, [0, 11, 0], 12.6), at(fa, [0, 23, 0], 10), at(wr, [0, 1, 0], 8.4)]), SKIN, { shade: [4.2, 4], rim: [1.9, 1.8] });
    if (!plain) b.part(joined(b.egg(ua, [0, 17, 0], [15.2, 2.6, 15.2]), b.egg(ua, [0, 22, 0], [15, 2.6, 15])), CUFF, { shade: [5, 3], rim: [1.4, 1.8], cast: [1.5, 4] });
    b.part(limb([at(ua, [0, -3, 0], 15.5), at(ua, [0, 7, 0], 16), at(ua, [0, 14.5, 0], 14.4)]), NAVY, { shade: [6, 5], rim: [2.2, 2.2], cast: null, line: 1.5 });
  };
  const hand = (i: 0 | 1) => {
    const p = `pa${i}`, x = i ? -1 : 1, fat = plain ? 1.14 : 1, tip = (k: number): P3 => [0, [8.2, 8.8, 8.4, 7][k] * (plain ? 0.8 : 1), 0];
    const palm = joined(b.egg(p, [0, 2, 0], [6.6, 7, 7.2]), b.egg(p, [0, 14.4, 3.6], [6, 5, 6.4]), b.egg(p, [0, 12.6, -4], [6, 5, 5.6]));
    const digits = [0, 1, 2, 3].map((k) => { const r = [4.7, 4.9, 4.7, 4.2][k] * fat, a = b.egg(`fi${i}${k}`, [0, -2, 0], r * 0.96), m = b.egg(`fj${i}${k}`, [0, 0, 0], r), e = b.egg(`fj${i}${k}`, tip(k), r * 0.98); return { d: joined(a, m) + joined(m, e), z: b.z(`fj${i}${k}`, tip(k)) }; });
    const thumb = { d: joined(b.egg(`ta${i}`, [0, -1, 0], 5.6), b.egg(`tb${i}`, [0, 0, 0], 5.2)) + joined(b.egg(`tb${i}`, [0, 0, 0], 5.2), b.egg(`tb${i}`, [0, 7.4, 0], 4.9)), z: b.z(`tb${i}`, [0, 4, 0]) + 2 }, mid = b.z(p, [0, 8, 0]), all = [...digits, thumb].sort((q, r) => q.z - r.z), o = { shade: [2.4, 2.6] as P2, rim: [1.4, 1.5] as P2, line: 1.15, cast: [0.8, 1.6] as P2, dark: 0.2 };
    void x; for (const d of all.filter((q) => q.z < mid)) b.part(d.d, SKIN, o);
    b.part(palm, SKIN, { shade: [3.4, 3.4], rim: [1.7, 1.7], cast: null, line: 0.9 });
    for (const d of all.filter((q) => q.z >= mid)) b.part(d.d, SKIN, o);
  };
  const trunk = () => {
    // (a wedge: broad chest, drawn in by the rope, a short full skirt below it)
    const chest = b.egg('ribs', [0, -1, 0], [41, 25, 28]), waist = b.egg('belly', [0, 4, 0], [30, 9, 24]), hem = b.egg('hem', [0, 2, 0], [36, 8, 27]), low = b.egg('hips', [0, 5, 0], [37, 6, 28]);
    b.part(joined(b.egg('hips', [0, 6, 0], [30, 12, 20]), b.egg('hips', [0, 0, 0], [30, 10, 22])), LINEN, { shade: [6, 6] });
    const mid = b.spot('ribs', [0, -14, 28]), end = b.spot('belly', [0, -4, 25]), line: P3[] = [[...mid, 1.1], [(mid[0] + end[0]) / 2, (mid[1] + end[1]) / 2, 1.2], [...end, 0.4]];
    const skirt = joined(b.egg('belly', [0, 9, 0], [30, 4, 24]), hem, low), at3 = (bone: string, q: number, y: number, r: P2): P3 => [...b.spot(bone, [Math.sin((q * Math.PI) / 180) * r[0], y, Math.cos((q * Math.PI) / 180) * r[1]]), 1];
    b.part(skirt, NAVY, { shade: [9, 6], rim: [2, 2], cast: [1, 5], over: plain ? '' : fold([-40, 12, 52].map((q) => [at3('belly', q, 9, [30, 24]), at3('hem', q + 5, 0, [34, 26]), at3('hips', q + 8, 5, [36, 27])]), NAVY.sh, 2.6) });
    b.part(joined(chest, waist) + [0, 1].map((i) => joined(b.egg(`sh${i}`, [i ? -2 : 2, 1, 0], 15), chest)).join(''), NAVY, { shade: [12, 7], rim: [2.4, 2.4], cast: null, line: 1.5, over: `<path d="${limb(line)}" fill="${NAVY.edge}"/>` + (plain ? '' : pleat([[-34, -40, 2.8], [-14, -15, 2], [26, 30, 2.2], [48, 58, 3]].map(([q, r, w]) => [[...at3('belly', q, 5, [30, 24]).slice(0, 2), w], [...at3('belly', (q + r) / 2, -5, [31, 25]).slice(0, 2), w * 0.62], [...at3('ribs', r, 13, [38, 27]).slice(0, 2), 0.2]] as P3[]), NAVY.sh)) + (plain ? '' : [0, 1].map((k) => { const p = b.spot('ribs', [4.4, -4 + k * 11, 28]); return `<path d="${poly(round(p, 2.7))}" fill="#FFF4DE"/>`; }).join('')) });
    // (the rope: one fat twist of it round him, as far as he is seen)
    const N = plain ? 7 : 12, round3 = (q: number, y: number): P3 => [Math.sin(q) * 31, y, Math.cos(q) * 25], seen = (q: number) => b.z('belly', [Math.sin(q) * 25, 0, Math.cos(q) * 31]) > b.z('belly'), all = Array.from({ length: 72 }, (_, j) => (j * Math.PI) / 36), first = all.findIndex((q, j) => seen(q) && !seen(all[(j + 71) % 72])), arc = Array.from({ length: 72 }, (_, j) => all[(first + j) % 72]).filter(seen);
    const twist = Array.from({ length: N }, (_, j) => arc[0] + ((j + 0.5) * Math.PI) / N).map((q) => `<path d="${limb([[...b.spot('belly', round3(q, 15.5)), 1.1], [...b.spot('belly', round3(q + 0.12, 9)), 1.5], [...b.spot('belly', round3(q + 0.3, 2.5)), 1.1]])}" fill="${ROPE.edge}" fill-opacity=".8"/>`).join('');
    b.part(limb(arc.filter((_, j) => j % 3 === 0 || j === arc.length - 1).map((q): P3 => [...b.spot('belly', round3(q, 9)), 5.9])), ROPE, { shade: [3, 3.2], rim: [1.2, 1.8], cast: [1, 4.5], over: twist });
    const K = b.spot('belly', round3(arc[Math.round((arc.length - 1) * 0.78)], 9));
    for (const [dx, long] of [[4.5, 19], [-3, 15]]) b.part(limb([[K[0], K[1], 3.2], [K[0] + dx * 0.7, K[1] + long * 0.55, 3.4], [K[0] + dx, K[1] + long, 4.4]]), ROPE, { shade: [2, 2], rim: [1, 1.2], line: 1.3, cast: [1, 2] });
    b.part(poly(round(K, 7.4, 6.6, 0.3)), ROPE, { shade: [2.6, 2.6], rim: [1.4, 1.6], line: 1.3, cast: [1, 3] });
    b.part(joined(b.egg('ribs', [0, -20, 1], [15, 5, 13]), b.egg('ribs', [0, -34, 1], 13)), SKIN, { cast: null });
  };
  const head = () => new BoldHead(b, { at: [P.head[9] + (S.head?.[0] ?? 0), P.head[10] + (S.head?.[1] ?? 0)], yaw: S.yaw, roll: S.roll, nod: S.nod }, S.mood, PAINT, plain).draw();
  for (const q of S.order) { const i = +q.slice(-1) as 0 | 1; if (/^leg/.test(q)) leg(i); else if (/^arm/.test(q)) arm(i); else if (/^hand/.test(q)) hand(i); else if (q === 'trunk') trunk(); else head(); }
  // (drops of sweat flung off him: he means it)
  const sweat = () => { const w = new Bold({}, `${id}w`), B: Tone = { c: '#BFF1FF', sh: '#5FB8E6', hi: '#FFFFFF', edge: INK }, [hx, hy] = [P.head[9], P.head[10]]; for (const [x, y, a, r] of [[94, -72, 0.75, 7.5], [104, -40, 1.15, 5], [-76, -82, -0.6, 6]] as const) { const X = hx + x + (plain ? Math.sign(x) * 8 : 0), Y = hy + y, t: P2 = [X - Math.sin(a) * r * 2.4, Y + Math.cos(a) * r * 2.4]; w.part(joined(round([X, Y], r), round(t, 0.8)), B, { shade: [2, 2.4], rim: [1, 1.2], cast: null, line: 0, over: `<path d="${poly(round([X - r * 0.3, Y - r * 0.3], r * 0.26))}" fill="#FFFFFF"/>` }); } return w.svg(INK, 2.4); };
  const floor = (x: number, y: number, rx: number, ry: number, o: number) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#17465C" fill-opacity="${o}"/>`, feet = when === 'joy' ? '' : floor((P.tt0[9] + P.tt1[9]) / 2 - (when === 'strain' ? 8 : 0), 218, when === 'strain' ? 62 : 58, 9, 0.3);
  return `<g>${floor(S.pearl[0] + 6, S.pearl[1] + 87, 64, 9, 0.3)}${feet}${pearl(S.pearl, `${id}p`)}${b.svg(INK, 3.2)}${when === 'strain' ? sweat() : ''}</g>`;
}
