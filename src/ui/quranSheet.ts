// A sheet unit's lessons ("Understand the Quran", Al-Fatiha pilot, Marwan 14 Dec): the cards of each lesson made from
// its lesson sheet (src/data/quranSheets.ts), every Arabic word taken from the bundled text by its reference.
// The unit's 28 steps: coins 1–4 are the four lessons (round 1 the whole sheet lesson, rounds 2–4 practice of it),
// coin 5 the review, coin 6 meanings across the surah, coin 7 the surah from memory; then the boss.
// Respect (lesson-rules): a miss on the Quran's words is calm ("Here's how it goes", no red); lamps go only on word and
// memory cards; the first try of a sheet lesson's question is free; every graded card says its one-line why.
import type { Hd, L2, R, Sheet, SheetCard, W } from '../data/quranSheets';
import { say2 } from '../data/quranSheets';
import { ct } from '../i18n/course';
import { ayahCard, ayahCards, ayahWords, seeded, shuffle, type Ayah, type Card, type Opt, type V } from './courseCards';
import { castName } from './courseCast';
import { quranPic } from './quranPics';

/** What a sheet's cards need besides the sheet: its ayat (and those it quotes), its hadiths, and how to play a range. */
export interface SheetCtx {
  sheet: Sheet;
  ayat: Map<string, Ayah>;
  hd: Map<number, { t: string; a: string }>;
  lang: string;
  /** the phone can follow a recitation (else recite cards become first-letter cards) */ hear: boolean;
  playR: (s: number, a: number, b: number) => void;
}

/** Every ayah a sheet shows: its passage, and each one a card quotes or points to. */
export function sheetRanges(sh: Sheet): R[] {
  const out = new Map<string, R>();
  const addW = (w: W) => out.set(`${w[0]}:${w[1]}`, [w[0], w[1], w[1]]);
  const addR = (r: R) => { for (let a = r[1]; a <= r[2]; a++) out.set(`${r[0]}:${a}`, [r[0], a, a]); };
  const isW = (x: unknown): x is W => Array.isArray(x) && x.length === 3 && x.every((n) => typeof n === 'number');
  addR(sh.r);
  const s = sh.r[0];
  for (const c of [...sh.lessons.flatMap((l) => l.cards), ...sh.reviewCards, ...sh.boss]) {
    for (const v of Object.values(c)) {
      if (isW(v)) addW(v);
      else if (Array.isArray(v)) for (const y of v) { if (isW(y)) addW(y); else if (Array.isArray(y) && isW(y[0])) addW(y[0]); }
    }
    if ('r' in c) addR(c.r);
    if ('a' in c) addR([s, c.a[1], c.a[1]]);
    if (c.f === 'myth' && 'r' in c.by) addR(c.by.r);
  }
  return [...out.values()];
}
/** Every hadith a sheet shows. */
export function sheetHadiths(sh: Sheet): Hd[] {
  const all: Hd[] = [...sh.standing, sh.close];
  for (const c of [...sh.lessons.flatMap((l) => l.cards), ...sh.reviewCards, ...sh.boss]) {
    if (c.f === 'hadith') all.push(c.hd);
    if (c.f === 'myth' && 'hd' in c.by) all.push(c.by.hd);
  }
  return all.filter((x, k) => all.findIndex((y) => y.id === x.id) === k);
}

const box = (cls: string, ...kids: (V | null | false)[]): V => ({ t: 'box', cls, kids: kids.filter(Boolean) as V[] });
const TRY = 'quranTry';
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
/** "Try it today": kept so the next lesson on a later day asks how it went. */
export function keepTry(t: L2) { try { localStorage.setItem(TRY, JSON.stringify({ t, day: today() })); } catch { /* private mode */ } }
function pendingTry(): L2 | null {
  try { const x = JSON.parse(localStorage.getItem(TRY) ?? 'null') as { t: L2; day: string } | null; return x && x.day !== today() ? x.t : null; } catch { return null; }
}
export function tryAsked() { try { localStorage.removeItem(TRY); } catch { /* ignore */ } }

/** Graded formats that cost a lamp when missed (word and memory cards only). */
const LAMP = new Set(['mean', 'pic', 'root', 'match', 'gap', 'order', 'spell', 'letters']);
/** Formats asked on the Quran's own words: a miss is shown calmly. */
const CALM = new Set(['gap', 'order', 'spell', 'letters', 'which', 'spot', 'meanings']);
const UNGRADED = new Set(['hear', 'core', 'deeper', 'hadith', 'try', 'reflect', 'recite']);

export function sheetCards(x: SheetCtx, step: number, seed: number, rounds: number, unitRounds: number): Card[] {
  const sh = x.sheet, rnd = seeded(seed), L = (t: L2) => say2(t, x.lang), s = sh.r[0];
  const ay = (si: number, a: number) => x.ayat.get(`${si}:${a}`);
  const words = (si: number, a: number) => { const y = ay(si, a); return y ? ayahWords(y.words) : []; };
  const wd = (w: W) => words(w[0], w[1])[w[2]] ?? '';
  const itemOf = (si: number, a: number) => (si === s ? a - sh.r[1] : 0);
  const refOf = (r: R) => { const y = ay(r[0], r[1]); return y ? (r[2] > r[1] ? y.ref.replace(/(\d+)\s*$/, `$1–${r[2]}`) : y.ref) : ''; };
  /** the ayat as written (each with its own ayah number, as in the bundled text) */
  const textOf = (r: R) => { const out: string[] = []; for (let a = r[1]; a <= r[2]; a++) { const y = ay(r[0], a); if (y) out.push(y.words.join(' ')); } return out.join(' '); };
  const bareOf = (r: R) => { const out: string[] = []; for (let a = r[1]; a <= r[2]; a++) out.push(...words(r[0], a)); return out.join(' '); };
  const quote = (ws: W[]): V => box('cc-quote', { t: 'ar', s: ws.map(wd).join(' '), size: 'big', quran: true }, { t: 'small', s: ay(ws[0][0], ws[0][1])?.ref ?? '' });
  const playV = (r: R): V => ({ t: 'play', play: () => x.playR(r[0], r[1], r[2]) });
  const pair = (right: string, wrong: string[], ar = false, notes?: string[]) => {
    const all = shuffle([right, ...wrong], rnd);
    return { opts: all.map((label) => ({ label, ar, note: notes ? notes[[right, ...wrong].indexOf(label)] || undefined : undefined }) as Opt), right: all.indexOf(right) };
  };
  const hadithV = (h: Hd, kicker: string): V | null => {
    const d = x.hd.get(h.id);
    if (!d) return null;
    return box('cc-hadith', { t: 'kicker', s: kicker },
      { t: 'ar', s: d.a, size: 'block' },
      x.lang === 'ar' ? null : { t: 'tr', s: d.t },
      { t: 'small', s: ct('c.source', { s: L(h.src) }) });
  };

  /** One sheet card as a lesson card; `k` its place (for its key), `free` the first try costs nothing. */
  const make = (c: SheetCard, k: string, free: boolean): Card | null => {
    const key = `qs:${s}:${k}`, why = 'why' in c && c.why ? L(c.why) : undefined;
    const base = { key, fmt: c.f, why, whyAll: true, free: free && !UNGRADED.has(c.f), noLamp: !LAMP.has(c.f), calm: CALM.has(c.f) };
    switch (c.f) {
      case 'hear': {
        const out: V[] = [];
        for (let a = c.r[1]; a <= c.r[2]; a++) { const y = ay(c.r[0], a); if (y) out.push(ayahCard(y)); }
        return out.length ? { k: 'read', key, fmt: 'hear', item: itemOf(c.r[0], c.r[1]), view: out } : null;
      }
      case 'core': return { k: 'read', key, fmt: 'core', item: -1, view: [{ t: 'kicker', s: ct('c.core') }, { t: 'lead', s: L(c.t) }] };
      case 'mean': {
        const p = pair(L(c.right), c.wrong.map(L));
        return { ...base, k: 'choice', item: itemOf(c.w[0][0], c.w[0][1]), prompt: ct('c.qWordMeans'), body: [quote(c.w)], ...p };
      }
      case 'pic': {
        const ids = shuffle([c.right, ...c.wrong], rnd);
        return { ...base, k: 'choice', item: itemOf(c.w[0][0], c.w[0][1]), prompt: c.ask ? L(c.ask) : ct('c.qPic'), body: [quote(c.w)],
          opts: ids.map((id, n) => ({ label: String(n + 1), pic: quranPic(id) })), right: ids.indexOf(c.right) };
      }
      case 'root': {
        const all = [c.right, ...c.wrong], order = shuffle(all, rnd);
        return { ...base, k: 'choice', item: itemOf(c.w[0], c.w[1]), prompt: ct('c.qRoot', { r: c.root }), body: [quote([c.w])],
          opts: order.map(([w, m]) => ({ label: w, ar: true, note: `${w} = ${L(m)}` })), right: order.indexOf(c.right) };
      }
      case 'match': {
        const pairs = c.ws.map(([w, m]) => [{ label: wd(w), ar: true }, { label: L(m) }] as [Opt, Opt]);
        return { ...base, k: 'match', item: itemOf(c.ws[0][0][0], c.ws[0][0][1]), prompt: ct('c.qMatch'), pairs };
      }
      case 'build': {
        const ws = words(s, c.a[1]);
        return { ...base, k: 'order', item: itemOf(s, c.a[1]), prompt: ct('c.qBuild'), body: [box('cc-quote', { t: 'ar', s: ws.join(' '), size: 'block', quran: true }, { t: 'small', s: ay(s, c.a[1])?.ref ?? '' })],
          pieces: c.tiles.map(L), extra: c.extra.map(L), ar: false };
      }
      case 'order': {
        const ws = words(s, c.a[1]), y = ay(s, c.a[1]);
        if (ws.length < 2 || new Set(ws).size !== ws.length) return null;
        return { ...base, k: 'order', item: itemOf(s, c.a[1]), prompt: ct('c.qOrder'), body: [box('cc-quote', { t: 'tr', s: y?.tr ?? '', dir: y?.trDir }, { t: 'small', s: y?.ref ?? '' }), playV([s, c.a[1], c.a[1]])], pieces: ws, ar: true };
      }
      case 'gap': {
        const ws = words(s, c.a[1]), y = ay(s, c.a[1]);
        if (!ws[c.at]) return null;
        const p = pair(ws[c.at], c.wrong.map(wd), true);
        const play = () => x.playR(s, c.a[1], c.a[1]);
        return { ...base, k: 'choice', item: itemOf(s, c.a[1]), prompt: ct('c.qFill'), auto: play,
          body: [box('cc-listen', { t: 'play', play }), box('cc-quote', { t: 'ar', s: [...ws.slice(0, c.at), '＿＿', ...ws.slice(c.at + 1)].join(' '), size: 'block', quran: true }, { t: 'small', s: y?.ref ?? '' })], ...p };
      }
      case 'tot': {
        const lab = (v: L2 | W) => (Array.isArray(v) ? { label: wd(v), ar: true } : { label: L(v) });
        const first = rnd() < 0.5, a = lab(c.right), b = lab(c.wrong);
        return { ...base, k: 'choice', item: 0, prompt: L(c.q), body: c.quote ? [quote(c.quote)] : undefined, opts: first ? [a, b] : [b, a], right: first ? 0 : 1 };
      }
      case 'myth': {
        let cite: Card['cite'];
        if ('hd' in c.by) {
          const d = x.hd.get(c.by.hd.id);
          if (!d) return null;
          cite = { myth: !c.fact, q: x.lang === 'ar' ? d.a : d.t, ar: x.lang === 'ar', src: L(c.by.hd.src) };
        } else cite = { myth: !c.fact, q: textOf(c.by.r), ar: true, src: refOf(c.by.r), say: ct('c.mythAyah') };
        return { ...base, k: 'choice', item: 0, prompt: ct('c.qMyth'), body: [box('cc-quote', { t: 'tr', s: L(c.c) })],
          opts: [{ label: ct('c.myth') }, { label: ct('c.fact') }], right: c.fact ? 1 : 0, cite };
      }
      case 'spot': {
        // the ayat of another place, their words as the choices (in the mushaf's order); the page named
        const ws: [W, string][] = [];
        for (let a = c.r[1]; a <= c.r[2]; a++) words(c.r[0], a).forEach((w, n) => ws.push([[c.r[0], a, n], w]));
        const right = ws.findIndex(([w]) => w[0] === c.right[0] && w[1] === c.right[1] && w[2] === c.right[2]);
        if (right < 0) return null;
        const kick: V = { t: 'kicker', s: ct('c.spotPage', { n: c.page, ref: refOf(c.r) }) };
        return { ...base, k: 'choice', item: 0, prompt: L(c.ask),
          body: [box('cc-quote', kick, { t: 'ar', s: textOf(c.r), size: 'block', quran: true }), playV(c.r)],
          // on the phone the real Madinah page itself (no word-map ayat here: the display word n is page position n + 1)
          spot: { p: c.page, keys: ws.map(([w]) => `${w[0]}:${w[1]}:${w[2] + 1}`), s: c.r[0], a0: c.r[1], a1: c.r[2], alt: [box('cc-quote', kick), playV(c.r)] },
          opts: ws.map(([, w]) => ({ label: w, ar: true })), right };
      }
      case 'which': {
        const all: number[] = []; for (let a = c.r[1]; a <= c.r[2]; a++) all.push(a);
        const pick = shuffle([c.right, ...shuffle(all.filter((a) => a !== c.right), rnd).slice(0, 2)], rnd);
        return { ...base, k: 'choice', item: itemOf(c.r[0], c.right), prompt: L(c.ask), opts: pick.map((a) => ({ label: words(c.r[0], a).join(' '), ar: true })), right: pick.indexOf(c.right) };
      }
      case 'spell': {
        const w = wd(c.w), parts: string[] = w.match(/\P{M}\p{M}*/gu) ?? [];
        if (parts.length < 3 || parts.length > 9) return null;
        const ws = words(c.w[0], c.w[1]), y = ay(c.w[0], c.w[1]);
        const others = shuffle(words(s, sh.r[2]).flatMap((v): string[] => v.match(/\P{M}\p{M}*/gu) ?? []).filter((p) => !parts.includes(p) && /\p{L}/u.test(p)), rnd).slice(0, 2);
        return { ...base, k: 'order', item: itemOf(c.w[0], c.w[1]), prompt: ct('c.qSpell'),
          body: [box('cc-quote', { t: 'ar', s: ws.map((v, n) => (n === c.w[2] ? '＿＿' : v)).join(' '), size: 'block', quran: true }, { t: 'small', s: y?.ref ?? '' }), { t: 'gloss', s: y?.glosses[c.w[2]] ?? '' }],
          pieces: parts, extra: others, ar: true };
      }
      case 'scene': {
        const opts = shuffle([c.best, c.good, c.not], rnd);
        return { ...base, k: 'choice', item: 0, noLamp: true, calm: false, prompt: ct('c.scQ'), body: [{ t: 'cast', id: c.who, name: castName(c.who), s: L(c.s) }],
          opts: opts.map((o) => ({ label: L(o) })), right: opts.indexOf(c.best), alsoOk: [opts.indexOf(c.good)],
          scene: { id: c.who, who: castName(c.who), re: [L(c.re[0]), L(c.re[1])] } };
      }
      case 'recite': {
        if (!x.hear) return make({ f: 'letters', r: c.r }, k, free);
        const ar = bareOf(c.r);
        return { k: 'read', key, fmt: 'recite', item: itemOf(c.r[0], c.r[1]), speak: ar, speakQ: true,
          view: [{ t: 'kicker', s: `${ct('c.speakKicker')} · ${refOf(c.r)}` }, { t: 'coach', s: ct('c.speakQ') }, playV(c.r), ...(why ? [{ t: 'small' as const, s: why }] : [])] };
      }
      case 'letters': {
        const ws: string[] = []; for (let a = c.r[1]; a <= c.r[2]; a++) ws.push(...words(c.r[0], a));
        if (ws.length < 2) return null;
        const first = ws.map((w) => (w.match(/\p{L}/u)?.[0] ?? '')).join(' ');
        return { ...base, k: 'order', item: itemOf(c.r[0], c.r[1]), prompt: ct('c.qLetters'), why: why ?? ct('c.lettersWhy', { ref: refOf(c.r) }),
          body: [box('cc-quote', { t: 'ar', s: first, size: 'big' }, { t: 'small', s: refOf(c.r) })], pieces: ws, ar: true };
      }
      case 'meanings': {
        // at most 4 on a phone screen (5 long meanings ran under CHECK on the emulator): a seeded run of 4 ayat, its own reference
        const span = c.r[2] - c.r[1] + 1, from = span > 4 ? c.r[1] + Math.floor(rnd() * (span - 3)) : c.r[1], r: R = [c.r[0], from, Math.min(c.r[2], from + 3)];
        const ys: Ayah[] = []; for (let a = r[1]; a <= r[2]; a++) { const y = ay(r[0], a); if (y?.tr) ys.push(y); }
        if (ys.length < 3) return null;
        return { ...base, k: 'order', item: 0, prompt: ct('c.qOrderMeanings'), why: why ?? ct('c.meaningsWhy'), body: [box('cc-quote', { t: 'small', s: refOf(r) })], pieces: ys.map((y) => y.tr), ar: false, dir: ys[0].trDir };
      }
      case 'deeper': {
        const fold: V = { t: 'fold', title: ct('c.deeperPts', { n: c.pts.length }), kids: [{ t: 'list', items: c.pts.map(L) }, { t: 'small', s: ct('c.source', { s: L(c.src) }) }],
          ...(x.lang === 'ar' ? {} : { ar: [{ t: 'list' as const, items: c.pts.map((p) => p.ar) }, { t: 'small' as const, s: c.src.ar }] }) };
        return { k: 'read', key, fmt: 'deeper', item: -1, view: [{ t: 'kicker', s: ct('c.goDeeper') }, { t: 'coach', s: ct('c.goDeeperSub') }, fold] };
      }
      case 'hadith': {
        const v = hadithV(c.hd, L(c.kicker));
        return v ? { k: 'read', key, fmt: 'hadith', item: -1, view: [v] } : null;
      }
      case 'try': {
        const t = L(c.t);
        return { k: 'choice', key, fmt: 'try', item: -1, use: t, tryLine: c.t, prompt: ct('c.tryQ'), body: [box('cc-quote', { t: 'kicker', s: ct('c.tryToday') }, { t: 'lead', s: t })], right: -1,
          opts: [ct('c.useMorning'), ct('c.useEvening'), ct('c.useSleep'), ct('c.useLater')].map((label) => ({ label })) };
      }
      case 'reflect':
        return { k: 'choice', key, fmt: 'reflect', item: -1, reflect: true, prompt: L(c.q), opts: c.opts.map((o) => ({ label: L(o) })), right: -1 };
    }
    return null;
  };

  /** "Did you try it?": yesterday's (or an earlier day's) Try it today, asked once, never graded. */
  const didYou = (): Card | null => {
    const t = pendingTry();
    return t ? { k: 'choice', key: `qs:${s}:did`, fmt: 'did', item: -1, reflect: true, tried: true, prompt: ct('c.didYouQ'), body: [box('cc-quote', { t: 'lead', s: L(t) })], right: -1,
      opts: [ct('c.didYes'), ct('c.didSome'), ct('c.didNot')].map((label) => ({ label })) } : null;
  };
  const made = (cs: SheetCard[], tag: string, free: boolean) => cs.map((c, n) => make(c, `${tag}${n}`, free)).filter((c): c is Card => !!c);
  /** at most two of a format, up to n */
  const cap = (cs: Card[], n: number) => { const seen = new Map<string, number>(); return cs.filter((c) => { const f = c.fmt ?? c.k, m = seen.get(f) ?? 0; if (m >= 2) return false; seen.set(f, m + 1); return true; }).slice(0, n); };
  const graded = (cs: SheetCard[]) => cs.filter((c) => !UNGRADED.has(c.f));
  const ayahPractice = (r: R, round: number) => { const ys: Ayah[] = []; for (let a = r[1]; a <= r[2]; a++) { const y = ay(r[0], a); if (y) ys.push(y); } const all = [...x.ayat.values()].filter((y) => y.s === s); return ys.flatMap((y) => ayahCards(all, all.indexOf(y), round, rnd).filter((c) => c.k !== 'read')).map((c) => ({ ...c, fmt: c.fmt ?? `ayah:${c.k}`, item: itemOf(s, all[c.item]?.a ?? sh.r[1]) })); };
  const whole: R = sh.r;

  if (step >= unitRounds) { // the boss: no hints, then the surah's closing hadith
    const out = made(sh.boss, 'b', false).map((c) => ({ ...c, hard: c.k !== 'read' && c.fmt !== 'try' }) as Card);
    const close = hadithV(sh.close, ct('c.closing'));
    if (close) out.push({ k: 'read', key: `qs:${s}:close`, fmt: 'hadith', item: -1, view: [close] });
    return out;
  }
  const coin = Math.floor(step / rounds), round = step % rounds;
  const lead: Card[] = []; const d = didYou(); if (d) lead.push(d);
  if (coin < sh.lessons.length) {
    const ls = sh.lessons[coin];
    if (round === 0) {
      const out = made(ls.cards, `l${coin}.`, true);
      if (coin === 0) for (const h of sh.standing.slice(0, 1)) { const v = hadithV(h, ct('c.standing')); if (v) out.unshift({ k: 'read', key: `qs:${s}:st`, fmt: 'hadith', item: -1, view: [v] }); }
      return [...lead, ...out];
    }
    // practice of the lesson: its graded cards again (shuffled), questions on its ayat, and a memory card that grows
    const mem: SheetCard = round === 1 ? { f: 'letters', r: ls.r } : round === 2 ? { f: 'order', a: [s, ls.r[2]], why: { en: '', ar: '' } } : { f: 'recite', r: [s, sh.r[1], ls.r[2]] };
    const pool = cap(shuffle([...made(graded(ls.cards), `p${coin}.${round}.`, false), ...ayahPractice(ls.r, round)], rnd), 11);
    const m = make(mem, `m${coin}.${round}`, false);
    return [...lead, ...pool, ...(m ? [m] : [])];
  }
  const extra = coin - sh.lessons.length;
  if (extra === 0) { // the review
    const rv = made(sh.reviewCards, `r${round}.`, false);
    return [...lead, ...(round === 0 ? rv : cap(shuffle([...rv, ...ayahPractice(whole, round)], rnd), 12))];
  }
  if (extra === 1) { // meanings across the surah
    const all = sh.lessons.flatMap((l) => graded(l.cards).filter((c) => ['mean', 'pic', 'match', 'tot', 'root', 'build', 'which'].includes(c.f)));
    return [...lead, ...cap(shuffle([...made(all, `x${round}.`, false), ...ayahPractice(whole, Math.min(3, round + 1))], rnd), 12), ...(make({ f: 'meanings', r: whole }, `xm${round}`, false) ? [make({ f: 'meanings', r: whole }, `xm${round}`, false)!] : [])];
  }
  // the surah from memory: first letters, the ayat in order, then recited whole
  const half = Math.ceil((whole[1] + whole[2]) / 2);
  const memo: SheetCard[] = round === 3 ? [{ f: 'recite', r: whole }] : round % 2 === 0 ? [{ f: 'letters', r: [s, whole[1], half] }, { f: 'letters', r: [s, half + 1, whole[2]] }] : [{ f: 'recite', r: [s, whole[1], half] }, { f: 'recite', r: [s, half + 1, whole[2]] }];
  const orders: SheetCard[] = []; for (let a = whole[1]; a <= whole[2]; a++) orders.push({ f: 'order', a: [s, a], why: { en: '', ar: '' } });
  const practice = cap(shuffle([...made(shuffle(orders, rnd).slice(0, 2), `o${round}.`, false), ...made(graded(sh.reviewCards).filter((c) => c.f === 'gap' || c.f === 'which'), `g${round}.`, false), ...ayahPractice(whole, 3)], rnd), 9);
  return [...lead, ...practice, ...made(memo, `w${round}.`, false)];
}
