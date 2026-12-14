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

interface State {
  s: Record<string, number>; d: Record<string, number>; h: Record<string, [number, number]>; /** answers per course (calibration) */ n?: Record<string, number>;
  /** formats met (a new one is introduced once, with a tip) */ f?: Record<string, number>;
  /** formats used per local day (rotation: yesterday's heavy formats step back) */ u?: Record<string, Record<string, number>>;
  /** each item's last format and when ("c:u:i" → [fmt, ts]): a later answer on it tells which format taught it best */ l?: Record<string, [string, number]>;
}
const KEY = 'courseModel', Q = 'courseAnsQ', POOL = 'courseDiff';
const TARGET = 0.8, K = 0.25, K_NEW = 0.6, CALIBRATE = 20;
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
  trim(s.d, 600); trim(s.h, 400); if (s.l) trim(s.l, 400);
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
const FMT: Record<string, number> = { read: -9, choice: -0.6, match: -0.3, pieces: 0, order: 0.1, letters: 0.3, spell: 0.5, fade: 0.4, type: 0.7, trace: 0.2 };
function prior(id: string): number {
  const [, , , f, r] = id.split('/');
  return (FMT[f] ?? 0) + 0.45 * Number(r);
}
let pooled: Record<string, number> | null = null;
function pool(): Record<string, number> {
  if (pooled) return pooled;
  try { pooled = (JSON.parse(localStorage.getItem(POOL) || '{}') as { d?: Record<string, number> }).d ?? {}; } catch { pooled = {}; }
  return pooled;
}
const diffOf = (id: string) => load().d[id] ?? pool()[id] ?? prior(id);
const fmtOf = (id: string) => id.split('/')[3] ?? '';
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
  const target = (j: number) => (m <= 2 ? TARGET : j === 0 || j === m - 1 ? 0.9 : 0.7);
  const cost = (y: { p: number; b: number }, j: number) => Math.abs(y.p - target(j)) + y.b;
  const out: T[] = [];
  for (let j = 0; j < m; j++) {
    let best = 0;
    left.forEach((y, k) => { if (cost(y, j) < cost(left[best], j)) best = k; });
    out.push(left.splice(best, 1)[0].x);
  }
  return out;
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
  return Math.pow(2, -days / h[0]);
}

/** The daily 2-minute review: the lines of a course starting to slip (recall under 0.75), weakest first. */
export function dueLines(c: string, max = 6): { u: string; i: number; ln: number; r: number }[] {
  const out: { u: string; i: number; ln: number; r: number }[] = [];
  for (const k of Object.keys(load().h)) {
    const p = k.split(':');
    if (p.length !== 4 || p[0] !== c || !/^\d+$/.test(p[3])) continue;
    const r = recall(k);
    if (r < 0.75) out.push({ u: p[1], i: Number(p[2]), ln: Number(p[3]), r });
  }
  return out.sort((a, b) => a.r - b.r).slice(0, max);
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
export function answered(c: string, id: string | null, memKey: string | null, ok: boolean, ms: number) {
  const s = load();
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
    queue({ k: id, r: ok ? 1 : 0, ms: Math.round(Math.min(ms, 120000)), p: Math.round(p * 100) / 100, ...(pf ? { pf } : {}) });
  }
  if (memKey) {
    const old = s.h[memKey]?.[0] ?? 1;
    delete s.h[memKey];
    s.h[memKey] = [Math.max(0.25, Math.min(180, ok ? old * 2 : old / 2)), Date.now()];
  }
  save();
}

// ---------- the pool ----------
type Row = { k: string; r: number; ms: number; p?: number; pf?: string };
function queue(r: Row) {
  let q: Row[] = [];
  try { q = JSON.parse(localStorage.getItem(Q) || '[]') as Row[]; } catch { q = []; }
  q.push(r);
  try { localStorage.setItem(Q, JSON.stringify(q.slice(-400))); } catch { /* ignore */ }
  if (q.length >= 20) void flushAnswers();
}
let sending = false;
/** Sends queued answers (at the lesson's end, or 20 at a time); kept for later when offline. */
export async function flushAnswers() {
  if (sending || !navigator.onLine || !SUPABASE_URL) return;
  let q: Row[] = [];
  try { q = JSON.parse(localStorage.getItem(Q) || '[]') as Row[]; } catch { return; }
  if (!q.length) return;
  sending = true;
  try {
    while (q.length) {
      const part = q.slice(0, 40);
      const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/course_answer_add`, {
        method: 'POST', keepalive: true,
        headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ rows: part }),
      });
      if (!res.ok) break;
      q = q.slice(part.length);
      try { localStorage.setItem(Q, JSON.stringify(q)); } catch { break; }
    }
  } catch { /* offline: kept */ } finally { sending = false; }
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
}
