// Makes a moment's phone file (./daySuit) away from the page (../../native/momentSuit starts it): the page sends the moment, the
// look and the options, hears how far it is, and gets the file's bytes. "hold" while the app is hidden, so it never works in the
// background.
import { momentSuit, type MomentKey, type MomentSuitOptions } from './daySuit';
import { hold } from './dayRest';
import type { Fig } from '../dayFigure';

type Ask = { key: MomentKey; fig: string | Partial<Fig>; o: Omit<MomentSuitOptions, 'progress' | 'signal'> } | { hold: boolean };
const me = self as unknown as { onmessage: ((e: MessageEvent<Ask>) => void) | null; postMessage(m: unknown, t?: Transferable[]): void };
me.onmessage = async (e) => {
  const a = e.data;
  if ('hold' in a) { hold(a.hold); return; }
  hold(false); // a new moment starts going (a "wait" that came as the last one ended was meant for that one)
  me.postMessage({ done: 0 });
  try {
    const bytes = await momentSuit(a.key, a.fig, { ...a.o, progress: (done) => me.postMessage({ done }) });
    me.postMessage({ bytes }, [bytes.buffer]);
  } catch (err) { me.postMessage({ err: err instanceof Error ? err.message : String(err) }); }
};
