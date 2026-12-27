// How making a moment's phone file (./daySuit) lets everything else run. On the page it stops every 8 ms, so a frame never
// waits long; in a worker every 40 ms, only to hear "wait" and "go on". While it is told to wait (the app is hidden: it never
// works while the phone has sent it to the background) it stops at its next rest and goes on where it was. Told to stop, it
// throws at its next rest.

const PAGE = typeof document !== 'undefined';
let lap = 0;
let held: Promise<void> | null = null;
let go: (() => void) | null = null;
let stop: AbortSignal | undefined;
const port = !PAGE && typeof MessageChannel !== 'undefined' ? new MessageChannel() : null;
const next: (() => void)[] = [];
if (port) port.port1.onmessage = () => next.shift()?.();

/** Waits (true) or goes on (false). */
export function hold(on: boolean) {
  if (on && !held) held = new Promise((r) => { go = r; });
  else if (!on && held) { held = null; go?.(); go = null; }
}
/** Where a stop comes from (undefined: none). */
export function stopWith(s: AbortSignal | undefined) { stop = s; }

/** Lets others run if it has worked long enough (`now`: whatever the time), then waits while held. */
export async function rest(now = false) {
  if (!now && performance.now() - lap < (PAGE ? 8 : 40)) return;
  await (port ? new Promise<void>((r) => { next.push(r); port.port2.postMessage(0); }) : new Promise<void>((r) => setTimeout(r, 0)));
  while (held) await held;
  if (stop?.aborted) throw stop.reason ?? new DOMException('stopped', 'AbortError');
  lap = performance.now();
}
