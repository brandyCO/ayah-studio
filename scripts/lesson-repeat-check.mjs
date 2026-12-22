// Repetition check (Marwan 22 Dec, "so much repetition... boring"; docs/lesson-rulebook.md rule 7): plays a learner
// through the first lessons of every unit in order, in one browser (so the "seen" memory carries over, as on a phone),
// and fails when a lesson breaks the rules:
//  - a question asked in one of the last 5 lessons comes back (a planned review card is allowed);
//  - two lessons in a row open with the same format;
//  - "Say it aloud" in two lessons less than 3 apart, or on the same words as last time;
//  - "A moment" outside a hadith's first lesson; more than one reflection in a unit.
// Needs the dev server: npx vite --port 5199. Usage: node scripts/lesson-repeat-check.mjs [course=arbain] [lessons=10] [units=all]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
import { readFileSync } from 'node:fs';

const [course = 'arbain', perUnit = '10', only = ''] = process.argv.slice(2);
const map = JSON.parse(readFileSync(`public/data/courses/${course}/en.json`, 'utf8'));
let units = map.levels.flatMap((l) => l.units.map((u) => u.id));
if (only) units = only.split(',');
const N = Number(perUnit) || 10;

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 400, height: 860 } });
// a learner's clock: each lesson is 8 hours after the last (three a day), so what was learned starts to slip and
// comes back as review, as on a phone over days
await p.addInitScript(() => { const n = Date.now.bind(Date); Date.now = () => n() + Number(localStorage.getItem('__dt') || 0); });
await p.goto('http://127.0.0.1:5199/bench/ncourse.html?u=none');
await p.evaluate(() => localStorage.clear());

const fails = [];
const counts = { lessons: 0, questions: 0, reviews: 0, repeats: 0, sameFirst: 0, speak: 0, moments: 0, reflections: 0 };
const recent = []; // [{sigs:Set}] newest last
let lastFirst = '', lastSpeakAt = -9, lastSpeakText = '', lessonNo = 0;

for (const u of units) {
  let step = 0, reflections = 0;
  for (let n = 0; n < N && step < 28; n++) {
    const url = `http://127.0.0.1:5199/bench/ncourse.html?c=${course}&u=${u}&w=${step}`;
    try { await p.goto(url); } catch { await p.waitForTimeout(1500); await p.goto(url); }
    try { await p.waitForFunction(() => globalThis.__courseRun, null, { timeout: 60000 }); } catch { fails.push(`${u} step ${step}: did not open`); break; }
    const info = await p.evaluate(async () => {
      const r = globalThis.__courseRun;
      const { cardSig } = await import('/src/data/courseSeen.ts');
      const { ct } = await import('/src/i18n/course.ts');
      const revK = ct('c.review');
      const cards = r.p.cards;
      const qs = cards.filter((x) => x.k !== 'read' && !x.key.startsWith('tip'));
      const fmt = (x) => x.fmt ?? (x.chatOut ? 'chatOut' : x.cite ? 'myth' : x.scene ? 'scenario' : x.reflect ? 'reflect' : x.use !== undefined ? 'use' : x.k);
      const first = qs.find((x) => !x.reflect && !x.chatOut);
      const speak = cards.find((x) => x.key === 'speak');
      return {
        long: !!r.p.arc?.long,
        sigs: qs.map((x) => ({ s: cardSig(r.p.unitOf?.get(x) ?? r.p.unitId, x), rev: !!('body' in x && x.body?.[0]?.t === 'kicker' && x.body[0].s === revK), f: fmt(x) })).filter((x) => x.s),
        first: first ? fmt(first) : '',
        speak: speak ? String(speak.speak ?? '') : null,
        moment: cards.some((x) => x.k === 'read' && (x.view ?? []).some((v) => v.t === 'scene')) && r.p.step !== 0 && cards.indexOf(r.p.endScene) < 0,
        reflect: qs.some((x) => fmt(x) === 'reflect'),
        fmts: qs.map(fmt),
      };
    });
    lessonNo++; counts.lessons++;
    const where = `${u} lesson ${n + 1} (step ${step})`;
    for (const q of info.sigs) {
      counts.questions++;
      if (q.rev) { counts.reviews++; continue; }
      if (recent.some((l) => l.has(q.s))) { counts.repeats++; fails.push(`${where}: question seen in the last 5 lessons: ${q.s}`); }
    }
    // the same question twice in one lesson is only a missed one coming back at the end (not in a fresh lesson)
    const own = info.sigs.filter((q) => !q.rev).map((q) => q.s);
    if (new Set(own).size !== own.length) { counts.repeats++; fails.push(`${where}: a question twice in one lesson`); }
    { const mv = info.fmts.filter((f) => f !== 'reflect' && f !== 'chatOut');
      for (let i = 1; i < mv.length; i++) if (mv[i] === mv[i - 1]) { counts.adjacent = (counts.adjacent ?? 0) + 1; fails.push(`${where}: two ${mv[i]} in a row`); } }
    if (info.first && info.first === lastFirst) { counts.sameFirst++; fails.push(`${where}: opens with ${info.first} again`); }
    if (info.speak != null) {
      counts.speak++;
      if (lessonNo - lastSpeakAt < 3) fails.push(`${where}: Say it aloud again after ${lessonNo - lastSpeakAt} lessons`);
      if (info.speak === lastSpeakText) fails.push(`${where}: Say it aloud on the same words`);
      lastSpeakAt = lessonNo; lastSpeakText = info.speak;
    }
    if (info.moment) { counts.moments++; fails.push(`${where}: A moment outside the first lesson`); }
    if (info.reflect && ++reflections > 1) { counts.reflections++; fails.push(`${where}: a second reflection in the unit`); }
    console.log(`${where}: ${info.fmts.join(' ')}`);
    recent.push(new Set(own)); if (recent.length > 5) recent.shift();
    if (info.first) lastFirst = info.first;
    // finished: what the phone records, then the next lesson as the path gives it
    await p.evaluate(async () => {
      const r = globalThis.__courseRun, { answered } = await import('/src/data/courseModel.ts');
      // every question answered right, a few seconds each (lines it asked about are remembered from now on)
      for (const x of r.p.cards) if (x.k !== 'read' && x.item >= 0) answered(r.p.c, null, `${r.p.c}:${r.p.unitOf?.get(x) ?? r.p.unitId}:${x.item}:${x.ln ?? 'x'}`, true, 3000);
      r.noteSeen();
      localStorage.setItem('__dt', String(Number(localStorage.getItem('__dt') || 0) + 8 * 36e5));
    });
    const next = info.long && step % 4 < 2 ? Math.floor(step / 4) * 4 + 2 : (Math.floor(step / 4) + 1) * 4;
    await p.evaluate(async ([c, u, n]) => { const { addRound } = await import('/src/data/courses.ts'); addRound(c, u, n); }, [course, u, next]);
    step = next;
  }
}
await b.close();
console.log('\n' + JSON.stringify(counts));
if (fails.length) { console.log(`\n${fails.length} problems:\n` + fails.join('\n')); process.exit(1); }
console.log('No repeats.');
