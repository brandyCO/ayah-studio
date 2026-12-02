// The questions of a course lesson, made from sourced items only (courseLesson.ts plays them). A question never alters
// a text: Quran and hadith words are split only at their spaces; wrong choices are real words, meanings, titles or
// lessons of other items, never invented ones. Each item has its own makers; a lesson's round decides which.
import type { Hadith } from '../data/courses';
import { ct } from '../i18n/course';
import { h } from './dom';

export interface Opt { label: string; ar?: boolean }
export type Card =
  | { k: 'read'; key: string; el: () => HTMLElement; item: number }
  | { k: 'choice'; key: string; prompt: string; body?: () => HTMLElement; opts: Opt[]; right: number; item: number }
  | { k: 'order'; key: string; prompt: string; body?: () => HTMLElement; pieces: string[]; ar: boolean; item: number }
  | { k: 'match'; key: string; prompt: string; pairs: [Opt, Opt][]; item: number };

export const shuffle = <T>(xs: T[], rnd = Math.random): T[] => {
  const a = xs.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
/** A seeded random (each round of a coin asks other questions). */
export function seeded(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const arSpan = (text: string, cls = '') => h('span', { class: `cc-ar ${cls}`, lang: 'ar', dir: 'rtl' }, text);
const words = (t: string) => t.split(/\s+/).filter(Boolean);
/** `right` among up to `n - 1` others (distinct, not equal to it), shuffled: the choice card's options and answer. */
function choice(right: string, others: string[], rnd: () => number, n = 3): { opts: string[]; right: number } | null {
  const pool = shuffle([...new Set(others.filter((o) => o && o !== right))], rnd).slice(0, n - 1);
  if (!pool.length) return null;
  const opts = shuffle([right, ...pool], rnd);
  return { opts, right: opts.indexOf(right) };
}

// ---------- Hadith ----------

/** The Arabic words of a hadith after its intro (the narrator's line), as written. */
function body(x: Hadith): string[] {
  const all = words(x.a).filter((w) => !/^[٠-٩]+$/.test(w)); // ayah numbers in the adhkar's Quran are not words
  const intro = words(x.an ?? '');
  const starts = intro.length && intro.every((w, i) => all[i] === w);
  return starts ? all.slice(intro.length) : all;
}

export function hadithCard(x: Hadith): HTMLElement {
  const dir = x.f ? 'ltr' : undefined;
  return h('div', { class: 'cc-hadith' },
    x.ti ? h('p', { class: 'cc-kicker' }, x.ti) : '',
    h('p', { class: 'cc-ar-block', lang: 'ar', dir: 'rtl' }, x.a),
    x.t !== x.a ? h('p', { class: 'cc-tr', dir }, x.t) : '', // in Arabic the text is the hadith itself
    h('p', { class: 'cc-src muted small' }, ct('c.source', { s: x.s }), x.g ? ` · ${x.g}` : '', x.f ? ` · ${ct('c.english')}` : ''));
}

export function hadithCards(items: Hadith[], i: number, round: number, rnd: () => number, foreign: string[]): Card[] {
  const x = items[i];
  const key = `hadith:${x.id}`;
  const others = items.filter((_, k) => k !== i);
  const out: Card[] = [];
  const text = () => h('div', { class: 'cc-quote' }, h('p', { class: 'cc-tr' }, x.t));
  const arText = () => h('div', { class: 'cc-quote' }, arSpan(x.a, 'cc-ar-block'));
  const bw = body(x);
  // Round 0 meets the hadith; later rounds ask about it, harder each time.
  if (round === 0) out.push({ k: 'read', key, item: i, el: () => h('div', {}, h('p', { class: 'cc-kicker' }, ct('c.newHadith')), hadithCard(x)) });
  const makers: (() => Card | null)[] = [
    () => { const c = choice(x.ti, others.map((o) => o.ti), rnd); return c && x.ti ? { k: 'choice', key, item: i, prompt: ct('c.qTitle'), body: text, opts: c.opts.map((label) => ({ label })), right: c.right } : null; },
    () => {
      const mine = x.h?.length ? x.h[Math.floor(rnd() * x.h.length)] : '';
      const c = mine ? choice(mine, foreign, rnd) : null;
      return c ? { k: 'choice', key, item: i, prompt: ct('c.qLesson'), body: text, opts: c.opts.map((label) => ({ label })), right: c.right } : null;
    },
    () => { const c = x.n ? choice(x.n, others.map((o) => o.n), rnd) : null; return c ? { k: 'choice', key, item: i, prompt: ct('c.qWho'), body: text, opts: c.opts.map((label) => ({ label })), right: c.right } : null; },
    () => { const c = choice(x.s, others.map((o) => o.s), rnd); return c ? { k: 'choice', key, item: i, prompt: ct('c.qWhere'), body: text, opts: c.opts.map((label) => ({ label })), right: c.right } : null; },
    () => {
      if (x.f === undefined && document.documentElement.lang === 'ar') return null; // the meaning is the text itself
      const c = choice(x.t, others.map((o) => o.t).filter((t) => t.length < x.t.length * 2.2), rnd);
      return c && bw.length <= 40 ? { k: 'choice', key, item: i, prompt: ct('c.qMeaning'), body: arText, opts: c.opts.map((label) => ({ label })), right: c.right } : null;
    },
    () => {
      if (bw.length < 5) return null;
      const at = 2 + Math.floor(rnd() * Math.min(bw.length - 3, 12));
      const c = choice(bw[at], bw.filter((_, k) => k !== at), rnd);
      return c ? { k: 'choice', key, item: i, prompt: ct('c.qNext'), body: () => h('div', { class: 'cc-quote' }, arSpan(`${bw.slice(0, at).join(' ')} …`, 'cc-ar-block')), opts: c.opts.map((label) => ({ label, ar: true })), right: c.right } : null;
    },
    () => {
      if (bw.length < 4 || bw.length > 40) return null;
      const at = Math.floor(rnd() * bw.length);
      const c = choice(bw[at], bw.filter((_, k) => k !== at), rnd);
      return c ? { k: 'choice', key, item: i, prompt: ct('c.qFill'), body: () => h('div', { class: 'cc-quote' }, arSpan([...bw.slice(0, at), '＿＿', ...bw.slice(at + 1)].join(' '), 'cc-ar-block')), opts: c.opts.map((label) => ({ label, ar: true })), right: c.right } : null;
    },
    () => {
      if (bw.length < 6 || bw.length > 18) return null;
      const n = bw.length <= 9 ? 3 : 4;
      const pieces = Array.from({ length: n }, (_, k) => bw.slice(Math.floor((k * bw.length) / n), Math.floor(((k + 1) * bw.length) / n)).join(' '));
      return new Set(pieces).size === n ? { k: 'order', key, item: i, prompt: ct('c.qOrder'), body: text, pieces, ar: true } : null;
    },
    () => {
      const w = x.aw ?? [];
      if (document.documentElement.lang !== 'ar' || w.length < 3) return null;
      return { k: 'match', key, item: i, prompt: ct('c.qMatch'), pairs: shuffle(w, rnd).slice(0, 4).map(([a, b]) => [{ label: a, ar: true }, { label: b, ar: true }]) };
    },
  ];
  // Easier makers first in early rounds (title, lesson, who); the Arabic ones later.
  const order = round <= 1 ? [0, 1, 2, 4, 3, 5] : round === 2 ? [5, 6, 1, 7, 4, 8, 0] : [7, 6, 5, 8, 1, 4, 2];
  for (const m of order) {
    const c = makers[m]();
    if (c) { out.push(c); if (out.length >= (round === 0 ? 3 : 2)) break; }
  }
  return out;
}

// ---------- Quran (Understand and Arabic) ----------

/** One ayah with what a lesson needs: its words, their meanings, its translation, a way to hear it. */
export interface Ayah { s: number; a: number; ref: string; words: string[]; glosses: string[]; tr: string; trDir: string; play: () => void }

const playBtn = (play: () => void) => h('button', { class: 'cc-play', type: 'button', 'aria-label': ct('c.play'), onclick: play },
  h('span', { 'aria-hidden': 'true' }, '▶'));
/** The ayah's words without its ayah-number glyph (the number is not a word of the ayah). */
export const ayahWords = (ws: string[]) => ws.map((w) => w.replace(/\s*[٠-٩]+$/, ''));

export function ayahCard(x: Ayah, kicker = ct('c.newAyah')): HTMLElement {
  return h('div', { class: 'cc-ayah' },
    h('p', { class: 'cc-kicker' }, kicker, ' · ', x.ref),
    h('div', { class: 'cc-tiles', dir: 'rtl' }, ...ayahWords(x.words).map((w, k) =>
      h('span', { class: 'cc-tile' }, arSpan(w), h('small', { dir: 'ltr', lang: 'en' }, x.glosses[k] || '·')))),
    h('p', { class: 'cc-tr', dir: x.trDir }, x.tr),
    playBtn(x.play));
}

export function ayahCards(items: Ayah[], i: number, round: number, rnd: () => number): Card[] {
  const x = items[i];
  const key = `ayah:${x.s}:${x.a}`;
  const ws = ayahWords(x.words);
  const out: Card[] = [];
  const quote = () => h('div', { class: 'cc-quote' }, arSpan(ws.join(' '), 'cc-ar-block'), h('p', { class: 'cc-ref muted small' }, x.ref));
  if (round === 0) out.push({ k: 'read', key, item: i, el: () => ayahCard(x) });
  const others = items.filter((_, k) => k !== i);
  const wordAt = () => { const k = Math.floor(rnd() * ws.length); return { k, w: ws[k], g: x.glosses[k] }; };
  const makers: (() => Card | null)[] = [
    () => { const c = choice(x.tr, others.map((o) => o.tr), rnd); return c ? { k: 'choice', key, item: i, prompt: ct('c.qMeaning'), body: () => h('div', {}, quote(), playBtn(x.play)), opts: c.opts.map((label) => ({ label })), right: c.right } : null; },
    () => { const { w, g } = wordAt(); const c = g ? choice(w, ws.filter((y, k) => y !== w && x.glosses[k] !== g), rnd) : null; return c ? { k: 'choice', key, item: i, prompt: ct('c.qWhichWord', { m: g }), opts: c.opts.map((label) => ({ label, ar: true })), right: c.right } : null; },
    () => { const { w, g } = wordAt(); const c = g ? choice(g, x.glosses.filter((y) => y !== g), rnd) : null; return c ? { k: 'choice', key, item: i, prompt: ct('c.qWordMeans'), body: () => h('div', { class: 'cc-quote' }, arSpan(w, 'cc-ar-big')), opts: c.opts.map((label) => ({ label })), right: c.right } : null; },
    () => {
      if (ws.length < 4) return null;
      const at = 1 + Math.floor(rnd() * (ws.length - 1));
      const c = choice(ws[at], [...ws.filter((_, k) => k !== at), ...others.flatMap((o) => ayahWords(o.words))], rnd);
      return c ? { k: 'choice', key, item: i, prompt: ct('c.qNext'), body: () => h('div', { class: 'cc-quote' }, arSpan(`${ws.slice(0, at).join(' ')} …`, 'cc-ar-block'), h('p', { class: 'cc-ref muted small' }, x.ref)), opts: c.opts.map((label) => ({ label, ar: true })), right: c.right } : null;
    },
    () => {
      if (ws.length < 3) return null;
      const at = Math.floor(rnd() * ws.length);
      const c = choice(ws[at], others.flatMap((o) => ayahWords(o.words)), rnd);
      return c ? { k: 'choice', key, item: i, prompt: ct('c.qFill'), body: () => h('div', { class: 'cc-quote' }, arSpan([...ws.slice(0, at), '＿＿', ...ws.slice(at + 1)].join(' '), 'cc-ar-block'), h('p', { class: 'cc-ref muted small' }, x.ref)), opts: c.opts.map((label) => ({ label, ar: true })), right: c.right } : null;
    },
    () => {
      const c = choice(ws.join(' '), others.map((o) => ayahWords(o.words).join(' ')), rnd);
      return c ? { k: 'choice', key, item: i, prompt: ct('c.qListen'), body: () => h('div', { class: 'cc-listen' }, playBtn(x.play)), opts: c.opts.map((label) => ({ label, ar: true })), right: c.right } : null;
    },
    () => {
      if (ws.length < 4 || ws.length > 24) return null;
      const n = ws.length <= 8 ? 3 : 4;
      const pieces = Array.from({ length: n }, (_, k) => ws.slice(Math.floor((k * ws.length) / n), Math.floor(((k + 1) * ws.length) / n)).join(' '));
      return new Set(pieces).size === n ? { k: 'order', key, item: i, prompt: ct('c.qOrder'), body: () => h('div', { class: 'cc-quote' }, h('p', { class: 'cc-tr', dir: x.trDir }, x.tr), h('p', { class: 'cc-ref muted small' }, x.ref)), pieces, ar: true } : null;
    },
    () => {
      if (ws.length < 2 || ws.length > 8 || x.glosses.some((g) => !g)) return null;
      return new Set(x.glosses).size === ws.length ? { k: 'order', key, item: i, prompt: ct('c.qBuild'), body: quote, pieces: x.glosses.slice(0, ws.length), ar: false } : null;
    },
    () => {
      const pairs = shuffle(ws.map((w, k) => [w, x.glosses[k]] as [string, string]).filter(([, g]) => g), rnd);
      const seenW = new Set<string>(), seenG = new Set<string>();
      const uniq = pairs.filter(([w, g]) => !seenW.has(w) && !seenG.has(g) && seenW.add(w) && seenG.add(g)).slice(0, 4);
      return uniq.length >= 3 ? { k: 'match', key, item: i, prompt: ct('c.qMatch'), pairs: uniq.map(([w, g]) => [{ label: w, ar: true }, { label: g }]) } : null;
    },
  ];
  const order = round <= 1 ? [0, 2, 1, 5, 8] : round === 2 ? [3, 4, 8, 7, 5, 0] : [6, 4, 3, 7, 1, 2];
  for (const m of order) {
    const c = makers[m]();
    if (c) { out.push(c); if (out.length >= (round === 0 ? 3 : 2)) break; }
  }
  return out;
}

// ---------- Arabic: words and letters ----------

/** A frequent Quran word, with its meaning where it first appears and that ayah. */
export interface Word { w: string; gloss: string; ayah: Ayah; at: number; count: number }

export function wordCards(items: Word[], i: number, round: number, rnd: () => number): Card[] {
  const x = items[i];
  const key = `word:${x.ayah.s}:${x.ayah.a}:${x.at}`;
  const others = items.filter((_, k) => k !== i && items[k].gloss !== x.gloss);
  const out: Card[] = [];
  if (round === 0) out.push({ k: 'read', key, item: i, el: () => h('div', { class: 'cc-word' },
    h('p', { class: 'cc-kicker' }, ct('c.newWord')), arSpan(x.w, 'cc-ar-big'), h('p', { class: 'cc-gloss', lang: 'en', dir: 'ltr' }, x.gloss),
    h('div', { class: 'cc-quote' }, arSpan(ayahWords(x.ayah.words).join(' '), 'cc-ar-block'), h('p', { class: 'cc-ref muted small' }, x.ayah.ref)), playBtn(x.ayah.play)) });
  const ws = ayahWords(x.ayah.words);
  const makers: (() => Card | null)[] = [
    () => { const c = choice(x.gloss, others.map((o) => o.gloss), rnd); return c ? { k: 'choice', key, item: i, prompt: ct('c.qWordMeans'), body: () => h('div', { class: 'cc-quote' }, arSpan(x.w, 'cc-ar-big')), opts: c.opts.map((label) => ({ label })), right: c.right } : null; },
    () => { const c = choice(x.w, others.map((o) => o.w), rnd); return c ? { k: 'choice', key, item: i, prompt: ct('c.qWhichWord', { m: x.gloss }), opts: c.opts.map((label) => ({ label, ar: true })), right: c.right } : null; },
    () => {
      const c = choice(ws[x.at], others.map((o) => o.w), rnd);
      return c ? { k: 'choice', key, item: i, prompt: ct('c.qFill'), body: () => h('div', { class: 'cc-quote' }, arSpan([...ws.slice(0, x.at), '＿＿', ...ws.slice(x.at + 1)].join(' '), 'cc-ar-block'), h('p', { class: 'cc-ref muted small' }, x.ayah.ref)), opts: c.opts.map((label) => ({ label, ar: true })), right: c.right } : null;
    },
    () => {
      const pick = shuffle([x, ...others], rnd).slice(0, 4);
      const g = new Set(pick.map((p) => p.gloss));
      return g.size === pick.length && pick.length >= 3 ? { k: 'match', key, item: i, prompt: ct('c.qMatch'), pairs: pick.map((p) => [{ label: p.w, ar: true }, { label: p.gloss }]) } : null;
    },
  ];
  const order = round <= 1 ? [0, 1, 3] : [2, 3, 1, 0];
  for (const m of order) {
    const c = makers[m]();
    if (c) { out.push(c); if (out.length >= (round === 0 ? 3 : 2)) break; }
  }
  return out;
}

/** A letter, with Quran words that hold it and words that do not (from the unit's ayat). */
export interface Letter { l: string; has: string[]; starts: string[]; not: string[] }

export function letterCards(items: Letter[], i: number, round: number, rnd: () => number): Card[] {
  const x = items[i];
  const key = `letter:${x.l}`;
  const out: Card[] = [];
  if (round === 0) out.push({ k: 'read', key, item: i, el: () => h('div', { class: 'cc-word' },
    h('p', { class: 'cc-kicker' }, ct('c.newLetter')), arSpan(x.l, 'cc-ar-huge'),
    h('div', { class: 'cc-tiles', dir: 'rtl' }, ...x.starts.slice(0, 3).map((w) => h('span', { class: 'cc-tile' }, arSpan(w))))) });
  const makers: (() => Card | null)[] = [
    () => { const r = x.starts[Math.floor(rnd() * x.starts.length)]; const c = r ? choice(r, x.not, rnd) : null; return c ? { k: 'choice', key, item: i, prompt: ct('c.qStarts', { l: x.l }), opts: c.opts.map((label) => ({ label, ar: true })), right: c.right } : null; },
    () => { const r = x.has[Math.floor(rnd() * x.has.length)]; const c = r ? choice(r, x.not, rnd, 4) : null; return c ? { k: 'choice', key, item: i, prompt: ct('c.qLetter', { l: x.l }), opts: c.opts.map((label) => ({ label, ar: true })), right: c.right } : null; },
    () => {
      const others = items.filter((_, k) => k !== i);
      const pairs = shuffle([x, ...others], rnd).slice(0, 4).map((y) => [{ label: y.l, ar: true }, { label: y.starts[0] ?? y.has[0], ar: true }] as [Opt, Opt]);
      return pairs.length >= 3 && pairs.every((p) => p[1].label) && new Set(pairs.map((p) => p[1].label)).size === pairs.length ? { k: 'match', key, item: i, prompt: ct('c.qMatch'), pairs } : null;
    },
  ];
  const order = round <= 1 ? [0, 1] : [1, 2, 0];
  for (const m of order) {
    const c = makers[m]();
    if (c) { out.push(c); if (out.length >= (round === 0 ? 3 : 2)) break; }
  }
  return out;
}

/** A bottom sheet for the course screens (course picker, guidebook, report). */
export function csheet(cls: string, title: string, ...body: (Node | string)[]): HTMLDialogElement {
  const d = h('dialog', { class: `sheet bottom ${cls}` },
    h('div', { class: 'sheet-head' }, h('h2', {}, title), h('button', { class: 'icon-btn', type: 'button', 'aria-label': '✕', onclick: () => d.close() }, '✕')),
    ...body);
  d.addEventListener('close', () => d.remove());
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  window.addEventListener('hashchange', () => d.close(), { once: true });
  document.body.append(d);
  d.showModal();
  return d;
}
