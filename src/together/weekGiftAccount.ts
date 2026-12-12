// Seven days of gifts on the account (Marwan 2026-11-30, "uniquely connected to the account"): every tile taken is
// recorded in Supabase `week_gift_claims` (migration 20261130200000), so a day taken on one phone, or before a
// reinstall, is never taken again on another. Signed out, the calendar stays on the phone as before.
import { account } from '../cloud/auth';
import { supabase } from '../cloud/supabase';
import { localMsg } from '../i18n';
import '../i18n/late'; // the English strings outside the first page
import { applyAccount, firstWeekTop } from '../data/weekGift';
import { Offline } from './outbox';

const signedIn = () => !!account();

async function rpc<T>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
  if (navigator.onLine === false) throw new Offline('offline');
  const sb = await supabase();
  const { data, error, status } = await sb.rpc(fn, args);
  if (error) throw status === 0 ? new Offline(localMsg(error.message)) : new Error(localMsg(error.message));
  return data as T;
}

/** Reads what the account has taken and brings this phone's calendar in line. False when it could not be read. */
export async function pullAccountGifts(): Promise<boolean> {
  if (!signedIn()) return true;
  try {
    const rows = await rpc<{ gift: string; day: string }[]>('week_gift_claims_mine') ?? [];
    // A new account made after taking Day 1 (or more) signed out, in the onboarding: the account records this phone's
    // furthest tile, so another phone or a reinstall never gives it again. An account that already has first-week days
    // keeps its own calendar (applyAccount; the synced calendar state of an older account wins in kv.ts).
    const top = firstWeekTop();
    if (top && !rows.some((r) => r.gift.startsWith('wg:0:'))) {
      if (await rpc<boolean>('week_gift_claim', { g: top.id, d: top.day }).catch(() => false)) rows.push({ gift: top.id, day: top.day });
    }
    applyAccount(rows);
    return true;
  } catch { return false; }
}

/** Records today's tile on the account before it is credited here. 'ok' = take it; 'taken' = this account already
 *  took it elsewhere (the calendar is brought in line); throws Offline without a connection. Signed out: 'ok'. */
export async function takeOnAccount(id: string, day: string): Promise<'ok' | 'taken'> {
  if (!signedIn()) return 'ok';
  if (await rpc<boolean>('week_gift_claim', { g: id, d: day })) return 'ok';
  await pullAccountGifts();
  return 'taken';
}
