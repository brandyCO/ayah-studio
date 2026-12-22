// Reminder banks (owner approval 2026-12-22, the hadith method's "What Duolingo's research papers add"; Yancey &
// Settles 2020, "A Sleeping, Recovering Bandit Algorithm for Optimizing Recurring Notifications"). Each kind of
// reminder has a bank of messages instead of one fixed line:
//   s  streak   the evening "your flame is waiting" note (src/ui/nudges.ts)
//   n  next     tomorrow's lesson at the usual lesson time (src/data/courseSpaced.ts remindUsual)
//   d  did      "Try it today" / "When will you use this?" (remindUse; the body is the learner's own action)
// Which message wins is learned from everyone, anonymously (refined 2026-12-22, the doc's "How it goes into Monaya's
// code"): when a reminder's time has passed the phone adds the word `ev:rb-{id}-s` to its daily usage words
// (src/usage.ts), when it is tapped `ev:rb-{id}-o`, and when a lesson is done within 2 hours of it being shown
// `ev:rb-{id}-w` (once per reminder). The server only adds those up per day (no id, no account, nothing about who)
// and once a week scores every message: the share of its reminders followed by a lesson within 2 hours, smoothed
// towards its bank's average (`reminder_scores`, read with `reminder_stats()`). Each pick is a weighted random draw:
// weight = the message's score × a recency penalty on this phone, 0 right after it was shown and fading over about a
// week ((1 − e^(−days/2.5))²), so good lines come more often, the others still get their turn, and the same words don't
// come back day after day. Until the first weekly score every message weighs the same.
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
/** Recency penalty: (1 − e^(−days / FADE))² (0.11 after a day, 0.45 after 3 days, 0.88 after a week). */
const FADE = 2.5;
/** A lesson within this long after a reminder counts for it. */
const WORKED = 2 * 36e5;

const DAY = 864e5;
const HIST = 'remind:hist'; // id → when it was last shown on this phone (ms)
const PEND = 'remind:pend'; // scheduled, not yet due: [id, at]
const SHOWN = 'remind:shown'; // shown in the last 2 hours, no lesson yet: [id, at]
const STATS = 'remind:stats'; // { at, s: { id: score } } (the weekly scores)

const read = <T,>(k: string, d: T): T => { try { return (JSON.parse(localStorage.getItem(k) ?? 'null') as T) ?? d; } catch { return d; } };
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* full or private */ } };

type Stats = Record<string, number>;
const stats = (): Stats => read<{ at: number; s: Stats }>(STATS, { at: 0, s: {} }).s ?? {};

/** The recency penalty at `when` for a message last shown `last` (1 if never). */
export function recency(last: number | undefined, when: number): number {
  if (!last) return 1;
  const r = 1 - Math.exp(-Math.max(0, when - last) / DAY / FADE);
  return r * r;
}

/** Messages for reminders at the given times, in order (a week of evening notes at once), each by weighted random:
 *  the weekly score × the recency penalty, counting the picks before it. */
export function pickMessages(bank: Bank, times: number[], rnd: () => number = Math.random): Msg[] {
  const list = BANKS[bank], st = stats(), last = { ...read<Record<string, number>>(HIST, {}) };
  const scored = list.some((m) => (st[m.id] ?? 0) > 0);
  const mean = scored ? list.reduce((x, m) => x + (st[m.id] ?? 0), 0) / list.length : 1;
  // A message the week did not score (new, or not shown) weighs its bank's average; none weighs less than 5 % of it.
  const base = (m: Msg) => (scored ? Math.max(st[m.id] ?? mean, 0.05 * mean) : 1);
  const out: Msg[] = [];
  for (const when of times) {
    const w = list.map((m) => base(m) * recency(last[m.id], when));
    const sum = w.reduce((x, y) => x + y, 0);
    let best: Msg;
    if (sum > 0) {
      let r = rnd() * sum, i = 0;
      while (i < list.length - 1 && (r -= w[i]) >= 0) i++;
      best = list[i];
    } else best = [...list].sort((a, b) => (last[a.id] ?? 0) - (last[b.id] ?? 0))[0];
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
  write(SHOWN, [...read<[string, number][]>(SHOWN, []), ...due.filter(([, at]) => now - at < WORKED).map(([id, at]): [string, number] => [id, at])]
    .filter(([, at]) => now - at < WORKED));
  write(PEND, pend.filter(([, at]) => at > now));
}

/** A reminder was tapped. */
export function noteOpened(id: string) {
  if (!/^[snd]\d{1,2}$/.test(id)) return;
  countDue();
  mark(`ev:rb-${id}-o`);
}

/** A lesson was done: each reminder shown in the 2 hours before it counts once as having worked. */
export function noteLesson() {
  countDue();
  const now = Date.now(), shown = read<[string, number][]>(SHOWN, []);
  for (const [id, at] of shown) if (at <= now && now - at < WORKED) mark(`ev:rb-${id}-w`);
  if (shown.length) write(SHOWN, []);
}

/** The weekly scores, asked at most once a day. */
async function fetchStats() {
  const kept = read<{ at: number; s: Stats }>(STATS, { at: 0, s: {} });
  if (Date.now() - kept.at < DAY) return;
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/reminder_stats`, {
      method: 'POST', headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' }, body: '{}',
    });
    if (!r.ok) return;
    const rows = await r.json() as { id: string; score: number }[];
    const s: Stats = {};
    for (const x of rows) if (/^[snd]\d{1,2}$/.test(x.id) && Number.isFinite(x.score)) s[x.id] = Math.min(1, Math.max(0, x.score));
    write(STATS, { at: Date.now(), s });
  } catch { /* offline: next time */ }
}

/** App start and each return: count what was shown meanwhile, refresh the totals. */
export function initReminderBank() {
  countDue();
  void fetchStats();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) countDue(); });
}
