// Content check for the course data (owner 2026-12-12: "only sahih and hasan"; every item sourced).
// node scripts/check-courses.mjs — fails when a hadith-based unit item has no text or source, when a stated grade
// is below hasan (da'if, weak, mawdu', munkar…), when a unit has no title, or when a unit file is missing.
import { readFileSync, readdirSync, existsSync } from 'node:fs';

const ROOT = 'public/data/courses';
const WEAK = /ضعيف|موضوع|منكر|باطل|لا أصل|\bda['ʿ’]?if\b|\bdaeef\b|\bweak\b|\bfabricated\b|\bmawdu|\bmunkar\b/i;
// References graded weak by sunnah.com that once sat in a course (Hisn al-Muslim's morning / evening chapter).
const WEAK_REFS = /Abu Dawud (5069|5073|5081|5084)\b|أبو داود (5069|5073|5081|5084)\b/;
const fails = [];
const fail = (where, why) => fails.push(`${where}: ${why}`);
let items = 0, units = 0;

// Kids rule (Marwan 12 Dec): main lessons read easily for a 10-year-old, so every English course
// line of ours is short: no sentence over 15 words (the hadith texts themselves are sourced, untouched).
{
  const src = readFileSync(new URL('../src/i18n/course.ts', import.meta.url), 'utf8').split('\n  ar:')[0];
  for (const m of src.matchAll(/'([\w.]+)':\s*'((?:[^'\\]|\\.)*)'/g))
    for (const sen of m[2].split(/(?<=[.!?])\s/))
      if (sen.replace(/\{[^}]*\}/g, 'x').split(/\s+/).length > 15) fails.push(`course string ${m[1]}: sentence over 15 words: ${sen}`);
}

for (const course of readdirSync(ROOT)) {
  if (course === 'index' || !existsSync(`${ROOT}/${course}/en.json`)) continue;
  for (const lang of ['en', 'ar']) {
    const map = JSON.parse(readFileSync(`${ROOT}/${course}/${lang}.json`, 'utf8'));
    for (const lv of map.levels ?? []) for (const u of lv.units ?? []) {
      units++;
      const where = `${course}/${lang}/${u.id}`;
      if (!String(u.t ?? '').trim()) fail(where, 'unit has no title');
      if (!u.ids) continue; // Quran and Arabic courses: no item files
      const file = `${ROOT}/${course}/${lang}/${u.id}.json`;
      if (!existsSync(file)) { fail(where, 'unit file missing'); continue; }
      const got = JSON.parse(readFileSync(file, 'utf8')).items ?? {};
      for (const [id, it] of Object.entries(got)) {
        items++;
        const at = `${where} #${id}`;
        if (!String(it.t ?? '').trim()) fail(at, 'no text');
        if (!String(it.s ?? '').trim()) fail(at, 'no source');
        if (it.g && WEAK.test(it.g)) fail(at, `grade below hasan: ${it.g}`);
        if (it.v) {
          if (!String(it.v.s ?? '').trim()) fail(at, 'virtue hadith has no source');
          if (it.v.g && WEAK.test(it.v.g)) fail(at, `virtue grade below hasan: ${it.v.g}`);
        }
        // An opening scene is one short line of our own: never the hadith's text (no ﷺ, no «»), never long
        if (it.k && (it.k.length > 170 || (lang === 'en' && it.k.split(/\s+/).length > 16) || /ﷺ|[«»]|Messenger of Allah|رسول الله|قال النبي|the Prophet/.test(it.k))) fail(at, `opening scene too long or quotes the hadith: ${it.k}`);
        if (WEAK_REFS.test(String(it.s ?? ''))) fail(at, `weak reference: ${it.s}`);
        if (/\(\s*(da['ʿ’]?if|weak)\s*[,)]/i.test(String(it.s ?? ''))) fail(at, `source marked weak: ${it.s}`);
      }
    }
  }
}
if (fails.length) {
  console.error(`check-courses: ${fails.length} problem(s)\n` + fails.slice(0, 50).join('\n'));
  process.exit(1);
}
console.log(`check-courses: ok (${units} units, ${items} items, en + ar)`);
