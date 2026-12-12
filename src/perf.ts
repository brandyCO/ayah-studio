// Performance timing: how long the main moments take on this device (opening the app to the first
// mushaf page, opening the studio to a ready preview, making a video). Kept on this device only
// (the newest 30, localStorage `perfLog`) and shown in Device check; nothing is sent anywhere.

export interface PerfEntry { name: string; ms: number; at: number }
const KEY = 'perfLog';
const MAX = 30;

export function perfLog(): PerfEntry[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(v) ? (v as PerfEntry[]).filter((e) => e && typeof e.name === 'string' && typeof e.ms === 'number') : [];
  } catch {
    return [];
  }
}

/** Records one timing (also as a `performance.measure`, for DevTools). */
export function perfRecord(name: string, ms: number) {
  if (!(ms >= 0) || !isFinite(ms)) return;
  try { performance.measure?.(name, { start: performance.now() - ms, duration: ms }); } catch { /* old browser */ }
  try {
    localStorage.setItem(KEY, JSON.stringify([...perfLog(), { name, ms: Math.round(ms), at: Date.now() }].slice(-MAX)));
  } catch { /* storage blocked */ }
}

/** A timer: call the returned function when the moment is over. */
export function perfStart(name: string): () => void {
  const t0 = performance.now();
  let done = false;
  return () => { if (!done) { done = true; perfRecord(name, performance.now() - t0); } };
}

let launchDone = false;
/** Opening the app → its first screen ready (from the browser's navigation start); once per launch. */
export function perfLaunch(screen: string) {
  if (launchDone) return;
  launchDone = true;
  perfRecord(`Open app → ${screen}`, performance.now());
}

/** Speed budgets (Marwan 12 Dec, Duolingo-level): opening the app (from the phone starting it to the first screen) and
 *  opening a screen (from the tap to the phone showing it). Over budget, the time is kept here (Device check) and goes
 *  to Sentry as a warning grouped per screen ("slow screen: goals"), at most once a day per screen on a device and
 *  sampled like errors (errors.ts), with the time in tags; the QA gate holds the same budgets at 6× CPU. */
export const BUDGET = { start: 1500, screen: 400 } as const;
export function perfBudget(kind: keyof typeof BUDGET, name: string, ms: number) {
  const b = BUDGET[kind];
  if (!(ms > b) || !isFinite(ms) || ms > 60_000) return;
  perfRecord(kind === 'start' ? `Slow start → ${name}` : `Slow screen: ${name}`, ms);
  const day = new Date().toDateString(), key = `${kind}:${name}`;
  try {
    const sent = JSON.parse(localStorage.getItem('speedSent') ?? '{}') as Record<string, string>;
    if (sent[key] === day) return;
    for (const k of Object.keys(sent)) if (sent[k] !== day) delete sent[k];
    sent[key] = day;
    localStorage.setItem('speedSent', JSON.stringify(sent));
  } catch { return; }
  const bucket = ms < b * 1.5 ? '<1.5x' : ms < b * 2 ? '1.5-2x' : ms < b * 4 ? '2-4x' : '>4x';
  const lite = document.documentElement.classList.contains('lite');
  void import('./errors').then((m) => m.sentry()).then((S) => S?.captureMessage(`slow ${kind}: ${name}`, {
    level: 'warning', fingerprint: ['speed', kind, name],
    tags: { speed: kind, screen: name, over: bucket, lite: lite ? 'on' : 'off' }, extra: { ms: Math.round(ms), budget: b },
  })).catch(() => {});
}

/** Median and newest timing per name, for Device check. */
export function perfSummary(): { name: string; last: number; median: number; n: number }[] {
  const by = new Map<string, number[]>();
  for (const e of perfLog()) by.set(e.name, [...(by.get(e.name) ?? []), e.ms]);
  return [...by].map(([name, v]) => {
    const s = [...v].sort((a, b) => a - b);
    return { name, last: v[v.length - 1], median: s[Math.floor(s.length / 2)], n: v.length };
  });
}

/** Real-use speed on this device (Web Vitals, measured by the browser): how long the biggest thing on the
 *  first screen took to show (LCP) and the slowest tap response of the visit (INP, ≥ 40 ms only). Both are
 *  recorded when the page is hidden; shown in Device check with the other timings. */
export function watchVitals() {
  if (typeof PerformanceObserver === 'undefined') return;
  let lcp = 0;
  let inp = 0;
  const watch = (type: string, fn: (e: PerformanceEntry) => void, extra: Record<string, unknown> = {}) => {
    try { new PerformanceObserver((l) => l.getEntries().forEach(fn)).observe({ type, buffered: true, ...extra } as PerformanceObserverInit); } catch { /* not supported */ }
  };
  watch('largest-contentful-paint', (e) => { lcp = e.startTime; });
  watch('event', (e) => { if ((e as PerformanceEventTiming).interactionId) inp = Math.max(inp, e.duration); }, { durationThreshold: 40 });
  let sent = false;
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'hidden' || sent) return;
    sent = true;
    if (lcp) perfRecord('First screen drawn (LCP)', lcp);
    if (inp) perfRecord('Slowest tap response (INP)', inp);
  });
}
