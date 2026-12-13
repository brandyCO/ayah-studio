// Shared bits for talking to our edge proxy (proxy/pixabay-worker.js) gently enough for a very large
// crowd: one anonymous install id (for fair per-person limits; never tied to an account), random
// spreading of retries, and remote switches the owner can flip in Cloudflare without a release.

/** The edge proxy (Cloudflare Worker); empty in builds without one. */
export const EDGE = (import.meta.env.VITE_PIXABAY_PROXY ?? '').replace(/\/+$/, '');

/**
 * The Cloudflare copy of the built site (code, data, fonts, backgrounds; worker `ayah-studio-files`,
 * files/wrangler.toml), which has no bandwidth limit, beside the edge proxy on the same
 * workers.dev address (or `VITE_FILES_URL`). Empty when unknown: then everything comes from the Pages site.
 * Every caller falls back to the Pages site when it does not answer.
 */
export const FILES = (import.meta.env.VITE_FILES_URL
  || EDGE.replace(/^https:\/\/ayah-studio-pixabay\.([a-z0-9-]+\.workers\.dev)$/, 'https://ayah-studio-files.$1')
  .replace(/^(?!https:\/\/ayah-studio-files\.).*$/, '')).replace(/\/+$/, '');

/** A random id for this install (shared with sync's device id). Nothing about the person. */
export function installId(): string {
  try {
    let id = localStorage.getItem('deviceId');
    if (!id) {
      id = crypto.randomUUID().slice(0, 18);
      localStorage.setItem('deviceId', id);
    }
    return id;
  } catch {
    return 'unknown';
  }
}

/**
 * fetch() that gives up: a connection that is "on" but passes nothing (weak signal, captive Wi-Fi, a lift) would
 * otherwise hold a request for minutes, so screens wait and sync stalls. After `ms` (or at once when the phone says it
 * is offline) the request fails like any network error, and callers fall back to what the phone keeps and try again
 * later. An abort signal passed in still works.
 */
export function timedFetch(input: RequestInfo | URL, init: RequestInit = {}, ms = 15000, local = false): Promise<Response> {
  // `local`: the app's own files (served by the phone itself offline too), so being offline is no reason to fail.
  if (!local && typeof navigator !== 'undefined' && navigator.onLine === false) return Promise.reject(new TypeError('Failed to fetch (offline)'));
  const ctl = new AbortController();
  const outer = init.signal;
  if (outer) { if (outer.aborted) ctl.abort(outer.reason); else outer.addEventListener('abort', () => ctl.abort(outer.reason), { once: true }); }
  const t = setTimeout(() => ctl.abort(new DOMException('The connection is too slow', 'TimeoutError')), ms);
  return fetch(input, { ...init, signal: ctl.signal }).finally(() => clearTimeout(t));
}

/**
 * A fetch for bigger downloads that never hangs: it gives up when the server has not answered within `wait` ms, or when
 * the body stops arriving for `stall` ms (owner report 2026-12-08: on a weak phone connection a plain fetch waited for
 * minutes and the Studio sat on "Loading recitation"). A slow download that keeps moving is let through.
 */
export async function patientFetch(input: RequestInfo | URL, init: RequestInit = {}, wait = 15000, stall = 15000) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new TypeError('Failed to fetch (offline)');
  const ctl = new AbortController();
  const outer = init.signal;
  if (outer) { if (outer.aborted) ctl.abort(outer.reason); else outer.addEventListener('abort', () => ctl.abort(outer.reason), { once: true }); }
  const slow = () => ctl.abort(new DOMException('The connection is too slow', 'TimeoutError'));
  let t = setTimeout(slow, wait);
  const arm = () => { clearTimeout(t); t = setTimeout(slow, stall); };
  let res: Response;
  try {
    res = await fetch(input, { ...init, signal: ctl.signal });
  } catch (e) {
    clearTimeout(t);
    throw e;
  }
  arm();
  const reader = res.body?.getReader();
  const done = () => { clearTimeout(t); void reader?.cancel().catch(() => {}); };
  /** The next chunk (aborted with the fetch when the body stalls). */
  const read = async (): Promise<ReadableStreamReadResult<Uint8Array>> => {
    if (!reader) { clearTimeout(t); return { done: true, value: undefined }; }
    try {
      const r = await reader.read();
      if (r.done) clearTimeout(t); else arm();
      return r;
    } catch (e) {
      clearTimeout(t);
      throw e;
    }
  };
  /** The whole body. */
  const bytes = async (): Promise<Uint8Array<ArrayBuffer>> => {
    const parts: Uint8Array[] = [];
    let n = 0;
    for (let r = await read(); !r.done; r = await read()) { parts.push(r.value); n += r.value.length; }
    const out = new Uint8Array(n);
    let at = 0;
    for (const p of parts) { out.set(p, at); at += p.length; }
    return out;
  };
  return { res, read, bytes, done };
}

/** `ms` spread randomly between half and one and a half times, so phones don't act in step. */
export const jitter = (ms: number) => Math.round(ms * (0.5 + Math.random()));

export interface RemoteConfig {
  /** Free library (Pixabay/Pexels) on. The proxy also refuses searches itself when off. */
  stock: boolean;
  /** "Popular this week" and the anonymous reel counter on. */
  popular: boolean;
  /** Background download of the whole mushaf on. */
  mushafDownload: boolean;
  /** Least minutes between two sync rounds started by returning to the app. */
  syncMinutes: number;
  /** Ranks asks the edge for its league's fingerprint (one database read per league, not per player). */
  leaguePulse: boolean;
  /** Friends' and the rival's fingerprint through the proxy (round 6). */
  friendPulse: boolean;
  /** A/B tests: flag name → the share of installs (0–1) that get the new way (abOn()). Set in the proxy's FLAGS, e.g.
   *  {"ab": {"lessonHero": 0.5}}; a flag not listed is off for everyone. */
  ab: Record<string, number>;
}
const DEFAULTS: RemoteConfig = { stock: true, popular: true, mushafDownload: true, syncMinutes: 1, leaguePulse: true, friendPulse: true, ab: {} };
const KEY = 'remoteConfig';
const TTL = 3600e3;

let loading: Promise<RemoteConfig> | null = null;
/** The switches (kept an hour on this device; the defaults when offline or without a proxy). */
export function remoteConfig(): Promise<RemoteConfig> {
  loading ??= (async () => {
    try {
      const c = JSON.parse(localStorage.getItem(KEY) ?? 'null') as { at: number; v: Partial<RemoteConfig> } | null;
      if (c && Date.now() - c.at < TTL) return clean(c.v);
    } catch { /* no storage */ }
    if (!EDGE) return DEFAULTS;
    try {
      const r = await timedFetch(`${EDGE}/config`, {}, 3000);
      if (!r.ok) return DEFAULTS;
      const v = clean(await r.json());
      try { localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), v })); } catch { /* ignore */ }
      return v;
    } catch {
      return DEFAULTS;
    }
  })();
  return loading;
}

function clean(v: Partial<RemoteConfig> | null): RemoteConfig {
  const o = { ...DEFAULTS };
  if (v && typeof v === 'object') {
    for (const k of ['stock', 'popular', 'mushafDownload', 'leaguePulse', 'friendPulse'] as const) if (typeof v[k] === 'boolean') o[k] = v[k];
    if (typeof v.syncMinutes === 'number' && v.syncMinutes >= 0 && v.syncMinutes <= 120) o.syncMinutes = v.syncMinutes;
    if (v.ab && typeof v.ab === 'object') {
      o.ab = {};
      for (const [k, x] of Object.entries(v.ab)) if (/^[a-zA-Z0-9_-]{1,32}$/.test(k) && typeof x === 'number' && x >= 0 && x <= 1) o.ab[k] = x;
    }
  }
  return o;
}

/** This install's fixed place (0–1) for a test: the same every time, different per test (FNV-1a of the install id). */
export function abBucket(name: string): number {
  let h = 0x811c9dc5;
  for (const c of `${installId()}:${name}`) { h ^= c.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  return h / 0x100000000;
}
/** Whether this install gets the new way of test `name` (remote config `ab`; off without the config). The side is
 *  counted once a day in the anonymous usage counts (`ev:ab-{name}-b` / `-a`), so the two sides can be compared. */
export async function abOn(name: string): Promise<boolean> {
  const share = (await remoteConfig()).ab[name];
  if (share == null) return false;
  const on = abBucket(name) < share;
  void import('./usage').then((m) => m.mark(`ev:ab-${name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 22)}-${on ? 'b' : 'a'}`)).catch(() => {});
  return on;
}
