// A course's path, its Topics and the course list as plain data (no elements): the web draws them (coursePath.ts,
// courseScreens.ts) and the phone builds them (native/screens/coursePath.ts, courseLists.ts). What a tap does lives
// here too, so both call the same logic.
import { isPerfect } from '../data/courseOpts';
import { dueOf, dueUnits } from '../data/courseSpaced';
import { COINS, ROUNDS, UNIT_ROUNDS, QURAN_COURSES, FOCUS, addRound, courseMap, currentCourse, isTopic, keepLevel, roundsDone, topicNow, topics, unitsDone, type CourseId, type CourseMap, type Topic, type Unit } from '../data/courses';
import { isLived, numbersOf } from '../data/hadithCards';
import { methodCoins } from '../data/hadithMethod';
import { lang } from '../i18n';
import { claimGoal } from '../data/journey';
import { ct, type CourseKey } from '../i18n/course';
import { unitKicker, unitTitle } from './courseRun';
import { haptic, toast } from './dom';

export const SWAY = [0, 44, 68, 44, 0, -44, -68, -44];
/** The path's widest swing: the steps there leave a bay on the other side (a picture, a chest). */
export const SWAY_MAX = 68;
export const HUES = ['green', 'blue', 'violet', 'amber', 'teal', 'rose'];
const LV: CourseKey[] = ['c.lv1', 'c.lv2', 'c.lv3', 'c.lv4', 'c.lv5'];
const JOB: CourseKey[] = ['c.lvJob1', 'c.lvJob2', 'c.lvJob3', 'c.lvJob4', 'c.lvJob5'];
/** What a level asks of the learner, in one line (Duolingo's section goals). */
export const levelJob = (lv: number) => ct(JOB[Math.min(JOB.length - 1, lv)]);
export const levelName = (lv: number) => `${ct('c.level', { n: lv + 1 })} · ${ct(LV[lv] ?? 'c.lv5')}`;

export const G = {
  check: '<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>',
  star: '<path d="M12 2.5l2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 8.8l6.1-.7z" fill="currentColor"/>',
  trophy: '<path d="M7 3h10v4a5 5 0 0 1-10 0zM4 4h3v3a3 3 0 0 1-3-3zM20 4h-3v3a3 3 0 0 0 3-3zM10 13h4v3h3v3H7v-3h3z" fill="currentColor"/>',
  gate: '<path d="M5 21V10a7 7 0 0 1 14 0v11h-4v-7a3 3 0 0 0-6 0v7z" fill="currentColor"/>',
  // Duolingo's guidebook (Marwan 2026-12-07: "just lines"): a solid notebook, its binding and label cut out of it
  book: '<path fill-rule="evenodd" d="M7.5 2.5h10A2.5 2.5 0 0 1 20 5v14a2.5 2.5 0 0 1-2.5 2.5h-10A2.5 2.5 0 0 1 5 19V5a2.5 2.5 0 0 1 2.5-2.5zM8.7 2.5v19h1.4v-19zM12.4 6.4h4.4a1.1 1.1 0 0 1 0 2.2h-4.4a1.1 1.1 0 0 1 0-2.2zM12.4 10.4h2.6a1.1 1.1 0 0 1 0 2.2h-2.6a1.1 1.1 0 0 1 0-2.2z" fill="currentColor"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z" fill="currentColor"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="currentColor"/>',
  leaf: '<path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15M5 19l8-8" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  down: '<path d="M12 4v11m-5-5 5 5 5-5M5 20h14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
};
const ICON: Record<string, string> = {
  memorise: '<path d="M12 3c-3 4-6 6.5-6 10a6 6 0 0 0 12 0c0-3.5-3-6-6-10z" fill="currentColor"/>',
  understand: G.book,
  arabic: '<path d="M6 16c2 2 5 2 7 0M15 6v8a3 3 0 0 0 3 3M9 8h.01M12 5h.01" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  hadith: '<path d="M5 4h11l3 3v13H5z M9 10h6M9 14h6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>',
  deen: '<path d="M12 2l2.4 4.8 5.3.8-3.8 3.7.9 5.3-4.8-2.5-4.8 2.5.9-5.3-3.8-3.7 5.3-.8z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>',
};
const famOf = (c: CourseId) => (isTopic(c) ? topicNow(c)?.fam ?? 'hadith' : c);
export const courseIcon = (c: CourseId) => ICON[famOf(c)] ?? ICON.hadith;
export const hueOf = (c: CourseId) => (QURAN_COURSES.includes(c) ? HUES[QURAN_COURSES.indexOf(c)] : HUES[3 + ((topicNow(c) ? Math.abs([...c].reduce((n, ch) => n * 31 + ch.charCodeAt(0), 7)) : 0) % 3)]);
/** A course's name: the Quran courses' from the strings, a topic's from the index (the encyclopedia's own title). */
export const courseName = (c: CourseId) => (isTopic(c) ? topicNow(c)?.name ?? '…' : ct(`c.${c}` as CourseKey));
export const courseSub = (c: CourseId) => (isTopic(c) ? topicNow(c)?.sub ?? '' : ct(`c.${c}Sub` as CourseKey));

/** Where the learner stands in a course: the first unit not finished (its coin and round), levels gated by checkpoints. */
export function position(c: CourseId, map: CourseMap) {
  let flat = 0;
  for (let lv = 0; lv < map.levels.length; lv++) {
    for (const u of map.levels[lv].units) {
      if (roundsDone(c, u.id) <= UNIT_ROUNDS) return { lv, unit: u.id, flat, cp: false };
      flat++;
    }
    if (roundsDone(c, `cp${lv}`) < 1 && lv < map.levels.length - 1) return { lv, unit: '', flat, cp: true };
  }
  return { lv: map.levels.length - 1, unit: '', flat, cp: false };
}
/** A unit is open once the path reaches it, once started, or once its unlock test is passed (Topics). */
export const isOpen = (c: CourseId, u: Unit, flat: number, posFlat: number) => flat <= posFlat || roundsDone(c, u.id) > 0 || roundsDone(c, `open-${u.id}`) > 0;

// ---------- the path ----------

/** What a tap on a step does: play a lesson, say it is locked, or offer a test that opens it early. */
export type Act = { t: 'go'; u: Unit; n: number | string } | { t: 'locked' } | { t: 'unlock'; u: Unit } | { t: 'legend'; u: Unit };
export type State = 'locked' | 'done' | 'current';
export type Step =
  | { k: 'coin' | 'review' | 'gate'; state: State; rounds: number; lead: boolean; x: number; px: number; label: string; cap?: string; glyph: string; act: Act; legend?: boolean; /** every play of it so far without a mistake: a gold star */ perfect?: boolean }
  | { k: 'chest'; state: 'locked' | 'ready' | 'open'; x: number; px: number; label: string; u: Unit; title: string };
export type Item =
  | { k: 'earlier' }
  | { k: 'level'; lv: number; title: string; job: string; locked: boolean; download: boolean }
  | { k: 'unit'; u: Unit; lv: number; title: string; kicker: string; sub: string; pct: number; hue: string; steps: Step[];
    /** its review passed (a crown), played Legendary (a gold frame), items of it due back today (a "review me" mark),
     *  its flat place on the course, and a thing from its hadiths for its landmark (course data `sc`, when given) */
    mastered: boolean; legend: boolean; due: number; flat: number; scene?: string; /** "I did it" said for its hadith (knowledge with action): a leaf on its divider, no points */ lived?: boolean }
  /** a level's Checkpoint: its name and how many of its units are passed (the section card above it fills with them) */
  | { k: 'gate'; lv: number; steps: Step[]; name: string; got: number; of: number };
/** "Lesson a of b" for a unit: a method hadith counts its own lessons (plan + Boss), any other unit its 28 rounds. */
export function lessonCount(c: CourseId, u: string, done: number): string {
  const mc = methodCoins(c, u, lang() === 'ar');
  if (!mc) return ct('c.lesson', { a: Math.min(done, UNIT_ROUNDS), b: UNIT_ROUNDS });
  return ct('c.lesson', { a: mc.filter((x) => x < done).length + (done > UNIT_ROUNDS ? 1 : 0), b: mc.length + 1 });
}

export interface PathModel { items: Item[]; next: { what: string; act: Act } | null }

/** The path round where the learner stands (`earlier` units before it; the rest fold behind "Show earlier"). */
export function pathModel(c: CourseId, map: CourseMap, earlier: number): PathModel {
  const pos = position(c, map);
  let next: PathModel['next'] = null, hue = 0;
  const at = (i: number) => ({ x: SWAY[i % SWAY.length], px: SWAY[(i + SWAY.length - 1) % SWAY.length] });
  const unit = (u: Unit, flat: number, lv: number, k: number): Item => {
    const done = roundsDone(c, u.id);
    const isCur = u.id === pos.unit;
    // while a level's Checkpoint waits, the next level's first unit stays locked (passed or jumped to, as Duolingo's)
    const locked = !isOpen(c, u, flat, pos.cp ? pos.flat - 1 : pos.flat);
    const title = unitTitle(u, flat);
    const steps: Step[] = [];
    let i = 0;
    // A method hadith (h1-h3) has one coin per lesson of its plan (fewer for a short hadith or an Arabic reader); the
    // rest keep 7 coins × 4 rounds. The chest sits after the coin that takes the learner past step 16.
    const mc = methodCoins(c, u.id, lang() === 'ar');
    const starts = mc ?? Array.from({ length: COINS }, (_, k) => k * ROUNDS);
    let chestPut = false;
    for (let coin = 0; coin < starts.length; coin++) {
      const from = starts[coin], to = starts[coin + 1] ?? UNIT_ROUNDS;
      const state: State = locked || done < from ? 'locked' : done >= to ? 'done' : 'current';
      const lead = isCur && state === 'current';
      if (lead) next = { what: title, act: { t: 'go', u, n: done } };
      const act: Act = state === 'locked' ? (locked && coin === 0 ? { t: 'unlock', u } : { t: 'locked' }) : { t: 'go', u, n: state === 'done' ? (mc ? from : to - 1) : done };
      // the ring: rounds played of this coin (a method coin is one lesson: it fills when passed)
      steps.push({ k: 'coin', state, rounds: mc ? 0 : done - from, lead, ...at(i++), label: `${title} · ${coin + 1}`, glyph: state === 'done' ? G.check : G.star, act, perfect: state === 'done' && isPerfect(c, u.id, Math.floor(from / ROUNDS)) });
      if (!chestPut && to >= 4 * ROUNDS && coin < starts.length - 1) { // a chest half way: its Light once the coins before it are done
        chestPut = true;
        const ready = done >= 4 * ROUNDS, opened = roundsDone(c, `ch-${u.id}`) > 0;
        steps.push({ k: 'chest', state: opened ? 'open' : ready ? 'ready' : 'locked', ...at(i++), label: ct('c.unit', { n: k + 1 }), u, title });
      }
    }
    // The unit review: a trophy, gold once passed.
    const rState: State = locked || done < UNIT_ROUNDS ? 'locked' : done > UNIT_ROUNDS ? 'done' : 'current';
    if (isCur && rState === 'current') next = { what: `${title} · ${ct('c.review')}`, act: { t: 'go', u, n: UNIT_ROUNDS } };
    // A passed unit can be played Legendary (Duolingo's): its trophy becomes a crown once won.
    const legend = roundsDone(c, `lg-${u.id}`) > 0;
    steps.push({ k: 'review', state: rState, rounds: 0, lead: isCur && rState === 'current', ...at(i++), label: rState === 'done' ? ct('c.legend') : ct('c.review'),
      cap: legend ? ct('c.legend') : ct('c.review'), glyph: legend ? G.crown : G.trophy, legend,
      act: rState === 'locked' ? { t: 'locked' } : rState === 'done' ? { t: 'legend', u } : { t: 'go', u, n: UNIT_ROUNDS } });
    return { k: 'unit', u, lv, title, kicker: unitKicker(u, lv, k, total),
      sub: `${unitGoal(c, u)} · ${lessonCount(c, u.id, done)}`, pct: mc ? Math.min(1, (starts.filter((x) => x < done).length + (done > UNIT_ROUNDS ? 1 : 0)) / (starts.length + 1)) : Math.min(1, done / (UNIT_ROUNDS + 1)), hue: HUES[hue++ % HUES.length], steps,
      mastered: done > UNIT_ROUNDS, legend, due: locked ? 0 : dueOf(c, u.id).length, flat, scene: (u as Unit & { sc?: string }).sc, lived: c === 'arbain' && numbersOf(u).some(isLived) };
  };
  const gate = (lv: number): Item => {
    const done = roundsDone(c, `cp${lv}`) > 0;
    const state: State = done ? 'done' : pos.cp && pos.lv === lv ? 'current' : 'locked';
    const u = map.levels[lv].units[map.levels[lv].units.length - 1];
    if (state === 'current') next = { what: ct('c.checkpoint'), act: { t: 'go', u, n: 'cp' } };
    const units = map.levels[lv].units, got = units.filter((x) => roundsDone(c, x.id) > UNIT_ROUNDS).length;
    return { k: 'gate', lv, name: levelName(lv), got, of: units.length, steps: [{ k: 'gate', state, rounds: 0, lead: state === 'current', ...at(0), label: ct('c.checkpoint'), cap: ct('c.checkpoint'), glyph: G.gate,
      act: state === 'locked' ? { t: 'locked' } : { t: 'go', u, n: 'cp' } }] };
  };
  const items: Item[] = [];
  let flat = 0;
  // hadiths in the course (An-Nawawi's Forty: the last unit's first number + its count)
  const lastU = map.levels.at(-1)?.units.at(-1), total = lastU?.p ? lastU.p + (lastU.ids?.length ?? 1) - 1 : 0;
  const from = Math.max(0, pos.flat - earlier), to = pos.flat + 3;
  if (from > 0) items.push({ k: 'earlier' });
  map.levels.forEach((level, lv) => {
    const first = flat, last = flat + level.units.length - 1;
    if (last >= from && first <= to + 1) items.push({ k: 'level', lv, title: levelName(lv), job: levelJob(lv), locked: lv > pos.lv, download: isTopic(c) && lv <= pos.lv });
    level.units.forEach((u, k) => {
      if (flat >= from && flat <= to) items.push(unit(u, flat, lv, k));
      else hue++;
      flat++;
    });
    if (last >= from - 1 && last <= to && lv < map.levels.length - 1) items.push(gate(lv));
  });
  return { items, next };
}

/** Opens a lesson (or a test). */
/** A unit's goal in one line: how many hadiths, adhkar, ayat, words or letters it teaches. */
export function unitGoal(c: CourseId, u: Unit): string {
  if (u.ids) return ct(c === 'adhkar' ? 'c.goalAdhkar' : 'c.goalHadith', { n: u.ids.length });
  if (u.r) return ct('c.goalAyat', { n: u.r.reduce((n, [, a, b]) => n + b - a + 1, 0) });
  if (u.l) return ct('c.goalLetters', { n: u.l.length });
  return ct('c.goalWords', { n: u.w?.length ?? 0 });
}
/** Placement (Duolingo's): the first time a course with more than one level opens, before any lesson, ask once whether
 *  to start at the beginning or find one's level (a test per level, from level 2, until one is new). */
export function placeAsk(c: CourseId, map: CourseMap): { sub: string; go: Act; title: string; label: string; alt: { label: string; go: Act } } | null {
  const u0 = map.levels[0]?.units[0], u1 = map.levels[1]?.units[0];
  if (!u0 || !u1 || map.levels.some((l) => l.units.some((u) => roundsDone(c, u.id) > 0))) return null;
  let asked: string[] = [];
  try { asked = JSON.parse(localStorage.getItem('coursePlaceAsked') ?? '[]'); } catch { /* none */ }
  if (asked.includes(c)) return null;
  try { localStorage.setItem('coursePlaceAsked', JSON.stringify([...asked, c])); } catch { /* private mode */ }
  return { title: ct('c.placeTitle'), sub: ct('c.placeSub'), label: ct('c.placeGo'), go: { t: 'go', u: u1, n: 'place' }, alt: { label: ct('c.placeStart'), go: { t: 'go', u: u0, n: 0 } } };
}
/** A new level reached: once per level, a short screen saying what this level asks (it starts harder). */
export function levelAsk(c: CourseId, map: CourseMap): { sub: string; go: Act; title: string; label: string } | null {
  const pos = position(c, map);
  const u = map.levels[pos.lv]?.units.find((x) => x.id === pos.unit);
  if (!u || map.levels.length < 2) return null;
  let seen: Record<string, number> = {};
  try { seen = JSON.parse(localStorage.getItem('courseLvSeen') ?? '{}'); } catch { /* none */ }
  if ((seen[c] ?? -1) >= pos.lv) return null;
  try { localStorage.setItem('courseLvSeen', JSON.stringify({ ...seen, [c]: pos.lv })); } catch { /* private mode */ }
  if (pos.lv === 0 && roundsDone(c, u.id) > 0) return null; // already learning level 1 before levels had a screen
  return { title: levelName(pos.lv), sub: levelJob(pos.lv), label: ct('c.lvGo'), go: { t: 'go', u, n: Math.min(roundsDone(c, u.id), UNIT_ROUNDS) } };
}
export function goLesson(c: CourseId, u: Unit, n: number | string) { haptic(); location.hash = `#/learn/c/${c}/${u.id}/${n}`; }
/** A chest on the path opened: its Light, once. `from` is the chest the moment starts from (the web's), or none. */
export async function openPathChest(c: CourseId, u: Unit, title: string, from: HTMLElement | null) {
  if (roundsDone(c, `ch-${u.id}`) > 0) return;
  addRound(c, `ch-${u.id}`, 1);
  // the tier ladder (doc item 22): Common, and 4 tries to become Rare, Epic or Legendary
  const { openChest } = await import('../data/goalActions');
  await openChest(`cch:${c}:${u.id}`, 10, { kicker: courseName(c), title, sub: '' }, undefined, from);
}

// ---------- path chests after a lesson ----------
// The lesson's rewards come in one order (Marwan 2026-12-13): stats, streak, goal bars, goal chest, back to the path. A
// path chest the lesson made ready never opens inside that flow: the flow ends with the event `course-path-return`
// ({ c: course id, chests: unit ids; `ch-{unit}` and `cch:{c}:{unit}` are read too }), and the path opens those chests
// once the learner is on it, after its own live moment. Kept in sessionStorage, so a path built after the event finds them.
export type ChestStep = Extract<Step, { k: 'chest' }>;
const DUE = 'cpChestsDue';
function dueChests(): Record<string, string[]> {
  try { const v = JSON.parse(sessionStorage.getItem(DUE) ?? '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; }
}
function keepDue(d: Record<string, string[]>) {
  try { if (Object.keys(d).length) sessionStorage.setItem(DUE, JSON.stringify(d)); else sessionStorage.removeItem(DUE); } catch { /* private mode: they stay to tap */ }
}
/** The lesson's reward flow is over: these chests open on the path (`course-chests-due` tells a path on screen). */
export function pathReturn(c: CourseId, ids: readonly unknown[]) {
  const d = dueChests(), due = new Set(d[c] ?? []);
  for (const x of ids) {
    const u = String(x ?? '').replace(/^cch:[^:]+:/, '').replace(/^ch-/, '');
    if (u && roundsDone(c, `ch-${u}`) === 0) due.add(u);
  }
  if (!due.size) return;
  d[c] = [...due];
  keepDue(d);
  dispatchEvent(new CustomEvent('course-chests-due', { detail: c }));
}
addEventListener('course-path-return', (e) => {
  const v = (e as CustomEvent).detail as { c?: CourseId; course?: CourseId; chests?: unknown[]; ids?: unknown[] } | unknown[] | null;
  if (Array.isArray(v)) pathReturn(currentCourse(), v);
  else if (v) pathReturn(v.c ?? v.course ?? currentCourse(), v.chests ?? v.ids ?? []);
});
/** The chests waiting for this path that are ready on it, taken off the list (one left behind stays to tap). */
export function takeDueChests(c: CourseId, m: PathModel): ChestStep[] {
  const d = dueChests(), ids = d[c];
  if (!ids?.length) return [];
  delete d[c];
  keepDue(d);
  const out: ChestStep[] = [];
  for (const it of m.items) if (it.k === 'unit') for (const s of it.steps) if (s.k === 'chest' && s.state === 'ready' && ids.includes(s.u.id)) out.push(s);
  return out;
}

// ---------- Topics and the course list ----------

export interface TopicRow { u: Unit; lv: number; title: string; open: boolean; done: number; mark: string; head?: string }
export async function topicRows(c: CourseId): Promise<{ map: CourseMap; rows: TopicRow[] }> {
  if (isTopic(c)) await topics().catch(() => null);
  const map = await courseMap(c);
  const pos = position(c, map);
  const rows: TopicRow[] = [];
  let i = 0, lvShown = -1;
  map.levels.forEach((l, lv) => l.units.forEach((u) => {
    const done = roundsDone(c, u.id);
    const open = isOpen(c, u, i, pos.cp ? pos.flat - 1 : pos.flat);
    rows.push({ u, lv, title: unitTitle(u, i), open, done, mark: !open ? '🔒' : done > UNIT_ROUNDS ? '✓' : ((mc) => mc ? `${mc.filter((x) => x < done).length}/${mc.length + 1}` : `${Math.min(done, UNIT_ROUNDS)}/${UNIT_ROUNDS}`)(methodCoins(c, u.id, lang() === 'ar')),
      head: lv !== lvShown ? levelName(lv) : undefined });
    lvShown = lv; i++;
  }));
  return { map, rows };
}
export interface CourseRow { id: CourseId; name: string; sub: string; done: string; hue: string; icon: string }
export interface CourseGroup { title: string; rows: CourseRow[] }
/** The course picker's list: the Quran courses, then a course per topic under Hadith and Deen. */
export async function courseGroups(): Promise<CourseGroup[]> {
  const list: Topic[] = await topics().catch(() => []);
  const row = (c: CourseId): CourseRow => ({ id: c, name: courseName(c), sub: courseSub(c), done: c !== 'memorise' && unitsDone(c) ? ct('c.unitsDone', { n: unitsDone(c) }) : '', hue: hueOf(c), icon: courseIcon(c) });
  return [
    { title: '', rows: FOCUS ? [] : QURAN_COURSES.map(row) },
    { title: ct('c.hadith'), rows: list.filter((x) => x.fam === 'hadith').map((x) => row(x.id)) },
    { title: ct('c.deen'), rows: list.filter((x) => x.fam === 'deen').map((x) => row(x.id)) },
  ].filter((g) => g.rows.length);
}

/** Drawn marks (no text glyphs): the chip's caret, the picked course's tick, the others' arrow. */
export const CARET = '<path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
export const TICK = '<circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>';
export const NEXT = '<path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>';
export const NEXT_RTL = '<path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>';
export const FLAG = '<path d="M5 21V4M5 4h11l-2 4 2 4H5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>';

/** A level's lessons kept for offline use (the Download pill on its card): busy while it downloads, done once kept.
 *  Marwan 2026-12-05: a bare icon gave no sign it was a button, or that the tap did anything. */
const kept = new Map<string, 'busy' | 'done'>();
export const levelKept = (c: CourseId, lv: number) => kept.get(`${c}:${lv}`);
export function downloadLevel(c: CourseId, map: CourseMap, lv: number) {
  const k = `${c}:${lv}`;
  if (kept.get(k)) return;
  haptic();
  kept.set(k, 'busy');
  dispatchEvent(new Event('course-kept'));
  void keepLevel(c, map, lv).catch(() => 0).then((n) => {
    if (n) kept.set(k, 'done'); else kept.delete(k);
    if (n) toast(ct('c.downloaded')); else toast(ct('c.offline'), { action: { label: ct('c.tryAgain'), on: () => downloadLevel(c, map, lv) } });
    dispatchEvent(new Event('course-kept'));
  });
}

/** First visit to a course path: the user's character explains each part once, Duolingo style (Marwan 2026-12-05,
 *  "do the users know what each one does?"). The path, then the unit card + Guidebook, the level card + Download,
 *  then Topics; the part spoken of is outlined in gold. Kept as a count (synced like any setting). */
export const TIPS = ['path', 'unit', 'level', 'topics'] as const;
export type Tip = (typeof TIPS)[number];
const TIP_KEY = { path: 'c.tipPath', unit: 'c.tipUnit', level: 'c.tipLevel', topics: 'c.tipTopics' } as const;
export function courseTip(): Tip | null {
  try { return TIPS[Number(localStorage.getItem('courseTips') ?? 0)] ?? null; } catch { return null; }
}
export const tipText = (k: Tip) => ct(TIP_KEY[k]);
/** Past the tip `from` (named, so a second tap or a second copy of the screen never skips the next one). */
export function tipNext(from: Tip) {
  haptic();
  try { if (courseTip() === from) localStorage.setItem('courseTips', String(TIPS.indexOf(from) + 1)); } catch { /* ignore */ }
  dispatchEvent(new Event('course-tip'));
}

/** Practice (beside Continue): weak items of this course come back; without any, the units done last. Null before any lesson. */
export function coursePractice(c: CourseId, map: CourseMap): { u: Unit; weak: number } | null {
  const units = map.levels.flatMap((lv) => lv.units);
  let all: Record<string, number[]> = {};
  try { all = JSON.parse(localStorage.getItem('courseWeak') || '{}') as Record<string, number[]>; } catch { /* ignore */ }
  const due = new Map(dueUnits(c).map((x) => [x.u, x.n]));
  const weak = units.map((u) => ({ u, n: (all[`${c}:${u.id}`] ?? []).length + (due.get(u.id) ?? 0) })).filter((x) => x.n).sort((a, b) => b.n - a.n);
  if (weak.length) return { u: weak[0].u, weak: weak.reduce((n, x) => n + x.n, 0) };
  const done = units.filter((u) => roundsDone(c, u.id) > 0);
  return done.length ? { u: done[done.length - 1], weak: 0 } : null;
}
