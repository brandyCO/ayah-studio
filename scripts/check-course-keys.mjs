// AYAH-STUDIO-20: courseSeen.ts and courseSpaced.ts both stored under localStorage 'courseSeen' (different shapes), so the
// course path threw "object is not iterable". Each course store must own its key, and the readers must skip foreign entries.
import { readFileSync, readdirSync } from 'node:fs';
const dir = 'src/data', fail = (m) => { console.error('Course keys: ' + m); process.exit(1); };
const keys = new Map();
for (const f of readdirSync(dir).filter((f) => /^course.*\.ts$/.test(f))) {
  const src = readFileSync(`${dir}/${f}`, 'utf8');
  for (const m of src.matchAll(/(?:const|,)\s*[A-Z_]+\s*=\s*'(course[A-Za-z]+)'/g)) {
    if (/OLD\s*=\s*'/.test(m[0])) continue;
    if (keys.has(m[1]) && keys.get(m[1]) !== f) fail(`'${m[1]}' used by ${keys.get(m[1])} and ${f}`);
    keys.set(m[1], f);
  }
}
if (keys.get('courseSeen') !== 'courseSpaced.ts') fail("'courseSeen' must belong to courseSpaced.ts");
const sp = readFileSync(`${dir}/courseSpaced.ts`, 'utf8'), se = readFileSync(`${dir}/courseSeen.ts`, 'utf8');
if (/of Object\.entries\(s\)/.test(sp) || !/Array\.isArray\(e\[1\]\)/.test(sp)) fail('courseSpaced.ts must read entries through entries()');
if (!/isLog\(v\)/.test(se)) fail('courseSeen.ts must move old logs out of courseSeen');
console.log('Course keys OK: ' + [...keys].map(([k, f]) => `${k}→${f}`).join(', '));
