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
export function arm(c: Clay, i: 0 | 1, o: { skin: string; fine: string; sleeve: string; /** What is seen in its opening. */ inside: string; /** Its hem in another colour. */ cuff?: string; body: number; at: number; long?: number }) {
  const elbow = c.joint(), wrist = c.joint(), long = o.long ?? 20, U = SIZE.upper, L = SIZE.fore;
  // (the sleeve over its hem, a little shorter: what is left of the hem goes round the arm; the arm fills its opening, so that it
  // comes out of the shoulder in there: only a dark edge is left round it, never a round end of its own)
  const mouth = { of: 0, out: [0, 1, 0] as V3 }, top0 = c.ball(`ua${i}`, [0, 0.5, 0], 14.2, o.at), sleeve = (mouth.of = c.lump(`sleeve${i}`, [c.hull(o.sleeve, top0, c.egg(`ua${i}`, [0, long - (o.cuff ? 4 : 0), 0.4], [13, 4, 13]))], { a: 0.2, z: 1.5, n: 36 }));
  if (o.cuff) c.lump(`cuff${i}`, [c.hull(o.cuff, c.egg(`ua${i}`, [0, long - 3, 0.4], [13.1, 3, 13.1]), c.egg(`ua${i}`, [0, long + 0.4, 0.4], [13.3, 2.2, 13.3]))], { a: 0.14, n: 36, against: mouth });
  c.lump(`inside${i}`, [c.hull(o.inside, c.egg(`ua${i}`, [0, long + 2, 0.4], [12.2, 0.6, 12.2]))], { a: 0.02, n: 30, ink: 0, against: { ...mouth, by: 0.015 } });
  const upper = c.lump(`upper${i}`, [c.hull(o.skin, c.egg(`ua${i}`, [0, long + 1, 0.6], [11.2, 1.6, 11.4]), c.ball(`ua${i}`, [0, U, 0], 8.9, elbow))], { n: 34, a: 0.2, against: { ...mouth, by: 0.02 } });
  // (the point of the elbow belongs to the forearm: bent, it stands out behind)
  const top = c.ball(`fa${i}`, [0, 0, 0], 8.9, elbow), point = c.ball(`fa${i}`, [0, -2.2, -4.6], 5.4), swell = c.egg(`fa${i}`, [0, 10, 0.6], [10, 10, 10.2]), end = c.egg(`wr${i}`, [0, -1.5, 0], [5.6, 6, 7], wrist);
  const fore = c.lump(`fore${i}`, [c.hull(o.skin, top, point, swell), c.hull(o.skin, swell, end)], { n: 32, a: 0.2, z: 0.4 }); void L;
  const palm = hand(c, i, o.skin, o.fine, wrist, 1.02);
  c.join(o.at, sleeve, o.body); c.join(elbow, fore, upper); c.join(wrist, palm, fore); return { sleeve, upper, fore, palm };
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
