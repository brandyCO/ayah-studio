// Looks at a costume (docs/costume-recipe.md). The dev server runs: npx vite --port 5199
//   node scripts/costume.mjs sheet ID OUT.jpg [t1,t2,…]   frames side by side (without times: 24 through its scene)
//   node scripts/costume.mjs look  ID OUT.jpg [t1,t2,…]   the same moments large, in plain black, and as small as a badge
//   node scripts/costume.mjs zoom  ID OUT.jpg t x,y[,t x,y…]   9 times larger round places of the picture
//   node scripts/costume.mjs check ID                     what can be counted: the loop, the arms, the hands, the edges, the cost
//   node scripts/costume.mjs film  ID OUT.mp4             1080 x 1080, 60 fps: its opening, then what goes round twice
// options: --k=2 (pixels a unit), --cols=6, --box=w,h,x,y (units; x,y: where 0,0 lies in it), --q=hide=floor&who=boy, --size=480
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const words = process.argv.slice(2), opt = Object.fromEntries(words.filter((w) => w.startsWith('--')).map((w) => { const [k, ...v] = w.slice(2).split('='); return [k, v.join('=')]; })), [what, id, out, ...rest] = words.filter((w) => !w.startsWith('--'));
const host = process.env.BENCH ?? 'http://127.0.0.1:5199', box = opt.box?.split(',').map(Number);
const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] }), p = await br.newPage(); let bad = false, stop; const broken = new Promise((_, no) => { stop = no; }); broken.catch(() => {});
p.on('pageerror', (e) => { bad = true; console.log('ERROR', e.message, (e.stack ?? '').split('\n').slice(1, 4).join(' | ')); stop(new Error('stopped')); });
async function open(k, extra = '') {
  await p.goto(`${host}/bench/rig.html?c=${id}&k=${k}${box ? `&w=${box[0]}&h=${box[1]}&x=${box[2]}&y=${box[3]}` : ''}${opt.q ? `&${opt.q}` : ''}${extra}`);
  await Promise.race([p.waitForFunction(() => window.__ready, null, { timeout: 120000 }).catch(() => { throw new Error('the page did not get ready'); }), broken]);
  return p.evaluate(() => ({ open: window.__open, loop: window.__loop }));
}
const save = (d) => writeFileSync(out, Buffer.from(d.split(',')[1], 'base64'));
// (a moment of the first time through: its opening, then the loop as it is once settled)
const times = (T, { open, loop }, n = 24) => (T ? T.split(',').map(Number) : Array.from({ length: n }, (_, i) => +((i / n) * (open + loop)).toFixed(3)));
try {
  if (what === 'sheet' || what === 'look') {
    const k = +(opt.k ?? (what === 'look' ? 1.6 : 1)), S = await open(k), T = times(rest[0], S, what === 'look' ? 6 : 24);
    save(await p.evaluate(([T, cols, look, add]) => {
      const cv = document.getElementById('c'), c = Math.min(cols, T.length), s = document.createElement('canvas'), g = s.getContext('2d'); window.__at(T[0] + add); const w = cv.width, h = cv.height, row = look ? h * 1.62 : h; s.width = w * c; s.height = Math.ceil(T.length / c) * row; g.fillStyle = '#fff'; g.fillRect(0, 0, s.width, s.height);
      T.forEach((t, i) => {
        window.__at(t + add); const x = (i % c) * w, y = Math.floor(i / c) * row; g.drawImage(cv, x, y); g.fillStyle = '#0008'; g.font = '16px sans-serif'; g.fillText(String(t), x + 6, y + 18); if (!look) return;
        // (its outline: all that is not the paper; then both at 48 pixels)
        const b = document.createElement('canvas'); b.width = w; b.height = h; const q = b.getContext('2d'); q.drawImage(cv, 0, 0); const d = q.getImageData(0, 0, w, h), a = d.data, [r0, g0, b0] = [a[0], a[1], a[2]];
        for (let j = 0; j < a.length; j += 4) { const near = Math.abs(a[j] - r0) + Math.abs(a[j + 1] - g0) + Math.abs(a[j + 2] - b0) < 12, floor = j / 4 / w > h * 0.5 && Math.abs(a[j] / r0 - a[j + 1] / g0) < 0.03 && Math.abs(a[j + 2] / b0 - a[j + 1] / g0) < 0.05; a[j] = a[j + 1] = a[j + 2] = near || floor ? 255 : 0; }
        q.putImageData(d, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(b, x, y + h, h * 0.6, h * 0.6); g.drawImage(cv, x + w * 0.66, y + h + 10, 48, 48); g.drawImage(b, x + w * 0.66, y + h + 70, 48, 48); g.drawImage(cv, x + w * 0.66, y + h + 130, 96, 96);
      });
      return s.toDataURL('image/jpeg', 0.92);
    }, [T, +(opt.cols ?? 6), what === 'look', S.open ? 0 : S.loop]));
  } else if (what === 'zoom') {
    const S = await open(9), P = rest.join(' ').split(/[ ,]+/).map(Number), L = []; for (let i = 0; i + 2 < P.length; i += 3) L.push(P.slice(i, i + 3));
    save(await p.evaluate(([L, add, cols]) => { const cv = document.getElementById('c'), n = 560, c = Math.min(cols, L.length), s = document.createElement('canvas'), g = s.getContext('2d'); s.width = n * c; s.height = Math.ceil(L.length / c) * n; const at = window.__suit.c.film?.at ?? [16, 27], high = window.__suit.c.film?.high ?? 480; L.forEach(([t, x, y], i) => { window.__at(t + add); g.drawImage(cv, (x - at[0] + high / 2) * 9 - n / 2, (y - at[1] + high / 2) * 9 - n / 2, n, n, (i % c) * n, Math.floor(i / c) * n, n, n); }); return s.toDataURL('image/jpeg', 0.93); }, [L, S.open ? 0 : S.loop, +(opt.cols ?? 4)]));
  } else if (what === 'check') {
    await open(1);
    const r = await p.evaluate(() => {
      window.__at(0); const cv = document.getElementById('c'), { mover, frame: F, drawing } = window.__suit, { open, loop } = mover, end = open + loop, B = drawing.bones, say = [], g = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); g.canvas.width = cv.width; g.canvas.height = cv.height;
      const shot = (t) => { window.__at(t); g.drawImage(cv, 0, 0); return g.getImageData(0, 0, cv.width, cv.height).data; }, diff = (a, b) => { let s = 0; for (let i = 0; i < a.length; i += 4) s += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); return s / (a.length * 0.75); };
      // the loop: the step over its end is no bigger than the steps beside it; its second and third rounds are the same
      const s = [-3, -2, -1, 0, 1, 2, 3].map((i) => shot(end + loop + i / 60)), steps = s.slice(1).map((q, i) => +diff(q, s[i]).toFixed(2)); say.push(`steps round the loop's end ${steps.join(' ')}`); if (Math.max(steps[2], steps[3]) > 2 * Math.max(0.12, steps[0], steps[1], steps[4], steps[5])) say.push('FAIL the loop jumps');
      const a = [0.05, 0.3, 1].map((q) => shot(open + loop + q)), b = [0.05, 0.3, 1].map((q) => shot(open + loop * 2 + q)), again = Math.max(...a.map((q, i) => diff(q, b[i]))); say.push(`two rounds differ by ${again.toFixed(2)}`); if (again > 0.6) say.push('FAIL a round is not like the next');
      // through the whole scene: how long each arm is, where the hands are, what touches the frame
      const len = [[], []], lap = [0, 0], groin = [], by = [], cut = [], fast = []; let last; const [r0, g0, b0] = shot(0);
      for (let t = 0; t < end; t += 1 / 30) {
        const M = mover.to(t + (open ? 0 : loop)), pel = M.bones[0], L = (n) => M.lines[`arm${n}`]; for (const n of [0, 1]) { const [s, e, w] = L(n), l = Math.hypot(e[0] - s[0], e[1] - s[1]) + Math.hypot(w[0] - e[0], w[1] - e[1]); len[n].push(l / (mover.rest[`u${n}`] + mover.rest[`f${n}`])); 
          // (the middle of the hand and its fingertips, as it is drawn, seen from his own hips: in front of his lap? a hand
          // that only passes there is something to look at, one that stays there is never allowed)
          const [, E, V] = F.arms[n], o = F.pose.arms[n], a = o.hand === 'hip' && o.ang !== undefined ? o.ang : Math.atan2(V[1] - E[1], V[0] - E[0]), H = M.bones[B.indexOf(`hand${n}`)], c = Math.cos(a), s1 = Math.sin(a), k = F.k, seen = (l) => { const x = w[0] + (H[0] * c + H[1] * s1) * l * k - pel[9], y = w[1] + (H[3] * c + H[4] * s1) * l * k - pel[10]; return [(pel[0] * x + pel[3] * y) / k, (pel[1] * x + pel[4] * y) / k]; }, low = ([x, y], wide, from) => Math.abs(x) < wide && y > from && y < 55;
          // (a hand that rests behind his back, still there, is behind him: nobody sees it)
          const back = o.h[2] < -40 && Math.hypot(w[0] - pel[9] - V[0] + F.pelvis[0], w[1] - pel[10] - V[1] + F.pelvis[1]) < 14 * k;
          if (!back && M.p[`hand${n}`] !== -1 && (low(seen(15), 34, -26) || low(seen(28), 34, -14))) { lap[n]++; if (lap[n] === 4) groin.push(`${(t - 0.1).toFixed(2)}`); else if (lap[n] === 1) by.push(t.toFixed(2)); } else lap[n] = 0; }
        const hd = M.bones[B.indexOf('head')]; if (last && Math.hypot(hd[9] - last[0], hd[10] - last[1]) > 26) fast.push(t.toFixed(2)); last = [hd[9], hd[10]];
        const d = shot(t + (open ? 0 : loop)), W = cv.width, H = cv.height, off = (x, y) => { const i = (y * W + x) * 4; return Math.abs(d[i] - r0) + Math.abs(d[i + 1] - g0) + Math.abs(d[i + 2] - b0) > 24; };
        let edge = 0; for (let x = 0; x < W; x++) edge += off(x, 0) + off(x, H - 1); for (let y = 0; y < H; y++) edge += off(0, y) + off(W - 1, y); if (edge > 2) cut.push(t.toFixed(2));
      }
      for (const n of [0, 1]) { const lo = Math.min(...len[n]), hi = Math.max(...len[n]); say.push(`arm ${n} from ${lo.toFixed(2)} to ${hi.toFixed(2)} of its length`); if (lo < 0.72 || hi > 1.2) say.push(`LOOK arm ${n}: foreshortened or stretched a lot`); }
      // (an angle is only a number to a beat: from 190 to -170 the arm goes all the way round, though it is only 0 degrees away)
      const was = { ...mover.scene.base }, far = []; for (const b of [...mover.scene.beats].sort((x, y) => x.at - y.at)) for (const n of ['a0', 'b0', 'a1', 'b1']) if (n in b.to) { const d = b.to[n] - was[n]; if (Math.abs(d) > 180) far.push(`${n} at ${b.at.toFixed(2)}: ${Math.round(was[n])} to ${Math.round(b.to[n])} (${Math.round(b.to[n] - 360 * Math.round(d / 360))} is the short way)`); was[n] = b.to[n]; }
      if (far.length) say.push(`LOOK an arm goes the long way round, ${far.slice(0, 8).join('; ')}`);
      if (groin.length) say.push(`FAIL a hand stays in front of the lap from ${groin.slice(0, 12).join(' ')}`); if (by.length > groin.length) say.push(`LOOK a hand passes in front of the lap at ${by.slice(0, 12).join(' ')}`); if (cut.length) say.push(`LOOK it touches the frame at ${cut.slice(0, 12).join(' ')}`); if (fast.length) say.push(`LOOK the head goes over 26 units in a 30th at ${fast.slice(0, 12).join(' ')}`);
      if (drawing.cut?.length) say.push(`FAIL cut by the sheet they are measured on, give them a box: ${drawing.cut.join(' ')}`); const c = window.__time(300); say.push(JSON.stringify(c)); if (c.points / 2 > 9000) say.push('LOOK many points: coarser grids where nothing bends'); if (c.megapixels > 9) say.push('LOOK large pictures'); return say;
    });
    console.log(r.join('\n')); if (r.some((l) => l.startsWith('FAIL'))) bad = true;
  } else if (what === 'film') {
    const size = +(opt.size ?? 1080), first = await open(1), high = await p.evaluate(() => window.__suit.c.film?.high ?? 480), S = await open(size / (box ? box[0] : high)), dir = mkdtempSync(join(tmpdir(), 'costume-')), n = Math.round((S.open + S.loop * 2) * 60), from = S.open ? 0 : first.loop;
    try {
      for (let i = 0; i < n; i += 30) { const F = await p.evaluate(([i, m, from]) => Array.from({ length: m }, (_, j) => { window.__at(from + (i + j) / 60); return document.getElementById('c').toDataURL('image/jpeg', 0.94); }), [i, Math.min(30, n - i), from]); F.forEach((d, j) => writeFileSync(join(dir, `${String(i + j).padStart(5, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64'))); }
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '60', '-i', join(dir, '%05d.jpg'), '-vf', 'setsar=1,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-movflags', '+faststart', out]); console.log(`${out}: ${(n / 60).toFixed(1)} s`);
    } finally { rmSync(dir, { recursive: true }); }
  } else throw new Error('sheet, look, zoom, check or film');
} finally { await br.close(); }
process.exit(bad ? 1 : 0);
