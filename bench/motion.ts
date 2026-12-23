// Motion report: a move measured against the standard for character moments (Claude Doc "Living character moments:
// the standard"). The move is sampled 60 times a second as the phone gets it (stageActor.ts trackOf's own sampler) and
// played through the phone's springs (bendy.ts Bendy, which StageBendy.java / StagePlugin.swift copy), then measured:
// its length, the poses it holds, how long it is in the air and hangs at the top, how far it turns and travels in one
// frame, its faces, how long it looks at the user, mirrored arms, the eyes leading the body, timing contrast, frames
// where nothing at all moves, and how far the springs swing past their pose (bounce).
// bench/motion.html · window.__report(g, {v, k, a, target, persona, fig}) → the report (scripts/motion-report.mjs).
import { Bendy, FEELS, type BendyLook, type Want } from '../src/ui/bendy';
import { BendyStage, type BendyInfo, type Cmd } from '../src/ui/bendyStage';
import { DEFAULT, bendyData, normalize, type Fig } from '../src/ui/figure';
import { ENERGY } from '../src/ui/rig';
import { MOVE_MS } from '../src/ui/stageMoves';
import type { Persona } from '../src/data/persona';

/** The standard's numbers. */
export const STD = {
  hold: 0.3, payoff: 0.5, air: 1.0, hang: 0.3, turn: 8, travel: 55, lead: [3, 6], contrast: 3, still: 0.4, faces: 2,
  look: 0.4, mirror: 0.15, bend: 12,
};
/** Faces with the eyes shut: no eye contact. */
const EYES_SHUT = new Set(['laugh', 'sleepy', 'dua', 'peace', 'thanks', 'relief', 'yawn']);
type O = { v?: number; k?: number; a?: number; target?: number; persona?: Persona; fig?: Partial<Fig> };
type Span = { from: number; to: number; s: number };
const r2 = (x: number) => Math.round(x * 100) / 100;
const wrap = (a: number) => { let e = a % 360; if (e > 180) e -= 360; if (e < -180) e += 360; return e; };

function runs(flags: boolean[], min = 0): Span[] {
  const out: Span[] = [];
  let i0 = -1;
  for (let i = 0; i <= flags.length; i++) {
    if (i < flags.length && flags[i]) { if (i0 < 0) i0 = i; continue; }
    if (i0 >= 0) { const s = (i - i0) / 60; if (s >= min) out.push({ from: r2(i0 / 60), to: r2(i / 60), s: r2(s) }); i0 = -1; }
  }
  return out;
}
const longest = (sp: Span[]) => sp.reduce((m, x) => Math.max(m, x.s), 0);

function report(g: string, o: O = {}) {
  const persona: Persona = o.persona ?? 'calm';
  const f = normalize({ ...DEFAULT, hold: 0, ...(o.fig ?? {}) } as Fig), info = bendyData(f) as BendyInfo;
  const fake = { getContext: () => null, width: 1, height: 1 } as unknown as OffscreenCanvas;
  type Sampler = { cur: { d: number } | null; t: number; want(now: number): Want; play(c: Cmd, now: number): void };
  const s = new BendyStage(fake, 1, '', info, true, FEELS[persona] ?? FEELS.calm, ENERGY[persona], [0, 0, 1, 1], () => undefined, () => {}, 0) as unknown as Sampler;
  s.play({ e: ENERGY[persona], g, ms: MOVE_MS[g], k: o.k ?? 0, v: o.v ?? 0, p: '', ...(o.a ? { a: o.a } : {}) } as Cmd, 0);
  const d = s.cur?.d ?? 1, n = Math.max(1, Math.ceil(d * 60) - 1);
  const look: BendyLook = { body: null, rest: null, fore: null, head: () => null, eyes: () => null, over: () => null, turned: () => ({ body: null, head: null }) } as unknown as BendyLook;
  const b = new Bendy(info.rig, look, 1, FEELS[persona] ?? FEELS.calm, 250, true, { free: [true, true] }) as unknown as Record<string, { x: number }> & { step(dt: number, w: Want): void; hands: { x: { x: number }; y: { x: number } }[] };
  const W: Want[] = [], S: number[][] = [];
  for (let i = 0; i < n; i++) {
    s.t = i / 60;
    const w = s.want((i / 60) * 1000);
    W.push(JSON.parse(JSON.stringify(w)));
    b.step(1 / 60, w);
    S.push([b.lift.x, b.sq.x, b.bend.x, b.tilt.x, b.hip.x, b.hx.x, b.hy.x, b.hands[0].x.x, b.hands[0].y.x, b.hands[1].x.x, b.hands[1].y.x]);
  }
  const pt = (w: Want, j: number) => w.at?.[j] ? [w.at[j]![0] / 62.9, w.at[j]![1] / 62.9] : w.hands?.[j] ?? [0, 0];
  const lk = (w: Want) => w.look ?? [0, 0];
  // A held pose: the targets (where the move asks the body to be) hardly change from one frame to the next.
  const still: boolean[] = [false], body: boolean[] = [false], eyes: boolean[] = [false];
  for (let i = 1; i < n; i++) {
    const a = W[i - 1], c = W[i];
    const bodyMoved = Math.abs(c.tx - a.tx) > 0.25 || Math.abs(c.ty - a.ty) > 0.25 || Math.abs(wrap(c.rot - a.rot)) > 0.25 ||
      Math.abs(wrap(c.yaw - a.yaw)) > 0.25 || Math.abs(c.sq - a.sq) > 0.004 || Math.abs(c.bend - a.bend) > 0.3 ||
      Math.abs(c.tilt - a.tilt) > 0.3 || Math.abs(c.lift - a.lift) > 0.3 || Math.abs((c.sc ?? 1) - (a.sc ?? 1)) > 0.004;
    const handsMoved = [0, 1].some((j) => { const p = pt(a, j), q = pt(c, j); return Math.hypot(q[0] - p[0], q[1] - p[1]) > 0.006; });
    const eyesMoved = Math.hypot(lk(c)[0] - lk(a)[0], lk(c)[1] - lk(a)[1]) > 0.05 || c.face !== a.face;
    body.push(bodyMoved || handsMoved); eyes.push(eyesMoved);
    still.push(!bodyMoved && !handsMoved);
  }
  const holds = runs(still, STD.hold), last = holds.filter((h) => h.from > 0.4 * d);
  const payoff = last.length ? Math.max(...last.map((h) => h.s)) : 0;
  // Moving segments between holds: their lengths give the timing contrast.
  const moves = runs(still.map((x) => !x), 2 / 60).map((x) => x.s);
  const contrast = moves.length > 1 ? r2(Math.max(...moves) / Math.min(...moves)) : 0;
  // The eyes leading the body: at each move after a hold, the frames between the eyes changing and the body starting.
  const leads: number[] = [];
  for (const h of runs(still, 0.15)) {
    const e = Math.round(h.to * 60);
    let bs = -1, es = -1;
    for (let i = e; i < Math.min(n, e + 20); i++) if (body[i]) { bs = i; break; }
    // (the eye movement that leads this one: the latest one to start at or before the body does, ≤ 20 frames back)
    if (bs >= 0) for (let i = bs; i >= Math.max(1, bs - 20); i--) if (eyes[i] && !eyes[i - 1]) { es = i; break; }
    if (bs >= 0) leads.push(es >= 0 ? bs - es : 0);
  }
  // In the air: lifted off the ground (ty, Want up is +) or its body lifted; the hang = the top 10 % of the jump. A move
  // that flies up from under the screen (placed with its ground over the top of its flight, moveLib.ts AIR_TOP) counts
  // as in the air while at least half of him is on screen (a phone's bottom edge ~292 units under his ground, the head
  // 232 over his feet), and its hang is the top 10 % of the way from that edge.
  const fromBelow = Math.min(...W.map((w) => w.ty)) < -200, A = o.a ?? 150, BOTTOM = 292, HEAD = 232;
  const ty0 = Math.max(...W.map((w) => w.ty));
  const hy = W.map((w) => (fromBelow ? w.ty - ty0 + A : Math.max(w.ty, w.lift))), top = Math.max(...hy);
  const air = runs(hy.map((y) => (fromBelow ? y > -(BOTTOM + HEAD / 2) : y > 1)));
  const hang = runs(hy.map((y) => (fromBelow ? y >= top - 0.1 * (top + BOTTOM) : top > 1 && y >= 0.9 * top)));
  let turn = 0, travel = 0;
  for (let i = 1; i < n; i++) {
    turn = Math.max(turn, Math.abs(wrap(W[i].yaw - W[i - 1].yaw)), Math.abs(wrap(W[i].rot - W[i - 1].rot)));
    travel = Math.max(travel, Math.hypot(W[i].tx - W[i - 1].tx, W[i].ty - W[i - 1].ty));
  }
  const faces: string[] = [];
  for (const w of W) if (w.face && w.face !== faces[faces.length - 1]) faces.push(w.face);
  const lookAt = runs(W.map((w, i) => Math.abs(wrap(w.yaw)) < 15 && Math.hypot(lk(w)[0], lk(w)[1]) < 0.8 && !EYES_SHUT.has(w.face) && (fromBelow ? hy[i] > top - 60 : w.ty > -60)));
  const mirror = runs(W.map((w) => {
    const p = pt(w, 0), q = pt(w, 1);
    return !!(w.hands?.[0] || w.at?.[0]) && !!(w.hands?.[1] || w.at?.[1]) && Math.abs(p[0] + q[0]) < 0.06 && Math.abs(p[1] - q[1]) < 0.06;
  }));
  // Nothing moves at all (springs, hands, the whole character, face, eyes): a dead frame.
  const dead = [false];
  for (let i = 1; i < n; i++) {
    const a = S[i - 1], c = S[i];
    const springs = c.every((x, j) => Math.abs(x - a[j]) < (j === 1 ? 0.0005 : 0.03));
    dead.push(springs && !body[i] && !eyes[i]);
  }
  // Bounce: how far each spring swings past where the move asks it to be, once it gets there.
  const past = (j: number, key: 'bend' | 'tilt' | 'sq' | 'lift') => {
    let m = 0;
    for (let i = 1; i < n; i++) {
      const tg = W[i][key] as number, dv = S[i][j] - tg, prev = S[i - 1][j] - (W[i - 1][key] as number);
      if (Math.sign(dv) !== Math.sign(prev) || m > 0) m = Math.max(m, Math.abs(dv));
    }
    return r2(m);
  };
  const bendMax = r2(Math.max(...S.map((x) => Math.abs(x[2]))));
  const lead = leads.length ? Math.round(leads.reduce((a, x) => a + x, 0) / leads.length) : 0;
  const R = {
    move: g, v: o.v ?? 0, length: r2(d), target: o.target ?? null,
    holds, payoff: r2(payoff), air: r2(longest(air)), hang: r2(longest(hang)), height: r2(top),
    turn: r2(turn), travel: r2(travel), faces, lookAtUser: r2(longest(lookAt)), mirrored: r2(longest(mirror)),
    contrast, lead, leads, still: r2(longest(runs(dead))), bendMax,
    bounce: { bend: past(2, 'bend'), tilt: past(3, 'tilt'), sq: past(1, 'sq'), lift: past(0, 'lift') },
  };
  const airborne = R.air > 0.05;
  const checks: [string, string, string, boolean][] = [
    ['length', `${R.length} s`, o.target ? `${o.target} s ±10%` : '—', o.target ? Math.abs(R.length - o.target) <= 0.1 * o.target : true],
    ['key poses held', `${holds.length}`, `≥ 2 of ≥ ${STD.hold} s`, holds.length >= 2],
    ['payoff hold', `${R.payoff} s`, `≥ ${STD.payoff} s`, R.payoff >= STD.payoff],
    ['airtime', airborne ? `${R.air} s` : 'none', `≥ ${STD.air} s`, !airborne || R.air >= STD.air],
    ['hang at the top', airborne ? `${R.hang} s` : '—', `≥ ${STD.hang} s`, !airborne || R.hang >= STD.hang],
    ['turn per frame', `${R.turn}°`, `≤ ${STD.turn}°`, R.turn <= STD.turn],
    ['travel per frame', `${R.travel}`, `≤ ${STD.travel}`, R.travel <= STD.travel],
    ['eyes lead the body', `${R.lead} frames`, `${STD.lead[0]}–${STD.lead[1]} frames`, R.lead >= STD.lead[0] && R.lead <= STD.lead[1]],
    ['timing contrast', `${R.contrast}×`, `≥ ${STD.contrast}×`, R.contrast >= STD.contrast],
    ['face changes', `${faces.length} (${faces.join(', ')})`, `≥ ${STD.faces}`, faces.length >= STD.faces],
    ['looks at the user', `${R.lookAtUser} s`, `≥ ${STD.look} s`, R.lookAtUser >= STD.look],
    ['mirrored arms', `${R.mirrored} s`, `≤ ${STD.mirror} s`, R.mirrored <= STD.mirror],
    ['nothing moves', `${R.still} s`, `≤ ${STD.still} s`, R.still <= STD.still],
    ['bend', `${R.bendMax}`, `< ${STD.bend}`, R.bendMax < STD.bend],
  ];
  return { ...R, checks: checks.map(([name, value, want, ok]) => ({ name, value, want, ok })), pass: checks.filter((c) => c[3]).length, of: checks.length };
}

(window as unknown as Record<string, unknown>).__report = report;
(window as unknown as Record<string, unknown>).__ready = true;
