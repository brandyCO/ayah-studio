// A course lesson's engine (#/learn/c/{course}/{unit}/{n}): Duolingo's rhythm with our own sourced questions (courseCards.ts).
//   n = 0 … UNIT_ROUNDS - 1   coin ⌊n / ROUNDS⌋, round n % ROUNDS (each round harder, earlier coins mixed back in)
//   n = UNIT_ROUNDS            the unit review: every item of the unit
//   n = 'jump' / 'cp' / 'unlock'  a test: skip to this level / the level's checkpoint / open one unit (no lamps; 3 mistakes allowed)
// A wrong answer dims a lamp, shows the right answer and comes back once at the end; the item is kept as weak and asked
// again in the next lessons. The state lives here; the web (courseLesson.ts) and the phone (native/courseLessonNative.ts)
// only draw it and call its actions.
import { cardSig, lastFirst, lastSpoken, lessonNo, noteLesson, seenRecently, speakDue } from '../data/courseSeen';
import { COINS, ROUNDS, UNIT_ROUNDS, addRound, currentCourse, setCourse, roundsDone, courseMap, isTopic, hadithUnit, prefetchAfter, type CourseId, type CourseMap, type Hadith, type Unit } from '../data/courses';
import { feel } from '../haptics';
import { addCombo, addFlawless, addLesson, claimGoal, goalClaimed } from '../data/journey';
import { dimLamp, earnLamp, lamps, LAMPS } from '../data/learnLamps';
import { loadMeta, type SurahMeta, loadWordMap, surahText, surahTranslation, surahWordMeanings } from '../data/quran';
import { STEP_UNITS, stepsOf } from '../data/courseSteps';
import { lang } from '../i18n';
import { abOn } from '../net';
import { answerLived, keepLine, numbersOf, pendingLived, planLived } from '../data/hadithCards';
import { loadChats } from '../data/chatItOut';
import { loadMushaf, peekMushaf } from '../data/mushaf';
import { DEFAULT_RECITER, everyayahUrl, reciterById } from '../data/reciters';
import { currentTranslation, translationInfo } from '../data/translations';
import { displayWords, parseSpans } from '../engine/words';
import { t, uiRef, surahName } from '../i18n';
import '../i18n/late'; // the English strings outside the first page
import { ct, type CourseKey } from '../i18n/course';
import { celebrate, type MomentStat } from './celebrate';
import { chatAnswered, chatOutCard, picCard, scenarioCard, mythCard, storyTimeCard, radioCard, stepsCards, pageMapCard, flipsCard, gapEarCard, hearCard, missingCard, totCard, sortCard, firstPlay, reflectCard, useCard, memoryCard, wholeCard, legendCards, hadithLines, drillLines, taughtText, type MemoryKind, slowing, ayahCards, ayahWords, hadithCards, letterCards, meetWord, pieceText, seeded, typedOk, TRACE_OK, shuffle, wordCards, type Ayah, type Card, type Letter, type Opt, type V, type Word, whyOf } from './courseCards';
import { courseOpts, markPerfect, keepResume, listenOff, resumeOf, setCourseOpts, type CourseOpts } from '../data/courseOpts';
import { pickMessages } from '../data/reminderBank';
import { cameBack, dueOf, dueUnits, noteMet, questToday, remindUse, remindUsual, setQuest } from '../data/courseSpaced';
import { haptic, toast } from './dom';
import { askMic, followSupported, startFollow, type Follower } from './follow';
import { follow, followWords } from '../engine/follow';
import { castFor, castHi, castName, type CastId } from './courseCast';
import { sceneId } from './courseScenes';
import { spentLabel } from './learnLamps';
import { sfx, warmSounds } from './sfx';
import { mark } from '../usage';
import { sayLines, sayText, voicedOf, stopVoice, voiceOf } from '../data/courseVoice';
import { sheetFor } from '../data/quranSheets';
import { BAND_MAX, bandOf, hasMethod, knownByHeart, methodCoins, loadMethodL10n, methodOf, METHOD_NOS, METHOD_PLAN, planAt, planNext, planOf, rememberPlanLen, setKnownByHeart, type PlanLesson } from '../data/hadithMethod';
import { fmtN, isExercise, MAX_EX, memoLines, methodBossLesson, methodLesson, methodUse, noteMethodUse, openOther, placeIn, type MethodCtx } from './methodCards';
import { keepTry, sheetCards, sheetHadiths, sheetRanges, tryAsked, type SheetCtx } from './quranSheet';
import { hadithDetail, hadithLang } from '../data/hadith';
import { Adaptive, LOADED, chance, noteNewLesson, reviewLoad, answered, cardId, dueLines, flushAnswers, markKept, memoryCheckDone, memoryCheckDue, recall, refreshPool, reviewDone, seenFmt, startDiff, tune } from '../data/courseModel';
import { account } from '../cloud/auth';

export type Kind = Exclude<CourseId, 'memorise'>;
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

/** The lines of a unit's hadiths missed in its lessons ("item:line"), so its Boss asks those first (Marwan 13 Dec). */
const LINES = 'courseWeakLines';
const weakLines = (c: string, u: string): [number, number][] => { try { return ((JSON.parse(localStorage.getItem(LINES) || '{}') as Record<string, string[]>)[`${c}:${u}`] ?? []).map((x) => x.split(':').map(Number) as [number, number]); } catch { return []; } };
function setWeakLine(c: string, u: string, item: number, ln: number, weak: boolean) {
  try {
    const all = JSON.parse(localStorage.getItem(LINES) || '{}') as Record<string, string[]>;
    const s = new Set(all[`${c}:${u}`] ?? []), k = `${item}:${ln}`;
    if (weak) s.add(k); else s.delete(k);
    all[`${c}:${u}`] = [...s].slice(-30);
    localStorage.setItem(LINES, JSON.stringify(all));
  } catch { /* ignore */ }
}

/** Practice (Duolingo's): the units of a course holding weak items, most first; else the units finished last. */
export function practiceUnits(c: string, units: Unit[]): Unit[] {
  let all: Record<string, number[]> = {};
  try { all = JSON.parse(localStorage.getItem(WEAK) || '{}') as Record<string, number[]>; } catch { /* ignore */ }
  const due = dueUnits(c).map((x) => units.find((u) => u.id === x.u)).filter((u): u is Unit => !!u);
  const weak = units.filter((u) => (all[`${c}:${u.id}`] ?? []).length).sort((a, b) => (all[`${c}:${b.id}`]!.length - all[`${c}:${a.id}`]!.length));
  const both = [...due, ...weak].filter((u, k, a) => a.indexOf(u) === k);
  if (both.length) return both.slice(0, 3);
  return units.filter((u) => roundsDone(c, u.id) > 0).slice(-3).reverse();
}
export const weakCount = (c: string, units: Unit[]) => units.reduce((n, u) => n + weakOf(c, u.id).length, 0);

// ---------- items ----------

let audioEl: HTMLAudioElement | null = null;
// The ayat of a lesson's unit are fetched ahead while the learner reads (Cache Storage `course-audio`, newest 300), so
// the next lessons play at once and offline; a play takes the kept file when there is one.
const AUDIO = 'course-audio', kept = new Map<string, string>();
async function keptUrl(url: string): Promise<string | null> {
  if (kept.has(url)) return kept.get(url)!;
  try { const r = await (await caches.open(AUDIO)).match(url); if (!r) return null; const u = URL.createObjectURL(await r.blob()); kept.set(url, u); return u; } catch { return null; }
}
let ahead: Promise<void> = Promise.resolve();
function fetchAhead(list: [number, number][]) {
  if (!('caches' in window) || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
  ahead = ahead.then(async () => {
    try {
      const cache = await caches.open(AUDIO);
      for (const [s, a] of list.slice(0, 30)) {
        const url = everyayahUrl(reciterById(DEFAULT_RECITER), s, a);
        if (await cache.match(url)) { if (!kept.has(url)) await keptUrl(url); continue; }
        await new Promise((r) => setTimeout(r, 120)); // one at a time, never in the way of the lesson's own taps
        const res = await fetch(url).catch(() => null);
        if (res?.ok) { await cache.put(url, res); await keptUrl(url); }
      }
      const keys = await cache.keys();
      for (const k of keys.slice(0, Math.max(0, keys.length - 300))) await cache.delete(k);
    } catch { /* offline or no space: plays stream as before */ }
  });
}
/** The ayat a lesson's items will play (Understand the Quran, Quranic Arabic): fetched ahead. */
function prefetchAudio(it: Items) {
  const list: [number, number][] = it.kind === 'ayah' ? it.items.map((x) => [x.s, x.a]) : it.kind === 'word' ? it.items.map((x) => [x.ayah.s, x.ayah.a]) : [];
  if (list.length) setTimeout(() => fetchAhead(list), 1500);
}
function playAyah(s: number, a: number) {
  audioEl?.pause();
  const url = everyayahUrl(reciterById(DEFAULT_RECITER), s, a);
  const el = new Audio(kept.get(url) ?? url);
  if (!kept.has(url)) void keptUrl(url); // the next play of it (a repeat, slow audio) is from the phone
  audioEl = el;
  if (slowing()) { el.playbackRate = 0.7; el.preservesPitch = true; } else if (courseOpts().slow || courseOpts().kids) { el.playbackRate = 0.75; el.preservesPitch = true; }
  // "Connect to the internet" only when the file really could not be fetched: a play cut short by the next one (an
  // AbortError) said it while the phone was online (Marwan 2026-12-04).
  const again = { action: { label: ct('c.tryAgain'), on: () => playAyah(s, a) } };
  el.addEventListener('error', () => { if (audioEl === el) toast(ct('c.offline'), again); }, { once: true });
  void el.play().catch((e: Error) => { if (audioEl === el && e?.name !== 'AbortError' && !navigator.onLine) toast(ct('c.offline'), again); });
}

/** A Quran range played ayah after ayah (a dhikr of several ayat). */
function playAyat(s: number, a: number, b: number) {
  playAyah(s, a);
  const el = audioEl;
  if (el && a < b) el.addEventListener('ended', () => { if (audioEl === el) playAyat(s, a + 1, b); }, { once: true });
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

export type Items = { kind: 'hadith'; items: Hadith[]; foreign: string[]; farA?: string[] } | { kind: 'ayah'; items: Ayah[]; /** a unit with a lesson sheet (Al-Fatiha pilot) */ sheet?: SheetCtx } | { kind: 'word'; items: Word[] } | { kind: 'letter'; items: Letter[] };

export async function itemsOf(c: Kind, map: CourseMap, u: Unit): Promise<Items | null> {
  if (isTopic(c)) {
    const items = await hadithUnit(c, u);
    if (!items?.length) return null;
    // Voice A: which hadiths have their clips (asked briefly, never waited on for long)
    if (c === 'arbain') await Promise.race([Promise.all(items.map(async (x) => { x.say = !!(await voiceOf(String(x.id))); if (x.say) x.sayL = await voicedOf(String(x.id), hadithLines(x).map((l) => l.join(' '))); })), new Promise((r) => setTimeout(r, 400))]);
    // Wrong lessons come from far away (another level's topic), so a wrong choice is never also true of this hadith.
    const all = map.levels.flatMap((lv) => lv.units);
    const far = all[(all.findIndex((x) => x.id === u.id) + Math.floor(all.length / 2)) % all.length];
    // (half a course away, so often not on the phone yet: fetched for the next lesson, never waited on for long)
    const other = far && far.id !== u.id ? await Promise.race([hadithUnit(c, far).catch(() => null), new Promise<null>((r) => setTimeout(() => r(null), 350))]) : null;
    prefetchAfter(c, map, u.id);
    // A dhikr from the Quran: its reference and its recitation (listen buttons, "tap what you hear").
    if (items.some((x) => x.d?.q)) {
      const meta = await loadMeta();
      for (const x of items) if (x.d?.q) { const [s, a, b] = x.d.q; x.ref = uiRef(meta[s - 1], a, b); x.play = () => playAyat(s, a, b); }
    }
    return { kind: 'hadith', items, foreign: (other ?? []).flatMap((x) => x.h ?? []), farA: (other ?? []).map((x) => x.a) };
  }
  if (c === 'understand') {
    const sh = sheetFor(c, u.id);
    if (!sh) return { kind: 'ayah', items: await ayatOf(u.r ?? []) };
    // a sheet unit: its ayat, every ayah its cards quote, its hadiths, and whether the phone can follow a recitation
    const [items, more, code, hear] = await Promise.all([ayatOf(u.r ?? []), ayatOf(sheetRanges(sh)), hadithLang(),
      Promise.race([followSupported().catch(() => false), new Promise<boolean>((r) => setTimeout(() => r(false), 200))])]);
    const hd = new Map<number, { t: string; a: string }>();
    await Promise.all(sheetHadiths(sh).map(async (x) => {
      const [d, a] = await Promise.all([hadithDetail(x.id, code), code === 'ar' ? null : hadithDetail(x.id, 'ar')]);
      if (d) hd.set(x.id, { t: d.t, a: a?.t ?? d.a ?? d.t });
    }));
    const ayat = new Map(more.map((y) => [`${y.s}:${y.a}`, y] as const));
    return { kind: 'ayah', items, sheet: { sheet: sh, ayat, hd, lang: lang(), hear: !speakOff() && hear, playR: playAyat } };
  }
  if (u.l) return { kind: 'letter', items: await lettersOf(u) };
  return { kind: 'word', items: await wordsOf(u) };
}

function cardsFor(it: Items, i: number, round: number, rnd: () => number): Card[] {
  if (it.kind === 'hadith') return hadithCards(it.items, i, round, rnd, it.foreign);
  if (it.kind === 'ayah') return ayahCards(it.items, i, round, rnd);
  if (it.kind === 'word') return wordCards(it.items, i, round, rnd);
  return letterCards(it.items, i, round, rnd);
}
/** A question that needs listening (its sound plays by itself, or it is a listen card). */
const needsEars = (c: Card) => c.k !== 'read' && (!!c.auto || ('body' in c && JSON.stringify(c.body ?? []).includes('cc-listen')));
/** Easier: two choices (the right one and one other). */
function easier(c: Card): Card {
  if (c.k !== 'choice' || c.right < 0 || c.opts.length <= 2) return c;
  const other = c.opts.findIndex((_, k) => k !== c.right);
  const keep = [c.right, other].sort((a, b) => a - b);
  return { ...c, opts: keep.map((k) => c.opts[k]), right: keep.indexOf(c.right) };
}
/** The lesson's settings applied to its cards: no listening for now, easier questions. */
export function withOpts(cards: Card[]): Card[] {
  const o = courseOpts();
  return cards.filter((c) => !listenOff() || !needsEars(c)).map((c) => o.easy || o.kids ? easier(c) : c);
}
const asksOf = (base: Card[], harder: Card[]) => { const h = harder.filter((x) => x.k !== 'read'); return h.length >= 2 ? h : base.filter((x) => x.k !== 'read'); };
/** How well the learner has done lately in a course (accuracy, averaged over the last lessons): +1 harder, −1 easier. */
type Skill = Record<string, { a: number; n: number }>;
function skills(): Skill { try { return JSON.parse(localStorage.getItem('courseSkill') ?? '{}'); } catch { return {}; } }
export function adaptOf(c: string): number { const s = skills()[c]; return !s || s.n < 2 ? 0 : s.a >= 0.92 ? 1 : s.a < 0.6 ? -1 : 0; }
function noteSkill(c: string, acc: number) {
  const all = skills(), s = all[c] ?? { a: acc, n: 0 };
  all[c] = { a: s.n ? s.a * 0.6 + acc * 0.4 : acc, n: Math.min(99, s.n + 1) };
  try { localStorage.setItem('courseSkill', JSON.stringify(all)); } catch { /* private mode */ }
}
export const HARD_LIGHT = 2;
/** A lesson's time as a clock (2:44): short enough for its tile in every language. */
const clock = (ms: number) => { const t = Math.max(1, Math.round(ms / 1000)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
/** How many rounds further a level's questions start (levels 1–5). */
const LEVEL_UP = [0, 1, 1, 2, 3];
const coinOf = (n: number, i: number) => Math.min(COINS - 1, Math.floor((i * COINS) / n));

// ---------- the mix (plan "How our courses teach", Marwan 2026-12-08: "super varied, exactly like Duolingo") ----------
/** An exercise's kind, for the mix rules: a choice by what it asks, tiles as a word bank or an order. */
export const kindOf = (x: Card): string =>
  x.k === 'choice' ? `c:${x.prompt}` : x.k === 'order' ? (x.prompt === ct('c.qListen') ? 'hear' : x.extra?.length ? 'bank' : `o:${x.prompt}`) : x.k;
/** Up to n cards, taking one of each kind in turn (so a lesson never fills up with one kind). */
export function diverse(cs: Card[], n: number): Card[] {
  const groups = new Map<string, Card[]>();
  for (const x of cs) { const k = kindOf(x); const g = groups.get(k); if (g) g.push(x); else groups.set(k, [x]); }
  const out: Card[] = [];
  while (out.length < n && groups.size) {
    for (const [k, g] of groups) { if (out.length >= n) break; out.push(g.shift()!); if (!g.length) groups.delete(k); }
  }
  return out;
}
/** Never two exercises of one kind in a row when another fits: a repeat is swapped with the nearest later card of
 *  another kind. Teaching cards and the questions kept beside them (inl) stay where they are. */
export function spread(cs: Card[]): Card[] {
  const a = cs.slice();
  const fixed = (x: Card) => x.k === 'read' || !!x.inl || !!x.hook;
  let last = '';
  for (let i = 0; i < a.length; i++) {
    if (a[i].k === 'read') continue;
    if (!fixed(a[i]) && kindOf(a[i]) === last) {
      const j = a.findIndex((y, k) => k > i && !fixed(y) && kindOf(y) !== last);
      if (j > 0) [a[i], a[j]] = [a[j], a[i]];
    }
    last = kindOf(a[i]);
  }
  return a;
}

// ---------- An-Nawawi's Forty: the unit arc (spec "How a unit is built across its lessons") ----------
/** Units h1… of the Forty hold one or two hadiths and follow the arc: 1 meet A · 2 meet B (or A's meaning, deeper) ·
 *  3 build A from memory · 4 build B and link (or spell and fade A) · chest · 5 apply · 6 mix · 7 hold it whole.
 *  Rounds 0–3 of each lesson ask harder: teach with hints, recognise, recall, fast and mixed. */
export const isArc = (c: string, u: string, it: Items) => c === 'arbain' && /^h\d+$/.test(u) && it.kind === 'hadith' && !it.items.some((x) => x.d);
/** Cards in one lesson of the arc, tips and the chat aside (Marwan 14 Dec: ~10-15, at least 5 formats). */
const LESSON_CARDS = 11;
/** A hadith gets about 8 lessons, not 28 (lesson rulebook, Marwan 22 Dec): each of the 7 path steps is one lesson with
 *  its own job, then the Boss; a long unit (7 lines or more) gets two lessons a step, the second on its other lines. */
export const arcLong = (it: Extract<Items, { kind: 'hadith' }>) => it.items.reduce((n, x) => n + Math.max(1, hadithLines(x).length), 0) >= 7;
/** The round each step is played at when it is one lesson: harder along the unit (teach, recognise, recall, hold). */
const ARC_R = [0, 1, 1, 2, 2, 2, 3];
/** The step after a lesson of the arc: the next step, or a long unit's second lesson of this one. */
export const arcNext = (step: number, long: boolean) => (long && step % ROUNDS < 2 ? Math.floor(step / ROUNDS) * ROUNDS + 2 : (Math.floor(step / ROUNDS) + 1) * ROUNDS);
function arcCards(it: Extract<Items, { kind: 'hadith' }>, c: string, u: string, step: number, seed: number): Card[] {
  const rnd = seeded(seed);
  const long = arcLong(it), coin = Math.floor(step / ROUNDS), r0 = step % ROUNDS;
  // one lesson a step: played at the step's own round (a long unit's two lessons: rounds 0 and 2, as before)
  const r = long ? r0 : Math.max(r0, ARC_R[coin] ?? 0);
  const A = 0, B = it.items.length > 1 ? 1 : -1;
  const asks = (i: number, round: number, n: number) => hadithCards(it.items, i, round, rnd, it.foreign).filter((x) => x.k !== 'read').slice(0, n);
  const teach = (i: number) => { const t = hadithCards(it.items, i, 0, rnd, it.foreign).filter((x) => x.k === 'read' || x.inl), f = flipsCard(it, i); return f ? [...t, f] : t; };
  const miss = (i: number, k: number) => { const m = missingCard(it, i, seed + k, it.farA ?? []); return m ? [m] : []; };
  // the lines asked turn with every lesson the learner finishes (Marwan 22 Dec: a long hadith's two lessons of a step
  // asked the very same lines), so no line is asked the same way twice in a short window
  const sh = lessonNo(c);
  const mem = (i: number, kind: MemoryKind, li: number, lv: number) => { const m = memoryCard(it.items[i], i, kind, li + sh, lv, rnd); return m ? [m] : []; };
  const L = (i: number) => Math.max(1, hadithLines(it.items[i]).length);
  // listening (Voice A): made only for a line whose voice passed its check
  const hear = (i: number, li: number) => { const m = hearCard(it, i, li + sh, seed + 11 + li); return m ? [m] : []; };
  const gapE = (i: number, li: number) => { const m = gapEarCard(it, i, li + sh, seed + 13 + li); return m ? [m] : []; };
  const weak = weakOf(c, u).filter((i) => i < it.items.length);
  const out: Card[] = [];
  const hard = (cs: Card[]) => (r === 3 ? cs.map((x) => (x.k === 'read' ? x : { ...x, hard: true })) : cs);
  switch (coin) {
    case 0: // meet A: the hadith, its meaning, then questions on it, the memorising starting gently from round 2
      if (r === 0) out.push(...teach(A), ...asks(A, 1, 3), ...(long ? [] : [...hear(A, 0), ...mem(A, 'pieces', 0, 0)]));
      else out.push(...asks(A, r, 4), ...hear(A, r - 1), ...(r >= 2 ? mem(A, 'pieces', r, 0) : []), ...(r === 3 ? mem(A, 'fade', 0, 0) : []));
      break;
    case 1: // meet B and look back at A once; one hadith alone: its meaning, deeper
      if (B >= 0) { if (r === 0) out.push(...teach(B), ...asks(B, 1, 3), ...asks(A, 2, 1)); else out.push(...asks(B, r, 4), ...hear(B, r - 1), ...asks(A, 2 + (r > 1 ? 1 : 0), 1)); }
      else out.push(...asks(A, 1 + Math.min(2, r), 4), ...hear(A, r + 1), ...mem(A, 'pieces', r + 1, 0), ...(r >= 2 ? mem(A, 'fade', r, 1) : []));
      { // the green chat (Marwan 22 Dec, the one he approved) comes in the hadith's second lesson, not only at step 5
        const ci = B >= 0 && r0 >= 2 ? B : A, co = long && r0 >= 2 ? null : chatOutCard(it, ci, (Number(/^h(\d+)$/.exec(u)?.[1]) || 0) + ci, 0); if (co && !seenRecently(c, cardSig(u, co))) out.push(co); }
      break;
    case 2: // build A from memory: order, then first letters, then gaps that grow
      for (let k = 0; k < Math.min(2, L(A)); k++) out.push(...mem(A, 'pieces', r + k, 0), ...mem(A, r >= 1 ? 'letters' : 'fade', r + k, r));
      out.push(...mem(A, 'fade', r + 2, Math.min(3, r + 1)), ...asks(A, 2, 1), ...(r >= 1 ? miss(A, r) : []), ...gapE(A, r));
      break;
    case 3: // build B and link it to A; one hadith: spelling and fading on its other lines
      if (B >= 0) out.push(...mem(B, 'pieces', r, 0), ...mem(B, r >= 1 ? 'letters' : 'fade', r + 1, r), ...mem(B, 'fade', r + 2, Math.min(3, r + 1)), ...mem(A, 'fade', r, Math.min(3, r + 1)), ...asks(B, 2, 1), ...gapE(B, r));
      else out.push(...gapE(A, r + 1), ...mem(A, 'spell', r, 0), ...mem(A, 'fade', r + 1, Math.min(3, r + 1)), ...mem(A, 'spell', r + 2, 0), ...mem(A, 'letters', r + 3, 0), ...asks(A, 3, 1));
      break;
    case 4: { // apply: what it teaches, in life (its own lessons; never graded reflections) and its words once more
      const ids = B >= 0 ? [A, B] : [A];
      // a story to think about (plan item 15): the cast acts an everyday story the hadith answers, once a unit at most
      { const si = ids[0], st = storyTimeCard(it, si, (Number(/^h(\d+)$/.exec(u)?.[1]) || 0) + si, 0, seed + 43 + r); if (st && r % 2 === 0 && !seenRecently(c, cardSig(u, st))) out.push(st); }
      for (const i of ids) { out.push(...asks(i, 3, 3)); const t = (r >= 1 ? sortCard(it, i, seed + 37 + r) : null) ?? totCard(it, i, seed + 31 + r); if (t) out.push(t); } // round 1 on: this or that, swiped
      const use = useCard(it, ids[r % ids.length]); if (use && !seenRecently(c, cardSig(u, use))) out.push(use);
      // Chat it out (Marwan 13 Dec): one chat a round, the unit's hadiths and their two chats taking turns
      const ci = ids[r % ids.length], co = chatOutCard(it, ci, (Number(/^h(\d+)$/.exec(u)?.[1]) || 0) + ci, 1 + Math.floor(r / ids.length)); if (co && !seenRecently(c, cardSig(u, co))) out.push(co);
      // a scenario (spec 11): the lesson's friend asks what to do; the two of each hadith take turns by round
      const sc = scenarioCard(it, ci, (Number(/^h(\d+)$/.exec(u)?.[1]) || 0) + ci, r, castFor(u), seed + 41 + r); if (sc) out.push(sc);
      // myth or fact (spec 10): a claim settled by the hadith's own words; the other hadith of the unit takes the next round
      const mi = ids[(r + 1) % ids.length], my = mythCard(it, mi, (Number(/^h(\d+)$/.exec(u)?.[1]) || 0) + mi, r); if (my) out.push(my);
      out.push(...mem(ids[r % ids.length], 'fade', r, Math.min(3, r + 1)), ...miss(ids[r % ids.length], 7 + r));
      break;
    }
    case 5: { // mix: the weak first, every channel once, at a harder level
      const ids = [...new Set([...weak, A, ...(B >= 0 ? [B] : [])])].sort((x, y) => recall(`${c}:${u}:${x}:x`) - recall(`${c}:${u}:${y}:x`));
      const kinds: MemoryKind[] = ['letters', 'fade', 'spell', 'pieces'];
      ids.forEach((i, k) => { out.push(...asks(i, 2 + (r > 1 ? 1 : 0), 2), ...(k === 0 ? hear(i, r + k + 2) : []), ...mem(i, kinds[(r + k) % 4], r + k, 2), ...mem(i, kinds[(r + k + 1) % 4], r + k + 1, 3)); });
      break;
    }
    default: { // 6, hold it: every line from its first letters, then from nothing
      const ids = B >= 0 ? [A, B] : [A];
      for (const i of ids) { const n = Math.min(3, L(i)); for (let k = 0; k < n; k++) out.push(...mem(i, r < 2 ? 'letters' : 'fade', k + r, r < 2 ? 0 : 3)); }
      out.push(...asks(A, 3, 1));
    }
  }
  // at most 2 "put it in order" cards a lesson (Marwan 13 Dec: too samey); questions on its meaning fill the rest
  let orders = 0;
  const capped = out.filter((x) => x.k !== 'order' || ++orders <= 2);
  if (capped.length < out.length) { const ids = B >= 0 ? [A, B] : [A]; capped.push(...ids.flatMap((i) => asks(i, Math.min(3, 1 + r), 2)).filter((x) => x.k !== 'order').slice(0, out.length - capped.length)); }
  out.splice(0, out.length, ...capped);
  const whole = coin === 6 && r === ROUNDS - 1 ? it.items.map((x, i) => wholeCard(x, i)) : []; // the unit closes on the whole text
  // the model picks, among what the recipe allowed, the cards nearest this learner's ~80 % (reads and teaching stay)
  // the learner's settings change what is allowed before anything is picked (sound off: nothing to listen to)
  const all = spread(hard(out)).filter((x) => !listenOff() || !needsEars(x)), reads = all.filter((x) => x.k === 'read' || x.inl);
  const chats = all.filter((x) => x.chatOut); // Chat it out stays out of the model's picking (never judged)
  let qs = all.filter((x) => !(x.k === 'read' || x.inl || x.chatOut));
  // Rotation (Marwan 14 Dec, "where are the formats in the lessons?"): every lesson carries two of the visual / playful
  // formats, taking turns along the unit's 28 lessons, whatever its arc step asks; never left to the picking below
  const no = Number(/^h(\d+)$/.exec(u)?.[1]) || 0, rot = coin * 2 + (r0 >= 2 ? 1 : 0) + lessonNo(c), ln = rot % L(A);
  const FEAT: (() => Card | null)[] = [
    () => mythCard(it, A, no + A, rot),
    () => (step % 2 ? sortCard(it, A, seed + 71) : null) ?? totCard(it, A, seed + 73) ?? sortCard(it, A, seed + 71),
    () => scenarioCard(it, A, no + A, rot, castFor(u), seed + 79),
    () => gapEarCard(it, A, ln, seed + 83),
    () => radioCard(it, A, seed + 89 + rot),
    () => memoryCard(it.items[A], A, 'pieces', rot, 0, rnd),
    () => picCard(it.items[A], `hadith:${it.items[A].id}`, A, rnd),
    () => flipsCard(it, A),
    () => memoryCard(it.items[A], A, r >= 2 ? 'letters' : 'fade', rot + 1, Math.min(3, r + 1), rnd),
  ];
  // the next four in turn are offered; the model picks the two nearest this learner (its chance of a right answer, its
  // level: recognising early, recalling later, what it met yesterday stepping back, what teaches best for everyone)
  const offer: Card[] = [];
  for (let k = 0; k < FEAT.length && offer.length < 6; k++) {
    const f = FEAT[(rot * 2 + k) % FEAT.length]();
    if (f && (!listenOff() || !needsEars(f)) && !seenRecently(c, cardSig(u, f)) && !offer.some((y) => fmtKey(y) === fmtKey(f))) offer.push(r === 3 && f.k !== 'read' ? { ...f, hard: true } : f);
  }
  // the first in turn always comes (so every format comes round along the unit); the model picks the second
  const feats: Card[] = offer.slice(0, 1), more = offer.slice(1);
  const mr = more.filter((x) => x.k === 'read').slice(0, 1);
  // Marwan 14 Dec ("only 2 rotating formats?"): three of the visual / hands-on formats a lesson, the model picking two
  feats.push(...mr, ...tune(c, more.filter((x) => x.k !== 'read'), (x) => modelId(c, u, step, x), mr.length ? 1 : 2, !!(courseOpts().easy || courseOpts().kids)));
  // the pool the model picks from: the recipe's cards, the formats offered but not taken, more on the meaning
  qs.push(...more.filter((x) => x.k !== 'read' && !feats.includes(x)), ...asks(A, Math.min(3, r + 1), 4), ...(B >= 0 ? asks(B, Math.min(3, r + 1), 3) : []));
  qs = qs.filter((x, k) => !feats.some((y) => y.key === x.key && fmtKey(y) === fmtKey(x)) && qs.findIndex((y) => y.key === x.key) === k);
  // at most one other format the learner has never met in a lesson, introduced by a tip (the others wait for later lessons)
  const fresh = [...new Set(qs.map(fmtKey).filter((f) => !seenFmt(f) && !feats.some((y) => fmtKey(y) === f)))];
  if (fresh.length > 1) qs = qs.filter((x) => seenFmt(fmtKey(x)) || fmtKey(x) === fresh[0] || feats.some((y) => fmtKey(y) === fmtKey(x)));
  // plain pick-one questions (who, where, the next / missing word) at most 2 a lesson, the missing-word kind once
  const qNext = ct('c.qNext'), qFill = ct('c.qFill');
  const plain = (x: Card) => x.k === 'choice' && !x.fmt && !x.cite && !x.scene && x.use === undefined && !x.reflect && !x.opts.some((o) => o.pic);
  const gapish = (x: Card) => plain(x) && x.k === 'choice' && (x.prompt === qNext || x.prompt === qFill);
  const o = courseOpts();
  let nPlain = 0, nGap = 0;
  // a lesson of ~10-15 cards (Marwan 14 Dec): at least 6 formats, none more than twice
  const CAP = LESSON_CARDS, per = new Map<string, number>();
  for (const f of feats) per.set(fmtKey(f), (per.get(fmtKey(f)) ?? 0) + 1);
  const room = Math.max(0, CAP - whole.length - reads.length - feats.length);
  // no question twice in a short window (rule 7): what was met in the last lessons only fills a pool too small
  const unseen = qs.filter((x) => !seenRecently(c, cardSig(u, x))), met = qs.filter((x) => !unseen.includes(x));
  // a pool too small is filled from the same texts' other lines, in the kinds this step allows, never from what was met
  // (Marwan 22 Dec: no question twice in a short window; scripts/lesson-repeat-check.mjs fails on any)
  if (unseen.length < room + 3 && isArc(c, u, it)) {
    const hit = it as Extract<Items, { kind: 'hadith' }>, ids = hit.items.length > 1 ? [0, 1] : [0], co = Math.floor(step / ROUNDS);
    const kinds: MemoryKind[] = co < 2 ? ['pieces'] : co < 3 ? ['pieces', 'letters', 'fade'] : ['pieces', 'letters', 'fade', 'spell'];
    const rs = seeded(seed + 97), have = new Set(qs.map((x) => `${x.key}|${fmtKey(x)}|${x.ln ?? ''}`));
    for (const i of ids) {
      const n = Math.max(1, hadithLines(hit.items[i]).length);
      for (let k = 0; k < n && unseen.length < room + 3; k++) {
        for (const kind of kinds) {
          const m = memoryCard(hit.items[i], i, kind, k, Math.min(3, co), rs);
          const g = kind === 'pieces' ? gapEarCard(hit, i, k, seed + 131 + k) : null;
          for (const x of [m, g]) {
            if (!x) continue;
            const id = `${x.key}|${fmtKey(x)}|${x.ln ?? ''}`;
            if (have.has(id) || seenRecently(c, cardSig(u, x)) || (listenOff() && needsEars(x))) continue;
            have.add(id); unseen.push(x);
          }
        }
      }
    }
  }
  qs = unseen.length || !met.length ? unseen : met.slice(0, 1);
  const picked = tune(c, qs, (x) => modelId(c, u, step, x), room + 8, !!(o.easy || o.kids))
    .filter((x) => !plain(x) || ((!gapish(x) || ++nGap <= 1) && ++nPlain <= 2))
    .filter((x) => { const f = fmtKey(x), n = per.get(f) ?? 0; if (n >= 2) return false; per.set(f, n + 1); return true; }).slice(0, room);
  // the rotating formats sit among the questions (spread out), never first after the teaching's own question
  feats.forEach((f, k) => picked.splice(Math.min(picked.length, 1 + k * 3), 0, f));
  // no format twice in a row inside the shape (a middle card swaps with the next middle card of another kind)
  for (let i = 1; i < picked.length; i++) if (picked[i].k === picked[i - 1].k && picked[i].k !== 'choice') {
    const j = picked.findIndex((y, k) => k > i && y.k !== picked[i - 1].k);
    if (j > 0) [picked[i], picked[j]] = [picked[j], picked[i]];
  }
  // no format opens two lessons in a row (rule 7): the first question swaps with the nearest of another format
  const prev = lastFirst(c);
  if (prev && picked.length > 1 && fmtKey(picked[0]) === prev) { const j = picked.findIndex((y) => fmtKey(y) !== prev); if (j > 0) [picked[0], picked[j]] = [picked[j], picked[0]]; }
  // teaching first (each with its questions kept after it), then the shaped questions in their order
  // one question once a lesson (the same line asked twice the same way)
  const sigs = new Set<string>();
  const lesson = [...reads, ...picked.filter((x) => { const g = cardSig(u, x); if (!g) return true; if (sigs.has(g)) return false; sigs.add(g); return true; })].slice(0, CAP - whole.length);
  { // checked again on the lesson as it stands (the cut above can drop the card swapped in)
    const q = (x: Card) => x.k !== 'read' && !x.reflect && !x.chatOut, qi = lesson.findIndex(q);
    if (prev && qi >= 0 && !lesson[qi].inl && fmtKey(lesson[qi]) === prev) { const j = lesson.findIndex((y, k) => k > qi && q(y) && !y.inl && fmtKey(y) !== prev); if (j > 0) [lesson[qi], lesson[j]] = [lesson[j], lesson[qi]]; }
  }
  // never two of the same format in a row when another fits (docs/style.md §6; Marwan 22 Dec: "pieces pieces", "spell
  // spell"): a later question of another format moves up; the first question and the teaching stay where they are
  noTwinFormats(lesson, whole);
  // each format met for the first time gets its tip just before it (the rotation can bring two in one lesson)
  for (let j = lesson.length - 1; j >= 0; j--) { const x = lesson[j]; if (x.k !== 'read' || x.fmt === 'flips' || x.fmt === 'echo') { const f = fmtKey(x); if (!x.inl && !seenFmt(f) && lesson.findIndex((y) => fmtKey(y) === f) === j) lesson.splice(j, 0, tipCard(f)); } }
  // Voice A on every card that shows a hadith (Marwan 13 Dec, the Duolingo way): a speaker (▶ and 🐢), the Arabic playing by
  // itself the first time a hadith is met in a lesson (round 0); questions get theirs after the answer (the sheet)
  const voiced = (x: Card): Card => {
    const h = x.item >= 0 ? it.items[x.item] : null;
    if (h?.say && x.k !== 'read') {
      // after the answer, the line it asked about (never before: the speaker never gives an answer away)
      const line = x.ln != null ? hadithLines(h)[x.ln]?.join(' ') : x.k === 'order' && x.ar ? x.pieces.join(' ') : null;
      return line ? { ...x, after: () => void sayText(String(h.id), line, slowing()) } : x;
    }
    if (!h?.say || x.k !== 'read' || x.key.startsWith('flips') || x.key.startsWith('tip') || x.key.startsWith('echo')) return x;
    // met line by line: each line speaks as it comes (the first by itself), never the whole hadith over the first line
    const hc = x.view.find((v) => v.t === 'hchat' && v.step);
    if (hc && hc.t === 'hchat') { const f = hc.rows.find((rw) => rw[0] < 3); return f && hc.say ? { ...x, auto: () => { if (!courseOpts().noAuto) void hc.say!(f[1]); } } : x; }
    const say = () => void sayLines(String(h.id), 'ar', 0, 99, slowing());
    return { ...x, view: [...x.view, { t: 'play', play: say }], auto: r === 0 ? () => { if (!courseOpts().noAuto) say(); } : undefined };
  };
  return lesson.map(voiced).concat(chats.slice(0, 1), whole.map(voiced)); // 6–8 screens with the scene and the reflection (spec: under 3 minutes)
}

/** Never two of the same format in a row when another fits (docs/style.md §6; Marwan 22 Dec: "pieces pieces", "spell
 *  spell"). Questions only (teaching screens and the closing chat / reflection are not formats); inline questions and
 *  the whole-hadith cards at the end count as neighbours but stay where they are, and so does the first question. */
function noTwinFormats(lesson: Card[], tail: Card[] = []) {
  const q = (x: Card) => x.k !== 'read' && !x.reflect && !x.chatOut && !x.hook;
  const free = (x: Card) => q(x) && !x.inl;
  const twin = (l: Card[], i: number) => {
    const f = fmtKey(l[i]); let p = i - 1, n = i + 1;
    while (p >= 0 && !q(l[p])) p--; while (n < l.length && !q(l[n])) n++;
    return (p >= 0 && fmtKey(l[p]) === f) || (n < l.length && fmtKey(l[n]) === f);
  };
  for (let bad = 0, tries = 0; bad < lesson.length + tail.length && tries < 12; bad++) {
    const all = [...lesson, ...tail];
    if (!q(all[bad]) || !twin(all, bad)) continue;
    tries++;
    // move a free card of the pair (the later one first) to the first place where it has no twin
    const cands = [bad + 1, bad].filter((i) => i < lesson.length && free(lesson[i]));
    let done = false;
    for (const i of cands) {
      const [x] = lesson.splice(i, 1);
      for (let p = lesson.findIndex(q) + 1; p <= lesson.length && !done; p++) {
        lesson.splice(p, 0, x);
        const t = [...lesson, ...tail];
        if (!twin(t, p) && !twin(t, Math.max(0, p - 1)) && (p + 1 >= t.length || !twin(t, p + 1))) done = true; else lesson.splice(p, 1);
      }
      if (done) break;
      lesson.splice(i, 0, x);
    }
  }
}
/** A card's format for the model and the tips (memory cards by their kind, the rest by their card kind). */
const fmtKey = (x: Card) => (x.fmt ?? x.k).toLowerCase().replace(/[^a-z]/g, '');
const TIPS = new Set(['chat', 'order', 'pieces', 'letters', 'fade', 'spell', 'match', 'type', 'trace', 'missing', 'tot', 'hear', 'gapear', 'scenario', 'sort', 'counter', 'myth', 'steps', 'spot', 'pagemap']);
/** The one screen that introduces a format the first time it comes (Marwan 13 Dec: a new format arrives once). */
function tipCard(f: string): Card {
  return { k: 'read', key: `tip:${f}`, item: -1, view: [{ t: 'kicker', s: ct('c.newFmt') }, { t: 'lead', s: ct((TIPS.has(f) ? `c.tip.${f}` : 'c.tip.any') as 'c.tip.any') }] };
}
/** The model's id of a card in a lesson (round: the step's, the Boss / hard ones 3). */
const modelId = (c: string, u: string, step: number, x: Card) => x.item < 0 || x.k === 'read' ? null : cardId(c, u, x.item, (x.fmt ?? x.k) + (x.lv === 0 && /^w[mp]:/.test(x.key) ? 'z' : ''), x.hard || step >= UNIT_ROUNDS ? 3 : step % ROUNDS);
/** Each card's starting difficulty from its own features (doc "From idea to screen"), before any answer is pooled. */
function seedDiffs(c: string, u: string, step: number, cards: Card[]) {
  const words = (t: string) => t.split(/\s+/).filter(Boolean);
  const bigrams = (t: string) => { const a = t.replace(/\s+/g, ''); const o = new Set<string>(); for (let k = 0; k + 1 < a.length; k++) o.add(a.slice(k, k + 2)); return o; };
  const dice = (a: string, b: string) => { const x = bigrams(a), y = bigrams(b); if (!x.size || !y.size) return 0; let n = 0; for (const g of x) if (y.has(g)) n++; return (2 * n) / (x.size + y.size); };
  for (const x of cards) {
    const id = modelId(c, u, step, x);
    if (!id) continue;
    const right = x.k === 'choice' ? x.opts[x.right]?.label ?? '' : x.k === 'order' ? x.pieces.join(' ') : x.k === 'type' ? x.answers[0] ?? '' : '';
    if (!right) continue;
    const w = words(right);
    const close = x.k === 'choice' ? Math.max(0, ...x.opts.filter((_, j) => j !== x.right).map((o) => dice(o.label, right))) : x.k === 'order' ? Math.min(1, (x.extra?.length ?? 0) / 4) : 0;
    // rare words: the share of long words (a stand-in until the course's own word counts are joined in)
    startDiff(id, { len: w.length, rare: w.length ? w.filter((t) => t.replace(/[\u064B-\u065F\u0670]/g, '').length >= 7).length / w.length : 0, close, ar: /[\u0600-\u06FF]/.test(right) });
  }
}
const memKeyOf = (c: string, u: string, x: Card) => x.item < 0 || x.k === 'read' ? null : `${c}:${u}:${x.item}:${x.ln ?? 'x'}`;

/** The Forty's unit review (Boss): besides one hard question per hadith, every memorising channel the unit used, at
 *  its hardest (whole lines from nothing, first letters, spelling, pieces). */
function arcBoss(it: Extract<Items, { kind: 'hadith' }>, rnd: () => number, weakLn: [number, number][] = []): Card[] {
  // The gate (Marwan 13 Dec): mostly understanding (meaning, lessons, which hadith says what), only 3–4 memory cards so
  // it is not lesson 7 again; the whole hadith, line by line with no help, is Legendary's.
  const kinds: MemoryKind[] = ['fade', 'letters', 'spell', 'pieces'];
  const two = it.items.length > 1;
  const asks = it.items.flatMap((_, i) => hadithCards(it.items, i, 3, rnd, it.foreign).filter((y) => y.k !== 'read').slice(0, two ? 3 : 5));
  const mem = it.items.flatMap((x, i) => shuffle(kinds, rnd).slice(0, two ? 2 : 4).map((k, j) => memoryCard(x, i, k, j + i, 3, rnd)).filter((y): y is Card => !!y).map((y) => ({ ...y, hard: true }) as Card));
  // the lines this learner missed in the unit come first, from nothing (fade, hardest)
  const mine = weakLn.filter(([i]) => i < it.items.length).slice(0, 3).map(([i, ln]) => memoryCard(it.items[i], i, 'fade', ln, 3, rnd)).filter((y): y is Card => !!y).map((y) => ({ ...y, hard: true }) as Card);
  return ([] as Card[]).concat(asks, [...mine, ...mem].slice(0, 4));
}

/** The cards of one lesson (Duolingo's shape): at most one new item (two Arabic words) met with a guess first, its
 *  teaching, its meaning and its questions; the rest is review: this coin's items met before (a long hadith's next part,
 *  then the whole of it), the weak ones, then earlier ones; about 10 questions. A wrong answer carries its "Why?". */
export function lessonCards(it: Items, c: string, u: string, step: number, seed: number, lv = 0, adapt = 0): Card[] {
  const rnd = seeded(seed);
  // Each level asks harder (Duolingo's sections): its questions start further along the rounds and there are more of them.
  // Adaptive (Duolingo's Birdbrain, simply): a learner getting nearly everything right is asked one round harder, one
  // struggling one round easier.
  const up = Math.max(0, LEVEL_UP[Math.min(LEVEL_UP.length - 1, Math.max(0, lv))] + adapt), hard = (r: number) => Math.max(0, Math.min(3, r + up + Math.min(0, adapt)));
  const mark = (r: number, cs: Card[]) => (r >= 3 && adapt > 0 ? cs.map((x) => (x.k === 'read' ? x : { ...x, hard: true })) : cs);
  if (it.kind === 'ayah' && it.sheet) return sheetCards(it.sheet, step, seed, ROUNDS, UNIT_ROUNDS);
  if (step < UNIT_ROUNDS && isArc(c, u, it)) return arcCards(it as Extract<Items, { kind: 'hadith' }>, c, u, step, seed);
  const n = it.items.length;
  const idx = Array.from({ length: n }, (_, i) => i);
  const why = (cs: Card[]) => { for (const x of cs) if (x.k !== 'read' && !x.hook && x.item >= 0) { x.why ??= whyOf(it, x.item) || undefined; if (x.why && x.k === 'choice' && (x.opts[x.right]?.label === x.why || JSON.stringify(x.body ?? '').includes(JSON.stringify(x.why).slice(1, -1)))) x.why = undefined; } return cs; };
  if (step >= UNIT_ROUNDS) { // unit review / tests: one hard question per item
    const used = new Map<string, number>(); // a different kind for each item where one fits
    const one: Card[] = shuffle(idx, rnd).slice(0, 15).flatMap((i) => {
      const cs = cardsFor(it, i, 2 + (i % 2), rnd).filter((x) => x.k !== 'read');
      const x = cs.slice().sort((p, q) => (used.get(kindOf(p)) ?? 0) - (used.get(kindOf(q)) ?? 0))[0];
      if (x) used.set(kindOf(x), (used.get(kindOf(x)) ?? 0) + 1);
      return x ? [x] : [];
    });
    return spread(why([...one, ...(isArc(c, u, it) ? arcBoss(it as Extract<Items, { kind: 'hadith' }>, rnd, weakLines(c, u)) : [])])).slice(0, isArc(c, u, it) ? 12 - it.items.length : 12).concat(isArc(c, u, it) ? (it as Extract<Items, { kind: 'hadith' }>).items.map((x, i) => wholeCard(x, i)) : []);
  }
  const coin = Math.floor(step / ROUNDS), round = step % ROUNDS;
  const mine = idx.filter((i) => coinOf(n, i) === coin);
  // Each of the coin's items has the round it is met in: one a lesson (words two), a bigger coin doubling up early.
  const per = Math.max(it.kind === 'word' || it.kind === 'letter' ? 2 : 1, Math.ceil(mine.length / ROUNDS));
  const metAt = (k: number) => Math.floor(k / per);
  const fresh = mine.filter((_, k) => metAt(k) === round).slice(0, 3);
  const met = mine.map((i, k) => ({ i, age: round - metAt(k) })).filter((x) => x.age > 0);
  const before = idx.filter((i) => coinOf(n, i) < coin);
  const weak = weakOf(c, u).filter((i) => i < n && !fresh.includes(i));
  const out: Card[] = [];
  fresh.forEach((i, k) => {
    // Teach, then ask about it straight away (cards marked inl stay where they are); never a guess before teaching.
    const cs = cardsFor(it, i, 0, rnd);
    const taught = cs.filter((x) => x.k === 'read' || x.inl);
    const rest = cs.filter((x) => !x.inl);
    out.push(...why(taught), ...why(diverse(shuffle(asksOf(rest, up ? cardsFor(it, i, up, rnd) : []), rnd), 4)));
  });
  // A long hadith's next part (and then the whole of it) comes back as a read card in the lessons after it was met.
  const reads = met.flatMap((x) => cardsFor(it, x.i, x.age, rnd).filter((y) => y.k === 'read'));
  const metAsks = met.flatMap((x) => why(diverse(shuffle(mark(hard(x.age), cardsFor(it, x.i, hard(x.age), rnd)).filter((y) => y.k !== 'read'), rnd), Math.max(2, Math.ceil(8 / met.length)))));
  const back = [...weak, ...shuffle(before, rnd)].filter((v, k, a) => a.indexOf(v) === k && !met.some((x) => x.i === v)).slice(0, 6);
  const backAsks = back.flatMap((i) => why(mark(hard(Math.max(1, round)), cardsFor(it, i, hard(Math.max(1, round)), rnd)).filter((x) => x.k !== 'read').slice(0, 1)));
  const asked = out.filter((x) => x.k !== 'read' && !x.hook).length;
  const review = diverse(shuffle([...metAsks, ...backAsks], rnd), Math.max(4, 12 + up - asked));
  // one question of each kind per item (fill-ins and tiles may repeat: each asks a different word)
  const seen = new Set<string>();
  const fresh1 = (x: Card) => {
    if (x.k === 'read' || x.k === 'order' || x.prompt === ct('c.qFill') || x.prompt === ct('c.qNext') || x.prompt === ct('c.qOdd') || x.key.startsWith('letter:')) return true;
    const k = `${x.item}|${x.prompt}`; if (seen.has(k)) return false; seen.add(k); return true;
  };
  // typing and tracing are slower: a few a lesson, never most of it
  const slow = new Map<string, number>(), SLOW: Record<string, number> = { type: 3, trace: 2 };
  const few = (x: Card) => { const m = SLOW[x.k]; if (!m) return true; const n = slow.get(x.k) ?? 0; if (n >= m) return false; slow.set(x.k, n + 1); return true; };
  const kept = [...out, ...reads, ...review].filter(fresh1).filter(few);
  // Every lesson 10-14 exercises over at least 6 kinds (plan "How our courses teach"): a short one is topped up from
  // this lesson's items, then those met before, kinds not asked yet first.
  const goal = Math.min(14, 10 + up);
  let asks = kept.filter((x) => x.k !== 'read' && !x.hook).length;
  if (asks < goal) {
    const have = new Set(kept.filter((x) => x.k !== 'read').map(kindOf));
    const from = [...fresh, ...met.map((x) => x.i), ...back].filter((v, k, a) => a.indexOf(v) === k);
    const pool = shuffle(from.flatMap((i) => [1, 2, 3, 1, 2, 3].flatMap((r) => cardsFor(it, i, Math.min(3, r + up), rnd))).filter((x) => x.k !== 'read' && !x.inl && !x.hook), rnd);
    const count = new Map<string, number>(); for (const x of kept) if (x.k !== 'read') count.set(kindOf(x), (count.get(kindOf(x)) ?? 0) + 1);
    const sig = new Set(kept.map((x) => JSON.stringify([x.item, x.k, 'prompt' in x ? x.prompt : '', (x as { body?: unknown }).body ?? '', x.k === 'choice' ? x.opts[x.right]?.label : ''])));
    const fill: Card[] = [];
    for (const pass of [0, 1]) for (const x of pass ? pool : diverse(pool, pool.length)) {
      if (asks >= goal) break;
      if (!pass && have.has(kindOf(x))) continue;
      if ((count.get(kindOf(x)) ?? 0) >= 2 + Math.floor(up / 2) + (x.key.startsWith('letter:') ? 1 : 0)) continue; // no kind fills the lesson
      const g = JSON.stringify([x.item, x.k, 'prompt' in x ? x.prompt : '', (x as { body?: unknown }).body ?? '', x.k === 'choice' ? x.opts[x.right]?.label : '']);
      if (sig.has(g) || !fresh1(x) || !few(x)) continue;
      sig.add(g); have.add(kindOf(x)); count.set(kindOf(x), (count.get(kindOf(x)) ?? 0) + 1); fill.push(x); asks++;
    }
    kept.push(...why(fill));
  }
  // no question met in the last lessons comes back (rule 7), unless the lesson would get too short without it
  const unseen = kept.filter((x) => x.k === 'read' || x.hook || x.inl || !seenRecently(c, cardSig(u, x)));
  return spread(unseen.filter((x) => x.k !== 'read' && !x.hook).length >= 8 ? unseen : kept);
}

// ---------- the run ----------

export interface Prep { c: Kind; unitId: string; which: string; test: boolean; step: number; map: CourseMap; units: Unit[]; u: Unit; cards: Card[];
  /** the opening scene done right: the lesson's last card (after any cards that came back) */ endScene?: Card;
  /** practice / legendary: no lamps; legendary fails at its third mistake */ mode?: 'practice' | 'legend' | 'timed' | 'review'; /** legendary: mistakes allowed (one per 7 lines of a long hadith, at least 2 = out at the 3rd) */ allow?: number; unitOf?: Map<Card, string>;
  /** a lesson of the hadith met here, in the source's words (Try it today) */ quest?: string;
  /** a unit of the Forty's arc: one lesson a step (a long one: two) */ arc?: { long: boolean };
  /** a hadith taught with the method (data/hadithMethod.ts): its lessons for this reader, and this lesson's job (Lesson complete names it) */ method?: { plan: PlanLesson[]; job: string; /** most lessons its band allows, the Boss included */ max: number; /** its key lines to keep */ lines?: number; /** it carries His picture */ pic?: boolean; /** its lines */ drill?: number };
  /** a 7- or 30-day memory check of another hadith rode along (marked done when the lesson ends) */ check?: { u: string; at: 7 | 30 };
  /** the seed its cards were made from, and where a left lesson was */ seed?: number; resume?: import('../data/courseOpts').Resume;
  /** a hadith's line as written, and its voice (the lesson-end summary's lines to review) */ lineOf?: (item: number, ln: number) => { s: string; play?: () => void } | null }

/** Loads a lesson's items and makes its cards: a `Prep`, 'back' (no such unit) or 'empty' (offline, nothing to ask). */
export async function prepareLesson(c: Kind, unitId: string, which: string): Promise<Prep | 'back' | 'empty'> {
  const map = await courseMap(c);
  const units = map.levels.flatMap((lv) => lv.units);
  const u = units.find((x) => x.id === unitId);
  const test = which === 'jump' || which === 'cp' || which === 'unlock' || which === 'place' || which === 'here';
  const step = test ? UNIT_ROUNDS : Number(which) || 0;
  if (!u) return 'back';
  if (which === 'review') return prepareReview(c, map, units, u);
  if (which === 'practice' || which === 'legend' || which === 'timed') return prepareExtra(c, map, units, u, which);
  let it: Items | null = null;
  // A test samples the units it covers: the level's (checkpoint) or the levels before (jump).
  let testItems: Items[] = [];
  try {
    if (test) {
      const lv = map.levels.findIndex((l) => l.units.some((x) => x.id === unitId));
      // unlock: a test on this unit alone opens it early (from Topics), as Duolingo's jump does.
      // here: Duolingo's "Jump here?" on a locked unit of the path: a test on the units just before it and this one.
      const at = units.indexOf(u);
      const pool = which === 'unlock' ? [u] : which === 'here' ? units.slice(Math.max(0, at - 3), at + 1) : which === 'cp' ? map.levels[lv].units : map.levels.slice(0, lv).flatMap((l) => l.units);
      const pick = shuffle(pool).slice(0, 3);
      testItems = (await Promise.all(pick.map((x) => itemsOf(c, map, x).catch(() => null)))).filter((x): x is Items => !!x && x.items.length > 0);
      it = testItems[0] ?? null;
    } else it = await itemsOf(c, map, u);
  } catch { it = null; }
  if (!it || !it.items.length) return 'empty';
  if (!test) { prefetchAudio(it); void refreshPool(c); }
  if (!test && c === 'arbain') await loadChats(lang()); // Chat it out in the app's language
  const res = test ? null : resumeOf(`${c}/${unitId}/${which}`);
  const seed = res?.seed ?? (Date.now() & 0xffffff);
  // the hadith method (Marwan 22 Dec): hadiths 1–3 of the Forty, lessons by language and length
  const mNo = Number(/^h(\d+)$/.exec(unitId)?.[1]) || 0;
  const meth = !test && c === 'arbain' && it.kind === 'hadith' && isArc(c, unitId, it) && hasMethod(mNo) ? await methodCtx(c, map, units, unitId, it, mNo, step, seed + step) : null;
  const mLesson = meth && step < UNIT_ROUNDS ? methodLesson(meth.ctx) : null;
  if (mLesson || meth) { // no format opens two lessons in a row (kept per course on the device)
    const cs = mLesson ? mLesson.cards : (meth!.boss = methodBossLesson(meth!.ctx));
    let last = ''; try { last = localStorage.getItem(`courseFirst:${c}`) ?? ''; } catch { /* private mode */ }
    const f = openOther(cs, last); try { localStorage.setItem(`courseFirst:${c}`, f); } catch { /* private mode */ }
  }
  const cards0 = mLesson ? mLesson.cards : meth ? meth.boss! : test
    ? shuffle(testItems.flatMap((x, k) => lessonCards(x, c, `t${k}`, UNIT_ROUNDS, seed + k).slice(0, testItems.length === 1 ? 12 : 5))).slice(0, 12)
    : lessonCards(it, c, unitId, step, seed + step, map.levels.findIndex((l) => l.units.some((x) => x.id === unitId)), adaptOf(c));
  const cards = withOpts(!test && adaptOf(c) < 0 ? cards0.map(easier) : cards0);
  // Page map (spec 19): one ayah of the lesson placed on its mushaf page (the layout loads in the background; not there yet = next time)
  if (!test && it.kind === 'ayah' && it.items.length && !it.sheet) {
    const m = peekMushaf() ?? await Promise.race([loadMushaf().catch(() => null), new Promise<null>((r) => setTimeout(() => r(null), 1200))]);
    const ii = (seed + step) % it.items.length, pm = m ? pageMapCard(it.items[ii], ii, m) : null;
    if (pm) { let after = -1; cards.forEach((x, j) => { if (x.item === ii && x.k === 'read') after = j; }); cards.splice(after >= 0 ? Math.min(cards.length, after + 3) : cards.length, 0, pm); }
  }
  // Steps (spec 9): the unit that teaches an act of worship gets its steps after the hadith is met
  const su = !test ? STEP_UNITS[`${c}:${unitId}`] : undefined, sst = su ? stepsOf(su.steps, lang()) : null;
  if (su && sst && it.kind === 'hadith') {
    const ii = (it.items as { id: number }[]).findIndex((x) => x.id === su.item);
    if (ii >= 0) { const after = cards.findIndex((x) => x.item === ii && x.k === 'read'); cards.splice(after >= 0 ? after + 1 : 0, 0, ...stepsCards(sst, su.steps, ii, step % UNIT_ROUNDS, seed + 53)); }
  }
  if (!cards.length) return 'back';
  // Speaking (Duolingo's): one card a lesson asks the learner to say the new Arabic aloud, where the phone hears Arabic.
  // (asked once per start, and warmed by the path: on a phone it asks each recogniser, up to 1.5 s each, so a lesson never
  // waits on it: not known yet = no speaking card this time; QA run 150, the first card took > 3 s at 6x)
  const arc = !test && step < UNIT_ROUNDS && isArc(c, unitId, it);
  // no card is forced into every lesson (rule 7): the speaking card at most once every 3 lessons, on another line each time
  // a method hadith: speaking only while memorising (its Keep lessons)
  if (!test && (!meth || !!mLesson?.cards.some((x) => x.fmt === 'pieces' || x.fmt === 'fade' || x.fmt === 'letters' || x.fmt === 'spell')) && !speakOff() && speakDue(c) && !(it.kind === 'ayah' && it.sheet) && await Promise.race([followSupported().catch(() => false), new Promise<boolean>((r) => setTimeout(() => r(false), 200))])) {
    const first = cards.find((x) => x.item >= 0 && x.k !== 'read')?.item ?? -1;
    const sp = first >= 0 ? speakText(it, first, lessonNo(c), lastSpoken(c)) : null;
    if (sp) {
      const at = (() => { let k = -1; cards.forEach((x, j) => { if (x.item === first && (x.k === 'read' || x.inl)) k = j; }); return k >= 0 ? k + 1 : -1; })();
      cards.splice(at >= 0 ? at : Math.min(cards.length, 5), 0, { k: 'read', key: 'speak', item: first, speak: sp.s, speakQ: sp.q,
        view: [{ t: 'kicker', s: ct('c.speakKicker') }, { t: 'coach', s: ct('c.speakQ') },
          // Voice A says it first where the line has a checked voice (hear it, then say it)
          ...(it.kind === 'hadith' && it.items[first]?.say ? [{ t: 'play' as const, play: () => void sayText(String(it.items[first].id), sp.s, slowing()) }] : [])] });
    }
  }
  let endScene: Card | undefined;
  // Hook: a hadith's first lesson opens on an everyday scene (our own words, scripts/courses/hooks), said by the lesson's character
  // "A moment" only on a hadith's first lesson (arc: the unit's first; elsewhere a coin's first), its "done right"
  // scene where the unit closes (the arc's last step), never on every 4th lesson (Marwan 22 Dec: the same picture 7 times)
  const firstOfUnit = arc ? step === 0 : step % ROUNDS === 0;
  const lastOfUnit = arc && step >= (COINS - 1) * ROUNDS && (!arcLong(it as Extract<Items, { kind: 'hadith' }>) || step % ROUNDS >= 2);
  if (meth) endScene = mLesson?.end; // its story closes in the live lesson; no other scene
  else if (!test && (firstOfUnit || lastOfUnit) && it.kind === 'hadith') {
    const first = cards.find((x) => x.item >= 0)?.item ?? -1;
    const x = first >= 0 ? it.items[first] : null;
    const line = x && !x.f ? x.k ?? null : null;
    const cast = castFor(unitId);
    // illustrated (courseScenes.ts): the user's own character and the cast member act it; the lesson ends on it done right
    const sid = x ? sceneId(String(x.id), false, cast) : null, eid = x ? sceneId(String(x.id), true, cast) : null;
    if (line && firstOfUnit) cards.unshift({ k: 'read', key: 'scene', item: -1, view: [{ t: 'kicker', s: ct('c.moment') }, ...(sid ? [{ t: 'scene' as const, id: sid }] : []), { t: 'cast', id: cast, name: castName(cast), s: line }] });
    if (line && eid && (lastOfUnit || !arc)) endScene = { k: 'read', key: 'sceneEnd', item: -1, view: [{ t: 'kicker', s: ct('c.doneRight') }, { t: 'scene', id: eid }, { t: 'coach', s: ct('c.doneRightLine') }] };
  }
  // Play with it ends on a reflection where the hadith lists lessons of its own (never graded)
  // the reflection once per unit (the arc's "live it" step), one thing to act on, never in every lesson
  if (!meth && !test && step < UNIT_ROUNDS && it.kind === 'hadith' && (arc ? Math.floor(step / ROUNDS) === 4 && step % ROUNDS < 2 : step % ROUNDS === ROUNDS - 1)) {
    const first = cards.find((x) => x.item >= 0)?.item ?? -1;
    const rf = first >= 0 ? reflectCard(it, first) : null;
    if (rf) cards.push(rf);
  }
  // every lesson after the first mixes in a short review (rules 3, 4): 2 or 3 lines of earlier hadiths that are due,
  // asked from memory (spaced ~1, 3, 7 days by the half-life model); the rest of the lesson is new
  let unitOf: Map<Card, string> | undefined;
  if (arc && c === 'arbain' && (!meth || planAt(step, meth.plan) >= 1)) {
    // more of them while many lines wait (up to 5), so new lines never pile up faster than they come back
    // a method lesson stays inside 10–15 exercises: the reviews take what is left (Say it aloud and a memory check kept room)
    const backMax = Math.min(reviewLoad(c) >= LOADED - 2 ? 5 : 3, meth ? Math.max(1, MAX_EX - cards.filter(isExercise).length - 2) : 9);
    const due = dueLines(c, 10).filter((d) => d.u !== unitId);
    const ids = [...new Set(due.map((d) => d.u))].slice(0, backMax), loaded = new Map<string, Items>();
    await Promise.all(ids.map(async (id) => { const x = units.find((y) => y.id === id); const li = x ? await itemsOf(c, map, x).catch(() => null) : null; if (li?.kind === 'hadith' && li.items.length) loaded.set(id, li); }));
    const rnd = seeded(seed + 97), back: Card[] = [];
    for (const d of due) {
      const li = loaded.get(d.u); if (li?.kind !== 'hadith' || back.length >= backMax) continue;
      const x = li.items[d.i]; if (!x) continue;
      // the kind its recall asks for, else the nearest kind this lesson has fewer than two of (variety first, rule 7)
      const want: MemoryKind[] = d.r < 0.3 ? ['pieces', 'fade', 'letters'] : d.r < 0.55 ? ['fade', 'letters', 'pieces', 'spell'] : ['letters', 'spell', 'fade', 'pieces'];
      const used = (k: MemoryKind) => { const t = memoryCard(x, d.i, k, d.ln, 2, () => 0.5); return meth && t ? cards.concat(back).filter((y) => isExercise(y) && fmtN(y) === fmtN(t)).length : cards.concat(back).filter((y) => y.k === 'order' && fmtKey(y) === fmtKey(t ?? y)).length; };
      const kind = want.find((k) => used(k) < 2) ?? (meth ? null : want[0]);
      if (!kind) continue;
      const m = memoryCard(x, d.i, kind, d.ln, d.r < 0.3 ? 1 : 2, rnd);
      if (!m || seenRecently(c, cardSig(d.u, m)) && back.length) continue;
      const card: Card = { ...m, from: d.u, body: [{ t: 'kicker', s: ct('c.review') }, ...(('body' in m && m.body) || [])] } as Card;
      (unitOf ??= new Map()).set(card, d.u); back.push(card);
    }
    // spread through the second half of the lesson, before the reflection and the chat
    const tail = cards.findIndex((x) => x.reflect || x.chatOut);
    const end = tail >= 0 ? tail : cards.length;
    back.forEach((b, k) => { const at = Math.max(1, Math.min(end + k, Math.round(cards.length * (0.5 + k * 0.15)))); if (meth) placeIn(cards, b, at, end + k); else cards.splice(at, 0, b); });
  }
  // Memory checks (Portnoff et al. 2021): a hadith kept by heart ~7 and ~30 days ago gets 2 recall cards in a later
  // lesson, no lanterns; on the A/B flag `memChecks` only (the other side is the comparison)
  let check: Prep['check'];
  const mc = meth && planAt(step, meth.plan) >= 1 ? memoryCheckDue(c) : null;
  if (mc && mc.u !== unitId && await abOn('memChecks').catch(() => false)) {
    const ou = units.find((y) => y.id === mc.u), oi = ou ? await itemsOf(c, map, ou).catch(() => null) : null;
    const x = oi?.kind === 'hadith' ? oi.items[0] : null;
    if (x) {
      const n = hadithLines(x).length, rnd = seeded(seed + 131), lns = n > 1 ? [0, n - 1] : [0, 0];
      const two = lns.map((ln, j) => memoryCard(x, 0, j ? 'fade' : 'letters', ln, 3, rnd, true)).filter((y): y is Card => !!y)
        .map((m) => ({ ...m, from: mc.u, noLamp: true, body: [{ t: 'kicker', s: ct('c.mcheck') }, ...(('body' in m && m.body) || [])] }) as Card);
      if (two.length === 2) {
        two.forEach((b, j) => { (unitOf ??= new Map()).set(b, mc.u); placeIn(cards, b, Math.round(cards.length * (0.4 + 0.3 * j)), cards.length); });
        check = mc;
      }
    }
  }
  const usedOn = test ? undefined : cards.find((x) => x.k === 'read' && x.item >= 0 && x.key.startsWith('hadith:'));
  const qx = usedOn && it.kind === 'hadith' ? it.items[usedOn.item] : null;
  const lineOf = (i: number, ln: number) => {
    const x = it.kind === 'hadith' ? it.items[i] : null, s = x ? hadithLines(x)[ln]?.join(' ') : null;
    return x && s ? { s, play: x.say && x.sayL?.[ln] ? () => void sayText(String(x.id), s, slowing()) : undefined } : null;
  };
  // "Did you do it?" (knowledge with action): a plan made on an earlier day is asked about first, never graded
  const pl = meth ? pendingLived(METHOD_NOS) : null;
  if (pl) cards.unshift({ k: 'choice', key: `did:${pl.no}`, fmt: 'did', item: -1, reflect: true, lived: pl.no, prompt: ct('c.didYouQ'),
    body: [{ t: 'kicker', s: ct('c.mdidK') }, { t: 'lead', s: pl.p }], right: -1, opts: [ct('c.didYes'), ct('c.didSome'), ct('c.didNot')].map((label) => ({ label })) });
  if (meth) seedDiffs(c, unitId, step, cards);
  return { c, unitId, which, test, step, map, units, u, cards, endScene, seed, unitOf, arc: arc ? { long: arcLong(it as Extract<Items, { kind: 'hadith' }>) } : undefined, method: meth ? { plan: meth.plan, job: mLesson?.job ?? '', max: meth.max, lines: meth.lines, pic: !!meth.ctx.m.pic, drill: drillLines(it.items[0] as Parameters<typeof drillLines>[0]).length } : undefined, check, resume: res ?? undefined, quest: qx && !qx.d ? qx.h?.[0] : undefined, lineOf };
}

/** What a method lesson is made from: the content in the reader's language, the plan, the other method hadiths (their
 *  benefits as wrong options with their own source, Which hadith fits?), the related ayah from the bundled text. */
async function methodCtx(c: Kind, map: CourseMap, units: Unit[], unitId: string, it: Extract<Items, { kind: 'hadith' }>, no: number, step: number, seed: number): Promise<{ ctx: MethodCtx; plan: PlanLesson[]; max: number; lines: number; boss?: Card[] } | null> {
  await loadMethodL10n();
  const l = lang(), ar = l === 'ar', mm = methodOf(no, l);
  if (!mm) return null;
  const x = it.items[0], whole = !ar && !!courseOpts().whole, D = drillLines(x).length;
  const keyN = memoLines(x, no, ar, whole, D <= METHOD_PLAN.len.short).length, plan = planOf(D, ar, keyN), k = planAt(step, plan);
  rememberPlanLen(c, unitId, ar, plan.length);
  const others = (await Promise.all(METHOD_NOS.filter((o) => o !== no).map(async (o) => {
    const om = methodOf(o, l)?.m, ou = units.find((y) => y.id === `h${o}`);
    const oi = ou ? await itemsOf(c, map, ou).catch(() => null) : null, oh = oi?.kind === 'hadith' ? oi.items[0] : null;
    return om ? { no: o, name: om.name, h: oh?.h ?? [], why: om.connect.why, title: om.map.title, met: roundsDone(c, `h${o}`) > 0 } : null;
  }))).filter((y): y is NonNullable<typeof y> => !!y);
  const { s, a } = mm.m.connect;
  const [tx, tr, meta] = await Promise.all([surahText(s).catch(() => [] as string[]), surahTranslation(s).catch(() => [] as string[]), loadMeta().catch(() => null)]);
  const sm = meta?.[s - 1];
  const ayah = tx[a - 1] ? { ar: tx[a - 1], tr: tr[a - 1] ?? '', ref: sm ? uiRef(sm, a) : `${s}:${a}`, play: () => playAyah(s, a) } : undefined;
  const ctx: MethodCtx = { it, c, u: unitId, no, lesson: plan[k], k, seed, ar, whole, known: knownByHeart(c, unitId), m: mm.m, cast: castFor(unitId), others, ayah,
    seen: (y) => seenRecently(c, cardSig(unitId, y)), used: methodUse(c, unitId, step) };
  return { ctx, plan, max: BAND_MAX[ar ? 'ar' : 'other'][bandOf(D)], lines: keyN };
}

/** Timed rounds are word games only (the Arabic course's words): never a clock on sacred text. */
export const timedOk = (c: string) => c === 'arabic';
/** Practice: the weak items of up to three units (then others of theirs); Legendary: every item of a finished unit at
 *  its hardest, no lamps. */
/** Timed: as many questions as fit in a minute from the units learned so far (the weak ones first), no lamps. */
async function prepareExtra(c: Kind, map: CourseMap, units: Unit[], u: Unit, which: 'practice' | 'legend' | 'timed'): Promise<Prep | 'back' | 'empty'> {
  const timed = which === 'timed';
  // a clock only on word games, never on the Quran or a hadith (plan item 30, the rulebook)
  if (timed && !timedOk(c)) return 'back';
  const pick = which === 'legend' ? [u] : (() => { const p = practiceUnits(c, units); return p.length ? p : [u]; })();
  const loaded = (await Promise.all(pick.map(async (x) => ({ u: x, it: await itemsOf(c, map, x).catch(() => null) })))).filter((x) => x.it?.items.length);
  if (!loaded.length) return 'empty';
  // the Forty's Legendary keeps its place (a long hadith can be left and finished later): same seed, same cards
  const res = which === 'legend' ? resumeOf(`${c}/${u.id}/legend`) : null;
  const seed = res?.seed ?? (Date.now() & 0xffffff), rnd = seeded(seed);
  const unitOf = new Map<Card, string>();
  const cards: Card[] = [];
  for (const { u: x, it } of loaded) {
    const n = it!.items.length;
    const weak = [...dueOf(c, x.id), ...weakOf(c, x.id)].filter((i, k, a) => i < n && a.indexOf(i) === k);
    const idx = which === 'legend' ? shuffle(Array.from({ length: n }, (_, i) => i), rnd)
      : [...weak, ...shuffle(Array.from({ length: n }, (_, i) => i).filter((i) => !weak.includes(i)), rnd)];
    // The Forty's Legendary: the whole hadith, every line in order (legendCards); one hadith after the other
    if (which === 'legend' && isArc(c, x.id, it!)) { for (let i = 0; i < n; i++) for (const card of legendCards((it as Extract<Items, { kind: 'hadith' }>).items[i], i, rnd)) { unitOf.set(card, x.id); cards.push(card); } continue; }
    for (const i of idx.slice(0, which === 'legend' ? 15 : timed ? 12 : 6)) {
      for (const card of cardsFor(it!, i, which === 'legend' ? 3 : 2, rnd).filter((y) => y.k !== 'read').slice(0, which === 'legend' ? 1 : 2)) { unitOf.set(card, x.id); cards.push(card); }
    }
  }
  const out = withOpts(which === 'legend' ? (isArc(c, u.id, loaded[0].it!) ? cards : cards.slice(0, 15)) : shuffle(cards, rnd).slice(0, timed ? 40 : 12)).filter((x) => !timed || (x.k !== 'trace' && !x.speak));
  if (!out.length) return 'back';
  const arcLegend = which === 'legend' && isArc(c, u.id, loaded[0].it!);
  return { c, unitId: u.id, which, test: false, step: UNIT_ROUNDS, map, units, u, cards: out, mode: which, unitOf, seed: arcLegend ? seed : undefined, resume: arcLegend ? res ?? undefined : undefined, allow: arcLegend ? Math.max(2, Math.ceil(out.length / 7) - 1 + 2) : undefined };
}

/** The daily 2-minute review (spec 20): the lines starting to slip, weakest first, each asked from memory once (the harder
 *  the further it slipped), the first two also by ear when they have a voice; ~8 cards, no lamps. */
async function prepareReview(c: Kind, map: CourseMap, units: Unit[], u: Unit): Promise<Prep | 'back' | 'empty'> {
  // a longer review while many lines wait (one review then clears what a day of lessons adds)
  const due = dueLines(c, reviewLoad(c) >= LOADED ? 12 : 6);
  if (!due.length) return prepareExtra(c, map, units, u, 'practice');
  const ids = [...new Set(due.map((d) => d.u))];
  const loaded = new Map<string, Items>();
  await Promise.all(ids.map(async (id) => { const x = units.find((y) => y.id === id); const it = x ? await itemsOf(c, map, x).catch(() => null) : null; if (it?.items.length) loaded.set(id, it); }));
  const seed = Date.now() & 0xffffff, rnd = seeded(seed);
  const unitOf = new Map<Card, string>(), cards: Card[] = [];
  const add = (card: Card | null, id: string) => { if (card && cards.length < 8) { unitOf.set(card, id); cards.push(card); } };
  due.forEach((d, k) => {
    const it = loaded.get(d.u);
    if (it?.kind !== 'hadith') return;
    const x = it.items[d.i];
    if (!x) return;
    if (k < 2 && x.say && x.sayL?.[d.ln]) add(hearCard(it, d.i, d.ln, seed + k), d.u);
    const kind: MemoryKind = d.r < 0.3 ? 'pieces' : d.r < 0.55 ? 'fade' : 'letters';
    add(memoryCard(x, d.i, kind, d.ln, d.r < 0.3 ? 1 : 2, rnd), d.u);
  });
  if (cards.length < 3) return prepareExtra(c, map, units, u, 'practice');
  const first = units.find((y) => y.id === due[0].u) ?? u;
  return { c, unitId: first.id, which: 'review', test: false, step: UNIT_ROUNDS, map, units, u: first, cards: withOpts(cards), mode: 'review', unitOf };
}

/** Two lines word by word: the words of each that the other lacks are marked (a longest-common-subsequence match). */
export function wordDiff(mine: string, right: string, ar: boolean): NonNullable<Sheet['diff']> {
  const a = mine.split(/\s+/).filter(Boolean), b = right.split(/\s+/).filter(Boolean);
  const L = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const ia = new Set<number>(), ib = new Set<number>();
  for (let i = 0, j = 0; i < a.length && j < b.length;) { if (a[i] === b[j]) { ia.add(i); ib.add(j); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
  return { mine: a.map((w, k) => [w, !ia.has(k)]), right: b.map((w, k) => [w, !ib.has(k)]), ar };
}
export interface Sheet { ok: boolean; title: string; answer: Opt | null; why?: string; /** a card missed earlier, now right ("Got it now" spark) */ now?: boolean; /** a scenario's friend reacting */ say?: { id: string; who: string; s: string }; /** myth or fact: the stamp and the hadith's words */ cite?: { myth: boolean; q: string; ar: boolean; src: string; say?: string; stamp?: string }; /** a miss on the Quran's words: shown calmly, never red */ calm?: boolean; /** a short, quiet title (a reflection: nothing to grade) */ soft?: boolean; /** a Keep card missed: what the learner gave and the hadith's words side by side, each differing word marked (Bukhari 247: he gave the exact word back) */ diff?: { mine: [string, boolean][]; right: [string, boolean][]; ar: boolean } }
/** A lesson in play. Every action changes the state and calls `changed`; the screens draw `this` again. */
export class LessonRun {
  /** the phone's lesson screen draws a new hadith line by line (the web draws it whole) */
  static stepLines = false;
  readonly cards: Card[];
  at = 0; right = 0; asked = 0; mistakes = 0; combo = 0; hardRight = 0; /** the longest run of right answers */ topCombo = 0;
  readonly started = Date.now();
  private readonly missed = new Set<Card>();
  /** the card's own answer state */
  pick = -1; chosen: number[] = []; bank: number[] = [];
  left: number | null = null; matched = new Set<number>(); wrongMatch = 0; bad: { side: 'l' | 'r'; k: number } | null = null;
  L: number[] = []; R: number[] = [];
  sheet: Sheet | null = null;
  /** the last wrong answer was a free try (spec 9) */ private freeTry = false;
  /** a combo to cheer (3, 5, 10, 15), with a count that changes each time so a screen can play it once */
  cheer = 0; cheers = 0;
  /** a lantern came back from answers in a row: the in-a-row moment says so */
  relit = false;
  /** "Already know it by heart?": the adaptive check (Rasch), and how many were missed */ know: Adaptive<Card> | null = null; knowMiss = 0;
  /** the lesson's one big moment (a full-screen "N in a row") has played; the card the last small one was on */ bigDone = false; lastSmall = -9;
  /** the full-screen "5 in a row!" between two cards (native moments: courseLesson.ts sets it); 3 only makes the bar glow */
  static playCheer: ((n: number, relit?: boolean) => Promise<void>) | null = null;
  out = false; done = false;
  /** The Lesson complete screen (Duolingo's): shown before the reward moment, left with `endGo()`. */
  end: LessonEnd | null = null;
  /** the cast member keeping the learner company this lesson */
  cast: CastId = 'huda';
  private endDone: (() => void) | null = null;
  /** 0: the stats; 1: what goes with it (Try it today, the league), on a screen of its own so neither scrolls; 2: today's goals; 3: the jump-ahead offer */
  endPage = 0;
  /** the goal bars' choice: open the goal chest now (else it waits on Goals) */
  chestGo = false;
  endGo(open = false) {
    const e = this.end;
    if (e && this.endPage === 0 && (e.quest || e.league || e.wquest)) { this.endPage = 1; this.emit(); return; }
    this.chestGo = open;
    const f = this.endDone; this.endDone = null; f?.();
  }
  /** today's goals as they stood when the lesson began (the bars fill from there) */
  private goalsBefore: Record<string, number> = {};
  private showEnd(e: LessonEnd) { this.end = e; this.emit(); return new Promise<void>((r) => { this.endDone = r; }); }
  /** 1 when the card just changed (a screen slides it in) */
  fresh = true;
  /** "Wait, don't go!": the quit sheet is up */
  asking = false;
  /** the word whose meaning shows (its place in the card's views), on the phone */
  tip: string | null = null;
  /** a run of 3 right answers or more lights the progress bar */
  get hot() { return this.combo >= 3; }
  /** ten in a row: the bar blazes */ get blaze() { return this.combo >= 10; }
  /** no lamps here (tests, practice, Legendary) */
  get lampless() { return this.p.test || !!this.p.mode || !!courseOpts().kids; }
  /** The Prophet's ﷺ "three times" (Bukhari 95): each key line met in this lesson, with how many of its three meetings
   *  (build, hear, recall) are done; three small dots per line under the progress bar. */
  dots: { ln: number; n: number }[] = [];
  /** a line just reached its third meeting: "Line kept" (a count that changes each time, so a screen plays it once) */ kept = 0; keptLn = -1;
  private noteDot(card: Card, ok: boolean) {
    if (!ok || card.from || card.ln === undefined || !this.p.method || this.missed.has(card)) return;
    const d = this.dots.find((x) => x.ln === card.ln); if (!d || d.n >= 3) return;
    d.n++;
    if (d.n === 3) { this.kept++; this.keptLn = d.ln; const no = numbersOf(this.p.u)[0]; if (no) keepLine(no, d.ln, this.keyOf); }
  }
  /** the hadith's key lines in all (for the card's glow) */ private keyOf = 0;
  /** the Guess first pick, recalled at the end */ private guessed: { g: string; r: string; ok: boolean } | null = null; private recapped = false;
  constructor(readonly p: Prep, private readonly changed: () => void, readonly back: () => void = () => { location.hash = '#/learn'; }) {
    this.cards = p.cards.slice();
    if (p.method && !p.mode && p.step < UNIT_ROUNDS) { // the learning dashboard's counts (anonymous, once a phone a day)
      if (planAt(p.step, p.method.plan) === 0) mark('ev:hm-l1-s');
      try { const d = localStorage.getItem('hmL1Day'), y = new Date(Date.now() - 864e5).toDateString(); if (d === y) { mark('ev:hm-back'); localStorage.removeItem('hmL1Day'); } } catch { /* private */ }
    }
    if (p.method) {
      const MEM = new Set(['fade', 'letters', 'spell', 'pieces', 'hear', 'gapear']);
      const lns = [...new Set(p.cards.filter((c) => !c.from && c.ln !== undefined && MEM.has(c.fmt ?? '')).map((c) => c.ln!))];
      // a line counts only where the lesson meets it three times (the Keep lessons)
      this.dots = lns.filter((ln) => p.cards.filter((c) => !c.from && c.ln === ln && MEM.has(c.fmt ?? '')).length >= 3).sort((a, b) => a - b).map((ln) => ({ ln, n: 0 }));
      this.keyOf = p.method.lines ?? this.dots.length;
    }
    setTimeout(warmSounds, 1200); // the first answer's sound is ready at once (the noise is made once, ~30 ms on a slow phone)
    if (!p.test && !p.mode) void import('../data/goals').then((m) => { for (const g of m.todayGoals()) this.goalsBefore[g.id] = g.done; }).catch(() => {});
    // Duolingo's start: the character greets and says how long it is (a test starts straight away).
    const cast = castFor(p.unitId);
    this.cast = cast;
    if (!p.test && !p.mode) {
      // The lesson card (Duolingo's): its goal, its length and its XP, then the character's line.
      const qs = p.cards.filter((c) => c.k !== 'read' && !c.hook && c.use === undefined && !c.reflect).length;
      const fresh = new Set(p.cards.filter((c) => c.hook || (c.k === 'read' && c.item >= 0 && c.key !== 'review')).map((c) => c.item)).size;
      const mins = Math.max(2, Math.round((p.cards.length * 14) / 60));
      this.cards.unshift({ k: 'read', key: 'start', item: -1, view: [{ t: 'kicker', s: unitTitle(p.u, p.units.indexOf(p.u)) },
        { t: 'lead', s: fresh ? ct('c.goalNew', { n: fresh, m: qs }) : ct('c.goalReview', { m: qs }) },
        { t: 'small', s: `${ct('c.aboutMin', { n: mins })} · +15 ${ct('c.xp')}` },
        { t: 'cast', id: cast, name: castName(cast), s: castHi(cast) },
        { t: 'coach', s: ct('c.startLine', { n: qs }) }] });
    }
    const rs = p.resume;
    this.base = this.cards.length;
    if (rs && rs.at > 0 && (rs.base === undefined || rs.base === this.base)) {
      // the cards missed before come back at the end as they would have (after the character's line)
      const miss = (rs.miss ?? []).filter((k) => k >= 0 && k < this.base);
      if (miss.length && !p.test && p.mode !== 'legend') this.cards.push(this.reviewCard());
      for (const k of miss) { const card = this.cards[k]; if (card && !this.missed.has(card)) { this.missed.add(card); this.cards.push(card); } }
      if (rs.at < this.cards.length) { this.at = rs.at; this.right = rs.right; this.asked = rs.asked; this.mistakes = rs.mistakes; this.combo = rs.combo ?? 0; this.resumed = true; }
    }
    this.enter();
    this.guardBack();
    if (p.mode === 'timed') this.clock();
  }
  /** Timed practice: seconds left (60 to start, +3 for each right answer, as Duolingo's timed challenges) */
  secs = TIMED_S;
  private tick = 0;
  private clock() {
    const t0 = performance.now(); let bonus = 0, seen = 0;
    const step = () => {
      if (this.done || this.end) return;
      if (this.right > seen) { bonus += (this.right - seen) * 3; seen = this.right; }
      const l = Math.max(0, Math.ceil(TIMED_S + bonus - (performance.now() - t0) / 1000));
      if (l !== this.secs) { this.secs = l; if (l <= 5 && l > 0) haptic(4); this.emit(); }
      if (l <= 0) { this.sheet = null; void this.finish(); return; }
      this.tick = window.setTimeout(step, 250);
    };
    this.tick = window.setTimeout(step, 250);
  }
  get timed() { return this.p.mode === 'timed'; }
  /** Android back mid-lesson asks "Quit lesson?" like Duolingo: the lesson holds a history entry of its own (backButton.ts
   *  steps back over it), and leaving it re-opens the question instead of the path. Gone once the address changes. */
  private guardBack() {
    const hash = location.hash;
    const push = () => { try { history.pushState({ ...(history.state ?? {}), __lesson: 1 }, ''); } catch { /* ignore */ } };
    const on = () => {
      if (location.hash !== hash) { removeEventListener('popstate', on); return; }
      if ((history.state as { __lesson?: number } | null)?.__lesson) return; // back on ours from a sheet above it
      if (this.done || this.end) { removeEventListener('popstate', on); this.back(); return; }
      push();
      if (this.asking) this.stay(); else this.askQuit();
    };
    push();
    addEventListener('popstate', on);
  }
  /** picked up where it was left (a screen says so once) */
  resumed = false;
  private keep() {
    const { p } = this;
    if (p.test || (p.mode && !(p.mode === 'legend' && p.allow != null)) || p.seed === undefined) return;
    keepResume({ key: `${p.c}/${p.unitId}/${p.which}`, seed: p.seed, at: this.at, right: this.right, asked: this.asked, mistakes: this.mistakes,
      base: this.base, miss: [...this.missed].map((c) => this.cards.indexOf(c)).filter((k) => k >= 0 && k < this.base), combo: this.combo });
  }
  /** The summary's lines: each hadith line a missed card asked about, once, at most two (an end screen never scrolls). */
  reviewLines() {
    const seen = new Set<string>(), out: { s: string; play?: () => void }[] = [];
    for (const card of this.missed) { if (card.ln == null || out.length >= 2) continue; const k = `${card.item}:${card.ln}`; if (seen.has(k)) continue; seen.add(k); const l = this.p.lineOf?.(card.item, card.ln); if (l) out.push(l); }
    return out.length ? out : undefined;
  }
  /** how many cards the lesson started with (missed ones are added after) */
  private base = 0;
  private reviewCard(): Card { return { k: 'read', key: 'review', item: -1, view: [{ t: 'cast', id: this.cast, name: castName(this.cast), s: ct('c.reviewLine') }] }; }
  /** when the card on screen showed (for the time a question takes) */
  private shownAt = 0;
  /** teaching cards whose sound already played by itself */
  private readonly heard = new Set<string>();
  /** The time each question took, right or wrong, sent with the anonymous daily counts (no id, no answer): which kinds are slow or hard. */
  private timeIt(card: Card, ok: boolean) {
    const s = (performance.now() - this.shownAt) / 1000;
    this.noteDot(card, ok);
    if (!this.missed.has(card)) { const { c, unitId, step } = this.p; const uid = this.p.unitOf?.get(card) ?? unitId; answered(c, modelId(c, uid, step, card), memKeyOf(c, uid, card), ok, s * 1000, card.k === 'choice' && !ok ? this.pick : undefined); }
    const b = s < 5 ? '5' : s < 10 ? '10' : s < 20 ? '20' : s < 40 ? '40' : 'x';
    const kind = `${card.k}${card.hard ? '-h' : ''}`;
    mark(`ev:q-${kind}-${ok ? 'r' : 'w'}-${b}`);
    mark(`ev:qc-${this.p.c.replace(/[^a-z0-9]/g, '').slice(0, 12)}-${ok ? 'r' : 'w'}`);
  }
  // ---------- the lesson's ⋯ settings ----------
  /** the settings panel is up */
  setting = false;
  get opts(): CourseOpts { return courseOpts(); }
  openOpts() { haptic(); this.setting = !this.setting; this.emit(); }
  setOpt(o: Partial<CourseOpts>) {
    haptic(); setCourseOpts(o);
    // what is still to come follows at once (the card on screen stays as it is)
    const rest = withOpts(this.cards.slice(this.at + 1));
    this.cards.splice(this.at + 1, this.cards.length, ...rest);
    this.emit();
  }
  /** Can't listen now: listening questions left out for 15 minutes (the one on screen too). */
  quiet() {
    setCourseOpts({ quiet: Date.now() + 15 * 60000 });
    this.setting = false;
    const c = this.card;
    if (c && needsEars(c) && !this.sheet) { this.cards.splice(this.at, 1); this.cards.splice(this.at, this.cards.length, ...withOpts(this.cards.slice(this.at))); this.nextCard(); return; }
    this.setOpt({});
  }
  get card(): Card | undefined { return this.cards[this.at]; }
  get progress() { return Math.min(1, this.at / Math.max(1, this.cards.length)); }
  get canCheck(): boolean {
    const c = this.card;
    if (!c || this.sheet) return false;
    if (c.k === 'type') return this.typed.trim().length > 0;
    if (c.k === 'trace') return this.traceScore >= 0;
    return c.k === 'choice' ? this.pick >= 0 : c.k === 'order' ? (c.extra?.length ? this.chosen.length > 0 : this.chosen.length === c.pieces.length) : false;
  }
  /** the folds open on this card (a hadith's "Read the full hadith"), by their place */
  open = new Set<string>();
  toggle(k: string) { haptic(); if (!this.open.delete(k)) this.open.add(k); this.emit(); }
  private enter() {
    const c = this.card;
    this.typed = ''; this.traceScore = -1; this.traceN++;
    { const hc = this.stepChat(); let k = 0; if (hc) while (k < hc.rows.length - 1 && hc.rows[k][0] === 3) k++; this.shown = k; }
    this.pick = -1; this.chosen = []; this.left = null; this.matched = new Set(); this.wrongMatch = 0; this.bad = null; this.sheet = null; this.fresh = true; this.tip = null; this.open = new Set(); this.speech = null; this.shownAt = performance.now(); this.count = 0; this.sortAt = 0; this.sortBad = []; this.sortRun = 0; this.sortFly = null;
    stopVoice(); // a line still speaking stops with its card
    // the map draws itself, a box a second, on the phone's lesson screen (the web plays the same with CSS delays)
    if (LessonRun.stepLines && c?.k === 'read') {
      const fl = c.view.find((v): v is Extract<V, { t: 'flow' }> => v.t === 'flow' && !!v.arrows);
      if (fl && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        fl.drawn = 1;
        const tick = () => setTimeout(() => { if (this.card !== c || (fl.drawn ?? 0) >= fl.items.length) { fl.drawn = undefined; return; } fl.drawn = (fl.drawn ?? 0) + 1; if (!this.sheet) this.emit(); tick(); }, 1000);
        tick();
      }
    }
    if (c?.auto) { const f = c.auto; setTimeout(() => { if (this.card === c) f(); }, 350); }
    // Meet it: a teaching card plays its sound once by itself (not again on a repeat, not while "Can't listen now")
    else if (c?.k === 'read' && c.item >= 0 && !listenOff() && !this.heard.has(c.key)) {
      const f = firstPlay(c.view);
      if (f) { this.heard.add(c.key); setTimeout(() => { if (this.card === c) f(); }, 450); }
    }
    if (c?.k === 'order') this.bank = shuffle([...c.pieces, ...(c.extra ?? [])].map((_, k) => k));
    if (c?.k === 'match') { this.L = shuffle(c.pairs.map((_, k) => k)); this.R = shuffle(c.pairs.map((_, k) => k)); }
  }
  private emit() { this.changed(); this.fresh = false; }
  /** The next card (or the end). */
  private nextCard() {
    if (this.at >= this.cards.length && this.guessed && !this.recapped) { // "You guessed …, now you know"
      this.recapped = true; const gs = this.guessed;
      this.cards.push({ k: 'read', key: 'guessRecap', item: -1, view: [{ t: 'kicker', s: ct('c.mguessR') }, { t: 'lead', s: ct('c.mguessWas', { g: gs.g }) }, ...(gs.ok ? [] : [{ t: 'coach' as const, s: gs.r }])] });
    }
    if (this.at >= this.cards.length && this.p.endScene && !this.cards.includes(this.p.endScene)) this.cards.push(this.p.endScene);
    if (this.at >= this.cards.length) { void this.finish(); return; }
    this.enter(); this.emit();
  }
  continueRead() {
    if (this.card?.count && this.count < this.card.count) return;
    // a new hadith met one line at a time: Continue brings its next line (with its voice) until the last
    const hc = this.stepChat();
    if (hc && this.shown < hc.rows.length - 1) {
      let k = this.shown + 1;
      while (k < hc.rows.length - 1 && hc.rows[k][0] === 3) k++; // a narrator's line comes with the words after it
      this.shown = k; haptic(6); sfx.tick();
      const t = hc.rows[k][1];
      if (hc.say && hc.rows[k][0] < 3 && !listenOff() && !courseOpts().noAuto) void hc.say(t);
      this.emit(); return;
    }
    this.speakStop(); haptic(); this.at++; this.keep(); this.nextCard();
  }
  /** the line of a step-by-step chat shown last (rows up to it are on screen) */
  shown = 0;
  /** the card's hadith chat met line by line, if it has one */
  stepChat() { if (!LessonRun.stepLines) return null; const c = this.card; if (c?.k !== 'read') return null; const v = c.view.find((x) => x.t === 'hchat' && x.step); return v && v.t === 'hchat' ? v : null; }
  /** say it along: taps so far on this card */
  count = 0;
  /** a tap on the ring: one more said; a round of the colours turns every `ROUND` taps, the last one rings */
  countTap() {
    const c = this.card;
    if (!c?.count || this.count >= c.count) return;
    this.count++;
    if (this.count >= c.count) { sfx.pop(4); haptic(14); } else if (this.count % COUNT_ROUND === 0) { sfx.pop(2); haptic(10); } else { sfx.tick(); haptic(6); }
    this.emit();
  }
  /** A speaking card: the words said so far (indices), listening or not, all said, or why it could not listen. */
  speech: { said: Set<number>; on: boolean; done: boolean; fail?: string } | null = null;
  private follower: Follower | null = null;
  async speakToggle() {
    const c = this.card;
    if (!c?.speak) return;
    if (this.speech?.on) { this.speakStop(); return; }
    haptic();
    const words = followWords(c.speak.split(' ').map((text, k) => ({ key: String(k), text })));
    const sp: NonNullable<LessonRun['speech']> = this.speech = { said: this.speech?.said ?? new Set<number>(), on: true, done: false };
    let cursor = sp.said.size ? Math.max(...sp.said) + 1 : 0;
    this.emit();
    if (!(await askMic())) { sp.on = false; sp.fail = ct('c.speakMic'); this.emit(); return; }
    this.follower = await startFollow({
      heard: (text, final) => {
        if (this.speech !== sp) return;
        const st = follow(words, cursor, text);
        for (const k of [...st.said, ...st.again, ...st.unclear]) sp.said.add(k);
        if (final) cursor = st.cursor;
        if (st.cursor >= words.length || sp.said.size >= words.length) {
          sp.done = true; this.speakStop(); sfx.pop(3); haptic(12);
        }
        this.emit();
      },
      ended: (why) => {
        if (this.speech !== sp) return;
        sp.on = false;
        if (why === 'denied') sp.fail = ct('c.speakMic');
        else if (why === 'failed') sp.fail = ct('c.speakFail');
        this.emit();
      },
      hints: () => [c.speak!],
    });
    if (!this.follower && this.speech === sp) { sp.on = false; sp.fail = ct('c.speakFail'); this.emit(); }
  }
  speakStop() { const f = this.follower; this.follower = null; f?.stop(); if (this.speech) this.speech.on = false; }
  /** "Can't speak now": no speaking cards for 15 minutes. */
  noSpeak() {
    try { localStorage.setItem(SPEAK_OFF, String(Date.now() + 15 * 60000)); } catch { /* private mode */ }
    this.speakStop();
    for (let k = this.cards.length - 1; k > this.at; k--) if (this.cards[k].speak) this.cards.splice(k, 1);
    this.continueRead();
  }
  /** a typed answer as it is typed (the field is the screen's) */
  typed = '';
  typeText(v: string) { if (this.sheet) return; const was = this.typed.trim().length > 0; this.typed = v; if (was !== v.trim().length > 0) this.emit(); }
  /** The Arabic letter pad: every key shows at once (a text field shows its own letters, so typeText waits for a change of empty / not). */
  padText(v: string) { if (this.sheet) return; this.typed = v; this.emit(); }
  /** how much of the letter's shape the finger covered (0 … 1), −1 before any stroke; traceN: a new canvas per card */
  traceScore = -1; traceN = 0;
  /** paint again (a cleared tracing pad) */
  redraw() { this.emit(); }
  setTrace(score: number) { if (this.sheet) return; const was = this.traceScore >= 0; this.traceScore = score; if (was !== score >= 0) this.emit(); }
  choose(k: number) { if (this.sheet) return; haptic(); sfx.tick(); this.pick = k; this.emit(); }
  /** a piece of an order card: from the bank to the line, or back */
  tapPiece(k: number) {
    const c = this.card;
    if (this.sheet || c?.k !== 'order') return;
    haptic(); sfx.tick();
    const at = this.chosen.indexOf(k);
    if (at < 0) this.chosen.push(k); else this.chosen.splice(at, 1);
    this.emit();
  }
  /** Match: tap one on each side; a right pair goes quiet, a wrong one is marked and counts as a mistake. */
  tapMatch(side: 'l' | 'r', k: number) {
    const c = this.card;
    if (this.sheet || c?.k !== 'match' || this.matched.has(k)) return;
    haptic();
    if (side === 'l') { this.left = k; sfx.tick(); this.emit(); return; }
    if (this.left === null) return;
    if (this.left === k) {
      this.matched.add(k); sfx.pop(Math.min(this.matched.size, 4));
      this.left = null; this.bad = null;
      if (this.matched.size === c.pairs.length) { this.judge(c, this.wrongMatch === 0, null); return; }
      feel('tap'); // (the kit leaves this tap's feel to us: hx)
      this.emit();
    } else {
      this.wrongMatch++; haptic(30); feel('reject');
      this.bad = { side, k }; this.emit();
      setTimeout(() => { if (this.bad?.k === k && this.bad.side === side) { this.bad = null; this.emit(); } }, 450);
    }
  }
  /** This or that, swiped: the lesson on top so far (sortAt), the ones sent the wrong way, the run of rights, where the last one flew */
  sortAt = 0; sortBad: number[] = []; sortRun = 0; sortFly: { k: number; mine: boolean; ok: boolean } | null = null;
  /** sends the lesson on top to "this hadith" (mine) or "another one"; the last one judges the card */
  sortPick(mine: boolean) {
    const c = this.card;
    if (this.sheet || c?.k !== 'sort' || this.sortAt >= c.items.length) return;
    const k = this.sortAt, ok = c.items[k].mine === mine;
    if (ok) { this.sortRun++; sfx.right(this.sortRun); haptic(8); } else { this.sortRun = 0; this.sortBad.push(k); sfx.wrong(); haptic(30); feel('reject'); }
    this.sortFly = { k, mine, ok }; this.sortAt++;
    if (this.sortAt < c.items.length) { this.emit(); return; }
    const bad = this.sortBad.map((b) => `${c.items[b].mine ? '✓' : '✕'} ${c.items[b].s}`).join('\n');
    this.judge(c, this.sortBad.length === 0, null, bad ? `${ct('c.sortWrong')}\n${bad}` : undefined);
  }
  check() {
    const c = this.card;
    if (!c || !this.canCheck) return;
    if (c.k === 'choice') this.judge(c, c.use !== undefined || this.pick === c.right || !!c.alsoOk?.includes(this.pick), c.opts[c.right]?.pic ? null : c.opts[c.right] ?? null);
    else if (c.k === 'type') { this.mine = this.typed; this.judge(c, typedOk(this.typed, c.answers, c.ar), { label: c.answers[0], ar: c.ar }); }
    else if (c.k === 'trace') this.judge(c, this.traceScore >= TRACE_OK, null);
    else if (c.k === 'order') (this.mine = this.chosen.map((v) => pieceText(c, v)).join(' '), this.judge(c, this.chosen.length === c.pieces.length && this.chosen.every((v, k) => pieceText(c, v) === c.pieces[k]), { label: c.pieces.join(' '), ar: c.ar }));
    if (c.after && !courseOpts().noAuto) { const f = c.after; setTimeout(() => { if (this.card === c) f(); }, 300); }
  }
  /** A word's meaning shown (tapped again: hidden). */
  tapWord(k: string, w: string) { haptic(); meetWord(w); this.tip = this.tip === k ? null : k; this.emit(); }
  /** Lesson complete for a method lesson: its job as the title ("Hadith met!"), a perfect one "Perfect lesson!", a line
   *  from the bank under it (never the last one again), and about 1 time in 20 a rare one. */
  private endLines(flawless: boolean): { title: string; sub: string } | null {
    const job = this.p.method?.job;
    if (!job) return null;
    let last = 0; try { last = Number(localStorage.getItem('courseEndSub') || 0); } catch { /* private mode */ }
    let k = 1 + Math.floor(Math.random() * 8); if (k === last) k = (k % 8) + 1;
    try { localStorage.setItem('courseEndSub', String(k)); } catch { /* private mode */ }
    const rare = Math.random() < 0.05;
    return { title: ct((rare ? `c.dr${1 + Math.floor(Math.random() * 3)}` : flawless ? 'c.mjobPerfect' : job) as CourseKey), sub: ct(`c.ds${k}` as CourseKey) };
  }
  /** A right answer's title from the praise bank (none of the last 10 again); a card missed earlier, its own lines. */
  /** what the learner gave on the last order / typing card (the side-by-side answer) */
  private mine = '';
  /** praised by name once a lesson, after a hard card (Muslim 810: "May knowledge delight you, Abu al-Mundhir") */
  private named = false;
  private byName(card: Card, unitId: string): string | null {
    if (this.named || this.p.test) return null;
    const id = modelId(this.p.c, unitId, this.p.step, card);
    if (!id || chance(this.p.c, id) > 0.6) return null;
    let name = ''; try { name = (localStorage.getItem('rankName') || account()?.name || '').trim().split(/\s+/)[0]?.slice(0, 24) ?? ''; } catch { /* private mode */ }
    if (!name || name === 'Reader') return null;
    this.named = true;
    return ct('c.prName', { name });
  }
  private praise(now: boolean): string {
    const KEY = now ? 'coursePraiseN' : 'coursePraise', n = now ? 8 : 24, win = Math.min(10, n - 2);
    let last: number[] = []; try { last = JSON.parse(localStorage.getItem(KEY) || '[]') as number[]; } catch { /* private mode */ }
    const free = Array.from({ length: n }, (_, k) => k + 1).filter((k) => !last.slice(-win).includes(k));
    const k = free[Math.floor(Math.random() * free.length)] ?? 1;
    try { localStorage.setItem(KEY, JSON.stringify([...last, k].slice(-20))); } catch { /* private mode */ }
    return ct(`${now ? 'c.gn' : 'c.pr'}${k}` as CourseKey);
  }
  private judge(card: Card, ok: boolean, answer: Opt | null, note?: string) {
    const { c } = this.p, unitId = this.p.unitOf?.get(card) ?? this.p.unitId;
    if (card.know) { // "Already know it by heart?": yes plays its quick recall now (no lanterns, nothing counted)
      haptic(10);
      if (this.pick === 0 && card.know.length) {
        const { step } = this.p;
        this.know = new Adaptive(c, card.know, (y) => modelId(c, unitId, step, y));
        const first = this.know.next(); if (first) this.cards.splice(this.at + 1, 0, first);
        this.knowMiss = 0;
      }
      this.sheet = { ok: true, answer: null, title: ct(this.pick === 0 ? 'c.mknowGo' : 'c.mknowTeach'), soft: true };
      this.emit(); return;
    }
    if (card.quick) { // Quick question: never graded; the next card answers it
      haptic(10);
      this.sheet = { ok: true, answer: null, title: ct('c.mquickOk'), soft: true };
      this.emit(); return;
    }
    if (card.plans && card.k === 'choice') { // Try it today, as a plan: any pick is kept and asked about tomorrow
      haptic(10); sfx.pop(1);
      const t = card.opts[this.pick]?.label; if (t) keepTry({ en: t, ar: t });
      const hn = this.p.method ? numbersOf(this.p.u)[0] : 0; if (t && hn) planLived(hn, t);
      this.sheet = { ok: true, answer: null, title: ct('c.mplanSet') };
      this.emit(); return;
    }
    if (card.kt) { // the know-it recall: nothing counted; the last one says whether the memorising lessons are skipped
      if (ok) { sfx.pop(1); haptic(10); } else { this.knowMiss++; haptic(); }
      const kn = this.know;
      kn?.answer(card, ok);
      const nxt = kn?.next() ?? null;
      if (nxt) this.cards.splice(this.at + 1, 0, nxt);
      const last = !nxt, pass = last && !!kn && kn.passes();
      if (pass) { setKnownByHeart(c, unitId); markKept(c, unitId); }
      if (last) this.know = null;
      this.sheet = { ok, answer: ok ? null : answer, ...(ok ? {} : { calm: true }), title: last ? ct(pass ? 'c.mknowPass' : 'c.mknowFail') : ok ? this.praise(false) : ct('c.calmTitle') };
      this.emit(); return;
    }
    if (card.use !== undefined && card.k === 'choice') { // any pick is right: a reminder at that time (the last: none)
      haptic(10); sfx.pop(1);
      if (this.pick < 3) { const [m] = pickMessages('d', [Date.now() + 864e5 / 2]); void remindUse(this.pick, ct(m.t as never), card.use, `#/learn/c/${c}/${unitId}/practice`, m.id); }
      if (card.tryLine && this.pick < 3) keepTry(card.tryLine);
      this.sheet = { ok: true, answer: null, title: ct(this.pick < 3 ? 'c.useSet' : 'c.useOk') };
      this.emit(); return;
    }
    if (card.reflect) { // no wrong answer: a soft thank-you, nothing counted
      haptic(10);
      if (card.tried) tryAsked();
      if (card.lived !== undefined) { // the day after a plan: "I did it" makes the card shine and marks it lived on the path
        answerLived(card.lived, this.pick); mark(`ev:hm-did-${['y', 's', 'n'][this.pick] ?? 'n'}`);
        if (this.pick === 0) sfx.pop(1);
        this.sheet = { ok: true, answer: null, title: ct(this.pick === 0 ? 'c.mdidYes' : this.pick === 1 ? 'c.mdidSome' : 'c.mdidNot'), soft: this.pick !== 0 };
        this.emit(); return;
      }
      if (card.chatOut) { // Chat it out: the friend reacts, the hadith speaks; only an anonymous count of the pick (to improve the scenes)
        chatAnswered(card, this.pick);
        mark(`ev:${card.key.replace(/:/g, '-')}-p${this.pick}${card.chatOut.good.includes(this.pick) ? 'g' : ''}`);
        this.sheet = { ok: true, answer: null, title: ct('c.chatOutOk') };
        this.emit(); return;
      }
      this.sheet = { ok: true, answer: null, title: ct('c.reflectOk'), soft: true };
      this.emit(); return;
    }
    if (card.hook) { // a guess before the teaching: never a mistake, never weak, no lamp
      if (ok) { sfx.pop(1); haptic(10); } else haptic();
      if (card.fmt === 'guess' && card.k === 'choice') { // Guess first: recalled at the lesson's end; counted for Curious mind; the picks pooled (common wrong guesses become myth cards)
        const g = card.opts[this.pick]?.label, r = card.opts[card.right]?.label;
        if (g && r) this.guessed = { g, r, ok };
        mark(`ev:hm-${card.key.replace(/:/g, '-')}-p${this.pick}${ok ? 'r' : ''}`);
        try { localStorage.setItem('curiousMind', String((Number(localStorage.getItem('curiousMind')) || 0) + 1)); } catch { /* private */ }
      }
      this.sheet = { ok: true, answer: ok ? null : answer, title: ct(ok ? 'c.hookGood' : 'c.hookFind') };
      this.emit(); return;
    }
    this.asked++; this.freeTry = false;
    const keptBefore = this.kept;
    this.timeIt(card, ok);
    if (ok) {
      this.right++; this.combo++; this.topCombo = Math.max(this.topCombo, this.combo); if (card.hard) this.hardRight++;
      sfx.right(this.combo);
      if (this.missed.has(card)) setTimeout(() => sfx.shimmer(), 160); // turned a mistake into a win
      if (!this.missed.has(card)) { setWeak(c, unitId, card.item, false); if (card.ln != null) setWeakLine(c, unitId, card.item, card.ln, false); }
      if ((this.p.mode === 'practice' || this.p.mode === 'review') && !this.missed.has(card)) cameBack(c, this.p.unitOf?.get(card) ?? unitId, card.item);
      // moments (doc "How Monaya teaches a hadith"): one big moment a lesson at most, never right before Lesson complete;
      // small ones (the bar's glow) no more often than every 4 cards
      if ([3, 5, 10, 15].includes(this.combo)) {
        const big = this.combo >= 5 && !this.bigDone && this.at + 1 < this.cards.length;
        if (big || this.at - this.lastSmall >= 4) { this.cheer = big ? this.combo : Math.min(this.combo, 3); this.cheers++; this.lastSmall = this.at; if (big) this.bigDone = true; }
      }
      // five (and ten) in a row lights a dimmed lantern again (plan item 17)
      if ((this.combo === 5 || this.combo === 10) && !this.lampless && lamps().n < LAMPS && earnLamp()) this.relit = true;
    } else {
      // spec 9 (steps): the first try is free; the card comes back with its hint
      const free = !!card.free && !this.missed.has(card);
      this.combo = 0; if (!free) this.mistakes++;
      if (card.calm || card.cite) haptic(); else sfx.wrong(); // the Quran's words: no buzzer
      setWeak(c, unitId, card.item, true);
      if (card.ln != null && !this.p.test) setWeakLine(c, unitId, card.item, card.ln, true);
      if (!this.missed.has(card)) {
        // it comes back once at the end, after the character says so (the first time)
        if (!this.missed.size && !this.p.test && this.p.mode !== 'legend') this.cards.push(this.reviewCard());
        this.missed.add(card); this.cards.push(card);
      }
      if (!this.lampless && !free && !card.noLamp) dimLamp();
      if (free) this.freeTry = true;
    }
    const picked = !ok && card.k === 'choice' && this.pick >= 0 ? card.opts[this.pick]?.note : undefined;
    const calm = !ok && (!!card.calm || !!card.cite);
    this.sheet = { ok, answer: ok ? null : answer, why: ok ? (card.whyAll && card.why ? card.why : undefined) : [picked && ct('c.pickedWas', { x: picked }), note, card.why].filter(Boolean).join('\n') || undefined, title: !ok && this.freeTry ? ct('c.freeTry') : ok && this.kept !== keptBefore ? ct('c.mlineKept') : ok ? (!this.missed.has(card) && this.byName(card, unitId)) || this.praise(this.missed.has(card)) : calm ? ct('c.calmTitle') : ct('c.answer'), now: ok && this.missed.has(card),
      ...(calm ? { calm } : {}),
      ...(!ok && card.ln != null && (card.k === 'order' || card.k === 'type') && this.mine && answer ? { diff: wordDiff(this.mine, answer.label, !!answer.ar) } : {}),
      ...(card.cite ? { cite: card.cite } : {}),
      ...(card.scene ? { say: { id: card.scene.id, who: card.scene.who, s: card.scene.re[ok && (card.k !== 'choice' || this.pick === card.right) ? 0 : 1] } } : {}) };
    this.emit();
  }
  /** The answer sheet's Next. */
  next() {
    if (!this.sheet) return;
    haptic(); this.at++; this.keep();
    // the in-a-row count belongs to the answer just seen, never to the screens after it (it stayed up for ever)
    const big = this.sheet.ok && this.cheer >= 5 ? this.cheer : 0; this.cheer = 0;
    if (!this.lampless && lamps().n === 0 && this.at < this.cards.length) { this.out = true; this.sheet = null; this.emit(); return; }
    if ((this.p.test && this.mistakes > 3) || (this.p.mode === 'legend' && this.mistakes > (this.p.allow ?? 2))) { void this.finish(); return; }
    const relit = this.relit; this.relit = false;
    if (big && LessonRun.playCheer) { const go = () => this.nextCard(); void LessonRun.playCheer(big, relit).then(go, go); return; }
    if (relit) toast(ct('c.relit'));
    this.nextCard();
  }
  /** A lamp came back (or was bought): the lesson goes on. */
  resume() { if (!this.out) return; this.out = false; this.nextCard(); }
  report() {
    const c = this.card ?? this.cards[this.at - 1];
    if (c) void import('./courseReport').then((m) => m.reportCard(this.p.c, this.p.unitId, c, this.sheet?.answer?.label ?? ''));
  }
  /** The phone's report panel (a web dialog would open behind the native screen and look like nothing happened). */
  reporting: Set<string> | null = null;
  reportOpen() { haptic(); this.reporting = new Set(); this.emit(); }
  reportPick(id: string) { haptic(); const p = this.reporting; if (!p) return; if (!p.delete(id)) p.add(id); this.emit(); }
  reportClose() { this.reporting = null; this.emit(); }
  reportSend() {
    const p = this.reporting, c = this.card ?? this.cards[this.at - 1];
    if (!p?.size || !c) return;
    const answer = this.sheet?.answer?.label ?? '';
    void import('./courseReport').then((m) => m.sendCardReport(this.p.c, this.p.unitId, c, [...p], '', answer));
    this.reporting = null; this.emit();
  }
  /** "I'll try" on today's card: a reminder of it this evening (on the phone) */
  tried = false;
  /** hadith cards won by this Boss (their moment comes from the moments thread) */ wonCards: number[] = [];
  tryIt() {
    const q = this.end?.quest; if (!q || this.tried) return;
    haptic(); this.tried = true;
    if (!this.p.method) void import('../data/hadithCards').then((m) => m.shineCards(this.p.c, this.p.u)); // a method hadith shines only after "I did it"
    const [m] = pickMessages('d', [Date.now() + 864e5 / 2]);
    void remindUse(1, ct(m.t as never), q, `#/learn/c/${this.p.c}/${this.p.unitId}/practice`, m.id);
    this.emit();
  }
  quit() { clearTimeout(this.tick); this.speakStop(); this.back(); }
  /** The unit's Guidebook from inside the lesson (its ⋯): the place is kept, so coming back picks up on the same card. */
  guide() {
    const { p } = this; const u = p.unitOf?.get(this.card as Card) ?? p.unitId;
    this.speakStop(); this.setting = false; this.keep(); haptic();
    location.hash = `#/learn/c/${p.c}/${u}/guide`;
  }
  /** ✕ (or back): "Wait, don't go!" once anything was done; straight out at the start. */
  askQuit() { haptic(); if (this.at === 0 || this.done || this.end) { this.quit(); return; } this.asking = true; this.emit(); }
  stay() { haptic(); this.asking = false; this.emit(); }

  private async finish() {
    if (this.done || this.end) return;
    keepResume(null);
    void flushAnswers();
    const { c, unitId, test, which, map, units, u, step } = this.p;
    const ms = Date.now() - this.started;
    const acc = this.asked ? Math.round((this.right / this.asked) * 100) : 100;
    // XP farming signs for the owner: impossibly fast answers, the same lesson replayed (flag only; together/ranks.ts)
    void import('../together/ranks').then((r) => r.notePace(`${c}/${unitId}/${this.p.mode ?? (test ? which : step)}`, ms, this.asked, this.resumed)).catch(() => {});
    if (this.p.mode) { await this.finishExtra(ms, acc); return; }
    if (test) {
      const pass = this.mistakes <= 3;
      const lvNow = map.levels.findIndex((l) => l.units.some((x) => x.id === unitId));
      // Placement (Duolingo's): level after level until one is new to the learner; that one is where they start.
      const place = which === 'place';
      await this.showEnd({ title: ct(pass ? 'c.testPass' : place ? 'c.placeHere' : 'c.testFail'), sub: place ? levelName(pass ? lvNow : Math.max(0, lvNow - 1)) : u.t ?? ct('c.checkpoint'), xp: pass ? 15 : 0, acc, time: clock(ms), flawless: this.mistakes === 0, pass });
      this.done = true; this.emit();
      if (!pass) { this.back(); return; }
      if (pass) {
        if (which === 'unlock') addRound(c, `open-${unitId}`, 1);
        else if (which === 'cp') addRound(c, `cp${map.levels.findIndex((l) => l.units.some((x) => x.id === unitId))}`, 1);
        else {
          // Every unit and checkpoint before this level counts as passed.
          for (const x of units.slice(0, units.findIndex((y) => y.id === unitId))) addRound(c, x.id, UNIT_ROUNDS + 1); // 'here' too: everything before this unit
          const lv = map.levels.findIndex((l) => l.units.some((x) => x.id === unitId));
          for (let k = 0; k < lv; k++) addRound(c, `cp${k}`, 1);
        }
        addLesson(undefined, this.started);
      }
      await celebrate({ kind: 'star', kicker: ct('c.testPass'), title: place ? levelName(lvNow) : u.t ?? ct('c.checkpoint'), sub: '', stats: [] }, null, 20);
      const nextLv = map.levels[lvNow + 1];
      if (place && nextLv?.units[0]) { location.hash = `#/learn/c/${c}/${nextLv.units[0].id}/place`; return; }
      this.back();
      return;
    }
    const flawless = this.mistakes === 0;
    if (this.asked >= 4) noteSkill(c, acc / 100);
    // the items met in this lesson come back 1, 3 and 7 days on; a hadith's lesson becomes today's "Try it today"
    const metNow = [...new Set(this.p.cards.filter((x) => x.hook || x.use !== undefined || (x.k === 'read' && x.item >= 0)).map((x) => x.item))];
    for (const i of metNow) noteMet(c, unitId, i);
    if (this.p.quest && !questToday()) setQuest({ text: this.p.quest, c, u: unitId });
    // a lesson started inside a boost hour (after Fajr or Maghrib, data/prayerClock.ts) counts double in full
    const bo = await import('../data/prayerClock').then((m) => m.lessonBoost(this.started)).catch(() => null);
    const boost = bo ? t('boost.tag', { prayer: t(bo.kind === 'fajr' ? 'pr.fajr' : 'pr.maghrib') }) : undefined;
    // combo bonus (plan item 18): answers in a row, up to +5 XP (5 in a row +2 … 10 in a row +5), sent with rank_combo
    const combo = this.topCombo >= 5 ? Math.min(5, Math.floor(this.topCombo / 2)) : 0;
    const xp = (15 + (flawless ? 10 : 0)) * (bo ? 2 : 1) + combo;
    const stats: MomentStat[] = [{ text: `+${xp} ${ct('c.xp')}` }]; // the rest is on the Lesson complete screen
    // Lesson complete shows on the last tap (Marwan 22 Dec, "so slow"): the league and the week's quest load behind it
    // and fill in for its second page.
    const rkP = import('../together/ranks').then((m) => ({ l: m.leagueAfter(xp), q: m.lessonQuestAfter() })).catch(() => ({ l: null, q: null }));
    // A perfect lesson's bonus (Duolingo's): +10 XP and Light of its own.
    const light = (step >= UNIT_ROUNDS ? 20 : 5) + (flawless ? PERFECT_LIGHT : 0) + this.hardRight * HARD_LIGHT;
    // After the lesson (Marwan 13 Dec): its stats (with its Light) → the streak → today's goal bars → a goal chest this
    // lesson filled (or Later: it waits on Goals) → back to the path, where a path chest opens on return.
    const ends = this.endLines(flawless);
    // Progress is kept the moment the lesson is passed (Marwan 23 Dec, "I've done that lesson 3 times and I'm stuck"):
    // it used to be kept only after Continue on the Lesson complete screen, so leaving that screen any other way (✕, back)
    // lost the lesson and the path stayed on the same coin.
    // Skip ahead (Marwan 13 Dec): a lesson done with no mistake from its second round on skips its remaining rounds, so a
    // quick learner is never made to repeat what they already hold; the teaching round (with hints) is never enough alone.
    const skip = !this.p.arc && flawless && step < UNIT_ROUNDS && step % ROUNDS >= 1 && step % ROUNDS < ROUNDS - 1;
    // a method hadith: its last memorising lesson done (or the Boss) starts the 7- and 30-day memory checks
    if (this.p.method) {
      if (step < UNIT_ROUNDS) noteNewLesson(c);
      if (step < UNIT_ROUNDS && planAt(step, this.p.method.plan) === 0) { mark('ev:hm-l1-d'); try { localStorage.setItem('hmL1Day', new Date().toDateString()); } catch { /* private */ } }
      const pl = this.p.method.plan, k = planAt(step, pl);
      if (step >= UNIT_ROUNDS || (pl[k]?.st.includes('keep') && !pl.slice(k + 1).some((l) => l.st.includes('keep')))) markKept(c, unitId);
      if (this.p.check) memoryCheckDone(c, this.p.check.u, this.p.check.at);
    }
    // a method hadith: its next lesson for this reader (a passed "know it by heart" check skips the memorising ones)
    addRound(c, unitId, this.p.method && step < UNIT_ROUNDS ? planNext(step, this.p.method.plan, knownByHeart(c, unitId)) : this.p.arc ? arcNext(step, this.p.arc.long) : skip ? (Math.floor(step / ROUNDS) + 1) * ROUNDS : step + 1);
    this.noteSeen();
    // a lesson opened from a link or a reminder makes its course the one Learn shows (gate run 310: back on Learn another
    // course's path opened, with its "New to this course?" sheet)
    if (currentCourse() !== c) setCourse(c);
    addLesson(undefined, this.started);
    addCombo(combo);
    if (flawless) { addFlawless(); if (step < UNIT_ROUNDS) markPerfect(c, unitId, Math.floor(step / ROUNDS)); }
    const [rm] = pickMessages('n', [Date.now() + 864e5]);
    void remindUsual(ct(rm.t as never), ct(rm.b as never), `#/learn/c/${c}`, rm.id);
    claimGoal(`co:${c}:${unitId}:${step}`, light);
    const next = nextUp(c, unitId, units);
    const shown = this.showEnd({ next, title: step >= UNIT_ROUNDS ? ct('c.unitDone') : ends?.title ?? ct('c.done'), sub: ends?.sub ?? unitTitle(u, units.indexOf(u)), xp, boost, acc, time: clock(ms), flawless, pass: true, bonus: (flawless ? PERFECT_LIGHT : 0) + this.hardRight * HARD_LIGHT, light, quest: questToday()?.text, review: this.reviewLines(), best: personalBest(c, ms, this.topCombo, this.asked), ...(combo ? { combo: { n: this.topCombo, xp: combo } } : {}) });
    void rkP.then((rk) => {
      const league = !rk.l ? undefined : rk.l.to < rk.l.from ? ct('c.leagueUp', { n: rk.l.to }) : rk.l.next && rk.l.next.n <= 60 ? ct('c.leagueNext', { n: rk.l.next.n, name: rk.l.next.name }) : undefined;
      if (!this.end || (!league && !rk.q)) return;
      this.end = { ...this.end, league, near: league ? rk.l?.near : undefined, wquest: rk.q ?? undefined };
      this.emit();
    });
    await shown;
    // the Boss passed: the cards of this unit's hadiths are won (data/hadithCards.ts); the album shows them as new
    if (step >= UNIT_ROUNDS) { const { earnCards } = await import('../data/hadithCards'); this.wonCards = earnCards(c, u); }
    // ...and friends see it in News ("finished unit 5 of Arba'in"; together/ranks.ts unitFeat)
    if (step >= UNIT_ROUNDS) void import('../together/ranks').then((r) => { const n = r.unitFeat(c, unitId); if (n) void r.sendFeats(['unit', n]); }).catch(() => {});
    if (skip) toast(ct('c.skipAhead'));
    // the unit review is a winning moment of its own; an ordinary lesson's Light is on its stats. Each card won: it rises
    // face down, is turned, and goes into its album slot (ui/cardWin.ts), made ready meanwhile
    const cards = this.wonCards.length ? import('./cardWin').then((m) => m.prepCardWins(u, units, this.wonCards)).catch(() => null) : null;
    // One big moment per lesson (owner 2026-12-22): the cards won are the unit's moment; a unit without cards has its own
    // (the trophy and its coins turning gold, ui/unitMoment.ts). After either, the streak waits for Goals (its milestone
    // or fire scene is never played straight after another full-screen moment).
    let big = false;
    if (cards) { const go = await cards.catch(() => null); if (go) { await go(); big = true; } }
    if (step >= UNIT_ROUNDS && !big) {
      await (await import('./unitMoment')).unitMoment({ kicker: ct('c.unitDone'), title: unitTitle(u, units.indexOf(u)), sub: ct('c.lesson', { a: this.p.method ? this.p.method.plan.length + 1 : UNIT_ROUNDS, b: this.p.method ? this.p.method.plan.length + 1 : UNIT_ROUNDS }), stats, coins: this.p.method ? this.p.method.plan.length : COINS });
      big = true;
    }
    if (!big) await streakAfter();
    await this.afterGoals();
    // "You're acing this!" (Duolingo's jump offer, Marwan 24 Dec): after a strong run, one calm page offers the test that
    // skips ahead. It never opens a unit by itself (units unlock early only by passing that test, Marwan 2 Dec).
    if (await this.jumpOffer(acc)) return;
    // the path chest this lesson made ready opens on the path itself, after its live moment (path-upgrade, courseModel.ts)
    if (step < 4 * ROUNDS && roundsDone(c, unitId) >= 4 * ROUNDS && roundsDone(c, `ch-${unitId}`) === 0)
      dispatchEvent(new CustomEvent('course-path-return', { detail: { c, chests: [`ch-${unitId}`] } }));
    this.done = true; this.emit();
    this.back();
    // good moments (design guidelines 2026-12-22): the reminders ask first, the store's rating card only after a unit or
    // a lesson with no mistake, and never in the same moment as the reminders ask
    void import('./nudges').then((m) => m.afterGoodMoment());
    if (flawless || step >= UNIT_ROUNDS) void import('./review').then((m) => m.afterGreatMoment());
  }
  /** The jump-ahead offer after a strong run (3 lessons in a row at 90 % or more in this course): the next level's first
   *  unit, else the unit two ahead in this level, when it is still locked; once per target. True when the learner took it. */
  private async jumpOffer(acc: number): Promise<boolean> {
    const { c, unitId } = this.p;
    const target = await jumpTarget(c, unitId, acc);
    if (!target || !this.end) return false;
    this.end = { ...this.end, jump: target.label };
    this.endPage = 3; this.chestGo = false; this.emit();
    await new Promise<void>((r) => { this.endDone = r; });
    if (!this.chestGo) return false;
    mark('ev:jump-offer-go');
    this.done = true; this.emit();
    location.hash = `#/learn/c/${c}/${target.u}/here`;
    return true;
  }
  /** What this lesson asked, kept so the next lessons ask something else (rule 7). */
  private noteSeen() {
    if (this.p.method) noteMethodUse(this.p.c, this.p.unitId, this.p.step, this.p.cards.filter((x) => !this.p.unitOf?.has(x)));
    const qs = this.p.cards.filter((x) => x.k !== 'read' && !x.key.startsWith('tip'));
    const first = qs.find((x) => !x.reflect && !x.chatOut);
    noteLesson(this.p.c, qs.map((x) => cardSig(this.p.unitOf?.get(x) ?? this.p.unitId, x)), first ? fmtKey(first) : undefined, (this.p.cards.find((x) => x.key === 'speak') as { speak?: string } | undefined)?.speak ?? null);
  }
  /** Today's goal bars filling from where they stood, then the chest of a goal this lesson met (Later: Goals keeps it). */
  private async afterGoals() {
    try {
      const [{ todayGoals, lightFor }, { goalLabel }] = await Promise.all([import('../data/goals'), import('./goalName')]);
      const list = todayGoals();
      if (!list.length) return;
      const moved = (g: { id: string; done: number }) => g.done > (this.goalsBefore[g.id] ?? g.done);
      const bars: GoalBar[] = list.map((g) => ({ id: g.id, label: goalLabel(g), from: Math.min(this.goalsBefore[g.id] ?? g.done, g.done), done: g.done, target: g.target,
        moved: moved(g), met: g.done >= g.target, light: lightFor(g) }))
        .sort((a, b) => Number(b.moved) - Number(a.moved)).slice(0, 4);
      const chest = bars.find((b) => b.moved && b.met && (this.goalsBefore[b.id] ?? 0) < b.target && !goalClaimed(b.id)) ?? null;
      this.end = { ...this.end!, goals: bars, chest: chest ?? undefined };
      this.endPage = 2; this.chestGo = false; this.emit();
      await new Promise<void>((r) => { this.endDone = r; });
      if (!chest) return;
      // Later: the claim stays open, so Goals shows that very chest waiting (and scrolls to it once)
      if (!this.chestGo) { try { sessionStorage.setItem('goalsFocus', chest.id); } catch { /* ignore */ } return; }
      // the same chest Goals opens (one look, one claim id): src/data/goalActions.ts
      const g = list.find((x) => x.id === chest.id);
      if (g) await (await import('../data/goalActions')).claimGoalChest(g);
    } catch { /* the lesson still ends */ }
  }
  /** The end of a practice (a lamp back, Light once a day) or a Legendary round (a gold-and-violet trophy, Light). */
  private async finishExtra(ms: number, acc: number) {
    const { c, unitId, u, units, mode } = this.p;
    const legend = mode === 'legend', timed = mode === 'timed', pass = !legend || this.mistakes <= (this.p.allow ?? 2), flawless = this.mistakes === 0;
    clearTimeout(this.tick);
    if (timed) {
      // the best minute kept per course; a new best is said so
      let best = 0; try { best = Number(localStorage.getItem(`courseTimed:${c}`)) || 0; } catch { /* ignore */ }
      if (this.right > best) try { localStorage.setItem(`courseTimed:${c}`, String(this.right)); } catch { /* ignore */ }
      await this.showEnd({ title: ct(this.right > best && best > 0 ? 'c.timedBest' : 'c.timedDone', { n: this.right }), sub: ct('c.timedSub', { n: Math.max(best, this.right) }),
        xp: this.right >= 5 ? 15 : 0, acc, time: clock(ms), flawless: false, pass: true, bonus: 0 });
      this.done = true; this.emit();
      if (this.right >= 5) addLesson(undefined, this.started);
      await streakAfter();
      this.back();
      return;
    }
    const review = mode === 'review';
    if (review) reviewDone(c);
    await this.showEnd({ title: ct(legend ? (pass ? 'c.legendWon' : 'c.legendLost') : review ? 'c.drDone' : 'c.practiceDone'), sub: legend ? unitTitle(u, units.indexOf(u)) : review ? ct('c.drEnd') : ct('c.practiceSub'),
      xp: pass ? 15 + (flawless ? 10 : 0) : 0, acc, time: clock(ms), flawless, pass, bonus: 0, legend });
    this.done = true; this.emit();
    if (!pass) { this.back(); return; }
    addLesson(undefined, this.started);
    if (flawless) addFlawless();
    if (legend) {
      const first = roundsDone(c, `lg-${unitId}`) === 0, light = first ? LEGEND_LIGHT : 0;
      addRound(c, `lg-${unitId}`, 1);
      if (first) claimGoal(`lg:${c}:${unitId}`, light);
      await celebrate({ kind: 'star', kicker: ct('c.legendWon'), title: unitTitle(u, units.indexOf(u)), sub: '', stats: [] }, null, light);
    } else {
      earnLamp();
      // Light for the first practice of the day only
      const id = `${review ? 'crv' : 'cpr'}:${c}`, light = goalClaimed(id) ? 0 : 10;
      if (light) claimGoal(id, light);
      await celebrate({ kind: 'lantern', kicker: ct(review ? 'c.drDone' : 'c.practiceDone'), title: ct(review ? 'c.drEnd' : 'c.practiceSub'), sub: '', stats: [] }, null, light);
    }
    await streakAfter();
    this.back();
  }
}
/** Personal bests (spec): the fastest lesson of a course (8+ questions) and the longest run this week (5+), only when
 *  true, kept on the phone (localStorage courseBest). */
function personalBest(c: string, ms: number, combo: number, asked: number): string[] {
  type B = { fast?: number; wk?: string; combo?: number };
  let all: Record<string, B> = {};
  try { all = JSON.parse(localStorage.getItem('courseBest') || '{}') as Record<string, B>; } catch { /* ignore */ }
  const b = all[c] ?? {}, out: string[] = [];
  const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 1) % 7)); // the week from Saturday
  const wk = d.toDateString();
  if (asked >= 8) { if (b.fast && ms < b.fast) out.push(ct('c.pbFast')); if (!b.fast || ms < b.fast) b.fast = ms; }
  if (b.wk !== wk) { b.wk = wk; b.combo = 0; }
  if (combo >= 5 && combo > (b.combo ?? 0)) { if ((b.combo ?? 0) > 0) out.push(ct('c.pbCombo', { n: combo })); b.combo = combo; }
  all[c] = b;
  try { localStorage.setItem('courseBest', JSON.stringify(all)); } catch { /* ignore */ }
  return out;
}
/** say it along: the ring changes colour every this many taps */
export const COUNT_ROUND = 3;
const PERFECT_LIGHT = 5, LEGEND_LIGHT = 30, TIMED_S = 60;
/** Duolingo's streak screen after the lesson: when this lesson lit today's flame (once a day, the same flag Me uses). */
async function streakAfter() {
  try {
    const [{ streak }, { dayKey }] = await Promise.all([import('../data/journey'), import('../data/readLog')]);
    const s = streak();
    if (!s.litToday || s.days < 1 || localStorage.getItem('flameSeen') === dayKey()) return;
    localStorage.setItem('flameSeen', dayKey());
    const fmt = new Intl.DateTimeFormat(document.documentElement.lang || undefined, { weekday: 'narrow' });
    const week = s.week.map((w) => ({ ...w, label: fmt.format(new Date(`${w.day}T12:00:00`)) }));
    await (await import('./streakMoment')).streakMoment(s.days, week, dayKey());
  } catch { /* the lesson still ends */ }
}
/** The Arabic a speaking card asks for: a short dhikr, hadith, ayah or word (≤ 10 words, never cut). */
function speakText(it: Items, i: number, turn = 0, last?: string): { s: string; q: boolean } | null {
  const fit = (s: string) => (s && s.split(' ').length <= 10 ? s : '');
  if (it.kind === 'hadith') {
    // the whole hadith when short, else one of its own phrases (cut only at its punctuation), 3 to 10 words
    // only the words that teach (Marwan 14 Dec): the Prophet's ﷺ own words, never the chain or the narrator's line
    // another of its phrases each time it comes (Marwan 22 Dec: "Say it aloud" asked the same line again and again)
    const a = taughtText((it.items[i]?.a ?? '').trim()), parts = a.split(/[،؛.:!؟?«»"]+/).map((q) => q.trim()).filter((q) => { const n = q.split(' ').length; return n >= 3 && n <= 10; });
    const opts = [...new Set([fit(a), ...parts].filter(Boolean))].filter((q) => q !== last);
    const s = opts.length ? opts[turn % opts.length] : ''; return s ? { s, q: false } : null;
  }
  if (it.kind === 'ayah') { const x = it.items[i]; const s = x ? fit(ayahWords(x.words).join(' ')) : ''; return s ? { s, q: true } : null; }
  if (it.kind === 'word') { const x = it.items[i]; return x?.w ? { s: x.w, q: true } : null; }
  if (it.kind === 'letter') { const x = it.items[i]; const w = x?.starts?.[0]; return w ? { s: w, q: true } : null; } // pronounce the letter: say a word that starts with it
  return null;
}
const SPEAK_OFF = 'courseNoSpeak';
const speakOff = () => { try { return Number(localStorage.getItem(SPEAK_OFF) || 0) > Date.now(); } catch { return false; } };
/** A strong run in a row per course (lessons at 90 % or more); 3 earns the jump-ahead offer. */
const STRONG_KEY = 'courseStrong', OFFERED_KEY = 'courseJumpOffered', STRONG_RUN = 3;
const readJson = (k: string): Record<string, number> => { try { return JSON.parse(localStorage.getItem(k) || '{}') as Record<string, number>; } catch { return {}; } };
export async function jumpTarget(c: CourseId, unitId: string, acc: number): Promise<{ u: string; label: string } | null> {
  const st = readJson(STRONG_KEY), n = acc >= 90 ? (st[c] ?? 0) + 1 : 0;
  st[c] = n; try { localStorage.setItem(STRONG_KEY, JSON.stringify(st)); } catch { /* private */ }
  if (n < STRONG_RUN) return null;
  const map = await courseMap(c).catch(() => null);
  if (!map) return null;
  const lv = map.levels.findIndex((l) => l.units.some((x) => x.id === unitId));
  if (lv < 0) return null;
  const inLv = map.levels[lv].units, at = inLv.findIndex((x) => x.id === unitId);
  const next = map.levels[lv + 1]?.units[0];
  const pick = next ? { u: next, label: ct('c.jumpLevel', { n: lv + 2 }) } : inLv[at + 2] ? { u: inLv[at + 2], label: ct('c.jumpUnit', { t: unitTitle(inLv[at + 2], map.levels.flatMap((l) => l.units).indexOf(inLv[at + 2])) }) } : null;
  const off = readJson(OFFERED_KEY);
  if (!pick || roundsDone(c, pick.u.id) > 0 || off[`${c}:${pick.u.id}`]) return null;
  off[`${c}:${pick.u.id}`] = Date.now(); st[c] = 0;
  try { localStorage.setItem(OFFERED_KEY, JSON.stringify(off)); localStorage.setItem(STRONG_KEY, JSON.stringify(st)); } catch { /* private */ }
  return { u: pick.u.id, label: pick.label };
}
const levelName = (lv: number) => `${ct('c.level', { n: lv + 1 })} · ${ct((['c.lv1', 'c.lv2', 'c.lv3', 'c.lv4', 'c.lv5'] as CourseKey[])[lv] ?? 'c.lv5')}`;
export interface GoalBar { id: string; label: string; from: number; done: number; target: number; moved: boolean; met: boolean; light: number }
export interface LessonEnd { /** today's goals after the lesson (page 2) and the chest of one it met */ goals?: GoalBar[]; chest?: GoalBar; /** the Light this lesson gave */ light?: number; title: string; sub: string; xp: number; /** the boost hour this lesson's XP was doubled in ("Maghrib boost") */ boost?: string; acc: number; time: string; flawless: boolean; pass: boolean; /** a perfect lesson's extra Light */ bonus?: number; legend?: boolean; /** today's "Try it today" */ quest?: string; /** where the XP leaves you in the league, and the week's lessons quest */ league?: string; /** the league rows around me after this lesson */ near?: { n: number; name: string; score: number; me: boolean }[]; wquest?: { done: number; target: number }; /** personal bests, only when true ("Your fastest lesson") */ best?: string[]; /** the combo bonus: the best run in a row and its XP */ combo?: { n: number; xp: number }; /** the lines missed in this lesson, to look at once more (≤ 2) */ review?: { s: string; play?: () => void }[]; /** after a strong run: what the test would skip to (page 3, "You're acing this!") */ jump?: string; /** the lesson the path opens next ("Up next") */ next?: string }
/** The lesson the path opens next, for the end screen's "Up next": the next lesson of this unit, else the next unit. */
function nextUp(c: CourseId, unitId: string, units: Unit[]): string | undefined {
  const i = units.findIndex((x) => x.id === unitId), u = units[i];
  if (!u) return undefined;
  const done = roundsDone(c, unitId);
  if (done <= UNIT_ROUNDS) {
    const mc = methodCoins(c, unitId, lang() === 'ar');
    const [a, b] = mc ? [Math.min(mc.filter((x) => x <= done).length, mc.length) + (done >= UNIT_ROUNDS ? 1 : 0), mc.length + 1] : [Math.min(done + 1, UNIT_ROUNDS), UNIT_ROUNDS];
    return `${unitTitle(u, i)} · ${ct('c.lesson', { a, b })}`;
  }
  const n = units[i + 1];
  return n ? unitTitle(n, i + 1) : undefined;
}
export const stopLessonAudio = () => audioEl?.pause();

export function unitTitle(u: Unit, k: number): string {
  // An-Nawawi's Forty: units h1… carry the first hadith's number (one or two hadiths a unit)
  if (/^h\d+$/.test(u.id) && u.p) {
    // Titled by the hadith itself (Marwan 22 Dec: never "Hadith 1"): in Arabic its own words, verbatim (the encyclopedia's
    // title, or a whole clause of it, or the method's key phrase); in other languages the method's short name, else the
    // encyclopedia's translated title when it reads as a title. Never cut mid-clause, no ellipsis.
    const one = (u.ids?.length ?? 1) === 1, ar = lang() === 'ar';
    if (one && hasMethod(u.p)) { const x = methodOf(u.p, lang()); if (x && x.lang === lang()) return ar ? x.m.key ?? clauseTitle(u.ti?.[0]) ?? x.m.name : x.m.name; }
    const ts = (u.ti ?? []).map(clauseTitle);
    if (ts.length && ts.every(Boolean) && ts.join(' · ').length <= 64) return ts.join(' · ');
    return ct('c.hadithNo', { n: one ? u.p : `${u.p}–${u.p + (u.ids?.length ?? 1) - 1}` });
  }
  if (u.t) return u.p ? `${u.t} · ${ct('c.part', { n: u.p })}` : u.t;
  // Understand the Quran: the unit's surahs by name (a part of a long surah with its ayat), as Hadith units carry theirs
  if (u.r?.length && surahMetaNow) {
    const names = u.r.map(([s, a, b]) => { const m = surahMetaNow![s - 1]; if (!m) return ''; const nm = surahName(m); return a === 1 && b >= m.ayahs ? nm : `${nm} ${a}–${b}`; });
    if (names.every(Boolean)) return names.join(' · ');
  }
  return ct('c.unit', { n: k + 1 });
}
/** A hadith's title as a unit title: whole when short, else its first whole clause (cut only at the text's own
 *  punctuation); null when neither reads as a title. */
function clauseTitle(t?: string): string | null {
  if (!t) return null;
  if (t.length <= 48) return t;
  const c = t.split(/[،,:؛;؟?.]/)[0].trim();
  return c.length >= 10 && c.length <= 48 ? c : null;
}
/** The small line over a unit's title: An-Nawawi's Forty by section and number ("Section 1 · 1 of 42"). */
export function unitKicker(u: Unit, lv: number, k: number, total: number): string {
  if (/^h\d+$/.test(u.id) && u.p) { const n = u.ids?.length ?? 1; return ct('c.sectionOf', { s: lv + 1, n: n > 1 ? `${u.p}–${u.p + n - 1}` : u.p, t: total }); }
  return `${ct('c.level', { n: lv + 1 })} · ${ct('c.unit', { n: k + 1 })}`;
}
/** Surah names for unit titles, held once loaded (unitTitle is synchronous; until then it says "Unit n"). */
let surahMetaNow: SurahMeta[] | null = null;
/** Resolves once unit titles can name their surahs (a course screen waits for it before its first paint). */
export const unitTitlesReady: Promise<void> = loadMeta().then((m) => { surahMetaNow = m; }).catch(() => {});
