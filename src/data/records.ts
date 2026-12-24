// Personal records, the top row of the badges screen (Duolingo's Achievements, Marwan 24 Dec "everything in screenshot"):
// the longest flame, perfect lessons, the most XP in one day and the highest league, each with the day it was set.
// From the journey on every device; the league from the Ranks status kept on the phone. Only records above zero show.
import { allDays, bestRun, lifetime, streak } from './journey';
import { dayTotals } from './rankDay';
import { POINTS, peekKept, type Status } from '../together/ranks';

export interface Rec { n: number; day?: string }
export interface Records { streak?: Rec; perfect?: Rec; xp?: Rec; league?: { tier: number; place: number | null } }

const parse = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };

/** One local day's XP as the server scores it (rank_score with its daily caps, lessons, flawless, combo, boost hours),
 *  doubled on Fridays (the server's Friday runs from Thursday's Maghrib: a local Friday is the closest a day can say). */
export function dayXp(k: string): number {
  const d = dayTotals(k);
  const pages = Math.min(d.pages, 60), mins = Math.floor(Math.min(d.listen, 3 * 3600) / 60), surahs = Math.min(d.surahs, 10);
  const reels = Math.min(d.reels, 3), lessons = Math.min(d.lessons, 20), flawless = Math.min(d.flawless, lessons);
  let xp = pages * POINTS.page + mins * POINTS.minute + surahs * POINTS.surah + reels * POINTS.reel + lessons * POINTS.lesson + flawless * POINTS.flawless;
  if (!xp) return 0;
  xp += POINTS.day + Math.min(d.combo, lessons * 5) + Math.min(d.bo + Math.floor(d.bl / 60) * POINTS.minute, xp);
  return parse(k).getDay() === 5 ? xp * 2 : xp;
}

export function records(): Records {
  const out: Records = {};
  const best = streak().best;
  if (best > 0) { const run = bestRun(); out.streak = { n: best, day: run && run.n === best ? run.end : undefined }; }
  const days = allDays();
  const perfect = lifetime().lf ?? 0;
  if (perfect > 0) out.perfect = { n: perfect, day: Object.keys(days).filter((k) => (days[k].lf ?? 0) > 0).sort().pop() };
  let top: Rec | undefined;
  for (const k of Object.keys(days)) { const n = dayXp(k); if (n > 0 && (!top || n > top.n)) top = { n, day: k }; }
  if (top) out.xp = top;
  const st = peekKept<Status>('status');
  if (st && (st.bestTier > 0 || st.bestPlace)) out.league = { tier: st.bestTier, place: st.bestPlace };
  return out;
}
