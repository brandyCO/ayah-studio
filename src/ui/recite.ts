// Recite mode in the reader (owner 2026-12-14, spec "Monaya Recite mode", phase 1: the phone's own recogniser). One
// surface: the reader recites aloud from anywhere on the page; the voice finds the place (src/data/recite.ts), the
// page's words fly into big rows on the phone (MushafRecite.java), a lens follows word by word, said words turn blue.
// Mistakes are judged trust first by the strictness picked (Beginner / Standard / Hafiz): a sure one gets a small
// pulsing dot while the ayah goes on, then, once the ayah has ended, turns red and its card slides up ("Hear it right"
// first); one the phone is not sure of is a soft "Say that again?", never red. More than three in an ayah: "Let's go
// slower" instead of a pile of cards. The app's own sound is never scored (the echo guard). The Quran text is only
// read and drawn, never changed (rule 1); no shaking or bouncing of the Arabic (rule 7).
//
// The end: a Duolingo-style finish (ayat, accuracy, Light; "Fix my N words" sends them to Practice until said right
// three times). Fair rewards: Light 2 an ayah, at most 40 a day; an ayah recited again the same day earns nothing more;
// 5 new ayat count as a lesson (at most 3 a day), 3 light today's flame.
import { ReciteSession, surelySkipped, type Jump, reciteWords, quranForms, quranIndex, quranFind, similarKnow, tajweedKeys, keysOf, markKey, noteMistakes, SHOWN,
  type Level, type Mistake, type ReciteStats, type RWord } from '../data/recite';
import { sendRecite, onReciteTap, argb, solidPaper, nativePagesOn, type ReciteState } from '../native/mushafNative';
import { reciteBar, reciteCard, type ReciteBarModel, type ReciteCardModel } from '../native/reciteBars';
import { rct } from '../i18n/recite';
import { uiRef } from '../i18n';
import { toast } from './dom';
import { hasPlugin } from '../native';
import { mark } from '../usage';
import { letterForms } from '../engine/follow';

export interface ReciteHost {
  /** the pages' window (.mushaf-view) */
  view: HTMLElement;
  page(): number;
  go(p: number): void;
  /** the reader's bars away, the selection cleared, the player paused */
  quiet(): void;
  /** recite mode ended, its history entry gone: the reader is the reader again. `stay`: the address may follow the page
   *  recited to (false when another address ended it). */
  done(stay: boolean): void;
}

/** Recite mode needs the phone's own reader and its recogniser (phase 1: the app on the phone). */
export const reciteAvailable = () => nativePagesOn() && hasPlugin('Speech') && hasPlugin('NativeUi');

const LEVELS: Level[] = ['beginner', 'standard', 'hafiz'];
const store = {
  get level(): Level { try { const v = localStorage.getItem('reciteLevel') as Level; return LEVELS.includes(v) ? v : 'standard'; } catch { return 'standard'; } },
  set level(v: Level) { try { localStorage.setItem('reciteLevel', v); } catch { /* blocked */ } },
  get hide() { try { return localStorage.getItem('reciteHide') === '1'; } catch { return false; } },
  set hide(v: boolean) { try { localStorage.setItem('reciteHide', v ? '1' : '0'); } catch { /* blocked */ } },
  /** the mushaf page (default, owner 22 Dec: "what if I just want to read from the mushaf I have?") or big lines */
  get view(): 'page' | 'rows' { try { return localStorage.getItem('reciteView') === 'rows' ? 'rows' : 'page'; } catch { return 'page'; } },
  set view(v: 'page' | 'rows') { try { localStorage.setItem('reciteView', v); } catch { /* blocked */ } },
};

/** The card's tag per mistake type (the cloud's kinds have their own). */
const TAG: Partial<Record<Mistake['type'], Parameters<typeof rct>[0]>> = {
  skip: 'rc.tSkip', extra: 'rc.tExtra', wrong: 'rc.tWrong', haraka: 'rc.tHaraka', madd: 'rc.tMadd', 'madd+': 'rc.tMaddPlus', shadda: 'rc.tShadda', 'shadda+': 'rc.tShaddaPlus',
  letter: 'rc.tLetter', tajweed: 'rc.tTajweed',
};
const MARK_TYPES = new Set(['skip', 'wrong', 'letter', 'haraka', 'tajweed', 'extra']);
/** an added word is kept apart from a mistake on the word it was said before */
const EXTRA_KEY = 100_000;

/** The n-th letter of a word (letters only, tatweel left out), its marks with it: [before, letter, after]. */
function letterParts(text: string, n: number): [string, string, string] | null {
  const cs = [...text.split('\u00a0')[0]];
  let k = -1, st = -1, en = cs.length;
  for (let i = 0; i < cs.length; i++) {
    if (!/\p{Lo}/u.test(cs[i]) || cs[i] === '\u0640') continue;
    k++;
    if (k === n) st = i; else if (k === n + 1) { en = i; break; }
  }
  return st < 0 ? null : [cs.slice(0, st).join(''), cs.slice(st, en).join(''), cs.slice(en).join('')];
}
let measure: CanvasRenderingContext2D | null = null;
/** The letter's share of the word's width from its right edge ([x0, x1], 0..1), measured once in the Hafs font: the
 *  phone draws that slice of the page's word again in orange (never the text changed, rule 1). */
function letterBand(text: string, n: number): [number, number] | null {
  const parts = letterParts(text, n);
  if (!parts) return null;
  measure ??= document.createElement('canvas').getContext('2d');
  if (!measure) return null;
  measure.font = '40px UthmanicHafs';
  const Z = '\u200d', [pre, l, post] = parts, full = measure.measureText(pre + l + post).width;
  if (!full) return null;
  const a = pre ? measure.measureText(pre + Z).width : 0, b = measure.measureText(pre + l + (post ? Z : '')).width;
  return [Math.max(0, Math.min(1, a / full)), Math.max(0, Math.min(1, b / full))];
}
type Why = 'right' | 'qiraah' | 'noise' | 'cut';
const WHYS: Why[] = ['right', 'qiraah', 'noise', 'cut'];
interface Card {
  kind: 'mistake' | 'again' | 'slower'; ms: Mistake[]; hist: number; more: boolean; verdict?: 'good' | 'not';
  /** "Not a mistake": why (optional, one tap); `ask`: the one-time "help Monaya listen better?" row is up */
  why?: Why; ask?: boolean;
  /** the ayah's recording, cut when the card came up (phase 3); `sent`: queued or dropped once the card left */
  clip?: Promise<{ audio: string; ms: number } | null>; sent?: boolean;
  /** ayat the voice jumped over (one Mistake per ayah, each with its words) */
  jump?: boolean;
}

let running: { stop(finish: boolean): void } | null = null;
/** Ends Recite mode if it is on (another screen opened). */
export const stopRecite = () => running?.stop(false);

export async function startRecite(host: ReciteHost): Promise<void> {
  if (running) return;
  const fl = await import('./follow');
  // Like Tarteel (owner 22 Dec): signed in, the app records the recitation itself and our server follows and judges it;
  // the phone's own recogniser is only a faster glow where it can listen to our recording (and the follow when signed out)
  const signedIn = fl.cloudReady().catch(() => false);
  void signedIn.then((ok) => { if (ok) fl.warmCloud(); }); // the server starts while the mic and page get ready
  const phoneOk = await fl.phoneFollows();
  if (!phoneOk && !(await signedIn)) { toast(rct('rc.noVoice')); return; }
  if (!(await fl.askMic())) { toast(rct('rc.noMic')); return; }
  const [{ loadMeta }] = await Promise.all([import('../data/quran')]);
  const meta = await loadMeta();
  let start = host.page();
  const words: RWord[] = await reciteWords(start, Math.min(604, start + 1));
  if (!words.length) return;
  mark('ev:recite');
  const [{ helpChoice, helpOn, setHelp, queueClip, watchClips }, { kidsOn }] = await Promise.all([import('./harakatClips'), import('../data/kids')]);
  watchClips();
  // phase 2: our harakat server checks each ayah once it ends (signed in, the phone records itself; never for Kids)
  let cloudOn = false, cloudKnown = false;
  const cloudP = signedIn.then((ok) => { cloudOn = ok && !kidsOn(); cloudKnown = true; return cloudOn; });

  let forms: Set<string> | null = null, sim: Awaited<ReturnType<typeof similarKnow>> | null = null;
  void quranForms().then((f) => { forms = f; }).catch(() => {});
  void similarKnow().then((f) => { sim = f; }).catch(() => {});
  const know = { inQuran: (l: string) => !forms || forms.has(l), similar: (s: number, a: number) => sim?.(s, a) };
  let session = new ReciteSession(words, 0, store.level, know, false);
  /** stretches recited before the voice moved far away (another part of the Quran): kept for the end's count */
  const past: ReciteSession[] = [];
  let lastPage = Math.min(604, start + 1), loading = false, alive = true, listening = false, big = false, hide = store.hide, hiddenAll = hide;
  let view = store.view;
  void quranIndex().catch(() => {}); // the whole Quran, a little at a time, to find an ayah recited from another page
  const gold = new Set<number>(), green = new Set<number>();
  const tint = (ws: RWord[]) => void tajweedKeys(ws).then((t) => { t.gold.forEach((k) => gold.add(k)); t.green.forEach((k) => green.add(k)); push(); }).catch(() => {});
  tint(words);

  // —— mistakes ——
  const red = new Map<number, Mistake>(); // glyph key → a shown mistake on that word
  const unseen = new Set<number>(); // keys whose card has not been seen yet (they keep their dot)
  const cards: Card[] = [];
  let shownCard: Card | null = null, shownStep = 0;
  /** cards already looked at: a tap on the pill shows them again once the new ones are read */
  const done: Card[] = [];
  const idxOf = (m: Mistake) => session.words.findIndex((w) => w.s === m.s && w.a === m.a && w.i === m.w - 1);
  /** the word (this stretch first, then the ones before it) */
  const wordOf = (s: number, a: number, i: number) => {
    for (const x of [session, ...past]) { const w = x.words.find((w) => w.s === s && w.a === a && w.i === i); if (w) return w; }
    return null;
  };
  const keysFor = (m: Mistake) => {
    if (m.span) return m.span.flatMap((n) => { const w = wordOf(m.s, m.a, n - 1); return w ? keysOf(w) : []; });
    let w = wordOf(m.s, m.a, m.w - 1);
    if (!w && m.type === 'extra') w = session.words.find((w) => w.s === m.s && w.a === m.a && w.end) ?? null; // after the ayah's last word
    return w ? keysOf(w) : [];
  };
  /** the glyphs a mistake coloured (an added word coloured none: its neighbour's own marks stay) */
  const pageKeys = (m: Mistake) => (m.type === 'extra' ? [] : keysFor(m));
  // The phone's recogniser only follows the place and lights the words (owner 17 Dec: it mishears, so it never decides a
  // mistake); its own verdicts are dropped. The cloud decides every mistake (below).
  function release() { session.take(); }
  const orange = new Map<number, [number, number]>(); // glyph key → the tajweed slip's letter band

  // —— the phone ——
  const dark = () => matchMedia('(prefers-color-scheme: dark)').matches;
  let raf = 0;
  function push() {
    if (raf || !alive) return;
    raf = requestAnimationFrame(() => { raf = 0; if (alive) void sendRecite(state()).catch(() => {}); });
  }
  const nb = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nb-bottom')) || 0;
  let barUp = 0;
  function state(): ReciteState {
    const v = host.view.getBoundingClientRect(), up = nb();
    if (!shownCard && up) barUp = up;
    const glowY = up ? innerHeight - up : -1, bottom = Math.min(v.bottom, up ? innerHeight - up - 26 : v.bottom);
    const said: number[] = [], dots: number[] = [];
    const now = session.saidNow();
    for (const k of now) { const w = session.words[k]; said.push(...keysOf(w)); if (w.end) said.push(markKey(w)); }
    dots.push(...[...unseen].filter((k) => red.has(k) || orange.has(k)));
    const p = host.page(), c = session.cursor > 0 ? session.words[Math.min(session.cursor, session.words.length) - 1] : null;
    const ink = argb(getComputedStyle(host.view).color || (dark() ? '#ede9ff' : '#1a1a1a'));
    return {
      on: true, big, hide, listen: listening,
      x: v.left, y: v.top, w: v.width, h: Math.max(80, bottom - v.top), glowY,
      from: Math.max(start, p - 1), to: Math.min(lastPage, p + 1), lens: c ? keysOf(c)[0] : 0,
      said, bad: [...red.keys()], dots, gold: [...gold], green: [...green], orange: [...orange].flatMap(([k, b]) => [k, b[0], b[1]]),
      colors: { ink, orange: dark() ? '#ffff6b6b' : '#ffd42a2a', back: argb(solidPaper(host.view)), said: dark() ? '#ff7fb2ff' : '#ff2f6fdb', bad: dark() ? '#ffff6b6b' : '#ffd42a2a', gold: dark() ? '#ffffc800' : '#ffc99700', green: dark() ? '#ff7ee05a' : '#ff3f9a00',
        lens: '#339a6bff', glowA: '#ff5b3fbf', glowB: '#ff9a6bff', glowC: '#ffffc800' },
    };
  }

  // —— hearing ——
  let follower: { stop(): void } | null = null;
  let ownUntil = 0, ownOn = false; // the app's own sound and half a second after it: not the reciter
  const echo = () => ownOn || performance.now() < ownUntil;
  // when each word was reached (performance.now()), for the ayah's clip (phase 3)
  const wordAt = new Map<number, number>();
  let reached = 0;
  /** words the voice jumped over ("s:a:i"): marked by the phone, never sent to the cloud as said */
  const jumped = new Set<string>();
  const wk = (w: RWord) => `${w.s}:${w.a}:${w.i}`;
  // cloud follow: where the server heard each word of the last part (its `at`, from the words sent with it)
  /** `u0`: when the utterance this part belongs to began (its parts' words are matched together) */
  let partAt: { t0: number; t1: number; at: Record<string, [number, number]>; base: number; of: ReciteSession; pause: boolean; u0: number; used?: boolean } | null = null;
  // cloud follow: where each word said lies in the page's recording (performance.now() ms, from the server's `at`)
  const spanOf = new Map<number, [number, number]>();
  /** Where the server heard words before Recite knew they were said (the first words, before it is sure of the place;
   *  a long last word, placed only once the next one starts): taken into spanOf when they are said (Marwan 23 Dec: the
   *  ayah checks opened late and closed before the ayah's last word, so a skipped word fell outside them) */
  const seenAt = new Map<number, [number, number]>();
  /** The last breaths heard (cloud): when each began and ended, and how many words it had (where a jump found through
   *  them carried on) */
  const utts: { u0: number; t1: number; n: number }[] = [];
  /** A word's start / end in the recording: the server's, else between the nearest words it placed (by word count). */
  /** Where the server placed word k in the recording (an ayah's check, else a live part); never a guess */
  const ownSpan = (k: number) => spanOf.get(k) ?? seenAt.get(k);
  /** The nearest of the 3 words from k on (step 1) or back (step -1) that the server placed */
  const placedNear = (k: number, step: 1 | -1) => { for (let j = 0; j < 3; j++) { const x = ownSpan(k + step * j); if (x) return x; } return undefined; };
  const edgeOf = (k: number, end: boolean): number | undefined => {
    const x = spanOf.get(k);
    if (x) return x[end ? 1 : 0];
    let a = k - 1, b = k + 1;
    while (a >= 0 && k - a <= 40 && !spanOf.has(a)) a--;
    while (b < session.words.length && b - k <= 40 && !spanOf.has(b)) b++;
    const xa = spanOf.get(a), xb = spanOf.get(b);
    if (xa && xb && xb[0] >= xa[1]) return xa[1] + (xb[0] - xa[1]) * (k - a - (end ? 0 : 1)) / (b - a - 1);
    const w = wordAt.get(k);
    return w === undefined ? undefined : w - LAG - (end ? 0 : 900);
  };
  let aheadBase = 0;
  const LAG = 600; // the windows below expect the phone recogniser's lag after a word's end
  const timeOf = (k: number, now: number) => {
    const p = partAt;
    if (!p || p.of !== session) return now;
    const x = p.at[String(k - p.base)];
    return (x ? Math.min(p.t0 + x[1] * 1000, p.t1) : p.t1) + LAG;
  };
  function heard(text: string, final: boolean) {
    if (!alive) return;
    if (echo()) { if (final) session.drop(); return; }
    const now = performance.now();
    session.joined = byCloud;
    const changed = session.hear(text, final, now);
    const p = partAt;
    if (p && p.of === session && !p.used) {
      p.used = true;
      // the server placed each word it heard in the part: kept for the ayah checks and "Hear myself"
      const said = session.saidNow();
      for (const [i, x] of Object.entries(p.at)) {
        const k = p.base + Number(i);
        if (said.has(k)) spanOf.set(k, [p.t0 + x[0] * 1000, Math.min(p.t0 + x[1] * 1000, p.t1)]);
      }
    }
    if (byCloud && seenAt.size) for (const k of session.saidNow()) if (!spanOf.has(k)) { const x = seenAt.get(k); if (x) spanOf.set(k, x); }
    const jumps = session.takeJumps().filter((j) => markJump(j));
    if (final && p && byCloud) {
      utts.push({ u0: p.u0, t1: p.t1, n: text.split(/\s+/).filter((x) => letterForms(x)[0].length > 0).length });
      if (utts.length > 8) utts.shift();
    }
    for (; reached < Math.min(session.cursor, session.words.length); reached++) {
      if (!wordAt.has(reached) && !jumped.has(wk(session.words[reached]))) wordAt.set(reached, timeOf(reached, now));
    }
    if (session.cursor < reached) reached = Math.max(0, session.cursor);
    if (!session.found) findAnywhere(text, final);
    else if (session.lost) findLost(session.lost, final);
    if (session.found && !big && view === 'rows') big = true;
    if (session.cursor > 0) {
      const w = session.words[Math.min(session.cursor, session.words.length) - 1];
      if (w.page !== host.page() && (Math.abs(w.page - host.page()) <= 2 || jumps.length)) host.go(w.page);
    }
    if (!loading && lastPage < 604 && session.words.length - session.cursor < 60) {
      loading = true;
      void reciteWords(lastPage + 1, lastPage + 1).then((more) => { if (!alive) return; session.extend(more); lastPage++; tint(more); }).finally(() => { loading = false; });
    }
    release();
    if (cloudOn) tick(byCloud ? !!partAt?.pause : final);
    if (changed || jumps.length) { paintBar(); push(); }
  }
  /** The voice went on further ahead than the next words. What it passed over is a mistake the phone can be sure of only
   *  when too little voice was heard where those words would have been said (owner 22 Dec: in a noisy room words he said
   *  were marked as passed over, "one missed word made many words red"): then one card for the stretch, its words in
   *  red, one count per ayah. Otherwise the place just moves on and the ayah's own check judges those words. Returns
   *  whether it was marked. */
  function markJump(j: Jump): boolean {
    const ws = session.words, said = session.saidNow(), now = performance.now();
    let prev = j.from - 1;
    while (prev >= 0 && !said.has(prev)) prev--;
    const p = partAt && partAt.of === session ? partAt : null;
    const tA = prev >= 0 ? edgeOf(prev, true) : undefined;
    // where the voice carried on: in this utterance after the words heard before that place, or (found through the
    // breaths before it) at the first of their last `carry` words
    let tB = p ? p.u0 + (p.t1 - p.u0) * Math.min(1, j.lead / Math.max(1, j.of)) : now - LAG;
    if (j.carry && utts.length) {
      let need = j.carry, i = utts.length - 1;
      for (; i > 0 && need > utts[i].n; i--) need -= utts[i].n;
      const u = utts[i];
      tB = u.u0 + ((u.t1 - u.u0) * Math.max(0, u.n - need)) / Math.max(1, u.n);
    }
    const voiced = byCloud && tA !== undefined ? fl.voicedMs(tA, tB) : null;
    if (tA !== undefined && !surelySkipped(ws, j, said, voiced, tB - tA)) {
      session.unjump(j);
      // its words lie between the word before and the place: there for the ayah check and its windows
      const n = j.to - j.from;
      for (let k = j.from; k < j.to && byCloud; k++) {
        const a = tA + ((tB - tA) * (k - j.from)) / n, b = tA + ((tB - tA) * (k - j.from + 1)) / n;
        if (!spanOf.has(k)) spanOf.set(k, [a, b]);
      }
      mark('ev:recite-jump-soft');
      return false;
    }
    const groups = new Map<string, number[]>();
    for (let k = j.from; k < j.to && k < ws.length; k++) {
      if (said.has(k)) continue;
      const w = ws[k];
      jumped.add(wk(w));
      const g = `${w.s}:${w.a}`;
      (groups.get(g) ?? groups.set(g, []).get(g)!).push(k);
    }
    if (!groups.size) return false;
    const ms: Mistake[] = [];
    // the reciter's own voice around the stretch: the word before it and the first one after
    const gap: [number, number] | null = tA !== undefined ? [tA - 700, Math.min(tB + 900, tA + 8000)] : null;
    for (const ks of groups.values()) {
      const w = ws[ks[0]];
      const m: Mistake = { s: w.s, a: w.a, w: w.i + 1, type: 'skip', expect: ks.map((k) => ws[k].text).join(' '), heard: null, conf: 1, src: 'phone', at: gap,
        span: ks.map((k) => ws[k].i + 1) };
      ms.push(m);
      for (const g of keysFor(m)) { red.set(g, m); unseen.add(g); }
      session.judged.push(m);
    }
    cards.push({ kind: 'mistake', ms, hist: 0, more: false, jump: true });
    mark('ev:recite-jump');
    return true;
  }

  // —— an ayah from anywhere (owner 22 Dec: "just recite, and the highlight starts on whatever ayah, on whatever page"):
  // the held pages are searched first (the session); with nothing there after a few words the whole Quran is, and the
  // recitation moves to that ayah's page.
  let finding = false, findN = 0, lastText = '', lastFinal = false;
  function findAnywhere(text: string, final: boolean) {
    lastText = text; lastFinal = final;
    const n = text.split(/\s+/).filter(Boolean).length;
    if (finding || n < 3 || n === findN) return;
    findN = n; finding = true;
    void (async () => {
      const hit = await quranFind(text).catch(() => null);
      if (!hit || !alive || session.found) return;
      const { loadMushaf } = await import('../data/mushaf');
      const p = (await loadMushaf()).pageOf(hit.s, hit.a);
      if (p >= start && p <= lastPage) return; // already held: the session takes it up as the words come
      const ws = await reciteWords(p, Math.min(604, p + 1));
      if (!alive || session.found || !ws.length) return;
      const hint = Math.max(0, ws.findIndex((w) => w.s === hit.s && w.a === hit.a && w.i >= hit.i));
      session = new ReciteSession(ws, hint, session.level, know, false);
      start = p; lastPage = Math.min(604, p + 1);
      wordAt.clear(); spanOf.clear(); seenAt.clear(); doneAt.clear(); pauseEnd = 0; utts.length = 0; reached = 0; judgedTo.clear(); finished.clear(); marks.clear(); stuck.clear(); jumped.clear();
      tint(ws);
      if (p !== host.page()) host.go(p);
      findN = 0;
      heard(lastText, lastFinal); // the words heard so far, on the new place
    })().finally(() => { finding = false; });
  }

  // The voice went on somewhere the held pages do not have (ayat skipped past them, or another part of the Quran): the
  // whole Quran is searched; a page a little ahead is added to this stretch (what lies between is passed over), anywhere
  // else a new stretch starts there and the one before keeps its count for the end.
  let seeking = false;
  function findLost(text: string, final: boolean) {
    if (seeking) return;
    seeking = true;
    void (async () => {
      const hit = await quranFind(text).catch(() => null);
      if (!hit || !alive) return;
      const { loadMushaf } = await import('../data/mushaf');
      const p = (await loadMushaf()).pageOf(hit.s, hit.a);
      if (p >= start && p <= lastPage) return; // held: the session takes it up as the words come
      if (p > lastPage && p - lastPage <= 20) {
        const more = await reciteWords(lastPage + 1, Math.min(604, p + 1));
        if (!alive || !more.length) return;
        session.extend(more); tint(more); lastPage = Math.min(604, p + 1);
        if (final) heard(text, true); // a partial carries on by itself with the next one
        return;
      }
      const ws = await reciteWords(p, Math.min(604, p + 1));
      if (!alive || !ws.length) return;
      session.finish(); past.push(session);
      const hint = Math.max(0, ws.findIndex((w) => w.s === hit.s && w.a === hit.a && w.i >= hit.i));
      session = new ReciteSession(ws, hint, session.level, know, false);
      start = p; lastPage = Math.min(604, p + 1);
      wordAt.clear(); spanOf.clear(); seenAt.clear(); doneAt.clear(); pauseEnd = 0; utts.length = 0; reached = 0; judgedTo.clear(); finished.clear(); marks.clear(); stuck.clear(); jumped.clear();
      tint(ws);
      if (p !== host.page()) host.go(p);
      heard(text, true);
    })().finally(() => { seeking = false; });
  }

  // —— live cloud checks (owner 17 Dec, "like Tarteel"): at each pause, or every ~4 s while the reciter goes on, the new
  // words are sent with a little audio before them; marks land ~1-1.5 s later. A word at the edge of a part is judged by
  // the next part (or the ayah's final one), so the last word's ending is only judged once the reciter stopped or went on.
  // One request at a time; a later part replaces the marks of the words it judged.
  const judgedTo = new Map<string, number>(); // ayah → its words judged so far (from its first)
  const finished = new Set<string>(); // ayat whose final part came back
  const marks = new Map<string, Map<number, Mistake>>(); // ayah → word (in the ayah) → its mistake
  let inFlight = false, lastSend = 0, cleanClips = 0;
  // a part that came back unchecked (offline, signed out, the phone not recording, too short) is not asked again until
  // the reciter says another word or 4 s pass: an answer that needs no network comes back at once, and asking again
  // straight away locked the app (owner 22 Dec: frozen at the end of Al-Muddaththir, no button worked)
  const stuck = new Map<string, { n: number; at: number }>();
  // an ayah's final check that failed on the network is asked again (2, 4, 8 s) before it is left unchecked
  const retry = new Map<string, { n: number; at: number }>();
  const doneAt = new Map<string, number>(); // when an ayah was first seen done (its last check waits ≤ 3 s for its words' places)
  const ayahIdx = (s: number, a: number) => session.words.map((w, k) => (w.s === s && w.a === a ? k : -1)).filter((k) => k >= 0);
  const timer = setInterval(() => {
    if (!alive) return;
    if (cloudOn) tick(false);
    if (line() !== lastLine) paintBar();
  }, 250);
  // cloud follow: where the reciter paused mid-ayah, kept until a check covers it (a pause that came while a check was
  // under way used to be missed, and the next check then held the pause in its middle and judged badly around it)
  let pauseEnd = 0;
  function tick(pause: boolean) {
    if (pause && byCloud && partAt && !pauseEnd) pauseEnd = partAt.t1;
    if (inFlight || !alive) return;
    // cloud follow: the server checks an ayah beside the live parts (never in their way), so checks go as soon as they
    // can; an ayah's last check waits until the place of its last word came back (a word lit as a guess while it was
    // still being said is placed only once the next word starts: a long madd and the next ayah read on, ≤ ~6 s), at most 8 s
    const now0 = performance.now();
    for (const key of session.doneAyat()) {
      if (finished.has(key)) continue;
      const rt = retry.get(key);
      if (rt && rt.at > now0) continue;
      const [s, a] = key.split(':').map(Number);
      if (byCloud) {
        const last = ayahIdx(s, a).filter((k) => wordAt.has(k)).pop(), t = doneAt.get(key) ?? doneAt.set(key, now0).get(key)!;
        // (the next ayah's first word placed first: the last word got no place, nothing more to wait for)
        if (last !== undefined && !spanOf.has(last) && !placedNear(ayahIdx(s, a).at(-1)! + 1, 1) && fl.cloudQueue() > 0 && now0 - t < 8000) continue;
      }
      void send(s, a, true); return;
    }
    if (session.cursor <= 0) return;
    const w = session.words[Math.min(session.cursor, session.words.length) - 1], key = `${w.s}:${w.a}`;
    if (finished.has(key)) return;
    const idx = ayahIdx(w.s, w.a), reachedN = idx.filter((k) => wordAt.has(k)).length;
    if (reachedN - (judgedTo.get(key) ?? 0) < 2) return; // the edge word waits: at least one whole new word to judge
    if (!fl.recording()) return; // no recording to cut a part from: the ayah's final part still goes (and comes back unchecked)
    const now = performance.now(), held = stuck.get(key);
    if (held && held.n === reachedN && now - held.at < 4000) return;
    // cloud follow: mid-ayah only after a real pause, or every ~15 s of a long ayah said without one (each check is
    // the ayah's audio so far: more often only made the server slower for the live parts)
    if (byCloud) { if (pauseEnd || now - lastSend > 15000) void send(w.s, w.a, false); return; }
    const lastWord = Math.max(...idx.map((k) => wordAt.get(k) ?? 0));
    if (pause || now - lastWord > 500 || now - lastSend > 4000) void send(w.s, w.a, false);
  }
  async function send(s: number, a: number, final: boolean) {
    const key = `${s}:${a}`, idx = ayahIdx(s, a);
    const times = idx.map((k) => wordAt.get(k));
    let frm = Math.max(0, (judgedTo.get(key) ?? 0) - 1);
    while (frm < idx.length && times[frm] === undefined) frm++;
    const lastT = Math.max(...times.map((t) => t ?? 0));
    if (frm >= idx.length || !lastT) { if (final) finished.add(key); return; }
    let end = final ? lastT + 900 : byCloud && pauseEnd ? Math.min(performance.now(), pauseEnd + 300) : performance.now();
    if (!final) pauseEnd = 0;
    while (frm < idx.length - 1 && end - ((times[frm] ?? end) - 1800) > 25_000) frm++; // ≤ ~27 s a request
    let start = (times[frm] ?? end) - (frm ? 1200 : 1800), cutHead = frm > 0;
    let prevW: [number, number] | undefined, nextW: [number, number] | undefined;
    if (byCloud) {
      // the server placed the words in the recording: the window holds the first word whole (long words ran past the
      // old guess of 1.2 s and read as cut short) and ends just after the last one
      const s0 = edgeOf(idx[frm], false), reachedK = idx.filter((k) => wordAt.has(k));
      prevW = !frm && idx[0] > 0 ? placedNear(idx[0] - 1, -1) : undefined;
      nextW = final ? placedNear(idx[idx.length - 1] + 1, 1) : undefined;
      if (s0 !== undefined) start = s0 - (frm ? 250 : 400);
      // an ayah's first check starts in the quiet before it (up to 1 s, never in the ayah before): the model reads a
      // window that opens on its first letter less steadily (3 reciters at once on one server: words beside two missed
      // ones read as wrong), and the last word of the ayah before at its start read as a word of this one (23 Dec: a
      // false red on الحمد); read on with no pause between them, 0.4 s before (the server places a word from its first
      // clear letter)
      if (s0 !== undefined && !frm) {
        const pe = idx[0] > 0 ? edgeOf(idx[0] - 1, true) : undefined;
        start = pe === undefined ? s0 - 1000 : pe <= s0 - 150 ? Math.max(s0 - 1000, pe + 50) : s0 - 400;
        // the first word has no place of its own (left out, or not made out): the window opens where the ayah before
        // ended (its last word the server placed), so the server can tell whether the word was there (23 Dec: a left-out
        // first word read as the tail of the ayah before)
        if (prevW && !ownSpan(idx[0])) start = prevW[1] + 50;
      }
      // the last word's own end; never a guess (a guess from the words around it closed the window inside the word);
      // a last word with no place of its own ends where the next ayah's first placed word begins (it ran on into it: a
      // left-out last word then read as the next ayah's first)
      const eL = spanOf.get(reachedK[reachedK.length - 1])?.[1];
      if (final) { const lit = wordAt.get(reachedK[reachedK.length - 1]) ?? end; end = eL !== undefined ? eL + 450 : nextW ? Math.max(start + 600, nextW[0] - 30) : Math.max(end, Math.min(performance.now() - 100, lit + 3000)); }
      if (!final && end < start + 1000) end = performance.now(); // a pause from before this stretch
      if (end - start > 28_000) { start = end - 28_000; cutHead = true; }
    }
    inFlight = true; lastSend = performance.now();
    const sess = session;
    try {
      const sent = idx.slice(frm);
      const r = await fl.cloudCheck(start, end, sent.map((k) => session.words[k].text), session.level,
        { s, a, from: frm, of: idx.length, cut: cutHead, final,
          pe: prevW && prevW[1] > start - 3000 ? (prevW[1] - start) / 1000 : undefined, ns: nextW ? (nextW[0] - start) / 1000 : undefined });
      if (!alive || sess !== session) return; // the voice moved to another stretch meanwhile
      paintBar(); // the check's state (offline, limit…) shows on the bar
      const reachedN = idx.filter((k) => wordAt.has(k)).length;
      if (!r?.checked) {
        const st = fl.cloudStatus(), again = (retry.get(key)?.n ?? 0) + 1;
        if (final && (st === 'offline' || st === 'error') && again <= 3) retry.set(key, { n: again, at: performance.now() + 1000 * 2 ** again });
        else if (final) finished.add(key); // limit, signed out, the audio gone: the ayah goes unchecked (the bar says why)
        else stuck.set(key, { n: reachedN, at: performance.now() });
        return;
      }
      retry.delete(key);
      // the check lined its audio up with exactly these words: the most exact place of each in the recording
      for (const [i, x] of Object.entries(r.at ?? {})) {
        const k = idx[frm + Number(i)];
        if (k !== undefined && x[1] > x[0]) spanOf.set(k, [start + x[0] * 1000, start + x[1] * 1000]);
      }
      const mine = marks.get(key) ?? marks.set(key, new Map()).get(key)!;
      for (const i of r.checked) for (const k of [frm + i, EXTRA_KEY + frm + i]) { const old = mine.get(k); if (old) { unmark(old); mine.delete(k); } }
      for (const c of r.mistakes ?? []) {
        if (!MARK_TYPES.has(c.type)) continue;
        const w = session.words[idx[frm + c.i]], key = (c.type === 'extra' ? EXTRA_KEY : 0) + frm + c.i;
        if (!w || mine.has(key) || jumped.has(wk(w))) continue; // passed over: the phone's card has it
        const m: Mistake = { s, a, w: w.i + 1, type: c.type as Mistake['type'], expect: w.text, heard: c.heard ?? null, conf: c.conf ?? 1, src: 'cloud', at: null,
          letter: c.letter, rule: c.rule, long: c.got !== undefined && c.exp !== undefined ? c.got > c.exp : undefined };
        mine.set(key, m);
        addMark(m);
      }
      const top = Math.max(-1, ...r.checked) + frm + 1;
      if (top > (judgedTo.get(key) ?? 0)) { judgedTo.set(key, top); stuck.delete(key); }
      else if (!final) stuck.set(key, { n: reachedN, at: performance.now() }); // nothing new judged: wait as above
      if (final) {
        finished.add(key);
        if (!mine.size && helpOn() && clipWanted() && cleanClips < 4 && Math.random() < 1 / 8) {
          // a few clean ayat too, so the next training round also learns what right sounds like
          cleanClips++;
          const span = ayahSpan(idx), c = span && await fl.takeClip(span[0], Math.min(span[1], span[0] + 20_000));
          if (c) queueClip({ s, a, words: idx.map((k) => session.words[k].text), verdict: null, why: null, level: session.level, ms: c.ms, audio: c.audio, flag: { kind: 'clean', ms: [] } });
        }
      }
      paintBar(); push();
    } finally {
      inFlight = false;
      // the next part in a task of its own, never in this one (an answer that comes back at once must not loop)
      if (alive) setTimeout(() => { if (alive && cloudOn) tick(false); }, 0);
    }
  }
  /** A mistake lands quietly: its word turns rose (a tajweed slip: only the letter, orange), the pill counts one more. */
  function addMark(m: Mistake) {
    const ks = keysFor(m);
    // owner 22 Dec: red at the exact spot: a word missed or said wrongly whole; a letter, a haraka or a tajweed slip only
    // its letter's slice of the word (the mushaf draws each word as one shape)
    const band = m.type !== 'skip' && m.type !== 'wrong' && ks.length === 1 && m.letter !== undefined ? letterBand(m.expect, m.letter) : null;
    // a word said that is not in the text has no word of its own on the page: it is in the count and the list only
    if (m.type !== 'extra') for (const k of ks) { if (band) orange.set(k, band); else red.set(k, m); unseen.add(k); }
    session.judged.push(m);
    cards.push({ kind: 'mistake', ms: [m], hist: noteMistakes([m])[0], more: false });
    mark('ev:recite-flag');
  }
  function unmark(m: Mistake) {
    for (const k of pageKeys(m)) { if (red.get(k) === m) red.delete(k); orange.delete(k); unseen.delete(k); }
    const j = session.judged.indexOf(m); if (j >= 0) session.judged.splice(j, 1);
    const c = cards.findIndex((x) => x.ms.includes(m)); if (c >= 0) cards.splice(c, 1);
    if (shownCard?.ms.includes(m)) { shownCard = null; paintCard(); }
  }
  /** The ayah's recording window (performance.now()): the recogniser hears a word ~0.5-1.5 s after it is said. */
  function ayahSpan(idx: number[]): [number, number] | null {
    const ts = idx.map((k) => wordAt.get(k)).filter((t): t is number => t !== undefined);
    return ts.length ? [Math.min(...ts) - 1800, Math.max(...ts) + 900] : null;
  }
  // Where the phone's recogniser cannot share the microphone with the app's own recording (owner 22 Dec, Tecno: no
  // mistake was ever marked), the recitation is followed through the cloud instead: the app records, the server hears
  // each part. Remembered on this phone for a week, then the phone's way is tried again.
  const PIPE = 'recitePipe';
  const pipeOff = () => { try { const v = localStorage.getItem(PIPE); return !!v && Date.now() - Number(v.split(':')[1]) < 7 * 86_400_000; } catch { return false; } };
  /** `cloudBlocked`: the cloud follow failed or hit today's limit in this recitation: the phone's own follow (glow only) */
  let byCloud = false, starting = false, cloudBlocked = false;
  function toCloud() {
    mark('ev:recite-noshare');
    try { localStorage.setItem(PIPE, `off:${Date.now()}`); } catch { /* storage blocked */ }
    void cloudP.then((ok) => {
      if (!ok || !alive || byCloud || cloudBlocked) { paintBar(); return; }
      byCloud = true;
      if (follower) { const f = follower; follower = null; f.stop(); void listen(); } // else listen() is still starting: it sees byCloud
    });
  }
  const ahead = () => {
    let b = Math.max(0, session.cursor);
    // cloud: a word lit as a guess while it was still being said (the server holds it back) is in the audio sent next;
    // the words sent start at it, else the server can never place it (Marwan 23 Dec: an ayah's last word never placed,
    // its check closed inside the ayah)
    if (byCloud && b > 0) { const said = session.saidNow(); while (b > 0 && session.cursor - b < 3 && said.has(b - 1) && !spanOf.has(b - 1) && !seenAt.has(b - 1)) b--; }
    aheadBase = b;
    return session.words.slice(aheadBase, aheadBase + 80).map((w) => w.text);
  };
  async function listen() {
    if (follower || !alive || starting) return;
    starting = true; listening = true; paintBar(); push();
    try {
      // our server follows unless the phone's recogniser can listen to our own recording (Android, not found failing)
      if (!byCloud && !cloudBlocked && (!phoneOk || !fl.phoneRecords() || pipeOff()) && await cloudP) byCloud = true;
      if (!byCloud && !phoneOk) { toast(rct('rc.noVoice')); stop(false); return; }
      const on = {
        heard, ahead,
        hints: () => [],
        base: () => aheadBase,
        part: (p: { t0: number; t1: number; at: Record<string, [number, number]>; pause: boolean; u0: number; base?: number }) => {
          partAt = { ...p, base: p.base ?? aheadBase, of: session };
          for (const [i, x] of Object.entries(p.at)) seenAt.set(partAt.base + Number(i), [p.t0 + x[0] * 1000, Math.min(p.t0 + x[1] * 1000, p.t1)]);
        },
        // a pause told after the words it ends: the ayah so far is checked now (ending where the voice stopped)
        paused: () => { if (partAt) partAt.pause = true; if (cloudOn) tick(true); },
        noShare: toCloud,
        ended: (why: string) => {
          follower = null; listening = false;
          if (why === 'denied') { toast(rct('rc.noMic')); stop(false); return; }
          if ((why === 'failed' || why === 'limit') && byCloud) {
            // the phone's own follow carries on (the words still light; the bar says why mistakes are not checked)
            mark(why === 'limit' ? 'ev:recite-cloud-limit' : 'ev:recite-cloud-fail');
            byCloud = false; cloudBlocked = true;
            // a phone that cannot follow by itself: nothing left to listen with today (limit) or now (server down)
            if (!phoneOk) { toast(rct(why === 'limit' ? 'rc.checkLimit' : 'rc.checkDown')); stop(false); return; }
            if (alive) void listen();
            return;
          }
          if (why === 'failed' && !testing) { toast(rct('rc.noVoice')); stop(false); return; }
          paintBar(); push();
        },
      };
      const cloud = byCloud;
      follower = cloud ? await fl.startCloudFollow(on) : await fl.startFollow(on);
      if (follower && !cloud && byCloud) {
        // the phone's recogniser said while starting that it cannot share: over to the cloud
        const f = follower; follower = null; f.stop(); starting = false;
        return void listen();
      }
      if (follower) mark(cloud ? 'ev:recite-cloud' : 'ev:recite-phone');
    } finally { starting = false; }
    if (!follower) { listening = false; paintBar(); push(); }
  }
  // QA on an emulator (no voice to hear): localStorage reciteTest = 1 gives window.__reciteSay(n, skip?, wrong?, skipN?) —
  // the next n words from where the voice is (or from the page's first word), skipN words from the skip-th left out, the
  // wrong-th said as another word — and __reciteHear(text) for any words; the recogniser failing does not stop the mode
  // then. One word left out between two heard is "unclear" by design (phones drop single words: trust first), so a
  // skip needs skipN ≥ 2 to come back as a mistake.
  const testing = (() => { try { return localStorage.getItem('reciteTest') === '1'; } catch { return false; } })();
  if (testing) {
    const g = window as unknown as Record<string, unknown>;
    g.__reciteHear = (text: string, final = true) => heard(text, final);
    g.__reciteSay = (n: number, skip = -1, wrong = -1, skipN = 1) => {
      const at = Math.max(0, session.cursor);
      const ws = session.words.slice(at, at + n).map((w, k) => k === wrong ? 'قال' : w.text).filter((_, k) => k < skip || k >= skip + skipN);
      heard(ws.join(' '), true);
      return ws.length;
    };
  }
  const pauseListening = () => { follower?.stop(); follower = null; listening = false; paintBar(); push(); };

  // —— the bar ——
  const bar = reciteBar(() => stop(false));
  const card = reciteCard(() => barUp, () => {});
  const refNow = () => {
    const c = session.cursor > 0 ? session.words[Math.min(session.cursor, session.words.length) - 1] : null;
    return c ? uiRef(meta[c.s - 1], c.a) : uiRef(meta[words[0].s - 1], words[0].a);
  };
  /** Why the ayat are not being checked for mistakes right now ('' while they are): said plainly on the bar, never
   *  a silent "no mistakes". */
  function checkOff(): string {
    if (kidsOn() || !cloudKnown) return '';
    if (byCloud && fl.cloudPhase() === 'connecting') return fl.cloudStatus() === 'offline' ? rct('rc.checkOffline') : rct('rc.connecting');
    if (!cloudOn) return rct('rc.checkSignIn');
    const st = fl.cloudStatus();
    if (st === 'offline') return rct('rc.checkOffline');
    if (st === 'limit') return rct('rc.checkLimit');
    if (st === 'auth') return rct('rc.checkSignIn');
    if (st === 'error' || (st === 'norec' && !byCloud) || cloudBlocked) return rct('rc.checkDown');
    // a slow network: the words wait for the server, said so instead of looking stuck
    if ((byCloud && fl.cloudLate() > 2500) || (inFlight && performance.now() - lastSend > 3000)) return rct('rc.checking');
    return '';
  }
  // the bar's line follows the check's state (connecting, checking, offline…) without a repaint on every tick
  let lastLine = '';
  function line() {
    if (!listening) return rct('rc.paused');
    const off = checkOff();
    if (!session.found) return off === rct('rc.connecting') ? off : rct('rc.listenAny');
    return off || `${rct('rc.level')}: ${rct(`rc.${session.level}`)}`;
  }
  function paintBar() {
    if (!bar) return;
    const n = session.stats().mistakes;
    const m: ReciteBarModel = {
      title: session.found ? refNow() : rct('rc.btn'),
      sub: lastLine = line(),
      listening, hide, mistakes: n, mistakesLabel: n ? rct('rc.mistakes', { n }) : '', fresh: cards.length,
      review: { label: n ? rct('rc.mistakes', { n }) : '', on: () => openCards() },
      stop: { label: rct('rc.stop'), icon: 'close', on: () => stop(true) },
      mic: { label: rct('rc.mic'), icon: listening ? 'mic' : 'micOff', on: () => (listening ? pauseListening() : void listen()) },
      hideAct: { label: hide ? rct('rc.show') : rct('rc.hide'), icon: 'show', on: () => { hide = !hide; store.hide = hide; if (!hide) hiddenAll = false; paintBar(); push(); } },
      // one button between the mushaf page and big lines, remembered on this phone
      viewAct: { label: view === 'page' ? rct('rc.rows') : rct('rc.page'), icon: view === 'page' ? 'size' : 'book', on: () => {
        view = view === 'page' ? 'rows' : 'page'; store.view = view;
        big = view === 'rows' && session.found;
        paintBar(); push();
      } },
      level: { label: rct('rc.level'), on: () => {
        const l = LEVELS[(LEVELS.indexOf(session.level) + 1) % LEVELS.length];
        session.level = l; store.level = l;
        toast(`${rct('rc.level')}: ${rct(`rc.${l}`)}. ${rct('rc.levelSub')}`, { brief: true });
        paintBar();
      } },
    };
    bar.set(m);
  }

  // —— the card ——
  // —— phase 3: the ayah's recording with each card (only kept for those who said yes; never in the Kids space) ——
  const clipWanted = () => helpChoice() !== 'off' && !kidsOn() && fl.recording();
  function clipFor(c: Card) {
    if (c.clip || !clipWanted()) return;
    const m = c.ms[0];
    const idx = session.words.map((w, k) => (w.s === m.s && w.a === m.a ? k : -1)).filter((k) => k >= 0);
    const span = ayahSpan(idx);
    if (!span) return;
    let [from, to] = span;
    if (to - from > 20_000) {
      const at = wordAt.get(idxOf(m)) ?? to;
      from = Math.max(from, Math.min(at - 12_000, to - 20_000)); to = from + 20_000;
    }
    c.clip = fl.takeClip(from, to);
  }
  function sendClip(c: Card | null) {
    if (!c || c.sent || !c.clip) return;
    c.sent = true;
    const m = c.ms[0], ayah = session.words.filter((w) => w.s === m.s && w.a === m.a).map((w) => w.text);
    void c.clip.then((r) => {
      if (!r || !helpOn()) return;
      queueClip({
        s: m.s, a: m.a, words: ayah, verdict: c.verdict ?? null, why: c.why ?? null, level: session.level, ms: r.ms, audio: r.audio,
        flag: { kind: c.kind, ms: c.ms.map((x) => ({ w: x.w, type: x.type, was: x.was ?? null, expect: x.expect, heard: x.heard, conf: Math.round(x.conf * 100) / 100, src: x.src, mix: x.mix ?? null })) },
      });
    });
  }
  /** The pill: the new mistakes first, then (once all are read) every one of this session again. */
  function openCards() {
    if (shownCard) { done.push(shownCard); sendClip(shownCard); shownCard = null; paintCard(); paintBar(); return; } // a second tap folds it away
    if (!cards.length && done.length) cards.push(...done.splice(0));
    shownStep = 0;
    if (cards.length) nextCard();
    paintBar();
  }
  function nextCard() {
    sendClip(shownCard);
    shownCard = cards.shift() ?? null;
    if (shownCard) clipFor(shownCard);
    shownStep++;
    paintCard();
  }
  function seen(c: Card) { for (const m of c.ms) for (const k of pageKeys(m)) unseen.delete(k); }
  function paintCard() {
    if (!card) return;
    const c = shownCard;
    if (!c) { card.set(null); push(); setTimeout(push, 260); return; }
    const m = c.ms[0], ref = uiRef(meta[m.s - 1], m.a);
    const close = { label: rct('rc.close'), icon: 'close', on: () => { seen(c); sendClip(c); done.push(c); shownCard = null; shownStep = 0; paintCard(); paintBar(); } };
    const nextA = cards.length ? { label: rct('rc.next'), on: () => { seen(c); done.push(c); nextCard(); paintBar(); } } : undefined;
    const ayahWords = () => session.words.filter((w) => w.s === m.s && w.a === m.a);
    let model: ReciteCardModel;
    if (c.kind === 'slower') {
      model = { kind: 'slower', tag: rct('rc.mistakes', { n: c.ms.length }), ref, title: rct('rc.slower'), sub: rct('rc.slowerSub'), more: [], showMore: false,
        hear: { label: rct('rc.listenFirst'), text: rct('rc.listenFirst'), on: () => void hearRight(m.s, m.a, null, null) },
        second: { label: rct('rc.tryAgain'), on: () => redo(c) }, close, next: nextA };
    } else if (c.kind === 'again') {
      model = { kind: 'again', tag: rct('rc.again'), ref, sub: rct('rc.againSub'), more: [], showMore: false,
        hear: { label: rct('rc.hearRight'), text: rct('rc.hearRight'), on: () => void hearRight(m.s, m.a, null, null) },
        second: { label: rct('rc.tryAgain'), on: () => redo(c) }, close, next: nextA };
    } else {
      const k = idxOf(m), aw = ayahWords();
      // a jump: every word passed over when they fit (≤ 10, never cut), else how many, with the ayat it spans
      const jumpN = c.jump ? c.ms.reduce((n, x) => n + (x.span?.length ?? 1), 0) : 0, last = c.ms[c.ms.length - 1];
      const shown = c.jump ? (jumpN <= 10 ? c.ms.map((x) => x.expect).join(' ') : '')
        : m.type === 'skip' ? aw.filter((w) => c.ms.some((x) => x.w - 1 === w.i)).map((w) => w.text).join(' ') || m.expect : m.type === 'extra' ? '' : m.expect;
      const span = c.jump && last !== m ? `${ref} – ${last.s === m.s ? last.a : uiRef(meta[last.s - 1], last.a)}` : ref;
      const more: string[] = [];
      if (m.heard) more.push(rct('rc.youSaid', { w: m.heard }));
      if (m.mix) { const [rs, ra] = m.mix.split(':').map(Number); if (meta[rs - 1]) more.push(rct('rc.mix', { ref: uiRef(meta[rs - 1], ra) })); }
      if (c.hist) more.push(rct('rc.hist', { n: c.hist }));
      const i = k >= 0 ? session.words[k].i : 0;
      const verdict = (v: 'good' | 'not') => () => {
        if (c.verdict) return;
        c.verdict = v;
        feedback({ ...m, verdict: v } as Mistake & { verdict: 'good' | 'not' });
        if (c.clip && helpChoice() === null) c.ask = true;
        mark(v === 'good' ? 'ev:recite-good' : 'ev:recite-not');
        if (v === 'not') {
          for (const x of c.ms) {
            for (const n of x.span ?? [x.w]) session.forgive({ ...x, w: n });
            for (const g of pageKeys(x)) { red.delete(g); orange.delete(g); unseen.delete(g); }
          }
          paintBar(); push();
        }
        if (!c.ask) toast(`✓ ${rct('rc.thanks')}`, { brief: true });
        paintCard();
      };
      const whyRow = c.verdict === 'not' ? {
        title: rct('rc.whyQ'), picked: c.why ? WHYS.indexOf(c.why) : -1,
        acts: WHYS.map((w) => ({ label: rct(`rc.why.${w}` as 'rc.why.right'), on: () => { c.why = c.why === w ? undefined : w; paintCard(); } })),
      } : undefined;
      const askRow = c.ask ? {
        text: rct('rc.askClip'),
        yes: { label: rct('rc.askYes'), on: () => { setHelp(true); c.ask = false; toast(`✓ ${rct('rc.thanks')}`, { brief: true }); paintCard(); } },
        no: { label: rct('rc.askNo'), on: () => { setHelp(false); c.ask = false; paintCard(); } },
      } : undefined;
      const lp = m.letter !== undefined && m.type !== 'skip' && m.type !== 'wrong' ? letterParts(m.expect, m.letter) : null;
      const ZWJ = '\u200d', join = (x: string) => (lp && lp[0] ? ZWJ : '') + x + (lp && lp[2] ? ZWJ : '');
      const letter = lp ? { label: rct('rc.letterIs'), text: join(lp[1]), tajweed: m.type === 'tajweed',
        base: m.type === 'haraka' && lp[1].replace(/\p{M}/gu, '') !== lp[1] ? join(lp[1].replace(/\p{M}/gu, '')) : undefined } : undefined;
      const sub = m.type === 'tajweed' ? [m.long === undefined ? '' : rct(m.long ? 'rc.tooLong' : 'rc.tooShort'), m.rule ?? ''].filter(Boolean).join(' · ') : undefined;
      model = {
        kind: 'mistake', tag: c.jump ? rct('rc.tSkipAyat') : rct(TAG[m.type] ?? 'rc.tWrong'), ref: span, letter, sub: sub || undefined, note: rct('rc.aiNote'),
        words: shown || undefined,
        title: c.jump && !shown ? rct('rc.skipWords', { n: jumpN }) : m.type === 'extra' && m.heard ? rct('rc.youSaid', { w: m.heard }) : undefined,
        more: m.type === 'extra' ? more.slice(1) : more, showMore: c.more,
        moreAct: { label: rct('rc.more'), text: rct('rc.more'), on: () => { c.more = !c.more; paintCard(); } },
        hear: { label: rct('rc.hearRight'), text: rct('rc.hearRight'), on: () => void (m.span
          ? hearRight(m.s, m.a, m.span[0] - 1, m.span[m.span.length - 1] - 1)
          : hearRight(m.s, m.a, Math.max(0, i - 2), i + 2)) },
        me: myWindow(m) ? { label: rct('rc.hearMe'), text: rct('rc.hearMe'), on: () => void hearMe(m) } : undefined,
        good: { label: rct('rc.good'), on: verdict('good') }, not: { label: rct('rc.not'), on: verdict('not') }, verdict: c.verdict, why: whyRow, ask: askRow,
        close, next: nextA, step: cards.length || shownStep > 1 ? `${shownStep}/${shownStep + cards.length}` : undefined,
      };
    }
    card.set(model);
    push(); setTimeout(push, 260);
  }
  function redo(c: Card) {
    const m = c.ms[0];
    session.redo(m.s, m.a);
    const ak = `${m.s}:${m.a}`;
    for (const x of marks.get(ak)?.values() ?? []) unmark(x);
    marks.delete(ak); judgedTo.delete(ak); finished.delete(ak);
    session.words.forEach((w, k) => { if (w.s === m.s && w.a === m.a) { wordAt.delete(k); spanOf.delete(k); seenAt.delete(k); } });
    for (const x of c.ms) for (const k of keysFor(x)) { red.delete(k); unseen.delete(k); }
    for (const w of session.words) if (w.s === m.s && w.a === m.a) for (const k of keysOf(w)) { red.delete(k); orange.delete(k); unseen.delete(k); }
    seen(c); sendClip(c); shownCard = null;
    if (cards.length) nextCard(); else paintCard();
    paintBar(); push();
    if (!listening) void listen();
  }

  // —— the right reading, from the reciter's word timings (rule 8: none guessed) ——
  const audio = new Audio();
  audio.preload = 'auto';
  let playRun = 0;
  /** Where the reciter said a mistaken word (perf ms, a little round it), when it was said at all and is still held. */
  /** Where the reciter's own voice for a mistake lies in the recording (performance.now() ms), for "Hear myself" (owner
   *  22 Dec: "the wrong word I said, or the wrong letter in the word, or where I missed or added a word"): the word as
   *  said; for a word left out, the moment it was left out (the word before to the word after); for ayat passed over,
   *  from the word before them into the first words after. */
  function myWindow(m: Mistake): [number, number] | null {
    let win: [number, number] | null = null;
    if (m.span) win = m.at;
    else {
      const k = idxOf(m);
      if (k < 0) return null;
      if (m.type === 'skip' || m.type === 'extra') {
        // the words around the gap (an extra word is said before the word it is listed at)
        const said = session.saidNow();
        let a = k - 1, b = m.type === 'extra' ? k : k + 1;
        while (a >= 0 && !said.has(a)) a--;
        while (b < session.words.length && !said.has(b)) b++;
        const ta = a >= 0 ? edgeOf(a, false) : undefined, tb = b < session.words.length ? edgeOf(b, true) : undefined;
        if (ta !== undefined && tb !== undefined && tb > ta) win = [ta - 100, tb + 150];
        else if (ta !== undefined) win = [ta - 100, ta + 3000];
      } else {
        const a = edgeOf(k, false), b = edgeOf(k, true);
        if (a !== undefined && b !== undefined && b > a) win = [a - 150, b + 200];
      }
    }
    if (!win || performance.now() - win[1] > 100_000) return null;
    return [win[0], Math.min(win[1], win[0] + 8000)];
  }
  let voiceCtx: AudioContext | null = null;
  /** "Hear myself": the word as the reciter said it (the reel's own-voice playback); the mic's echo of it is ignored. */
  async function hearMe(m: Mistake) {
    const win = myWindow(m), my = ++playRun;
    const pcm = win ? await fl.myVoice(win[0], win[1]) : null;
    if (my !== playRun) return;
    if (!pcm) { toast(rct('rc.meGone'), { brief: true }); return; }
    try {
      audio.pause();
      voiceCtx ??= new AudioContext();
      if (voiceCtx.state === 'suspended') await voiceCtx.resume();
      const buf = voiceCtx.createBuffer(1, pcm.length, 16000), ch = buf.getChannelData(0);
      for (let i = 0; i < pcm.length; i++) ch[i] = pcm[i] / 32768;
      const src = voiceCtx.createBufferSource();
      src.buffer = buf; src.connect(voiceCtx.destination);
      ownOn = true;
      await new Promise<void>((ok) => { src.onended = () => ok(); src.start(); });
    } catch { /* nothing to play */ } finally {
      if (my === playRun) { ownOn = false; ownUntil = performance.now() + 500; }
    }
  }
  async function hearRight(s: number, a: number, w0: number | null, w1: number | null) {
    const my = ++playRun;
    try {
      const [{ timedReciterById, everyayahUrl, DEFAULT_RECITER, TIMED_RECITERS }, { reelReciter }, { qdcSurah }, q, { displayWords, parseSpans, wordTimings }] = await Promise.all([
        import('../data/reciters'), import('./prefs'), import('../data/qdc'), import('../data/quran'), import('../engine/words')]);
      const pick = (() => { try { const v = Number(localStorage.getItem('learnReciter')); if (TIMED_RECITERS.some((r) => r.id === v)) return v; } catch { /* */ } return reelReciter(DEFAULT_RECITER); })();
      const rec = timedReciterById(pick);
      let src = everyayahUrl(rec, s, a), from = 0, to = Infinity;
      try {
        const qs = await qdcSurah(rec.id, s), v = qs.timings.get(`${s}:${a}`);
        if (v && v.timestamp_to > v.timestamp_from) {
          src = qs.audioUrl; from = v.timestamp_from / 1000; to = v.timestamp_to / 1000;
          if (w0 !== null && w1 !== null) {
            const [text, map] = await Promise.all([q.surahText(s), q.loadWordMap().catch(() => ({} as Record<string, string>))]);
            const ws = displayWords(text[a - 1]), wt = wordTimings(ws.length, v, parseSpans(map[`${s}:${a}`]));
            if (wt) { from = wt.start[Math.max(0, w0)] ?? from; to = wt.end[Math.min(ws.length - 1, w1)] ?? to; }
          }
        }
      } catch { /* the ayah's own file */ }
      if (my !== playRun) return;
      ownOn = true;
      if (audio.src !== src) { audio.src = src; await new Promise<void>((ok, bad) => { audio.onloadedmetadata = () => ok(); audio.onerror = () => bad(new Error('audio')); }); }
      audio.currentTime = from;
      await audio.play();
      await new Promise<void>((ok) => {
        const tick = () => { if (my !== playRun || audio.paused || audio.ended || audio.currentTime >= to) { ok(); return; } requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
      });
      if (my === playRun) audio.pause();
    } catch { toast(navigator.onLine ? rct('rc.noVoice') : '…'); } finally {
      if (my === playRun) { ownOn = false; ownUntil = performance.now() + 500; }
    }
  }

  // —— taps on the words ——
  const offTap = onReciteTap(({ key }) => {
    const m = red.get(key) ?? [...cards, ...(shownCard ? [shownCard] : [])].find((c) => c.ms.some((x) => keysFor(x).includes(key)))?.ms[0];
    if (!m) return;
    const c = [...cards].find((x) => x.ms.includes(m));
    if (c) { cards.splice(cards.indexOf(c), 1); if (shownCard) cards.unshift(shownCard); shownCard = c; paintCard(); return; }
    if (shownCard?.ms.includes(m)) return;
    shownCard = { kind: 'mistake', ms: [m], hist: 0, more: false }; shownStep = 1; paintCard();
  });

  // —— leaving ——
  const n = Date.now();
  history.pushState({ ...(history.state ?? {}), recite: n }, '');
  const onPop = () => { if (history.state?.recite !== n) stop(true, true); };
  const onHash = () => stop(false, true, true);
  addEventListener('popstate', onPop);
  addEventListener('hashchange', onHash);
  const onRoom = () => push();
  addEventListener('bar-room', onRoom);
  addEventListener('resize', onRoom);
  addEventListener('theme-changed', onRoom); // light / dark in place: the rows' paper and ink again

  function stop(finish: boolean, popped = false, left = false) {
    if (!alive) return;
    alive = false; running = null;
    cancelAnimationFrame(raf); clearInterval(timer);
    follower?.stop(); follower = null;
    playRun++; audio.pause();
    sendClip(shownCard);
    offTap();
    removeEventListener('popstate', onPop); removeEventListener('hashchange', onHash);
    removeEventListener('bar-room', onRoom); removeEventListener('resize', onRoom); removeEventListener('theme-changed', onRoom);
    bar?.stop(); card?.stop();
    void sendRecite({ on: false }).catch(() => {});
    document.body.classList.remove('reciting');
    session.finish();
    const all = [...past, session];
    const show = finish && all.some((x) => x.doneAyat().length > 0);
    const back = !popped && history.state?.recite === n
      ? new Promise<void>((ok) => { const f = () => ok(); addEventListener('popstate', f, { once: true }); setTimeout(f, 900); history.back(); })
      : Promise.resolve();
    // The reader's address waits while reciting (one history entry, so leaving lands on the same address: no new route
    // back to the page Recite started on, QA run 293), then follows the page recited to.
    void back.then(() => { host.done(!left); if (show) void finishPage(all, meta, hiddenAll); });
  }
  running = { stop };

  document.body.classList.add('reciting');
  host.quiet();
  paintBar();
  push();
  void listen();
}

/** "Was this right?" presses, kept on the device for the harakat thread's learning path (no audio: phase 1 is the
 *  phone's recogniser). localStorage `reciteFeedback`, the newest 300. */
function feedback(x: Mistake & { verdict: 'good' | 'not' }) {
  try {
    const all = JSON.parse(localStorage.getItem('reciteFeedback') ?? '[]') as unknown[];
    all.push({ ...x, t: Date.now() });
    localStorage.setItem('reciteFeedback', JSON.stringify(all.slice(-300)));
  } catch { /* storage blocked */ }
}

// —— the finish ——

const DAY_LIGHT = 40, AYAH_LIGHT = 2, DAY_LESSONS = 3;
async function finishPage(all: ReciteSession[], meta: import('../data/quran').SurahMeta[], hidden: boolean) {
  const [{ dayKey }, j, ww, { overlay }, base, { bigBtn }, { cheerArt }] = await Promise.all([
    import('../data/readLog'), import('../data/journey'), import('../data/weakWords'), import('../native/screens/overlay'),
    import('../native/screens/base'), import('../native/screens/dialogs'), import('../native/screens/cheer')]);
  const { colN, row } = await import('../native/nativeUi');
  // the stretches recited (one, or more when the voice moved to another part of the Quran), counted together
  const sts = all.map((x) => x.stats()), sum = (f: (x: ReciteStats) => number) => sts.reduce((n, x) => n + f(x), 0);
  const words = sum((x) => x.words), mistakes = sum((x) => x.mistakes);
  const st: ReciteStats = { ayat: sum((x) => x.ayat), words, mistakes, ms: sum((x) => x.ms), accuracy: words + mistakes ? Math.round((100 * words) / (words + mistakes)) : 0 };
  const done = [...new Set(all.flatMap((x) => x.doneAyat()))];
  // fair rewards: today's ayat once, Light capped
  const d = dayKey();
  let day: { d: string; ayat: string[]; light: number; lessons: number } = { d, ayat: [], light: 0, lessons: 0 };
  try { const v = JSON.parse(localStorage.getItem('reciteDay') ?? 'null'); if (v?.d === d) day = v; } catch { /* */ }
  const fresh = done.filter((k) => !day.ayat.includes(k));
  const light = Math.max(0, Math.min(DAY_LIGHT - day.light, fresh.length * AYAH_LIGHT));
  if (light) j.claimGoal(`rc:${d}:${Date.now() % 1e7}`, light);
  if (fresh.length >= 5 && day.lessons < DAY_LESSONS) { j.addLesson(); day.lessons++; }
  if (done.length >= 3) j.lightFlame();
  day = { ...day, ayat: [...day.ayat, ...fresh].slice(-2000), light: day.light + light };
  try { localStorage.setItem('reciteDay', JSON.stringify(day)); } catch { /* */ }
  // weak words: the shown mistakes (said right three times in Practice to leave); weak words said right now, a step out
  const weak = all.flatMap((x) => x.judged.filter((m) => SHOWN.has(m.type) && m.type !== 'extra'));
  for (const x of all) for (const k of x.saidNow()) { const w = x.words[k]; ww.markStrong(w.s, w.a, w.i); }
  // Hifz: "Hide the text" the whole time and a whole surah recited counts as a recitation from memory
  if (hidden) {
    const { reciteWhole } = await import('../data/garden');
    const bySurah = new Map<number, Set<number>>();
    for (const k of done) { const [s, a] = k.split(':').map(Number); (bySurah.get(s) ?? bySurah.set(s, new Set()).get(s)!).add(a); }
    for (const [s, as] of bySurah) {
      const n = meta[s - 1]?.ayahs ?? 0;
      if (n && as.size === n) { const slips = weak.filter((m) => m.s === s).length; reciteWhole(s, n, slips <= Math.max(2, Math.round(n * 0.05)), true); }
    }
  }
  const first = done[0]?.split(':').map(Number), last = done.filter((k) => Number(k.split(':')[0]) === first?.[0]).pop()?.split(':').map(Number);
  const ref = first && last ? uiRef(meta[first[0] - 1], first[1], last[1]) : '';
  const cheerK = await cheerArt(150, 170).catch(() => '');
  const starK = await base.lightStarK(84).catch(() => '');
  const tile = (L: import('../native/screens/base').Look, label: string, value: string, c: string) =>
    colN({ grow: 1, al: 'c', gap: 4, p: [12, 6, 12, 6], r: 16, bg: L.card, bd: [2, c], edge: [4, c] },
      base.tx(label.toUpperCase(), 12, c, { wt: 900, ta: 'c', ln: 1 }), base.tx(value, 22, L.text, { wt: 900, ta: 'c', ln: 1 }));
  const pg = overlay('recite-done', async (tp, L, close) => {
    const body = colN({ p: [36, 20, 40, 20], gap: 16, al: 'c' },
      row({ jc: 'c', al: 'e', gap: 6 }, base.img(starK, 84), base.img(cheerK, 150, 170)),
      base.tx(rct('rc.done'), 30, '#ffffc800', { wt: 900, ta: 'c' }),
      ref ? base.tx(rct('rc.doneSub', { ref }), 15, L.muted, { ta: 'c' }) : null,
      row({ gap: 10, al: 'x' },
        tile(L, rct('rc.ayat'), String(st.ayat), '#ff9a6bff'),
        tile(L, rct('rc.accuracy'), `${st.accuracy}%`, '#ff58cc02'),
        tile(L, rct('rc.light'), `+${light}`, '#ffffc800')),
    );
    const dock = colN({ p: [10, 20, 18, 20], gap: 10, bg: L.bg },
      weak.length ? bigBtn(L, rct('rc.fix', { n: weak.length }).toUpperCase(), tp.on(() => {
        for (const m of weak) ww.markWeak(m.s, m.a, m.w - 1, 3);
        mark('ev:recite-fixed');
        const counts = new Map<number, number>();
        for (const m of weak) counts.set(m.s, (counts.get(m.s) ?? 0) + 1);
        const s = [...counts].sort((a, b) => b[1] - a[1])[0][0];
        close(() => { location.hash = `#/learn/${s}/practice`; });
      }), { bg: '#ff58cc02', c: '#ffffffff' }) : null,
      row({ gap: 10 },
        colN({ grow: 1 }, bigBtn(L, rct('rc.share'), tp.on(() => void share(ref, st.accuracy)), { on: false })),
        colN({ grow: 2 }, bigBtn(L, rct('rc.continue').toUpperCase(), tp.on(() => close())))));
    return { body, dock };
  });
  void pg;
}

async function share(ref: string, acc: number) {
  const { shareableLink } = await import('../native');
  const text = `${rct('rc.shareText', { ref, acc })}\n${shareableLink('#/')}`;
  try {
    if (hasPlugin('Share')) { const { Share } = await import('@capacitor/share'); await Share.share({ text }); }
    else if (navigator.share) await navigator.share({ text });
  } catch { /* closed */ }
}
