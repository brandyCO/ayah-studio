// Support Monaya (Devoted thread 2026-12-24): a one-time purchase, bought again whenever the user likes, that keeps Monaya
// free and without ads for everyone. It unlocks nothing: its only sign is a small heart beside the name on Ranks and the
// profile (rank_face.sp). Never called charity, sadaqah or reward. The server decides (support_keep, my_support); the
// phone keeps its last answer to show at once (localStorage `support`, device-only in kv.ts, like `devoted`).
import { SUPPORT_SALE } from '../devotedSale';

export interface Support { on: boolean; since: number; times: number; at: number }
const KEY = 'support';
const NONE: Support = { on: false, since: 0, times: 0, at: 0 };

export function support(): Support {
  try { const j = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Support> | null; if (j) return { ...NONE, ...j }; } catch { /* private mode */ }
  return NONE;
}
/** From the server's answer ({on, since, times}); null = signed out. */
export function keepSupport(s: { on?: boolean; since?: string | number | null; times?: number } | null) {
  const v: Support = s ? { on: !!s.on, since: s.since ? new Date(s.since).getTime() || 0 : 0, times: Number(s.times) || 0, at: Date.now() } : NONE;
  try { if (s) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); } catch { /* full */ }
  window.dispatchEvent(new Event('support-changed'));
}
/** Whether to show Support Monaya (its settings row and page): while on sale, and always to someone who supported. */
export const supportShown = () => SUPPORT_SALE || support().on;
