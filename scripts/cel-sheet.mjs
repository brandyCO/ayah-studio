// Costumes in the bold look as still drawings, before they have a film (docs/costume-body.md, 9; the dev server on port 5199):
//   node scripts/cel-sheet.mjs OUT.jpg lion,malay            all of them under the pearl diver, at one size: do they look like one family?
//   node scripts/cel-sheet.mjs OUT.jpg lion [x,y,w,h] [k]    each by itself, that part of the space, k times as large (400 x 410 round him, 2.5 times)
// A name is the costume's file without its 5: src/ui/costumes/suits/lion5.ts, which exports `still`. What it prints are shades that leave
// their shape by so many units: under 3 nobody sees it.
import { createRequire } from 'module'; import { writeFileSync } from 'fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright'), [out, names, box, k] = process.argv.slice(2), who = names.split(',');
const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', (e) => console.log('ERROR', e.message)); await p.goto('http://localhost:5199/bench/cel.html'); await p.waitForFunction('window.__sheet', null, { timeout: 60000 });
const one = box || who.length === 1, [said, url] = await p.evaluate(([f, a]) => window[f](...a), one ? ['__family', [who, (box ?? '-200,-165,400,410').split(',').map(Number), +(k ?? 2.5), Math.min(2, who.length)]] : ['__sheet', [who, 2.4]]);
if (said.length) console.log(said.join('\n')); writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); await b.close();
