// Repetition check (Marwan 22 Dec, "so much repetition... boring"; docs/lesson-rulebook.md rule 7): plays a learner
// through the first lessons of every unit in order, in one browser (so the "seen" memory carries over, as on a phone),
// and fails when a lesson breaks the rules:
//  - a question asked in one of the last 5 lessons comes back (a planned review card is allowed);
//  - two lessons in a row open with the same format;
//  - "Say it aloud" in two lessons less than 3 apart, or on the same words as last time;
//  - "A moment" outside a hadith's first lesson; more than one reflection in a unit.
// The hadith method's limits (doc "How Monaya teaches a hadith", Repetition limits and Moments), each counted:
//  - the same card (format on the same line) within 5 lessons; a format opening two lessons in a row; a format more than
//    twice in a lesson; two of one format in a row; a phrase more than 3 times in a lesson or with fewer than 2 cards
//    between; a meaning-bank question (Why?, Benefits, Scenario, situation) twice while learning or twice in review;
//    the story at more than 3 points of a hadith; a met phrase left unseen more than 14 days; a lantern on a card
//    that is not a word or memory card; a praise line again within the last 10; the same "in a row" entrance twice
//    running; more lessons than the band allows.
// Needs the dev server: npx vite --port 5199. Usage: node scripts/lesson-repeat-check.mjs [course=arbain] [lessons=10] [units=all] [lang=en]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
import { readFileSync } from 'node:fs';

const [course = 'arbain', perUnit = '10', only = '', uiLang = 'en'] = process.argv.slice(2);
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
await p.evaluate((l) => { localStorage.clear(); localStorage.setItem('uiLang', l); }, uiLang);

const fails = [];
const counts = { lessons: 0, questions: 0, reviews: 0, repeats: 0, sameFirst: 0, speak: 0, moments: 0, reflections: 0, adjacent: 0, fmtOver2: 0, phraseOver3: 0, phraseGap: 0, bankTwice: 0, storyOver3: 0, unseen14: 0, lampWrong: 0, newOver3: 0, praiseRepeat: 0, entranceTwice: 0, bandOver: 0 };
const lastSeenAt = new Map(); // phrase → simulated ms it was last asked
const bands = {};
const recent = []; // [{sigs:Set}] newest last
let lastFirst = '', lastSpeakAt = -9, lastSpeakText = '', lessonNo = 0;

for (const u of units) {
  let step = 0, reflections = 0, story = 0, nLessons = 0, want = 0;
  const bank = new Map(), kept = new Set();
  for (let n = 0; n < N && (step < 28 || (step === 28 && /^h[123]$/.test(u) && course === 'arbain')); n++) {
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
      const first = qs.find((x) => !x.reflect && !x.chatOut && !x.know && !x.hook);
      const speak = cards.find((x) => x.key === 'speak');
      return {
        long: !!r.p.arc?.long,
        sigs: qs.map((x) => ({ s: cardSig(r.p.unitOf?.get(x) ?? r.p.unitId, x), rev: !!('body' in x && x.body?.[0]?.t === 'kicker' && x.body[0].s === revK), f: fmt(x) })).filter((x) => x.s),
        first: first ? fmt(first) : '',
        speak: speak ? String(speak.speak ?? '') : null,
        moment: cards.some((x) => x.k === 'read' && !x.key.startsWith('map:') && (x.view ?? []).some((v) => v.t === 'scene')) && r.p.step !== 0 && cards.indexOf(r.p.endScene) < 0,
        reflect: qs.some((x) => fmt(x) === 'reflect'),
        fmts: qs.map(fmt),
        method: r.p.method ? { want: r.p.method.plan.length + 1, max: r.p.method.max } : null,
        seq: cards.map((x) => ({ q: x.k !== 'read' && !x.reflect && !x.chatOut && !x.hook && !x.know && !x.key.startsWith('tip'), ln: x.ln != null ? `${r.p.unitOf?.get(x) ?? r.p.unitId}:${x.item}:${x.ln}` : null, f: fmt(x), key: x.key, lamp: x.k !== 'read' && !x.noLamp && !x.reflect && !x.chatOut && !x.hook && !x.know && x.use === undefined && !x.plans, rev: !!('body' in x && x.body?.[0]?.t === 'kicker' && x.body[0].s === revK) })),
        end: r.p.endScene?.key ?? null,
        now: Date.now(),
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
    { const mv = info.fmts.filter((f) => f !== 'reflect' && f !== 'chatOut' && f !== 'know');
      for (let i = 1; i < mv.length; i++) if (mv[i] === mv[i - 1]) { counts.adjacent++; fails.push(`${where}: two ${mv[i]} in a row`); } }
    if (info.method) {
      want = Math.min(info.method.want, info.method.max); nLessons++;
      const LAMP = new Set(['fade', 'letters', 'spell', 'pieces', 'hear', 'gapear', 'wordmean', 'wordpick', 'wordmatch']);
      const per = {}, lnN = {}, lnAt = {};
      info.seq.forEach((x, k) => {
        if (x.q && !x.rev) per[x.f] = (per[x.f] ?? 0) + 1;
        if (x.q && x.ln) { lnN[x.ln] = (lnN[x.ln] ?? 0) + 1; if (lnAt[x.ln] != null && k - lnAt[x.ln] <= 2) { counts.phraseGap++; fails.push(`${where}: ${x.ln} again after ${k - lnAt[x.ln] - 1} cards`); } lnAt[x.ln] = k; lastSeenAt.set(x.ln, info.now); }
        if (x.lamp && !LAMP.has(x.f)) { counts.lampWrong++; fails.push(`${where}: a lantern on a ${x.f} card`); }
        if (/^(why|ben|scn|boss):/.test(x.key)) { const ph = step >= 28 ? 'review' : 'learn', id = `${ph}|${x.key}`; bank.set(id, (bank.get(id) ?? 0) + 1); if (bank.get(id) > 1) { counts.bankTwice++; fails.push(`${where}: ${x.key} twice (${ph})`); } }
        if (/^(guess|map|ending|story):/.test(x.key)) story++;
      });
      if (info.end && /^ending:/.test(info.end)) story++;
      { const fresh = new Set(info.seq.filter((x) => x.q && !x.rev && x.ln && x.ln.startsWith(`${u}:`) && /^(fade|letters|spell|pieces)$/.test(x.f) && !kept.has(x.ln)).map((x) => x.ln));
        if (step < 28 && fresh.size > 3) { counts.newOver3++; fails.push(`${where}: ${fresh.size} new lines memorised`); }
        for (const l of fresh) kept.add(l); }
      for (const [f, n2] of Object.entries(per)) if (n2 > 2) { counts.fmtOver2++; fails.push(`${where}: ${f} ${n2} times`); }
      for (const [l, n2] of Object.entries(lnN)) if (n2 > 3) { counts.phraseOver3++; fails.push(`${where}: ${l} ${n2} times`); }
      for (const [l, t] of lastSeenAt) if (info.now - t > 14 * 864e5) { counts.unseen14++; fails.push(`${where}: ${l} unseen ${Math.round((info.now - t) / 864e5)} days`); }
    }
    if (info.first && info.first === lastFirst) { counts.sameFirst++; fails.push(`${where}: opens with ${info.first} again`); }
    if (info.speak != null) {
      counts.speak++;
      if (lessonNo - lastSpeakAt < 3) fails.push(`${where}: Say it aloud again after ${lessonNo - lastSpeakAt} lessons`);
      if (info.speak === lastSpeakText) fails.push(`${where}: Say it aloud on the same words`);
      lastSpeakAt = lessonNo; lastSpeakText = info.speak;
    }
    if (info.moment) { counts.moments++; fails.push(`${where}: A moment outside the first lesson`); }
    if (info.reflect && ++reflections > 1) { counts.reflections++; fails.push(`${where}: a second reflection in the unit`); }
    console.log(`${where}: ${info.fmts.join(" ")}`); if (process.env.KEYS) console.log("   " + info.seq.map((x) => `${x.key}|${x.f}|${x.ln}|${x.rev ? "R" : ""}`).join("  "));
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
    if (step >= 28) break; // the Boss closes the hadith
    const next = info.method ? await p.evaluate(async ([c, u, st]) => { const r = globalThis.__courseRun, { planNext, knownByHeart } = await import('/src/data/hadithMethod.ts'); return planNext(st, r.p.method.plan, knownByHeart(c, u)); }, [course, u, step])
      : info.long && step % 4 < 2 ? Math.floor(step / 4) * 4 + 2 : (Math.floor(step / 4) + 1) * 4;
    await p.evaluate(async ([c, u, n]) => { const { addRound } = await import('/src/data/courses.ts'); addRound(c, u, n); }, [course, u, next]);
    step = next;
  }
  if (want) {
    bands[u] = `${nLessons}/${want}`;
    if (nLessons > want) { counts.bandOver++; fails.push(`${u}: ${nLessons} lessons, the band allows ${want}`); }
    if (story > 3) { counts.storyOver3++; fails.push(`${u}: the story at ${story} points`); }
  }
}
// moments: the praise bank and the "in a row" entrances, drawn as a lesson draws them
{ const m = await p.evaluate(async () => {
    const { LessonRun } = await import('/src/ui/courseRun.ts'), run = Object.create(LessonRun.prototype);
    const said = []; for (let k = 0; k < 300; k++) said.push(run.praise(k % 7 === 0));
    const { pickEntrance } = await import('/src/native/moments/comboScene.ts');
    const ent = []; for (let k = 0; k < 100; k++) ent.push(pickEntrance(k % 3 ? 5 : 10));
    return { said, ent };
  });
  const pr = m.said.filter((_, k) => k % 7 !== 0);
  pr.forEach((x, k) => { if (pr.slice(Math.max(0, k - 10), k).includes(x)) counts.praiseRepeat++; });
  m.ent.forEach((x, k) => { if (k && x === m.ent[k - 1]) counts.entranceTwice++; });
}
await b.close();
console.log('\n' + JSON.stringify(counts));
console.log('lessons per hadith (done/allowed): ' + JSON.stringify(bands));
if (fails.length) { console.log(`\n${fails.length} problems:\n` + fails.join('\n')); process.exit(1); }
console.log('No repeats.');
