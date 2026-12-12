// Selectors older Android WebViews throw on (querySelector → SyntaxError). Sentry AYAH-STUDIO-F: 'dialog:modal'
// crashed the shell bar on Chromium < 105. Use src/modal.ts instead. Run in checks.yml.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
const BAD = [/['"`][^'"`]*:modal\b/];
const ALLOW = new Set(['src/modal.ts', 'src/ui/juice.ts']); // both guard it with try/catch
const bad = [];
const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (/\.tsx?$/.test(f) && !ALLOW.has(p)) {
  readFileSync(p, 'utf8').split('\n').forEach((l, i) => { if (BAD.some((r) => r.test(l))) bad.push(`${p}:${i + 1}: ${l.trim()}`); });
} } };
walk('src');
if (bad.length) { console.error('Selectors older WebViews reject (use src/modal.ts):\n' + bad.join('\n')); process.exit(1); }
console.log('Selectors OK');
