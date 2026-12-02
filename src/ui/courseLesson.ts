// A course lesson (#/learn/c/{course}/{unit}/{n}): Duolingo's rhythm with our own sourced questions (courseCards.ts).
//   n = 0 … UNIT_ROUNDS - 1   coin ⌊n / ROUNDS⌋, round n % ROUNDS (each round harder, earlier coins mixed back in)
//   n = UNIT_ROUNDS            the unit review: every item of the unit
//   n = 'jump' / 'cp'          a test: skip to this level / the level's checkpoint (no lamps; 3 mistakes allowed)
// A wrong answer dims a lamp, shows the right answer and comes back once at the end; the item is kept as weak and asked
// again in the next lessons. Every answer sheet has a Report flag (report.ts). The end: XP, accuracy and time, then
// the celebration and the Light, as the hifz lessons do.
import './course.css';
import { COINS, ROUNDS, UNIT_ROUNDS, addRound, courseMap, isTopic, hadithUnit, prefetchAfter, type CourseId, type CourseMap, type Hadith, type Unit } from '../data/courses';
import { addFlawless, addLesson, claimGoal } from '../data/journey';
import { dimLamp, lamps } from '../data/learnLamps';
import { loadMeta, loadWordMap, surahText, surahTranslation, surahWordMeanings } from '../data/quran';
import { DEFAULT_RECITER, everyayahUrl, reciterById } from '../data/reciters';
import { currentTranslation, translationInfo } from '../data/translations';
import { displayWords, parseSpans } from '../engine/words';
import { uiRef } from '../i18n';
import { ct, type CourseKey } from '../i18n/course';
import { celebrate, type MomentStat } from './celebrate';
import { ayahCards, ayahWords, hadithCards, letterCards, seeded, shuffle, wordCards, type Ayah, type Card, type Letter, type Opt, type Word } from './courseCards';
import { h, haptic, toast } from './dom';
import { lampRow, lampsOut, spentLabel } from './learnLamps';
import { sfx } from './sfx';

type Kind = Exclude<CourseId, 'memorise'>;
const WEAK = 'courseWeak';
const weakOf = (c: string, u: string): number[] => { try { return (JSON.parse(localStorage.getItem(WEAK) || '{}') as Record<string, number[]>)[`${c}:${u}`] ?? []; } catch { return []; } };
function setWeak(c: string, u: string, idx: number, weak: boolean) {
  try {
    const all = JSON.parse(localStorage.getItem(WEAK) || '{}') as Record<string, number[]>;
    const s = new Set(all[`${c}:${u}`] ?? []);
    if (weak) s.add(idx); else s.delete(idx);
    all[`${c}:${u}`] = [...s].slice(-20);
    localStorage.setItem(WEAK, JSON.stringify(all));
  } catch { /* ignore */ }
}

// ---------- items ----------

let audioEl: HTMLAudioElement | null = null;
function playAyah(s: number, a: number) {
  audioEl?.pause();
  audioEl = new Audio(everyayahUrl(reciterById(DEFAULT_RECITER), s, a));
  void audioEl.play().catch(() => toast(ct('c.offline')));
}

async function ayatOf(ranges: [number, number, number][]): Promise<Ayah[]> {
  const [meta, map] = await Promise.all([loadMeta(), loadWordMap().catch(() => ({} as Record<string, string>))]);
  const tInfo = translationInfo(currentTranslation());
  const out: Ayah[] = [];
  for (const [s, from, to] of ranges) {
    const [ar, tr, wbw] = await Promise.all([surahText(s), surahTranslation(s).catch(() => [] as string[]), surahWordMeanings(s).catch(() => [] as string[])]);
    for (let a = from; a <= to; a++) {
      const words = displayWords(ar[a - 1]);
      const list = (wbw[a - 1] ?? '').split('|');
      const spans = parseSpans(map[`${s}:${a}`]);
      const glosses = words.map((_, i) => spans ? spans.map(([f, l], p) => (i >= f && i <= l ? list[p] : '')).filter(Boolean).join(' ') : list[i] ?? '');
      out.push({ s, a, ref: uiRef(meta[s - 1], a, a), words, glosses, tr: tr[a - 1] ?? '', trDir: tInfo.dir, play: () => playAyah(s, a) });
    }
  }
  return out;
}

async function wordsOf(u: Unit): Promise<Word[]> {
  const ws = u.w ?? [];
  const ayat = await ayatOf(ws.map(([, s, a]) => [s, a, a] as [number, number, number]));
  return ws.map(([w, , , at, count], k) => ({ w, gloss: ayat[k].glosses[at] ?? '', ayah: ayat[k], at, count })).filter((x) => x.gloss);
}

/** Letters met in Al-Fatiha and the last surahs: words that start with each, hold it, and do not. */
async function lettersOf(u: Unit): Promise<Letter[]> {
  const surahs = [1, 108, 109, 110, 111, 112, 113, 114, 103, 105, 106, 107];
  const texts = await Promise.all(surahs.map((s) => surahText(s)));
  const all = [...new Set(texts.flat().flatMap((t) => ayahWords(displayWords(t))))];
  const base = (ch: string) => (/[ٱأإآ]/.test(ch) ? 'ا' : ch);
  const letters = (w: string) => [...w].filter((ch) => /[ء-يٱ]/.test(ch)).map(base);
  return (u.l ?? []).map((l) => ({
    l,
    starts: all.filter((w) => letters(w)[0] === l).slice(0, 12),
    has: all.filter((w) => letters(w).includes(l)).slice(0, 20),
    not: all.filter((w) => !letters(w).includes(l) && w.length <= 8).slice(0, 30),
  }));
}

export type Items = { kind: 'hadith'; items: Hadith[]; foreign: string[] } | { kind: 'ayah'; items: Ayah[] } | { kind: 'word'; items: Word[] } | { kind: 'letter'; items: Letter[] };

export async function itemsOf(c: Kind, map: CourseMap, u: Unit): Promise<Items | null> {
  if (isTopic(c)) {
    const items = await hadithUnit(c, u);
    if (!items?.length) return null;
    // Wrong lessons come from far away (another level's topic), so a wrong choice is never also true of this hadith.
    const all = map.levels.flatMap((lv) => lv.units);
    const far = all[(all.findIndex((x) => x.id === u.id) + Math.floor(all.length / 2)) % all.length];
    const other = far && far.id !== u.id ? await hadithUnit(c, far).catch(() => null) : null;
    prefetchAfter(c, map, u.id);
    return { kind: 'hadith', items, foreign: (other ?? []).flatMap((x) => x.h ?? []) };
  }
  if (c === 'understand') return { kind: 'ayah', items: await ayatOf(u.r ?? []) };
  if (u.l) return { kind: 'letter', items: await lettersOf(u) };
  return { kind: 'word', items: await wordsOf(u) };
}

function cardsFor(it: Items, i: number, round: number, rnd: () => number): Card[] {
  if (it.kind === 'hadith') return hadithCards(it.items, i, round, rnd, it.foreign);
  if (it.kind === 'ayah') return ayahCards(it.items, i, round, rnd);
  if (it.kind === 'word') return wordCards(it.items, i, round, rnd);
  return letterCards(it.items, i, round, rnd);
}
const coinOf = (n: number, i: number) => Math.min(COINS - 1, Math.floor((i * COINS) / n));

/** The cards of one lesson. */
function lessonCards(it: Items, c: string, u: string, step: number, seed: number): Card[] {
  const rnd = seeded(seed);
  const n = it.items.length;
  const idx = Array.from({ length: n }, (_, i) => i);
  if (step >= UNIT_ROUNDS) { // unit review / tests: one hard question per item
    return shuffle(idx, rnd).slice(0, 15).flatMap((i) => cardsFor(it, i, 2 + (i % 2), rnd).filter((x) => x.k !== 'read').slice(0, 1));
  }
  const coin = Math.floor(step / ROUNDS), round = step % ROUNDS;
  const mine = idx.filter((i) => coinOf(n, i) === coin);
  const before = idx.filter((i) => coinOf(n, i) < coin);
  const weak = weakOf(c, u).filter((i) => i < n && !mine.includes(i));
  const back = [...weak, ...shuffle(before, rnd)].filter((v, k, a) => a.indexOf(v) === k).slice(0, round === 0 ? 2 : 4);
  const fresh = mine.map((i) => cardsFor(it, i, round, rnd));
  const reads = fresh.flatMap((cs) => cs.filter((x) => x.k === 'read'));
  const asks = shuffle([...fresh.flatMap((cs) => cs.filter((x) => x.k !== 'read')),
    ...back.flatMap((i) => cardsFor(it, i, Math.max(1, round), rnd).filter((x) => x.k !== 'read').slice(0, 1))], rnd);
  // New items are met first, then the questions, about 12 in all.
  return [...reads, ...asks].slice(0, Math.max(12, reads.length + 6));
}

// ---------- screen ----------

export async function showCourseLesson(root: HTMLElement, c: Kind, unitId: string, which: string): Promise<() => void> {
  root.classList.add('learn', 'cl-screen');
  if (isTopic(c)) root.classList.add('hadithy');
  const map = await courseMap(c);
  const units = map.levels.flatMap((lv) => lv.units);
  const u = units.find((x) => x.id === unitId);
  const test = which === 'jump' || which === 'cp' || which === 'unlock';
  const step = test ? UNIT_ROUNDS : Number(which) || 0;
  const back = () => { location.hash = '#/learn'; };
  if (!u) { back(); return () => {}; }
  root.append(h('div', { class: 'cl-loading', 'aria-busy': 'true' }));
  let it: Items | null = null;
  // A test samples the units it covers: the level's (checkpoint) or the levels before (jump).
  let testItems: Items[] = [];
  try {
    if (test) {
      const lv = map.levels.findIndex((l) => l.units.some((x) => x.id === unitId));
      // unlock: a test on this unit alone opens it early (from Topics), as Duolingo's jump does.
      const pool = which === 'unlock' ? [u] : which === 'cp' ? map.levels[lv].units : map.levels.slice(0, lv).flatMap((l) => l.units);
      const pick = shuffle(pool).slice(0, 3);
      testItems = (await Promise.all(pick.map((x) => itemsOf(c, map, x).catch(() => null)))).filter((x): x is Items => !!x && x.items.length > 0);
      it = testItems[0] ?? null;
    } else it = await itemsOf(c, map, u);
  } catch { it = null; }
  root.replaceChildren();
  if (!it || !it.items.length) {
    root.append(h('div', { class: 'cl-empty' }, h('p', {}, ct('c.offline')), h('button', { class: 'cl-btn', type: 'button', onclick: back }, ct('c.continue'))));
    return () => audioEl?.pause();
  }
  const seed = Date.now() & 0xffffff;
  let cards = test
    ? shuffle(testItems.flatMap((x, k) => lessonCards(x, c, `t${k}`, UNIT_ROUNDS, seed + k).slice(0, testItems.length === 1 ? 12 : 5))).slice(0, 12)
    : lessonCards(it, c, unitId, step, seed + step);
  if (!cards.length) { back(); return () => {}; }
  const total = cards.length;
  const started = Date.now();
  let at = 0, right = 0, asked = 0, mistakes = 0, combo = 0;
  const missed = new Set<Card>();

  const bar = h('i', { class: 'cl-fill' });
  const lampsEl = test ? h('span') : lampRow('cl-lamps');
  const quit = h('button', { class: 'cl-x', type: 'button', 'aria-label': ct('c.quit'), onclick: () => { if (at === 0 || confirm(ct('c.quit'))) back(); } }, '✕');
  const top = h('header', { class: 'cl-top' }, quit, h('div', { class: 'cl-bar' }, bar), lampsEl);
  const stage = h('main', { class: 'cl-stage' });
  const foot = h('footer', { class: 'cl-foot' });
  const comboEl = h('div', { class: 'cl-combo', 'aria-live': 'polite' });
  root.append(top, stage, comboEl, foot);
  const setBar = () => { bar.style.transform = `scaleX(${Math.min(1, at / Math.max(1, cards.length))})`; };

  function next() {
    setBar();
    if (at >= cards.length) { void finish(); return; }
    const card = cards[at];
    const el = h('section', { class: 'cl-card' });
    stage.replaceChildren(el);
    el.animate?.([{ transform: 'translateX(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 250, easing: 'cubic-bezier(.2,.8,.2,1)' });
    foot.replaceChildren();
    if (card.k === 'read') {
      el.append(card.el());
      foot.append(h('button', { class: 'cl-btn go', type: 'button', onclick: () => { haptic(); at++; next(); } }, ct('c.continue')));
      return;
    }
    el.append(h('h2', { class: 'cl-q' }, card.prompt));
    if ('body' in card && card.body) el.append(card.body());
    const check = h('button', { class: 'cl-btn', type: 'button', disabled: true }, ct('c.check'));
    if (card.k === 'choice') {
      let pick = -1;
      const opts = h('div', { class: 'cl-opts' }, ...card.opts.map((o, k) => {
        const b = h('button', { class: `cl-opt${o.ar ? ' ar' : ''}`, type: 'button', lang: o.ar ? 'ar' : undefined, dir: o.ar ? 'rtl' : undefined, onclick: () => {
          haptic(); sfx.tick(); pick = k; opts.querySelectorAll('.cl-opt').forEach((x, j) => x.classList.toggle('on', j === k)); check.disabled = false;
        } }, o.label);
        return b;
      }));
      el.append(opts);
      check.onclick = () => judge(card, pick === card.right, card.opts[card.right]);
      foot.append(check);
    } else if (card.k === 'order') {
      const line = h('div', { class: `cl-line${card.ar ? ' ar' : ''}`, dir: card.ar ? 'rtl' : undefined });
      const bank = h('div', { class: `cl-bank${card.ar ? ' ar' : ''}`, dir: card.ar ? 'rtl' : undefined });
      const chosen: number[] = [];
      const order = shuffle(card.pieces.map((_, k) => k));
      const tiles = card.pieces.map((p, k) => h('button', { class: `cl-piece${card.ar ? ' ar' : ''}`, type: 'button', lang: card.ar ? 'ar' : undefined, onclick: () => {
        haptic(); sfx.tick();
        const t = tiles[k];
        if (t.parentElement === bank) { line.append(t); chosen.push(k); } else { bank.append(t); chosen.splice(chosen.indexOf(k), 1); }
        check.disabled = chosen.length !== card.pieces.length;
      } }, p));
      for (const k of order) bank.append(tiles[k]);
      el.append(line, bank);
      check.onclick = () => judge(card, chosen.every((v, k) => v === k || card.pieces[v] === card.pieces[k]), { label: card.pieces.join(' '), ar: card.ar });
      foot.append(check);
    } else {
      // Match: tap one on each side; a right pair goes quiet, a wrong one is marked and counts as a mistake.
      let left: number | null = null, done = 0, wrong = 0;
      const L = shuffle(card.pairs.map((_, k) => k)), R = shuffle(card.pairs.map((_, k) => k));
      const btn = (o: Opt, side: 'l' | 'r', k: number) => h('button', { class: `cl-opt cl-m${o.ar ? ' ar' : ''}`, type: 'button', lang: o.ar ? 'ar' : undefined, 'data-side': side, 'data-k': String(k) }, o.label);
      const lcol = h('div', { class: 'cl-col' }, ...L.map((k) => btn(card.pairs[k][0], 'l', k)));
      const rcol = h('div', { class: 'cl-col' }, ...R.map((k) => btn(card.pairs[k][1], 'r', k)));
      const grid = h('div', { class: 'cl-match' }, lcol, rcol);
      grid.addEventListener('click', (e) => {
        const b = (e.target as HTMLElement).closest<HTMLButtonElement>('.cl-m');
        if (!b || b.disabled) return;
        const k = Number(b.dataset.k);
        haptic();
        if (b.dataset.side === 'l') { left = k; lcol.querySelectorAll('.cl-m').forEach((x) => x.classList.toggle('on', x === b)); sfx.tick(); return; }
        if (left === null) return;
        if (left === k) {
          sfx.pop(Math.min(++done, 4));
          for (const x of grid.querySelectorAll<HTMLButtonElement>(`.cl-m[data-k="${k}"]`)) { x.disabled = true; x.classList.add('ok'); x.classList.remove('on'); }
          left = null;
          if (done === card.pairs.length) judge(card, wrong === 0, null);
        } else {
          wrong++; haptic(30);
          b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 450);
        }
      });
      el.append(grid);
    }
  }

  function judge(card: Card, ok: boolean, answer: Opt | null) {
    asked++;
    if (ok) {
      right++; combo++;
      sfx.pop(Math.min(combo, 4)); haptic(10);
      if (!missed.has(card)) setWeak(c, unitId, card.item, false);
      if ([3, 5, 10, 15].includes(combo)) {
        comboEl.textContent = ct('c.combo', { n: combo });
        comboEl.classList.remove('show'); void comboEl.offsetWidth; comboEl.classList.add('show');
      }
    } else {
      combo = 0; mistakes++; haptic(30);
      setWeak(c, unitId, card.item, true);
      if (!missed.has(card)) { missed.add(card); cards.push(card); } // it comes back once at the end
      if (!test) dimLamp();
    }
    const sheet = h('div', { class: `cl-sheet ${ok ? 'good' : 'bad'}`, role: 'status' },
      h('div', { class: 'cl-sheet-t' },
        h('strong', {}, ok ? ct((['c.good1', 'c.good2', 'c.good3'] as CourseKey[])[right % 3]) : ct('c.answer')),
        h('button', { class: 'cl-flag', type: 'button', onclick: () => void import('./courseReport').then((m) => m.reportCard(c, unitId, card, answer?.label ?? '')) }, '⚑ ', ct('c.report'))),
      !ok && answer ? h('p', { class: `cl-ans${answer.ar ? ' ar' : ''}`, lang: answer.ar ? 'ar' : undefined, dir: answer.ar ? 'rtl' : undefined }, answer.label) : '',
      h('button', { class: `cl-btn ${ok ? 'go' : 'bad'}`, type: 'button', onclick: () => {
        haptic(); at++;
        if (!test && lamps().n === 0 && at < cards.length) { stage.replaceChildren(lampsOut({ resume: () => next(), back: true })); foot.replaceChildren(); return; }
        if (test && mistakes > 3) { void finish(); return; }
        next();
      } }, ct('c.next')));
    foot.replaceChildren(sheet);
    sheet.animate?.([{ transform: 'translateY(100%)' }, { transform: 'translateY(-4px)', offset: 0.8 }, { transform: 'none' }], { duration: 220, easing: 'ease-out' });
  }

  async function finish() {
    setBar();
    stage.replaceChildren(); foot.replaceChildren();
    const ms = Date.now() - started;
    const acc = asked ? Math.round((right / asked) * 100) : 100;
    if (test) {
      const pass = mistakes <= 3;
      if (pass) {
        if (which === 'unlock') addRound(c, `open-${unitId}`, 1);
        else if (which === 'cp') addRound(c, `cp${map.levels.findIndex((l) => l.units.some((x) => x.id === unitId))}`, 1);
        else {
          // Every unit and checkpoint before this level counts as passed.
          for (const x of units.slice(0, units.findIndex((y) => y.id === unitId))) addRound(c, x.id, UNIT_ROUNDS + 1);
          const lv = map.levels.findIndex((l) => l.units.some((x) => x.id === unitId));
          for (let k = 0; k < lv; k++) addRound(c, `cp${k}`, 1);
        }
        addLesson();
      }
      await celebrate({ kind: pass ? 'star' : 'lantern', kicker: ct(pass ? 'c.testPass' : 'c.testFail'), title: u!.t ?? ct('c.checkpoint'), sub: '', stats: [{ text: `${ct('c.accuracy')} ${acc}%` }] }, null, pass ? 20 : 0);
      back();
      return;
    }
    const flawless = mistakes === 0;
    const stats: MomentStat[] = [
      { text: `+${15 + (flawless ? 10 : 0)} ${ct('c.xp')}` },
      { text: flawless ? ct('c.perfect') : `${ct('c.accuracy')} ${acc}%`, icon: flawless ? 'flawless' : undefined },
      { text: spentLabel(ms), icon: 'time' },
    ];
    addRound(c, unitId, step + 1);
    addLesson();
    if (flawless) addFlawless();
    const light = step >= UNIT_ROUNDS ? 20 : 5;
    claimGoal(`co:${c}:${unitId}:${step}`, light);
    await celebrate({ kind: flawless ? 'star' : 'lantern', kicker: ct(step >= UNIT_ROUNDS ? 'c.unitDone' : 'c.done'), title: unitTitle(u!, units.indexOf(u!)), sub: ct('c.lesson', { a: Math.min(step + 1, UNIT_ROUNDS), b: UNIT_ROUNDS }), stats }, null, light);
    back();
  }

  next();
  const handBack = await import('../native/courseMirror').then((m) => m.handOver(root, 'lesson')).catch(() => () => {});
  return () => { handBack(); audioEl?.pause(); };
}

export function unitTitle(u: Unit, k: number): string {
  if (u.t) return u.p ? `${u.t} · ${ct('c.part', { n: u.p })}` : u.t;
  return ct('c.unit', { n: k + 1 });
}
