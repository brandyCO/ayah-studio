// Devoted, the optional paid plan (owner decisions 10 + 13 Dec 2026; project memory devoted-plan.md). Learning stays free:
// the mushaf, reciters, tafsir, every course, tasbih and adhkar, streaks, Ranks, Kids and Legendary never ask for it, and
// there are no ads ever. Devoted adds: unlimited voice checks and lanterns, the tasbih growing pictures, two free streak
// freezes a month plus one streak repair, a status frame + badge + monthly outfit (never XP), Studio Pro and more
// personalities for the user's own character. The free tier gets tastes (5 lanterns a day, 3 voice checks a day, the
// tasbih picture's first strokes).
//
// What the user has is decided by the server only (supabase/functions/billing checks each store purchase, the database
// keeps it, `my_devoted()` reads it back). The phone keeps the last answer so a perk works offline and at once on the
// next start; a cached answer is trusted until its own end date, never past it.
import { DEVOTED_SALE } from '../devotedSale';
import { dayKey } from './readLog';

export type Plan = 'month' | 'year' | 'family';
export interface Devoted {
  /** active now (a trial counts) */ on: boolean;
  plan: Plan | null;
  /** ms since epoch: when it ends or renews */ until: number;
  /** still in the 7-day free trial */ trial: boolean;
  /** the store will renew it */ renews: boolean;
  /** a member of someone else's family plan (the owner pays) */ member: boolean;
  /** 'play' | 'apple' | 'family' | 'gift' */ via: string | null;
  /** when the phone last heard from the server */ at: number;
  /** whole months Devoted (my_devoted().months): the crest's tier at 3 / 6 / 12 */ months?: number;
}
const KEY = 'devoted';
const NONE: Devoted = { on: false, plan: null, until: 0, trial: false, renews: false, member: false, via: null, at: 0 };

function read(): Devoted {
  try {
    const j = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Devoted> | null;
    if (j && typeof j.until === 'number') return { ...NONE, ...j };
  } catch { /* private mode */ }
  return NONE;
}
/** What the user has, as the server last said (ended plans read as off even before the server says so). */
export function devoted(now = Date.now()): Devoted {
  const d = read();
  return d.on && d.until > now ? d : { ...d, on: false, trial: false };
}
export const isDevoted = () => devoted().on;
/** Devoted shows in this build: on sale, or this person has it (devotedSale.ts). */
export const devotedShown = () => DEVOTED_SALE || isDevoted();

/** Kept from the server's answer (`my_devoted()` or the billing function); every screen repaints on `devoted-changed`. */
export function keepDevoted(d: Partial<Devoted> | null) {
  const was = read();
  const next: Devoted = d ? { ...NONE, ...d, at: Date.now() } : { ...NONE, at: Date.now() };
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode */ }
  if (was.on !== next.on || was.plan !== next.plan || was.until !== next.until || was.trial !== next.trial || was.member !== next.member || was.months !== next.months)
    window.dispatchEvent(new Event('devoted-changed'));
}

// --- the free tier's tastes -------------------------------------------------------------------------------------------
export const FREE_VOICE_CHECKS = 3;
const VKEY = 'voiceChecks';
function voiceDay(): { d: string; n: number } {
  try { const j = JSON.parse(localStorage.getItem(VKEY) ?? 'null'); if (j && j.d === dayKey()) return { d: j.d, n: Math.max(0, j.n | 0) }; } catch { /* */ }
  return { d: dayKey(), n: 0 };
}
/** Voice checks left today (Infinity with Devoted). */
export const voiceChecksLeft = () => (isDevoted() ? Infinity : Math.max(0, FREE_VOICE_CHECKS - voiceDay().n));
/** A voice check was run; false when the free ones for today are used up (nothing is counted then). */
export function useVoiceCheck(): boolean {
  if (isDevoted()) return true;
  const v = voiceDay();
  if (v.n >= FREE_VOICE_CHECKS) return false;
  v.n++;
  try { localStorage.setItem(VKEY, JSON.stringify(v)); } catch { /* */ }
  return true;
}

/** The tasbih growing picture: whole with Devoted; otherwise its first strokes only, as a taste (owner 10 Dec 2026). */
// The tasbih picture paints in fully for everyone (owner 24 Dec 2026: nothing tied to worship is sold).
export const tasbihShown = (count: number, _goal: number) => count;
/** The growing picture appears at all: a member's, or the free taste while Devoted is on sale. */
export const tasbihPictureShown = () => true;

// --- streak care: two free freezes (granted as kept freezes, data/shop.ts) and one repair every calendar month ----------
export const MONTH_FREEZES = 2;
export const monthKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}`;
const RKEY = 'devotedRepair';
/** The monthly streak repair is still there this month. */
export const repairLeft = () => { if (!isDevoted()) return false; try { return localStorage.getItem(RKEY) !== monthKey(); } catch { return false; } };
export function useRepair(): boolean { if (!repairLeft()) return false; try { localStorage.setItem(RKEY, monthKey()); } catch { return false; } return true; }
