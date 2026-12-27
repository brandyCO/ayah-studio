// Costumes on the phone (owner 2026-12-26, "make them play smoothly inside the app and on slow phones too"): a costume's
// file is read and played by the phone itself (StageSuit.java / Suit.java): each piece drawn once, then only its points
// move with the bones, on the stage over the page. The page keeps the place it leaves empty for it. Web: none here.
import { Stage, stageOn, stageId, type Rect } from './stage';

export interface SuitShown {
  /** Moves it to a new place (CSS px of the page's window). */
  move(rect: Rect): void;
  /** Drawn or not (under a sheet, off screen), kept either way. */
  see(on: boolean): void;
  /** Plays (from the moment shown) or holds its best still moment: on a page of cards only the one in view plays. */
  play(on: boolean): void;
  /** Shown and played from `t0` (s): one made ready unseen (`on: false`) starts the moment its place is laid. */
  start(t0?: number, rect?: Rect): void;
  /** Its own work per frame since the last ask (ms). */
  stat(): Promise<{ frames?: number; avg?: number; worst?: number }>;
  hide(): void;
}

/** Plays the costume file `src` (a .suit under the app's files) in `rect`; null where the phone cannot. */
export async function showSuit(src: string, rect: Rect, o: { paper?: boolean; t0?: number; still?: boolean; clip?: Rect; on?: boolean } = {}): Promise<(SuitShown & { info: { ms: number; parts: number; points: number; seconds: number; opening: number; kb: number; mb: number; steps?: string; pics?: number } }) | null> {
  if (!stageOn()) return null;
  const id = stageId(), dpr = devicePixelRatio || 1;
  try {
    const info = await Stage.suit({ id, src, rect, dpr, paper: !!o.paper, t0: o.t0 ?? 0, still: !!o.still, ...(o.clip ? { clip: o.clip } : {}), ...(o.on === false ? { on: false } : {}) });
    return {
      info,
      move: (r) => void Stage.suitMove({ id, rect: r, dpr }).catch(() => {}),
      see: (on) => void Stage.suitMove({ id, dpr, on }).catch(() => {}),
      play: (on) => void Stage.suitMove({ id, dpr, still: !on }).catch(() => {}),
      start: (t0 = 0, r?: Rect) => void Stage.suitMove({ id, dpr, on: true, t0, ...(r ? { rect: r } : {}) }).catch(() => {}),
      stat: () => Stage.suitStat({ id }).catch(() => ({})),
      hide: () => void Stage.suitHide({ id }).catch(() => {}),
    };
  } catch { return null; }
}
