// The camel alive in everyday use: one body, two characters. He keeps offering it a fresh branch (his arm tires, he
// shifts from foot to foot, he rubs his belly); the camel chews, takes one look, lets its heavy lids down and turns away.
// Tap it, and it snatches the branch after all; he looks at his empty hand, laughs, and has another one behind his back.
// What hangs (hump, tassels, tail, tuft) trails what carries it. ./alive.ts cuts the drawing and turns the motion into loops.
import { OX, OY, K, at200, chan, chase, cutUp, goals, hang, loops, shown, smooth, split, type AlivePart, type Chan, type Cut, type F, type Moves } from './alive';
import { camel, type CamelPose } from './camel';
import { CAMEL_STANCE } from './stances';
import type { Fig } from './common';

/** Seconds: one round of the little scene, and one breath in it. */
export const ROUND = 15, BREATH = 2.5;
/** Seconds of the answer to a tap. */
export const SNATCH = 2.9;

/** Chest filling (0 → 1), a short hold, a slower way out. */
const breath: F = (t) => { const p = (t % BREATH) / BREATH; return p < 0.4 ? smooth(p / 0.4) : p < 0.48 ? 1 : p < 0.94 ? 1 - smooth((p - 0.48) / 0.46) : 0; };
/** A few beats of something: `n` rounds of `each` seconds from `at`, swelling in and dying out. */
const spell = (at: number, n: number, each: number, f: (phase: number) => number): F => (t) => { const q = (t - at) / each; return q < 0 || q > n ? 0 : f(q % 1) * Math.min(1, q * 2, (n - q) * 2); };
const sum = (...f: F[]): F => (t) => f.reduce((s, g) => s + g(t), 0);
const add = (a: Chan, b: Chan, k = 1, j = 1) => { const c = a.v.map((x, i) => x * j + b.v[i] * k); return Object.assign(Object.create(Object.getPrototypeOf(a)), { v: c }) as Chan; };
const each = (a: Chan, f: (x: number) => number) => Object.assign(Object.create(Object.getPrototypeOf(a)), { v: a.v.map(f) }) as Chan;
const mul = (a: Chan, k: number, c = 0) => Object.assign(Object.create(Object.getPrototypeOf(a)), { v: a.v.map((x) => x * k + c) }) as Chan;

/** What each part of the scene is after, over `P` seconds. Units and degrees; lids 0 open … 1 shut, `look` and `aside` -1
 *  towards the branch … 1 away from it. */
interface Score { P: number; once: boolean; chest: F; sink: F; lean: F; arm: F; twist: F; tilt: F; aside: F; look: F; lid: F; jaw: F; drop: F; lip: F; ear: F; perk: F; wag: F; face: F; /** His weight: -1 on the foot by the branch … 1 on the other. */ shift: F; /** The hand on his belly, to and fro. */ rub: F }
const still: F = () => 0;

/** The parts' moves out of a score: the springs. */
function play(s: Score): Record<string, Moves> {
  const { P, once } = s, ch = (f: F, hz: number, z: number) => chase(chan(P, f), hz, z, once);
  const b = ch(s.chest, 3, 1), sink = ch(s.sink, 3.2, 0.5), lean = ch(s.lean, 1.6, 0.7);
  const up = add(mul(b, 0.021), sink, 1); // the body's stretch from the soles
  const crown = mul(up, -200), late = chase(crown, 2.6, 0.55, once), nod = add(late, crown, -1); // the head rides it, a beat late
  const tilt = ch(s.tilt, 2.3, 0.62), aside = ch(s.aside, 2.5, 0.7), look = ch(s.look, 7, 0.9), lid = ch(s.lid, 4.5, 1), arm = ch(s.arm, 2.5, 0.55), armLate = add(arm, chase(mul(b, 2.2), 1.7, 0.7, once));
  const jaw = ch(s.jaw, 5, 0.9), drop = ch(s.drop, 5, 0.9), lip = ch(s.lip, 6, 0.8), ear = ch(s.ear, 7, 0.42), perk = ch(s.perk, 3.4, 0.5);
  // where the cheeks (what the tassels hang from) and the saddle go, across and up
  const cheek = add(mul(tilt, -0.9), mul(lean, 3.6)), sway = hang(cheek, 1.55, 0.13, 0.55, once), bounce = hang(crown, 2.5, 0.16, 0.0016, once), tailLag = hang(add(mul(lean, 3), mul(crown, 0.4)), 1.05, 0.2, 0.16, once);
  const tuftLag = hang(mul(tilt, 1.5), 2.6, 0.2, 0.2, once), faceIn = ch(s.face, 2.6, 0.8), shift = ch(s.shift, 1.2, 0.8), rub = ch(s.rub, 5, 0.8), wag = ch(s.wag, 1.5, 0.5);
  const lids = mul(lid, 29, -0.52 * 29), eyes = mul(look, 3.8, -3.8), iris: Moves = { x: eyes }, slab: Moves = { y: lids, x: mul(eyes, 0.35) };
  return {
    root: { sy: mul(up, 1, 1), sx: mul(up, -0.45, 1), x: mul(shift, 7), r: add(lean, shift, -1.2) },
    // (the foot he takes his weight off lifts its heel)
    foot0: { r: each(shift, (x) => -8 * smooth(x)) }, foot1: { r: each(shift, (x) => -8 * smooth(-x)) },
    ruff: { sy: mul(chase(b, 2.2, 0.6, once), 0.018, 1), sx: mul(chase(b, 2.2, 0.6, once), 0.02, 1) },
    head: { r: add(tilt, shift, 1), y: nod, x: mul(aside, 0.8) },
    face: { x: add(mul(aside, 0.7), faceIn), r: mul(tilt, -0.25) },
    // (turning its head: what is nearer goes further)
    bridge: { x: mul(aside, 3.2), y: mul(aside, -0.3) }, lips: { x: add(mul(aside, 5), jaw, -0.3), y: add(mul(lip, -4), drop, 0.2) },
    // (chewing: one half of the lip goes up as the other comes down, the jaw sliding across under his chin)
    lip0: { y: mul(jaw, -0.36), r: mul(jaw, 0.3), sy: mul(jaw, 0.009, 1) }, lip1: { y: mul(jaw, 0.36), r: mul(jaw, 0.3), sy: mul(jaw, -0.009, 1) }, cleft: { r: mul(jaw, 0.8) },
    jaw: { x: add(mul(aside, 1.6), jaw), y: drop, r: mul(jaw, 0.35) },
    ball: { x: mul(aside, 1.6) }, iris, lid: slab, lash: slab,
    ear0: { r: add(mul(perk, 9), mul(tilt, -0.5)), x: mul(aside, -1.2) }, ear1: { r: add(add(ear, perk, -9), mul(tilt, -0.5)), x: mul(aside, -1.4) },
    tuft: { r: tuftLag }, fore: { r: mul(tuftLag, 1.5), x: mul(aside, 1.8) }, crest: { x: mul(aside, -1.2) },
    tass: { r: add(sway, tilt, -0.8) }, hump: { sy: add(mul(bounce, 1, 1), up, -0.2), sx: mul(bounce, -0.7, 1), r: mul(lean, 0.6) },
    tail: { r: add(tailLag, wag) }, arm0: { r: armLate }, arm1: { r: add(mul(chase(b, 1.7, 0.7, once), -0.9), rub, 5), y: each(rub, (x) => -1.6 * x * x) }, branch: { r: add(ch(s.twist, 6, 0.5), hang(mul(armLate, 1.6), 2.2, 0.25, 0.25, once)) },
  };
}

// ---------- the scene he lives through, every ROUND seconds
const OFFER = 6.2, REFUSE = 8.45;
const REST: Score = {
  P: ROUND, once: false, chest: breath,
  sink: goals(0, [OFFER + 0.05, 0.006, 0.2], [REFUSE + 1.1, -0.014, 0.35], [REFUSE + 1.8, 0, 0.6]),
  lean: sum((t) => 0.35 * Math.sin((t / ROUND) * 4 * Math.PI), goals(0, [OFFER, -0.9, 0.4], [REFUSE + 1, 0, 0.8])),
  // (held up all day it tires and sinks, until he hitches it up again)
  arm: goals(0, [0.4, -11, 4.6], [OFFER - 0.12, -14, 0.12], [OFFER + 0.06, 8, 0.26], [REFUSE + 1.05, -7, 0.5], [REFUSE + 1.9, -15, 2.6], [13.35, -18, 0.13], [13.5, 4, 0.22], [13.85, 0, 0.5]),
  twist: sum(spell(OFFER + 0.55, 3, 0.3, (p) => 13 * Math.sin(p * 2 * Math.PI)), goals(0, [1.2, -9, 4], [OFFER, 0, 0.2], [REFUSE + 1.4, -13, 2.4], [13.45, 0, 0.2])),
  tilt: sum(goals(0, [OFFER + 0.75, -2.6, 0.35], [REFUSE + 0.2, 3.6, 0.4], [REFUSE + 2.8, 0, 1.2]), spell(1.5, 3, 0.86, (p) => 0.9 * Math.sin(p * 2 * Math.PI)), spell(11.6, 2, 0.86, (p) => 0.7 * Math.sin(p * 2 * Math.PI))),
  aside: goals(0, [OFFER + 0.75, -0.9, 0.3], [REFUSE + 0.2, 1.2, 0.35], [REFUSE + 2.8, 0, 1.2]),
  look: goals(1, [4.3, 0.2, 0.2], [5.2, 1, 0.25], [OFFER + 0.55, -1, 0.16], [REFUSE + 0.25, 1.7, 0.2], [REFUSE + 3, 1, 0.4]),
  // (its own slow blink; then up for one look, all the way down, and half open again the other way)
  lid: goals(0.52, [1.4, 0.6, 0.4], [4.2, 0.97, 0.26], [4.55, 0.5, 0.4], [OFFER + 0.6, 0.24, 0.3], [REFUSE - 0.05, 0.98, 0.42], [REFUSE + 0.75, 0.66, 0.5], [REFUSE + 3, 0.52, 0.8], [13.1, 0.97, 0.28], [13.5, 0.52, 0.42]),
  jaw: sum(spell(1.5, 3, 0.86, (p) => 7.6 * Math.sin(p * 2 * Math.PI)), spell(11.6, 2, 0.86, (p) => 7 * Math.sin(p * 2 * Math.PI))),
  drop: sum(spell(1.5, 3, 0.86, (p) => 4.4 * Math.max(0, Math.sin(p * 2 * Math.PI + 1.1))), spell(11.6, 2, 0.86, (p) => 4 * Math.max(0, Math.sin(p * 2 * Math.PI + 1.1)))),
  lip: spell(OFFER + 1.35, 2, 0.24, (p) => 0.9 * Math.sin(p * Math.PI)),
  ear: goals(0, [4.75, 24, 0.05], [4.86, 0, 0.08], [5.02, 15, 0.05], [5.12, 0, 0.1], [REFUSE + 0.62, 26, 0.05], [REFUSE + 0.74, 0, 0.1], [11, 16, 0.05], [11.1, 0, 0.1]),
  perk: goals(0, [OFFER + 0.6, 1, 0.12], [REFUSE + 0.15, -0.7, 0.3], [REFUSE + 3, 0, 1]),
  wag: (t) => 4.6 * Math.sin((t / ROUND) * 6 * Math.PI) + goals(0, [3.3, -9, 0.12], [3.55, 6, 0.16], [3.85, 0, 0.3])(t),
  face: goals(0, [2.5, 1.1, 0.4], [OFFER, -1.4, 0.3], [REFUSE + 1, 0.4, 0.4], [12.5, 0, 0.5]),
  shift: goals(0, [2.75, 1, 1], [OFFER - 0.2, 0, 0.4], [REFUSE + 1.25, -1, 1], [13.3, 0, 0.8]),
  rub: spell(10.7, 4, 0.52, (p) => Math.sin(p * 2 * Math.PI)),
};
/** His faces: a small smile at you; a big one up at the camel with the branch held out. They change behind a blink. */
const BLINKS = [2.45, OFFER, REFUSE + 1, 12.55], GRIN: [number, number] = [OFFER, REFUSE + 1];

// ---------- one tap: it takes the branch after all
/** The bite; until when the twig still hangs out of its mouth; when he has a new branch; when he laughs, and stops. */
const BITE = 0.25, GONE = 1.5, NEW = 1.86, LAUGH = 1.3, DONE = 1.98;
/** His hand opens, empty; he looks at it; it goes behind his back. */
const EMPTY = 0.46, LOOK = 0.8, BEHIND = 1.58;
const TAP: Score = {
  P: SNATCH, once: true, chest: still,
  sink: sum(spell(LAUGH + 0.02, 4, 0.19, (p) => -0.013 * Math.sin(p * Math.PI)), goals(0, [0, 0.012, 0.08], [BITE - 0.05, -0.035, 0.07], [BITE + 0.12, 0.016, 0.12], [BITE + 0.4, 0, 0.3])), // (and he laughs)
  lean: goals(0, [0.06, -2.1, 0.14], [BITE + 0.05, 1.4, 0.16], [BITE + 0.5, 0, 0.5]),
  arm: goals(0, [0.05, 15, 0.16], [BITE + 0.02, -8, 0.1], [EMPTY - 0.1, -26, 0.1], [EMPTY + 0.1, -122], [NEW, 0, 0.03]),
  twist: still,
  tilt: goals(0, [0, 2, 0.05], [0.07, -13, 0.13], [BITE + 0.03, 6, 0.17], [BITE + 0.5, 3, 0.4], [2.2, 0, 0.45]),
  aside: goals(0, [0.05, -1.8, 0.14], [BITE + 0.03, 1.4, 0.2], [2.2, 0, 0.45]),
  look: goals(1, [0, -1.3, 0.04], [BITE + 0.12, 1.5, 0.12], [NEW + 0.16, -0.9, 0.12], [2.45, 1, 0.3]),
  lid: goals(0.52, [0, 0.06, 0.05], [BITE + 0.1, 0.74, 0.2], [NEW + 0.14, 0.34, 0.14], [2.4, 0.52, 0.35]),
  jaw: spell(BITE + 0.25, 5, 0.26, (p) => 9 * Math.sin(p * 2 * Math.PI)),
  drop: sum(goals(0, [0.08, 5, 0.08], [BITE, 0, 0.05]), spell(BITE + 0.25, 5, 0.26, (p) => 4.6 * Math.max(0, Math.sin(p * 2 * Math.PI + 1.1)))),
  lip: goals(0, [0.06, 1.9, 0.08], [BITE, -0.5, 0.05], [BITE + 0.15, 0, 0.15]),
  ear: goals(0, [0, -14, 0.04], [BITE + 0.1, 22, 0.08], [BITE + 0.3, 0, 0.12]),
  perk: goals(0, [0, 1.3, 0.05], [BITE + 0.05, -0.6, 0.12], [NEW + 0.16, 1, 0.1], [2.2, 0, 0.4]),
  wag: goals(0, [0.05, 10, 0.1], [BITE + 0.05, -14, 0.14], [BITE + 0.4, 0, 0.4]),
  face: goals(0, [0.05, -1.5, 0.1], [BITE + 0.05, 1, 0.1], [LOOK, -1.2, 0.14], [LAUGH, 0, 0.2]),
  shift: goals(0, [LOOK - 0.1, -0.7, 0.3], [NEW, 0, 0.2]),
  rub: spell(LAUGH + 0.06, 4, 0.17, (p) => 0.9 * Math.sin(p * 2 * Math.PI)),
};
/** What the jaw uncovers of the hood's neck as it slides across. */
const NECK = `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><g transform="translate(${OX} ${OY}) scale(${K})"><ellipse cx="-43" cy="60" rx="15" ry="9.5" fill="#EDBE79"/></g></svg>`;
const LEAF = `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><g transform="translate(${at200(-74, -44).join(' ')}) scale(${K})"><path d="M-9,0Q-2,-9 9,0Q-2,9 -9,0Z" fill="#5DB848"/><path d="M-9,0Q-2,9 9,0Z" fill="#3A8C46"/></g></svg>`;
export interface Alive { parts: AlivePart[]; round: number; tap: number }
/** The camel for this person, cut and set going. */
export function camelAlive(f: Fig): Alive {
  const pose = (o: Partial<CamelPose> = {}) => camel(f, CAMEL_STANCE.deg, { ...CAMEL_STANCE.pose, cut: true, ...o, head: { ...CAMEL_STANCE.pose.head, ...o.head } });
  const cut = cutUp(pose({ twig: 8 })), P = new Map(cut.map((c) => [c.name, c])), face = (o: Partial<CamelPose>) => cutUp(pose({ ...o, cut: 'face' }))[0];
  const calm = face({ xp: undefined, head: { gaze: [0.7, 0.4], look: { smile: true } } }), shutFace = face({ xp: 'peace' }), wow = face({ xp: 'wow', head: { gaze: [-1, 0.2] } }), huh = face({ xp: 'think', head: { gaze: [-1, 0.25] } }), laugh = face({ xp: 'laugh' });
  // (a child's shorter arm holds the branch out to the side, or the muzzle would hide it)
  const M = play(f.body > 1 ? { ...REST, arm: (t) => REST.arm(t) * (REST.arm(t) > 0 ? -0.7 : 1) } : REST), A = play(TAP), get = (k: string): Cut => { const c = P.get(k); if (!c) throw new Error(`camel: no ${k}`); return c; };
  const part = (k: string, m = k, x: Partial<AlivePart> = {}): AlivePart => { const c = get(k); return { name: k, svg: c.svg, o: c.o, a: M[m] && loops(ROUND, M[m]), act: A[m] && loops(SNATCH, A[m], true), ...x }; };
  const group = (m: string, o: [number, number], kids: (AlivePart | undefined)[]): AlivePart => ({ o, a: loops(ROUND, M[m]), act: loops(SNATCH, A[m], true), kids: kids.filter((q): q is AlivePart => !!q) });
  // his faces, their eyes apart: a blink brings the lids half way, shows them shut for three frames, and the face changes there
  const eyesOf = (c: Cut) => split(c.svg, '.fg-eyes'), eyeAt = at200(4.5, 0.5);
  const near: F = (t) => Math.min(...BLINKS.map((b) => Math.abs(t - b))), shut: F = (t) => 0.42 + 0.58 * smooth((near(t) - 0.03) / 0.07);
  const open = (when: [number, number][]) => when.flatMap(([a, b]) => { const out: [number, number][] = []; let from = a; for (const q of BLINKS) if (q + 0.03 > a && q - 0.03 < b) { if (q - 0.03 > from) out.push([from, q - 0.03]); from = q + 0.03; } if (from < b) out.push([from, b]); return out; });
  // (for the tap they are their own: they end in a blink too, and hand back to whichever face the scene is at)
  const blink = loops(ROUND, { sy: chan(ROUND, shut) }), OWN = SNATCH - 0.25, SHUT: [number, number][] = [[DONE, DONE + 0.05], [OWN - 0.05, OWN]];
  const faceOf = (c: Cut, when: [number, number][], act: [number, number][], blinks = true, look = act): AlivePart[] => {
    const [eyes, skin] = blinks ? eyesOf(c) : ['', c.svg];
    return [{ svg: skin, op: 0, a: when.length ? [shown(ROUND, ...when)] : [], act: [shown(OWN, ...act)] }, ...(eyes ? [{ svg: eyes, op: 0, o: eyeAt, a: when.length ? [shown(ROUND, ...open(when)), ...blink] : [], act: [shown(OWN, ...look)] }] : [])];
  };
  const faces = [
    ...faceOf(calm, [[0, GRIN[0]], [GRIN[1], ROUND]], []), ...faceOf(get('face'), [GRIN], [[0, BITE + 0.06], [DONE, OWN]], true, [[0, BITE + 0.06], [DONE + 0.05, OWN - 0.05]]),
    ...faceOf(wow, [], [[BITE + 0.06, LOOK]]), ...faceOf(huh, [], [[LOOK, LAUGH]]), ...faceOf(laugh, [], [[LAUGH, DONE]], false),
    { svg: eyesOf(shutFace)[0], op: 0, a: [shown(ROUND, ...BLINKS.map((b): [number, number] => [b - 0.03, b + 0.03]))], act: [shown(OWN, ...SHUT)] },
  ];
  // the camel's eyes: the ball, and in its round window what looks and the lid sliding over it
  const eye = (i: number): AlivePart[] => {
    const c = get(`ball${i}`).o!, r = 20 * K;
    return [{ ...part(`ball${i}`, 'ball'), kids: [{ o: c, round: [c[0], c[1], r], kids: [part(`iris${i}`, 'iris'), part(`lid${i}`, 'lid')] }, part(`lash${i}`, 'lash')] }];
  };
  const front = cut.map((c) => c.name), after = (k: string) => front.indexOf(k);
  const twigIn: Moves = { x: chase(chan(SNATCH, goals(9, [BITE + 0.45, 15, 0.9], [GONE - 0.14, 36, 0.14])), 6, 0.8, true), y: chan(SNATCH, () => -7), r: chase(chan(SNATCH, spell(BITE + 0.05, 8, 0.15, (p) => 13 * Math.sin(p * 2 * Math.PI))), 5, 0.4, true) };
  const grown = chase(chan(SNATCH, goals(1, [BITE, 0], [NEW, 1, 0.03])), 4.6, 0.42, true), pop = chan(SNATCH, (t) => Math.max(0.02, grown.at(t))), neck = at200(-2, 56);
  const twig = part('twig', '', { o: [get('twig').box[0] + get('twig').box[2], get('twig').box[1] + get('twig').box[3] * 0.6], op: 0, act: [shown(SNATCH, [BITE, GONE]), ...loops(SNATCH, twigIn, true)] });
  // two leaves it drops: down in swings, gone before the ground
  const fall = (i: number): AlivePart => {
    const from = BITE + 0.17 + i * 0.2, long = 1, q: F = (t) => Math.max(0, Math.min(1, (t - from) / long)), side = i ? 1 : -1;
    const m: Moves = { x: chan(SNATCH, (t) => side * 13 * Math.sin(q(t) * 7) * smooth(q(t) * 3) - 8 * q(t) - 6), y: chan(SNATCH, (t) => 128 * q(t) ** 1.25), r: chan(SNATCH, (t) => side * 42 * Math.cos(q(t) * 7 + 0.4) + 30 * i) };
    return { name: 'leaf', svg: LEAF, o: at200(-74, -44), op: 0, act: [...loops(SNATCH, m, true), { d: SNATCH * 1000, k: [{ t: 0, op: 0 }, { t: from / SNATCH, op: 0 }, { t: from / SNATCH + 0.001, op: 1 }, { t: (from + long * 0.8) / SNATCH, op: 1 }, { t: (from + long) / SNATCH, op: 0 }, { t: 1, op: 0 }] }] };
  };
  const headFront = ([['jaw'], ['tass0', 'tass'], ['tass1', 'tass'], ['tuft'], ['ball0'], ['ball1'], ['fore'], ['bridge']] as [string, string?][]).sort((a, b) => after(a[0]) - after(b[0]))
    .flatMap(([k, m]) => (k.startsWith('ball') ? eye(+k[4]) : k === 'bridge' ? [twig, part('bridge'), group('lips', at200(0, -58), [part('lip0'), part('lip1'), part('cleft')])] : [part(k, m)]));
  // (the arm that holds the branch: seen from here it lies behind the body and the head)
  const holding = { ...part('arm0', 'arm0'), kids: [part('palm', ''), { ...part('branch', 'branch'), act: [...loops(SNATCH, { sx: pop, sy: pop }, true), shown(SNATCH, [0, BITE], [NEW, SNATCH])] }, part('grip', '')] };
  holding.act = [...holding.act!, shown(SNATCH, [0, EMPTY], [NEW, SNATCH])];
  // his other arm for a moment: the hand open and empty, then away behind his back
  const bare = cutUp(pose({ branch: undefined, arms: [{ s: [-44, 88, 0], e: [-92, 96, 30], h: [-116, 58, 56] }, CAMEL_STANCE.pose.arms![1]] })).find((c) => c.name === 'arm0')!;
  const bareR = chase(chan(SNATCH, sum(goals(26, [EMPTY, 0], [BEHIND, -122, 0.2]), spell(LOOK + 0.08, 3, 0.15, (p) => 5 * Math.sin(p * 2 * Math.PI)))), 3.6, 0.55, true);
  const empty: AlivePart = { name: 'bare', svg: bare.svg, o: bare.o, op: 0, act: [...loops(SNATCH, { r: bareR }, true), shown(SNATCH, [EMPTY, NEW])] };
  const G = at200(0, f.body > 1 ? 183 : 214); // (a child stands higher up the box)
  return {
    round: ROUND, tap: SNATCH, parts: [
      { svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><ellipse cx="${OX}" cy="${G[1] + 1.2}" rx="58" ry="5.4" fill="#1d2440" opacity=".18"/></svg>`, name: 'shadow' },
      group('root', G, [part('tail'), part('hump'), holding, empty, part('torso', '')]),
      ...cut.filter((c) => c.name.startsWith('foot')).map((c) => part(c.name)), // (planted: the body breathes and leans over them)
      group('root', G, [part('arm1'), group('head', neck, [part('ear0'), part('crest'), group('face', at200(4, 10), faces), part('hood', ''), part('ear1')]), { svg: NECK, name: 'neck' }, part('ruff', 'ruff', { o: at200(0, 60) }), group('head', neck, headFront)]),
      fall(0), fall(1),
    ],
  };
}
