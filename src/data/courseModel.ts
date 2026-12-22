// The courses' own "Birdbrain", v1 (Marwan 2026-12-13): a small model on the phone that predicts this learner's chance
// of answering each card right and lets the lesson recipe pick, among the cards it allows, the ones nearest ~80 %
// (hard enough to feel earned, never discouraging). It never adds or removes a kind of card the recipe did not choose.
//
// - Each learner has a skill per course (theta); each card a difficulty: the pooled one every phone reads once a day
//   (course_card_difficulties(), from everyone's anonymous answers), else a starting guess from its format and round,
//   then moved by this learner's own answers (Elo: both move by K × surprise).
// - Forgetting (half-life regression, Duolingo 2016): each item / line keeps a half-life that doubles on a right answer
//   and halves on a miss; recall = 2^(−days since / half-life). The mix and the Boss ask the least-remembered first.
// - Answers are queued and sent in batches to course_answer_add() (counts only: no account, no install id).
// Everything lives in localStorage `courseModel` (synced with the account like other progress) and `courseAnsQ`.
import { SUPABASE_KEY, SUPABASE_URL } from '../cloud/config';
import { lang } from '../i18n';
import { abOn } from '../net';

interface State {
  s: Record<string, number>; d: Record<string, number>; h: Record<string, [number, number]>; /** answers per course (calibration) */ n?: Record<string, number>;
  /** formats met (a new one is introduced once, with a tip) */ f?: Record<string, number>;
  /** formats used per local day (rotation: yesterday's heavy formats step back) */ u?: Record<string, Record<string, number>>;
  /** each item's last format and when ("c:u:i" → [fmt, ts]): a later answer on it tells which format taught it best */ l?: Record<string, [string, number]>;
  /** times seen and right per item / line ("c:u:i:ln" → [n, right]): the half-life regression's features */ c?: Record<string, [number, number]>;
  /** the learner's memory scale per course (log2; see memScale) */ m?: Record<string, number>;
  /** when a unit was first kept by heart ("c:u" → ts) and which memory checks are done ("c:u:7" / "c:u:30" → ts) */ k?: Record<string, number>; mc?: Record<string, number>;
}
const KEY = 'courseModel', Q = 'courseAnsQ', MQ = 'courseMemQ', POOL = 'courseDiff', HLR = 'courseHLR';
const TARGET = 0.8, K = 0.25, K_NEW = 0.6, CALIBRATE = 20;
/** A line is due once its chance of being remembered falls under 85 % (the doc's build spec). */
export const DUE = 0.85;
let st: State | null = null;

function load(): State {
  if (st) return st;
  try { st = JSON.parse(localStorage.getItem(KEY) || '') as State; } catch { st = null; }
  if (!st || typeof st !== 'object') st = { s: {}, d: {}, h: {} };
  st.s ??= {}; st.d ??= {}; st.h ??= {};
  return st;
}
function save() {
  const s = load();
  // keep it small: the newest 600 card difficulties and 400 half-lives
  const trim = <T>(o: Record<string, T>, n: number) => { const ks = Object.keys(o); for (const k of ks.slice(0, Math.max(0, ks.length - n))) delete o[k]; };
  trim(s.d, 600); trim(s.h, 400); if (s.l) trim(s.l, 400); if (s.c) trim(s.c, 400);
  if (s.u) for (const d of Object.keys(s.u).sort().slice(0, -3)) delete s.u[d];
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* full or private */ }
}

/** What a card is, for the model and the pool: course/unit/item/format/round (the server checks this shape). */
export function cardId(c: string, u: string, item: number, fmt: string, round: number): string | null {
  const clean = (x: string, n: number) => x.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, n);
  const cc = clean(c, 24), uu = clean(u, 24), ff = fmt.toLowerCase().replace(/[^a-z]/g, '').slice(0, 12);
  if (!cc || !uu || !ff || item < 0 || item > 9999) return null;
  return `${cc}/${uu}/${item}/${ff}/${Math.max(0, Math.min(9, round))}`;
}

/** The starting guess before any answer: harder formats and later rounds start harder. */
const FMT: Record<string, number> = { read: -9, choice: -0.6, match: -0.3, pieces: 0, order: 0.1, letters: 0.3, spell: 0.5, fade: 0.4, type: 0.7, trace: 0.2,
  // the hadith method's formats, from what each asks (recognise < rebuild < recall)
  wordmean: -0.6, wordpick: -0.4, wordmatch: -0.3, hear: -0.4, gapear: 0.1, meanbuild: 0.1, picture: -0.5, why: -0.3, benefit: -0.3, scenario: -0.2, maporder: 0.2, sort: 0, myth: -0.2, fits: 0.1 };
/** A card made easier by its knob (two options instead of four, fewer extra pieces, the first letter shown, a hint)
 *  carries its format with a trailing z (cardId keeps letters only): it starts about one step easier. */
const KNOB = 1.0;
function prior(id: string): number {
  const [, , , f, r] = id.split('/');
  const eased = f.endsWith('z') && FMT[f.slice(0, -1)] !== undefined;
  return (FMT[eased ? f.slice(0, -1) : f] ?? 0) - (eased ? KNOB : 0) + 0.45 * Number(r);
}
let pooled: Record<string, number> | null = null;
function pool(): Record<string, number> {
  if (pooled) return pooled;
  try { pooled = (JSON.parse(localStorage.getItem(POOL) || '{}') as { d?: Record<string, number> }).d ?? {}; } catch { pooled = {}; }
  return pooled;
}
/** Starting difficulties from the card's own features (set when its sheet is made), before any answer. */
const seeded = new Map<string, number>();
const diffOf = (id: string) => load().d[id] ?? pool()[id] ?? seeded.get(id) ?? prior(id);
/** A card's starting difficulty from what makes it hard (Settles 2020, McCarthy 2021): a longer phrase, rarer words,
 *  wrong options close to the right one, Arabic rather than a translation; the format's own prior is added on top.
 *  `len` words, `rare` 0–1 (share of words outside the course's common ones), `close` 0–1 (how alike the nearest wrong
 *  option is), `ar` the card asks in Arabic. Then corrected by Elo like any other card. */
export function startDiff(id: string, f: { len: number; rare: number; close: number; ar: boolean }) {
  if (load().d[id] !== undefined || pool()[id] !== undefined) return;
  const v = prior(id) + 0.12 * Math.min(12, Math.max(0, f.len - 2)) + 0.8 * f.rare + 1.1 * f.close + (f.ar ? 0.35 : 0);
  seeded.set(id, Math.round(v * 100) / 100);
}
const fmtOf = (id: string) => { const f = id.split('/')[3] ?? ''; return f.endsWith('z') && FMT[f.slice(0, -1)] !== undefined ? f.slice(0, -1) : f; };
// one skill per course and one per format in it (good at choosing, weaker at spelling); a format not met yet = the course's
const skill = (c: string, id?: string) => { const s = load().s; return (id ? s[`${c}:${fmtOf(id)}`] : undefined) ?? s[c] ?? 0.9; };

/** The chance this learner answers the card right, 0–1. */
export function chance(c: string, id: string): number { return 1 / (1 + Math.exp(-(skill(c, id) - diffOf(id)))); }

/** Among the cards a recipe allows, `n` shaped like the spec's lesson (Marwan 13 Dec): an easy start (~90 %), a harder
 *  middle (~70 %), a confident end (~90 %); each slot takes the remaining card nearest its target. */
export function tune<T>(c: string, cards: T[], idOf: (x: T) => string | null, n: number, easy = false): T[] {
  const m = Math.min(n, cards.length);
  if (m <= 0) return [];
  const left = cards.map((x) => { const id = idOf(x); return { x, p: id ? chance(c, id) : TARGET, b: id ? fmtBias(c, fmtOf(id), easy) : 0 }; });
  // the lesson's shape (analysis thread 22 Dec, 80–90 % right overall with a ~90 / ~70 / ~90 shape): the opening
  // quarter and the closing cards ~92 %, two stretch cards in the middle ~70 %, the rest ~80 % (12 cards: 82 %)
  const ends = Math.max(1, Math.round(m / 4)), mid = Math.floor((m - 1) / 2);
  const stretch = (j: number) => m >= 6 && (j === mid || j === mid + 1);
  const target = (j: number) => (m <= 2 ? TARGET : j < ends || j >= m - Math.max(1, ends - 1) ? 0.92 : stretch(j) ? 0.7 : 0.8);
  const cost = (y: { p: number; b: number }, j: number) => Math.abs(y.p - target(j)) + y.b;
  // the two ~90 % ends are filled first (a greedy pass in order left the last slot only the hard cards: the simulated
  // learners got ~65 % on it), then the middle in order
  const out: (T | undefined)[] = new Array(m);
  const all = [...Array(m).keys()], isEnd = (j: number) => target(j) > 0.9;
  const order = m <= 2 ? all : [...all.filter(isEnd), ...all.filter(stretch), ...all.filter((j) => !isEnd(j) && !stretch(j))];
  for (const j of order) {
    let best = 0;
    left.forEach((y, k) => { if (cost(y, j) < cost(left[best], j)) best = k; });
    out[j] = left.splice(best, 1)[0].x;
  }
  return out as T[];
}

// ---------- which formats (Marwan 13 Dec: "select properly, not randomly", all five rules) ----------
/** Recognising formats (choose, match, arrange what is given) against recalling ones (build it from memory). */
const RECOG = new Set(['choice', 'match', 'pieces', 'order', 'chat', 'sort']), RECALL = new Set(['letters', 'fade', 'spell', 'type', 'trace']);
/** Formats every learner meets on the first screens (no tip needed). */
const BASE = new Set(['read', 'choice']);
const day = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
/** The learner's level in a course, 0 (new) … 1 (strong): from the model's course skill. */
export function levelOf(c: string): number { const s = load().s[c]; return s === undefined ? 0 : Math.max(0, Math.min(1, (s - 0.3) / 1.5)); }
/** How much a format leads to right answers later on the same item, from everyone (−0.3…0.3; 0 until there is data). */
const liftOf = (c: string, f: string) => Math.max(-0.3, Math.min(0.3, pool()[`~fx/${c}/${f}`] ?? 0));
/** A small push away from (+) or towards (−) a format, added to its distance from the slot's target:
 *  level (beginners recognise, strong learners recall), rotation (yesterday's heavy formats step back) and
 *  what works (formats that teach best come a little more). Never large enough to break the 90/70/90 shape. */
export function fmtBias(c: string, f: string, easy = false): number {
  const lv = easy ? 0 : levelOf(c);
  let b = RECOG.has(f) ? 0.08 * (lv - 0.5) : RECALL.has(f) ? 0.08 * (0.5 - lv) : 0;
  const u = load().u ?? {}, y = u[day(Date.now() - 864e5)] ?? {}, t = u[day()] ?? {};
  const all = (o: Record<string, number>) => Object.values(o).reduce((a, n) => a + n, 0);
  if (all(y) >= 6) b += 0.15 * ((y[f] ?? 0) / all(y));
  if (all(t) >= 6) b += 0.08 * ((t[f] ?? 0) / all(t));
  return b - 0.5 * liftOf(c, f);
}
/** Has this learner met the format before? */
export const seenFmt = (f: string) => BASE.has(f) || !!load().f?.[f];

/** Recall now of an item / line (1 = just learned, 0 = gone); 0 for one never seen. */
export function recall(key: string): number {
  const h = load().h[key];
  if (!h) return 0;
  const days = (Date.now() - h[1]) / 864e5;
  return Math.pow(2, -days / (h[0] * memScale(key.slice(0, key.indexOf(':')))));
}
/** This learner's own memory against the rule's (log2 units, −2…2): every spaced recall (a day or more apart) moves it
 *  towards what really happened, so a learner who forgets faster gets their reviews sooner and one who holds longer
 *  later (the simulated learners: without it the rule promised 40 points more than they remembered). */
const memScale = (c: string) => Math.pow(2, load().m?.[c] ?? 0);

/** The daily 2-minute review: the lines of a course starting to slip (recall under DUE), weakest first. */
/** How far ahead a review looks: a line that would fall under 85 % before the next session (most learners open the app
 *  once a day) is reviewed now, not tomorrow when it has slipped further (the simulated learners: reviews came at a
 *  median 63 % predicted recall when only lines already under 85 % were due). */
export const AHEAD_DAYS = 0.75;
export function dueLines(c: string, max = 6, ahead = AHEAD_DAYS): { u: string; i: number; ln: number; r: number }[] {
  const out: { u: string; i: number; ln: number; r: number }[] = [];
  const h = load().h;
  for (const k of Object.keys(h)) {
    const p = k.split(':');
    if (p.length !== 4 || p[0] !== c || !/^\d+$/.test(p[3])) continue;
    const r = recall(k), later = Math.pow(2, -((Date.now() - h[k][1]) / 864e5 + ahead) / (h[k][0] * memScale(c)));
    if (later < DUE) out.push({ u: p[1], i: Number(p[2]), ln: Number(p[3]), r });
  }
  // the ones still near the line first (they can still be saved cheaply), then the ones that slipped further (the
  // simulated learners: weakest-first let the near ones slip too, a cascade)
  return out.sort((a, b) => b.r - a.r).slice(0, max);
}
const RV = 'courseReviewDay';
const today = () => new Date().toDateString();
/** Today's review is waiting: at least two lines slipping and not reviewed yet today. */
export function reviewWaiting(c: string): number {
  try { if ((JSON.parse(localStorage.getItem(RV) || '{}') as Record<string, string>)[c] === today()) return 0; } catch { /* ignore */ }
  const n = dueLines(c).length;
  return n >= 2 ? n : 0;
}
export function reviewDone(c: string) {
  try { const all = JSON.parse(localStorage.getItem(RV) || '{}') as Record<string, string>; all[c] = today(); localStorage.setItem(RV, JSON.stringify(all)); } catch { /* ignore */ }
}

/** The weakest recall among an item's lines ("c:u:i"), or null when never asked yet. */
export function itemRecall(c: string, u: string, i: number): number | null {
  const pre = `${c}:${u}:${i}:`; let low: number | null = null;
  for (const k of Object.keys(load().h)) if (k.startsWith(pre)) { const r = recall(k); low = low === null ? r : Math.min(low, r); }
  return low;
}

/** One answer: the learner's skill, the card's difficulty, the item's half-life, and the pool's queue. */
export function answered(c: string, id: string | null, memKey: string | null, ok: boolean, ms: number, wrongOpt?: number) {
  const s = load();
  const band = (() => { const lv = levelOf(c); return lv < 1 / 3 ? 0 : lv < 2 / 3 ? 1 : 2; })();
  if (id) {
    const p = chance(c, id);
    // speed counts: a quick right answer is sure knowledge, a very slow one half sure
    const y = !ok ? 0 : ms < 4000 ? 1 : ms > 20000 ? 0.85 : 0.95;
    // the first answers of a course move the model fast (it learns this learner, not the average)
    s.n ??= {}; const seen = s.n[c] ?? 0; s.n[c] = seen + 1;
    const k = seen < CALIBRATE ? K_NEW : K, f = `${c}:${fmtOf(id)}`;
    const clamp = (v: number) => Math.round(Math.max(-3, Math.min(5, v)) * 100) / 100;
    s.s[c] = clamp((s.s[c] ?? 0.9) + k * 0.5 * (y - p));
    s.s[f] = clamp(skill(c, id) + k * (y - p));
    const d = diffOf(id) - K * 0.5 * (y - p);
    delete s.d[id]; s.d[id] = Math.round(d * 100) / 100; // newest last (trim drops the oldest)
    const f0 = fmtOf(id), dd = day();
    s.f ??= {}; s.f[f0] ??= Date.now();
    s.u ??= {}; s.u[dd] ??= {}; s.u[dd][f0] = (s.u[dd][f0] ?? 0) + 1;
    // the format this item was last met in, when that was at least 12 hours ago: does it hold up later?
    let pf: string | undefined;
    if (memKey) {
      const ik = memKey.split(':').slice(0, 3).join(':'), last = (s.l ??= {})[ik];
      if (last && Date.now() - last[1] > 12 * 36e5) pf = last[0];
      delete s.l[ik]; s.l[ik] = [f0, Date.now()];
    }
    queue({ k: id, r: ok ? 1 : 0, ms: Math.round(Math.min(ms, 120000)), p: Math.round(p * 100) / 100, b: band, ...(pf ? { pf } : {}),
      ...(!ok && wrongOpt !== undefined && wrongOpt >= 0 && wrongOpt < 12 ? { w: wrongOpt } : {}) });
  }
  if (memKey) {
    const prev = s.h[memKey], old = prev?.[0] ?? 1, cnt = (s.c ??= {})[memKey] ?? [0, 0];
    const fmt = id ? fmtOf(id) : 'read', p = memKey.split(':');
    // one anonymous row per answer on a hadith line, for the weekly half-life regression
    if (prev && p.length === 4 && /^\d{1,2}$/.test(p[3]) && fmt !== 'read')
      queueMem({ c: p[0], u: p[1].toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 24), f: fmt, ln: Number(p[3]), r: ok ? 1 : 0, dt: Math.round(((Date.now() - prev[1]) / 864e5) * 1000) / 1000, n: cnt[0], nr: cnt[1], lg: lang() });
    const next: [number, number] = [cnt[0] + 1, cnt[1] + (ok ? 1 : 0)];
    delete s.c[memKey]; s.c[memKey] = next;
    // The rule without trained weights (spacing-aware): a right answer grows the half-life most when the line had
    // started to slip (recall near the 85 % due line or below: ×2.5), barely when it was just seen (a repeat in the same
    // lesson: ×1.15), so massed repeats never pass for long-term memory; a miss halves it.
    const dtD = prev ? (Date.now() - prev[1]) / 864e5 : 0;
    const rNow = prev ? Math.pow(2, -dtD / (old * memScale(c))) : 0;
    if (prev && dtD >= 0.5 && fmt !== 'read') { s.m ??= {}; s.m[c] = Math.round(Math.max(-2, Math.min(2, (s.m[c] ?? 0) + 0.12 * ((ok ? 1 : 0) - rNow))) * 1000) / 1000; }
    const hl = hlrHalfLife(fmt, next) ?? (ok ? old * (1 + 1.5 * Math.max(0.1, Math.min(1, (1 - rNow) / 0.15))) : Math.max(1, old / 2));
    delete s.h[memKey];
    s.h[memKey] = [Math.max(0.5, Math.min(180, hl)), Date.now()];
  }
  save();
}

// ---------- the pool ----------
type Row = { k: string; r: number; ms: number; p?: number; pf?: string; b?: number; w?: number };
function queue(r: Row) {
  let q: Row[] = [];
  try { q = JSON.parse(localStorage.getItem(Q) || '[]') as Row[]; } catch { q = []; }
  q.push(r);
  try { localStorage.setItem(Q, JSON.stringify(q.slice(-400))); } catch { /* ignore */ }
  if (q.length >= 20) void flushAnswers();
}
type MemRow = { c: string; u: string; f: string; ln: number; r: number; dt: number; n: number; nr: number; lg: string };
function queueMem(r: MemRow) {
  let q: MemRow[] = [];
  try { q = JSON.parse(localStorage.getItem(MQ) || '[]') as MemRow[]; } catch { q = []; }
  q.push(r);
  try { localStorage.setItem(MQ, JSON.stringify(q.slice(-400))); } catch { /* ignore */ }
}
async function send(fn: string, key: string) {
  let q: unknown[] = [];
  try { q = JSON.parse(localStorage.getItem(key) || '[]') as unknown[]; } catch { return; }
  while (q.length) {
    const part = q.slice(0, 40);
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
      method: 'POST', keepalive: true,
      headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ rows: part }),
    });
    if (!res.ok) break;
    q = q.slice(part.length);
    try { localStorage.setItem(key, JSON.stringify(q)); } catch { break; }
  }
}
let sending = false;
/** Sends queued answers (at the lesson's end, or 20 at a time); kept for later when offline. */
export async function flushAnswers() {
  if (sending || !navigator.onLine || !SUPABASE_URL) return;
  sending = true;
  try { await send('course_answer_add', Q); await send('course_memory_add', MQ); } catch { /* offline: kept */ } finally { sending = false; }
}

/** Everyone's difficulties for a course, read once a day (the model's starting point). */
export async function refreshPool(c: string) {
  let kept: { t?: number; c?: Record<string, number> } = {};
  try { kept = JSON.parse(localStorage.getItem(`${POOL}T`) || '{}'); } catch { /* ignore */ }
  if (Date.now() - (kept.c?.[c] ?? 0) < 864e5 || !navigator.onLine || !SUPABASE_URL) return;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/course_card_difficulties`, {
      method: 'POST', headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ course: c }),
    });
    if (!res.ok) return;
    const got = await res.json() as Record<string, number>;
    const all = { ...pool(), ...got };
    pooled = all;
    localStorage.setItem(POOL, JSON.stringify({ d: all }));
    localStorage.setItem(`${POOL}T`, JSON.stringify({ c: { ...(kept.c ?? {}), [c]: Date.now() } }));
  } catch { /* offline: next time */ }
  void refreshHlr();
}

// ---------- half-life regression (Settles & Meeder 2016; weights trained weekly by .github/workflows/hlr.yml) ----------
type Weights = { v?: number; w?: Record<string, number>; beats?: boolean; t?: number };
let hlrOn = false, hlrW: Weights | null = null;
function weights(): Weights {
  if (hlrW) return hlrW;
  try { hlrW = JSON.parse(localStorage.getItem(HLR) || '{}') as Weights; } catch { hlrW = {}; }
  return hlrW;
}
/** The features of one line, as the training script builds them (keep the two in step: scripts/hlr/train.py). */
export function hlrFeatures(fmt: string, n: number, right: number, lg: string): Record<string, number> {
  return { bias: 1, right: Math.sqrt(1 + right), wrong: Math.sqrt(1 + n - right), [`f:${fmt}`]: 1, [`lg:${lg === 'ar' ? 'ar' : 'other'}`]: 1 };
}
/** Half-life in days = 2^(θ·x), only once the weekly weights beat the doubling rule on held-out answers and this install
 *  is on the test's new side (A/B flag `hlr`); null otherwise (the doubling / halving rule stays). */
function hlrHalfLife(fmt: string, cnt: [number, number]): number | null {
  const w = weights();
  if (!hlrOn || !w.beats || !w.w) return null;
  const x = hlrFeatures(fmt, cnt[0], cnt[1], lang());
  let dot = 0;
  for (const [f, v] of Object.entries(x)) dot += (w.w[f] ?? 0) * v;
  return Math.pow(2, Math.max(-2, Math.min(7.5, dot)));
}
/** The newest weights, read once a day like the card difficulties; the A/B side is looked up with them. */
async function refreshHlr() {
  const w = weights();
  hlrOn = !!w.beats && await abOn('hlr').catch(() => false);
  if (Date.now() - (w.t ?? 0) < 864e5 || !navigator.onLine || !SUPABASE_URL) return;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/course_hlr_current`, {
      method: 'POST', headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' }, body: '{}',
    });
    if (!res.ok) return;
    const got = await res.json() as Weights;
    hlrW = { ...got, t: Date.now() };
    localStorage.setItem(HLR, JSON.stringify(hlrW));
    hlrOn = !!hlrW.beats && await abOn('hlr').catch(() => false);
  } catch { /* offline: next time */ }
}

// ---------- adaptive check (placement and "Already know it by heart?"; Rasch, computer-adaptive) ----------
/** Asks the card whose difficulty is nearest the learner's ability (a 50 % chance, the most telling question), moves
 *  the ability after each answer (a Bayesian estimate on a grid, starting from the course skill) and stops once it
 *  settles (its spread under 0.45) or after 8 questions. `pass` = the chance on the cards asked is at least 85 %. */
export class Adaptive<T> {
  private left: { x: T; d: number }[];
  private all: number[];
  private grid: number[] = [];
  private post: number[] = [];
  asked = 0;
  constructor(c: string, cards: T[], idOf: (x: T) => string | null, private max = 8) {
    this.left = cards.map((x) => { const id = idOf(x); return { x, d: id ? diffOf(id) : 0 }; });
    this.all = this.left.map((y) => y.d);
    const mu = load().s[c] ?? 0.9;
    for (let a = -4; a <= 6; a += 0.1) { this.grid.push(a); this.post.push(Math.exp(-((a - mu) ** 2) / (2 * 1.5 ** 2))); }
    this.norm();
  }
  private norm() { const t = this.post.reduce((a, b) => a + b, 0) || 1; this.post = this.post.map((p) => p / t); }
  get ability(): number { return this.grid.reduce((a, g, i) => a + g * this.post[i], 0); }
  get spread(): number { const m = this.ability; return Math.sqrt(this.grid.reduce((a, g, i) => a + (g - m) ** 2 * this.post[i], 0)); }
  get done(): boolean { return !this.left.length || this.asked >= this.max || (this.asked >= 3 && (this.spread < 0.45 || this.sure() > 0.95)); }
  /** How sure the posterior is of the decision itself (held by heart or not), 0.5…1: the check stops once it is clear,
   *  even while the ability is still loose (the simulated learners: it always asked all 8). */
  sure(target = DUE): number {
    let pass = 0;
    this.grid.forEach((g, i) => { const m = this.all.reduce((a, d) => a + 1 / (1 + Math.exp(-(g - d))), 0) / Math.max(1, this.all.length); if (m >= target) pass += this.post[i]; });
    return Math.max(pass, 1 - pass);
  }
  /** The next card to ask, or null when done. */
  next(): T | null {
    if (this.done) return null;
    const a = this.ability;
    let best = 0;
    this.left.forEach((y, k) => { if (Math.abs(y.d - a) < Math.abs(this.left[best].d - a)) best = k; });
    return this.left[best].x;
  }
  /** The answer to the card `next()` gave. */
  answer(card: T, ok: boolean) {
    const k = this.left.findIndex((y) => y.x === card);
    if (k < 0) return;
    const d = this.left.splice(k, 1)[0].d;
    this.asked++;
    this.post = this.post.map((p, i) => { const q = 1 / (1 + Math.exp(-(this.grid[i] - d))); return p * (ok ? q : 1 - q); });
    this.norm();
  }
  /** Held by heart: the average chance over every card of the check (asked or not) is at least `target`. */
  passes(target = DUE): boolean { return this.all.reduce((a, d) => a + this.chanceAt(d), 0) / Math.max(1, this.all.length) >= target; }
  /** The chance of a right answer on a card of difficulty d at the estimated ability. */
  chanceAt(d: number): number { return 1 / (1 + Math.exp(-(this.ability - d))); }
}
/** The difficulty the model holds for a card now (for callers that report what the adaptive check concluded). */
export const difficulty = (id: string) => diffOf(id);
/** For the simulated-learner test (scripts/learner-sim.mjs) only: forget everything held in memory. */
export function resetModelForSim() { st = null; pooled = null; seeded.clear(); }

// ---------- memory checks at ~7 and ~30 days (Portnoff et al. 2021) ----------
/** A unit's hadith is now kept by heart (its Keep lessons or the know check passed): the 7- and 30-day checks start. */
export function markKept(c: string, u: string) {
  const s = load(); s.k ??= {};
  if (!s.k[`${c}:${u}`]) { s.k[`${c}:${u}`] = Date.now(); save(); }
}
/** The memory check due now in a course (oldest first): a unit kept 7+ days ago without its 7-day check, or 30+ days
 *  without its 30-day check; null when none. A check missed for long is still asked once (the later one wins). */
export function memoryCheckDue(c: string): { u: string; at: 7 | 30 } | null {
  const s = load(), now = Date.now();
  let best: { u: string; at: 7 | 30; t: number } | null = null;
  for (const [k, t] of Object.entries(s.k ?? {})) {
    const [cc, u] = k.split(':');
    if (cc !== c) continue;
    const days = (now - t) / 864e5;
    const at: 7 | 30 | 0 = days >= 30 && !s.mc?.[`${k}:30`] ? 30 : days >= 7 && days < 30 && !s.mc?.[`${k}:7`] ? 7 : 0;
    if (at && (!best || t < best.t)) best = { u, at, t };
  }
  return best ? { u: best.u, at: best.at } : null;
}
export function memoryCheckDone(c: string, u: string, at: 7 | 30) {
  const s = load(); s.mc ??= {}; s.mc[`${c}:${u}:${at}`] = Date.now();
  if (at === 30) s.mc[`${c}:${u}:7`] ??= Date.now();
  save();
}

// ---------- never overloading (Bukhari 68): after ~3 new-content lessons in a day, a soft "review instead" ----------
const NEWD = 'courseNewDay';
type NewDay = { d: string; n: Record<string, number>; asked?: Record<string, 1> };
const newDay = (): NewDay => { try { const x = JSON.parse(localStorage.getItem(NEWD) || 'null') as NewDay | null; if (x && x.d === day()) return x; } catch { /* ignore */ } return { d: day(), n: {} }; };
/** A lesson that brought new content (not a review, practice or test) finished. */
export function noteNewLesson(c: string) { const x = newDay(); x.n[c] = (x.n[c] ?? 0) + 1; try { localStorage.setItem(NEWD, JSON.stringify(x)); } catch { /* ignore */ } }
/** Lines due now (looking ahead to the next session). */
export const reviewLoad = (c: string) => dueLines(c, 99).length;
/** Lines waiting beyond what a day's reviews take (the 2-minute review's 6 + a lesson's 3): new lines would pile up
 *  faster than they can come back (the simulated learners, 3 new lines a day, 60 days: 150 lines waiting). */
export const LOADED = 8;
/** Offer the soft review card now: 3+ new lessons today or too many lines waiting, lines waiting, not offered yet
 *  today. Offering it marks it. */
export function softReview(c: string): boolean {
  const x = newDay();
  if (((x.n[c] ?? 0) < 3 && reviewLoad(c) < LOADED) || x.asked?.[c] || !reviewWaiting(c)) return false;
  (x.asked ??= {})[c] = 1; try { localStorage.setItem(NEWD, JSON.stringify(x)); } catch { /* ignore */ }
  return true;
}
