// Devoted purchases checked with the stores (docs/devoted.md). The app never says what a user has: it sends the store's
// proof here, this function asks Google / Apple, and records the answer with devoted_keep() as the service role.
//
//   POST { op: 'play', token, product }   a Google Play purchase token (the signed-in user's JWT in Authorization)
//   POST { op: 'apple', jws, product }    a StoreKit 2 signed transaction
//   POST { op: 'support', token | jws, product }  Support Monaya, a one-time (consumable) purchase: support_keep()
//   POST ?rtdn=KEY                        Google Play real-time notifications (Pub/Sub push): renewals, cancels, refunds
//   POST ?apple=KEY                       App Store Server Notifications v2
//
// Secrets (supabase secrets set …, never in the repo): PLAY_SERVICE_ACCOUNT (the JSON key of a Google Cloud service
// account invited in Play Console with "View financial data" + "Manage orders and subscriptions"), NOTIFY_KEY (a long
// random string in the two notification URLs), APPLE_APP_ID (the app's numeric Apple id, for production checks).
// SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY are given by Supabase.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { Environment, SignedDataVerifier } from 'npm:@apple/app-store-server-library@1';

const PACKAGE = 'com.brandyco.ayahstudio';
const BUNDLE = 'com.brandyco.ayahstudio';
const FAMILY = new Set(['devoted_family', 'devoted.family.year']);
const env = (k: string) => Deno.env.get(k) ?? '';
const admin = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { 'content-type': 'application/json' } });
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const sha = async (s: string) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));

// --- Google Play -------------------------------------------------------------------------------------------------------
let gTok: { t: string; exp: number } | null = null;
const b64u = (b: ArrayBuffer | string) => btoa(typeof b === 'string' ? b : String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function googleToken(): Promise<string> {
  if (gTok && gTok.exp > Date.now() + 60_000) return gTok.t;
  const sa = JSON.parse(env('PLAY_SERVICE_ACCOUNT')) as { client_email: string; private_key: string };
  const now = Math.floor(Date.now() / 1000);
  const head = b64u(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const body = b64u(JSON.stringify({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/androidpublisher', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }));
  const der = Uint8Array.from(atob(sa.private_key.replace(/-----[^-]+-----|\s/g, '')), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(`${head}.${body}`));
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${head}.${body}.${b64u(sig)}` }) });
  const j = await r.json();
  if (!j.access_token) throw new Error('Google sign-in for the Play API failed');
  gTok = { t: j.access_token, exp: Date.now() + (j.expires_in ?? 3600) * 1000 };
  return gTok.t;
}
interface PlaySub {
  subscriptionState: string; acknowledgementState?: string;
  externalAccountIdentifiers?: { obfuscatedExternalAccountId?: string };
  lineItems: { productId: string; expiryTime: string; autoRenewingPlan?: { autoRenewEnabled?: boolean }; offerDetails?: { basePlanId?: string; offerId?: string }; offerPhase?: { freeTrial?: unknown } }[];
}
async function playSub(token: string): Promise<PlaySub> {
  const r = await fetch(`https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${PACKAGE}/purchases/subscriptionsv2/tokens/${encodeURIComponent(token)}`,
    { headers: { authorization: `Bearer ${await googleToken()}` } });
  if (!r.ok) throw new Error(`Play said ${r.status}`);
  return await r.json();
}
const ON = new Set(['SUBSCRIPTION_STATE_ACTIVE', 'SUBSCRIPTION_STATE_IN_GRACE_PERIOD', 'SUBSCRIPTION_STATE_CANCELED']); // cancelled = runs to its end
function playFacts(s: PlaySub) {
  const li = [...s.lineItems].sort((a, b) => Date.parse(b.expiryTime) - Date.parse(a.expiryTime))[0];
  const product = li.productId;
  const plan = FAMILY.has(product) ? 'family' : li.offerDetails?.basePlanId === 'month' ? 'month' : 'year';
  return { product, plan, expires: ON.has(s.subscriptionState) ? li.expiryTime : new Date(Math.min(Date.parse(li.expiryTime), Date.now())).toISOString(),
    trial: !!li.offerPhase?.freeTrial || li.offerDetails?.offerId === 'trial7' && Date.parse(li.expiryTime) - Date.now() < 8 * 86400_000,
    renews: !!li.autoRenewingPlan?.autoRenewEnabled, state: s.subscriptionState.replace('SUBSCRIPTION_STATE_', '').toLowerCase() };
}
async function play(uid: string, token: string) {
  const s = await playSub(token);
  // The purchase must carry this account (BillingPlugin.java sets obfuscatedAccountId = sha-256 of the user id).
  if (s.externalAccountIdentifiers?.obfuscatedExternalAccountId !== await sha(uid)) throw new Error('This purchase belongs to another account');
  const f = playFacts(s);
  const { data, error } = await admin.rpc('devoted_keep', { uid, p_store: 'play', p_product: f.product, p_plan: f.plan, p_ref: await sha(token),
    p_expires: f.expires, p_trial: f.trial, p_renews: f.renews, p_state: f.state });
  if (error) throw new Error(error.message);
  if (s.acknowledgementState === 'ACKNOWLEDGEMENT_STATE_PENDING') // unacknowledged purchases are refunded after 3 days
    await fetch(`https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${PACKAGE}/purchases/subscriptions/${f.product}/tokens/${encodeURIComponent(token)}:acknowledge`,
      { method: 'POST', headers: { authorization: `Bearer ${await googleToken()}`, 'content-type': 'application/json' }, body: '{}' }).catch(() => null);
  return data;
}

// --- Monaya Class: a teacher's monthly subscription (owner 2026-12-24: everything sold through the stores) ---------
// Play: subscription `class`, base plans `month` (30 students) and `big` (60). Apple: `class.month`, `class.big.month`
// in their own subscription group. The class tables belong to the class migration: class_store_keep / class_store_update
// set that teacher's seats and paid_until (a renewal or a lapse moves only paid_until).
const CLASS_SEATS = (product: string, basePlan?: string) =>
  product === 'class' ? (basePlan === 'big' ? 60 : 30) : product === 'class.big.month' ? 60 : product === 'class.month' ? 30 : 0;
const isClass = (product: string) => product === 'class' || product.startsWith('class.');
async function playClass(uid: string, token: string) {
  const s = await playSub(token);
  if (s.externalAccountIdentifiers?.obfuscatedExternalAccountId !== await sha(uid)) throw new Error('This purchase belongs to another account');
  const f = playFacts(s);
  const li = [...s.lineItems].sort((a, b) => Date.parse(b.expiryTime) - Date.parse(a.expiryTime))[0];
  const seats = CLASS_SEATS(f.product, li.offerDetails?.basePlanId);
  if (!seats) throw new Error('Not a class purchase');
  const { data, error } = await admin.rpc('class_store_keep', { uid, p_store: 'play', p_product: f.product, p_seats: seats, p_ref: await sha(token),
    p_expires: f.expires, p_renews: f.renews, p_state: f.state });
  if (error) throw new Error(error.message);
  if (s.acknowledgementState === 'ACKNOWLEDGEMENT_STATE_PENDING')
    await fetch(`https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${PACKAGE}/purchases/subscriptions/${f.product}/tokens/${encodeURIComponent(token)}:acknowledge`,
      { method: 'POST', headers: { authorization: `Bearer ${await googleToken()}`, 'content-type': 'application/json' }, body: '{}' }).catch(() => null);
  return data;
}

// Support Monaya on Play: a one-time product, consumed once kept so it can be bought again.
const SUPPORT = /^support[._][a-z0-9_]{1,20}$/;
async function playSupport(uid: string, token: string, product: string) {
  const base = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${PACKAGE}/purchases/products/${encodeURIComponent(product)}/tokens/${encodeURIComponent(token)}`;
  const r = await fetch(base, { headers: { authorization: `Bearer ${await googleToken()}` } });
  if (!r.ok) throw new Error(`Play said ${r.status}`);
  const p = await r.json() as { purchaseState?: number; consumptionState?: number; obfuscatedExternalAccountId?: string };
  if (p.purchaseState !== 0) throw new Error('This purchase is not paid');
  if (p.obfuscatedExternalAccountId !== await sha(uid)) throw new Error('This purchase belongs to another account');
  const { data, error } = await admin.rpc('support_keep', { uid, p_store: 'play', p_product: product, p_ref: await sha(token) });
  if (error) throw new Error(error.message);
  if (p.consumptionState !== 1) await fetch(`${base}:consume`, { method: 'POST', headers: { authorization: `Bearer ${await googleToken()}` } }).catch(() => null);
  return data;
}

// --- Apple ---------------------------------------------------------------------------------------------------------
let roots: Uint8Array[] | null = null;
async function verifiers(): Promise<SignedDataVerifier[]> {
  roots ??= await Promise.all(['AppleRootCA-G3.cer', 'AppleIncRootCertificate.cer'].map(async (f) =>
    new Uint8Array(await (await fetch(`https://www.apple.com/certificateauthority/${f}`)).arrayBuffer())));
  const id = Number(env('APPLE_APP_ID')) || undefined;
  return [new SignedDataVerifier(roots as never, true, Environment.PRODUCTION, BUNDLE, id), new SignedDataVerifier(roots as never, true, Environment.SANDBOX, BUNDLE)];
}
async function firstOk<T>(f: (v: SignedDataVerifier) => Promise<T>): Promise<T> {
  let last: unknown;
  for (const v of await verifiers()) { try { return await f(v); } catch (e) { last = e; } }
  throw last instanceof Error ? last : new Error('Apple could not check this purchase');
}
interface AppleTx { originalTransactionId?: string; productId?: string; expiresDate?: number; appAccountToken?: string; offerType?: number; offerDiscountType?: string; revocationDate?: number }
const appleFacts = (t: AppleTx) => ({ product: t.productId ?? '', plan: FAMILY.has(t.productId ?? '') ? 'family' : t.productId === 'devoted.month' ? 'month' : 'year',
  expires: new Date(t.revocationDate ? Math.min(t.revocationDate, Date.now()) : t.expiresDate ?? 0).toISOString(),
  trial: t.offerType === 1 && t.offerDiscountType === 'FREE_TRIAL', state: t.revocationDate ? 'refunded' : 'active' });
async function apple(uid: string, jws: string) {
  const t = await firstOk((v) => v.verifyAndDecodeTransaction(jws)) as AppleTx;
  if ((t.appAccountToken ?? '').toLowerCase() !== uid.toLowerCase()) throw new Error('This purchase belongs to another account');
  const f = appleFacts(t);
  const { data, error } = await admin.rpc('devoted_keep', { uid, p_store: 'apple', p_product: f.product, p_plan: f.plan,
    p_ref: await sha(`apple:${t.originalTransactionId}`), p_expires: f.expires, p_trial: f.trial, p_renews: true, p_state: f.state });
  if (error) throw new Error(error.message);
  return data;
}

async function appleSupport(uid: string, jws: string) {
  const t = await firstOk((v) => v.verifyAndDecodeTransaction(jws)) as AppleTx & { transactionId?: string };
  if ((t.appAccountToken ?? '').toLowerCase() !== uid.toLowerCase()) throw new Error('This purchase belongs to another account');
  if (!SUPPORT.test(t.productId ?? '') || t.revocationDate) throw new Error('Not a Support Monaya purchase');
  const { data, error } = await admin.rpc('support_keep', { uid, p_store: 'apple', p_product: t.productId, p_ref: await sha(`apple:${t.transactionId}`) });
  if (error) throw new Error(error.message);
  return data;
}

async function appleClass(uid: string, jws: string) {
  const t = await firstOk((v) => v.verifyAndDecodeTransaction(jws)) as AppleTx;
  if ((t.appAccountToken ?? '').toLowerCase() !== uid.toLowerCase()) throw new Error('This purchase belongs to another account');
  const seats = CLASS_SEATS(t.productId ?? '');
  if (!seats) throw new Error('Not a class purchase');
  const f = appleFacts(t);
  const { data, error } = await admin.rpc('class_store_keep', { uid, p_store: 'apple', p_product: f.product, p_seats: seats,
    p_ref: await sha(`apple:${t.originalTransactionId}`), p_expires: f.expires, p_renews: true, p_state: f.state });
  if (error) throw new Error(error.message);
  return data;
}

// --- notifications from the stores --------------------------------------------------------------------------------
async function rtdn(body: { message?: { data?: string } }) {
  const n = JSON.parse(atob(body.message?.data ?? '') || '{}') as { subscriptionNotification?: { purchaseToken?: string }; voidedPurchaseNotification?: { purchaseToken?: string; productType?: number } };
  // a refunded / charged-back one-time purchase (Support Monaya): the mark goes
  if (n.voidedPurchaseNotification?.purchaseToken && n.voidedPurchaseNotification.productType === 2) { await admin.rpc('support_refund', { p_ref: await sha(n.voidedPurchaseNotification.purchaseToken) }); return; }
  const token = n.subscriptionNotification?.purchaseToken;
  if (!token) return; // a test notification or a one-time product
  const f = playFacts(await playSub(token));
  if (isClass(f.product)) { await admin.rpc('class_store_update', { p_ref: await sha(token), p_expires: f.expires, p_renews: f.renews, p_state: f.state }); return; }
  await admin.rpc('devoted_update', { p_ref: await sha(token), p_expires: f.expires, p_renews: f.renews, p_state: f.state });
}
async function appleNotify(body: { signedPayload?: string }) {
  const n = await firstOk((v) => v.verifyAndDecodeNotification(body.signedPayload ?? '')) as { data?: { signedTransactionInfo?: string; signedRenewalInfo?: string } };
  if (!n.data?.signedTransactionInfo) return;
  const t = await firstOk((v) => v.verifyAndDecodeTransaction(n.data!.signedTransactionInfo!)) as AppleTx & { transactionId?: string };
  if (SUPPORT.test(t.productId ?? '')) { if (t.revocationDate) await admin.rpc('support_refund', { p_ref: await sha(`apple:${t.transactionId}`) }); return; }
  const r = n.data.signedRenewalInfo ? await firstOk((v) => v.verifyAndDecodeRenewalInfo(n.data!.signedRenewalInfo!)) as { autoRenewStatus?: number } : null;
  const f = appleFacts(t);
  if (isClass(f.product)) { await admin.rpc('class_store_update', { p_ref: await sha(`apple:${t.originalTransactionId}`), p_expires: f.expires, p_renews: r ? r.autoRenewStatus === 1 : true, p_state: f.state }); return; }
  await admin.rpc('devoted_update', { p_ref: await sha(`apple:${t.originalTransactionId}`), p_expires: f.expires, p_renews: r ? r.autoRenewStatus === 1 : true, p_state: f.state });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, content-type' } });
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
  const url = new URL(req.url);
  try {
    const key = url.searchParams.get('rtdn') ?? url.searchParams.get('apple');
    if (key !== null) {
      if (!env('NOTIFY_KEY') || key !== env('NOTIFY_KEY')) return json({ error: 'no' }, 403);
      const body = await req.json();
      if (url.searchParams.has('rtdn')) await rtdn(body); else await appleNotify(body);
      return json({ ok: true });
    }
    const user = createClient(env('SUPABASE_URL'), env('SUPABASE_ANON_KEY'), { global: { headers: { authorization: req.headers.get('authorization') ?? '' } }, auth: { persistSession: false } });
    const { data: { user: u } } = await user.auth.getUser();
    if (!u || u.is_anonymous) return json({ error: 'signin' }, 401);
    const b = await req.json() as { op?: string; token?: string; jws?: string; product?: string };
    if (b.op === 'support' && typeof b.product === 'string' && SUPPORT.test(b.product)) {
      if (typeof b.token === 'string' && b.token.length < 4000) return json({ support: await playSupport(u.id, b.token, b.product) });
      if (typeof b.jws === 'string' && b.jws.length < 20000) return json({ support: await appleSupport(u.id, b.jws) });
    }
    if (b.op === 'class') {
      if (typeof b.token === 'string' && b.token.length < 4000) return json({ class: await playClass(u.id, b.token) });
      if (typeof b.jws === 'string' && b.jws.length < 20000) return json({ class: await appleClass(u.id, b.jws) });
    }
    if (b.op === 'play' && typeof b.token === 'string' && b.token.length < 4000) return json({ devoted: await play(u.id, b.token) });
    if (b.op === 'apple' && typeof b.jws === 'string' && b.jws.length < 20000) return json({ devoted: await apple(u.id, b.jws) });
    return json({ error: 'bad request' }, 400);
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : 'failed' }, 400);
  }
});
