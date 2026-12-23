// Recite mode's trust check (owner 2026-12-14: "flag only when confident … under 3 % of ayat false alarms"). Bundled
// and run by scripts/recite-check.mjs. Recites random ranges of the Quran through a model of a phone recogniser (plain
// spelling, letters changed, short words dropped, words joined or split, now and then a different word; partial results
// growing word by word, an utterance per breath) and counts, per strictness level:
//  - false alarms: ayat recited correctly that still got a red mistake (and how many got a soft "say that again");
//  - catches: ayat with one real mistake put in (2–3 words passed over, a word said differently, a word added) that
//    got a red mark on that word (± 1), a soft one, or nothing.
// The recogniser model is a guess: real recordings decide (QA and the harakat thread's clips).
import { ReciteSession, SURE, type Know, type Level, type Mistake, type RWord } from '../src/data/recite';
import { letterForms } from '../src/engine/follow';
import { displayWords } from '../src/engine/words';

declare const process: { argv: string[]; exit(n: number): never };

// sub: one letter changed; garble: a sound-alike word (2–3 letters changed); swap: another Quran word (a recogniser
// biased to the coming words can land on one); insert: a stray word heard.
interface Noise { sub: number; drop: number; dropShort: number; merge: number; split: number; garble: number; swap: number; insert: number }
const NOISE: Record<string, Noise> = {
  clean: { sub: 0, drop: 0, dropShort: 0, merge: 0, split: 0, garble: 0, swap: 0, insert: 0 },
  moderate: { sub: 0.06, drop: 0.01, dropShort: 0.03, merge: 0.02, split: 0.01, garble: 0.01, swap: 0.002, insert: 0.005 },
  rough: { sub: 0.12, drop: 0.02, dropShort: 0.06, merge: 0.04, split: 0.02, garble: 0.02, swap: 0.004, insert: 0.01 },
};

export function run(quran: string[][], similar: Record<string, string[]>, argv: string[]) {
  const arg = (k: string, d: string) => argv.find((a) => a.startsWith(`${k}=`))?.slice(k.length + 1) ?? d;
  const N = Number(arg('n', '400')), seed = Number(arg('seed', '7'));
  let r = seed >>> 0;
  const rnd = () => { r = (r + 0x6d2b79f5) >>> 0; let t = r; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pick = <T>(a: T[]) => a[Math.floor(rnd() * a.length)];
  const vocab: string[] = [];
  const words = (s: number, a: number) => displayWords(quran[s - 1][a - 1]).map((w) => w.replace(/ [٠-٩]+$/, '')).filter((w) => !/^[٠-٩]+$/.test(w));
  for (let s = 1; s <= 114; s += 3) for (const t of quran[s - 1]) for (const w of words(s, quran[s - 1].indexOf(t) + 1)) if (letterForms(w)[0].length >= 4) vocab.push(w);

  const plain = (w: string) => pick(letterForms(w));
  const change = (x: string) => {
    const L = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي';
    const i = Math.floor(rnd() * x.length), k = rnd();
    if (k < 0.4) return x.slice(0, i) + pick([...L]) + x.slice(i + 1);
    if (k < 0.7) return x.slice(0, i) + x.slice(i + 1);
    return x.slice(0, i) + pick([...L]) + x.slice(i);
  };
  /** What the recogniser writes for these words. */
  function hearWords(ws: string[], n: Noise): string[] {
    const out: string[] = [];
    for (let i = 0; i < ws.length; i++) {
      let x = plain(ws[i]);
      const short = x.length <= 3;
      if (rnd() < (short ? n.dropShort : n.drop)) continue;
      if (rnd() < n.swap) x = plain(pick(vocab));
      else if (x.length >= 4 && rnd() < n.garble) x = change(change(change(x)));
      else if (x.length >= 4 && rnd() < n.sub) x = change(x);
      if (i + 1 < ws.length && rnd() < n.merge) { out.push(x + plain(ws[++i])); continue; }
      if (x.length >= 6 && rnd() < n.split) { const m = Math.floor(x.length / 2); out.push(x.slice(0, m), x.slice(m)); continue; }
      out.push(x);
      if (rnd() < n.insert) out.push(change(change(plain(pick(vocab)))));
    }
    return out;
  }

  interface Case { ws: RWord[]; said: string[][]; bad?: { s: number; a: number; w: number; kind: string } }
  /** A range of 3–6 ayat as RWords, recited in breaths (an ayah in one or more, short ayat sometimes joined). */
  function makeCase(inject: boolean): Case {
    let s = 0, a = 0, n = 0;
    do { s = 1 + Math.floor(rnd() * 114); n = quran[s - 1].length; } while (n < 3);
    const len = Math.min(n, 3 + Math.floor(rnd() * 4));
    a = 1 + Math.floor(rnd() * (n - len + 1));
    const ws: RWord[] = [];
    const per: string[][] = [];
    for (let x = a; x < a + len; x++) {
      const t = words(s, x);
      t.forEach((w, i) => ws.push({ s, a: x, i, ps: [i + 1], page: 1, text: w, end: i === t.length - 1 }));
      per.push([...t]);
    }
    let bad: Case['bad'];
    if (inject) {
      const k = 1 + Math.floor(rnd() * (per.length - 1)); // not the first ayah (the place is found there)
      const t = per[k], kind = pick(['skip', 'wrong', 'extra']);
      if (kind === 'skip' && t.length >= 4) {
        const at = 1 + Math.floor(rnd() * (t.length - 3)), m = 2 + Math.floor(rnd() * 2);
        t.splice(at, Math.min(m, t.length - at - 1));
        bad = { s, a: a + k, w: at + 1, kind };
      } else if (kind === 'wrong') {
        // the classic: a word from a similar ayah (else another Quran word)
        const at = t.findIndex((w, i) => i > 0 && letterForms(w)[0].length >= 4);
        const sims = (similar[`${s}:${a + k}`] ?? []).flatMap((r) => { const [rs, ra] = r.split(':').map(Number); return words(rs, ra); })
          .filter((w) => letterForms(w)[0].length >= 4 && !t.some((x) => letterForms(x)[0] === letterForms(w)[0]));
        if (at > 0) { let v; do v = sims.length ? pick(sims) : pick(vocab); while (letterForms(v)[0] === letterForms(t[at])[0]); t[at] = v; bad = { s, a: a + k, w: at + 1, kind }; }
      } else if (kind === 'extra' && t.length >= 3) {
        const at = 1 + Math.floor(rnd() * (t.length - 1));
        t.splice(at, 0, pick(vocab));
        bad = { s, a: a + k, w: at + 1, kind };
      }
    }
    // breaths: long ayat in pieces of 6–12 words, two short ones sometimes in one breath
    const said: string[][] = [];
    for (let k = 0; k < per.length; k++) {
      let t = per[k];
      if (t.length <= 5 && k + 1 < per.length && per[k + 1].length <= 5 && rnd() < 0.4) t = [...t, ...per[++k]];
      while (t.length > 12) { const m = 6 + Math.floor(rnd() * 7); said.push(t.slice(0, m)); t = t.slice(m); }
      said.push(t);
    }
    return { ws, said, bad };
  }

  const forms = new Set<string>();
  quran.forEach((ay) => ay.forEach((t) => t.split(' ').forEach((w) => letterForms(w).forEach((f) => f && forms.add(f)))));
  const simCache = new Map<string, Map<string, Set<string>>>();
  const know: Know = {
    inQuran: (x) => forms.has(x),
    similar: (s, a) => {
      const key = `${s}:${a}`, refs = similar[key];
      if (!refs?.length) return undefined;
      if (!simCache.has(key)) {
        const mine = new Set(quran[s - 1][a - 1].split(' ').flatMap((w) => letterForms(w)));
        simCache.set(key, new Map(refs.map((r) => { const [rs, ra] = r.split(':').map(Number); return [r, new Set(quran[rs - 1][ra - 1].split(' ').flatMap((w) => letterForms(w)).filter((f) => f && !mine.has(f)))]; })));
      }
      return simCache.get(key);
    },
  };
  const levels: Level[] = ['beginner', 'standard', 'hafiz'];
  const why: Record<string, number> = {};
  const out: string[] = [];
  for (const nk of ['clean', 'moderate', 'rough']) {
    const noise = NOISE[nk];
    for (const inject of [false, true]) {
      if (inject && nk === 'clean') continue;
      const tally = Object.fromEntries(levels.map((l) => [l, { ayat: 0, red: 0, soft: 0, cases: 0, caught: 0, softCaught: 0, missed: 0, lost: 0, slower: 0, jumps: 0 }]));
      r = seed >>> 0;
      for (let c = 0; c < N; c++) {
        const cs = makeCase(inject);
        if (inject && !cs.bad) continue;
        const heard = cs.said.map((u) => hearWords(u, noise));
        for (const lv of levels) {
          const ses = new ReciteSession(cs.ws, 0, lv, know);
          const got: Mistake[][] = [];
          let ms = 1000;
          for (const u of heard) {
            // partials growing a word or two at a time, the last word sometimes cut short, then the final
            for (let k = 1; k < u.length; k += 1 + Math.floor(rnd() * 2)) {
              const part = u.slice(0, k);
              if (rnd() < 0.3 && part[k - 1].length > 3) part[k - 1] = part[k - 1].slice(0, -2);
              ses.hear(part.join(' '), false, ms += 350);
              got.push(...ses.take());
              tally[lv].jumps += ses.takeJumps().length;
            }
            ses.hear(u.join(' '), true, ms += 350);
            got.push(...ses.take());
            tally[lv].jumps += ses.takeJumps().length;
            ms += 900;
          }
          got.push(...ses.finish());
          const T = tally[lv];
          if (!ses.found) T.lost++;
          const byAyah = new Map<string, Mistake[]>();
          for (const g of got) for (const m of g) byAyah.set(`${m.s}:${m.a}`, [...(byAyah.get(`${m.s}:${m.a}`) ?? []), m]);
          const ayat = new Set(cs.ws.map((w) => `${w.s}:${w.a}`));
          for (const key of ayat) {
            if (inject && key === `${cs.bad!.s}:${cs.bad!.a}`) continue;
            T.ayat++;
            const ms2 = byAyah.get(key) ?? [];
            if (ms2.some((m) => m.type !== 'again')) { T.red++; for (const m of ms2) if (m.type !== 'again') why[`${m.type} ${m.conf.toFixed(2)}`] = (why[`${m.type} ${m.conf.toFixed(2)}`] ?? 0) + 1; }
            else if (ms2.length) T.soft++;
            if (ms2.filter((m) => m.type !== 'again').length > 3) T.slower++;
          }
          if (inject) {
            T.cases++;
            const b = cs.bad!, ms2 = byAyah.get(`${b.s}:${b.a}`) ?? [];
            const near = ms2.filter((m) => Math.abs(m.w - b.w) <= 1 || (b.kind === 'skip' && m.w >= b.w && m.w <= b.w + 3));
            if (near.some((m) => m.type !== 'again')) T.caught++;
            else if (near.length) T.softCaught++;
            else T.missed++;
          }
        }
      }
      for (const lv of levels) {
        const T = tally[lv], pct = (a: number, b: number) => (b ? `${((100 * a) / b).toFixed(1)}%` : '-');
        out.push(`${nk.padEnd(8)} ${inject ? 'mistake' : 'correct'} ${lv.padEnd(9)} (sure ≥ ${SURE[lv]}): ` +
          `false red ${pct(T.red, T.ayat)} of ${T.ayat} ayat, soft ${pct(T.soft, T.ayat)}, slower ${T.slower}` +
          (inject ? ` | mistake caught red ${pct(T.caught, T.cases)}, soft ${pct(T.softCaught, T.cases)}, missed ${pct(T.missed, T.cases)}` : '') +
          (T.lost ? ` | place not found ${T.lost}` : '') + (T.jumps && !inject ? ` | false jumps ${T.jumps}` : ''));
      }
    }
  }
  // Ayat passed over (owner 22 Dec: "when I miss an ayah, or 5 ayat, the highlighted words disappear"): 1–5 ayat left out
  // in the middle of a range; the place must carry on after them and only their words be marked as passed over.
  if (argv.includes('jumps')) {
    for (const nk of ['clean', 'moderate', 'rough']) {
      let cases = 0, kept = 0, marked = 0, falseMarks = 0, carried = 0, total = 0, dbgN = 0;
      const dbg: Record<string, number> = {};
      r = seed >>> 0;
      for (let c = 0; c < N; c++) {
        let s = 0, n = 0;
        do { s = 1 + Math.floor(rnd() * 114); n = quran[s - 1].length; } while (n < 9);
        const a = 1 + Math.floor(rnd() * (n - 8)), k = 1 + Math.floor(rnd() * 5);
        const ws: RWord[] = [], per: string[][] = [];
        for (let x = a; x < a + 9; x++) {
          const t = words(s, x);
          t.forEach((w, i) => ws.push({ s, a: x, i, ps: [i + 1], page: 1, text: w, end: i === t.length - 1 }));
          per.push([...t]);
        }
        const skipped = new Set(Array.from({ length: k }, (_, i) => a + 2 + i));
        const said = per.filter((_, i) => !skipped.has(a + i)).flatMap((t) => { const out: string[][] = []; while (t.length > 10) { out.push(t.slice(0, 8)); t = t.slice(8); } out.push(t); return out; });
        const ses = new ReciteSession(ws, 0, 'standard', know, false);
        let ms = 1000;
        for (const u0 of said) {
          const u = hearWords(u0, NOISE[nk]);
          for (let j = 1; j < u.length; j += 1 + Math.floor(rnd() * 2)) ses.hear(u.slice(0, j).join(' '), false, ms += 350);
          ses.hear(u.join(' '), true, ms += 350);
          ms += 900;
        }
        ses.finish();
        cases++;
        const after = ws.map((w, i) => i).filter((i) => ws[i].a > a + 1 + k);
        const sn = ses.saidNow(), bad = ses.badNow();
        const got = after.filter((i) => sn.has(i)).length;
        carried += got; total += after.length;
        if (got >= 0.8 * after.length) kept++;
        const sk = ws.map((w, i) => i).filter((i) => skipped.has(ws[i].a));
        if (sk.filter((i) => bad.get(i)?.type === 'skip').length >= 0.8 * sk.length) marked++;
        falseMarks += [...bad].filter(([i, m]) => m.type === 'skip' && m.conf >= 1 && !skipped.has(ws[i].a)).length;
        if (argv.includes('debug')) for (const [i, m] of bad) if (m.type === 'skip' && m.conf >= 1 && !skipped.has(ws[i].a)) {
          const where = ws[i].a === a + 1 ? 'before' : ws[i].a === a + 2 + k ? `resume w${ws[i].i}` : ws[i].a < a + 1 ? 'early' : 'later';
          dbg[where.split(' ')[0]] = (dbg[where.split(' ')[0]] ?? 0) + 1;
          if (dbgN++ < 6 && nk === 'clean') out.push(`  ${s}:${ws[i].a} w${ws[i].i} ${where} skipped=${[...skipped]}`);
        }
      }
      const pct = (x: number, y: number) => `${((100 * x) / Math.max(1, y)).toFixed(1)}%`;
      out.push(`ayat passed over ${nk.padEnd(8)}: place carried on ${pct(kept, cases)} of ${cases} (words after ${pct(carried, total)}), ` +
        `passed-over ayat marked ${pct(marked, cases)}, sure skip marks elsewhere ${falseMarks}` + (argv.includes('debug') ? ` ${JSON.stringify(dbg)}` : ''));
    }
  }
  if (argv.includes('why')) out.push(JSON.stringify(Object.entries(why).sort((a, b) => b[1] - a[1]).slice(0, 25)));
  return out;
}
