// A course lesson's own settings (the lesson's ⋯): slow audio, "Can't listen now" (listening cards left out for 15 min),
// the Arabic written in Latin letters (an approximate reading aid, never the text itself), the Arabic's size and easier
// questions (two choices). This device only (localStorage `courseOpts`), plus the lesson to resume (`courseResume`).
export interface CourseOpts { slow?: boolean; quiet?: number; translit?: boolean; size?: 0 | 1 | 2; easy?: boolean; /** Kids style: big Arabic, two choices, no lamps, a mistake just shows the answer */ kids?: boolean; /** the Arabic does not play by itself (Voice A: only when tapped) */ noAuto?: boolean; /** the hadith method, other languages: memorise the whole Arabic hadith, not only its key phrase */ whole?: boolean }
import { learnerAge, type Age } from './learner';
const KEY = 'courseOpts', RES = 'courseResume';
// The learner's age band (data/learner.ts, the doc's table) sets defaults here: under 8 the largest Arabic and a slower
// voice, 8 to 12 larger Arabic, 13 and over the voice plays when tapped, 60 and over larger Arabic too. Only options the learner never set themselves; a change in the lesson's ⋯ is
// theirs and stays (`byAge` lists what the band set, `ageFor` which band it was), and another band takes back what
// the last one set. Applied on read, so a band synced from another phone takes effect here too.
type Stored = CourseOpts & { byAge?: (keyof CourseOpts)[]; ageFor?: string };
const AGE_OPTS: Record<Age, Partial<CourseOpts>> = { kids: { size: 2, slow: true }, child: { size: 1 }, teen: { noAuto: true }, adult: { noAuto: true }, older: { size: 1, noAuto: true } };
function read(): Stored { try { return JSON.parse(localStorage.getItem(KEY) || '{}') as Stored; } catch { return {}; } }
function write(o: Stored): Stored { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch { /* ignore */ } return o; }
function forAge(o: Stored, a: Age | null): Stored {
  const n: Record<string, unknown> = { ...o };
  for (const k of o.byAge ?? []) delete n[k];
  const by: (keyof CourseOpts)[] = [];
  for (const [k, v] of Object.entries(a ? AGE_OPTS[a] : {})) if (n[k] === undefined) { n[k] = v; by.push(k as keyof CourseOpts); }
  return { ...(n as Stored), byAge: by, ageFor: a ?? '' };
}
export function courseOpts(): CourseOpts {
  const o = read(), a = learnerAge();
  return (o.ageFor ?? '') === (a ?? '') ? o : write(forAge(o, a));
}
export function setCourseOpts(o: Partial<CourseOpts>) {
  const cur = courseOpts() as Stored;
  write({ ...cur, ...o, byAge: (cur.byAge ?? []).filter((k) => !(k in o)) });
  window.dispatchEvent(new Event('course-opts'));
}
export const listenOff = () => (courseOpts().quiet ?? 0) > Date.now();
export const arScale = () => { const o = courseOpts(); return o.kids ? 1.4 : [1, 1.2, 1.4][o.size ?? 0] ?? 1; };

// ---------- resume mid-lesson ----------
/** where a left lesson was: the card, the counts, the cards missed so far (their places in the lesson as it started) and the combo */
export interface Resume { key: string; seed: number; at: number; right: number; asked: number; mistakes: number; t: number; base?: number; miss?: number[]; combo?: number }
export function resumeOf(key: string): Resume | null {
  try { const r = JSON.parse(localStorage.getItem(RES) || 'null') as Resume | null; return r && r.key === key && Date.now() - r.t < 3 * 864e5 ? r : null; } catch { return null; }
}
export function keepResume(r: Omit<Resume, 't'> | null) { try { if (r) localStorage.setItem(RES, JSON.stringify({ ...r, t: Date.now() })); else localStorage.removeItem(RES); } catch { /* ignore */ } }

// ---------- perfect lessons (no mistake): a gold star on that coin of the path ----------
const PERF = 'coursePerfect';
const perfects = (): string[] => { try { return JSON.parse(localStorage.getItem(PERF) || '[]') as string[]; } catch { return []; } };
export const isPerfect = (c: string, unit: string, coin: number) => perfects().includes(`${c}:${unit}:${coin}`);
export function markPerfect(c: string, unit: string, coin: number) {
  const a = perfects(), k = `${c}:${unit}:${coin}`;
  if (a.includes(k)) return;
  a.push(k);
  try { localStorage.setItem(PERF, JSON.stringify(a.slice(-4000))); } catch { /* ignore */ }
}

// ---------- the Arabic in Latin letters ----------
const C: Record<string, string> = { 'ب': 'b', 'ت': 't', 'ث': 'th', 'ج': 'j', 'ح': 'ḥ', 'خ': 'kh', 'د': 'd', 'ذ': 'dh', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'sh',
  'ص': 'ṣ', 'ض': 'ḍ', 'ط': 'ṭ', 'ظ': 'ẓ', 'ع': 'ʿ', 'غ': 'gh', 'ف': 'f', 'ق': 'q', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'ة': 'h',
  'ء': 'ʾ', 'أ': 'ʾ', 'إ': 'ʾ', 'ؤ': 'ʾ', 'ئ': 'ʾ', 'و': 'w', 'ي': 'y', 'ى': 'ā', 'ی': 'y', 'ک': 'k' };
const V: Record<string, string> = { 'َ': 'a', 'ِ': 'i', 'ُ': 'u', 'ً': 'an', 'ٍ': 'in', 'ٌ': 'un', 'ٰ': 'ā', 'ٖ': 'ī', 'ٗ': 'ū' };
const MARK = /[َ-ْٰٖٕٗٓٔ]/;
/** An approximate reading of Arabic with harakat in Latin letters (as a learner's aid). */
export function translit(s: string): string {
  return s.split(/\s+/).filter(Boolean).map((w) => {
    const ch = [...w.replace(/[ۖ-ۭـ۝٠-٩٠-٩()«»"“”،؛.!؟:]/g, '')];
    let out = '';
    for (let i = 0; i < ch.length; i++) {
      const c = ch[i], next = ch[i + 1] ?? '';
      if (c === '\u0651') { const m = /(th|kh|dh|sh|gh|[bdfhjklmnqrstwyzḥṣḍṭẓʿʾ])(a|i|u)?$/.exec(out); if (m) { let pre = out.slice(0, m.index); if (/(^|wa|fa|bi|li|ka)a?l$/.test(pre)) pre = pre.slice(0, -1); out = pre + m[1] + m[1] + (m[2] ?? ''); } continue; }
      if (c === '\u0670' && out.endsWith('a')) { out = `${out.slice(0, -1)}ā`; continue; }
      if (V[c]) { out += V[c]; continue; }
      if (MARK.test(c)) continue;
      if (c === 'ا' || c === 'ٱ' || c === 'آ') {
        if (c === 'آ') { out += 'ʾā'; continue; }
        if (!out) { out += c === 'ٱ' || !MARK.test(next) ? 'a' : ''; continue; }
        if (out.endsWith('a')) { out = `${out.slice(0, -1)}ā`; continue; }
        if (/[iu]$/.test(out) && !MARK.test(next)) continue; // a joining alif after bi-, li-…
        if (/[iu]$/.test(out) && !MARK.test(next)) continue; // a joining alif after bi-, li-, wa-…
        if (/(an|ā)$/.test(out)) continue; // the alif after tanwin or a long a is silent
        if (!MARK.test(next)) { out += 'ā'; continue; }
        continue;
      }
      if (c === 'و' && !MARK.test(next) && out.endsWith('u')) { out = `${out.slice(0, -1)}ū`; continue; }
      if ((c === 'ي' || c === 'ى' || c === 'ی') && !MARK.test(next) && out.endsWith('i')) { out = `${out.slice(0, -1)}ī`; continue; }
      if (c === 'ى' && out.endsWith('a')) { out = `${out.slice(0, -1)}ā`; continue; }
      if (C[c]) { out += c === 'ة' && MARK.test(next) ? 't' : C[c]; continue; }
    }
    return out.replace(/^ʾ/, '');
  }).filter(Boolean).join(' ');
}
