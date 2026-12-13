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

interface State { s: Record<string, number>; d: Record<string, number>; h: Record<string, [number, number]> }
const KEY = 'courseModel', Q = 'courseAnsQ', POOL = 'courseDiff';
const TARGET = 0.8, K = 0.25;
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
  trim(s.d, 600); trim(s.h, 400);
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
const skill = (c: string) => load().s[c] ?? 0.9; // a new learner gets most first-round cards right

/** The chance this learner answers the card right, 0–1. */
export function chance(c: string, id: string): number { return 1 / (1 + Math.exp(-(skill(c) - diffOf(id)))); }

/** Among the cards a recipe allows, the `n` nearest the target chance (their order kept). */
export function tune<T>(c: string, cards: T[], idOf: (x: T) => string | null, n: number): T[] {
  if (cards.length <= n) return cards;
  const scored = cards.map((x, i) => { const id = idOf(x); return { x, i, d: id ? Math.abs(chance(c, id) - TARGET) : 0 }; });
  const keep = new Set(scored.slice().sort((a, b) => a.d - b.d || a.i - b.i).slice(0, n).map((y) => y.i));
  return scored.filter((y) => keep.has(y.i)).map((y) => y.x);
}

/** Recall now of an item / line (1 = just learned, 0 = gone); 0 for one never seen. */
export function recall(key: string): number {
  const h = load().h[key];
  if (!h) return 0;
  const days = (Date.now() - h[1]) / 864e5;
  return Math.pow(2, -days / h[0]);
}

/** One answer: the learner's skill, the card's difficulty, the item's half-life, and the pool's queue. */
export function answered(c: string, id: string | null, memKey: string | null, ok: boolean, ms: number) {
  const s = load();
  if (id) {
    const p = chance(c, id), y = ok ? 1 : 0;
    s.s[c] = Math.max(-3, Math.min(5, skill(c) + K * (y - p)));
    const d = diffOf(id) - K * 0.5 * (y - p);
    delete s.d[id]; s.d[id] = Math.round(d * 100) / 100; // newest last (trim drops the oldest)
    queue({ k: id, r: y, ms: Math.round(Math.min(ms, 120000)) });
  }
  if (memKey) {
    const old = s.h[memKey]?.[0] ?? 1;
    delete s.h[memKey];
    s.h[memKey] = [Math.max(0.25, Math.min(180, ok ? old * 2 : old / 2)), Date.now()];
  }
  save();
}

// ---------- the pool ----------
type Row = { k: string; r: number; ms: number };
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
