// Recite mode (owner 2026-12-14, spec "Monaya Recite mode spec"; phase 1: the phone's own recogniser). The reader recites
// aloud from anywhere on the page; the app finds the place from the voice, follows word by word (src/engine/follow.ts),
// and notes three kinds of mistake: a different word, a missed word, an extra word. A mistake is only shown once its
// ayah has ended (the recitation is never interrupted). The Quran text is only read here, never changed (rule 1).
//
// One result per mistake, the same shape for the phone and the cloud harakat model (agreed with the harakat thread):
// { s, a, w, type, expect, heard, conf, src, at } (w: 1-based display word of the ayah).
import { follow, followWords, letterForms, lev, likeness, type FollowWord } from '../engine/follow';

/** A word of the pages being recited, in reading order. `ps`: its glyph positions on the page (QDC word positions; a
 *  display word drawn as two glyphs has two). `i`: display-word index in the ayah (0-based). `end`: the ayah's last word. */
export interface RWord { s: number; a: number; i: number; ps: number[]; page: number; text: string; end: boolean }
/** One int per glyph word, as the phone keys its words (surah, ayah, word position). */
export const wkey = (s: number, a: number, p: number) => s * 1_000_000 + a * 1000 + p;

export type MistakeType = 'skip' | 'wrong' | 'extra' | 'unclear' | 'haraka' | 'madd' | 'madd+' | 'shadda' | 'shadda+' | 'letter' | 'tajweed' | 'again';
export interface Mistake {
  s: number; a: number; w: number; type: MistakeType; expect: string; heard: string | null; conf: number; src: 'phone' | 'cloud';
  /** [startMs, endMs] in the session's own recording, when it keeps one */
  at: [number, number] | null;
  /** another ayah the words said belong to ("s:a"): the similar-ayah mix-up */
  mix?: string;
  /** a soft 'again' (not sure enough to show red): what it would have been */
  was?: MistakeType;
  /** the cloud: which letter of the word (0-based, letters only), and the tajweed rule broken */
  letter?: number; rule?: string; long?: boolean;
  /** several words of the ayah at once (their `w`s): words the voice passed over when it jumped ahead */
  span?: number[];
}
/** Types shown as mistakes ('unclear' and the cloud's 'again' never are). */
export const SHOWN: ReadonlySet<MistakeType> = new Set<MistakeType>(['skip', 'wrong', 'extra', 'haraka', 'madd', 'madd+', 'shadda', 'shadda+', 'letter', 'tajweed']);

/** What a press on "Was this right?" says about one mistake (handed to the harakat thread's feedback path). */
export type Verdict = 'good' | 'not';

export interface ReciteStats { ayat: number; words: number; mistakes: number; accuracy: number; ms: number }

/** How strict the listening is (the same three words as the harakat server's `level`). Kids are always 'beginner'. */
export type Level = 'beginner' | 'standard' | 'hafiz';
/** Trust first (owner 2026-12-14): a mistake shows in red only when the phone is this sure of it; less sure (down to
 *  SOFT) it is a soft "say that again", never red. Beginner: only clear misses and clearly different words. */
export const SURE: Record<Level, number> = { beginner: 0.85, standard: 0.7, hafiz: 0.55 };
const SOFT = 0.5;
/** More mistakes than this in one ayah: no stack of cards, "Let's go slower" (listen, then repeat that ayah). */
export const SLOWER = 3;

/** heard words after the place that must match elsewhere, in order, before the place moves there (skipped ayat) */
const JUMP_WORDS = 3;
const LEAD_JUNK = 6; // unclear words before the first ones found that may be left out (أعوذ بالله من الشيطان الرجيم: 5)
const NEED_START = 3; // words that must be heard in order before the place counts as found (two common words are on too
// many pages: an ayah recited from another page locked onto them here instead of being found in the whole Quran)

/** What the session may know of the Quran beyond the words recited. `inQuran`: whether a heard word (its letters) is a
 *  word of the Quran at all: a reciter's wrong word nearly always is (another passage's wording), a recogniser's slip
 *  often is not, so a word that is not stays a soft "say that again". `similar`: the words (letters) of the ayat like
 *  this one, by "s:a" ref: a word said from one of them is the classic mix-up, shown with surety. */
export interface Know { inQuran?: (letters: string) => boolean; similar?: (s: number, a: number) => Map<string, Set<string>> | undefined }

/**
 * One recitation. Fed the recogniser's text (`hear`, each partial and final of an utterance); keeps where the reciter is,
 * the words said and the mistakes, and hands over each ayah's mistakes once that ayah has ended (`take`).
 */
/** A stretch the voice went past: words `from`..`to`-1. Where the voice carried on: after `lead` of the `of` words of the
 *  current utterance, or, when `carry` > 0, at the first of the last `carry` words heard in the breaths before it. */
export interface Jump { from: number; to: number; lead: number; of: number; carry: number }

/** Whether the words the voice went past were really left out (owner 22 Dec: in a noisy room words said were marked as
 *  passed over, "one missed word made many words red"): only when too little voice was heard where they would have been
 *  said, at a pace faster than anyone recites (~33 letters a second). `voicedMs`: voice heard between the word before
 *  and the place the voice carried on (null when the recording is not the app's: then the time between them). */
export function surelySkipped(words: RWord[], j: Jump, said: Set<number>, voicedMs: number | null, elapsedMs: number): boolean {
  let letters = 0;
  for (let k = j.from; k < j.to; k++) if (!said.has(k)) letters += letterForms(words[k].text)[0].length;
  return (voicedMs ?? elapsedMs) < 300 + 30 * letters;
}

export class ReciteSession {
  readonly fw: FollowWord[];
  /** where the reciter is (index into `words`), -1 until the place is found */
  cursor = -1;
  private base = -1;
  readonly said = new Set<number>();
  /** committed mistakes by word index (extra words: by the index they came before, kept apart) */
  readonly bad = new Map<number, Mistake>();
  readonly extras: { at: number; m: Mistake }[] = [];
  // this utterance so far (replaced at every partial, committed at its final)
  private pSaid = new Set<number>(); private pBad = new Map<number, Mistake>(); private pExtra: { at: number; m: Mistake }[] = [];
  private released = new Set<string>();
  private ready: Mistake[][] = [];
  /** when each word was first heard (ms of the session): the own-voice span of a mistake */
  private heardAt = new Map<number, number>();
  private lastAt = 0;
  private first = -1;
  private t0 = 0; private tEnd = 0;
  private quiet = 0;

  /** every mistake handed over so far, as judged (shown or soft) */
  readonly judged: Mistake[] = [];
  /** heard words of this utterance a jump has already used (the rest is followed from the jump's place) */
  private cut = 0;
  /** the furthest this utterance has gone (a recogniser's later guess never pulls the lens back) */
  private pCursor = -1;
  private jumps: Jump[] = [];
  /** Utterances are the joined parts of a breath heard by the server (cloud follow), not a recogniser's breaths. */
  joined = false;
  /** the last breath that left words unmatched: its words, where it began and the words it counted as said there */
  private carry: string[] = [];
  private carryFrom = 0;
  private carryHad: number[] = [];
  /** words heard after the place that match nothing in the pages held: maybe another page (the caller looks) */
  lost: string | null = null;

  /** `judges`: the phone's own verdicts become mistakes (false in Recite mode: the cloud decides them, owner 17 Dec; then
   *  only skipped stretches the voice jumped over are the phone's, see takeJumps). */
  constructor(readonly words: RWord[], private hint: number, public level: Level = 'standard', private know: Know = {}, private judges = true) {
    this.fw = followWords(words.map((w, k) => ({ key: String(k), text: w.text })));
    // followWords leaves out words without letters (none in the Quran text, but keep the indexes honest)
    if (this.fw.length !== words.length) throw new Error('recite: words without letters');
  }

  /** The place is found, the cursor in reading order (provisional while an utterance goes on). */
  get found() { return this.cursor >= 0; }
  /** Words said so far, this utterance included. */
  saidNow(): Set<number> { return new Set([...this.said, ...this.pSaid]); }
  /** Word indexes with a mistake, this utterance included (extra words not: they have no word of their own). */
  badNow(): Map<number, Mistake> { return new Map([...this.bad, ...this.pBad]); }
  /** Extra words, this utterance included. */
  extrasNow(): { at: number; m: Mistake }[] { return [...this.extras, ...this.pExtra]; }

  /** The recogniser's text of the current utterance; `final` at its end. `ms`: time in the session. Returns whether
   *  anything changed. */
  hear(text: string, final: boolean, ms: number): boolean {
    if (!this.t0) this.t0 = ms || 1;
    this.tEnd = ms;
    const hw = text.split(/\s+/).filter((x) => letterForms(x)[0].length > 0);
    let own = hw.slice(this.cut);
    if (this.base < 0) {
      const [k, d] = this.place(own);
      if (k < 0) return false;
      this.base = k; this.cut += d; own = own.slice(d);
      if (this.first < 0) this.first = k;
    }
    const before = this.sig();
    let r = follow(this.fw, this.base, own.join(' '));
    // The reciter carried on somewhere the next few words do not reach (ayat skipped, or gone back further than a
    // breath): the words heard after the last match are looked for in the pages held; found, what came before is
    // kept, the stretch passed over is noted, and the rest is followed from there (owner 22 Dec: skipping ayat made
    // the highlight stop, "as if I'm reciting to no one").
    // The words just before the ones found that fit just before that place belong there too: a word of the new place
    // matched loosely near the old one (بيض for بيضاء), or a short breath that matched nothing (a short ayah said after
    // the ones passed over, `carry`). They are said where they belong and never marked as passed over.
    this.lost = null;
    const tail = own.slice(r.used);
    let jumped = false;
    if (tail.length >= JUMP_WORDS && tail.join('').length >= 8) {
      let k = this.jumpTo(tail.join(' '), r.cursor);
      let viaCarry = false;
      if (k < 0 && this.carry.length && !this.carryHad.length) {
        // the last breath matched nothing anywhere: its words lead these ones (forward only)
        const kc = this.jumpTo([...this.carry, ...tail].join(' '), r.cursor);
        if (kc > this.cursor) { k = kc; viaCarry = true; }
      }
      if (k >= 0) {
        const pre = own.slice(0, r.used), back = viaCarry ? [] : [...this.carry, ...pre];
        let m = 0;
        for (; m < back.length && m < 8; m++) {
          const j = k - 1 - m, inPre = m < pre.length, floor = inPre ? this.base : this.carryFrom;
          if (j < Math.max(0, floor) || (this.said.has(j) && !this.carryHad.includes(j))) break;
          if (likeness(this.fw[j].forms, letterForms(back[back.length - 1 - m])[0]) < 0.75) break;
        }
        // words heard in pieces (ول + قد) or run together are matched letter by letter: [words of the page, words heard]
        let mW = m, nH = m;
        if (m < back.length) {
          const fit = this.backFit(k, back, (h) => (h >= back.length - pre.length ? this.base : this.carryFrom));
          if (fit[0] > m) [mW, nH] = fit;
        }
        const mPre = Math.min(nH, pre.length), mCarry = nH - mPre;
        // of the words of the page before the place, those the breaths before this one said (by their letters' share)
        let mWc = 0;
        if (mCarry && !mPre) mWc = mW;
        else if (mCarry) {
          const len = (ws: string[]) => ws.reduce((t, w) => t + letterForms(w)[0].length, 0);
          const lc = len(back.slice(back.length - nH, back.length - mPre)), lt = len(back.slice(back.length - nH));
          let acc = 0, all = 0;
          for (let x = k - mW; x < k; x++) all += this.fw[x].forms[0].length;
          for (let x = k - mW; x < k && acc + this.fw[x].forms[0].length / 2 <= (all * lc) / Math.max(1, lt); x++) { acc += this.fw[x].forms[0].length; mWc++; }
        }
        if (mPre) { this.pCursor = -1; r = follow(this.fw, this.base, pre.slice(0, pre.length - mPre).join(' ')); } // the old place without them
        this.partial(r, pre.slice(0, pre.length - mPre).join(' '), ms);
        this.commit();
        let from = this.cursor;
        if (mCarry || viaCarry) {
          // that breath is followed again at the old place without the words that moved
          const keep = viaCarry ? [] : this.carry.slice(0, this.carry.length - mCarry);
          const rOld = keep.length ? follow(this.fw, this.carryFrom, keep.join(' ')) : null;
          const stay = new Set([...(rOld?.said ?? []), ...(rOld?.unclear ?? [])]);
          for (const x of this.carryHad) if (!stay.has(x)) this.said.delete(x);
          from = Math.min(from, rOld ? Math.max(this.carryFrom, rOld.cursor) : this.carryFrom);
        }
        const at = k - mW, lead = viaCarry ? 0 : this.cut + pre.length - mPre, of = hw.length;
        if (viaCarry) {
          const rc = follow(this.fw, k, this.carry.join(' '));
          for (const x of [...rc.said, ...rc.unclear]) { this.said.add(x); this.bad.delete(x); if (!this.heardAt.has(x)) this.heardAt.set(x, ms); }
          if (at > from) this.skipOver(from, k, lead, of, this.carry.length);
          k = Math.max(k, rc.cursor);
        } else {
          if (at > from) this.skipOver(from, at, Math.max(0, lead), of, mCarry);
          for (let x = at; x < at + mWc; x++) { this.said.add(x); this.bad.delete(x); if (!this.heardAt.has(x)) this.heardAt.set(x, ms); }
          k = at + mWc; // the words of this utterance that moved are followed from here
        }
        this.carry = []; this.carryHad = [];
        this.cut += pre.length - mPre;
        this.base = k; this.pCursor = -1;
        own = [...pre.slice(pre.length - mPre), ...tail];
        r = follow(this.fw, k, own.join(' '));
        jumped = true;
      } else if (tail.length >= JUMP_WORDS + 1) this.lost = [...this.carry, ...tail].join(' ');
    }
    this.partial(r, own.join(' '), ms);
    if (final) {
      // a breath that left words unmatched waits whole for the next one (a matched breath clears it)
      const left = jumped ? 0 : own.length - r.used;
      if (left > 0) {
        // with `joined` utterances a breath that mostly matched keeps its place and only its stray end words wait: one
        // stray word at its end must not unsay the whole breath when a jump is found later
        const tailOnly = this.joined && r.used >= 3 && left <= 2;
        if (!this.carry.length) { this.carryFrom = tailOnly ? r.cursor : this.base; this.carryHad = []; }
        if (!tailOnly) this.carryHad.push(...this.pSaid);
        this.carry = [...this.carry, ...(tailOnly ? own.slice(r.used) : own)].slice(-10);
      } else { this.carry = []; this.carryHad = []; }
      this.commit(); this.base = this.cursor; this.cut = 0; this.pCursor = -1;
    }
    this.release(final ? this.cursor : this.cursor - 3);
    return this.sig() !== before;
  }

  /** This utterance's reading so far (replaced at every partial; words once lit stay lit until its end: a recogniser
   *  often rewrites its earlier guess, which made said words go dark again). */
  private partial(r: ReturnType<typeof follow>, text: string, ms: number) {
    this.pSaid = new Set([...(this.pCursor >= 0 ? this.pSaid : []), ...r.said, ...r.unclear]);
    this.pBad = new Map();
    for (const k of r.wrong) {
      if (this.pSaid.has(k)) continue;
      const heard = this.heardNear(text, k, r);
      this.pBad.set(k, this.weigh(this.mistake(k, 'wrong', heard, wrongConf(this.fw[k], heard))));
    }
    for (const run of runs(r.skipped.filter((k) => !this.pSaid.has(k)))) {
      // missing right where this utterance took up: most often the end of the last breath the recogniser let go of
      // late, not words passed over (benefit of the doubt unless it is a long stretch)
      const atStart = run[0] === this.base;
      const conf = atStart ? (run.length >= 3 ? 0.7 : 0.5) : skipConf(run.map((x) => this.fw[x]));
      for (const k of run) this.pBad.set(k, this.mistake(k, 'skip', null, conf));
    }
    this.pExtra = r.extra.map((x) => ({ at: x.at, m: this.weigh(this.extraMistake(x.at, x.heard)) }));
    // said again after a breath: a word passed over or said wrongly before now counts as said (the reciter fixed it)
    for (const k of r.again) if (this.bad.delete(k) || this.pBad.delete(k)) this.said.add(k);
    for (const k of this.pSaid) if (!this.heardAt.has(k)) this.heardAt.set(k, ms);
    this.pCursor = Math.max(this.pCursor, r.cursor);
    this.cursor = this.pCursor;
    if (this.cursor > this.lastAt) this.lastAt = this.cursor;
  }
  /** The utterance so far becomes the reciter's for good. */
  private commit() {
    for (const k of this.pSaid) { this.said.add(k); this.bad.delete(k); }
    for (const [k, m] of this.pBad) if (!this.said.has(k)) this.bad.set(k, m);
    this.extras.push(...this.pExtra);
    this.pSaid = new Set(); this.pBad = new Map(); this.pExtra = [];
  }
  /** Words passed over by a jump: noted as skipped, sure (the voice went on far ahead of them). */
  /** How many of the page's words just before `k` the end of `heard` (oldest first) recites, letter by letter, so a
   *  word heard in pieces or two run together still count: [words of the page, words heard]. `floorAt(h)`: the first
   *  word heard word `h` may belong to. */
  private backFit(k: number, heard: string[], floorAt: (h: number) => number): [number, number] {
    let best: [number, number] = [0, 0];
    const hl = heard.map((w) => letterForms(w)[0]);
    for (let n = 1; n <= Math.min(heard.length, 12); n++) {
      const hs = hl.slice(heard.length - n).join('');
      if (hs.length < 4) continue;
      let acc = '';
      for (let mW = 1; mW <= 14 && k - mW >= 0; mW++) {
        const j = k - mW;
        if (j < floorAt(heard.length - n) || (this.said.has(j) && !this.carryHad.includes(j))) break;
        acc = this.fw[j].forms[0] + acc;
        if (acc.length > hs.length * 1.4 + 2) break;
        if (acc.length < hs.length * 0.7) continue;
        if (1 - lev(acc, hs) / Math.max(acc.length, hs.length) >= 0.75 && (mW > best[0] || (mW === best[0] && n > best[1]))) best = [mW, n];
      }
    }
    return best;
  }

  private skipOver(from: number, to: number, lead: number, of: number, carry: number) {
    for (let k = from; k < to; k++) if (!this.said.has(k)) this.bad.set(k, this.mistake(k, 'skip', null, 1));
    this.jumps.push({ from, to, lead, of, carry });
  }
  /** Where the words heard carry on in the pages held, away from the place (further than the next few words or a
   *  breath back); -1 when nowhere clearly. Forward is likelier (ayat skipped) than a long way back. */
  private jumpTo(text: string, from: number): number {
    const heard = text.split(/\s+/).map((x) => letterForms(x)[0]).filter((x) => x.length > 0);
    let best = -1, bestScore = -Infinity;
    for (let k = 0; k < this.fw.length; k++) {
      if (k >= from - 1 && k <= from + 4) continue; // the place itself: follow() already looked there
      const w = this.fw[k];
      if (likeness(w.forms, heard[0]) < 0.6 && likeness(w.forms, heard[1]) < 0.6) continue;
      const r = follow(this.fw, k, text);
      if (r.said.length < JUMP_WORDS || r.said[0] > k + 1) continue;
      const back = k < from;
      const score = r.said.length - 1.5 * (r.skipped.length + r.wrong.length) - 0.3 * (r.said[0] - k) - (back ? 1 : 0) - Math.abs(k - from) * 0.001;
      if (score > bestScore) { bestScore = score; best = k; }
    }
    return bestScore >= JUMP_WORDS - 0.5 ? best : -1;
  }
  /** Stretches the voice jumped over since the last look ({from, to}: word indexes, `to` where it carried on). */
  takeJumps(): Jump[] { const j = this.jumps; this.jumps = []; return j; }
  /** A jump the caller found was no jump (the voice was there, its words only not made out): its words are open again
   *  and judged like any other (the ayah's own check decides them). */
  unjump(j: Jump) { for (let k = j.from; k < j.to; k++) if (this.bad.get(k)?.conf === 1 && this.bad.get(k)?.type === 'skip') this.bad.delete(k); }

  /** Ayat whose mistakes are ready to show (each ayah once, in order), taken. */
  take(): Mistake[][] { const r = this.ready; this.ready = []; return r; }
  /** The recitation ends: every ayah still open hands over its mistakes. */
  finish(): Mistake[][] {
    for (const [k, m] of this.pBad) if (!this.said.has(k) && !this.pSaid.has(k)) this.bad.set(k, m);
    for (const k of this.pSaid) this.said.add(k);
    this.extras.push(...this.pExtra);
    this.pSaid = new Set(); this.pBad = new Map(); this.pExtra = []; this.cut = 0; this.pCursor = -1; this.carry = []; this.carryHad = [];
    this.release(this.words.length + 1, this.lastAt);
    return this.take();
  }

  /** A mistake the reader marked "Not a mistake": the word counts as said. */
  forgive(m: Mistake) {
    for (const [k, x] of this.bad) if (x === m || (x.s === m.s && x.a === m.a && x.w === m.w && m.type !== 'extra')) { this.bad.delete(k); this.said.add(k); }
    const e = this.extras.findIndex((x) => x.m === m || (x.m.s === m.s && x.m.a === m.a && x.m.w === m.w && m.type === 'extra'));
    if (e >= 0) this.extras.splice(e, 1);
    const j = this.judged.findIndex((x) => x === m || (x.s === m.s && x.a === m.a && x.w === m.w && x.type === m.type));
    if (j >= 0) this.judged.splice(j, 1);
  }
  /** The reader starts this ayah again (after "say that again" or "Let's go slower"): its words are open again. */
  redo(s: number, a: number) {
    const ks = this.words.flatMap((w, k) => (w.s === s && w.a === a ? [k] : []));
    if (!ks.length) return;
    for (const k of ks) { this.said.delete(k); this.bad.delete(k); this.heardAt.delete(k); }
    for (let i = this.extras.length - 1; i >= 0; i--) if (this.extras[i].m.s === s && this.extras[i].m.a === a) this.extras.splice(i, 1);
    for (let i = this.judged.length - 1; i >= 0; i--) if (this.judged[i].s === s && this.judged[i].a === a) this.judged.splice(i, 1);
    this.released.delete(`${s}:${a}`);
    this.pSaid = new Set(); this.pBad = new Map(); this.pExtra = []; this.cut = 0; this.pCursor = -1; this.carry = []; this.carryHad = [];
    this.base = this.cursor = ks[0];
    this.lastAt = Math.min(this.lastAt, ks[0]);
  }
  /** The words of the next page(s), once the reciter nears the end of those held: indexes stay as they are. */
  extend(more: RWord[]) {
    const fw = followWords(more.map((w, k) => ({ key: String(this.words.length + k), text: w.text })));
    if (fw.length !== more.length) return;
    this.words.push(...more); this.fw.push(...fw);
  }
  /** What was heard since the last final is not the reciter's (the app's own audio played): forgotten. */
  drop() { this.pSaid = new Set(); this.pBad = new Map(); this.pExtra = []; this.cut = 0; this.pCursor = -1; this.carry = []; this.carryHad = []; if (this.base >= 0) this.cursor = this.base; }

  /** The ayat recited to their end ("s:a"), in order. */
  doneAyat(): string[] {
    const out: string[] = [];
    this.words.forEach((w, k) => { if (w.end && k >= this.first && this.first >= 0 && (this.said.has(k) || this.bad.has(k) || k < this.lastAt)) out.push(`${w.s}:${w.a}`); });
    return out;
  }
  stats(): ReciteStats {
    const said = this.said.size, wrong = this.judged.filter((m) => SHOWN.has(m.type) && m.type !== 'extra').length;
    const ayat = new Set<string>();
    for (const k of this.said) { const w = this.words[k]; ayat.add(`${w.s}:${w.a}`); }
    // an ayah counts once its last word was reached
    let done = 0;
    for (const key of ayat) {
      const last = this.words.findIndex((w) => `${w.s}:${w.a}` === key && w.end);
      if (last >= 0 && (this.said.has(last) || this.bad.has(last) || last < this.lastAt)) done++;
    }
    const extra = this.judged.filter((m) => m.type === 'extra').length, mistakes = wrong + extra;
    return { ayat: done, words: said, mistakes, accuracy: said + mistakes ? Math.round((100 * said) / (said + mistakes)) : 0, ms: Math.max(0, this.tEnd - this.t0) };
  }

  // —— inside ——

  private sig() { return `${this.cursor}|${this.said.size + this.pSaid.size}|${this.bad.size + this.pBad.size}|${this.extras.length + this.pExtra.length}`; }

  /** Where in the pages the words heard start, and how many unclear words before them to leave out: a clipped first
   *  word ("م" for بسم), two words run together, or أعوذ بالله said first (23 Dec: with those in front the place was
   *  never found while the voice went on without a pause, and nothing was followed or checked). [-1, 0] while it is not
   *  clear yet. */
  private place(hw: string[]): [number, number] {
    for (let d = 0; d <= LEAD_JUNK && hw.length - d >= NEED_START; d++) {
      const k = this.placeFrom(hw.slice(d).join(' '));
      if (k >= 0) return [k, d];
    }
    return [-1, 0];
  }

  /** The start that explains the words best (said in order from there), nearest the page shown when two read alike (the
   *  text repeats). -1 while it is not clear yet. */
  private placeFrom(text: string): number {
    const heard = text.split(/\s+/).map((x) => letterForms(x)[0]).filter((x) => x.length > 0);
    if (heard.length < NEED_START) return -1;
    let best = -1, bestScore = -Infinity;
    for (let k = 0; k < this.fw.length; k++) {
      const w = this.fw[k];
      if (likeness(w.forms, heard[0]) < 0.6 && (heard.length < 3 || likeness(w.forms, heard[1]) < 0.6)) continue;
      const r = follow(this.fw, k, text);
      if (r.said.length < NEED_START || r.said[0] > k + 1) continue;
      const score = r.said.length - 1.5 * (r.skipped.length + r.wrong.length) - 0.3 * (r.said[0] - k) - Math.abs(k - this.hint) * 0.002;
      if (score > bestScore) { bestScore = score; best = k; }
    }
    return bestScore >= NEED_START - 0.5 ? best : -1;
  }

  private mistake(k: number, type: MistakeType, heard: string | null, conf: number): Mistake {
    const w = this.words[k];
    return { s: w.s, a: w.a, w: w.i + 1, type, expect: w.text, heard, conf, src: 'phone', at: this.span(k) };
  }
  /** A heard word in the text's place or in addition: surer when it is another similar ayah's word (`mix`), only a soft
   *  "again" when it is no word of the Quran at all. */
  private weigh(m: Mistake): Mistake {
    if (!m.heard) return m;
    const h = letterForms(m.heard);
    const sim = this.know.similar?.(m.s, m.a);
    if (sim) for (const [ref, ws] of sim) if (h.some((x) => ws.has(x))) { m.mix = ref; m.conf = Math.min(1, m.conf + 0.2); return m; }
    if (this.know.inQuran && !h.some((x) => this.know.inQuran!(x))) m.conf = Math.min(m.conf, 0.5);
    return m;
  }
  private extraMistake(at: number, heard: string): Mistake {
    // said after an ayah's last word belongs to that ayah
    const next = this.words[at], prev = this.words[at - 1];
    const w = !next || (prev && next.i === 0) ? prev : next;
    const idx = w === prev ? w.i + 2 : w.i + 1;
    const n = letterForms(heard)[0].length;
    return { s: w.s, a: w.a, w: idx, type: 'extra', expect: '', heard, conf: Math.min(0.8, 0.6 + 0.04 * (n - 3)), src: 'phone', at: this.span(Math.min(at, this.words.length - 1)) };
  }
  /** The heard word that stood in word k's place (for the card's "You said"): the recogniser's word between the words
   *  said around it, best effort. */
  private heardNear(text: string, k: number, r: { said: number[] }): string | null {
    const raw = text.split(/\s+/).filter(Boolean);
    const before = r.said.filter((x) => x < k).length;
    return raw[before] ?? null;
  }
  /** Where word k sits in the session's own recording: from the word before it was heard to a little after it. */
  private span(k: number): [number, number] | null {
    let a = 0, b = 0;
    for (let x = k - 1; x >= 0 && x >= k - 4; x--) { const t = this.heardAt.get(x); if (t) { a = t; break; } }
    for (let x = k + 1; x < this.words.length && x <= k + 4; x++) { const t = this.heardAt.get(x); if (t) { b = t; break; } }
    if (!a && !b) return null;
    if (!a) a = b - 1500;
    if (!b) b = a + 1500;
    return [Math.max(0, a - this.t0 - 300), Math.max(0, b - this.t0 + 300)];
  }
  /** Hands over the mistakes of every ayah that ended before word `upto` (`seen`: how far the reciter got at all). */
  private release(upto: number, seen = upto) {
    const lim = Math.min(upto, seen + 1);
    for (let k = 0; k < this.words.length && k < lim; k++) {
      const w = this.words[k];
      if (!w.end) continue;
      const key = `${w.s}:${w.a}`;
      if (this.released.has(key)) continue;
      const first = this.words.findIndex((x) => x.s === w.s && x.a === w.a);
      if (first > this.lastAt) continue; // never reached
      this.released.add(key);
      const ms: Mistake[] = [];
      const judge = (m: Mistake) => {
        if (!SHOWN.has(m.type) || (m.type === 'extra' && this.level === 'beginner')) return;
        if (m.conf >= SURE[this.level]) ms.push(m);
        else if (m.conf >= SOFT) ms.push({ ...m, type: 'again', was: m.type });
      };
      for (let x = first; x <= k; x++) {
        const m = this.bad.get(x) ?? (this.said.has(x) ? undefined : this.pBad.get(x));
        if (m) judge(m);
      }
      for (const e of [...this.extras, ...this.pExtra]) if (e.m.s === w.s && e.m.a === w.a) judge(e.m);
      ms.sort((x, y) => x.w - y.w);
      if (!this.judges) continue; // the cloud decides (Recite mode): nothing of the phone's counts
      this.judged.push(...ms);
      if (ms.length) this.ready.push(ms);
    }
  }
}

// —— how sure the phone is ——

/** Consecutive word indexes, grouped. */
function runs(ks: number[]): number[][] {
  const out: number[][] = [];
  for (const k of [...ks].sort((a, b) => a - b)) {
    const last = out[out.length - 1];
    if (last && last[last.length - 1] === k - 1) last.push(k); else out.push([k]);
  }
  return out;
}
/** A word heard in another's place: surer the less alike they are; a short written word less (recognisers garble
 *  particles). */
function wrongConf(w: FollowWord, heard: string | null): number {
  if (!heard) return 0.5;
  const sim = likeness(w.forms, letterForms(heard)[0]);
  return Math.max(0, Math.min(1, 1 - sim - (w.forms[0].length <= 2 ? 0.15 : 0)));
}
/** Words passed over (follow() only calls two or more in a row skipped): surer for a longer run and longer words;
 *  two particles (يا, من) are often merged or dropped by the recogniser itself. */
function skipConf(run: FollowWord[]): number {
  const letters = run.reduce((n, w) => n + w.forms[0].length, 0);
  if (run.length === 1) return 0.55; // one word alone: a heard word stood for the one beside it
  if (run.length >= 3 && letters >= 8) return 0.92;
  if (letters <= 4) return 0.5;
  return run.length >= 3 ? 0.8 : 0.74;
}

// —— the words of the pages ——

type Seg = [number, number, string];

/** The words of pages `from`..`to` in reading order, with their display words (the bundled text, word-map aware). */
export async function reciteWords(from: number, to: number): Promise<RWord[]> {
  const [{ loadMushaf }, { loadWordMap, surahText }, { displayWords, parseSpans }] = await Promise.all([
    import('./mushaf'), import('./quran'), import('../engine/words')]);
  const mushaf = await loadMushaf();
  const wordMap = await loadWordMap().catch(() => ({} as Record<string, string>));
  const texts = new Map<number, string[][]>();
  const words = async (s: number) => {
    if (!texts.has(s)) texts.set(s, (await surahText(s)).map((x) => displayWords(x)));
    return texts.get(s)!;
  };
  const out: RWord[] = [];
  for (let p = Math.max(1, from); p <= Math.min(604, to); p++) {
    for (const l of mushaf.pages[p - 1].lines) {
      if (l[0] === 'h' || l[0] === 'b') continue;
      for (const seg of l as Seg[]) {
        const [s, a] = seg, ws = (await words(s))[a - 1];
        const spans = parseSpans(wordMap[`${s}:${a}`]);
        let pos = mushaf.segStart.get(seg) ?? 1;
        for (const _g of seg[2].split(' ')) {
          const i = spans ? (spans[pos - 1]?.[0] ?? -1) : pos - 1;
          if (i >= 0 && i < ws.length) {
            const last = out[out.length - 1];
            if (last && last.s === s && last.a === a && last.i === i) last.ps.push(pos); // one word, two glyphs
            else out.push({ s, a, i, ps: [pos], page: p, text: ws[i].replace(/ [٠-٩]+$/, ''), end: i === ws.length - 1 });
          }
          pos++;
        }
      }
    }
  }
  return out.filter((w) => letterForms(w.text)[0].length > 0);
}

// —— what the session knows of the Quran ——

// —— find the place anywhere in the Quran ——

interface QIndex { fw: FollowWord[]; sa: Int32Array; wi: Int16Array; by: Map<string, number[]> }
let qIdxP: Promise<QIndex> | null = null;
/** Every word of the Quran in reading order (display words, as the pages hold them) and where each letter form occurs:
 *  made once, a few surahs a task, while Recite listens. */
export function quranIndex(): Promise<QIndex> {
  qIdxP ??= Promise.all([import('./quran'), import('../engine/words')]).then(async ([{ surahText }, { displayWords }]) => {
    const fw: FollowWord[] = [], sa: number[] = [], wi: number[] = [], by = new Map<string, number[]>();
    let since = 0;
    for (let s = 1; s <= 114; s++) {
      const t = await surahText(s);
      for (let ai = 0; ai < t.length; ai++) {
        const dw = displayWords(t[ai]);
        for (const w of followWords(dw.map((x, i) => ({ key: String(i), text: x })))) {
          const k = fw.length;
          fw.push(w); sa.push(s * 1000 + ai + 1); wi.push(Number(w.key));
          for (const f of w.forms) { const l = by.get(f); if (l) l.push(k); else by.set(f, [k]); }
        }
        since += dw.length;
        if (since > 600) { since = 0; await new Promise((r) => setTimeout(r, 0)); } // a little at a time: the page stays smooth
      }
    }
    return { fw, sa: Int32Array.from(sa), wi: Int16Array.from(wi), by };
  }).catch((e) => { qIdxP = null; throw e; });
  return qIdxP;
}

const FIND_WORDS = 3; // heard words before the whole Quran is searched (two are too often in many places)
/** Where in the Quran the heard text starts (owner 22 Dec: start reciting any ayah, the app turns to its page): the
 *  place that follows it best, only when no other place follows it nearly as well (a phrase found in many ayat waits
 *  for more words). Null while unsure. */
export async function quranFind(text: string): Promise<{ s: number; a: number; i: number } | null> {
  const heard = text.split(/\s+/).map((x) => letterForms(x)[0]).filter((x) => x.length > 0);
  if (heard.length < FIND_WORDS) return null;
  const q = await quranIndex();
  // start from the rarest of the first heard words (exact letters; two heard words may be one written word: يا أيها),
  // stepped back by its place in what was heard
  const keys: { l: number[]; back: number }[] = [];
  for (let j = 0; j < Math.min(5, heard.length); j++) {
    for (const key of [heard[j], heard[j] + (heard[j + 1] ?? '')]) { const l = q.by.get(key); if (l && (key === heard[j] || heard[j + 1])) keys.push({ l, back: j }); }
  }
  keys.sort((x, y) => x.l.length - y.l.length);
  const use = keys.slice(0, keys[1] && keys[1].l.length <= 200 ? 2 : 1); // a second word only when it is rare too
  if (!use.length || use[0].l.length > 800) return null; // only common words so far: wait for a rarer one
  const starts = new Set<number>();
  for (const { l, back } of use) for (const p of l) for (const d of [0, -1, 1]) { const k = p - back + d; if (k >= 0 && k < q.fw.length) starts.add(k); }
  let best = -1, bestScore = -Infinity, second = -Infinity;
  // a cheap look first: at least two of the first heard words are near their place from this start
  const near = (k: number, j: number) => { for (let d = -1; d <= 2; d++) { const w = q.fw[k + j + d]; if (w && w.forms.includes(heard[j])) return true; } return false; };
  for (const k of starts) {
    let hits = 0;
    for (let j = 0; j < Math.min(5, heard.length) && hits < 2; j++) if (near(k, j)) hits++;
    if (hits < 2) continue;
    const r = follow(q.fw, k, text);
    if (r.said.length < FIND_WORDS || r.said[0] > k + 1) continue;
    const score = r.said.length - 1.5 * (r.skipped.length + r.wrong.length) - 0.3 * (r.said[0] - k);
    if (score > bestScore) {
      if (best < 0 || Math.abs(r.said[0] - best) > 3) second = bestScore; // the same place reached from a step off is no rival
      bestScore = score; best = r.said[0];
    } else if (Math.abs(r.said[0] - best) > 3 && score > second) second = score;
  }
  if (best < 0 || bestScore < FIND_WORDS - 0.5 || bestScore - second < 1) return null;
  const sa = q.sa[best];
  return { s: Math.floor(sa / 1000), a: sa % 1000, i: q.wi[best] };
}


let formsP: Promise<Set<string>> | null = null;
/** Every word of the Quran as letters (each of its spellings): ~40 k strings, made once. */
export function quranForms(): Promise<Set<string>> {
  formsP ??= import('./quran').then(async ({ surahText }) => {
    const out = new Set<string>();
    for (let s = 1; s <= 114; s++) for (const t of await surahText(s)) for (const w of t.split(' ')) for (const f of letterForms(w)) if (f) out.add(f);
    return out;
  }).catch((e) => { formsP = null; throw e; });
  return formsP;
}
let simP: Promise<Record<string, string[]>> | null = null;
const simCache = new Map<string, Map<string, Set<string>>>();
/** The similar ayat of every ayah (public/data/similar.json), then each one's words as letters, made when asked. */
export async function similarKnow(): Promise<(s: number, a: number) => Map<string, Set<string>> | undefined> {
  simP ??= fetch(`${import.meta.env.BASE_URL}data/similar.json`).then((r) => (r.ok ? r.json() : {})).catch(() => { simP = null; return {}; });
  const sim = await simP;
  const { surahText } = await import('./quran');
  const texts = new Map<number, string[]>();
  // the texts are fetched ahead for the ayat this session may meet (similarKnow is awaited before the session starts)
  for (const refs of Object.values(sim)) for (const r of refs) { const s = Number(r.split(':')[0]); if (!texts.has(s)) texts.set(s, await surahText(s)); }
  return (s, a) => {
    const key = `${s}:${a}`;
    if (simCache.has(key)) return simCache.get(key);
    const refs = sim[key];
    if (!refs?.length) return undefined;
    const mine = new Set((texts.get(s)?.[a - 1] ?? '').split(' ').flatMap((w) => letterForms(w)));
    const m = new Map<string, Set<string>>();
    for (const r of refs) {
      const [rs, ra] = r.split(':').map(Number);
      // only the words that ayah has and this one lacks tell a mix-up
      m.set(r, new Set((texts.get(rs)?.[ra - 1] ?? '').split(' ').flatMap((w) => letterForms(w)).filter((f) => f && !mine.has(f))));
    }
    simCache.set(key, m);
    return m;
  };
}

// —— history of each word (this device, synced with the rest of localStorage) ——

const HIST = 'reciteHist';
type Hist = Record<string, [number, MistakeType][]>;
const day = () => Math.floor(Date.now() / 86_400_000);
function loadHist(): Hist { try { const v = JSON.parse(localStorage.getItem(HIST) ?? '{}'); return v && typeof v === 'object' ? v as Hist : {}; } catch { return {}; } }
/** Notes the mistakes shown; returns how often each word went wrong in the 7 days before (same order). */
export function noteMistakes(ms: Mistake[]): number[] {
  const h = loadHist(), d = day();
  const counts = ms.map((m) => (h[`${m.s}:${m.a}:${m.w}`] ?? []).filter(([t]) => d - t < 7).length);
  for (const m of ms) {
    const k = `${m.s}:${m.a}:${m.w}`;
    h[k] = [...(h[k] ?? []), [d, m.type] as [number, MistakeType]].slice(-20);
  }
  for (const k of Object.keys(h)) { h[k] = h[k].filter(([t]) => d - t < 90); if (!h[k].length) delete h[k]; }
  try { localStorage.setItem(HIST, JSON.stringify(h)); } catch { /* storage blocked */ }
  return counts;
}

/** The ayah this mistake may have been mixed with: a similar ayah (similar.json) that holds the word said where this
 *  ayah has another, or lacks the word passed over while keeping the words around it. */
export function mixedWith(m: Mistake, mine: string[], others: Record<string, string[]>): string | null {
  const forms = (w: string) => letterForms(w);
  const near = (a: string, b: string) => likeness(forms(a), letterForms(b)[0]) >= 0.8;
  for (const [ref, ws] of Object.entries(others)) {
    if (m.heard && (m.type === 'wrong' || m.type === 'extra')) {
      if (ws.some((w) => near(w, m.heard!)) && !mine.some((w) => near(w, m.heard!))) return ref;
    } else if (m.type === 'skip') {
      const i = m.w - 1, prev = mine[i - 1], next = mine[i + 1];
      if (!ws.some((w) => near(w, mine[i])) && (!prev || ws.some((w) => near(w, prev))) && (!next || ws.some((w) => near(w, next)))) return ref;
    }
  }
  return null;
}

// —— the phone's keys ——

/** Every glyph key of a word (a display word drawn as two glyphs has two). */
export const keysOf = (w: RWord) => w.ps.map((p) => wkey(w.s, w.a, p));
/** The ayah-end marker's glyph (the position after the ayah's last word). */
export const markKey = (w: RWord) => wkey(w.s, w.a, Math.max(...w.ps) + 1);

/** Tajweed tints for the rows being read (owner 2026-12-14: gold for ghunnah / ikhfa', green for the long madds, never
 *  red): the words of these RWords whose letters carry such a rule (public/data/tajweed.json, word index = display word). */
export async function tajweedKeys(words: RWord[]): Promise<{ gold: number[]; green: number[] }> {
  const { surahTajweed } = await import('./quran');
  const GOLD = new Set(['u', 'k', 'f', 'g', 'a', 'i']), GREEN = new Set(['p', 'o', 'x']);
  const bySurah = new Map<number, (string | undefined)[]>();
  const gold: number[] = [], green: number[] = [];
  for (const w of words) {
    if (!bySurah.has(w.s)) bySurah.set(w.s, await surahTajweed(w.s).catch(() => []));
    const e = bySurah.get(w.s)![w.a - 1];
    if (!e) continue;
    let g = false, m = false;
    for (const x of e.split(',')) {
      const r = /^(\d+):\d+-\d+([a-z])$/.exec(x);
      if (!r || Number(r[1]) !== w.i) continue;
      if (GOLD.has(r[2])) g = true; else if (GREEN.has(r[2])) m = true;
    }
    if (g) gold.push(...keysOf(w)); else if (m) green.push(...keysOf(w));
  }
  return { gold, green };
}
