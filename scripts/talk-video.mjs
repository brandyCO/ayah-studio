// Talking mouth PREVIEW (cute redesign, 2026-12-01; not in the app): renders bench/talk.html frame by frame at 60 fps,
// 1080 × 1920, and the nine-shape sheet. Dev server first (npx vite --port 5199), then:
//   node scripts/talk-video.mjs OUT_DIR            → OUT_DIR/f0000.png …, OUT_DIR/sheet.png
//   SHOTS=1.0,2.3 node scripts/talk-video.mjs DIR  → only those moments (shot-1.0.png …), for checking
//   ffmpeg -framerate 60 -i OUT_DIR/f%04d.png -c:v libx264 -pix_fmt yuv420p -crf 18 talking-mouth.mp4
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const out = process.argv[2];
if (!out) { console.error('usage: node scripts/talk-video.mjs OUT_DIR'); process.exit(1); }
mkdirSync(out, { recursive: true });
const base = `http://localhost:${process.env.PORT || 5199}/bench/talk.html`;
const b = await chromium.launch();
const errs = [];
if (!process.env.SHOTS || process.env.SHEET) {
  const s = await b.newPage({ viewport: { width: 1420, height: 800 }, deviceScaleFactor: 2 });
  s.on('pageerror', (e) => errs.push(e.message));
  await s.goto(`${base}?sheet=1`);
  await s.waitForFunction(() => window.__ready);
  await s.evaluate(() => document.fonts.ready);
  await s.waitForTimeout(300);
  await (await s.$('#sheet')).screenshot({ path: `${out}/sheet.png` });
  await s.close();
}
const p = await b.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
p.on('pageerror', (e) => errs.push(e.message));
await p.goto(base);
await p.waitForFunction(() => typeof window.__frame === 'function');
const end = await p.evaluate(() => window.__end);
const stage = await p.$('#stage');
const FPS = 60;
const times = process.env.SHOTS ? process.env.SHOTS.split(',').map(Number) : Array.from({ length: Math.round(end * FPS) + 1 }, (_, i) => i / FPS);
for (let i = 0; i < times.length; i++) {
  await p.evaluate((t) => window.__frame(t), times[i]);
  await stage.screenshot({ path: process.env.SHOTS ? `${out}/shot-${times[i]}.png` : `${out}/f${String(i).padStart(4, '0')}.png` });
}
await b.close();
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log(times.length, 'frames in', out, 'end', end);
