// The turnaround bench on the native mirror (bench/nstage.ts): two test moves played as the phone plays a move, so the
// character is drawn turned exactly as the app draws it (figure.ts `turn` pictures + the rubber arms carried round).
// `turnhold` holds `a` degrees (0 facing the viewer, 90 facing right) for its length; `spin` turns once round, slowly
// in and out like a figure on a turntable (version 1: the other way).
import { MOVES, MOVE_MS, MOVE_VERSIONS } from '../src/ui/stageMoves';
import { GESTURES } from '../src/ui/bendy';
MOVES.turnhold = (t, d, R, T, _k, o = {}) => { const w = GESTURES.idle(T, d, R, T); w.yaw = o.a ?? 0; return w; };
MOVES.spin = (t, d, R, T, _k, o = {}) => {
  const w = GESTURES.idle(T, d, R, T), x = Math.min(1, Math.max(0, t / d));
  w.yaw = 360 * (x < 0.5 ? 2 * x * x : 1 - 2 * (1 - x) * (1 - x)) * ((o.v ?? 0) % 2 ? -1 : 1);
  return w;
};
MOVE_MS.turnhold = 2000; MOVE_MS.spin = Number(new URLSearchParams(location.search).get('spinms') ?? 4000);
MOVE_VERSIONS.turnhold = 1; MOVE_VERSIONS.spin = 2;
await import('./nstage');
