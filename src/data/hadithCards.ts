// Collectible hadith cards (Marwan 13 Dec 2026): one card per hadith of the Forty, won by passing its unit's Boss.
// Front: the action ("I do it for Allah, not to be seen") over a scene of our cast acting it (never the Prophet ﷺ,
// a Companion or anyone from the story). Back: the key line word for word, its source, grade, number, date earned.
// It grows by mastery, never by buying: bronze when earned, silver once its reviews held for 30 days, gold after the
// unit's Legendary, a shine after "Try it today"; it fades softly while its items are due and comes back with a review.
// No packs, no trading, no rarity by hadith. localStorage `hadithCards` (synced as progress by cloud/kv.ts UNION):
// { "<number>": { e: earned ms, s?: tried ms, n?: 1 while not yet looked at in the album } }.
import { roundsDone, UNIT_ROUNDS, type Unit } from './courses';
import { dueOf } from './courseSpaced';

export const CARDS_KEY = 'hadithCards';
export const CARD_COURSE = 'arbain';
export const TOTAL = 42;
const SILVER_DAYS = 30;

export interface CardRec { e: number; s?: number; n?: 1 }
export type Tier = 0 | 1 | 2; // bronze, silver, gold
export interface CardState { no: number; earned: boolean; at?: number; tier: Tier; shine: boolean; faded: boolean; fresh: boolean; u?: string; i?: number;
  /** lived: the learner said "I did it" the day after making a plan (the hadith method) */ lived?: boolean;
  /** how much of its key lines are kept by heart, 0–1: the card glows a step brighter for each */ glow?: number }

const read = (): Record<string, CardRec> => { try { return JSON.parse(localStorage.getItem(CARDS_KEY) || '{}') ?? {}; } catch { return {}; } };
const write = (v: Record<string, CardRec>) => {
  try { localStorage.setItem(CARDS_KEY, JSON.stringify(v)); } catch { /* full or private */ }
  window.dispatchEvent(new Event('cards-changed'));
};

/** The hadith numbers a unit carries (An-Nawawi's order: its first number, then one per item). */
export const numbersOf = (u: Unit): number[] => (u.ids ?? []).map((_, i) => (u.p ?? 0) + i);

/** A unit's Boss passed: its hadiths' cards, the new ones returned (for the win moment). */
export function earnCards(c: string, u: Unit): number[] {
  if (c !== CARD_COURSE) return [];
  const all = read(), got: number[] = [];
  for (const no of numbersOf(u)) if (no > 0 && !all[no]) { all[no] = { e: Date.now(), n: 1 }; got.push(no); }
  if (got.length) write(all);
  return got;
}
/** "I'll try" on a unit's Try it today: its cards take the shine. */
export function shineCards(c: string, u: Unit) {
  if (c !== CARD_COURSE) return;
  const all = read(); let any = false;
  for (const no of numbersOf(u)) if (all[no] && !all[no].s) { all[no].s = Date.now(); any = true; }
  if (any) write(all);
}
/** The album has shown these: no longer "new". */
export function cardsSeen(nos: number[]) {
  const all = read(); let any = false;
  for (const no of nos) if (all[no]?.n) { delete all[no].n; any = true; }
  if (any) write(all);
}

/** Every card of the Forty, in order, with where it stands (units from the course map). */
export function cardStates(units: Unit[]): CardState[] {
  const all = read(), out: CardState[] = [];
  const where = new Map<number, [string, number]>();
  for (const u of units) numbersOf(u).forEach((no, i) => where.set(no, [u.id, i]));
  for (let no = 1; no <= TOTAL; no++) {
    const r = all[no], w = where.get(no);
    if (!r) { out.push({ no, earned: false, tier: 0, shine: false, faded: false, fresh: false, u: w?.[0], i: w?.[1] }); continue; }
    const faded = !!w && dueOf(CARD_COURSE, w[0]).includes(w[1]);
    const legend = !!w && roundsDone(CARD_COURSE, `lg-${w[0]}`) > 0;
    const held = !faded && Date.now() - r.e >= SILVER_DAYS * 864e5;
    const lv = lived()[no], kp = keptOf(no);
    out.push({ no, earned: true, at: r.e, tier: legend ? 2 : held ? 1 : 0, shine: !!r.s || !!lv?.y, faded, fresh: !!r.n, u: w?.[0], i: w?.[1], lived: !!lv?.y, glow: kp });
  }
  return out;
}
export const cardCount = () => Object.keys(read()).length;
/** The latest earned (newest first), for the profile row. */
export const latestCards = (n = 3) => Object.entries(read()).sort((a, b) => b[1].e - a[1].e).slice(0, n).map(([k]) => Number(k));
/** A unit counts as passed (its Boss) once its rounds go past the last lesson. */
export const bossPassed = (c: string, u: string) => roundsDone(c as never, u) > UNIT_ROUNDS;

// ---------- the key line on the back ----------
// The encyclopedia's own title of each hadith is a verbatim part of it in every language, so it is the key line by
// default. Where the card's action is about another part (hadith 2: ihsan), that part is named: its Arabic exactly as
// in our text, and in each language the quoted answer at that place in the translation (`seg`: the index of the quoted
// passage holding it). A language not listed keeps the title in both, so the two lines always match.
const KEY: Record<number, { ar: string; seg: Record<string, number> }> = {
  2: { ar: 'أَنْ تَعْبُدَ اللهَ كَأَنَّكَ تَرَاهُ، فَإِنْ لَمْ تَكُنْ تَرَاهُ فَإِنَّهُ يَرَاكَ', seg: { en: 7, az: 8, bs: 7, id: 6, ms: 8, nl: 7, tr: 7 } },
};
const QUOTED = /[«"“„]\s?([^»"”“]+?)\s?[»"”“]/g;
/** The key line of hadith `no`: Arabic and the reader's language (from the unit's own texts, never retyped). */
export function keyLine(no: number, h: { t: string; ti: string; a: string; ati?: string; f?: boolean }, lang: string): { ar: string; tr: string } {
  const k = KEY[no];
  if (k && h.a.includes(k.ar)) {
    if (lang === 'ar') return { ar: k.ar, tr: '' };
    const i = h.f ? k.seg.en : k.seg[lang];
    const seg = i == null ? null : [...h.t.matchAll(QUOTED)][i]?.[1];
    if (seg) return { ar: k.ar, tr: seg };
  }
  return { ar: h.ati ?? h.ti, tr: lang === 'ar' ? '' : h.ti };
}

// ---------- the hadith method (Marwan 22 Dec): lines kept, plans and "Did you do it?" ----------
// localStorage `hadithKept` { "<no>": [line, …], "<no>:n": key lines } and `hadithLived` { "<no>": { p: plan, d: day made,
// y?: ms "I did it", a?: times asked } } (both synced as progress).
const KEPT = 'hadithKept', LIVED = 'hadithLived';
const dayOf = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const readK = (): Record<string, number[] | number> => { try { return JSON.parse(localStorage.getItem(KEPT) || '{}') ?? {}; } catch { return {}; } };
interface Lived { p: string; d: string; y?: number; a?: number }
const lived = (): Record<string, Lived> => { try { return JSON.parse(localStorage.getItem(LIVED) || '{}') ?? {}; } catch { return {}; } };
const writeL = (v: Record<string, Lived>) => { try { localStorage.setItem(LIVED, JSON.stringify(v)); } catch { /* private */ } window.dispatchEvent(new Event('cards-changed')); };
/** Share of a hadith's key lines kept (all three times met), 0–1. */
export function keptOf(no: number): number {
  const k = readK(), ls = k[no], n = k[`${no}:n`];
  return Array.isArray(ls) && typeof n === 'number' && n > 0 ? Math.min(1, ls.length / n) : 0;
}
/** A key line met all three times (heard, built, recalled): kept; `of` = the hadith's key lines. */
export function keepLine(no: number, ln: number, of: number) {
  const k = readK(), ls = Array.isArray(k[no]) ? k[no] as number[] : [];
  if (!ls.includes(ln)) ls.push(ln);
  k[no] = ls; k[`${no}:n`] = of;
  try { localStorage.setItem(KEPT, JSON.stringify(k)); } catch { /* private */ }
  window.dispatchEvent(new Event('cards-changed'));
}
/** "When … then I will …": kept, and asked about the next day. */
export function planLived(no: number, plan: string) {
  const all = lived(), old = all[no];
  all[no] = { p: plan, d: dayOf(), ...(old?.y ? { y: old.y } : {}) };
  writeL(all);
}
/** A plan made on an earlier day and not answered "I did it" yet (asked at most 3 times), oldest first. */
export function pendingLived(nos: number[]): { no: number; p: string } | null {
  const all = lived(), t = dayOf();
  const got = nos.filter((no) => { const x = all[no]; return x && !x.y && x.d !== t && (x.a ?? 0) < 3; });
  return got.length ? { no: got[0], p: all[got[0]].p } : null;
}
/** The answer: 0 "I did it" (the card shines, the path marks it lived), 1 "A little" / 2 "Not yet" (asked again another day). */
export function answerLived(no: number, pick: number) {
  const all = lived(), x = all[no]; if (!x) return;
  if (pick === 0) x.y = Date.now(); else { x.a = (x.a ?? 0) + 1; x.d = dayOf(); }
  writeL(all);
}
/** Lived: "I did it" said for this hadith. */
export const isLived = (no: number) => !!lived()[no]?.y;
