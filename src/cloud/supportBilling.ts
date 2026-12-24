// Support Monaya's store side (Devoted thread 2026-12-24), out of the first load: the amounts, the purchase and the server's
// check (billing op 'support'), and the account's state (my_support).
import { Billing, canBuy, token, type Bought, type BuyResult, type Offer } from './billing';
import { account } from './auth';
import { supabase } from './supabase';
import { SUPABASE_URL } from './config';
import { timedFetch } from '../net';
import { isIOS } from '../native';
import { keepSupport } from '../data/support';

// --- Support Monaya: one-time products, consumed by the server once kept so they can be bought again ------------------
/** Play: one-time products support_1 / support_2 / support_3; Apple: consumables support.1 / support.2 / support.3. */
export const SUPPORT_IDS = isIOS() ? ['support.1', 'support.2', 'support.3'] : ['support_1', 'support_2', 'support_3'];
/** The support amounts this store sells, smallest first, with the store's own prices. */
export async function supportOffers(): Promise<Offer[]> {
  if (!canBuy()) return [];
  const ok = await Billing.ready().catch(() => ({ ok: false }));
  if (!ok.ok) return [];
  const { items } = await Billing.offers({ subs: [], products: SUPPORT_IDS });
  return items.filter((o) => o.plan === 'support').sort((a, b) => a.micros - b.micros);
}
export async function supportSettle(b: Bought): Promise<void> {
  const tk = await token();
  if (!tk) throw new Error('signin');
  const r = await timedFetch(`${SUPABASE_URL}/functions/v1/billing`, { method: 'POST', headers: { authorization: `Bearer ${tk}`, 'content-type': 'application/json' },
    body: JSON.stringify(isIOS() ? { op: 'support', product: b.product, jws: b.jws } : { op: 'support', product: b.product, token: b.token }) }, 30000);
  const j = await r.json().catch(() => ({})) as { support?: { on?: boolean; since?: string; times?: number }; error?: string };
  if (!r.ok || !j.support) throw new Error(j.error || `billing ${r.status}`);
  keepSupport(j.support);
  // Play: the server consumed it; Apple: finishing the transaction lets the consumable be bought again.
  if (isIOS()) await Billing.finish({ id: b.jws }).catch(() => { /* finished on the next start */ });
}
export async function buySupport(o: Offer): Promise<BuyResult> {
  const a = account();
  if (!a) return 'signin';
  try {
    const acct = isIOS() ? a.id : [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(a.id)))].map((x) => x.toString(16).padStart(2, '0')).join('');
    const b = await Billing.buy({ product: o.product, basePlan: o.basePlan, token: o.token, account: acct });
    if (b.cancelled) return 'cancelled';
    if (b.pending) return 'pending';
    await supportSettle(b);
    return 'done';
  } catch (e) {
    return String((e as Error)?.message) === 'signin' ? 'signin' : 'failed';
  }
}
/** What the account has given, from the database (cheap). */
export async function refreshSupport(): Promise<void> {
  if (!account()) return;
  const sb = await supabase();
  const { data, error } = await sb.rpc('my_support');
  if (!error) keepSupport(data as { on?: boolean; since?: string; times?: number } | null);
}
