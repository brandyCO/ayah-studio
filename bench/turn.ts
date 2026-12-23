// The turnaround bench: the page's bendy stage (bench/stage.ts) with two test moves, so a character can be shown at
// any angle as the app draws it turned (figure.ts `turn` pictures + the rubber arms carried round): `turn` holds
// `a` degrees (0 facing the viewer, 90 facing right), breathing; `spin` turns once round over its length, slowly
// in and out like a figure on a turntable. Same URL as stage.html: `?plan=[[s, who, {"g":"turn","a":90,"ms":99999}]]`.
import { MOVES } from '../src/ui/stageMoves';
import { GESTURES } from '../src/ui/bendy';
MOVES.turn = (t, d, R, T, _k, o = {}) => { const w = GESTURES.idle(T, d, R, T); w.yaw = o.a ?? 0; return w; };
MOVES.spin = (t, d, R, T, _k, o = {}) => {
  const w = GESTURES.idle(T, d, R, T), x = Math.min(1, Math.max(0, t / d));
  w.yaw = (o.a ?? 0) + 360 * (x < 0.5 ? 2 * x * x : 1 - 2 * (1 - x) * (1 - x)) * ((o.v ?? 0) % 2 ? -1 : 1);
  return w;
};
await import('./stage');
