// Works a costume's film out once and keeps it as the small file a phone plays (src/ui/rig/track.ts):
//   node scripts/cel-track.mjs pearldiver5        (the dev server on port 5199)
import { createRequire } from 'module'; import { writeFileSync } from 'fs'; import { gzipSync } from 'zlib';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright'), id = process.argv[2], OUT = { pearldiver5: 'src/ui/costumes/world/pearldiver5.track' }[id];
if (!OUT) throw new Error('which costume?');
const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', (e) => console.log('ERROR', e.message));
await p.goto('http://localhost:5199/bench/cel.html'); await p.waitForFunction('window.__pack', null, { timeout: 60000 });
const r = await p.evaluate(() => window.__pack()), f = Buffer.from(r.data, 'base64'); writeFileSync(OUT, f); await b.close();
console.log(`${OUT}: ${(f.length / 1024).toFixed(1)} KB, ${(gzipSync(f, { level: 9 }).length / 1024).toFixed(1)} KB to download`); console.log(r.sizes.map(([n, s]) => `${n} ${s}`).join(', '));
