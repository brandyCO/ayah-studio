// The app's last messages, kept in memory only, so a problem report says what happened just before (Marwan
// 2026-12-08: reports should be enough to find the cause and fix it). Holds the last 80 lines: warnings, errors,
// unhandled failures and the screens visited (the screen name only, like crash reports: "#/me", never a draft id or
// a page). Nothing is stored or sent on its own; it goes out only inside a report the user sends.
const MAX = 80;
const lines: string[] = [];
let started = false;

const stamp = () => new Date().toISOString().slice(11, 23);
const str = (v: unknown): string => {
  if (v instanceof Error) return `${v.name}: ${v.message}${v.stack ? `\n  ${v.stack.split('\n').slice(1, 4).join('\n  ')}` : ''}`;
  if (typeof v === 'string') return v;
  try { return JSON.stringify(v)?.slice(0, 300) ?? String(v); } catch { return String(v); }
};
export const screenOf = (hash: string) => hash.replace(/#\/([a-z]+(?:\/[a-z]+)?).*/, '#/$1').slice(0, 40) || '#/';

export function note(kind: string, ...parts: unknown[]) {
  lines.push(`${stamp()} ${kind} ${parts.map(str).join(' ').slice(0, 600)}`);
  if (lines.length > MAX) lines.splice(0, lines.length - MAX);
}

export function startLog() {
  if (started) return;
  started = true;
  for (const lvl of ['warn', 'error'] as const) {
    const orig = console[lvl].bind(console);
    console[lvl] = (...a: unknown[]) => { note(lvl, ...a); orig(...a); };
  }
  addEventListener('error', (e) => note('crash', e.error ?? e.message));
  addEventListener('unhandledrejection', (e) => note('reject', e.reason));
  addEventListener('hashchange', () => note('screen', screenOf(location.hash)));
  note('start', screenOf(location.hash), `build ${String(__BUILD__)}`);
}

/** The lines kept so far, oldest first. */
export const recentLog = () => lines.join('\n');
