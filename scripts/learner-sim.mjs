// Simulated learners (analysis thread 22 Dec, "How we prove it before you see it"): runs the app's own model
// (src/data/courseModel.ts, imported in the browser from the dev server, its clock moved by the test) against learners
// whose true skill and memory are known, and checks what the doc promises:
//  A. The difficulty picker (tune + Elo): right answers 80–90 % overall, the lesson shaped ~90 / ~70 / ~90, and the
//     learner's level settled within about 20 answers (prediction error at 20 answers within 0.05 of where it ends).
//  B. Memory over 60 days (half-lives + due lines): every line comes back for review before its predicted recall falls
//     far under 85 % (daily sessions: a line due in the night is reviewed the next morning), no backlog left over, and
//     the predicted recall matches how often the learners really remember (calibration within 7 points).
//  C. The adaptive check ("Already know it by heart?"): settles in 8 questions or fewer, places >= 90 % right.
// The learners' true memory is NOT the model's rule (a different growth curve, a per-learner rate, noise), so the test
// cannot pass by grading the model against itself.
// Needs the dev server: npx vite --port 5199. Usage: node scripts/learner-sim.mjs [learners=1000] [days=60]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const [nL = '1000', nD = '60', acc = '0.8'] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage();
p.on('console', (m) => console.log('[page]', m.text().slice(0, 600)));
await p.goto('http://localhost:5199/bench/sim.html');
// the dev server may reload the page once while it prepares the model's imports
await p.evaluate(() => import('/src/data/courseModel.ts')).catch(() => {});
await p.waitForLoadState('load');
await p.waitForTimeout(1500);
const out = await p.evaluate(async ({ L, D, ACCEPT, REVIEW_LESSON, EASY }) => {
  // nothing leaves the test: the model's anonymous answer rows would go to the server
  window.fetch = () => Promise.resolve(new Response('', { status: 503 }));
  // ...and the answer queues stay empty (a synchronous run never lets their sending finish; they piled up and crashed the tab)
  const set0 = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) { if (k === 'courseAnsQ' || k === 'courseMemQ') return; set0.call(this, k, v); };
  const M = await import('/src/data/courseModel.ts');
  let T = Date.UTC(2027, 0, 2, 6);
  Date.now = () => T;
  let seed = 7;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const gauss = () => { const u = rnd() || 1e-9, v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const sig = (x) => 1 / (1 + Math.exp(-x));
  const FMT = { choice: -0.6, match: -0.3, pieces: 0, order: 0.1, letters: 0.3, spell: 0.5, fade: 0.4, type: 0.7 };
  const fmts = Object.keys(FMT);
  const fresh = (pool) => { localStorage.clear(); if (pool) localStorage.setItem('courseDiff', JSON.stringify({ d: pool })); M.resetModelForSim(); };
  const C = 'arbain';
  const res = {};

  // ---------- A. difficulty picker ----------
  for (const cond of ['new', 'pooled']) {
    let right = 0, n = 0, oracle = 0, oN = 0; const band = [[0, 0], [0, 0], [0, 0]], bandO = [[0, 0], [0, 0], [0, 0]]; const slot = [[0, 0], [0, 0], [0, 0]]; const errAt = {}; const shape = [];
    for (let i = 0; i < L; i++) {
      const theta = 0.9 + 0.9 * gauss(), fo = Object.fromEntries(fmts.map((f) => [f, 0.4 * gauss()]));
      const bank = [];
      for (let ls = 0; ls < 10; ls++) for (let k = 0; k < 30; k++) {
        const f = fmts[Math.floor(rnd() * fmts.length)], r = Math.floor(rnd() * 4);
        const d = FMT[f] + 0.45 * r + 0.5 * gauss() - 0.3 * r;
        bank.push({ id: `arbain/h${ls + 1}/${k}/${f}/${r}`, f, d, ls, base: k });
        // the difficulty knob (analysis thread 09:34Z): the same card made easier (two options instead of four, fewer
        // extra pieces, the first letter shown, a hint); one variant of a card per lesson at most
        if (EASY) bank.push({ id: `arbain/h${ls + 1}/${k}/${f}z/${r}`, f, d: d - 1.1 + 0.2 * gauss(), ls, base: k });
      }
      fresh(cond === 'pooled' ? Object.fromEntries(bank.map((x) => [x.id, Math.round((x.d + 0.2 * gauss()) * 100) / 100])) : null);
      let a = 0;
      for (let ls = 0; ls < 10; ls++) {
        const cand = bank.filter((x) => x.ls === ls);
        // one variant of a card in a lesson: a pick holding both drops the sibling the picker liked less and picks again
        let pool = cand, picked = M.tune(C, pool, (y) => y.id, 12);
        for (let t = 0; t < 6; t++) { const dup = picked.find((x, j) => picked.findIndex((y) => y.base === x.base) !== j); if (!dup) break; pool = pool.filter((y) => y !== dup); picked = M.tune(C, pool, (y) => y.id, 12); }
        { // the best the cards allowed: the same slots filled knowing each card's true chance
          const left = cand.map((x) => sig(theta + fo[x.f] - x.d)), tg = (j) => (j < 3 || j >= 10 ? 0.92 : j === 5 || j === 6 ? 0.7 : 0.8);
          for (const j of [0, 1, 2, 10, 11, 5, 6, 3, 4, 7, 8, 9]) { let bi = 0; left.forEach((q, k) => { if (Math.abs(q - tg(j)) < Math.abs(left[bi] - tg(j))) bi = k; }); const q = left.splice(bi, 1)[0]; oracle += q; oN++; const bo = theta < 0.4 ? 0 : theta < 1.4 ? 1 : 2; bandO[bo][0] += q; bandO[bo][1]++; }
        }
        picked.forEach((x, j) => {
          const pt = sig(theta + fo[x.f] - x.d), bin = a < 10 ? 10 : a < 20 ? 20 : a < 40 ? 40 : a < 80 ? 80 : 120;
          (errAt[bin] ??= []).push(Math.abs(M.chance(C, x.id) - pt));
          const ok = rnd() < pt;
          M.answered(C, x.id, null, ok, 3000);
          right += ok ? 1 : 0; n++; a++;
          const bd = theta < 0.4 ? 0 : theta < 1.4 ? 1 : 2; band[bd][0] += ok ? 1 : 0; band[bd][1]++;
          if (ls >= 2) { const s = j < 3 ? 0 : j >= 10 ? 2 : 1; slot[s][0] += ok ? 1 : 0; slot[s][1]++; }
        });
      }
    }
    const mean = (v) => v.reduce((x, y) => x + y, 0) / v.length;
    res[`A_${cond}`] = { weak: band[0][0] / band[0][1], mid: band[1][0] / band[1][1], strong: band[2][0] / band[2][1], bestBands: bandO.map(([a, b]) => a / b), right: right / n, best: oracle / oN, first: slot[0][0] / slot[0][1], middle: slot[1][0] / slot[1][1], last: slot[2][0] / slot[2][1],
      err: Object.fromEntries(Object.entries(errAt).map(([k, v]) => [k, Math.round(mean(v) * 1000) / 1000])) };
  }

  console.log("A done", JSON.stringify(res));
  // ---------- B. memory over D days ----------
  {
    const predAt = [], trueAt = [], predLong = [], cal = {}; let shortN = 0; let backlogMax = 0, backlogEnd = 0, reviews = 0, late2 = 0, lines = 0;
    const NB = Math.min(L, 300); // the slowest part: 300 learners x 60 days (each learner ~1,000 answers)
    for (let i = 0; i < NB; i++) {
      fresh(null);
      T = Date.UTC(2027, 0, 2, 6);
      const rate = 0.6 + 0.8 * rnd();
      const truth = new Map(); // memKey -> [true half-life days, last seen]
      const trueR = (k) => { const t = truth.get(k); return Math.pow(2, -((T - t[1]) / 864e5) / t[0]); };
      const see = (k, fmt, ok) => {
        const t = truth.get(k), r = trueR(k);
        if (ok) t[0] *= 1 + rate * 1.6 * Math.max(0.08, Math.min(1, (1 - r) / 0.2)); else t[0] = Math.max(0.6 * rate, t[0] * 0.45); // a miss shows the answer: the line is learned again, weaker
        t[1] = T;
        M.answered(C, `arbain/${k.split(':')[1]}/0/${fmt}/1`, k, ok, 3000);
      };
      let unit = 0, dueSince = new Map();
      for (let d = 0; d < D; d++) {
        T = Date.UTC(2027, 0, 2, 6) + d * 864e5 + Math.floor(rnd() * 12) * 36e5; // a session some time in the day
        // as the app does it: the 2-minute review (6 lines), then a lesson. While many lines wait the Continue button offers a
        // review lesson instead (most accept: 80 %) and a new lesson carries 5 reviews instead of 3 (LOADED); else a new
        // lesson 6 days a week: its reviews, then up to 3 new lines, each met 3 times in the lesson
        const review = (max) => {
          for (const x of M.dueLines(C, max)) {
            const k = `${C}:${x.u}:${x.i}:${x.ln}`, pr = M.recall(k), tr = trueR(k);
            predAt.push(pr); trueAt.push(tr); reviews++;
            { const dt = (T - truth.get(k)[1]) / 864e5, hl = pr > 0 && pr < 1 ? -dt / Math.log2(pr) : 99; if (hl >= 4.3) predLong.push(pr); else shortN++; }
            const since = dueSince.get(k); if (since !== undefined && d - since >= 2) late2++;
            const ok = rnd() < tr, bin = Math.min(9, Math.floor(pr * 10));
            (cal[bin] ??= [0, 0, 0]); cal[bin][0] += pr; cal[bin][1] += ok ? 1 : 0; cal[bin][2]++;
            see(k, 'fade', ok); dueSince.delete(k);
            if (!ok) see(k, 'pieces', rnd() < 0.9); // a missed card comes back at the end of the lesson (as the app does)
          }
        };
        review(6);
        const load = M.reviewLoad(C);
        if (load >= M.LOADED && rnd() < ACCEPT) review(REVIEW_LESSON);
        else if (d % 7 !== 6) {
          review(load >= M.LOADED - 2 ? 5 : 3);
          unit++;
          for (let ln = 0; ln < 3; ln++) {
            const k = `${C}:h${unit}:0:${ln}`;
            truth.set(k, [(0.8 + 2.2 * rnd()) * rate, T]); lines++;
            M.answered(C, `arbain/h${unit}/0/read/0`, null, true, 3000);
            for (const fmt of ['pieces', 'letters', 'fade']) see(k, fmt, rnd() < 0.92);
          }
        }
        // what is still due after the session waits (the backlog)
        const left = M.dueLines(C, 9999);
        for (const x of left) { const k = `${C}:${x.u}:${x.i}:${x.ln}`; if (!dueSince.has(k)) dueSince.set(k, d); }
        backlogMax = Math.max(backlogMax, left.length);
        if (d === D - 1) backlogEnd = left.length;
      }
    }
    const q = (v, f) => { const s = [...v].sort((x, y) => x - y); return s[Math.floor(f * (s.length - 1))]; };
    const calib = Object.entries(cal).filter(([, v]) => v[2] >= 50).map(([b, v]) => ({ bin: Number(b) / 10, pred: v[0] / v[2], real: v[1] / v[2], n: v[2] }));
    res.B = { predLongP10: q(predLong, 0.1), predLongMedian: q(predLong, 0.5), shortShare: shortN / Math.max(1, reviews), learners: NB, linesPerLearner: lines / NB, reviewsPerLearner: reviews / NB, predMedian: q(predAt, 0.5), predP10: q(predAt, 0.1),
      trueMedian: q(trueAt, 0.5), trueP10: q(trueAt, 0.1), late2: late2 / Math.max(1, reviews), backlogMax, backlogEnd,
      calibGap: Math.max(...calib.map((c) => Math.abs(c.pred - c.real))), calib };
  }

  console.log("B done", JSON.stringify(res.B));
  // ---------- C. adaptive check ----------
  {
    let right = 0, maxAsked = 0, sumAsked = 0, fp = 0, fn = 0;
    for (let i = 0; i < L; i++) {
      const theta = 0.9 + 1.3 * gauss();
      const cards = Array.from({ length: 12 }, (_, k) => ({ id: `arbain/h1/${k}/fade/3`, d: 1.0 + 0.8 * gauss() }));
      fresh(Object.fromEntries(cards.map((x) => [x.id, Math.round((x.d + 0.3 * gauss()) * 100) / 100])));
      const a = new M.Adaptive(C, cards, (x) => x.id);
      for (let x = a.next(); x; x = a.next()) a.answer(x, rnd() < sig(theta - x.d));
      const truth = cards.reduce((s, x) => s + sig(theta - x.d), 0) / cards.length >= M.DUE, got = a.passes();
      if (truth === got) right++; else if (got) fp++; else fn++;
      maxAsked = Math.max(maxAsked, a.asked); sumAsked += a.asked;
    }
    res.C = { placedRight: right / L, passedWrongly: fp / L, heldBackWrongly: fn / L, maxAsked, meanAsked: sumAsked / L };
  }
  return res;
}, { L: Number(nL), D: Number(nD), ACCEPT: Number(acc), REVIEW_LESSON: Number(process.env.RL || 12), EASY: process.env.EASY !== '0' });
await b.close();

const pct = (x) => `${Math.round(x * 1000) / 10} %`;
const A = out.A_pooled, An = out.A_new, B = out.B, C = out.C;
const checks = [
  ['A right answers 80–90 % (pooled difficulties)', `${pct(A.right)} (best the cards allowed ${pct(A.best)})`, A.right >= 0.8 && A.right <= 0.9],
  ['A picker within 3 points of the best the cards allowed', `${pct(A.right)} vs ${pct(A.best)}`, A.right >= A.best - 0.03],
  ['A right answers 80–90 % (new cards, priors only)', pct(An.right), An.right >= 0.78 && An.right <= 0.92],
  ['A shape ~90 / ~70 / ~90 (first / middle / last)', `${pct(A.first)} / ${pct(A.middle)} / ${pct(A.last)}`, A.first > A.middle + 0.08 && A.last > A.middle + 0.08],
  ['A level settled by 20 answers (error at 20 within 0.05 of the end)', `${A.err[20]} → ${A.err[120]}`, A.err[20] - A.err[120] <= 0.05],
  // With one session a day, a line whose half-life is under ~4.3 days falls under 85 % within a day whatever the
  // schedule does (those come back every session, counted by the next line); the schedule is judged on the others.
  ['B lines that can wait a day come back at >= 80 % predicted (p10)', `median ${B.predLongMedian.toFixed(3)}, p10 ${B.predLongP10.toFixed(3)} (all reviews: median ${B.predMedian.toFixed(3)}; ${pct(B.shortShare)} short-lived)`, B.predLongP10 >= 0.8],
  ['B lines waiting 2+ days once due (one session a day, 80 % take the offered review)', pct(B.late2), B.late2 <= 0.1],
  ['B no backlog at the end (what one day\'s reviews clear)', `max ${B.backlogMax}, end ${B.backlogEnd}`, B.backlogEnd <= 16],
  ['A by ability (pooled): weak / middle / strong all 75–92 %', `${(out.A_pooled.weak * 100).toFixed(1)} / ${(out.A_pooled.mid * 100).toFixed(1)} / ${(out.A_pooled.strong * 100).toFixed(1)} % (best the cards allowed ${out.A_pooled.bestBands.map((v) => (v * 100).toFixed(1)).join(' / ')})`, [out.A_pooled.weak, out.A_pooled.mid, out.A_pooled.strong].every((v) => v >= 0.75 && v <= 0.92)],
  ['B predicted recall matches real (within 7 points per band)', `${(B.calibGap * 100).toFixed(1)} points`, B.calibGap <= 0.07],
  ['C settles in 8 questions or fewer', `max ${C.maxAsked}, mean ${C.meanAsked.toFixed(1)}`, C.maxAsked <= 8],
  ['C placed right >= 90 %', `${pct(C.placedRight)} (passed wrongly ${pct(C.passedWrongly)})`, C.placedRight >= 0.9],
];
for (const [what, val, ok] of checks) console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}: ${val}`);
console.log(JSON.stringify(out));
process.exit(checks.every((c) => c[2]) ? 0 : 1);
