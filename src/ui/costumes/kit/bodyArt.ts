// What a body on its real bones (body3.ts) is made of: solid pieces (../../rig/form.ts), sized like the approved figures: a
// narrow upper arm, a forearm that swells under the elbow and draws in at the wrist, a point where the elbow is, a kneecap in
// front and a calf behind, a hand with its knuckles in a bow and five fingers of their own lengths, a foot with heel, ball and toes.
import type { V3 } from '../../rig/skeleton';
import { form, type Coat, type Form, type Hull, type Lump, type Solid } from '../../rig/form';
import { HAND, SIZE } from './body3';
import type { Frame } from './frame';

export type Paint = Record<string, Coat>;
/** The same colour with a lighter line, between a hand's fingers. */
export const fine = (c: Coat, ink: string): Coat => ({ ...c, ink });
/** A person's skin in the solids' four coats (c, shade, lit edge, ink), by the figure's skin number. */
export const SKINS: Record<number, Coat> = { 2: { c: '#F5B092', shade: '#E2907C', hi: '#FFCFB6', ink: '#7A3230' }, 4: { c: '#C78450', shade: '#A9623E', hi: '#DFA06C', ink: '#4E2420' } };
/** Puts solids together: `ball`, `egg` on a bone at a place, then `lump`s made of them. */
export class Clay {
  solids: Solid[] = []; lumps: Lump[] = []; joints: [number, number][] = []; names: string[] = []; private tones: string[];
  constructor(private F: Frame, private paint: Paint) { this.tones = Object.keys(paint); }
  egg(bone: string | [string, number][], at: V3, r: V3, joint?: number) { const on = (typeof bone === 'string' ? [[bone, 1] as [string, number]] : bone).map(([b, w]): [number, number] => { const i = this.F.bones.indexOf(b); if (i < 0) throw new Error(`no bone ${b}`); return [i, w]; }); return this.solids.push({ on, at, L: [r[0], 0, 0, 0, r[1], 0, 0, 0, r[2]], joint }) - 1; }
  ball(bone: string, at: V3, r: number, joint?: number) { return this.egg(bone, at, [r, r, r], joint); }
  hull(tone: string, ...of: number[]): Hull { const t = this.tones.indexOf(tone); if (t < 0) throw new Error(`no paint ${tone}`); return { of, tone: t }; }
  lump(name: string, hulls: Hull[], o: Omit<Lump, 'hulls'> = {}) { this.names.push(name); return this.lumps.push({ hulls, ...o }) - 1; }
  /** Where a chain's link starts as it was made: what is drawn on it is counted from there. */
  home(link: string): V3 { return this.F.rests[link]; }
  /** Two lumps that run into one another there: the solids of that joint are made with its number. */
  joint() { return this.joints.push([-1, -1]) - 1; }
  join(j: number, a: number, b: number) { this.joints[j] = [a, b]; }
  form(name: string, part?: Form['part'], when?: Form['when']) { return form(name, Object.values(this.paint), { solids: this.solids, lumps: this.lumps, joints: this.joints, part, when }); }
}

/** A hand on the bone `pa`, its fingers on their own: `skin` its paint, `fine` the same with a lighter line (what parts one finger from the next); `k` its size. */
export function hand(c: Clay, i: 0 | 1, skin: string, fine: string, wrist: number, k = 1) {
  const s = i ? 1 : -1, b = `pa${i}`, x = -s; // (the palm looks to `x`)
  const root = HAND.root, [[ty, tz], [t1, t2]] = HAND.thumb, base = c.ball(b, [0, 1.5, 0.4], 6.3 * k, wrist), J = root.map(() => c.joint()), T = c.joint();
  const kn = root.map(([y, z], n) => c.egg(b, [-x * 0.6, y - 1.6, z], [4.3 * k, 4.3 * k, [3.9, 4, 3.8, 3.6][n] * k], J[n])), heel = c.ball(b, [x * 1.4, 4.5, -4.6], 5 * k), ball = c.egg(b, [x * 2, ty + 1.6, tz - 1.8], [4.9 * k, 6 * k, 4.6 * k], T);
  // (one strong line round the whole hand, behind it; between the fingers a fine one, and the thumb stands off with its own)
  const all: Hull[] = [c.hull(skin, base, kn[0], kn[1], ball), c.hull(skin, base, kn[1], kn[2], heel), c.hull(skin, base, kn[2], kn[3], heel)], palm = c.lump(`palm${i}`, [...all], { n: 34, a: 0.16, soft: true, ink: 0.9 }), part = { n: 24, a: 0.16, ink: 1.05, like: palm };
  root.forEach((_, n) => { const l2 = HAND.long[n][1], r = [3.9, 4, 3.8, 3.4][n] * k, a = c.ball(`fi${i}${n}`, [0, 0, 0], r, J[n]), m = c.ball(`fj${i}${n}`, [0, 0, 0], r * 0.98), e = c.ball(`fj${i}${n}`, [0, l2, 0], r * 0.86), H = [c.hull(fine, a, m), c.hull(fine, m, e)]; all.push(c.hull(skin, a, m), c.hull(skin, m, e)); c.join(J[n], c.lump(`finger${i}${n}`, H, { ...part, z: 0.6 }), palm); });
  { const a = c.ball(`ta${i}`, [0, 0.5, 0], 5 * k, T), m = c.ball(`tb${i}`, [0, 0, 0], 4.4 * k), e = c.egg(`tb${i}`, [0, t2, 0], [3.7 * k, 4.1 * k, 4 * k]), H = [c.hull(skin, a, m), c.hull(skin, m, e)]; void t1; all.push(...H); c.join(T, c.lump(`thumb${i}`, H, { ...part, ink: 1.25, z: 0.8 }), palm); }
  c.lump(`handline${i}`, all, { n: 36, line: true, ink: 2.2, like: palm, z: -17 });
  return palm;
}
/** A bare arm out of a short sleeve. `body`: the lump its sleeve is sewn to, at the joint `at` made for it. */
export function arm(c: Clay, i: 0 | 1, o: { skin: string; fine: string; sleeve: string; /** What is seen in its opening. */ inside: string; /** Its hem in another colour. */ cuff?: string; body: number; at: number; long?: number; whole?: boolean }) {
  const elbow = c.joint(), wrist = c.joint(), long = o.long ?? 20, U = SIZE.upper, L = SIZE.fore;
  // (the sleeve over its hem, a little shorter: what is left of the hem goes round the arm; the arm fills its opening, so that it
  // comes out of the shoulder in there: only a dark edge is left round it, never a round end of its own)
  const mouth = { of: 0, out: [0, 1, 0] as V3 }, top0 = c.ball(`ua${i}`, [0, 0.5, 0], 14.2, o.at), sleeve = (mouth.of = c.lump(`sleeve${i}`, [c.hull(o.sleeve, top0, c.egg(`ua${i}`, [0, long - (o.cuff ? 4 : 0), 0.4], [13, 4, 13]))], { a: 0.2, z: 1.5, n: 36 }));
  if (o.cuff) c.lump(`cuff${i}`, [c.hull(o.cuff, c.egg(`ua${i}`, [0, long - 3, 0.4], [13.1, 3, 13.1]), c.egg(`ua${i}`, [0, long + 0.4, 0.4], [13.3, 2.2, 13.3]))], { a: 0.14, n: 36, against: mouth });
  c.lump(`inside${i}`, [c.hull(o.inside, c.egg(`ua${i}`, [0, long + 2, 0.4], [12.2, 0.6, 12.2]))], { a: 0.02, n: 30, ink: 0, against: { ...mouth, by: 0.015 } });
  const upper = c.lump(`upper${i}`, [c.hull(o.skin, c.egg(`ua${i}`, [0, long + 1, 0.6], [11.2, 1.6, 11.4]), c.ball(`ua${i}`, [0, U, 0], 8.9, elbow))], { n: 34, a: 0.2, against: { ...mouth, by: 0.02 } });
  // (the point of the elbow belongs to the forearm: bent, it stands out behind)
  const top = c.ball(`fa${i}`, [0, 0, 0], 8.9, elbow), point = c.ball(`fa${i}`, [0, -2.2, -4.6], 5.4), swell = c.egg(`fa${i}`, [0, 10, 0.6], [10, 10, 10.2]), end = c.egg(`wr${i}`, [0, -1.5, 0], [5.6, 6, 7], wrist);
  // (`whole`: the upper arm's colour runs on into the forearm, no end of its own shows there)
  const into = o.whole ? [{ ...c.hull(o.skin, c.egg(`ua${i}`, [0, long + 3, 0.5], [10.6, 1, 10.8]), c.ball(`fa${i}`, [0, 0, 0], 8.9)), bridge: 'always' }] : [];
  const fore = c.lump(`fore${i}`, [c.hull(o.skin, top, point, swell), c.hull(o.skin, swell, end), ...into], { n: 32, a: 0.2, z: 0.4 }); void L;
  const palm = hand(c, i, o.skin, o.fine, wrist, 1.02);
  c.join(o.at, sleeve, o.body); c.join(elbow, fore, upper); c.join(wrist, palm, fore); return { sleeve, upper, fore, palm };
}
/** An arm in a long sleeve down to the wrist. `wide`: half of it at its end (9.6 close, 15 a gown's). Its two creases come as the elbow bends. */
export function longArm(c: Clay, i: 0 | 1, o: { skin: string; fine: string; cloth: string; inside: string; /** Creases, dark. */ fold: string; cuff?: string; body: number; at: number; wide?: number }) {
  const elbow = c.joint(), wrist = c.joint(), U = SIZE.upper, L = SIZE.fore, w = o.wide ?? 9.6, mouth = { of: 0, out: [0, 1, 0] as V3 }, d = i ? 1 : -1;
  const upper = c.lump(`upper${i}`, [c.hull(o.cloth, c.ball(`ua${i}`, [0, 0.5, 0], 14.2, o.at), c.egg(`ua${i}`, [0, U, 0], [11.2, 10.8, 11.4], elbow))], { a: 0.2, n: 36, z: 1.5 });
  // (its point stands out behind when it is bent; from there it goes out to its opening)
  const crease = (y: number, r: number): Hull => ({ ...c.hull(o.fold, c.egg(`fa${i}`, [d * 7, y, 8], [1, r, 1.6]), c.egg(`fa${i}`, [-d * 1, y + 3.4, 10.6], [1, 0.4, 1])), mark: { out: [0, 0, 1], by: `elbowbend${i}` } });
  const fore = (mouth.of = c.lump(`fore${i}`, [c.hull(o.cloth, c.ball(`fa${i}`, [0, 0, 0], 11, elbow), c.ball(`fa${i}`, [0, -2, -4.4], 7.4), c.egg(`fa${i}`, [0, L - (o.cuff ? 11 : 8), 0], [w, 4, w])), crease(3, 1.3), crease(8, 1)], { a: 0.2, n: 36, z: 0.4 }));
  if (o.cuff) c.lump(`forecuff${i}`, [c.hull(o.cuff, c.egg(`fa${i}`, [0, L - 10, 0], [w + 0.2, 2.6, w + 0.2]), c.egg(`fa${i}`, [0, L - 6.4, 0], [w + 0.5, 2.2, w + 0.5]))], { a: 0.14, n: 36, against: mouth });
  c.lump(`foreinside${i}`, [c.hull(o.inside, c.egg(`fa${i}`, [0, L - 4.6, 0], [w - 0.8, 0.6, w - 0.8]))], { a: 0.02, n: 30, ink: 0, against: { ...mouth, by: 0.015 } });
  const skin = c.lump(`forewrist${i}`, [c.hull(o.skin, c.egg(`fa${i}`, [0, L - 6, 0], [6.6, 2, 7.2]), c.egg(`wr${i}`, [0, -0.5, 0], [6, 5, 7.2], wrist))], { n: 28, a: 0.2, against: { ...mouth, by: 0.02 } });
  const palm = hand(c, i, o.skin, o.fine, wrist, 1.02); c.join(o.at, upper, o.body); c.join(elbow, fore, upper); c.join(wrist, palm, skin); return { upper, fore, palm };
}
/** The folds a shirt gets where his body presses or pulls it (add them to its lump): two short ones on the side he bends to, one from under an arm he lifts. `ribs` and `belly`: how wide, high and deep those are drawn. */
export const shirtFolds = (c: Clay, tone: string, ribs: V3, belly: V3): Hull[] => {
  const on = (bone: string, r: V3, x: number, y: number, a: number): number => c.egg(bone, [x, y, r[2] * Math.sqrt(Math.max(0, 1 - (x / r[0]) ** 2)) + 0.5], [a, a * 0.8, a]);
  // (it starts in his outline, bends once and runs out thin: a stroke that floats on the cloth reads as a scratch)
  const fold = (bone: string, r: V3, by: string, w: number, ...at: [number, number][]): Hull[] => at.slice(1).map((b, k) => { const n = at.length - 1, wide = (j: number) => w * (1 - j / n) + 0.3; return { ...c.hull(tone, on(bone, r, at[k][0], at[k][1], wide(k)), on(bone, r, b[0], b[1], wide(k + 1))), mark: { out: [0, 0, 1], by, grows: true } }; });
  return [0, 1].flatMap((i) => { const d = i ? 1 : -1, w = d * belly[0], u = d * ribs[0]; return [...fold('belly', belly, `waist${i}`, 1.7, [w * 0.99, -6], [w * 0.74, -4], [w * 0.42, 1.5]), ...fold('belly', belly, `waist${i}`, 1.3, [w * 0.99, 3], [w * 0.8, 4.5], [w * 0.58, 8.5]), ...fold('ribs', ribs, `pull${i}`, 1.6, [u * 0.74, 3], [u * 0.61, 9.5], [u * 0.46, 21])]; });
};
/** A leg in a trouser, its ankle and a shoe. `hips`: the lump of his seat, `at` the joint made for it. */
export function leg(c: Clay, i: 0 | 1, o: { cloth: string; skin: string; shoe: string; sole: string; under: string; /** Creases, dark. */ fold: string; /** The shoe's heel. */ tab?: string; hips: number; at: number }) {
  const knee = c.joint(), T = SIZE.thigh, S = SIZE.shin, h = SIZE.ankle;
  const thigh = c.lump(`thigh${i}`, [c.hull(o.cloth, c.ball(`th${i}`, [0, 1, 0], 16.4, o.at), c.egg(`th${i}`, [0, T, 0.6], [12.6, 12, 12.6], knee)), { ...c.hull(o.fold, c.egg(`th${i}`, [i ? -3 : 3, 5, 14.6], [8, 1, 1]), c.egg(`th${i}`, [i ? 4 : -4, 7.6, 14.6], [2, 0.5, 1])), mark: { out: [0, 0, 1], by: `hipbend${i}` } }], { a: 0.2, n: 36 });
  const into = { ...c.hull(o.cloth, c.egg(`th${i}`, [0, T * 0.45, 0.4], [12.6, 9, 12.6]), c.ball(`sn${i}`, [0, 0, 1.5], 11.4)), bridge: `kneeball${i}` };
  const shin = c.lump(`shin${i}`, [into, c.hull(o.cloth, c.egg(`sn${i}`, [0, 0, 0.6], [12.4, 12, 12.4], knee), c.ball(`sn${i}`, [0, -1, 4.6], 10, knee), c.egg(`sn${i}`, [0, 11, -2.6], [12, 11, 12.2]), c.egg(`sn${i}`, [0, S - 7, 0], [11.4, 3, 11.6])), { ...c.hull(o.fold, c.egg(`sn${i}`, [i ? 9.5 : -9.5, 4.5, -8], [1, 0.9, 4]), c.egg(`sn${i}`, [i ? 11.5 : -11.5, 6, 1], [1, 0.4, 1])), mark: { out: [i ? 1 : -1, 0, 0], by: `kneebend${i}` } }, { ...c.hull(o.fold, c.egg(`sn${i}`, [i ? 9 : -9, 9.5, -7], [1, 0.7, 3]), c.egg(`sn${i}`, [i ? 11.5 : -11.5, 11, 0], [1, 0.3, 1])), mark: { out: [i ? 1 : -1, 0, 0], by: `kneebend${i}` } }], { a: 0.2, z: 0.6, n: 36 });
  const ankle = c.lump(`ankle${i}`, [c.hull(o.skin, c.ball(`sn${i}`, [0, S - 5, 0], 7.4), c.ball(`ft${i}`, [0, 2, 0.5], 7.6))], { n: 20, z: -6 });
  const heel = c.egg(`ft${i}`, [0, h - 11.4, -5.4], [10.4, 9.4, 9.8]), instep = c.egg(`ft${i}`, [0, h - 11.6, 5], [10, 9, 10]), ball = c.egg(`ft${i}`, [0, h - 8, 14.5], [11.6, 6.8, 9.4]), toe = c.egg(`tt${i}`, [0, -7.4, 7.6], [11.2, 6.2, 9.6]);
  const s0 = c.egg(`ft${i}`, [0, h - 2.2, -5.6], [10.6, 2.2, 10.2]), s1 = c.egg(`ft${i}`, [0, h - 2.2, SIZE.ball - 1.5], [11.8, 2.2, 9.4]), s2 = c.egg(`tt${i}`, [0, -2.2, 7.4], [11.4, 2.2, 10.4]), under = (...of: number[]): Hull => ({ ...c.hull(o.under, ...of), mark: { out: [0, 1, 0] } });
  const u0 = c.egg(`ft${i}`, [0, h - 0.2, -6], [9, 0.5, 8.8]), u1 = c.egg(`ft${i}`, [0, h - 0.2, SIZE.ball - 1.5], [10.2, 0.5, 8]), u2 = c.egg(`tt${i}`, [0, -0.2, 7], [9.8, 0.5, 9]);
  // (the sole lies under the shoe, and before it only while it is turned to us)
  const foot = c.lump(`foot${i}`, [...(o.tab ? [c.hull(o.tab, heel, instep)] : []), c.hull(o.shoe, o.tab ? c.egg(`ft${i}`, [0, h - 11.4, 0.5], [10.6, 9.4, 9]) : heel, instep), c.hull(o.shoe, instep, ball), c.hull(o.shoe, ball, toe), ...[0, 1, 2].map((n) => ({ ...c.hull(o.fold, c.egg(`ft${i}`, [-3.6, h - 20.6 + n * 2.1, 5.6 + n * 3.6], [0.9, 0.9, 0.9]), c.egg(`ft${i}`, [3.6, h - 20.6 + n * 2.1, 5.6 + n * 3.6], [0.9, 0.9, 0.9])), mark: { out: [0, -0.8, 0.6] as V3 } }))], { a: 0.16, z: -3 });
  c.lump(`sole${i}`, [c.hull(o.sole, s0, s1), c.hull(o.sole, s1, s2), under(u0, u1), under(u1, u2)], { a: 0.1, against: { of: foot, out: [0, 1, 0] } });
  c.join(o.at, thigh, o.hips); c.join(knee, shin, thigh); void ankle;
}
/** What bare skin below a trouser is painted with: its coats, and two flat ones for the hollow under the arch and the line round an ankle bone, and a nail. */
export interface Bare { skin: string; hollow: string; line: string; nail: string }
/** A bare calf and foot in one piece, on their real parts: the calf draws in over the ankle and runs on into the heel behind and the instep
 *  in front (no seam, no ring); an ankle bone stands out on either side, the inner one higher and further forward; the outer edge lies on
 *  the floor all along, the inner one is lifted; the ball runs slanting from the big toe's root back to the small one's, and the toes grow
 *  out of it in a falling line. `from`: how far below the knee it is seen, `mouth`: the trouser it comes out of. */
function bareLeg(c: Clay, i: 0 | 1, o: Bare, from: number, mouth: { of: number; out: V3 }) {
  const h = SIZE.ankle, S = SIZE.shin, x = i ? -1 : 1, sn = `sn${i}`, ft = `ft${i}`, tt = `tt${i}`;
  const calf = c.egg(sn, [0, from, -2], [8.8, 8, 9.4]), thin = c.egg(sn, [0, S - 8.5, -1], [5.9, 5, 6.2]), ankle = c.egg(ft, [0, -1, -1], [6.3, 6.4, 6.7]), inner = c.ball(ft, [x * 5, -2.6, -0.4], 3), outer = c.ball(ft, [-x * 5, 0.8, -2.4], 2.9);
  const heel = c.egg(ft, [0, h - 6.8, -8.4], [7.2, 6.8, 6.8]), instep = c.egg(ft, [x * 1.2, h - 10, 4.4], [6.6, 6.4, 7.4]), edge = c.egg(ft, [-x * 3.4, h - 3.9, 1], [4.8, 3.9, 9]), big = c.egg(ft, [x * 4.6, h - 5.3, 14.4], [5.6, 5.3, 6]), small = c.egg(ft, [-x * 5.4, h - 4.2, 10], [5, 4.2, 6]);
  // (where each toe's tip is from the ball's middle on the floor, and how thick it is)
  const toes = ([[5, 8.6, 4.2], [-0.6, 8.2, 3.1], [-4.4, 5.8, 2.9], [-7.6, 3, 2.7], [-9.8, -0.2, 2.5]] as const).map(([tx, tz, r]) => { const J = c.joint(), k = 1 - 0.12 * Math.sign(tx), root = c.egg(tt, [x * tx * k, -r - 0.6, tz - r * 2.7], [r * 0.96, r, r], J), knuckle = c.egg(tt, [x * tx, -r - 0.8, tz - r * 1], [r * 0.96, r, r]), tip = c.egg(tt, [x * tx, -r * 0.94, tz], [r * 1.06, r * 0.94, r * 0.96]); return { J, r, tx, tz, H: [[root, knuckle], [knuckle, tip]] }; });
  const out = (of: Hull, to: V3): Hull => ({ ...of, mark: { out: to } }), under = (s: number, y: number, z: number): Hull[] => { const p = ([[-3, 2.9, 0.35], [-1, 3.8, 0.7], [1.1, 3.8, 0.7], [3, 3, 0.35]] as const).map(([a, b, r]) => c.egg(ft, [s * 7.4, y + b, z + a], [0.5, r, r])); return [0, 1, 2].map((j) => out(c.hull(o.line, p[j], p[j + 1]), [s, 0, 0.15])); };
  const foot = c.lump(`foot${i}`, [c.hull(o.skin, calf, thin), c.hull(o.skin, thin, ankle), { ...c.hull(o.skin, ankle, inner, outer), n: 24 }, c.hull(o.skin, ankle, heel), c.hull(o.skin, ankle, instep), c.hull(o.skin, heel, edge, small), c.hull(o.skin, instep, big, small), ...toes.flatMap((t) => t.H.map((q) => ({ ...c.hull(o.skin, ...q), n: 18 }))),
    out(c.hull(o.hollow, c.egg(ft, [x * 6.4, h - 2.2, -1.5], [0.8, 1.2, 1.4]), c.egg(ft, [x * 6.6, h - 3.2, 3.4], [0.8, 2, 2]), c.egg(ft, [x * 7.6, h - 1.8, 8.4], [0.8, 0.9, 1.2])), [x, 0, 0]), ...under(x, -2.6, -0.4), ...under(-x, 0.8, -2.4)], { n: 34, a: 0.18, ink: 1.6, against: { ...mouth, by: 0.02 } });
  for (const [n, t] of toes.entries()) c.join(t.J, c.lump(`toe${i}${n}`, [...t.H.map((q) => c.hull(o.skin, ...q)), ...(n ? [] : [out(c.hull(o.nail, c.egg(tt, [x * t.tx, -t.r * 1.78, t.tz + 1.4], [2.2, 0.9, 1.7])), [0, -0.7, 0.7])])], { n: 20, a: 0.18, ink: 1.05, against: { of: foot, out: [0, 0, 1], from: -0.6 } }), foot);
  return foot;
}
/** A leg in a wide trouser rolled up to under the knee, bare below it. */
export function rolledLeg(c: Clay, i: 0 | 1, o: Bare & { cloth: string; roll: string; fold: string; inside: string; hips: number; at: number; /** How broad its shade is. */ a?: number; /** Its lower end is wet: that cloth, darker, up to an uneven edge. */ wet?: string; /** A few threads of its weave. */ weave?: string }) {
  const knee = c.joint(), T = SIZE.thigh, end = 13, side = i ? 1 : -1, a = o.a ?? 0.2;
  // (threads: two short strokes across each other, here and there; the wet: drawn up by the cloth, higher on its outside)
  const out = (q: number): V3 => [Math.sin((q * Math.PI) / 180), 0, Math.cos((q * Math.PI) / 180)], at = (bone: string, q: number, y: number, r: number, w: number, h = w) => { const [x, , z] = out(q); return c.egg(bone, [x * r, y, z * r], [w, h, w]); };
  const weave = (bone: string, r: number, L: [number, number][]): Hull[] => (o.weave ? L.flatMap(([q, y]) => [[-9, -1.6, 9, -0.4], [-7, 1.4, 11, 2.4]].map(([a0, y0, a1, y1]) => ({ ...c.hull(o.weave!, at(bone, q + a0, y + y0, r, 0.55), at(bone, q + a1, y + y1, r, 0.55)), n: 6, mark: { out: out(q) } }))) : []);
  const soaked: Hull[] = o.wet ? [c.hull(o.wet, c.egg(`sn${i}`, [0, end - 2.4, -1], [12.65, 3.4, 12.85]), c.egg(`sn${i}`, [side * 4.6, end - 7.6, -0.6], [8, 2.4, 11.6]))] : [];
  const thigh = c.lump(`thigh${i}`, [c.hull(o.cloth, c.ball(`th${i}`, [0, 1, 0], 16.6, o.at), c.egg(`th${i}`, [0, T, 0.2], [11.8, 11.4, 11.8], knee)), ...weave(`th${i}`, 12.8, [[-34, 9], [28, 13], [-104, 12], [100, 9]])], { a, n: 36 });
  const into = { ...c.hull(o.cloth, c.egg(`th${i}`, [0, T * 0.84, 0.1], [12.5, 1, 12.5]), c.egg(`sn${i}`, [0, 0, 0.2], [11.6, 11.2, 11.6])), bridge: 'always' };
  // (the cloth hangs from the kneecap in front and bags a little behind the knee; bent, it folds there)
  const crease = (y: number, z: number, l: number): Hull => ({ ...c.hull(o.fold, c.egg(`sn${i}`, [side * 9.6, y, z], [0.8, 0.9, l]), c.egg(`sn${i}`, [side * 11.6, y + 1.4, z + 8], [0.8, 0.35, 0.8])), mark: { out: [side, 0, 0], by: `kneebend${i}` } });
  const shin = c.lump(`shin${i}`, [into, c.hull(o.cloth, c.egg(`sn${i}`, [0, 0, 0.2], [11.6, 11.2, 11.6], knee), c.ball(`sn${i}`, [0, -1.4, 4.8], 8.6, knee), c.egg(`sn${i}`, [0, end - 3, -1], [12.6, 4, 12.8])), crease(2.6, -7, 3), crease(6.6, -8, 2.4), ...soaked], { a, z: 0.6, n: 36 });
  // (the roll: a ring of cloth turned up, a dark opening under it that the calf comes out of)
  const mouth = { of: shin, out: [0, 1, 0] as V3 };
  c.lump(`roll${i}`, [c.hull(o.roll, c.egg(`sn${i}`, [0, end - 2, -1], [13.4, 2.6, 13.6]), c.egg(`sn${i}`, [0, end + 2, -1], [13.1, 2.4, 13.3])), { ...c.hull(o.fold, c.egg(`sn${i}`, [-8, end - 0.6, 9.8], [0.8, 0.6, 0.8]), c.egg(`sn${i}`, [3, end - 0.8, 12.6], [0.8, 0.6, 0.8])), mark: { out: [0, 0, 1] } }], { a: 0.22, n: 34, against: { ...mouth, by: 0.008 } });
  c.lump(`hole${i}`, [c.hull(o.inside, c.egg(`sn${i}`, [0, end + 3.4, -1], [10.9, 0.7, 11.1]))], { a: 0.02, n: 28, ink: 0, against: { ...mouth, by: 0.012 } });
  const foot = bareLeg(c, i, o, end + 1, mouth); c.join(o.at, thigh, o.hips); c.join(knee, shin, thigh); return { thigh, shin, foot };
}
/** A rope tied round his waist: its twist, a reef knot and two whipped ends, each on its own row of bones (`long` each, dangle.ts), so they hang and swing by their weight. `r`: how wide and deep it goes round; `knot`: how many degrees to his left it is tied. */
export function rope3(c: Clay, o: { rope: string; strand: string; bone: string; ends: string[][]; long: number; over: number[]; r: [number, number]; y: number; round: number[]; knot: number; /** His lowest lump there: its far half goes round behind it. */ back?: number[] }) {
  // (neighbouring lengths share the solids they meet in)
  const { r: [rx, rz], y } = o, made: Record<string, number> = {}, on = (deg: number, dy: number, r: number, out = 0): number => { const d = ((deg % 360) + 360) % 360, a = (d * Math.PI) / 180; return (made[`${Math.round(d * 10)} ${dy} ${r} ${out}`] ??= c.egg(o.bone, [Math.sin(a) * (rx + out), y + dy, Math.cos(a) * (rz + out)], [r, r, r])); };
  const facing = (d: number): V3 => [Math.sin((d * Math.PI) / 180), 0, Math.cos((d * Math.PI) / 180)], round = (each: number) => Array.from({ length: 360 / each }, (_, j) => j * each - 172);
  const ring = c.lump('rope', [...round(15).map((d) => ({ ...c.hull(o.rope, on(d - 7.5, -1.5, 3), on(d - 7.5, 1.5, 3), on(d + 7.5, -1.5, 3), on(d + 7.5, 1.5, 3)), side: facing(d), from: 0.05 })), ...round(15).map((d) => ({ ...c.hull(o.strand, on(d - 3.4, -2.6, 0.8, 2.6), on(d + 3.4, 2.6, 0.8, 2.6)), mark: { out: facing(d) } }))], { a: 0.1, n: 12, z: 0.03, round: o.round, ink: 1.3 });
  // (all of it once more behind him: at his sides it goes on round, it does not end)
  if (o.back) c.lump('ropeback', round(20).map((d) => c.hull(o.rope, on(d - 10, 0, 3.4), on(d + 10, 0, 3.4))), { a: 0.1, n: 12, ink: 1.3, behind: [...o.round, ...o.back] });
  const a = (o.knot * Math.PI) / 180, L = o.long, seen = { side: facing(o.knot), from: -0.24, tell: on(o.knot - 7, -1.6, 4, 1.5) }; // (tied behind him, neither the knot nor its ends are seen)
  o.ends.forEach((B, n) => { const last = B.length - 1; c.lump(`tail${n}`, [...B.map((b, i) => ({ ...(i < last ? c.hull(o.rope, c.ball(b, [0, 0, 0], 2.6), c.ball(B[i + 1], [0, 0, 0], 2.6)) : c.hull(o.rope, c.ball(b, [0, 0, 0], 2.6), c.ball(b, [0, L - 3, 0], 2.5), c.egg(b, [0, L, 0], [3.5, 1.8, 3]))), ...seen })), ...[-3.6, -5.6].map((y) => ({ ...c.hull(o.strand, c.egg(B[last], [-3, L + y, 0], [0.8, 0.8, 2.8]), c.egg(B[last], [3, L + y, 0], [0.8, 0.8, 2.8])), ...seen, mark: { out: [0, 0, 1] as V3 } }))], { a: 0.16, n: 18, ink: 1.2, z: 0.04, round: [ring, ...o.over] }); });
  c.lump('knot', [{ ...c.hull(o.rope, on(o.knot - 7, -1.6, 4, 1.5), on(o.knot + 7, 1.6, 4, 1.5)), ...seen }, { ...c.hull(o.rope, on(o.knot - 6, 2, 3.4, 2.4), on(o.knot + 6, -2, 3.4, 2.4)), ...seen }, { ...c.hull(o.strand, on(o.knot - 5, -2.2, 0.8, 5), on(o.knot + 5, 2.2, 0.8, 5)), mark: { out: [Math.sin(a), 0, Math.cos(a)] as V3 } }], { a: 0.2, n: 20, ink: 1.3, z: 0.05, round: [ring] });
  return ring;
}

/** A long loose garment from the belt down (a gown, a wrap, a long coat's skirt): one cloth round both legs, which push it out from
 *  inside as they step, crouch or jump; its edge follows late with the bone `hem`. Call it after both `leg`s. `long`: from his hips to its
 *  edge (68 is his ankles), `wide` and `deep`: half of it down there. Its top goes under what he wears above. `fold`: a few long folds. */
export function robe(c: Clay, o: { cloth: string; edge: string; fold?: string; long: number; wide: number; deep: number; a?: number }) {
  const legs = c.names.flatMap((n, i) => (/^(thigh|shin|ankle|foot|sole|toe|hips)/.test(n) ? [i] : [])), hip = c.egg('hips', [0, 2, 0], [36, 14, 25]), knees = [0, 1].map((i) => c.ball(`sn${i}`, [0, 0, 1], 14.5));
  const ring = (y: number, w: number) => [c.egg('hem', [0, y, 0], [o.wide + w, 3, o.deep + w]), ...[0, 1].map((i) => c.egg(`sn${i}`, [0, Math.max(4, y - SIZE.thigh), 0], [14 + w, 3, 15 + w]))], a = o.a ?? 0.24;
  const folds = o.fold ? [-58, -20, 26, 66, 128, -128, 180].map((deg, i): Hull => { const q = (deg * Math.PI) / 180, on = (y: number, k: number, r: number) => c.egg('hem', [Math.sin(q) * o.wide * k, y, Math.cos(q) * o.deep * k], [r, r, r]); return { ...c.hull(o.fold!, on(o.long - 8, 0.9, 3.4 + (i % 3)), on(o.long * (0.16 + 0.12 * (i % 3)), 0.74, 0.4)), n: 12, mark: { out: [Math.sin(q), 0, Math.cos(q)] } }; }) : [];
  const edge = c.lump('edge', [c.hull(o.edge, hip, ...knees, ...ring(o.long, 0.8))], { a, n: 44, round: legs });
  return { edge, cloth: c.lump('robe', [c.hull(o.cloth, c.egg('belly', [0, 7, 0], [31, 4, 24]), hip, ...knees, ...ring(o.long - 6, 0)), ...folds], { a, n: 44, round: [...legs, edge], ink: 0.9 }) };
}

/** A tail, a plait, an arm of an octopus: round from every side, along a chain of the costume (`chains(F)`: `{ on: 'hips', s: { pts, … } }`, its
 *  places counted from that bone's joint: x to his left, y down, z before him). `r`: how thick it is at each link; `at`: a joint made for what it grows from. */
export function tail3(c: Clay, chain: string, tone: string | ((link: number) => string), r: number[], o: Omit<Lump, 'hulls'> & { at?: number } = {}) {
  const { at, ...more } = o, B = r.map((q, i) => c.ball(`${chain}.${i}`, c.home(`${chain}.${i}`), q, i ? undefined : at));
  return c.lump(chain, B.slice(1).map((b, i) => c.hull(typeof tone === 'string' ? tone : tone(i), B[i], b)), { a: 0.22, n: 26, ...more });
}
