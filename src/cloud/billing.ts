// Buying Devoted in the store of the phone (Google Play Billing on Android, StoreKit 2 on iPhone: the native `Billing`
// plugin, BillingPlugin.java / BillingPlugin.swift). The store only takes the money: what the user has is decided by our
// server (supabase/functions/billing), which checks the purchase with Google / Apple, keeps it in the database and answers
// with the Devoted state, kept on the phone by data/devoted.ts. A purchase is always tied to the signed-in account, so it
// follows the user to every device and to their family. The web and the PWA cannot buy (store rules): they show the plan
// and read what the account has.
import { keepSupport } from '../data/support';
import { registerPlugin, type PluginListenerHandle } from '@capacitor/core';
import { hasPlugin, isIOS } from '../native';
import { account, onAccount } from './auth';
import { hasStoredSession, supabase } from './supabase';
import { SUPABASE_URL } from './config';
import { timedFetch } from '../net';
import { keepDevoted, type Devoted, type Plan } from '../data/devoted';

/** Store ids (set up once in Play Console / App Store Connect, docs/devoted.md). */
export const PLAY = { sub: 'devoted', family: 'devoted_family', trial: 'trial7', ramadan: 'ramadan' } as const;
export const APPLE: Record<Plan | 'ramadan' | 'winback', string> = { month: 'devoted.month', year: 'devoted.year', family: 'devoted.family.year', ramadan: 'devoted.year.ramadan', winback: 'devoted.year.winback' };

/** Monaya Class (owner 2026-12-24: sold through the stores like everything else). Play: subscription `class`, base plans
 *  `month` (30 students) and `big` (60); Apple: `class.month`, `class.big.month` (own subscription group). */
export const CLASS = { play: 'class', apple: ['class.month', 'class.big.month'] } as const;
export const classSeats = (o: Offer) => (o.basePlan === 'big' || o.product === 'class.big.month' ? 60 : 30);

export interface Offer {
  plan: Plan | 'class' | 'support';
  /** the store's own price text in the user's currency ("$39.99", "LBP 1,790,000"): never made up by us */
  price: string;
  micros: number;
  currency: string;
  /** days free before the first charge (0: none for this account, e.g. a trial was used before) */
  trialDays: number;
  /** the Ramadan year (discounted price) */
  ramadan?: boolean;
  /** the one-time win-back year (a discounted first year, data/offers.ts) */
  winback?: boolean;
  /** Android: base plan + offer token; iPhone: the product id */
  basePlan: string;
  token: string;
  product: string;
}
interface Bought { product: string; token?: string; jws?: string; basePlan?: string }
interface BillingPlugin {
  ready(): Promise<{ ok: boolean; why?: string }>;
  offers(o: { subs: string[]; products: string[] }): Promise<{ items: Offer[] }>;
  buy(o: { product: string; basePlan: string; token: string; account: string }): Promise<Bought & { cancelled?: boolean; pending?: boolean }>;
  owned(): Promise<{ items: Bought[] }>;
  finish(o: { token?: string; id?: string }): Promise<void>;
  manage(o: { product: string }): Promise<void>;
  addListener(e: 'bought', f: (b: Bought) => void): Promise<PluginListenerHandle>;
}
// A bench (bench/nfull.html) may stand in a store: globalThis.__billing.
const mock = () => (globalThis as { __billing?: BillingPlugin }).__billing;
const Billing: BillingPlugin = new Proxy({} as BillingPlugin, { get: (_, k) => { const t = mock() ?? real; const v = t[k as keyof BillingPlugin]; return typeof v === 'function' ? (v as (...a: unknown[]) => unknown).bind(t) : v; } });
const real = registerPlugin<BillingPlugin>('Billing');
export const canBuy = () => hasPlugin('Billing') || !!mock();

async function token(): Promise<string | null> {
  const sb = await supabase();
  const { data } = await sb.auth.getSession();
  return data.session?.access_token ?? null;
}
/** The billing function: `{ op, ... }` → the Devoted state (kept on the phone). */
async function call(body: Record<string, unknown>): Promise<Devoted> {
  const tk = await token();
  if (!tk) throw new Error('signin');
  const r = await timedFetch(`${SUPABASE_URL}/functions/v1/billing`, { method: 'POST', headers: { authorization: `Bearer ${tk}`, 'content-type': 'application/json' }, body: JSON.stringify(body) }, 30000);
  const j = await r.json().catch(() => ({})) as { devoted?: Devoted; error?: string };
  if (!r.ok || !j.devoted) throw new Error(j.error || `billing ${r.status}`);
  keepDevoted(j.devoted);
  return j.devoted;
}

/** What the account has, from the database (cheap; on start, sign-in and return to the app). */
export async function refreshDevoted(): Promise<void> {
  if (!account()) return; // signed out: cleared by watchPurchases(); at start the account may not be read yet
  const sb = await supabase();
  const { data, error } = await sb.rpc('my_devoted');
  if (error) throw new Error(error.message);
  keepDevoted(data as Partial<Devoted> | null);
}

/** The 100-day streak gift (devoted_streak_gift): the server checks the streak against the account's days of progress. */
export async function askStreakGift(days: number): Promise<{ data: unknown; failed: boolean }> {
  const sb = await supabase();
  const { data, error } = await sb.rpc('devoted_streak_gift', { p_streak: days });
  return { data, failed: !!error };
}

/** The plans this store sells to this user, with the store's own prices (regional prices included). */
export async function storeOffers(): Promise<Offer[]> {
  if (!canBuy()) return [];
  const ok = await Billing.ready().catch(() => ({ ok: false }));
  if (!ok.ok) return [];
  const { items } = await Billing.offers(isIOS() ? { subs: [], products: Object.values(APPLE) } : { subs: [PLAY.sub, PLAY.family], products: [] });
  return items;
}

/** The class plans this store sells, with the store's own prices (the teacher's class screen shows them). */
export async function classOffers(): Promise<Offer[]> {
  if (!canBuy()) return [];
  const ok = await Billing.ready().catch(() => ({ ok: false }));
  if (!ok.ok) return [];
  const { items } = await Billing.offers(isIOS() ? { subs: [], products: [...CLASS.apple] } : { subs: [CLASS.play], products: [] });
  return items.filter((o) => o.plan === 'class');
}

/** Buys a class plan for this teacher; the server (billing op 'class' → class_store_keep) sets the seats and paid_until.
 *  Returns the class state the server sends back. */
export async function buyClass(o: Offer): Promise<{ result: BuyResult; state?: unknown }> {
  const a = account();
  if (!a) return { result: 'signin' };
  try {
    const acct = isIOS() ? a.id : [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(a.id)))].map((x) => x.toString(16).padStart(2, '0')).join('');
    const b = await Billing.buy({ product: o.product, basePlan: o.basePlan, token: o.token, account: acct });
    if (b.cancelled) return { result: 'cancelled' };
    if (b.pending) return { result: 'pending' };
    const state = await classSettle(b);
    return { result: 'done', state };
  } catch (e) {
    return { result: String((e as Error)?.message) === 'signin' ? 'signin' : 'failed' };
  }
}
async function classSettle(b: Bought): Promise<unknown> {
  const tk = await token();
  if (!tk) throw new Error('signin');
  const r = await timedFetch(`${SUPABASE_URL}/functions/v1/billing`, { method: 'POST', headers: { authorization: `Bearer ${tk}`, 'content-type': 'application/json' },
    body: JSON.stringify(isIOS() ? { op: 'class', jws: b.jws } : { op: 'class', token: b.token }) }, 30000);
  const j = await r.json().catch(() => ({})) as { class?: unknown; error?: string };
  if (!r.ok) throw new Error(j.error || `billing ${r.status}`);
  await Billing.finish(isIOS() ? { id: b.jws } : { token: b.token }).catch(() => { /* acknowledged by the server on Play */ });
  return j.class;
}
const isClassProduct = (p: string) => p === CLASS.play || p.startsWith('class.');

// --- Support Monaya: one-time products, consumed by the server once kept so they can be bought again ------------------
/** Play: one-time products support_1 / support_2 / support_3; Apple: consumables support.1 / support.2 / support.3. */
export const SUPPORT_IDS = isIOS() ? ['support.1', 'support.2', 'support.3'] : ['support_1', 'support_2', 'support_3'];
const isSupportProduct = (p: string) => /^support[._][a-z0-9_]{1,20}$/.test(p);
/** The support amounts this store sells, smallest first, with the store's own prices. */
export async function supportOffers(): Promise<Offer[]> {
  if (!canBuy()) return [];
  const ok = await Billing.ready().catch(() => ({ ok: false }));
  if (!ok.ok) return [];
  const { items } = await Billing.offers({ subs: [], products: SUPPORT_IDS });
  return items.filter((o) => o.plan === 'support').sort((a, b) => a.micros - b.micros);
}
async function supportSettle(b: Bought): Promise<void> {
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
const settleAny = (b: Bought) => (isClassProduct(b.product) ? classSettle(b) : isSupportProduct(b.product) ? supportSettle(b) : settle(b));

/** Sends one purchase to the server to check and keep; the store is told it is done only after the server has it. */
async function settle(b: Bought): Promise<Devoted> {
  const d = await call(isIOS() ? { op: 'apple', jws: b.jws, product: b.product } : { op: 'play', token: b.token, product: b.product });
  await Billing.finish(isIOS() ? { id: b.jws } : { token: b.token }).catch(() => { /* the server acknowledges on Play too */ });
  return d;
}

export type BuyResult = 'done' | 'cancelled' | 'pending' | 'signin' | 'failed';
/** The store's own purchase sheet for this offer, then the server's check. */
export async function buy(o: Offer): Promise<BuyResult> {
  const a = account();
  if (!a) return 'signin';
  try {
    // The account id goes with the purchase (obfuscatedAccountId / appAccountToken): the server refuses a purchase
    // made for another account, so a shared purchase token cannot unlock someone else.
    // Play: obfuscatedAccountId = sha-256 of the user id (hex); Apple: appAccountToken = the user id (a UUID).
    const acct = isIOS() ? a.id : [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(a.id)))].map((x) => x.toString(16).padStart(2, '0')).join('');
    const b = await Billing.buy({ product: o.product, basePlan: o.basePlan, token: o.token, account: acct });
    if (b.cancelled) return 'cancelled';
    if (b.pending) return 'pending';
    await settle(b);
    return 'done';
  } catch (e) {
    if (String((e as Error)?.message) === 'signin') return 'signin';
    return 'failed';
  }
}

/** "Restore purchases": every subscription the store holds for this phone's store account, checked again. */
export async function restore(): Promise<boolean> {
  if (!canBuy() || !account()) return false;
  const { items } = await Billing.owned();
  let any = false;
  for (const b of items) { try { await settleAny(b); any = true; } catch { /* another account's purchase: refused */ } }
  if (!any) await refreshDevoted().catch(() => { /* offline */ });
  return any;
}

/** The store's own page for changing or cancelling the subscription. */
export const manage = (product = isIOS() ? APPLE.year : PLAY.sub) => (canBuy() ? Billing.manage({ product }) : Promise.resolve());

let listening = false;
/** Purchases finished outside the sheet (a pending card payment cleared later, an Ask to Buy approved, a renewal on
 *  another device): checked as they arrive, then the state is read again. Called once at start. */
export function watchPurchases() {
  if (listening) return;
  listening = true;
  if (canBuy()) void Billing.addListener('bought', (b) => { void settleAny(b).catch(() => { /* retried on next start */ }); });
  const again = () => { if (!document.hidden && account()) void refreshDevoted().catch(() => { /* offline */ }); };
  document.addEventListener('visibilitychange', again);
  window.addEventListener('sync-arrived', again);
  // Signed out (no session left on the phone): Devoted belongs to the account, so the phone forgets it.
  onAccount((a) => { if (a) { again(); void refreshSupport().catch(() => { /* offline */ }); } else if (!hasStoredSession()) { keepDevoted(null); keepSupport(null); } });
  again();
}

// --- the family plan: the owner invites up to five others with a code -----------------------------------------------
async function rpc<T>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
  const sb = await supabase();
  const { data, error } = await sb.rpc(fn, args);
  if (error) throw new Error(error.message);
  return data as T;
}
export interface FamilyMember { id: string; name: string; owner: boolean; me: boolean; pages: number; streak: number }
export interface Family { code: string; owner: boolean; members: FamilyMember[]; max: number }
export const myFamily = () => rpc<Family | null>('devoted_family');
export const joinFamily = async (code: string) => { await rpc('devoted_family_join', { join_code: code.trim().toUpperCase() }); await refreshDevoted(); };
export const leaveFamily = async () => { await rpc('devoted_family_leave'); await refreshDevoted(); };
export const removeFromFamily = (member: string) => rpc('devoted_family_remove', { member });
/** The family hifz board: what each member reports (pages memorised, streak), never more. */
export const reportToFamily = (pages: number, streakDays: number) => rpc('devoted_family_report', { p_pages: pages, p_streak: streakDays });
