// Looks at a costume (docs/costume-recipe.md). The dev server runs: npx vite --port 5199
//   node scripts/costume.mjs sheet ID OUT.jpg [t1,t2,…]   frames side by side (without times: 24 through its scene)
//   node scripts/costume.mjs look  ID OUT.jpg [t1,t2,…]   the same moments large, in plain black, and as small as a badge
//   node scripts/costume.mjs pose  ID OUT.jpg POSES.json   poses by themselves, before there is a scene: [{ "body": {"px": -20}, "hands": [{"at": [-90, 40]}], "t": 3 }, …] (kit/real.ts)
//   node scripts/costume.mjs zoom  ID OUT.jpg t x,y[,t x,y…]   9 times larger round places of the picture
//   node scripts/costume.mjs check ID                     what can be counted: the loop, the arms, the hands, the edges, the cost
//   node scripts/costume.mjs joints ID [from-to]          a body on real bones (kit/body3.ts): what fails first, then what was counted; with a span of seconds: where his joints are in each drawing of it
//   node scripts/costume.mjs points ID                    what a body on real bones is heaviest in (the four numbers: which lump, how many solids' hulls, points round each, points in all)
//   node scripts/costume.mjs measure ID [ID…]            how much of him moves, beside what was measured on official clips (docs/costume-recipe.md, 13)
//   node scripts/costume.mjs film  ID OUT.mp4             1080 x 1080, 60 fps: its opening, then what goes round twice (files may be changed while it runs)
//   node scripts/costume.mjs frames OUT.jpg A.mp4 t1,t2,… [B.mp4 t1,t2,…]   moments out of finished films, one under the other: ours over an official clip's
// options: --k=2 (pixels a unit), --cols=6, --box=w,h,x,y (units; x,y: where 0,0 lies in it), --q=hide=floor&who=boy, --size=480, --bare=1 (no times on the pictures)
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const words = process.argv.slice(2), opt = Object.fromEntries(words.filter((w) => w.startsWith('--')).map((w) => { const [k, ...v] = w.slice(2).split('='); return [k, v.join('=')]; })), [what, id, out, ...rest] = words.filter((w) => !w.startsWith('--'));
// (a film's moments need no costume)
if (what === 'frames') { frames(id, [out, ...rest]); process.exit(0); }
const host = process.env.BENCH ?? 'http://127.0.0.1:5199', box = opt.box?.split(',').map(Number);
const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] }), p = await br.newPage(); let bad = false, stop; const broken = new Promise((_, no) => { stop = no; }); broken.catch(() => {});
p.on('pageerror', (e) => { bad = true; console.log('ERROR', e.message, (e.stack ?? '').split('\n').slice(1, 4).join(' | ')); stop(new Error('stopped')); });
// (the dev server cannot reload the page in the middle of a film because a file was saved)
await p.routeWebSocket(/./, () => {});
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
    save(await p.evaluate(([T, cols, look, add, bare]) => {
      const cv = document.getElementById('c'), c = Math.min(cols, T.length), s = document.createElement('canvas'), g = s.getContext('2d'); window.__at(T[0] + add); const w = cv.width, h = cv.height, row = look ? h * 1.62 : h; s.width = w * c; s.height = Math.ceil(T.length / c) * row; g.fillStyle = '#fff'; g.fillRect(0, 0, s.width, s.height);
      T.forEach((t, i) => {
        window.__at(t + add); const x = (i % c) * w, y = Math.floor(i / c) * row; g.drawImage(cv, x, y); g.fillStyle = '#0008'; g.font = '16px sans-serif'; if (!bare) g.fillText(String(t), x + 6, y + 18); if (!look) return;
        // (its outline: all that is not the paper; then both at 48 pixels)
        const b = document.createElement('canvas'); b.width = w; b.height = h; const q = b.getContext('2d'); q.drawImage(cv, 0, 0); const d = q.getImageData(0, 0, w, h), a = d.data, [r0, g0, b0] = [a[0], a[1], a[2]];
        for (let j = 0; j < a.length; j += 4) { const near = Math.abs(a[j] - r0) + Math.abs(a[j + 1] - g0) + Math.abs(a[j + 2] - b0) < 12, floor = j / 4 / w > h * 0.5 && Math.abs(a[j] / r0 - a[j + 1] / g0) < 0.03 && Math.abs(a[j + 2] / b0 - a[j + 1] / g0) < 0.05; a[j] = a[j + 1] = a[j + 2] = near || floor ? 255 : 0; }
        q.putImageData(d, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(b, x, y + h, h * 0.6, h * 0.6); g.drawImage(cv, x + w * 0.66, y + h + 10, 48, 48); g.drawImage(b, x + w * 0.66, y + h + 70, 48, 48); g.drawImage(cv, x + w * 0.66, y + h + 130, 96, 96);
      });
      return s.toDataURL('image/jpeg', 0.92);
    }, [T, +(opt.cols ?? 6), what === 'look', S.open ? 0 : S.loop, !!opt.bare]));
  } else if (what === 'pose') {
    await open(+(opt.k ?? 1)); const L = JSON.parse(readFileSync(rest[0], 'utf8'));
    save(await p.evaluate(([L, cols]) => { window.__poses(L, Math.min(cols, L.length)); return document.getElementById('c').toDataURL('image/jpeg', 0.92); }, [L, +(opt.cols ?? 6)]));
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
      const len = [[], []], lap = [0, 0], groin = [], by = [], cut = [], fast = [], tips = []; let last, still = 0, was0; const [r0, g0, b0] = shot(0);
      for (let t = 0; t < end; t += 1 / 30) {
        const M = mover.to(t + (open ? 0 : loop)), pel = M.bones[0], L = (n) => M.lines[`arm${n}`]; if (window.__suit.c.real) for (const n of [0, 1]) {
          // (a body on real bones says itself where its hands are: before his hips in the picture too, not swung out ahead of him as he goes by)
          const q = window.__suit.c.real.joints.places, d = (v) => v.map((x, i) => x - q.pelvis[i]), ax = q.hip1.map((x, i) => x - q.hip0[i]), al = Math.hypot(ax[0], ax[2]), into = ([x, y, z]) => Math.abs(x) < 34 && Math.abs((x * ax[0] + z * ax[2]) / al) < 25 && (z * ax[0] - x * ax[2]) / al > 4 && y > -22 && y < 50;
          if (into(d(q[`palm${n}`])) || into(d(q[`tip${n}`]))) { lap[n]++; if (lap[n] === 4) groin.push(`${(t - 0.1).toFixed(2)}`); else if (lap[n] === 1) by.push(t.toFixed(2)); } else lap[n] = 0;
        } else for (const n of [0, 1]) { const [s, e, w] = L(n), l = Math.hypot(e[0] - s[0], e[1] - s[1]) + Math.hypot(w[0] - e[0], w[1] - e[1]); len[n].push(l / (mover.rest[`u${n}`] + mover.rest[`f${n}`])); 
          // (the middle of the hand and its fingertips, as it is drawn, seen from his own hips: in front of his lap? a hand
          // that only passes there is something to look at, one that stays there is never allowed)
          const [, E, V] = F.arms[n], o = F.pose.arms[n], a = o.hand === 'hip' && o.ang !== undefined ? o.ang : Math.atan2(V[1] - E[1], V[0] - E[0]), H = M.bones[B.indexOf(`hand${n}`)], c = Math.cos(a), s1 = Math.sin(a), k = F.k, seen = (l) => { const x = w[0] + (H[0] * c + H[1] * s1) * l * k - pel[9], y = w[1] + (H[3] * c + H[4] * s1) * l * k - pel[10]; return [(pel[0] * x + pel[3] * y) / k, (pel[1] * x + pel[4] * y) / k]; }, low = ([x, y], wide, from) => Math.abs(x) < wide && y > from && y < 55;
          // (a hand that rests behind his back, still there, is behind him: nobody sees it)
          const back = o.h[2] < -40 && Math.hypot(w[0] - pel[9] - V[0] + F.pelvis[0], w[1] - pel[10] - V[1] + F.pelvis[1]) < 14 * k;
          if (!back && M.p[`hand${n}`] !== -1 && (low(seen(15), 34, -26) || low(seen(28), 34, -14))) { lap[n]++; if (lap[n] === 4) groin.push(`${(t - 0.1).toFixed(2)}`); else if (lap[n] === 1) by.push(t.toFixed(2)); } else lap[n] = 0; }
        const hd = M.bones[B.indexOf('head')]; if (last && Math.hypot(hd[9] - last[0], hd[10] - last[1]) > 26) fast.push(t.toFixed(2)); last = [hd[9], hd[10]];
        // (his weight, most of it in that great head and his chest, over a foot that stands: held away from both of them he would fall)
        { const at = (b) => { const m = M.bones[B.indexOf(b)]; return [m[9], m[10]]; }, x = at('head')[0] * 0.34 + at('chest')[0] * 0.38 + at('pelvis')[0] * 0.28, stands = [0, 1].filter((i) => at(`foot${i}`)[1] > F.toe[i][1] - 5).flatMap((i) => [at(`foot${i}`)[0], M.bones[B.indexOf(`cuff${i}`)][9]]), sits = at('pelvis')[1] > F.ground - 42 * F.k, out = stands.length && !sits ? Math.max(Math.min(...stands) - 13 - x, x - Math.max(...stands) - 13) : 0; still = was0 && Math.abs(x - was0[0]) < 1.2 && out > 5 * F.k ? still + 1 : 0; was0 = [x]; if (still === 7) tips.push(`${(t - 0.2).toFixed(2)} by ${Math.round(out)}`); }
        const d = shot(t + (open ? 0 : loop)), W = cv.width, H = cv.height, off = (x, y) => { const i = (y * W + x) * 4; return Math.abs(d[i] - r0) + Math.abs(d[i + 1] - g0) + Math.abs(d[i + 2] - b0) > 24; };
        let edge = 0; for (let x = 0; x < W; x++) edge += off(x, 0) + off(x, H - 1); for (let y = 0; y < H; y++) edge += off(0, y) + off(W - 1, y); if (edge > 2) cut.push(t.toFixed(2));
      }
      if (!window.__suit.c.real) for (const n of [0, 1]) { const lo = Math.min(...len[n]), hi = Math.max(...len[n]); say.push(`arm ${n} from ${lo.toFixed(2)} to ${hi.toFixed(2)} of its length`); if (lo < 0.72 || hi > 1.2) say.push(`LOOK arm ${n}: foreshortened or stretched a lot at ${len[n].map((q, i) => (q < 0.72 || q > 1.2 ? (i / 30).toFixed(1) : '')).filter((q, i, A) => q && A.indexOf(q) === i).join(' ')}`); }
      // (an angle is only a number to a beat: from 190 to -170 the arm goes all the way round, though it is only 0 degrees away)
      const was = { ...mover.scene.base }, far = []; for (const b of [...mover.scene.beats].sort((x, y) => x.at - y.at)) for (const n of ['a0', 'b0', 'a1', 'b1']) if (n in b.to) { const d = b.to[n] - was[n]; if (Math.abs(d) > 180) far.push(`${n} at ${b.at.toFixed(2)}: ${Math.round(was[n])} to ${Math.round(b.to[n])} (${Math.round(b.to[n] - 360 * Math.round(d / 360))} is the short way)`); was[n] = b.to[n]; }
      if (tips.length) say.push(`LOOK his weight is held beside his feet at ${tips.slice(0, 10).join(', ')}`);
      if (far.length) say.push(`LOOK an arm goes the long way round, ${far.slice(0, 8).join('; ')}`);
      if (groin.length) say.push(`FAIL a hand stays in front of the lap from ${groin.slice(0, 12).join(' ')}`); if (by.length > groin.length) say.push(`LOOK a hand passes in front of the lap at ${by.slice(0, 12).join(' ')}`); if (cut.length) say.push(`LOOK it touches the frame at ${cut.slice(0, 12).join(' ')}`); if (fast.length) say.push(`LOOK the head goes over 26 units in a 30th at ${fast.slice(0, 12).join(' ')}`);
      if (drawing.cut?.length) say.push(`FAIL cut by the sheet they are measured on, give them a box: ${drawing.cut.join(' ')}`); const c = window.__time(300); say.push(JSON.stringify(c)); if (c.points / 2 > 9000) say.push('LOOK many points: coarser grids where nothing bends'); if (c.megapixels > 9) say.push('LOOK large pictures'); return say;
    });
    console.log(r.join('\n')); if (r.some((l) => l.startsWith('FAIL'))) bad = true;
  } else if (what === 'joints') {
    await open(1);
    const span = out && /^[\d.]+-[\d.]+$/.test(out) ? out.split('-').map(Number) : null, r = await p.evaluate(([all, span]) => {
      const xyz = (q) => q.map((x) => Math.round(x)).join(','), { mover, c } = window.__suit, { open, loop } = mover, B = c.real, L = window.__limits, FPS = 60, n = Math.round((open + loop) * FPS), J = [], say = [], fail = (s) => say.push(`FAIL ${s}`), steps = B.plan.steps, slips = (s, i) => steps.some((q) => q.i === s && q.slide && i / FPS > q.up - 0.03 && i / FPS < q.down + 0.03), onHeel = (s, i) => { const last = steps.filter((q) => q.i === s && q.down <= i / FPS + 0.02).pop(); return ((last ? last.keep : B.plan.keep?.[s]) ?? 0) < 0; }, at = (i) => (i / FPS).toFixed(2), sub = (a, b) => a.map((q, k) => q - b[k]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], size = (a) => Math.hypot(...a);
      if (!B) return ['FAIL it has no body on real bones (Costume.real)'];
      for (let i = 0; i <= n; i++) { mover.to(i / FPS + (open ? 0 : loop)); J.push(B.joints); }
      if (span) return J.flatMap((j, i) => (i < span[0] * FPS - 0.01 || i > span[1] * FPS + 0.01 ? [] : [`${(i / FPS).toFixed(3)} hips ${xyz(j.places.pelvis)}${[0, 1].map((s) => ` | ${s ? 'left' : 'right'}: shoulder ${xyz(j.places[`shoulder${s}`])} elbow ${xyz(j.places[`elbow${s}`])} palm ${xyz(j.places[`palm${s}`])} knee ${xyz(j.places[`knee${s}`])} ankle ${xyz(j.places[`ankle${s}`])} hip/knee/ankle bent ${xyz([j.side[s].hip, j.side[s].knee, j.side[s].ankle])} on its ${j.side[s].foot}`).join('')}`]));
      // (every moment something is too much: drawings less than six apart are one of them, told by its worst)
      const spells = (bad) => { const S = []; bad.forEach(([i, v]) => { const l = S[S.length - 1]; if (l && i - l.end < 6) { l.end = i; if (v > l.v) Object.assign(l, { i, v }); } else S.push({ i, v, end: i }); }); return S; };
      const over = (name, get, [lo, hi], slack = 1.5) => { const q = J.map((j) => get(j)), bad = spells(q.flatMap((x, i) => (x > lo - slack && x < hi + slack ? [] : [[i, Math.max(lo - x, x - hi)]]))); say.push(`${name} ${Math.min(...q).toFixed(0)} to ${Math.max(...q).toFixed(0)} (may ${lo} to ${hi})`); if (bad.length) fail(`${name} goes past ${lo} to ${hi}: ${bad.map((l) => `${q[l.i].toFixed(0)} at ${at(l.i)}`).join(', ')}`); };
      for (const s of [0, 1]) {
        const of = (k) => (j) => j.side[s][k], P = (k) => J.map((j) => j.places[`${k}${s}`]);
        for (const [k, lim] of [['raise', L.raise], ['elbow', L.elbow], ['roll', L.roll], ['wrist', L.wrist], ['tilt', L.side], ['hip', L.hip], ['knee', L.knee], ['ankle', L.ankle], ['toes', L.toes]]) over(`${k}${s}`, of(k), lim);
        // the bones keep their length; the knee is before the line from hip to ankle, the elbow never bends the other way
        // (a hitch: a jump in how fast a place speeds up, from one sixtieth to the next; the eye sees it as a jerk though no still shows it)
        for (const [k, most] of [['hip', 4], ['shoulder', 5], ['elbow', 9], ['palm', 16], ['knee', 14], ['ankle', 9]]) { const q = P(k), jerk = q.map((x, i) => (i < 3 ? 0 : size([0, 1, 2].map((c) => x[c] - 3 * q[i - 1][c] + 3 * q[i - 2][c] - q[i - 3][c])))), worst = Math.max(...jerk), bad = spells(jerk.flatMap((v, i) => (v > most ? [[i - 1, v]] : []))); say.push(`${k}${s} worst jerk ${worst.toFixed(1)} at ${at(jerk.indexOf(worst) - 1)} (may ${most})`); if (bad.length) fail(`${k}${s} jerks (may ${most}): ${bad.map((l) => `${l.v.toFixed(1)} at ${at(l.i)}`).join(', ')}`); }
        for (const [a, b] of [['shoulder', 'elbow'], ['elbow', 'wrist'], ['hip', 'knee'], ['knee', 'ankle']]) { const l = P(a).map((q, i) => size(sub(q, P(b)[i]))), d = Math.max(...l) - Math.min(...l); if (d > (a === 'hip' || a === 'knee' ? 1.2 : 0.4)) fail(`from ${a}${s} to ${b}${s} its length changes by ${d.toFixed(1)}`); }
        { const H = P('hip'), K = P('knee'), A = P('ankle'), bad = J.findIndex((j, i) => { if (j.side[s].free) return false; const f = (j.yaw[s] * Math.PI) / 180, m = sub(K[i], H[i].map((q, k) => (q + A[i][k]) / 2)); return dot(m, [Math.sin(f), 0, Math.cos(f)]) < -1.5; }); if (bad >= 0) fail(`knee${s} bends backwards at ${at(bad)}`); }
        // a foot on the floor stays where it is; it comes down heel first when he walks, on its ball from a jump, and leaves from its toes
        // (a foot that rides on something that moves is held against that; one that slips on purpose, or stood on its heel, is let be)
        let slide = 0, slid = 0, seq = [], runs = [];
        for (let i = 0; i <= n; i++) {
          const f = J[i].side[s], w = i && J[i - 1].side[s]; if (!seq.length || seq[seq.length - 1][0] !== f.foot) seq.push([f.foot, i]);
          if (w && f.foot !== 'air' && w.foot !== 'air' && !f.free && !slips(s, i)) { if (f.mark !== undefined || w.mark !== undefined) { const d = Math.abs((f.mark ?? w.mark) - (w.mark ?? f.mark)); if (d > slide) { slide = d; slid = i; } continue; } const k = f.foot === 'heel' || w.foot === 'heel' ? 'heel' : 'sole', v = sub(f[k], w[k]), d = Math.hypot(v[0], v[2]); if (d > slide) { slide = d; slid = i; } }
        }
        say.push(`foot${s} slides at most ${slide.toFixed(2)} a drawing; ${seq.map(([k, i]) => `${k} ${at(i)}`).join(', ')}`); if (slide > 0.6) fail(`foot${s} slides ${slide.toFixed(2)} at ${at(slid)}`);
        seq.forEach(([k, i], q) => { if (k !== 'air' || !q || q === seq.length - 1 || [i - 4, i, i + 4, seq[q + 1][1] - 2].some((d) => J[Math.max(0, Math.min(n, d))].side[s].free)) return; const before = seq[q - 1][0], next = seq[q + 1][0], jump = J[Math.min(n, i + 2)].side[1 - s].foot === 'air' && J[Math.min(n, i + 6)].side[1 - s].foot === 'air'; runs.push(jump); if (before !== 'ball' && !(before === 'heel' && onHeel(s, i))) fail(`foot${s} leaves the floor at ${at(i)} from its ${before}, not its toes`); if (jump ? next !== 'ball' : next === 'ball' && J[seq[q + 1][1]].side[s].mark === undefined && !steps.some((z) => z.i === s && z.roll > 0 && Math.abs(z.down * FPS - seq[q + 1][1]) < 4)) fail(`foot${s} comes down at ${at(seq[q + 1][1])} on its ${next}`); });
        if (Math.max(...J.map(of('stretch'))) > 1.003) fail(`leg${s} is stretched ${Math.max(...J.map(of('stretch'))).toFixed(3)} at ${at(J.findIndex((j) => j.side[s].stretch > 1.003))}`);
        // the order: when each joint of the arm moves, the next one starts after it (its half-way moment), and the hand goes on a little when the arm has stopped
        const speed = (g) => J.map((j, i) => (i ? Math.abs(g(j) - g(J[i - 1])) * FPS : 0)), wide = (q, i) => (q[i - 1] ?? 0) + q[i] * 2 + (q[i + 1] ?? 0), up = J.map((j, i) => { const d = (q) => { const v = sub(q.places[`elbow${s}`], q.places[`shoulder${s}`]), l = size(v); return v.map((x) => x / l); }; return i ? (Math.acos(Math.min(1, dot(d(j), d(J[i - 1])))) * 180) / Math.PI * FPS : 0; }), V = { shoulder: up, elbow: speed(of('elbow')), wrist: speed(of('wrist')), fingers: speed((j) => (j.side[s].fingers[1] + j.side[s].fingers[3]) * 45) };
        const moves = []; for (let i = 2; i < n - 20; i++) if (up[i] > 140 && up[i - 1] <= 140 && !(moves.length && i - moves[moves.length - 1] < 14)) moves.push(i);
        // (each part's way in space: when it has done three quarters of its turn)
        const way = (a, b) => J.map((j) => { const v = sub(j.places[`${b}${s}`], j.places[`${a}${s}`]), l = size(v); return v.map((x) => x / l); }), W = [way('shoulder', 'elbow'), way('elbow', 'wrist'), way('wrist', 'palm')], turn = (a, b) => (Math.acos(Math.max(-1, Math.min(1, dot(a, b)))) * 180) / Math.PI, there = (q, i, e) => { const all = turn(q[i], q[e]); if (all < 25) return null; let k = i; while (k < e && turn(q[k], q[e]) > all * 0.25) k++; return k; };
        const peak = (q, a, b) => { let m = a; for (let i = a; i < b; i++) if (wide(q, i) > wide(q, m)) m = i; return q[m] > 60 ? m : null; }, late = moves.map((i, m) => { const e = Math.min(n, i + 24, (moves[m + 1] ?? n) - 1), [a, f, h] = W.map((q) => there(q, Math.max(0, i - 3), e)), g = peak(V.fingers, i, e), ms = (x, y) => (x === null || y === null ? null : ((x - y) * 1000) / FPS); return [ms(f, a), ms(h, f), ms(g, a)]; }), mid = (k) => { const q = late.map((l) => l[k]).filter((x) => x !== null).sort((a, b) => a - b); return q.length ? q[q.length >> 1] : null; };
        say.push(`arm${s}: ${moves.length} moves; the forearm is there ${mid(0)?.toFixed(0)} ms after the upper arm, the hand ${mid(1)?.toFixed(0)} ms after the forearm, the fingers ${mid(2)?.toFixed(0)} ms after the upper arm`); if (all) say.push(moves.map((i, k) => `${at(i)}: ${late[k].map((x) => x?.toFixed(0) ?? '-').join('/')}`).join('  '));
        if (moves.length > 2 && (mid(1) ?? 99) < 15) fail(`hand${s} moves together with its arm: no delay at the wrist`);
        const fast = ['elbow', 'wrist'].map((k) => [k, Math.max(...V[k])]); say.push(`fastest ${fast.map(([k, v]) => `${k}${s} ${v.toFixed(0)}`).join(', ')} degrees a second`); for (const [k, v] of fast) if (v > 2600) fail(`${k}${s} jumps (${v.toFixed(0)} degrees a second at ${at(V[k].indexOf(v))})`);
      }
      // his weight: over what he stands on when he stands still (not as he throws himself off the floor or meets it again); in the air it falls as things fall
      { const off = []; for (let i = 6; i <= n; i++) { const j = J[i], w = J[i - 6], x = j.places.head[0] * 0.3 + j.places.chest[0] * 0.38 + j.places.pelvis[0] * 0.32, x0 = w.places.pelvis[0], F = [0, 1].flatMap((s) => [...(j.side[s].foot === 'air' ? [] : [j.side[s].sole[0], j.side[s].heel[0]]), ...(j.side[s].held ? [j.places[`palm${s}`][0]] : [])]), lies = Math.abs(j.places.chest[1] - j.places.pelvis[1]) < Math.abs(j.places.chest[0] - j.places.pelvis[0]); if (!J.slice(Math.max(0, i - 4), i + 5).some((q) => q.side.every((z) => z.foot === 'air')) && Math.abs(j.places.pelvis[0] - x0) < 1.2 && F.length && !lies && (x < Math.min(...F) - 7 || x > Math.max(...F) + 7)) off.push(i); } if (off.length > 6) fail(`his weight is beside his feet at ${at(off[0])} (${off.length} drawings)`); }
      { const air = J.map((j) => j.side.every((q) => q.foot === 'air' && !q.free)); let a = -1; for (let i = 1; i <= n; i++) { if (air[i] && !air[i - 1]) a = i; if (!air[i] && air[i - 1] && a > 0 && i - a > 6) { const y = J.slice(a + 1, i - 1).map((j) => j.places.pelvis[1]), g = y.slice(2).map((q, k) => q - 2 * y[k + 1] + y[k]), lo = Math.min(...g), hi = Math.max(...g); say.push(`in the air ${((i - a) / FPS).toFixed(2)} s, ${(Math.max(...y) - Math.min(...y)).toFixed(0)} high; pulled down evenly ${lo.toFixed(2)} to ${hi.toFixed(2)}`); if (lo < 0.2 || hi > 2.2 * Math.max(0.2, lo)) fail(`he hangs in the air at ${at(a)}`); } } }
      return say;
    }, [!!opt.all, span]);
    const failed = r.filter((l) => l.startsWith('FAIL')); if (!span) console.log(failed.length ? `${failed.length} FAIL` : 'nothing fails'); console.log([...failed, ...r.filter((l) => !l.startsWith('FAIL'))].join('\n')); if (failed.length) bad = true;
  } else if (what === 'points') {
    await open(1);
    console.log((await p.evaluate(() => { const { drawing } = window.__suit, names = drawing.bones; return drawing.parts.flatMap((f) => { if (f.kind !== 'form') return []; const L = f.lumps.map((l, i) => ({ i, bone: names[f.solids[l.hulls[0].of[0]].on[0][0]], hulls: l.hulls.length, n: Math.max(...l.hulls.map((h) => h.n ?? l.n ?? 30)), all: 3 * l.hulls.reduce((s, h) => s + (h.mark || l.line ? 1 : 4) * ((h.n ?? l.n ?? 30) + 5), 0) })); return [`${f.name}: ${L.reduce((s, l) => s + l.all, 0)}`, ...L.sort((a, b) => b.all - a.all).slice(0, 14).map((l) => `  lump ${l.i} on ${l.bone}: ${l.hulls} hulls, ${l.n} round, ${l.all}`)]; }); })).join('\n'));
  } else if (what === 'measure') {
    const rows = [], ids = [id, out, ...rest].filter(Boolean);
    for (const c of ids) {
      await p.goto(`${host}/bench/rig.html?c=${c}&k=1`); await Promise.race([p.waitForFunction(() => window.__ready, null, { timeout: 120000 }), broken]);
      rows.push(await p.evaluate(() => {
        const { mover, frame: F, drawing, c } = window.__suit, B = drawing.bones, { open, loop } = mover, high = F.ground + 52, FPS = 24, P = [], from = open ? 0 : loop, n = Math.round((open + loop) * FPS), tips = B.map((b, i) => [b, i]).filter(([b]) => b.includes('.') && !/^leg[01]\./.test(b)).map(([b, i]) => [b.split('.')[0], i]), last = [...new Map(tips).values()];
        const xy = (M, i) => [M.bones[i][9] / high, M.bones[i][10] / high], far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), mid = (L) => { const q = [...L].sort((a, b) => a - b); return q.length ? q[q.length >> 1] : 0; };
        for (let i = 0; i <= n; i++) { const M = mover.to(from + i / FPS), a = (k) => xy(M, B.indexOf(k)); P.push({ hip: a('pelvis'), body: ['pelvis', 'chest', 'head', 'hand0', 'hand1', 'foot0', 'foot1'].map(a), feet: [a('foot0'), a('foot1')], tips: last.map((j) => xy(M, j)), face: c.play.mood.reduce((v, [t, m]) => (i / FPS >= t ? m : v), c.play.mood[c.play.mood.length - 1][1]) }); }
        // (a pose is being changed while any joint goes over 0.8 % of his height in a drawing; two changes with less than 3 drawings between are one)
        const quick = P.map((q, i) => (i ? Math.max(...q.body.map((b, j) => far(b, P[i - 1].body[j]))) : 0) > 0.008), S = []; quick.forEach((q, i) => { if (!q) return; const l = S[S.length - 1]; if (l && i - l[1] <= 3) l[1] = i; else S.push([i - 1, i]); });
        const moves = S.filter(([a, b]) => Math.max(...P[b].body.map((q, j) => far(q, P[a].body[j]))) > 0.02 || b - a > 5), gaps = moves.slice(1).map(([a], i) => (a - moves[i][1]) / FPS), size = (t) => (t * 100).toFixed(0), path = (a, b, f) => { let m = 0; for (let i = a; i <= b; i++) m = Math.max(m, far(f(P[i]), f(P[a]))); return m; };
        const hips = moves.map(([a, b]) => path(a, b, (q) => q.hip)), stepped = moves.filter(([a, b]) => [0, 1].some((f) => far(P[a].feet[f], P[b].feet[f]) > 0.03)).length, lifts = moves.filter(([a, b]) => [0, 1].some((f) => { let up = 0; for (let i = a; i <= b; i++) up = Math.max(up, Math.min(P[a].feet[f][1], P[b].feet[f][1]) - P[i].feet[f][1]); return up > 0.03; })).length;
        // (his feet to the top of his head, against how he stands; not while he still comes out of something)
        const tallOf = (q) => (q.feet[0][1] + q.feet[1][1]) / 2 - q.body[2][1] + 0.2, tall = P.slice(Math.round(open * FPS)).map((q) => tallOf(q) / tallOf(P[P.length - 1])), faces = new Set(P.map((q) => q.face)).size, fresh = moves.filter(([a, b]) => P[Math.max(0, a - 4)].face !== P[Math.min(P.length - 1, b + 2)].face).length;
        const after = moves.map(([, b], k) => { const stop = moves[k + 1]?.[0] ?? P.length - 1; let e = b; for (let i = b + 1; i < stop; i++) if (P[i].tips.some((t, j) => far(t, P[i - 1].tips[j]) > 0.004)) e = i; return (e - b) / FPS; });
        // (the outlines of the poses he holds, his hips laid on one another: how much of two of them is the same)
        const cv = document.getElementById('c'), g = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), W = (g.canvas.width = cv.width >> 1), H = (g.canvas.height = cv.height >> 1);
        const mask = (i) => { window.__at(from + i / FPS); g.drawImage(cv, 0, 0, W, H); const d = g.getImageData(0, 0, W, H).data, m = new Uint8Array(W * H), dx = Math.round((P[i].hip[0] * high - F.pelvis[0]) * 0.5); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const j = (y * W + x) * 4, q = x - dx; if (q >= 0 && q < W && Math.abs(d[j] - d[0]) + Math.abs(d[j + 1] - d[1]) + Math.abs(d[j + 2] - d[2]) > 70) m[y * W + q] = 1; } return m; };
        const held = moves.slice(0, -1).map(([, b], i) => [b, moves[i + 1][0]]).filter(([a, b]) => b - a >= 5).map(([a, b]) => mask(Math.round((a + b) / 2))), same = (a, b) => { let n = 0, u = 0; for (let i = 0; i < a.length; i++) { n += a[i] & b[i]; u += a[i] | b[i]; } return n / (u || 1); }, next = held.slice(1).map((m, i) => same(m, held[i])), pairs = held.flatMap((m, i) => held.slice(i + 1).map((q) => same(m, q)));
        return { id: c.id, 'outline kept from one pose to the next, %': `${size(mid(next))}, most ${size(Math.max(0, ...next))}`, 'outlines of all his poses alike, %': size(mid(pairs)), list: moves.map(([a, b]) => `${(from + a / FPS).toFixed(2)}-${(from + b / FPS).toFixed(2)}`).join('  '), 'pose changes': moves.length, 'every … s': ((open + loop) / moves.length).toFixed(1), 'drawings a change (24 a s)': mid(moves.map(([a, b]) => b - a)), 'held, s': `${mid(gaps).toFixed(1)}, longest ${Math.max(0, ...gaps).toFixed(1)}`, 'hips go, % of his height': `${size(mid(hips))}, most ${size(Math.max(...hips))}`, 'changes with new footing': `${stepped} of ${moves.length}`, 'changes with a foot lifted': `${lifts} of ${moves.length}`, 'how short, how tall': `${Math.min(...tall).toFixed(2)} to ${Math.max(...tall).toFixed(2)}`, 'faces': faces, 'changes with a new face': `${fresh} of ${moves.length}`, 'cloth and hair settle after, s': mid(after).toFixed(2) };
      }));
    }
    const seen = { id: 'OFFICIAL CLIPS', 'pose changes': '', 'every … s': '0.7 to 1.6', 'drawings a change (24 a s)': '6 to 14', 'held, s': '0.5 to 1.8', 'hips go, % of his height': '8 to 30, a jump 40', 'changes with new footing': '2 of 3', 'changes with a foot lifted': '2 of 3', 'how short, how tall': '0.75 to 1.15', 'outline kept from one pose to the next, %': '(camel: 54)', 'outlines of all his poses alike, %': '(camel: 54)', 'faces': '4 to 6 in 5 s', 'changes with a new face': 'every one', 'cloth and hair settle after, s': '0.35 to 0.6' };
    // (when each change of pose begins and ends: what lies between is held)
    for (const r of rows) console.log(`${r.id}: ${r.list}`);
    for (const k in seen) console.log([k.padEnd(44), ...[seen, ...rows].map((q) => String(q[k]).padEnd(20))].join(''));
  } else if (what === 'film') {
    const size = +(opt.size ?? 1080), first = await open(1), high = await p.evaluate(() => window.__suit.c.film?.high ?? 480), S = await open(size / (box ? box[0] : high)), dir = mkdtempSync(join(tmpdir(), 'costume-')), n = Math.round((S.open + S.loop * 2) * 60), from = S.open ? 0 : first.loop;
    try {
      for (let i = 0; i < n; i += 30) { const F = await p.evaluate(([i, m, from]) => Array.from({ length: m }, (_, j) => { window.__at(from + (i + j) / 60); return document.getElementById('c').toDataURL('image/jpeg', 0.94); }), [i, Math.min(30, n - i), from]); F.forEach((d, j) => writeFileSync(join(dir, `${String(i + j).padStart(5, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64'))); }
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '60', '-i', join(dir, '%05d.jpg'), '-vf', 'setsar=1,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-movflags', '+faststart', out]); console.log(`${out}: ${(n / 60).toFixed(1)} s`);
    } finally { rmSync(dir, { recursive: true }); }
  } else throw new Error('sheet, look, pose, zoom, check, joints, points, measure, film or frames');
} finally { await br.close(); }
process.exit(bad ? 1 : 0);

/** Moments out of finished films, a row (or more) for each film, their times on them. */
function frames(to, L) {
  const size = +(opt.size ?? 360), cols = Math.min(+(opt.cols ?? 8), Math.max(...L.filter((_, i) => i % 2).map((t) => t.split(',').length))), dir = mkdtempSync(join(tmpdir(), 'costume-'));
  try {
    let n = 0; const rows = [];
    for (let i = 0; i + 1 < L.length; i += 2) {
      const T = L[i + 1].split(',').map(Number);
      T.forEach((t, k) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(t), '-i', L[i], '-frames:v', '1', '-vf', `scale=${size}:${size}:force_original_aspect_ratio=decrease,pad=${size}:${size}:(ow-iw)/2:(oh-ih)/2,drawtext=text='${t}':x=6:y=5:fontsize=16:fontcolor=black@0.6`, '-q:v', '2', join(dir, `${i}-${String(k).padStart(3, '0')}.jpg`)]));
      const row = join(dir, `row${n++}.jpg`), high = Math.ceil(T.length / cols); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-start_number', '0', '-i', join(dir, `${i}-%03d.jpg`), '-frames:v', '1', '-vf', `tile=${cols}x${high}`, '-q:v', '2', row]); rows.push(row);
    }
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...rows.flatMap((r) => ['-i', r]), ...(rows.length > 1 ? ['-filter_complex', `vstack=inputs=${rows.length}`] : []), '-frames:v', '1', '-q:v', '2', to]);
  } finally { rmSync(dir, { recursive: true }); }
}
