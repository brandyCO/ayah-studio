// The launch screen with the v5 character (cute redesign, phase 1, 2026-12-01): bench/launch.ts plays the app's own
// actor and rig (the salam), and this renders it frame by frame at 60 fps, 1016 px wide (what a 1080 px phone shows,
// pixel for pixel), on the splash colour. scripts/opening_anim.py --frames then crops, dedupes and packs the WebP.
//
//   npx vite --port 5199 &                         # the dev server
//   node scripts/opening-v5.mjs FRAMES_DIR
//   python3 scripts/opening_anim.py --frames FRAMES_DIR --webp android/app/src/main/res/raw/opening.webp
//
// and put the printed OPENING_FULL / OPENING_CROP numbers into AppActivity.java.
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const out = process.argv[2];
if (!out) { console.error('usage: node scripts/opening-v5.mjs FRAMES_DIR'); process.exit(1); }
mkdirSync(out, { recursive: true });
const W = 936, H = 783, OUT_W = 1016, FPS = 60;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: OUT_W / W });
const errs = [];
p.on('pageerror', (e) => errs.push(e.message));
await p.goto(`http://localhost:${process.env.PORT || 5199}/bench/launch.html`);
await p.waitForFunction(() => typeof window.__frame === 'function');
const end = await p.evaluate(() => window.__end);
const stage = await p.$('#stage');
const n = Math.round(end * FPS) + 1;
for (let i = 0; i < n; i++) {
  await p.evaluate((t) => window.__frame(t), i / FPS);
  await stage.screenshot({ path: `${out}/f${String(i).padStart(4, '0')}.png` });
}
await b.close();
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log(n, 'frames in', out);
