// Gapless playback of reciters who have one file per ayah (everyayah).
//
// Those files were cut out of one continuous recording. Where the reciter went straight on into the next ayah,
// the cut falls inside the sound: ayah N's file ends mid-voice and ayah N+1's file starts mid-voice. Played with
// two <audio> elements the hand-over was never exact (start-up delay of the second element, a check that only
// ran while the screen was drawn, MP3 padding), so the join was heard as a cut (owner report 2026-12-17:
// Bukhatir, Fares Abbad, Qahtani, Shatri; about half the joins in every surah). Here the files are decoded and
// laid end to end on the Web Audio clock, sample-exact: each file's MP3 padding (digital silence at its very
// start and end) is left out, so the recording runs on as it was recorded. Nothing else is trimmed: a real pause
// between ayat is the reciter's own and stays.
//
// The object looks enough like an <audio> element for the player (currentTime / duration of the ayah's own
// file, paused, play(), pause(), events play / playing / pause / waiting / timeupdate / ended / error), plus
// `ayah` (the ayah heard now) and the event `ayah` when it moves on by itself.

type Decoded = { buf: AudioBuffer; lead: number; tail: number; url: string };
type Seg = { a: number; node: AudioBufferSourceNode; at: number; off: number; end: number; d: Decoded };

/** Samples quieter than this are MP3 padding (true digital silence), never room sound. */
const PAD = 1 / 32768 * 2;
/** Schedule the next ayah this long before the current one ends. */
const AHEAD = 4;

function padding(buf: AudioBuffer): { lead: number; tail: number } {
  const chans = Array.from({ length: buf.numberOfChannels }, (_, i) => buf.getChannelData(i));
  const loud = (i: number) => chans.some((c) => Math.abs(c[i]) > PAD);
  const n = buf.length;
  const max = Math.min(n, Math.round(buf.sampleRate * 0.25)); // padding is never longer than this
  let s = 0;
  while (s < max && !loud(s)) s++;
  let e = n;
  while (e > n - max && e > s && !loud(e - 1)) e--;
  if (s >= e) return { lead: 0, tail: buf.duration };
  return { lead: s / buf.sampleRate, tail: e / buf.sampleRate };
}

export class AyahChain extends EventTarget {
  /** The file of an ayah (a playable URL), and what follows ayah a: the next ayah of the chain or null (stop there). */
  constructor(private urlOf: (a: number) => Promise<string>, private nextOf: (a: number) => number | null) { super(); }

  private ctx: AudioContext | null = null;
  private out: GainNode | null = null;
  private files = new Map<number, Promise<Decoded>>();
  private segs: Seg[] = [];
  private timer = 0;
  private gen = 0;
  private stalled = false;
  /** Where playback stands while paused: the ayah and the time in its file. */
  private at = { a: 0, t: 0 };
  private dur = NaN;
  ayah = 0;
  paused = true;
  readonly playbackRate = 1;
  readonly readyState = 4;
  src = '';

  private audio(): AudioContext {
    if (!this.ctx) {
      const C = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new C({ latencyHint: 'playback' });
      this.out = this.ctx.createGain();
      this.out.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private fire(type: string) { this.dispatchEvent(new Event(type)); }

  private file(a: number): Promise<Decoded> {
    let p = this.files.get(a);
    if (!p) {
      p = (async () => {
        const url = await this.urlOf(a);
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const buf = await this.audio().decodeAudioData(await res.arrayBuffer());
        return { buf, url, ...padding(buf) };
      })();
      p.catch(() => this.files.delete(a));
      this.files.set(a, p);
      // Keep only the ayat around the one playing.
      for (const k of this.files.keys()) if (k < a - 1 || k > a + 2) this.files.delete(k);
    }
    return p;
  }

  /** Get ready to play ayah a from time t of its file (seconds); playback starts with play(). */
  async load(a: number, t = 0): Promise<void> {
    this.halt();
    const g = ++this.gen;
    this.ayah = a;
    this.at = { a, t };
    const d = await this.file(a);
    if (g !== this.gen) return;
    this.dur = d.buf.duration;
    this.src = d.url;
    void this.file(a + 1).catch(() => {});
    this.fire('durationchange');
  }

  get duration() { return this.dur; }

  get currentTime(): number {
    const s = this.current();
    if (!s || !this.ctx) return this.at.t;
    return Math.min(s.d.buf.duration, Math.max(0, s.off + (this.ctx.currentTime - s.at)));
  }

  set currentTime(t: number) {
    const was = !this.paused;
    const a = this.ayah;
    this.halt();
    this.at = { a, t: Math.max(0, t) };
    if (was) void this.play();
    this.fire('seeked');
  }

  private current(): Seg | null {
    if (!this.ctx || !this.segs.length) return null;
    const now = this.ctx.currentTime;
    let s = this.segs[0];
    for (const x of this.segs) if (x.at <= now) s = x;
    return s;
  }

  async play(): Promise<void> {
    if (!this.paused && this.segs.length) return;
    const ctx = this.audio();
    const g = ++this.gen;
    this.paused = false;
    this.fire('play');
    if (ctx.state !== 'running') await ctx.resume().catch(() => {});
    let d: Decoded;
    try { d = await this.file(this.at.a); } catch (e) {
      if (g === this.gen) { this.paused = true; this.fire('error'); this.fire('pause'); }
      throw e;
    }
    if (g !== this.gen) return;
    const off = Math.min(Math.max(this.at.t, d.lead), d.tail);
    this.segs = [];
    this.add(this.at.a, d, ctx.currentTime + 0.03, off);
    this.dur = d.buf.duration;
    this.src = d.url;
    this.fire('playing');
    clearInterval(this.timer);
    this.timer = window.setInterval(() => this.pump(), 150);
    this.pump();
  }

  pause() {
    if (this.paused) return;
    const s = this.current();
    this.at = s ? { a: s.a, t: this.currentTime } : this.at;
    this.halt();
    this.fire('pause');
  }

  /** Stop and forget everything (another reciter or surah). */
  reset() {
    this.halt();
    this.files.clear();
    this.ayah = 0;
    this.dur = NaN;
    this.src = '';
  }

  private halt() {
    this.gen++;
    clearInterval(this.timer);
    this.timer = 0;
    for (const s of this.segs) { try { s.node.onended = null; s.node.stop(); s.node.disconnect(); } catch { /* already stopped */ } }
    this.segs = [];
    this.paused = true;
    this.stalled = false;
  }

  private add(a: number, d: Decoded, at: number, off: number) {
    const ctx = this.ctx!;
    const node = ctx.createBufferSource();
    node.buffer = d.buf;
    node.connect(this.out!);
    const len = Math.max(0, d.tail - off);
    node.start(at, off, len);
    this.segs.push({ a, node, at, off, end: at + len, d });
  }

  /** Moves the chain on: notes the ayah heard now, lays the next file straight after the last one, ends. */
  private pump() {
    if (this.paused || !this.ctx || !this.segs.length) return;
    const now = this.ctx.currentTime;
    const s = this.current()!;
    if (s.a !== this.ayah) {
      this.ayah = s.a;
      this.dur = s.d.buf.duration;
      this.src = s.d.url;
      this.fire('ayah');
      this.fire('durationchange');
    }
    // Drop the files already played.
    while (this.segs.length > 1 && this.segs[1].at <= now) this.segs.shift()!.node.disconnect();
    const last = this.segs[this.segs.length - 1];
    const next = last.end - now < AHEAD ? this.nextOf(last.a) : null;
    if (next !== null && last.end - now < AHEAD) {
      const g = this.gen;
      const p = this.file(next);
      void p.then((d) => {
        if (g !== this.gen || this.segs[this.segs.length - 1] !== last) return;
        const t = this.ctx!.currentTime;
        if (last.end > t + 0.01) {
          this.add(next, d, last.end, d.lead); // sample-exact: straight on where the last file's sound ends
        } else {
          // Too late (a slow download): go on as soon as it is here.
          this.add(next, d, t + 0.03, d.lead);
          if (this.stalled) { this.stalled = false; this.fire('playing'); }
        }
        void this.file(next + 1).catch(() => {});
      }, () => { if (g === this.gen && now >= last.end) { this.halt(); this.fire('error'); this.fire('pause'); } });
      if (now >= last.end && !this.stalled) { this.stalled = true; this.fire('waiting'); }
    } else if (next === null && now >= last.end) {
      this.at = { a: last.a, t: last.d.tail };
      this.halt();
      this.fire('pause');
      this.fire('ended');
      return;
    }
    this.fire('timeupdate');
  }
}
