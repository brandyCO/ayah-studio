// A costume drawn as flat shapes (src/ui/rig/cel.ts) as a film, 1080 x 1080 and 60 pictures a second, every picture the one a phone draws from its small file:
//   node scripts/cel-film.mjs OUT.mp4 [rounds] [from-to] [high,x,y]   (the dev server on port 5199; from-to: only those seconds; the last: how much of the space is in the picture, round where)
//   node scripts/cel-film.mjs OUT.jpg t,t,...                  only those moments (seconds), side by side
import { createRequire } from 'module'; import { mkdtempSync, rmSync, writeFileSync } from 'fs'; import { tmpdir } from 'os'; import { join } from 'path'; import { execFileSync } from 'child_process';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright'), [out, what = '2', span, near = '456,-75,20'] = process.argv.slice(2), SIZE = 1080, VIEW = (([high, ...mid]) => [high, mid])(near.split(',').map(Number)), HANDS = 3, dir = mkdtempSync(join(tmpdir(), 'cel-')), name = (i) => join(dir, `${String(i).padStart(4, '0')}.jpg`);
const page = async () => { const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', (e) => console.log('ERROR', e.message)); await p.goto('http://localhost:5199/bench/cel.html'); await p.waitForFunction('window.__reel', null, { timeout: 60000 }); return { shoot: (from, n) => p.evaluate(([f, n, s, v]) => window.__reel(f, n, s, ...v), [from, n, SIZE, VIEW]), long: await p.evaluate(async () => Math.round((await window.__long()) * 60)), done: () => b.close() }; };
if (out.endsWith('.jpg')) {
  const T = what.split(',').map(Number), p = await page(); for (const [i, t] of T.entries()) writeFileSync(name(i), Buffer.from((await p.shoot(Math.round(t * 60) % p.long, 1))[0], 'base64')); await p.done();
  const cols = Math.min(4, T.length); execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', join(dir, '%04d.jpg'), '-vf', `tile=${cols}x${Math.ceil(T.length / cols)}`, '-frames:v', '1', '-q:v', '2', out]);
} else {
  await Promise.all(Array.from({ length: HANDS }, async (_, h) => { const p = await page(), [from, to] = span ? span.split('-').map((t) => Math.round(+t * 60)) : [0, p.long], a = Math.round(((to - from) * h) / HANDS), b = Math.round(((to - from) * (h + 1)) / HANDS); for (let i = a; i < b; i += 12) (await p.shoot(from + i, Math.min(12, b - i))).forEach((q, k) => writeFileSync(name(i + k), Buffer.from(q, 'base64'))); await p.done(); }));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-stream_loop', String(+what - 1), '-framerate', '60', '-i', join(dir, '%04d.jpg'), '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-vf', 'scale=out_range=tv', '-movflags', '+faststart', out]);
}
rmSync(dir, { recursive: true });
