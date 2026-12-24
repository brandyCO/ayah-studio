// Crash and error reports (Sentry), switched off until a DSN is set: the repo variable SENTRY_DSN is
// passed to the Pages and Android builds as VITE_SENTRY_DSN. Without it the Sentry code is never
// downloaded. Reports carry the error, the app version and the device/browser, never the user's
// account, notes, drafts, cookies or request details (dataCollection off), and no session replays.

// The DSN only lets the app send reports to the project; it is safe in a public repo (owner, 2026-11-16).
const DSN: string = import.meta.env.VITE_SENTRY_DSN ||
  'https://0c7a568f8a96fd268c7029a23457701f@o4512439928553472.ingest.de.sentry.io/4512439952932944';

export const errorReportsOn = () => !!DSN;

import { startLog } from './logRing';

type SentryMod = typeof import('@sentry/browser');
let loading: Promise<SentryMod | null> | null = null;

/** Sentry, loaded and set up once (crash reports and the Send feedback sheet share it); null without a DSN or offline. */
export function sentry(): Promise<SentryMod | null> {
  if (!DSN) return Promise.resolve(null);
  return loading ??= import('@sentry/browser').then((Sentry) => {
    Sentry.init({
      dsn: DSN,
      release: __DATA_VERSION__,
      environment: !import.meta.env.PROD ? 'dev'
        : location.protocol === 'https:' && /(github\.io|workers\.dev)$/.test(location.hostname) ? 'web' : 'app',
      // No user details, cookies, headers, query strings or bodies.
      dataCollection: { userInfo: false, cookies: false, httpHeaders: false, httpBodies: [], urlQueryParams: false },
      tracesSampleRate: 0,
      // A share of the error reports is plenty to see a problem, and keeps a large crowd within the
      // free plan. VITE_SENTRY_RATE (0–1) changes it; default 0.25. (Feedback is never sampled.)
      // Sampled in beforeSend instead of sampleRate, so reports of the app being closed (sendExits) always go.
      sampleRate: 1,
      // Addresses can hold a draft id or a page: keep only the screen ("#/reel", "#/s"). No crash reports
      // from a dev server (feedback sent while testing still goes out).
      beforeSend(event) {
        if (!import.meta.env.PROD) return null;
        if (!event.tags?.exit && !event.tags?.report && Math.random() >= RATE) return null;
        if (event.request?.url) event.request.url = event.request.url.replace(/#\/([a-z]+).*/, '#/$1');
        return event;
      },
      beforeBreadcrumb: (b) => (b.category === 'navigation' || b.category === 'ui.click' ? null : b),
    });
    void phoneDetails().then((d) => { Sentry.setTags(d.tags); Sentry.setContext('phone', d.context); }).catch(() => {});
    return Sentry;
  }).catch(() => { loading = null; return null; /* offline: no reports this time */ });
}

/** Which phone a report came from (owner 2026-12-24, "can't we know the phone … and region"): model, maker, Android /
 *  iOS version, app build and the phone's size, language and time zone. Device details only: never a name, email,
 *  account or install id. Country and city come from Sentry's own address lookup. */
export async function phoneDetails(): Promise<{ tags: Record<string, string>; context: Record<string, unknown> }> {
  const ua = navigator.userAgent;
  const nav = navigator as Navigator & { deviceMemory?: number; userAgentData?: { getHighEntropyValues?(h: string[]): Promise<{ model?: string; platform?: string; platformVersion?: string }> } };
  const hi = await nav.userAgentData?.getHighEntropyValues?.(['model', 'platform', 'platformVersion']).catch(() => undefined);
  const android = /Android ([\d.]+)(?:; ([^;)]+?))?(?: Build\/[^;)]*)?[;)]/.exec(ua);
  const ios = /(iPhone|iPad|iPod)[^)]*OS ([\d_]+)/.exec(ua);
  let model = hi?.model || (android?.[2] && !/^(K|wv)$/.test(android[2].trim()) ? android[2].trim() : '') || ios?.[1] || '';
  let os = android ? `Android ${android[1]}` : ios ? `iOS ${ios[2].replace(/_/g, '.')}` : hi?.platform ? `${hi.platform} ${hi.platformVersion ?? ''}`.trim() : '';
  let maker = '', native = 'web', ramMb: number | undefined;
  try {
    const { Capacitor, registerPlugin } = await import('@capacitor/core');
    native = Capacitor.getPlatform();
    if (Capacitor.isPluginAvailable('Exits')) {
      const Exits = registerPlugin<{ device?(): Promise<{ sdk: number; release?: string; maker: string; model: string; ramMb: number; lowRamDevice: boolean }> }>('Exits');
      const d = await Exits.device?.().catch(() => null);
      if (d) { maker = d.maker; model = d.model || model; ramMb = d.ramMb; if (d.release) os = `Android ${d.release} (SDK ${d.sdk})`; }
    }
  } catch { /* web */ }
  const tz = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return ''; } })();
  const tags: Record<string, string> = { phone: [maker, model].filter(Boolean).join(' ') || 'unknown', os_version: os || 'unknown',
    app_build: String(__BUILD__), app_platform: native, lang: document.documentElement.lang || navigator.language, tz };
  const context = { model, maker, os, build: String(__BUILD__), platform: native, screen: `${screen.width}x${screen.height}@${devicePixelRatio}`,
    memoryGb: nav.deviceMemory, ramMb, cores: navigator.hardwareConcurrency, languages: navigator.languages?.slice(0, 3), timezone: tz,
    lite: document.documentElement.classList.contains('lite') };
  return { tags, context };
}

const RATE = Math.min(1, Math.max(0, Number(import.meta.env.VITE_SENTRY_RATE) || 0.25));

type Exit = { reason: string; description: string; time: number; importance?: string; status?: number;
  pssKb?: number; rssKb?: number; process?: string; trace?: string; rendererPriority?: string };

/** Android: why the app was closed last time when it was not the user (crash, native crash, hang, the page's renderer
 *  dying, killed for memory or by the phone's battery manager). The browser SDK cannot see those (owner 2026-11-24:
 *  "suddenly it forced stop", nothing in Sentry); ExitsPlugin.java keeps them and they go here once, never sampled. */
async function sendExits(S: NonNullable<Awaited<ReturnType<typeof sentry>>>) {
  const { Capacitor, registerPlugin } = await import('@capacitor/core');
  if (!Capacitor.isNativePlatform() || !Capacitor.isPluginAvailable('Exits')) return;
  const Exits = registerPlugin<{ take(): Promise<{ exits: Exit[]; sdk: number; maker: string; model: string; ramMb: number; lowRamDevice: boolean }> }>('Exits');
  const r = await Exits.take().catch(() => null);
  if (!r) return;
  for (const e of r.exits) {
    S.withScope((scope) => {
      scope.setLevel('fatal');
      scope.setTags({ exit: e.reason, exit_when: e.importance ?? '', android_sdk: String(r.sdk), maker: r.maker });
      scope.setContext('exit', { ...e, trace: undefined, at: new Date(e.time).toISOString(), model: r.model, ramMb: r.ramMb, lowRamDevice: r.lowRamDevice });
      if (e.trace) scope.setExtra('trace', e.trace);
      // A Java crash carries its exception ("java.lang.X: …"): one issue per kind of crash, not one for all.
      scope.setFingerprint(['app-exit', e.reason, e.trace && e.reason === 'crash' ? e.description.split(':')[0]
        : e.trace && e.reason === 'native crash' ? e.description.replace(/fault addr \S+/, '').replace(/\+\d+/g, '') : '']);
      S.captureMessage(`App closed: ${e.reason}${e.description ? ` (${e.description.slice(0, 120)})` : ''}`);
    });
  }
}

export function initErrors() {
  startLog(); // the last messages, sent only inside a report the user sends (src/logRing.ts)
  if (!DSN || !import.meta.env.PROD) return;
  // Sentry is ~140 KB: it downloads once the app has settled (8 s in, at a quiet moment), never alongside the first
  // screen on a slow connection. Errors before that are kept here (up to 5) and sent once it is up.
  const early: unknown[] = [];
  const keep = (e: unknown) => { if (early.length < 5) early.push(e); };
  const onError = (e: ErrorEvent) => keep(e.error ?? e.message);
  const onReject = (e: PromiseRejectionEvent) => keep(e.reason);
  addEventListener('error', onError);
  addEventListener('unhandledrejection', onReject);
  const start = () => void sentry().then((S) => {
    removeEventListener('error', onError);
    removeEventListener('unhandledrejection', onReject);
    if (S) for (const e of early.splice(0)) S.captureException(e);
    if (S) void sendExits(S).catch(() => {});
  });
  setTimeout(() => {
    if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 5000 });
    else start();
  }, 8000);
}
