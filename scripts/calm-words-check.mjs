// Calm-wording check (Muslim 537: the Prophet ﷺ taught the man who spoke in the prayer without scolding him, "I have
// never seen a teacher better than him"). Scans the lesson strings a learner reads after an answer (src/i18n/course.ts,
// English and Arabic) and the hadith method's own texts (src/data/hadithMethod.ts) for harsh or shaming words.
// Usage: node scripts/calm-words-check.mjs   (exit 1 when any is found)
import { readFileSync } from 'node:fs';
const HARSH_EN = /\b(wrong|incorrect|fail(ed|ure)?|bad|stupid|lazy|shame(ful)?|terrible|awful|careless|no!|oops|uh-oh|try harder|you missed it|you lost)\b/i;
const HARSH_AR = /(خطأ|خاطئ|غلط|فاشل|فشلت|سيئ|كسول|عيب|للأسف خسرت)/;
// keys whose words describe a mistake neutrally for screen readers or settings, never shown as feedback
const ALLOW = new Set(['c.report', 'c.reportWrong', 'c.repWrong', 'c.repText', 'c.repAudio', 'c.repOther', 'c.mjobPerfect' /* praise: a lesson with no mistake */]);
const bad = [];
const course = readFileSync('src/i18n/course.ts', 'utf8');
for (const m of course.matchAll(/^\s*"(c\.[\w.]+)":\s*"((?:[^"\\]|\\.)*)"/gm)) {
  const [, k, v] = m;
  if (ALLOW.has(k) || !/^c\.(m|pr|gn|calm|good|why|picked|free|answer|again|review|diff|know|quick|sort|line|lesson|combo|done)/.test(k)) continue;
  if (HARSH_EN.test(v) || HARSH_AR.test(v)) bad.push(`${k}: ${v}`);
}
const method = readFileSync('src/data/hadithMethod.ts', 'utf8');
for (const m of method.matchAll(/(?:re|why|say|line|ok|no|praise|coach)\s*:\s*'((?:[^'\\]|\\.)*)'/g)) if (HARSH_EN.test(m[1]) || HARSH_AR.test(m[1])) bad.push(`hadithMethod: ${m[1]}`);
console.log(bad.length ? `${bad.length} harsh words:\n${bad.join('\n')}` : 'calm wording: 0 harsh words');
process.exit(bad.length ? 1 : 0);
