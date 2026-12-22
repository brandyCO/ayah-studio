// The 100-day streak gift (owner 2026-12-22, item 28): three days of Devoted, once per account. The server decides
// (devoted_streak_gift: the account's age and its days of progress); the phone asks after the streak moment of any day from
// the 100th, at most once a week until it is given, and says so in a note (Devoted's crest then shows on Me).
import { dayKey } from './readLog';
import { addDays } from './journey';
import { keepDevoted, type Devoted } from './devoted';

const KEY = 'streakGift';

export async function streakGift(days: number) {
  if (days < 100) return;
  let was = '';
  try { was = localStorage.getItem(KEY) ?? ''; } catch { return; }
  if (was === 'given' || (was && was > addDays(dayKey(), -7))) return;
  const { account } = await import('../cloud/auth');
  if (!account()) return;
  const sb = await (await import('../cloud/supabase')).supabase();
  const { data, error } = await sb.rpc('devoted_streak_gift', { p_streak: days });
  const d = data as (Partial<Devoted> & { gift?: boolean; given?: boolean }) | null;
  try { localStorage.setItem(KEY, !error && d?.given ? 'given' : dayKey()); } catch { /* */ }
  if (error || !d) return;
  keepDevoted(d);
  if (!d.gift) return;
  // Never right after the streak moment as a second full-screen moment: a note now, the crest on Me from now on.
  const [{ toast }, { fe }] = await Promise.all([import('../ui/dom'), import('../i18n/front')]);
  toast(fe('sg.sub'));
}
