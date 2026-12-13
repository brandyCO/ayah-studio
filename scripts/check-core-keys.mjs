// The first page's English strings (src/i18n/en.ts) must hold every key the first load uses: the code src/main.ts
// reaches through static imports (not import()). Other strings are in src/i18n/enLate.ts and load with the screens
// that use them (src/i18n/late.ts), so a key the first load shows from enLate.ts would show as its name until then.
// Run: node scripts/check-core-keys.mjs (checks.yml). Fails listing each key to move into en.ts.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const keysOf = (f, start) => {
  const s = fs.readFileSync(path.join(root, f), 'utf8');
  return new Set([...s.slice(s.indexOf(start)).matchAll(/^\s+'([^']+)':/gm)].map((m) => m[1]));
};
const core = keysOf('src/i18n/en.ts', 'const en = {'), late = keysOf('src/i18n/enLate.ts', 'const late = {');

const seen = new Set(), missing = [];
const resolve = (from, spec) => {
  const base = path.resolve(path.dirname(from), spec);
  for (const c of [base, `${base}.ts`, path.join(base, 'index.ts')]) if (fs.existsSync(c) && fs.statSync(c).isFile()) return c;
  return null;
};
function walk(file) {
  if (seen.has(file)) return;
  seen.add(file);
  const src = fs.readFileSync(file, 'utf8');
  const code = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  // static imports only: `import … from '…'`, `import '…'`, `export … from '…'` (not `import type`, not import())
  for (const m of code.matchAll(/^\s*(?:import|export)\s+(?!type\b)(?:[^'";]*?\sfrom\s+)?['"](\.[^'"]+)['"]/gm)) {
    const next = resolve(file, m[1]);
    if (next && next.endsWith('.ts') && !next.endsWith(path.join('i18n', 'enLate.ts'))) walk(next);
  }
  if (file.includes(`${path.sep}i18n${path.sep}en`)) return;
  for (const m of code.matchAll(/['"`]([A-Za-z][\w-]*\.[\w.-]+)['"`]/g)) if (late.has(m[1]) && !core.has(m[1])) missing.push(`${path.relative(root, file)}: ${m[1]}`);
}
walk(path.join(root, 'src/main.ts'));
if (seen.has(path.join(root, 'src/i18n/late.ts'))) missing.push('src/i18n/late.ts is reached by a static import from the first load (it must load later)');
if (missing.length) {
  console.error(`The first load uses strings that are not in src/i18n/en.ts (move them there from enLate.ts):\n  ${[...new Set(missing)].join('\n  ')}`);
  process.exit(1);
}
console.log(`First-load strings: ${core.size} in en.ts cover the ${seen.size} modules of the first load.`);
