// Puts the hadith method's lesson strings (scripts/i18n/course-method/{lang}.json, { key: text }) into
// src/i18n/locales/{lang}.json's course module, keeping everything else. Usage: node scripts/i18n/course-method/apply.mjs [lang…]
import fs from 'node:fs';
const dir = 'scripts/i18n/course-method';
const langs = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5));
for (const l of langs) {
  const add = JSON.parse(fs.readFileSync(`${dir}/${l}.json`, 'utf8'));
  const p = `src/i18n/locales/${l}.json`, loc = JSON.parse(fs.readFileSync(p, 'utf8'));
  Object.assign((loc.course ??= {}), add);
  fs.writeFileSync(p, JSON.stringify(loc) + '\n');
  console.log(l, Object.keys(add).length);
}
