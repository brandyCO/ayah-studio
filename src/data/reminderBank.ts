// Reminder banks (owner approval 2026-12-22, the hadith method's "What Duolingo's research papers add"; Yancey &
// Settles 2020, "A Sleeping, Recovering Bandit Algorithm for Optimizing Recurring Notifications"). Each kind of
// reminder has a bank of messages instead of one fixed line:
//   s  streak   the evening "your flame is waiting" note (src/ui/nudges.ts)
//   n  next     tomorrow's lesson at the usual lesson time (src/data/courseSpaced.ts remindUsual)
//   d  did      "Try it today" / "When will you use this?" (remindUse; the body is the learner's own action)
// A message that was just used RESTS for a few days before it can come again on this phone (and recovers slowly after
// that), so the same words never wear out. Which message wins is learned from everyone, anonymously: when a reminder's
// time has passed the phone adds the word `ev:rb-{id}-s` to its daily usage words (src/usage.ts), and when it is
// tapped `ev:rb-{id}-o`; the server only adds those up per day (no id, no account, nothing about who), and
// `reminder_stats()` returns the last 30 days' totals per message. Each pick draws from a Beta(opens+1, misses+1) per
// message times its recovery on this phone, so good lines are used more while the others still get tried.
// A reminder the app cancels before its time (the flame was lit first) is never counted.
// Bias kept in mind: a phone that never opens the app again never reports its last reminders.

import { SUPABASE_KEY, SUPABASE_URL } from '../cloud/config';
import { mark } from '../usage';

export type Bank = 's' | 'n' | 'd';
/** A message: its id (`s2`) and its string keys (title, body). Message 0 of each bank is the line used before. */
export interface Msg { id: string; t: string; b?: string }

const BANKS: Record<Bank, Msg[]> = {
  s: [
    { id: 's0', t: 'nudge.riskTitle', b: 'nudge.riskBody' },
    { id: 's1', t: 'rb.s1t', b: 'rb.s1b' },
    { id: 's2', t: 'rb.s2t', b: 'rb.s2b' },
    { id: 's3', t: 'rb.s3t', b: 'rb.s3b' },
    { id: 's4', t: 'rb.s4t', b: 'rb.s4b' },
  ],
  n: [
    { id: 'n0', t: 'c.usualTitle', b: 'c.usualBody' },
    { id: 'n1', t: 'c.rb.n1t', b: 'c.rb.n1b' },
    { id: 'n2', t: 'c.rb.n2t', b: 'c.rb.n2b' },
    { id: 'n3', t: 'c.rb.n3t', b: 'c.rb.n3b' },
    { id: 'n4', t: 'c.rb.n4t', b: 'c.rb.n4b' },
  ],
  d: [
    { id: 'd0', t: 'c.quest' },
    { id: 'd1', t: 'c.useNote' },
    { id: 'd2', t: 'c.rb.d2t' },
    { id: 'd3', t: 'c.rb.d3t' },
    { id: 'd4', t: 'c.rb.d4t' },
  ],
};
/** Days a message rests on this phone after it was used, and how slowly it recovers after that. */
const REST: Record<Bank, number> = { s: 3, n: 3, d: 2 };
const RECOVER = 7;

const DAY = 864e5;
const HIST = 'remind:hist'; // id → when it was last shown on this phone (ms)
const PEND = 'remind:pend'; // scheduled, not yet due: [id, at]
const STATS = 'remind:stats'; // { at, s: { id: [sent, opened] } }

const read = <T,>(k: string, d: T): T => { try { return (JSON.parse(localStorage.getItem(k) ?? 'null') as T) ?? d; } catch { return d; } };
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* full or private */ } };

type Stats = Record<string, [number, number]>;
const stats = (): Stats => read<{ at: number; s: Stats }>(STATS, { at: 0, s: {} }).s ?? {};

// A Beta(a, b) draw from two Gamma draws (Marsaglia & Tsang; a, b ≥ 1 here).
function gamma(a: number, rnd: () => number): number {
  const d = a - 1 / 3, c = 1 / Math.sqrt(9 * d);
  for (;;) {
    let x: number, v: number;
    do { const u1 = rnd() || 1e-12, u2 = rnd(); x = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2); v = 1 + c * x; } while (v <= 0);
    v = v * v * v;
    const u = rnd() || 1e-12;
    if (Math.log(u) < 0.5 * x * x + d - d * v + d * Math.log(v)) return d * v;
  }
}
const beta = (a: number, b: number, rnd: () => number) => { const x = gamma(a, rnd); return x / (x + gamma(b, rnd)); };

/** How ready a message is at `when` after it was last used `last` (0 while resting, rising to 1). */
function recovery(bank: Bank, last: number | undefined, when: number): number {
  if (!last) return 1;
  const days = (when - last) / DAY;
  if (days < REST[bank]) return 0;
  return 1 - 0.5 * Math.exp(-(days - REST[bank]) / RECOVER);
}

/** Messages for reminders at the given times, in order (a week of evening notes at once: each its own message,
 *  none twice while resting). Falls back to the least recently used when every message rests. */
export function pickMessages(bank: Bank, times: number[], rnd: () => number = Math.random): Msg[] {
  const list = BANKS[bank], st = stats(), last = { ...read<Record<string, number>>(HIST, {}) };
  const out: Msg[] = [];
  for (const when of times) {
    let best: Msg | null = null, bestV = -1;
    for (const m of list) {
      const r = recovery(bank, last[m.id], when);
      if (r <= 0) continue;
      const [sent = 0, opened = 0] = st[m.id] ?? [];
      const o = Math.min(opened, sent);
      const v = beta(o + 1, sent - o + 1, rnd) * r;
      if (v > bestV) { bestV = v; best = m; }
    }
    if (!best) best = [...list].sort((a, b) => (last[a.id] ?? 0) - (last[b.id] ?? 0))[0];
    last[best.id] = when;
    out.push(best);
  }
  return out;
}

/** The reminders of a bank just (re)scheduled: those still to come replace the bank's earlier ones (which the app
 *  cancelled when it scheduled again). The past ones are counted first. */
type Pend = [string, number, string?]; // id, when, slot (one notification of several in a bank: 'd' morning / evening / night)
export function noteScheduled(bank: Bank, items: { id: string; at: number }[], slot = '') {
  countDue();
  const now = Date.now();
  const keep = read<Pend[]>(PEND, []).filter(([id, at, sl = '']) => !(id[0] === bank && sl === slot && at > now));
  write(PEND, [...keep, ...items.filter((x) => x.at > now).map((x): Pend => (slot ? [x.id, x.at, slot] : [x.id, x.at]))]);
}

/** A bank's reminders were cancelled with nothing new (the reminders were switched off). */
export function noteCancelled(bank: Bank) { noteScheduled(bank, []); }

/** Reminders whose time has passed were shown: rest them and count them (anonymously). */
export function countDue() {
  const now = Date.now(), pend = read<Pend[]>(PEND, []);
  const due = pend.filter(([, at]) => at <= now);
  if (!due.length) return;
  const hist = read<Record<string, number>>(HIST, {});
  for (const [id, at] of due) { hist[id] = Math.max(hist[id] ?? 0, at); mark(`ev:rb-${id}-s`); }
  write(HIST, hist);
  write(PEND, pend.filter(([, at]) => at > now));
}

/** A reminder was tapped. */
export function noteOpened(id: string) {
  if (!/^[snd]\d{1,2}$/.test(id)) return;
  countDue();
  mark(`ev:rb-${id}-o`);
}

/** The last 30 days' totals, asked at most once a day. */
async function fetchStats() {
  const kept = read<{ at: number; s: Stats }>(STATS, { at: 0, s: {} });
  if (Date.now() - kept.at < DAY) return;
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/reminder_stats`, {
      method: 'POST', headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' }, body: '{}',
    });
    if (!r.ok) return;
    const rows = await r.json() as { id: string; sent: number; opened: number }[];
    const s: Stats = {};
    for (const x of rows) if (/^[snd]\d{1,2}$/.test(x.id)) s[x.id] = [Math.max(0, x.sent | 0), Math.max(0, x.opened | 0)];
    write(STATS, { at: Date.now(), s });
  } catch { /* offline: next time */ }
}

/** App start and each return: count what was shown meanwhile, refresh the totals. */
export function initReminderBank() {
  countDue();
  void fetchStats();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) countDue(); });
}
