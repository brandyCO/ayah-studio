// The hadith method (Marwan approved 22 Dec, doc "How Monaya teaches a hadith"): the lessons of a hadith taught with
// the method, stage by stage (data/hadithMethod.ts holds the plan and the content). Rules kept here:
//  - The hadith's own words come only from the course data, word for word; splitting happens at spaces.
//  - Explanations, benefits and what scholars said come from named sources (HadeethEnc's own lists for benefits).
//  - The story is met at three points only: the first lesson (Guess first), the meaning lesson (the map drawn on its
//    scene) and the live lesson (it closes the right way).
//  - Lanterns are lost only on word and memory cards; every other miss is calm and costs nothing.
import type { Hadith } from '../data/courses';
import { ct } from '../i18n/course';
import { lang } from '../i18n';
import { castName, type CastId } from './courseCast';
import { sceneId } from './courseScenes';
import { storyOf } from '../data/storyTime';
import { sayText } from '../data/courseVoice';
import { keyLine } from '../data/hadithCards';
import type { Method, PlanLesson } from '../data/hadithMethod';
import { chatOutCard, drillLines, gapEarCard, hadithCards, hadithLines, hearCard, memoryCard, mythCard, reflectCard, scenarioCard, seeded, shuffle, sortCard, storyTimeCard, totCard, type Card, type MemoryKind, type V } from './courseCards';

type HItems = { kind: 'hadith'; items: Hadith[]; foreign: string[]; farA?: string[] };
/** what a method lesson is made from */
export interface MethodCtx {
  it: HItems; c: string; u: string; no: number; lesson: PlanLesson; k: number; seed: number;
  /** Arabic interface: no Words lesson, the whole hadith memorised */ ar: boolean;
  /** memorise the whole Arabic (an option for other languages) */ whole: boolean;
  /** passed "Already know it by heart?": the memorising parts are left out */ known: boolean;
  m: Method; cast: CastId;
  /** the other method hadiths' benefits and names (wrong options with their own source), and those the learner has met */
  others: { no: number; name: string; h: string[]; why: string; title: string; met: boolean }[];
  /** the related ayah, from the bundled Quran text */ ayah?: { ar: string; tr: string; ref: string; play: () => void };
  /** recently met (a card in one of the last lessons) */ seen: (x: Card) => boolean;
}

const bare = (w: string) => w.replace(/[\u064B-\u0652\u0670\u0640«»"“”.,،:؛؟!\u200c]/g, '').replace(/[أإآٱ]/g, 'ا');
/** formats that cost a lantern when missed (word and memory cards only, the method's rule) */
export const LAMP_FMTS = new Set(['fade', 'letters', 'spell', 'pieces', 'hear', 'gapear', 'wordmean', 'wordpick', 'wordmatch']);
const fmtOf = (x: Card) => (x.fmt ?? x.k).toLowerCase().replace(/[^a-z]/g, '');

/** The lines memorised: the whole hadith for Arabic readers (or by choice), else the lines holding its key phrase
 *  (a short hadith whole). Positions in drillLines() (memoryCard's `li`). */
export function memoLines(x: Hadith, no: number, ar: boolean, whole: boolean, short: boolean): number[] {
  const D = drillLines(x), all = D.map((_, k) => k);
  if (ar || whole || short || D.length <= 1) return all;
  const key = new Set(keyLine(no, x, 'ar').ar.split(/\s+/).map(bare).filter((w) => w.length > 1));
  const lines = hadithLines(x);
  const hit = all.filter((p) => { const ws = lines[D[p]].map(bare); return ws.filter((w) => key.has(w)).length * 2 >= Math.min(ws.length, key.size); });
  return hit.length ? hit : [0];
}

// ---------- the cards ----------
/** "Already know it by heart?": yes = a quick recall (no lanterns); passed, the memorising lessons are skipped. */
export function knowCard(x: Hadith, i: number, no: number, recall: Card[]): Card {
  return { k: 'choice', key: `know:${no}`, item: i, fmt: 'know', prompt: ct('c.mknowQ'), body: [{ t: 'kicker', s: ct('c.mknowK') }, { t: 'coach', s: ct('c.mknowLine') }],
    opts: [{ label: ct('c.mknowYes') }, { label: ct('c.mknowNo') }], right: -1, know: recall.map((y) => ({ ...y, noLamp: true, kt: true }) as Card) };
}
/** Guess first (story point 1): the story, then a guess before the hadith is met; never graded. */
function guessCard(it: HItems, i: number, no: number, seed: number): Card | null {
  const st = storyTimeCard(it, i, no, 0, seed);
  return st ? { ...st, key: `guess:${no}`, fmt: 'guess', hook: true, prompt: ct('c.mguessQ'), body: [{ t: 'kicker', s: ct('c.mguessK') }, ...((st.k === 'choice' && st.body) ? st.body.slice(1) : [])] } as Card : null;
}
/** Its place: what scholars said about this hadith, with who said it. */
const placeCard = (m: Method, no: number): Card => ({ k: 'read', key: `place:${no}`, item: -1, view: [{ t: 'kicker', s: ct('c.mplaceK') }, { t: 'lead', s: m.place.s }, { t: 'small', s: m.place.by }] });
/** Tap the words: the hadith as written, its key words marked with their meaning (a tap shows it). */
function tapCard(x: Hadith, i: number, m: Method, no: number): Card {
  const keys = m.words.map((w) => ({ b: bare(w.ar), m: w.m }));
  const gl = x.a.split(' ').map((w) => keys.find((y) => y.b === bare(w))?.m ?? null);
  return { k: 'read', key: `tapw:${no}`, item: i, view: [{ t: 'kicker', s: ct('c.mtapK') }, { t: 'coach', s: ct('c.mtapLine') }, { t: 'box', cls: 'cc-quote', kids: [{ t: 'ar', s: x.a, size: 'block', gl }] }] };
}
/** Key words (Arabic, root, meaning and, for other languages, how it sounds), with their voice. */
function wordsCard(x: Hadith, m: Method, no: number, from: number, n: number, ar: boolean): Card | null {
  const ws = m.words.slice(from, from + n);
  if (!ws.length) return null;
  const view: V[] = [{ t: 'kicker', s: ct(ar ? 'c.mrareK' : 'c.mwordsK') }, { t: 'words', items: ws.map((w) => [w.ar, w.m, [w.tl, ct('c.mroot', { r: w.root })].filter(Boolean).join(' · ')] as [string, string, string]) }];
  if (x.say) view.push({ t: 'play', play: () => { let k = 0; const go = () => { if (k < ws.length) void Promise.resolve(sayText(String(x.id), ws[k++].ar)).then(() => setTimeout(go, 250)); }; go(); } });
  return { k: 'read', key: `words:${no}:${from}`, item: -1, view };
}
function wordMean(m: Method, no: number, k: number, rnd: () => number): Card {
  const w = m.words[k], wrong = shuffle(m.words.filter((_, j) => j !== k), rnd).slice(0, 2);
  const opts = shuffle([w, ...wrong], rnd);
  return { k: 'choice', key: `wm:${no}:${k}`, item: 0, fmt: 'wordmean', prompt: ct('c.mwmQ'), body: [{ t: 'ar', s: w.ar, size: 'huge' }],
    opts: opts.map((o) => ({ label: o.m, note: o === w ? undefined : `${o.ar} = ${o.m}` })), right: opts.indexOf(w) };
}
function wordPick(m: Method, no: number, k: number, rnd: () => number): Card {
  const w = m.words[k], opts = shuffle([w, ...shuffle(m.words.filter((_, j) => j !== k), rnd).slice(0, 2)], rnd);
  return { k: 'choice', key: `wp:${no}:${k}`, item: 0, fmt: 'wordpick', prompt: ct('c.mwpQ', { m: w.m }), opts: opts.map((o) => ({ label: o.ar, ar: true, note: o === w ? undefined : o.m })), right: opts.indexOf(w) };
}
function wordMatch(m: Method, no: number, from: number, rnd: () => number): Card {
  const ws = shuffle(m.words, rnd).slice(0, 4);
  return { k: 'match', key: `wx:${no}:${from}`, item: 0, fmt: 'wordmatch', prompt: ct('c.mwxQ'), pairs: ws.map((w) => [{ label: w.ar, ar: true }, { label: w.m }]) };
}
/** Quick question (Bukhari 67: he asked what they knew, to get their attention): one tap before the core meaning,
 *  never graded; the next card answers it. */
function quickCard(m: Method, no: number, others: MethodCtx['others'], rnd: () => number): Card | null {
  const titles = [m.map.title, ...others.map((o) => o.title).filter((t) => t && t !== m.map.title)].slice(0, 3);
  if (titles.length < 2) return null;
  return { k: 'choice', key: `quick:${no}`, item: 0, fmt: 'quick', prompt: ct('c.mquickQ'), body: [{ t: 'kicker', s: ct('c.mquickK') }], opts: shuffle(titles, rnd).map((label) => ({ label })), right: -1, quick: true, noLamp: true, calm: true };
}
/** Core meaning: three short steps beside the character. */
const coreCard = (m: Method, no: number): Card => ({ k: 'read', key: `core:${no}`, item: -1, view: [{ t: 'kicker', s: ct('c.mcoreK') }, { t: 'coach', s: ct('c.mcoreLine') }, { t: 'flow', items: [...m.core] }] });
/** The hadith map (story point 2): drawn on the story's scene, then rebuilt by putting its parts in order. */
function mapCard(x: Hadith, m: Method, no: number, cast: CastId): Card {
  const sid = sceneId(String(x.id), false, cast);
  return { k: 'read', key: `map:${no}`, item: -1, view: [{ t: 'kicker', s: ct('c.mmapK') }, ...(sid ? [{ t: 'scene' as const, id: sid }] : []), { t: 'cast', id: cast, name: castName(cast), s: m.mapLine }, { t: 'flow', items: m.map.parts, arrows: true, title: m.map.title }] };
}
const mapOrder = (m: Method, no: number): Card => ({ k: 'order', key: `mapo:${no}`, item: 0, fmt: 'maporder', prompt: ct('c.mmapQ', { t: m.map.title }), pieces: m.map.parts, ar: false, noLamp: true, calm: true });
/** Why? (the meaning bank): the best answer first in the data; the why shown after any answer. */
function whyCard(m: Method, no: number, k: 0 | 1, rnd: () => number): Card {
  const a = m.why[k], order = shuffle(a.opts.map((_, j) => j), rnd);
  return { k: 'choice', key: `why:${no}:${k}`, item: 0, fmt: 'why', prompt: a.q, body: [{ t: 'kicker', s: ct('c.mwhyK') }], opts: order.map((j) => ({ label: a.opts[j] })), right: order.indexOf(0), why: a.ex, whyAll: true, noLamp: true, calm: true };
}
/** Benefits: one of HadeethEnc's own lessons of this hadith among lessons of the other hadiths; each option shows where
 *  it comes from after the answer. */
function benefitCard(x: Hadith, i: number, no: number, k: number, others: MethodCtx['others'], rnd: () => number): Card | null {
  const own = (x.h ?? []).filter((s) => s && s.length <= 150), mine = own[k % Math.max(1, own.length)];
  const pool = others.flatMap((o) => (o.h ?? []).filter((s) => s && s.length <= 150).map((s) => ({ s, name: o.name })));
  if (!mine || pool.length < 2) return null;
  const wrong = shuffle(pool, rnd).slice(0, 2), opts = shuffle([{ s: mine, name: '' }, ...wrong], rnd);
  return { k: 'choice', key: `ben:${no}:${k}`, item: i, fmt: 'benefit', prompt: ct('c.mbenQ'), body: [{ t: 'kicker', s: ct('c.mbenK') }],
    opts: opts.map((o) => ({ label: o.s, note: o.name ? ct('c.mbenOf', { n: o.name }) : undefined })), right: opts.findIndex((o) => !o.name), why: ct('c.mbenSrc'), whyAll: true, noLamp: true, calm: true };
}
/** The story closes the right way (story point 3): the lesson's last screen. */
function storyEnd(x: Hadith, m: Method, no: number): Card | null {
  const st = storyOf(no, 0, lang());
  if (!st || !m.ending.length) return null;
  const eid = sceneId(String(x.id), true, st.s.cast);
  return { k: 'read', key: `ending:${no}`, item: -1, view: [{ t: 'kicker', s: ct('c.mendK') }, ...(eid ? [{ t: 'scene' as const, id: eid }] : []), { t: 'cast', id: st.s.cast, name: castName(st.s.cast), s: m.ending.join('\n\n') }] };
}
/** Try it today: a "when… then I will…" plan picked from three (any pick is right; it is asked about tomorrow). */
function planCard(m: Method, no: number, rnd: () => number): Card {
  const order = shuffle([0, 1, 2], rnd);
  return { k: 'choice', key: `plan:${no}`, item: 0, fmt: 'plan', prompt: ct('c.mplanQ'), body: [{ t: 'kicker', s: ct('c.mplanK') }, { t: 'coach', s: ct('c.mplanLine') }], opts: order.map((j) => ({ label: m.plans[j] })), right: -1, plans: true };
}
/** Connect: a related ayah (the bundled Quran text) and why the two belong together. */
function connectCard(m: Method, no: number, ctx: MethodCtx, rnd: () => number): Card | null {
  const ay = ctx.ayah, wrong = ctx.others.map((o) => o.why).filter((s) => s && s !== m.connect.why).slice(0, 2);
  if (!ay || wrong.length < 2) return null;
  const opts = shuffle([m.connect.why, ...wrong], rnd);
  return { k: 'choice', key: `conn:${no}`, item: 0, fmt: 'connect', prompt: ct('c.mconnQ'), body: [{ t: 'kicker', s: ct('c.mconnK') }, { t: 'box', cls: 'cc-ayah', kids: [{ t: 'ar', s: ay.ar, size: 'mid', quran: true }, { t: 'tr', s: ay.tr }, { t: 'small', s: ay.ref }, { t: 'play', play: ay.play }] }],
    opts: opts.map((label) => ({ label })), right: opts.indexOf(m.connect.why), why: m.connect.why, whyAll: true, noLamp: true, calm: true };
}
/** Which hadith fits? (once the learner has met two or more method hadiths) */
function fitsCard(m: Method, no: number, k: number, others: MethodCtx['others'], rnd: () => number): Card | null {
  const met = others.filter((o) => o.met);
  if (!met.length) return null;
  const opts = shuffle([{ no, name: m.name }, ...shuffle(met, rnd).slice(0, 2)], rnd);
  return { k: 'choice', key: `fits:${no}:${k}`, item: 0, fmt: 'fits', prompt: ct('c.mfitsQ'), body: [{ t: 'coach', s: m.fits[k % 2] }], opts: opts.map((o) => ({ label: o.name })), right: opts.findIndex((o) => o.no === no), noLamp: true, calm: true };
}
/** Explain it to a friend: the friend asks in the chat; the clearest answer is right; they reply. */
function explainCard(m: Method, no: number, rnd: () => number): Card {
  const e = m.explain, order = shuffle([0, 1, 2], rnd), who = castName(e.cast);
  return { k: 'choice', key: `expl:${no}`, item: 0, fmt: 'explain', prompt: ct('c.mexplQ', { n: who }), body: [{ t: 'small', s: who }, { t: 'chat', lines: [[0, e.ask]], ar: lang() === 'ar' }],
    opts: order.map((j) => ({ label: e.opts[j] })), right: order.indexOf(0), noLamp: true, calm: true, scene: { id: e.cast, who, re: [e.re, ct('c.mexplTry')] } };
}
/** The Boss's real-life situation. */
function bossCard(m: Method, no: number, rnd: () => number): Card {
  const a = m.boss, order = shuffle([0, 1, 2], rnd);
  return { k: 'choice', key: `boss:${no}`, item: 0, fmt: 'situation', prompt: a.q, opts: order.map((j) => ({ label: a.opts[j] })), right: order.indexOf(0), why: a.ex, whyAll: true, noLamp: true, calm: true };
}

// ---------- a lesson ----------
/** The cards of one method lesson (before the due reviews and the speaking card, which prepareLesson adds), and the
 *  card it ends on (the story closing, in the live lesson). */
export function methodLesson(x: MethodCtx): { cards: Card[]; end?: Card; job: string } {
  const { it, no, m, lesson, seed } = x, h = it.items[0], rnd = seeded(seed), i = 0;
  const D = drillLines(h), short = D.length <= 2;
  const memo = memoLines(h, no, x.ar, x.whole, short);
  const ok = (cd: Card | null | undefined): cd is Card => !!cd && !x.seen(cd);
  const out: Card[] = [];
  // questions on the hadith from its own card set: each of another kind (never two choices next to each other)
  const used = new Set<string>();
  const asks = (round: number, n: number) => {
    const pool = hadithCards(it.items, i, round, rnd, it.foreign).filter((y) => y.k !== 'read' && !y.inl && ok(y));
    const pick: Card[] = [];
    const lastQ = [...out].reverse().find((z) => z.k !== 'read' && !z.hook && !z.know);
    for (const y of pool) { if (pick.length >= n) break; const f = fmtOf(y); if (pick.some((z) => fmtOf(z) === f) || (!pick.length && lastQ && fmtOf(lastQ) === f) || used.has(y.key)) continue; pick.push(y); used.add(y.key); }
    return pick;
  };
  const mem = (kind: MemoryKind, p: number, lv: number) => memoryCard(h, i, kind, memo[((p % memo.length) + memo.length) % memo.length], lv, rnd);
  let end: Card | undefined;
  const first = x.k === 0;
  for (const st of lesson.st) {
    if (st === 'meet') {
      if (first && !x.known) {
        // the adaptive check's pool: every key line in two recall formats; it asks the one nearest a 50 % chance each
        // time and stops once it is sure (at most 8, courseModel Adaptive)
        const kinds: MemoryKind[] = x.ar || x.whole ? ['fade', 'spell'] : ['letters', 'fade'];
        out.push(knowCard(h, i, no, memo.flatMap((p) => kinds.map((kd) => memoryCard(h, i, kd, p, kd === 'spell' ? 0 : 3, rnd, true))).filter((y): y is Card => !!y)));
      }
      const g = guessCard(it, i, no, seed + 3); if (g) out.push(g);
      out.push(...hadithCards(it.items, i, 0, rnd, it.foreign).filter((y) => y.k === 'read' || y.inl));
      out.push(placeCard(m, no), tapCard(h, i, m, no), ...asks(1, 2));
      const hc = hearCard(it, i, memo[0], seed + 11); if (ok(hc)) out.push(hc);
      if (lesson.st.length === 1) { const p = mem('pieces', 0, 0); if (ok(p)) out.push(p); }
    } else if (st === 'words') {
      out.push(...[wordsCard(h, m, no, 0, 3, false)].filter(ok), wordMean(m, no, 0, rnd), wordPick(m, no, 1, rnd),
        ...[wordsCard(h, m, no, 3, 3, false)].filter(ok), wordMean(m, no, 4, rnd), wordMatch(m, no, 0, rnd), wordPick(m, no, 5, rnd));
      const p = mem('pieces', 1, 0); if (ok(p)) out.push(p);
    } else if (st === 'meaning') {
      if (x.ar) out.push(...[wordsCard(h, m, no, 3, 3, true)].filter(ok), wordMean(m, no, 3 + Math.floor(rnd() * 3), rnd));
      const qq = quickCard(m, no, x.others, rnd); if (qq) out.push(qq);
      out.push(coreCard(m, no), mapCard(h, m, no, storyOf(no, 0, lang())?.s.cast ?? x.cast), mapOrder(m, no), whyCard(m, no, 0, rnd));
      const b = benefitCard(h, i, no, 0, x.others, rnd); if (b) out.push(b);
      const my = mythCard(it, i, no, 0); if (ok(my)) out.push({ ...my, noLamp: true, calm: true });
      out.push(...asks(2, 1));
    } else if (st === 'keep') {
      if (x.known) continue;
      const [pk, pn] = lesson.part ?? [1, 1];
      // this part's lines (at most three new ones, doc "From idea to screen"), each met three times (Bukhari 95): built,
      // heard, recalled, in rounds so the same line always has two other cards between
      const per = Math.max(1, Math.ceil(memo.length / pn)), mine = memo.slice((pk - 1) * per, pk * per);
      const n: Record<string, number> = {}, onLine: Record<number, Set<string>> = {};
      const take = (p: number, cands: (() => Card | null)[]) => {
        for (const f of cands) {
          const y = f(); if (!y || !ok(y)) continue;
          const fm = fmtOf(y), l = (onLine[p] ??= new Set());
          if ((n[fm] ?? 0) >= 2 || l.has(fm)) continue;
          n[fm] = (n[fm] ?? 0) + 1; l.add(fm); return y;
        }
        return null;
      };
      const lv = Math.min(3, pk);
      const P = (kind: MemoryKind, p: number, l = 0) => () => memoryCard(h, i, kind, p, l, rnd);
      const build = mine.map((p, k) => take(p, k % 2 ? [P('letters', p), P('pieces', p)] : [P('pieces', p), P('letters', p)]));
      const hear = mine.map((p, k) => take(p, [...(k % 2 ? [() => gapEarCard(it, i, p, seed + 13 + k), () => hearCard(it, i, p, seed + 17 + k)] : [() => hearCard(it, i, p, seed + 17 + k), () => gapEarCard(it, i, p, seed + 13 + k)]), P('letters', p, 1), P('pieces', p, 1)]));
      const recall = mine.map((p, k) => take(p, k % 2 ? [P('spell', p), P('fade', p, lv), P('letters', p, 2)] : [P('fade', p, lv), P('spell', p), P('letters', p, 2)]));
      const rounds = [build, hear, recall].map((r) => r.filter((y): y is Card => !!y));
      // between the rounds, other cards so the same line always has two cards between (a single key line: two each):
      // questions on the meaning, then the key words again (variety, rule 7)
      const gap = Math.max(1, 3 - mine.length);
      const fill: Card[] = [...asks(3, 3)];
      if (fill.length < gap * 2) fill.push(...asks(2, gap * 2 - fill.length));
      { const wx = wordMatch(m, no, 1 + pk, rnd); if (ok(wx)) { n.wordmatch = 1; fill.push(wx); } }
      for (const j of shuffle(m.words.map((_, k) => k), rnd)) { if (fill.length >= gap * 2 + 1) break; const y = (j % 2 ? wordPick : wordMean)(m, no, j, rnd); if (ok(y) && (n[fmtOf(y)] ?? 0) < 1 && !fill.some((z) => fmtOf(z) === fmtOf(y))) { n[fmtOf(y)] = 1; fill.push(y); } }
      out.push(...rounds[0], ...fill.splice(0, gap), ...rounds[1], ...fill.splice(0, mine.length >= 3 ? 0 : gap), ...rounds[2]);
      if (lesson.st.length === 1 && fill.length) out.push(fill[0]);
    } else if (st === 'live') {
      const sc = scenarioCard(it, i, no, 0, x.cast, seed + 41); if (ok(sc)) out.push({ ...sc, noLamp: true, calm: true });
      const co = chatOutCard(it, i, no, 0); if (ok(co)) out.push(co);
      out.push(explainCard(m, no, rnd), planCard(m, no, rnd));
      const rf = reflectCard(it, i); if (rf) out.push(rf);
      end = storyEnd(h, m, no) ?? undefined;
    } else if (st === 'connect') {
      const cn = connectCard(m, no, x, rnd); if (cn) out.push(cn);
      const f = fitsCard(m, no, 0, x.others, rnd); if (f) out.push(f);
      const t = sortCard(it, i, seed + 37) ?? totCard(it, i, seed + 31); if (ok(t)) out.push({ ...t, noLamp: true });
    }
  }
  // lanterns only on word and memory cards; a miss anywhere else is calm and costs nothing
  for (const y of out) if (y.k !== 'read' && !LAMP_FMTS.has(fmtOf(y))) { y.noLamp = true; y.calm = true; }
  const job = x.known && lesson.st.every((s) => s === 'keep') ? 'c.mjobKeep' : lesson.st.includes('keep') && !x.known
    ? (lesson.part && lesson.part[0] < lesson.part[1] ? 'c.mjobPart' : 'c.mjobKeep')
    : lesson.st.includes('live') ? 'c.mjobLive' : lesson.st.includes('connect') ? 'c.mjobConnect' : lesson.st.includes('meaning') ? 'c.mjobMeaning' : lesson.st.includes('words') ? 'c.mjobWords' : 'c.mjobMeet';
  return { cards: paced(out), end, job };
}

/** The Boss (the hadith's last lesson): the memorised lines recalled the hardest ways not met lately, the second Why?,
 *  one more benefit, a new real-life situation, Which hadith fits? once others are met, and the whole hadith to end on. */
export function methodBossLesson(x: MethodCtx): Card[] {
  const { it, no, m } = x, rnd = seeded(x.seed + 7), h = it.items[0], i = 0;
  const D = drillLines(h), memo = memoLines(h, no, x.ar, x.whole, D.length <= 2);
  const pick = memo.length <= 4 ? memo : [0, 1, 2, 3].map((k) => memo[Math.round((k * (memo.length - 1)) / 3)]);
  const KINDS: [MemoryKind, number][] = [['fade', 3], ['letters', 3], ['spell', 0], ['pieces', 2]];
  const out: Card[] = [];
  const per = pick.length <= 2 ? 2 : 1;
  let r = Math.floor(rnd() * KINDS.length);
  pick.forEach((p) => {
    for (let n = 0; n < per; n++) {
      for (let t = 0; t < KINDS.length; t++) {
        const [kind, lv] = KINDS[r++ % KINDS.length], y = memoryCard(h, i, kind, p, lv, rnd);
        if (y && !x.seen(y) && !out.some((z) => z.key === y.key)) { out.push(y); break; }
      }
    }
  });
  const ge = gapEarCard(it, i, memo[memo.length - 1], x.seed + 19); if (ge && !x.seen(ge)) out.push(ge);
  out.push(whyCard(m, no, 1, rnd));
  const b = benefitCard(h, i, no, 1, x.others, rnd); if (b) out.push(b);
  out.push(bossCard(m, no, rnd));
  const f = fitsCard(m, no, 1, x.others, rnd); if (f) out.push(f);
  for (const y of out) if (y.k !== 'read' && !LAMP_FMTS.has(fmtOf(y))) { y.noLamp = true; y.calm = true; }
  const whole = hadithCards(it.items, i, 0, rnd, it.foreign).find((y) => y.k === 'read' && y.key.startsWith('hadith:'));
  return [...paced(out), ...(whole ? [{ ...whole, key: `${whole.key}:boss` }] : [])];
}

const isQ = (y: Card) => y.k !== 'read' && !y.reflect && !y.chatOut && !y.hook && !y.know;
/** a question that breaks a neighbour rule: the same format next to it, or its line again within two cards */
const same = (a: Card, b: Card) => a.ln != null && a.ln === b.ln && a.item === b.item && a.from === b.from;
const bad = (a: Card[], k: number) => {
  const y = a[k]; if (!y || !isQ(y)) return false;
  if (y.ln != null) { let q = 0; for (let j = k - 1; j >= 0 && q < 2; j--) { if (same(a[j], y) && isQ(a[j])) return true; if (isQ(a[j]) || a[j].k === 'read') q++; } }
  const prev = a.slice(0, k).reverse().find(isQ), next = a.slice(k + 1).find(isQ);
  return (!!prev && fmtOf(prev) === fmtOf(y)) || (!!next && fmtOf(next) === fmtOf(y)) || (!!next && same(next, y) && a.indexOf(next) - k <= 2);
};
const badN = (a: Card[]) => a.reduce((n, _, t) => n + (bad(a, t) ? 1 : 0), 0);

/** The repetition limits inside one lesson (doc "How Monaya teaches a hadith", Repetition limits): no format more than
 *  twice; a phrase (one line of the hadith) at most 3 times with at least 2 other cards between; never two of one
 *  format in a row when another fits. Teaching screens and the know-it check stay where they are. */
export function paced(cs: Card[]): Card[] {
  const per = new Map<string, number>(), ln = new Map<number, number>();
  const kept = cs.filter((y) => {
    if (!isQ(y)) return true;
    const f = fmtOf(y), n = per.get(f) ?? 0; if (n >= 2) return false;
    if (y.ln != null) { const l = ln.get(y.ln) ?? 0; if (l >= 3) return false; ln.set(y.ln, l + 1); }
    per.set(f, n + 1); return true;
  });
  // the lesson keeps its order (teaching before the questions on it); a question that breaks a neighbour rule swaps
  // with a later question that fits there, else (a phrase too close) waits for another lesson
  const out = kept.slice();
  for (let pass = 0; pass < 3; pass++) for (let k = 0; k < out.length; k++) {
    if (!bad(out, k) || out[k].inl) continue;
    let fixed = false; const before = badN(out);
    for (let j = k + 1; j < out.length && !fixed; j++) {
      if (!isQ(out[j]) || out[j].inl) continue;
      [out[k], out[j]] = [out[j], out[k]];
      if (badN(out) < before) fixed = true; else [out[k], out[j]] = [out[j], out[k]];
    }
    if (!fixed && pass === 2 && out[k].ln != null && !out[k].inl) { out.splice(k, 1); k--; }
  }
  return out;
}

/** No format opens two lessons in a row (doc, Repetition limits): when this lesson's first question has the format the
 *  last one opened with, it swaps with a later question that keeps every neighbour rule. Returns the format it opens with. */
export function openOther(cs: Card[], last: string): string {
  const q = cs.findIndex((y) => isQ(y) && !y.inl);
  if (q < 0) return last;
  if (fmtOf(cs[q]) === last) {
    const base = badN(cs);
    for (let j = q + 1; j < cs.length; j++) {
      if (!isQ(cs[j]) || cs[j].inl || fmtOf(cs[j]) === last) continue;
      [cs[q], cs[j]] = [cs[j], cs[q]];
      if (badN(cs) <= base) break;
      [cs[q], cs[j]] = [cs[j], cs[q]];
    }
  }
  return fmtOf(cs[q]);
}

/** Puts a card (a due review) into a lesson near `at`, where it breaks no neighbour rule (the nearest such place). */
export function placeIn(cs: Card[], y: Card, at: number, end = cs.length) {
  const base = badN(cs);
  for (let d = 0; d <= cs.length; d++) for (const p of [at + d, at - d]) {
    if (p < 1 || p > end || (d === 0 && p !== at + d)) continue;
    cs.splice(p, 0, y);
    if (badN(cs) <= base) return;
    cs.splice(p, 1);
  }
  let best = Math.min(at, end), bn = Infinity;
  for (let p = 1; p <= end; p++) { cs.splice(p, 0, y); const n = badN(cs); cs.splice(p, 1); if (n < bn) { bn = n; best = p; } }
  cs.splice(best, 0, y);
}
