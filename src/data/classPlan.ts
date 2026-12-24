// Monaya Class, the thinking part (docs/class.md): what a teacher's roster looks like, what each tap at a lesson does to it
// before the server answers, who needs the teacher first, which review is late and what the next portion could be. Pure:
// no network, no storage, no words (scripts/check-class.mjs runs it in node).

export type ClassKind = 'new' | 'review';
export interface Portion { id: string; kind: ClassKind; s: number; a: number; b: number; due: string | null; at: string; prog: number; ready: boolean }
export interface Hearing { id: string; kind: ClassKind; s: number; a: number; b: number; good: boolean; line: number | null; rec?: number | null; por?: string | null; at: string }
export interface ClassRec { id: number; s: number; a: number; b: number; secs: number; path: string; por: string | null; at: string; new: boolean }
/** Held by heart as the teacher heard it: surah, from, to, last Good (days since 1970, UTC), Goods since the last Again, 1 = the last was Again. */
export type Held = [number, number, number, number, number, number];
export interface AppNote { kept?: number[]; streak?: number }
export interface Person {
  who: string; name: string; at: string; joined: boolean; share: boolean; paused: boolean; figure: string | null; /** a kept student's character, picked by the teacher */ look?: string | null; streak: number | null;
  /** this week's days: opened the Quran on their own phone (joined) / heard by the teacher, bits, Saturday = 1 */
  days: number | null; hdays: number; note: AppNote | null;
  portions: Portion[]; last: { s: number; a: number; b: number; kind: ClassKind }[] | null; heard: Hearing[]; held: Held[]; recs: ClassRec[]; cheered: string | null;
}
export interface ClassInfo { id: string; name: string; by: string; created_at: string; closed_at: string | null; code: string; code_until: string; token: string; token_until: string; people: number }
export interface ClassPlanState { selling: boolean; seats: number; used: number; trial_until: string | null; paid: { until: string; seats: number; renews: boolean; store: string; state: string } | null }
/** Students a teacher always has free (the server's class_seats). */
export const FREE_SEATS = 5;
/** Where a teacher stands with the store: paying, in the free month, or a payment the store could not take. */
export function planNow(p: ClassPlanState, now = Date.now()) {
  const paid = !!p.paid && Date.parse(p.paid.until) > now;
  return { paid, trial: !paid && !!p.trial_until && Date.parse(p.trial_until) > now, unpaid: /grace|hold/.test(p.paid?.state ?? '') };
}
export interface Roster { class: ClassInfo; plan: ClassPlanState; at: string; gone: { who: string; name: string; at: string; by: string }[]; people: Person[] }

/** One tap at a lesson; the server's class_apply() takes the same (ids are made here, so nothing counts twice). */
export type Op =
  | { t: 'kept'; who: string; name: string; look?: string; at: number }
  | { t: 'look'; who: string; look: string }
  | { t: 'name'; who: string; name: string }
  | { t: 'drop' | 'back'; who: string }
  | { t: 'portion'; id: string; who: string; kind: ClassKind; s: number; a: number; b: number; due: string | null; at: number }
  | { t: 'unportion'; id: string }
  | { t: 'heard'; id: string; who: string; kind: ClassKind; s: number; a: number; b: number; good: boolean; line: number | null; rec: number | null; por: string | null; at: number }
  | { t: 'unheard'; id: string }
  | { t: 'line'; id: string; line: number | null }
  | { t: 'cheer'; id: string; who: string; line: number; at: number };

const DAY = 86_400_000;
const p2 = (n: number) => String(n).padStart(2, '0');
export const localKey = (ms: number) => { const d = new Date(ms); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
/** A local day as a number (days since 1970), so days can be taken from each other. */
export const dayNum = (key: string) => Math.round(Date.parse(`${key}T00:00:00Z`) / DAY);
export const keyOf = (n: number) => new Date(n * DAY).toISOString().slice(0, 10);
const todayNum = (now: number) => dayNum(localKey(now));
/** Saturday = 0 … Friday = 6 (1970-01-01 was a Thursday). */
export const weekBit = (day: number) => (((day + 5) % 7) + 7) % 7;
const sameWeek = (a: number, b: number) => a - weekBit(a) === b - weekBit(b);

// ---------------------------------------------------------------- one tap, on the roster this phone keeps

const BLOCK = 20;
/** `held` after one more hearing, the way class_held() counts it: blocks of 20 ayat, each with its own age. */
function heldWith(held: Held[], s: number, a: number, b: number, good: boolean, day: number): Held[] {
  const out = held.map((h) => [...h] as Held);
  for (let k = Math.floor((a - 1) / BLOCK); k <= Math.floor((b - 1) / BLOCK); k++) {
    const lo = k * BLOCK + 1, hi = lo + BLOCK - 1, from = Math.max(a, lo), to = Math.min(b, hi);
    const mine = out.filter((h) => h[0] === s && h[1] >= lo && h[2] <= hi);
    // Again counts against what is held only where it covers some of it (the next ayat still being learned do not)
    if (!good) { if (mine.some((h) => h[1] <= to && h[2] >= from)) for (const h of mine) { h[4] = 0; h[5] = 1; } continue; }
    const goods = (mine[0] && !mine[0][5] ? mine[0][4] : 0) + 1;
    let f = from, t = to;
    const rest: Held[] = [];
    for (const h of mine) {
      if (h[1] <= t + 1 && h[2] >= f - 1) { f = Math.min(f, h[1]); t = Math.max(t, h[2]); } else rest.push(h);
      out.splice(out.indexOf(h), 1);
    }
    for (const h of [...rest, [s, f, t] as unknown as Held]) out.push([s, h[1], h[2], day, goods, 0]);
  }
  return out.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
}

const kept = (who: string, name: string, at: number, look: string | null = null): Person => ({ who, name, look, at: new Date(at).toISOString(), joined: false, share: true, paused: false, figure: null, streak: null,
  days: null, hdays: 0, note: null, portions: [], last: null, heard: [], held: [], recs: [], cheered: null });

/** The roster after `op`; the same roster when the op changes nothing here. */
export function applyOp(r: Roster, op: Op, now = Date.now()): Roster {
  const one = (who: string, f: (p: Person) => Person): Roster => ({ ...r, people: r.people.map((p) => (p.who === who ? f(p) : p)) });
  switch (op.t) {
    case 'kept':
      if (r.people.some((p) => p.who === op.who)) return r;
      return { ...r, plan: { ...r.plan, used: r.plan.used + 1 }, people: [...r.people, kept(op.who, op.name, op.at, op.look)] };
    case 'name': return one(op.who, (p) => ({ ...p, name: op.name }));
    case 'look': return one(op.who, (p) => ({ ...p, look: op.look }));
    case 'drop': {
      const p = r.people.find((x) => x.who === op.who);
      if (!p) return r;
      return { ...r, plan: { ...r.plan, used: Math.max(0, r.plan.used - 1) }, people: r.people.filter((x) => x !== p), gone: [{ who: p.who, name: p.name, at: new Date(now).toISOString(), by: 'teacher' }, ...r.gone] };
    }
    case 'back': {
      const g = r.gone.find((x) => x.who === op.who);
      if (!g || g.by === 'student') return r;
      return { ...r, plan: { ...r.plan, used: r.plan.used + 1 }, gone: r.gone.filter((x) => x !== g), people: [...r.people, kept(g.who, g.name, now)] };
    }
    case 'portion': return one(op.who, (p) => {
      const was = p.portions.find((x) => x.id === op.id), same = was && was.s === op.s && was.a === op.a;
      const next: Portion = { id: op.id, kind: op.kind, s: op.s, a: op.a, b: op.b, due: op.due, at: was?.at ?? new Date(op.at).toISOString(),
        prog: same ? Math.min(was.prog, op.b - op.a + 1) : 0, ready: !!(same && was.ready && was.b === op.b) };
      return { ...p, portions: [...p.portions.filter((x) => x.id !== op.id && x.kind !== op.kind), next].sort((x, y) => (x.kind < y.kind ? -1 : 1)) };
    });
    case 'unportion': return { ...r, people: r.people.map((p) => (p.portions.some((x) => x.id === op.id) ? { ...p, portions: p.portions.filter((x) => x.id !== op.id) } : p)) };
    case 'heard': return one(op.who, (p) => {
      if (p.heard.some((h) => h.id === op.id)) return p;
      const { t: _t, who: _w, at, ...h } = op;
      const day = todayNum(at), por = p.portions.find((x) => x.id === op.por);
      const done = !!por && op.good && por.s === op.s && por.b <= op.b;
      return { ...p,
        heard: [{ ...h, at: new Date(at).toISOString() }, ...p.heard], held: heldWith(p.held, op.s, op.a, op.b, op.good, Math.floor(at / DAY)),
        hdays: sameWeek(day, todayNum(now)) ? p.hdays | (1 << weekBit(day)) : p.hdays,
        // Marked, or the same ayat heard since it was sent: it waits no more (as the server says it).
        recs: p.recs.some((x) => x.new) ? p.recs.map((x) => (x.id === op.rec || (x.s === op.s && x.a >= op.a && x.b <= op.b && Date.parse(x.at) < at) ? { ...x, new: false } : x)) : p.recs,
        portions: done ? p.portions.filter((x) => x !== por) : p.portions.map((x) => (x === por ? { ...x, ready: false } : x)),
        last: done ? [{ s: por.s, a: por.a, b: por.b, kind: por.kind }, ...(p.last ?? []).filter((x) => x.kind !== por.kind)] : p.last };
    });
    case 'unheard': return { ...r, people: r.people.map((p) => {
      const h = p.heard.find((x) => x.id === op.id);
      if (!h) return p;
      const back = h.good && h.por && !p.portions.some((x) => x.kind === h.kind);
      return { ...p, heard: p.heard.filter((x) => x !== h), recs: h.rec ? p.recs.map((x) => (x.id === h.rec ? { ...x, new: true } : x)) : p.recs,
        portions: back ? [...p.portions, { id: h.por!, kind: h.kind, s: h.s, a: h.a, b: h.b, due: null, at: h.at, prog: 0, ready: false }] : p.portions };
    }) };
    case 'line': return { ...r, people: r.people.map((p) => (p.heard.some((h) => h.id === op.id) ? { ...p, heard: p.heard.map((h) => (h.id === op.id ? { ...h, line: op.line } : h)) } : p)) };
    case 'cheer': return one(op.who, (p) => ({ ...p, cheered: new Date(op.at).toISOString() }));
  }
}

/** The days kept from an earlier week do not belong to this one. */
export function thisWeek(r: Roster, now = Date.now()): Roster {
  const was = todayNum(Date.parse(r.at)), day = todayNum(now);
  if (sameWeek(was, day)) return r;
  return { ...r, people: r.people.map((p) => ({ ...p, days: p.days === null ? null : 0, hdays: 0 })) };
}

// ---------------------------------------------------------------- what is late, and who needs the teacher first

/** Days until a heard portion wants hearing again, by how many times in a row it was Good. */
const AGAIN_IN = [1, 3, 7, 14, 30, 45];
export interface Review { s: number; a: number; b: number; late: number; weak: boolean; /** the day it was last Good */ last: number }

/** Every review due today or earlier, the latest first; neighbouring parts of a surah together while they stay about five
 *  pages (`len` = words of an ayah; a page holds about 130). */
export function reviews(p: Person, len: (s: number, a: number) => number, now = Date.now()): Review[] {
  const day = Math.floor(now / DAY), out: Review[] = [];
  const words = (s: number, a: number, b: number) => { let n = 0; for (let i = a; i <= b; i++) n += len(s, i); return n; };
  for (const [s, a, b, last, goods, weak] of p.held) {
    const late = day - last - (weak ? AGAIN_IN[0] : AGAIN_IN[Math.min(goods, AGAIN_IN.length - 1)]);
    if (late < 0) continue;
    // what is set as a portion now is not asked twice
    if (p.portions.some((x) => x.s === s && x.a <= b && x.b >= a)) continue;
    const prev = out.at(-1);
    if (prev && prev.s === s && prev.b === a - 1 && words(s, prev.a, b) <= 640) { prev.b = b; prev.late = Math.max(prev.late, late); prev.last = Math.min(prev.last, last); prev.weak ||= !!weak; } else out.push({ s, a, b, late, weak: !!weak, last });
  }
  return out.sort((x, y) => Number(y.weak) - Number(x.weak) || y.late - x.late || x.s - y.s);
}

/** Whole surahs held by heart, and the parts of others. */
export function holds(p: Person, ayahs: (s: number) => number): { full: number[]; part: { s: number; a: number; b: number }[] } {
  const by = new Map<number, [number, number][]>();
  for (const [s, a, b] of p.held) {
    const l = by.get(s) ?? [], e = l.at(-1);
    if (e && a <= e[1] + 1) e[1] = Math.max(e[1], b); else l.push([a, b]);
    by.set(s, l);
  }
  const full: number[] = [], part: { s: number; a: number; b: number }[] = [];
  for (const [s, l] of by) if (l.length === 1 && l[0][0] === 1 && l[0][1] >= ayahs(s)) full.push(s); else for (const [a, b] of l) part.push({ s, a, b });
  return { full, part };
}

export const heardToday = (p: Person, now = Date.now()) => p.heard.some((h) => localKey(Date.parse(h.at)) === localKey(now));
export const openedToday = (p: Person, now = Date.now()) => p.days !== null && !!(p.days & (1 << weekBit(todayNum(now))));
/** Days since the teacher last heard them (since they came to the class, when never). */
export const quietDays = (p: Person, now = Date.now()) => todayNum(now) - todayNum(Date.parse(p.heard[0]?.at ?? p.at));

export type Need = 'paused' | 'rec' | 'ready' | 'late' | 'none' | 'review' | 'quiet' | 'ok' | 'heard';
/** Why this student comes where they do, with the number that goes with it (days late, days quiet, reviews waiting). */
export function need(p: Person, len: (s: number, a: number) => number, now = Date.now()): { k: Need; n: number; score: number } {
  if (p.paused) return { k: 'paused', n: 0, score: -100 };
  if (p.recs.some((x) => x.new)) return { k: 'rec', n: p.recs.filter((x) => x.new).length, score: 900 };
  if (heardToday(p, now)) return { k: 'heard', n: 0, score: -10 };
  if (p.portions.some((x) => x.ready)) return { k: 'ready', n: 0, score: 800 };
  const today = todayNum(now), late = Math.max(0, ...p.portions.map((x) => (x.due ? today - dayNum(x.due) : 0)));
  if (late > 0) return { k: 'late', n: late, score: 700 + Math.min(99, late) };
  if (!p.portions.length) return { k: 'none', n: 0, score: 600 + Math.min(99, quietDays(p, now)) };
  // Not heard for over a week: a weekly lesson was missed. Old reviews come after that and never as an alarm: with a class
  // of twenty there are always some.
  const q = quietDays(p, now), rv = reviews(p, len, now);
  if (q >= 8) return { k: 'quiet', n: q, score: 500 + Math.min(99, q) };
  if (rv.length) return { k: 'review', n: rv.length, score: (rv[0].weak ? 400 : 300) + Math.min(99, rv.length) };
  return { k: 'ok', n: q, score: q };
}

export function sorted(r: Roster, by: 'need' | 'name', len: (s: number, a: number) => number, now = Date.now()): Person[] {
  const az = (x: Person, y: Person) => x.name.localeCompare(y.name) || (x.who < y.who ? -1 : 1);
  if (by === 'name') return [...r.people].sort(az);
  const n = new Map(r.people.map((p) => [p.who, need(p, len, now).score]));
  return [...r.people].sort((x, y) => n.get(y.who)! - n.get(x.who)! || az(x, y));
}

// ---------------------------------------------------------------- the next portion

export interface Range { s: number; a: number; b: number }
/** The portion that could come next: from where the last one stopped, about as much as this student has been taking,
 *  through the surahs in the direction they have been going (from An-Nas back, or forwards). null: nothing to go by. */
export function nextNew(p: Person, ayahs: (s: number) => number, len: (s: number, a: number) => number): Range | null {
  const open = p.portions.find((x) => x.kind === 'new');
  const goods = p.heard.filter((h) => h.kind === 'new' && h.good);
  const last: Range | undefined = open ?? p.last?.find((x) => x.kind === 'new') ?? goods[0];
  if (!last) return null;
  const words = (r: Range) => { let n = 0; for (let i = r.a; i <= r.b; i++) n += len(r.s, i); return n; };
  const amount = Math.max(words(last), ...goods.slice(0, 3).map(words));
  const full = new Set(holds(p, ayahs).full);
  let { s } = last, a = last.b + 1;
  if (a > ayahs(s)) {
    const back = full.has(s + 1) && !full.has(s - 1) ? true : full.has(s - 1) && !full.has(s + 1) ? false : s >= 58;
    const step = back ? -1 : 1;
    do { s += step; } while (s >= 1 && s <= 114 && full.has(s));
    if (s < 1 || s > 114) return null;
    a = 1;
    const held = p.held.filter((h) => h[0] === s && h[1] <= a).sort((x, y) => x[1] - y[1]);
    for (const h of held) if (h[1] <= a) a = Math.max(a, h[2] + 1);
  }
  const end = ayahs(s);
  let b = a, sum = len(s, a);
  while (b < end && sum + len(s, b + 1) / 2 <= amount) sum += len(s, ++b);
  // a small tail of the surah goes with it
  let rest = 0;
  for (let i = b + 1; i <= end; i++) rest += len(s, i);
  if (rest > 0 && rest <= amount * 0.35) b = end;
  return { s, a, b };
}

/** The day a new portion is due when nobody says: as many days on as the last gaps between lessons (1–7), else a week. */
export function nextDue(p: Person, now = Date.now()): string {
  const days = [...new Set(p.heard.map((h) => todayNum(Date.parse(h.at))))].sort((a, b) => b - a), t = todayNum(now);
  const gaps = days.slice(0, 4).map((d, i, l) => (i ? l[i - 1] - d : 0)).filter((g) => g > 0).sort((a, b) => a - b);
  const g = gaps.length ? gaps[Math.floor(gaps.length / 2)] : 7;
  return keyOf(t + Math.min(7, Math.max(1, g)));
}
