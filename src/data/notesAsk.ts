// When the app may ask for notifications (24 Dec, after Duolingo's flow: Marwan's screenshots and the checklist doc
// "Monaya vs Duolingo: every detail checklist"). The phone's own prompt only shows a couple of times ever, so it is
// never wasted: every ask is ours first, said at a moment the reminder clearly helps, and the phone's prompt only
// follows a yes. This device only: the permission belongs to the phone, not the account.
//
// The rules:
// - The first ask is a screen in the onboarding, right after the daily goals ("so it becomes a habit").
// - After a "not now", at most three more asks, each at least three days after the last, and only at a moment with a
//   reason of its own: the first lesson or flame (`good`), the lanterns run out (`lanterns`), a chest still locked
//   (`chest`), a streak of three days or more (`streak`).
// - Once the phone refuses for good, an ask offers the phone's settings instead, at most twice.
// - A yes ends all of it.

export type AskWhy = 'onboard' | 'good' | 'lanterns' | 'chest' | 'streak';
interface State { n: number; at: number; settings?: number; yes?: boolean }

const KEY = 'notesAsk';
const DAY = 86_400_000;
export const MAX_ASKS = 4, GAP_DAYS = 3, MAX_SETTINGS = 2;

export function askState(): State {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null') as State | null;
    if (v && typeof v.n === 'number' && typeof v.at === 'number') return v;
  } catch { /* private */ }
  // Asked before this module existed (the old one-time ask): counts as one ask.
  try { if (localStorage.getItem('nudgeAsked') === 'true') return { n: 1, at: 0 }; } catch { /* private */ }
  return { n: 0, at: 0 };
}
function save(s: State) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
    // review.ts waits for the reminders ask before the rating card: any ask counts.
    localStorage.setItem('nudgeAsked', 'true');
  } catch { /* private */ }
}

/** May we ask now, for this reason? `denied`: the phone will not show its prompt any more. */
export function mayAsk(why: AskWhy, denied: boolean, now = Date.now()): boolean {
  const s = askState();
  if (s.yes) return false;
  if (why === 'onboard') return s.n === 0;
  if (now - s.at < GAP_DAYS * DAY) return false;
  if (denied) return (s.settings ?? 0) < MAX_SETTINGS;
  return s.n < MAX_ASKS;
}

export function noteAsked(settings = false, now = Date.now()) {
  const s = askState();
  save({ ...s, n: s.n + (settings ? 0 : 1), settings: (s.settings ?? 0) + (settings ? 1 : 0), at: now });
}
export function noteYes() { save({ ...askState(), yes: true }); }
