// Recite mode's trust check: node scripts/recite-check.mjs [n=400] [seed=7]
// Bundles scripts/recite-sim.ts (the engine as the app has it) and runs it over the bundled Quran text.
import { build } from 'rolldown';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const dir = mkdtempSync(join(tmpdir(), 'recite-'));
try {
  await build({ input: 'scripts/recite-sim.ts', output: { dir, format: 'esm', entryFileNames: 'sim.mjs' }, logLevel: 'silent',
    external: [/\/mushaf$/, /\/quran$/] });
  const { run } = await import(pathToFileURL(join(dir, 'sim.mjs')).href);
  const quran = JSON.parse(readFileSync('public/data/quran-uthmani.json', 'utf8')).surahs;
  const similar = JSON.parse(readFileSync('public/data/similar.json', 'utf8'));
  for (const line of run(quran, similar, process.argv.slice(2))) console.log(line);
} finally { rmSync(dir, { recursive: true, force: true }); }
