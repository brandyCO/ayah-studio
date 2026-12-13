// Speed budgets, sent to Sentry when broken (loaded only when a time is to be checked; perf.ts stays small).
import { perfRecord } from './perf';
export { perfRecord };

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
