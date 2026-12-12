// Lesson kinds before reciting from memory (Learn tab, src/ui/lesson.ts):
//   Meaning first   every word of the chunk with its Quran.com meaning, then the ayah's translation
//   Exercises       a short run of cards: which word means …, what comes next, fill the word, put the
//                   ayat (or the parts of one ayah) in order. A missed card comes back once at the end,
//                   and the word is kept as weak (src/data/weakWords.ts) so it returns with a hint. A wrong
//                   answer shows the right word with its meaning and sound at once, dims a lamp (src/data/learnLamps.ts),
//                   and the words missed are looked at once more before reciting.
// Only the bundled text is used, split at its spaces (rule 1); wrong choices are other words of the
// same surah, never altered words. The reference stays on screen (rule 2).
import { feel } from '../haptics';
import { markStrong, markWeak, weakWords } from '../data/weakWords';
import { lt } from '../i18n/learn';
import { h, haptic } from './dom';
import { popIn, reduced, squash } from './juice';
import { sfx } from './sfx';
import { mark } from '../usage';
import { ct } from '../i18n/course';

// The user's own character answers with them (front-end backlog, "the character reacts"): a happy hop for a right
// answer, a cheer for three in a row, and for a mistake a calm, kind sink, never a frown. Only when they have one.
type Coach = import('./actor').Actor;
let coachMod: Promise<typeof import('./actor') | null> | null = null;
const hasFigure = () => { try { return !!localStorage.getItem('rankFigure'); } catch { return false; } };
function coachFor(): Promise<Coach | null> {
  if (!hasFigure()) return Promise.resolve(null);
  coachMod ??= import('./actor').catch(() => null);
  return coachMod.then((m) => m?.actor('lk-coach') ?? null);
}

export interface KindCtx {
  s: number;
  range: [number, number];
  /** Display words per ayah of the surah (index 0 = ayah 1). */
  words: string[][];
  trans: string[];
  tr: { lang: string; dir: string; name: string };
  meaningOf(a: number, i: number): string;
  /** Plays a word's own sound where the reciter's timings cover it (rule 8); resolves when done. */
  sayWord(a: number, i: number): Promise<void>;
  /** Whether word i of ayah a has its own sound (the reciter's timings cover it): only then is it asked by ear. */
  canSay?(a: number, i: number): boolean;
  refOf(a: number, b?: number): string;
}

const shuffle = <T>(xs: T[]): T[] => {
  const a = xs.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const pick = <T>(xs: T[]): T => xs[Math.floor(Math.random() * xs.length)];
const uiDir = () => document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr';
const ar = (text: string, cls = '') => h('span', { class: `lk-ar ${cls}`, lang: 'ar', dir: 'rtl' }, text);

// --- Meaning first ---

export function meaningCards(c: KindCtx): HTMLElement {
  const box = h('div', { class: 'lk lk-meaning', dir: uiDir() });
  const lead = h('p', { class: 'lk-lead' }, lt('learn.meaningLead'));
  box.append(lead);
  // Said by the user's own character when they have one (Learn's narrator).
  if (hasFigure()) void import('./noor').then((m) => { if (lead.parentNode) lead.replaceWith(m.narrate(lt('learn.meaningLead'), 'lk-lead lk-narr')); }).catch(() => {});
  for (let a = c.range[0]; a <= c.range[1]; a++) {
    const row = h('div', { class: 'lk-tiles', dir: 'rtl' });
    c.words[a - 1].forEach((w, i) => {
      const mean = c.meaningOf(a, i);
      const tile = h('button', { class: 'lk-tile', style: `--d:${Math.min(i, 14) * 40}ms`, 'aria-label': `${w}: ${mean}`, onclick: () => { squash(tile, 0.12); void c.sayWord(a, i); } },
        ar(w), h('span', { class: 'lk-gloss', dir: 'ltr', lang: 'en' }, mean || '·'));
      row.append(tile);
    });
    box.append(
      c.range[0] < c.range[1] ? h('p', { class: 'lk-ayahref' }, c.refOf(a)) : '', // one ayah: the header already names it
      row,
      c.trans[a - 1] ? h('p', { class: 'lk-trans', lang: c.tr.lang, dir: c.tr.dir }, c.trans[a - 1]) : '');
  }
  box.append(h('p', { class: 'muted small lk-credit' }, `${lt('learn.wbwCredit')} · ${c.tr.name}`));
  return box;
}

// --- Exercises ---

// Kinds (Duolingo's mix, from our own text only): recognise (which word means …, tap what you hear, tap the pairs),
// recall (what comes next, which word goes here, how the next ayah starts, what the ayah means) and produce (build the
// ayah from a word bank, put the ayat or the parts in order). Every card is chosen first and then checked (Check).
export type Card =
  | { k: 'mean'; a: number; i: number; opts: [number, number][] }
  | { k: 'next' | 'fill' | 'listen'; a: number; i: number; opts: string[]; back?: boolean }
  /** how ayah `a` starts, after the end of the ayah before it (`prev`); opts are the first words of three ayat */
  | { k: 'start'; a: number; i: number; prev: string; opts: string[]; right: number }
  /** what ayah `a` means: its translation among two others of the surah (i = -1: no single word) */
  | { k: 'trans'; a: number; i: number; opts: string[]; right: number }
  /** tap the pairs: words of the chunk and their meanings, each column in its own order */
  | { k: 'match'; pairs: [number, number][]; left: number[]; right: number[] }
  /** put in order; `extra` tiles at the end of `pieces` belong to no answer (a word bank), `words`: tiles are words */
  | { k: 'order'; ayat: boolean; pieces: { label: string; text: string }[]; extra?: number; words?: boolean; a?: number; at?: number };
export type Choice = Extract<Card, { opts: unknown }>;

const NUM = / [٠-٩]+$/; // the printed ayah number at the end of an ayah's last word
const END = /[٠-٩۝]/; // the end-of-ayah number (on the last word)
/** The word a card asks about (kept as weak when missed), if it asks about one. */
export const wordOf = (card: Card): [number, number] | null =>
  'i' in card && card.k !== 'trans' && card.i >= 0 ? [card.a, card.i] : null;
/** The right option of a choice card (index into opts). */
export function rightOf(c: KindCtx, k: Choice): number {
  if (k.k === 'mean') return k.opts.findIndex(([a, i]) => a === k.a && i === k.i);
  if (k.k === 'start' || k.k === 'trans') return k.right;
  return k.opts.indexOf(c.words[k.a - 1][k.i]);
}
/** 2 other words of the surah that differ from `answer` (from the chunk first: harder to tell apart). */
function others(c: KindCtx, answer: string, shown: string[], n = 2): string[] {
  const near: string[] = [], far: string[] = [];
  const [f, l] = c.range;
  c.words.forEach((ws, ai) => ws.forEach((w) => {
    if (w === answer || shown.includes(w) || END.test(w) !== END.test(answer)) return;
    (ai + 1 >= f && ai + 1 <= l ? near : far).push(w);
  }));
  const out = new Set<string>();
  for (const pool of [shuffle(near), shuffle(far)]) for (const w of pool) { if (out.size >= n) break; out.add(w); }
  return [...out];
}
/** Other ayat of the surah, nearest to the chunk first (closer ones are harder to tell apart). */
function nearAyat(c: KindCtx, not: number[]): number[] {
  const [f, l] = c.range, mid = (f + l) / 2;
  return c.words.map((_, x) => x + 1).filter((x) => !not.includes(x))
    .sort((x, y) => Math.abs(x - mid) - Math.abs(y - mid) + (Math.random() - 0.5) * 6);
}

function meanCard(c: KindCtx, all: [number, number][]): Card | null {
  // Only words whose meaning is listed and differs from the other choices. The last word of an ayah carries its number,
  // which would give it away: left out where possible.
  const inner = all.filter(([a, i]) => i < c.words[a - 1].length - 1);
  const meant0 = all.filter(([a, i]) => c.meaningOf(a, i).trim());
  const meantIn = meant0.filter((x) => inner.includes(x));
  const meant = meantIn.length >= 3 ? meantIn : meant0;
  if (meant.length < 3) return null;
  const [a, i] = pick(meant);
  const seen = new Set([c.words[a - 1][i]]), means = new Set([c.meaningOf(a, i).trim()]);
  const opts = shuffle(meant).filter(([x, y]) => {
    const w = c.words[x - 1][y], mm = c.meaningOf(x, y).trim();
    if (seen.has(w) || means.has(mm)) return false;
    seen.add(w); means.add(mm); return true;
  }).slice(0, 2);
  return opts.length === 2 ? { k: 'mean', a, i, opts: shuffle([[a, i], ...opts] as [number, number][]) } : null;
}
function wordCard(c: KindCtx, k: 'next' | 'fill' | 'listen', at: [number, number] | null): Card | null {
  if (!at) return null;
  const [a, i] = at, answer = c.words[a - 1][i], wrong = others(c, answer, c.words[a - 1]);
  return wrong.length === 2 ? { k, a, i, opts: shuffle([answer, ...wrong]) } : null;
}
/** How does the next ayah start? The end of ayah a-1, then the first words of three ayat. */
function startCard(c: KindCtx, a: number): Card | null {
  const prev = c.words[a - 2], ws = c.words[a - 1];
  if (!prev?.length || !ws?.length) return null;
  const head = (x: number) => c.words[x - 1].slice(0, 3).join(' ').replace(NUM, '');
  const right = head(a), seen = new Set([right]), wrong: string[] = [];
  for (const x of nearAyat(c, [a, a - 1])) {
    const hx = head(x);
    if (!hx || seen.has(hx)) continue;
    seen.add(hx); wrong.push(hx);
    if (wrong.length === 2) break;
  }
  if (wrong.length < 2) return null;
  const opts = shuffle([right, ...wrong]);
  return { k: 'start', a, i: 0, prev: prev.slice(-4).join(' '), opts, right: opts.indexOf(right) };
}
/** What does this ayah mean? Its translation among two others of the surah (short ayat and translations only). */
function transCard(c: KindCtx, a: number): Card | null {
  const t0 = c.trans[a - 1]?.trim(), LONG = 170;
  if (!t0 || t0.length > LONG || c.words[a - 1].length > 18) return null;
  const seen = new Set([t0]), wrong: string[] = [];
  for (const x of nearAyat(c, [a])) {
    const tx = c.trans[x - 1]?.trim();
    if (!tx || tx.length > LONG || seen.has(tx)) continue;
    seen.add(tx); wrong.push(tx);
    if (wrong.length === 2) break;
  }
  if (wrong.length < 2) return null;
  const opts = shuffle([t0, ...wrong]);
  return { k: 'trans', a, i: -1, opts, right: opts.indexOf(t0) };
}
/** Tap the pairs: up to 4 words of the chunk with short, different meanings. */
function matchCard(c: KindCtx, all: [number, number][]): Card | null {
  const ws = new Set<string>(), ms = new Set<string>(), pairs: [number, number][] = [];
  for (const [a, i] of shuffle(all)) {
    const w = c.words[a - 1][i], m = c.meaningOf(a, i).trim();
    if (!m || m.length > 26 || END.test(w) || ws.has(w) || ms.has(m)) continue;
    ws.add(w); ms.add(m); pairs.push([a, i]);
    if (pairs.length === 4) break;
  }
  if (pairs.length < 3) return null;
  const ix = pairs.map((_, k) => k);
  let left = shuffle(ix), right = shuffle(ix);
  if (right.every((v, k) => v === left[k])) right = right.reverse();
  return { k: 'match', pairs, left, right };
}
/** Build the ayah (or 4-7 words of a long one) from a word bank holding two words that belong elsewhere. */
function buildCard(c: KindCtx, a: number): Card | null {
  const ws = c.words[a - 1];
  if (!ws || ws.length < 3) return null;
  const n = ws.length <= 7 ? ws.length : 4 + Math.floor(Math.random() * 4);
  const from = ws.length <= 7 ? 0 : Math.floor(Math.random() * (ws.length - n + 1));
  const span = ws.slice(from, from + n).map((w) => w.replace(NUM, ''));
  const extra = others(c, span[0], ws).map((w) => w.replace(NUM, '')).filter((w) => !span.includes(w)).slice(0, 2);
  if (extra.length < 2) return null;
  return { k: 'order', ayat: false, words: true, a, at: from, extra: 2, pieces: [...span, ...extra].map((text) => ({ label: '', text })) };
}

export function buildCards(c: KindCtx): Card[] {
  const [f, l] = c.range;
  const all: [number, number][] = [];
  for (let a = f; a <= l; a++) c.words[a - 1].forEach((_, i) => all.push([a, i]));
  // Duolingo-length runs, mixed: 6 cards for a short chunk, up to 12 for a long one.
  const total = Math.max(6, Math.min(12, Math.round(all.length / 3) + 3));
  // Weak words come first: a missed word is asked again. A word is asked once per run.
  const weak = weakWords(c.s, f, l).filter(([a, i]) => i < c.words[a - 1].length);
  const used = new Set<string>();
  const spot = (minI: number, maxBack: number, ok: (a: number, i: number) => boolean = () => true): [number, number] | null => {
    const can = all.filter(([a, i]) => i >= minI && i <= c.words[a - 1].length - 1 - maxBack && !used.has(`${a}:${i}`) && ok(a, i));
    const w = weak.filter(([a, i]) => can.some(([x, y]) => x === a && y === i));
    const at = w.length ? pick(w) : can.length ? pick(can) : null;
    if (at) used.add(`${at[0]}:${at[1]}`);
    return at;
  };
  const ayahIn = () => f + Math.floor(Math.random() * (l - f + 1));
  const heard = (a: number, i: number) => !!c.canSay?.(a, i);
  const makers: Record<string, () => Card | null> = {
    mean: () => meanCard(c, all),
    match: () => matchCard(c, all),
    listen: () => wordCard(c, 'listen', spot(0, 1, heard) ?? spot(0, 0, heard)),
    next: () => wordCard(c, 'next', spot(1, 1) ?? spot(1, 0)),
    fill: () => wordCard(c, 'fill', spot(1, 1)),
    start: () => { const a = Math.max(2, ayahIn()); return a <= c.words.length ? startCard(c, a) : null; },
    trans: () => transCard(c, ayahIn()),
    build: () => buildCard(c, ayahIn()),
  };
  const once = new Set(['mean', 'match']);
  const take = (k: string, into: Card[]) => { const x = makers[k](); if (x) { into.push(x); if (once.has(k)) delete makers[k]; } return !!x; };
  // Recognise, then recall, then produce (build and order close the run).
  const first: Card[] = [], mid: Card[] = [], last: Card[] = [];
  for (const k of shuffle(['mean', 'listen', 'match'])) take(k, first);
  take('build', last);
  const order = orderCard(c);
  if (order) last.push(order);
  const recall = ['next', 'fill', 'start', 'trans', 'listen', 'build', 'next', 'fill', 'start', 'trans'];
  let misses = 0;
  for (let k = 0; first.length + mid.length + last.length < total && misses < recall.length; k++) {
    const kind = recall[(k + Math.floor(Math.random() * 2)) % recall.length];
    if (!makers[kind] || !take(kind, mid)) misses++;
  }
  const cards = noTwins([...first, ...spread(mid), ...last]);
  // Spaced comebacks (Duolingo's review): the ayat learned just before this chunk come back first as a warm-up, and an
  // older weak word at the end. Marked "Review"; a wrong one never dims a lamp.
  if (f > 1) {
    const pa = Math.max(1, f - 1 - Math.floor(Math.random() * Math.min(3, f - 1))), ws = c.words[pa - 1] ?? [];
    if (ws.length >= 3) {
      const i = 1 + Math.floor(Math.random() * (ws.length - 2)), wrong = others(c, ws[i], ws);
      if (wrong.length === 2) cards.unshift({ k: 'next', a: pa, i, opts: shuffle([ws[i], ...wrong]), back: true });
    }
    const old = weakWords(c.s, 1, f - 1).filter(([a, i]) => a < f && i > 0 && i < (c.words[a - 1]?.length ?? 0) - 1);
    if (old.length) {
      const [a, i] = pick(old), answer = c.words[a - 1][i], wrong = others(c, answer, c.words[a - 1]);
      if (wrong.length === 2) cards.push({ k: 'fill', a, i, opts: shuffle([answer, ...wrong]), back: true });
    }
  }
  return cards;
}
/** Shuffled so that no two cards of one kind follow each other where another kind can go between. */
function spread(cards: Card[]): Card[] {
  const left = shuffle(cards), out: Card[] = [];
  while (left.length) {
    const k = left.findIndex((x) => x.k !== out[out.length - 1]?.k);
    out.push(left.splice(k < 0 ? 0 : k, 1)[0]);
  }
  return out;
}

/** No kind twice in a row across the groups too: a twin swaps with a later card where neither lands beside its own kind. */
function noTwins(xs: Card[]): Card[] {
  const out = xs.slice();
  const twin = (k: number) => k > 0 && k < out.length && out[k].k === out[k - 1].k;
  for (let i = 1; i < out.length; i++) {
    if (!twin(i)) continue;
    for (let j = i + 1; j < out.length; j++) {
      [out[i], out[j]] = [out[j], out[i]];
      if (![i, i + 1, j, j + 1].some(twin)) break;
      [out[i], out[j]] = [out[j], out[i]];
    }
  }
  return out;
}

/** Put in order: up to 4 consecutive ayat of the chunk, or a single long ayah's three parts. */
function orderCard(c: KindCtx): Card | null {
  const [f, l] = c.range;
  if (l > f) {
    const n = Math.min(4, l - f + 1);
    const start = f + Math.floor(Math.random() * (l - f + 2 - n));
    const pieces = [];
    // Each ayah's words exactly, without the printed ayah number after them (it would give the order away).
    for (let a = start; a < start + n; a++) pieces.push({ label: '', text: c.words[a - 1].join(' ').replace(NUM, '') });
    return { k: 'order', ayat: true, pieces };
  }
  const ws = c.words[f - 1];
  if (ws.length < 6) return null;
  const cut1 = Math.round(ws.length / 3), cut2 = Math.round((2 * ws.length) / 3);
  return { k: 'order', ayat: false, pieces: [ws.slice(0, cut1), ws.slice(cut1, cut2), ws.slice(cut2)].map((p) => ({ label: '', text: p.join(' ').replace(NUM, '') })) };
}
/** A word-bank card on part of a long ayah: the words just before it (up to 3), so it is clear where the part starts. */
export function leadOf(c: KindCtx, card: Extract<Card, { k: 'order' }>): string {
  if (!card.words || !card.a || !card.at) return '';
  const ws = c.words[card.a - 1];
  return (card.at > 3 ? '… ' : '') + ws.slice(Math.max(0, card.at - 3), card.at).join(' ');
}
/** How many pieces an order card's answer has (the word bank's extra tiles left out). */
export const need = (card: Extract<Card, { k: 'order' }>) => card.pieces.length - (card.extra ?? 0);
/** Placed in the right order: by text, so the same word twice may go either way. */
export const inOrder = (card: Extract<Card, { k: 'order' }>, placed: number[]) =>
  placed.length === need(card) && placed.every((v, i) => card.pieces[v].text === card.pieces[i].text);

/** Lamps (src/data/learnLamps.ts): a wrong answer dims one; with none left the run rests (`rest`). */
export interface DrillLamps {
  /** Shown above the bar. */
  row: HTMLElement;
  /** A wrong answer: dims a lamp, returns the lamps still lit. */
  wrong(): number;
  /** The resting panel; `resume` carries on with the next card once a lamp is lit again. */
  rest(resume: () => void): HTMLElement;
}

const GOODS = ['learn.good1', 'learn.good2', 'learn.good3'] as const;
/** "3 in a row!" at 3, 5, 10 and every 5 after (Duolingo's streak inside a lesson). */
export const inRow = (n: number) => n === 3 || (n >= 5 && n % 5 === 0);
/** The speaker of "tap what you hear" (24 box, currentColor), one drawing for the web and the phone. */
export const SPEAKER = '<path d="M4 9.5h3.2L12 5.6v12.8l-4.8-3.9H4z" fill="currentColor"/><path d="M15.6 8.4a5 5 0 0 1 0 7.2M18.2 5.8a8.6 8.6 0 0 1 0 12.4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>';
const speaker = () => {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
  s.innerHTML = SPEAKER;
  return s;
};

/**
 * The run of exercise cards; `done(missed)` when the last one is answered. Drawn from the same state as the phone's
 * own screen (`DrillRun`): pick an answer, then Check; the verdict panel rises with Continue.
 */
export function drills(c: KindCtx, done: (missed: number) => void, lamps?: DrillLamps): HTMLElement {
  const box = h('div', { class: 'lk lk-drill', dir: uiDir() });
  const bar = h('div', { class: 'lk-bar', role: 'progressbar', 'aria-valuemin': '0' }, h('span'));
  const stage = h('div', { class: 'lk-stage', 'aria-live': 'polite' });
  const foot = h('div', { class: 'lk-foot' });
  box.append(lamps ? h('div', { class: 'lk-top' }, bar, lamps.row) : bar, stage, foot);
  let coach: Coach | null = null;
  void coachFor().then((x) => { coach = x; });
  let run: DrillRun | null = null, shown = -1, judged = -1;

  const paint = () => {
    const d = run;
    if (!d) return;
    bar.setAttribute('aria-valuemax', String(d.cards.length));
    bar.setAttribute('aria-valuenow', String(d.right));
    (bar.firstChild as HTMLElement).style.width = `${Math.max(4, d.progress * 100)}%`;
    if (d.resting && lamps) { shown = -1; foot.className = 'lk-foot'; foot.replaceChildren(); stage.replaceChildren(lamps.rest(() => d.resume())); return; }
    if (d.looking) { shown = -1; lookAgain(d); return; }
    const card = d.card;
    if (!card) return;
    const fresh = d.n !== shown;
    shown = d.n;
    stage.classList.toggle('answered', d.answered);
    stage.replaceChildren(h('div', { class: 'lk-card' }, ...body(d, card)));
    if (fresh && !reduced()) popIn(stage.firstElementChild!, { stiffness: 260, damping: 22 });
    if (fresh && card.k === 'listen') setTimeout(() => { if (d.card === card) void c.sayWord(card.a, card.i); }, 300);
    if (d.answered) { if (judged !== d.n) { judged = d.n; verdict(d, card); } } else { judged = -1; checkRow(d, card); }
  };

  const tap = (f: () => void) => () => { haptic(6); f(); };
  function optBtn(d: DrillRun, k: number, label: Node, right: number, extra = '') {
    const st = d.answered ? (k === right ? ' right' : k === d.chosen ? ' wrong' : '') : k === d.chosen ? ' sel' : '';
    return h('button', { class: `lk-opt${extra}${st}`, 'aria-pressed': String(k === d.chosen), onclick: tap(() => d.select(k)) }, label);
  }
  const blankOf = (d: DrillRun, answer: string, pick: string, keep: string) =>
    h('span', { class: `lk-blank${d.answered ? ' filled' : pick ? ' sel' : ''}` }, d.answered ? answer : pick || keep);

  function body(d: DrillRun, card: Card): Node[] {
    const q = (key: Parameters<typeof lt>[0]) => h('p', { class: 'lk-q' }, lt(key));
    if (card.k === 'match') return matchBody(d, card);
    if (card.k === 'order') return orderBody(d, card);
    const right = rightOf(c, card);
    const opts = (labels: Node[], extra = '') => h('div', { class: 'lk-opts' }, ...labels.map((l, k) => optBtn(d, k, l, right, extra)));
    const pick = d.chosen >= 0 && card.k !== 'mean' ? card.opts[d.chosen] : '';
    if (card.k === 'mean') return [q('learn.qMeans'), h('p', { class: 'lk-meant' }, `“${c.meaningOf(card.a, card.i)}”`), opts(card.opts.map(([a, i]) => ar(c.words[a - 1][i])))];
    if (card.k === 'trans') {
      return [q('learn.qTrans'), h('p', { class: 'lk-ayahref' }, c.refOf(card.a)), h('p', { class: 'lk-line lk-whole', lang: 'ar', dir: 'rtl' }, c.words[card.a - 1].join(' ')),
        opts(card.opts.map((t) => h('span', { lang: c.tr.lang, dir: c.tr.dir }, t)), ' lk-opt-tr')];
    }
    if (card.k === 'start') {
      return [q('learn.qStart'),
        h('p', { class: 'lk-line lk-prev', lang: 'ar', dir: 'rtl' }, h('span', { class: 'lk-more' }, '… '), card.prev),
        h('p', { class: 'lk-ayahref' }, c.refOf(card.a)),
        h('p', { class: 'lk-line', lang: 'ar', dir: 'rtl' }, blankOf(d, card.opts[right], pick, '……'), ' ', h('span', { class: 'lk-more' }, '…')),
        opts(card.opts.map((t) => ar(t)))];
    }
    const back = card.back ? [h('p', { class: 'lk-back' }, lt('learn.reviewKicker'))] : [];
    if (card.k === 'listen') {
      return [...back, q('learn.qListen'),
        h('button', { class: 'lk-say', 'aria-label': lt('learn.qListen'), onclick: () => void c.sayWord(card.a, card.i) }, speaker()),
        opts(card.opts.map((w) => ar(w)))];
    }
    const ws = c.words[card.a - 1], blank = blankOf(d, ws[card.i], pick, ws[card.i]);
    const line = h('p', { class: 'lk-line', lang: 'ar', dir: 'rtl' },
      ...ws.flatMap((w, i) => i === card.i ? [blank, ' '] : card.k === 'next' && i > card.i ? [] : [w, ' ']),
      card.k === 'next' ? h('span', { class: 'lk-more' }, '…') : '');
    return [...back, q(card.k === 'next' ? 'learn.qNext' : 'learn.qFill'), h('p', { class: 'lk-ayahref' }, c.refOf(card.a)), line, opts(card.opts.map((w) => ar(w)))];
  }

  function matchBody(d: DrillRun, card: Extract<Card, { k: 'match' }>): Node[] {
    const tile = (side: 'l' | 'r', p: number) => {
      const [a, i] = card.pairs[p];
      const found = d.found.includes(p), sel = d.pickM?.side === side && d.pickM.k === p, bad = d.flash?.[side === 'l' ? 0 : 1] === p;
      return h('button', { class: `lk-opt lk-pair${found ? ' done' : sel ? ' sel' : bad ? ' wrong' : ''}`, disabled: found, onclick: tap(() => d.pair(side, p)) },
        side === 'l' ? ar(c.words[a - 1][i]) : h('span', { dir: 'ltr', lang: 'en' }, c.meaningOf(a, i).trim()));
    };
    return [h('p', { class: 'lk-q' }, lt('learn.qMatch')), h('div', { class: 'lk-pairs' },
      h('div', { class: 'lk-pcol' }, ...card.left.map((p) => tile('l', p))),
      h('div', { class: 'lk-pcol' }, ...card.right.map((p) => tile('r', p))))];
  }

  const lead = (card: Extract<Card, { k: 'order' }>) => leadOf(c, card);
  function orderBody(d: DrillRun, card: Extract<Card, { k: 'order' }>): Node[] {
    const w = card.words ? ' w' : '';
    const piece = (i: number, st: string, on?: () => void) => h('button', { class: `lk-piece${w}${st}`, onclick: on ? tap(on) : undefined }, ar(card.pieces[i].text));
    const slots = d.answered
      ? (d.ok ? d.placedAt.map((i) => piece(i, ' right')) : card.pieces.slice(0, need(card)).map((p, k) => piece(k, card.pieces[d.placedAt[k]]?.text === p.text ? ' right' : ' wrong')))
      : d.placed.map((i, k) => piece(i, '', () => d.unplace(k)));
    // Word bank: a placed word leaves its ghost in the bank (the bank never jumps); ayat and parts leave it.
    const pool = d.answered ? [] : d.mix.flatMap((i) => !d.placed.includes(i) ? [piece(i, '', () => d.place(i))]
      : card.words ? [h('span', { class: 'lk-piece w gone', 'aria-hidden': 'true' }, ar(card.pieces[i].text))] : []);
    const a = card.a ?? 0, whole = card.words && a && need(card) === c.words[a - 1].length && c.trans[a - 1];
    return [h('p', { class: 'lk-q' }, lt(card.words ? 'learn.qBuild' : card.ayat ? 'learn.qOrder' : 'learn.qOrderParts')),
      ...(card.words && a ? [h('p', { class: 'lk-ayahref' }, c.refOf(a))] : []),
      ...(whole ? [h('p', { class: 'lk-trans lk-hint', lang: c.tr.lang, dir: c.tr.dir }, c.trans[a - 1])] : []),
      ...(lead(card) ? [h('p', { class: 'lk-line lk-prev', lang: 'ar', dir: 'rtl' }, lead(card), h('span', { class: 'lk-more' }, ' …'))] : []),
      h('div', { class: `lk-slots${w}${slots.length ? '' : ' empty'}`, dir: card.words ? 'rtl' : undefined }, ...slots),
      h('div', { class: `lk-pool${w}`, dir: card.words ? 'rtl' : undefined }, ...pool)];
  }

  function checkRow(d: DrillRun, card: Card) {
    if (card.k === 'match') { foot.className = 'lk-foot'; foot.replaceChildren(); return; }
    foot.className = 'lk-foot ready';
    foot.replaceChildren(h('button', { class: 'primary lk-check', disabled: !d.ready, onclick: () => d.check() }, lt('learn.check')));
  }

  function answerOf(d: DrillRun, card: Card): (Node | string)[] | null {
    if (d.ok || card.k === 'match') return null;
    if (card.k === 'order') return [lt('learn.rightOrder')];
    if (card.k === 'trans') return [h('span', { lang: c.tr.lang, dir: c.tr.dir }, card.opts[card.right])];
    if (card.k === 'start') return [lt('learn.answerIs'), ' ', ar(card.opts[card.right])];
    const mean = card.k !== 'mean' ? c.meaningOf(card.a, card.i).trim() : '';
    return [lt('learn.answerIs'), ' ', ar(c.words[card.a - 1][card.i]), ...(mean ? [h('span', { class: 'lk-ansmean', dir: 'ltr', lang: 'en' }, `“${mean}”`)] : [])];
  }

  function verdict(d: DrillRun, card: Card) {
    foot.className = `lk-foot show ${d.ok ? 'good' : 'bad'}${coach ? ' with-coach' : ''}`;
    const cont = h('button', { class: 'primary lk-continue', onclick: () => d.next() }, lt('learn.continue'));
    const ans = answerOf(d, card);
    const title = d.ok ? (inRow(d.streak) ? ct('c.combo', { n: d.streak }) : lt(GOODS[d.right % 3])) : lt('learn.notQuite');
    foot.replaceChildren(
      ...(coach ? [h('span', { class: 'lk-coach-box', 'aria-hidden': 'true' }, coach.el)] : []),
      h('div', { class: 'lk-verdict' }, h('strong', {}, title), ans ? h('span', { class: 'lk-answer' }, ...ans) : ''),
      cont);
    if (!reduced()) popIn(foot.firstElementChild!);
    setTimeout(() => cont.focus(), 30);
    const x = coach;
    if (x) setTimeout(() => { if (!d.ok) x.encourage(); else if (inRow(d.streak)) { x.face('star', 1800); x.cheer(1500); } else x.happy(); }, 120);
  }

  /** Before reciting: each word missed once more, with its meaning; tap to hear it. */
  function lookAgain(d: DrillRun) {
    foot.className = 'lk-foot';
    foot.replaceChildren();
    const go = h('button', { class: 'primary lk-continue', onclick: () => d.finish() }, lt('learn.fixGo'));
    stage.replaceChildren(h('div', { class: 'lk-card lk-fix' },
      h('p', { class: 'lk-q' }, lt('learn.fixTitle')),
      h('p', { class: 'muted small' }, lt('learn.fixSub')),
      h('div', { class: 'lk-fixlist' }, ...d.slips.map(([a, i], k) => {
        const mean = c.meaningOf(a, i).trim();
        const b = h('button', { class: 'lk-fixw', style: `--d:${k * 70}ms`, onclick: () => { squash(b, 0.12); void c.sayWord(a, i); } },
          ar(c.words[a - 1][i]), h('span', { class: 'lk-gloss', dir: 'ltr', lang: 'en' }, mean || '·'), h('span', { class: 'lk-fixref' }, c.refOf(a)));
        return b;
      })),
      go));
    if (!reduced()) popIn(stage.firstElementChild!, { stiffness: 260, damping: 22 });
    setTimeout(() => go.focus(), 30);
  }

  run = new DrillRun(c, done, lamps ? { wrong: () => lamps.wrong() } : null, paint);
  paint();
  return box;
}

/**
 * The same run of exercise cards as state, for the web above and the phone's own screen
 * (src/native/screens/hifzLesson.ts): the screen is drawn from these fields and calls the methods; `changed` asks for
 * a repaint. Every card is answered by picking (an option, pieces in order, pairs) and then Check.
 */
export class DrillRun {
  readonly cards: Card[];
  readonly queue: Card[];
  card: Card | null = null;
  right = 0; missed = 0; lit = 1; streak = 0; n = 0;
  /** answered: the verdict is showing (`ok`); `chosen` the option picked (index into opts), free to change until Check */
  answered = false; ok = false; chosen = -1;
  /** order cards: pieces placed (indices into pieces), the bank's order; after Check, `placedAt` as it was */
  placed: number[] = []; mix: number[] = []; placedAt: number[] = [];
  /** match cards: the pairs found (indices into pairs), the tile picked first, a wrong pair showing [left, right] */
  found: number[] = []; pickM: { side: 'l' | 'r'; k: number } | null = null; flash: [number, number] | null = null;
  resting = false; looking = false;
  readonly slips: [number, number][] = [];
  private retried = new Set<Card>();
  private flashT = 0;
  /** a new lesson's run: wrong answers dim the lamps (the lamp row shows beside the bar) */
  get usesLamps(): boolean { return !!this.lamps; }
  constructor(readonly c: KindCtx, private done: (missed: number) => void, private lamps: { wrong(): number } | null, private changed: () => void) {
    this.cards = buildCards(c);
    this.queue = this.cards.slice();
    if (!this.cards.length) { queueMicrotask(() => done(0)); return; }
    this.next();
  }
  private shownAt = 0;
  get progress() { return this.cards.length ? Math.min(1, this.right / this.cards.length) : 0; }
  /** Check can be pressed: an option picked, or the answer's pieces all placed. Pairs need no Check. */
  get ready(): boolean {
    const k = this.card;
    if (!k || this.answered || k.k === 'match') return false;
    return k.k === 'order' ? this.placed.length === need(k) : this.chosen >= 0;
  }
  /** The right answer of a choice card (index into opts), else -1. */
  rightOpt(): number { const k = this.card; return k && 'opts' in k ? rightOf(this.c, k) : -1; }
  /** "3 in a row" is showing on this verdict. */
  get inRow(): boolean { return this.answered && this.ok && inRow(this.streak); }
  private slip(at: [number, number] | null) { if (at && !this.slips.some(([a, i]) => a === at[0] && i === at[1])) this.slips.push(at); }
  private verdict(ok: boolean) {
    const card = this.card!;
    this.answered = true; this.ok = ok;
    this.streak = ok ? this.streak + 1 : 0;
    // the time the question took, in the anonymous daily counts (kind, right or not, a bucket of seconds; nothing else)
    { const t = (performance.now() - this.shownAt) / 1000; mark(`ev:qh-${card.k}-${ok ? 'r' : 'w'}-${t < 5 ? '5' : t < 10 ? '10' : t < 20 ? '20' : t < 40 ? '40' : 'x'}`); }
    if (ok) { this.right++; sfx.right(Math.min(this.streak, 4)); haptic(8); } else {
      sfx.wrong(); haptic(30);
      this.missed++;
      if (!this.retried.has(card)) { this.retried.add(card); this.queue.push(card); }
      this.slip(wordOf(card));
      if (this.lamps && !('back' in card && card.back)) this.lit = this.lamps.wrong();
    }
    this.changed();
  }
  /** Pick an option; it can change until Check. */
  select(k: number) {
    if (!this.card || !('opts' in this.card) || this.answered) return;
    this.chosen = this.chosen === k ? -1 : k;
    this.changed();
  }
  check() {
    const card = this.card;
    if (!card || !this.ready) return;
    if (card.k === 'order') { this.placedAt = this.placed.slice(); this.verdict(inOrder(card, this.placed)); return; }
    if (card.k === 'match') return;
    const ok = this.chosen === rightOf(this.c, card), at = wordOf(card);
    if (at) {
      if (ok) { markStrong(this.c.s, at[0], at[1]); void this.c.sayWord(at[0], at[1]); } else {
        markWeak(this.c.s, at[0], at[1]);
        setTimeout(() => void this.c.sayWord(at[0], at[1]), 350);
      }
    }
    this.verdict(ok);
  }
  place(i: number) { if (this.answered || this.placed.includes(i)) return; this.placed.push(i); this.changed(); }
  unplace(k: number) { if (this.answered) return; this.placed.splice(k, 1); this.changed(); }
  /** Pairs: a tile of one side, then one of the other. A right pair stays matched and is said; a wrong one shows
   * red for a moment, and its word is looked at again before reciting (no lamp: pairs are for learning). */
  pair(side: 'l' | 'r', p: number) {
    const card = this.card;
    if (!card || card.k !== 'match' || this.answered || this.found.includes(p)) return;
    const first = this.pickM;
    if (!first || first.side === side) { this.pickM = first?.side === side && first.k === p ? null : { side, k: p }; this.changed(); return; }
    this.pickM = null;
    if (first.k === p) {
      this.found.push(p);
      const [a, i] = card.pairs[p];
      markStrong(this.c.s, a, i); void this.c.sayWord(a, i);
      if (this.found.length === card.pairs.length) { this.verdict(true); return; }
      feel('tap'); // a pair found (the tile itself gave no tick: hx)
    } else {
      const l = side === 'l' ? p : first.k, r = side === 'l' ? first.k : p;
      const [a, i] = card.pairs[l];
      this.flash = [l, r]; feel('reject');
      markWeak(this.c.s, a, i); this.slip([a, i]);
      clearTimeout(this.flashT);
      this.flashT = window.setTimeout(() => { this.flash = null; this.changed(); }, 650);
    }
    this.changed();
  }
  next() {
    this.answered = false; this.ok = false; this.chosen = -1; this.placed = []; this.placedAt = [];
    this.found = []; this.pickM = null; this.flash = null;
    if (this.lamps && this.lit <= 0 && this.queue.length) { this.resting = true; this.changed(); return; }
    this.resting = false;
    const card = this.queue.shift() ?? null;
    if (!card) {
      this.card = null;
      if (this.slips.length && !this.looking) { this.looking = true; this.changed(); } else this.done(this.missed);
      return;
    }
    this.card = card; this.n++; this.shownAt = performance.now();
    if (card.k === 'order') {
      let mix = shuffle(card.pieces.map((_, i) => i));
      if (mix.every((v, i) => v === i)) mix = mix.reverse();
      this.mix = mix;
    }
    this.changed();
  }
  /** A lamp is lit again: on with the next card. */
  resume() { this.lit = 1; this.next(); }
  /** Done looking at the words missed: on to reciting. */
  finish() { this.done(this.missed); }
}
