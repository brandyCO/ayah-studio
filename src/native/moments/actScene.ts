// A ground move on its own (groundMoves.ts), for looking at the moves before they go into their moments (owner
// 2026-12-23: "I want to see these stuff"): the user's own character standing on a calm night-blue stage with the move's
// name over it, playing the move once. Played by the phone (the Stage draws the character in front of the scene). Only
// the checks open it (appCheck.ts `moment:act-*`); the moments that use the moves play them where their character stands.
import { GROUND, GROUND_MS, type GroundName } from '../../ui/groundMoves';
import { Scene, argb, momentsNative, play, ready, want, type MomentEvent, type Played } from '../moment';
import * as stage from '../stage';
import { stageActor } from '../stageActor';
import { FONT, text } from './draw';

/** What each move is called, and the moment it is made for (shown over it). */
const NAMES: Record<GroundName, [string, string]> = {
  twirl: ['Spin and ta-da', 'end of a lesson'], backflip: ['Backflip', 'a flawless lesson'], boing: ['Boing boing', 'the flame lit today'],
  shakeoff: ['Shake it off', 'after a mistake'], stretch: ['Stretch and yawn', 'a quiet moment on the path'],
  closer: ['Look closer', 'a gift arrives'], drumroll: ['Drumroll', 'before a chest opens'], joy: ['Jump for joy', 'a gift opened'],
  wobble: ['Whoa, wobble', 'a big reward lands'], trophy: ['Trophy lift', 'a league win'],
};

export async function playAct(v: number): Promise<void> {
  if (!momentsNative() || !stage.stageOn()) return;
  const name = GROUND[((v % GROUND.length) + GROUND.length) % GROUND.length], mv = v >= GROUND.length ? 1 : 0;
  const W = innerWidth, H = innerHeight, aw = Math.min(W * 0.56, 250), u = aw / 200, ground = Math.round(H * 0.7);
  const rect = { x: Math.round(W / 2 - aw / 2), y: Math.round(ground - 250 * u), w: Math.round(aw), h: Math.round(262 * u) };
  const sc = Math.min(3, window.devicePixelRatio || 1);
  const [title, sub] = NAMES[name];
  const t1 = text(title, `900 30px ${FONT}`, '#FFFFFF', W - 40, 0, false, 1.15), t2 = text(`for ${sub}`, `700 17px ${FONT}`, '#B9C7E6', W - 40, 0, false, 1.2);
  const p1 = want(t1.key, () => t1.draw(sc), { pri: 2 }), p2 = want(t2.key, () => t2.draw(sc), { pri: 2 });
  const me = stageActor('cel-actor act-actor', undefined, aw);
  if (!me) return;
  const s = new Scene(W, H);
  s.layer({ k: 1, c: argb('#16233A', 1), x: 0, y: 0, w: W, h: H });
  s.layer({ k: 3, st: [[0, argb('#3B5A8F', 0.55)], [1, argb('#3B5A8F', 0)]], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: W / 2 - aw, y: ground - aw * 0.9, w: aw * 2, h: aw * 1.3 });
  s.layer({ i: p1, x: W / 2 - t1.w / 2, y: H * 0.14, w: t1.w, h: t1.h });
  s.layer({ i: p2, x: W / 2 - t2.w / 2, y: H * 0.14 + t1.h + 6, w: t2.w, h: t2.h });
  const end = GROUND_MS[name] + 500;
  s.cue('in', () => { s.ev(end, 'end'); });
  s.data.start = 'in';
  let played: Played | null = null, closed = false, done!: () => void;
  const gone = new Promise<void>((r) => { done = r; });
  const close = (t: number) => { if (closed) return; closed = true; me.hide(0, t); void (played?.end(t) ?? Promise.resolve()).then(() => done()); };
  const on = (e: MomentEvent) => { if (e.n === 'end') close(200); };
  await Promise.all([ready([p1, p2], 700), me.ready.catch(() => {}), me.warmMove(name, 0, 0, true, mv).catch(() => {})]);
  try { played = await play(s, on); } catch { me.hide(0, 0); return; }
  me.place(rect, 0, true, true);
  await me.move(name, 0, 0, mv);
  setTimeout(() => close(200), end + 800);
  return gone;
}
