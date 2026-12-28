// The Studio timeline's pointer handlers must survive a reel that is reloading (timeline() = null):
// AYAH-STUDIO-2Q, a pointermove read tl.duration on null.
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../src/ui/spine.ts', import.meta.url), 'utf8');
const body = (ev) => { const i = s.indexOf(`addEventListener('${ev}'`); return s.slice(i, s.indexOf('\n  });', i)); };
const bad = [];
for (const ev of ['pointerdown', 'pointermove']) if (!/if \(!o\.timeline\(\)\)/.test(body(ev))) bad.push(ev);
if (bad.length) { console.error('spine.ts: no null-timeline guard in ' + bad.join(', ')); process.exit(1); }
console.log('Spine guards OK');
