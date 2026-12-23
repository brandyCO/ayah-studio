// Recite's cloud follow cuts the page's own recording into parts for the server (owner 22 Dec: "reciting to no one").
// The parts follow on from each other: no stretch of voice is ever left out (a quiet room or a noisy one), only quiet
// before the voice starts again is trimmed. A part ends at a short pause once it holds some voice, or at its longest at
// the quietest moment of its last second. Each 20 ms frame's level is fed in; frames are counted from the first.
// `exact` (the server holds back a word cut at a part's end and reads it again with the next part): a long breath is
// cut at its longest, right where the voice is, so no word waits for a quiet moment before it is sent (owner 22 Dec:
// "takes a long time to check what I'm saying").
// Owner 22 Dec ("one missed word made many words red"): in a noisy room the old cutter dropped whole phrases whose
// level stayed close to the noise, and the words after them read as ayat jumped over.

export const FRAME_MS = 20;
const RING = 6000; // 120 s of frames, as the recording itself
const END_Q = 15; // 0.3 s of quiet ends a part…
const MIN_V = 10; // …once it holds 0.2 s of voice
const LEAD = 30; // quiet kept before the voice (0.6 s: a soft letter that starts a word, بم, stays in)
const DROP_Q = 90; // a click followed by 1.8 s of quiet is let go

export interface Part { from: number; to: number; pause: boolean }

export class Cutter {
  private f = 0;
  private floor = -50;
  private start = 0;
  private quietN = 0;
  private voiceN = 0;
  /** the last part was cut at its longest, mid-voice: the pause that follows still has to be told (else a word the
   *  server holds back waits for the voice to start again, owner 23 Dec: seconds late after a long pause) */
  private open = false;
  private readonly lv = new Float32Array(RING);
  private readonly vo = new Uint8Array(RING);
  /** `max`: a part's longest, in frames; `exact`: cut there, not at the quietest moment of its last second. */
  constructor(private max = 150, private exact = false) {}
  /** Changes the longest part and how it is cut (an older server that holds no word back: 3 s, at a quiet moment). */
  mode(max: number, exact: boolean) { this.max = max; this.exact = exact; }
  /** Frames fed so far. */
  get frames() { return this.f; }
  /** A part with voice in it is being cut now (the reciter has not paused yet). */
  get speaking() { return this.voiceN > 0; }
  /** One frame's level (dBFS). Returns a part (frames [from, to)) when one ends here; `pause`: it ended at a pause. */
  push(db: number): Part | null {
    const f = this.f++;
    this.floor = db < this.floor ? db : this.floor + 0.02;
    const voice = db > this.floor + 9;
    this.lv[f % RING] = db; this.vo[f % RING] = voice ? 1 : 0;
    if (!this.voiceN) {
      // nothing said in this part yet: its start follows the quiet, a little behind
      if (voice) { this.voiceN = 1; this.quietN = 0; return null; }
      // the voice stopped right after a part cut at its longest: a short quiet part says it paused
      if (this.open && ++this.quietN >= END_Q) return this.cut(f + 1 - 8, 0, true);
      if (!this.open) this.start = Math.max(this.start, f + 1 - LEAD);
      return null;
    }
    if (voice) { this.voiceN++; this.quietN = 0; } else this.quietN++;
    if (this.quietN >= END_Q) {
      if (this.voiceN >= MIN_V || this.open) return this.cut(f + 1 - 8, 0, true);
      if (this.quietN >= DROP_Q) { this.voiceN = 0; this.start = f + 1 - LEAD; }
      return null;
    }
    if (f + 1 - this.start >= this.max) {
      if (this.exact) return this.cut(f + 1, 0, false);
      // a long breath: cut at the quietest moment of its last second (never in the part's first half)
      let q = f;
      for (let i = f - 1; i >= Math.max(f - 50, this.start + (this.max >> 1)); i--) if (this.lv[i % RING] < this.lv[q % RING]) q = i;
      let after = 0;
      for (let i = q + 1; i <= f; i++) after += this.vo[i % RING];
      return this.cut(q, after, false);
    }
    return null;
  }
  /** Frames with voice between two frames (only the last 120 s are known). */
  voiced(f0: number, f1: number): number {
    let n = 0;
    for (let i = Math.max(0, Math.floor(f0), this.f - RING); i < Math.min(this.f, Math.ceil(f1)); i++) n += this.vo[i % RING];
    return n;
  }
  private cut(end: number, voiceAfter: number, pause: boolean): Part {
    const r = { from: this.start, to: end, pause };
    this.start = end; this.voiceN = voiceAfter; this.quietN = 0; this.open = !pause;
    return r;
  }
}
