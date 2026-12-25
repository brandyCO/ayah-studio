// A full page drawn by the phone over the screen shown (docs/native.md): the shop's way, shared by the pages that open
// from anywhere (feedback, report, city search, lamp wall). It has its own history entry, so Android's back and the
// browser's back close it; a new address closes it too. Text fields come through `fields` and `onField` as on any
// kit screen.
import { pageOver, surface, type Built, type Look, type Taps } from './base';
import type { StageActor } from '../stageActor';
import { closesOnBack, sheetLeaving, stepBack } from '../kit';

/** `close(then)`: the page goes at the tap; `then` (opening where something is done: the mushaf, the tasbih, a lesson)
 *  runs once the step back over the page's history entry has landed. Run in the same tick, the late step back used to
 *  undo it: a duel quest tapped opened the mushaf, then the back landed on Goals again (Marwan 2026-12-07). */
export interface Overlay { paint(): void; close(then?: () => void): void; /** its surface, and the character in `tp.actor(id)`'s place (to play its feelings) */ sid: string; actor(id: string): StageActor | undefined }

let seq = 0;
/** A page closed by a button whose entry is still to be stepped over: a page opened in that same tick takes the entry
 *  over (replaceState) instead of stacking on it, so the step back is left out and Android's back closes the new page. */
let leaving = 0;
export function overlay(sid: string, build: (tp: Taps, L: Look, close: (then?: () => void) => void) => Promise<Built>,
  o: { events?: string[]; onField?: (fid: string, value: string, submit: boolean) => void; onClose?: () => void; /** what the phone's back does inside the page instead of closing it (something there would be lost) */ stay?: () => (() => void) | null } = {}): Overlay {
  const n = ++seq;
  const host = document.createElement('div');
  host.className = 'screen nui-host';
  document.body.append(host);
  let open = true;
  const barBack = pageOver();
  const shut = () => {
    if (!open) return;
    open = false;
    offBack();
    barBack();
    removeEventListener('popstate', onPop);
    removeEventListener('hashchange', shut);
    scr.gone(); host.remove();
    o.onClose?.();
  };
  if (leaving && history.state?.kitPage === leaving) history.replaceState({ ...history.state, kitPage: n }, '');
  else if (sheetLeaving()) history.replaceState({ ...history.state, kitSheet: undefined, kitPage: n }, '');
  else history.pushState({ ...(history.state ?? {}), kitPage: n }, '');
  leaving = 0;
  const offBack = closesOnBack('kitPage', n, o.stay ? null : () => close());
  const onPop = () => {
    if (history.state?.kitPage === n) return;
    const stay = closing ? null : o.stay?.();
    if (!stay) { shut(); return; }
    history.pushState({ ...(history.state ?? {}), kitPage: n }, '');
    stay();
  };
  addEventListener('popstate', onPop);
  addEventListener('hashchange', shut);
  let closing = false;
  const close = (then?: unknown) => {
    const go = typeof then === 'function' ? then as () => void : null;
    // Once: taps that come in while it closes (QA run 195: three quick pulls at the rival page's top) each stepped back
    // again, past the screen it was opened from to Read, then to "press back again to exit".
    if (closing) return;
    closing = true;
    const mine = history.state?.kitPage === n;
    shut();
    if (!mine) { go?.(); return; }
    leaving = n;
    const at = location.hash;
    // A button that closes the page and opens a screen at once (`close(); location.hash = …`) moved on already: no step back.
    window.setTimeout(() => {
      if (leaving === n) leaving = 0;
      if (location.hash !== at || history.state?.kitPage !== n) { go?.(); return; }
      if (go) {
        // The step back can take over 0.6 s on a slow phone (QA run 186, 6x CPU): a screen opened before it lands is undone
        // by it (a duel quest's Learn landed on Read again). Wait while the page's entry is still the current one (≤ 3.6 s).
        let tries = 0, late = 0;
        const land = () => { removeEventListener('popstate', land); clearTimeout(late); go(); };
        const wait = () => { if (history.state?.kitPage !== n || ++tries > 10) land(); else late = window.setTimeout(wait, 300); };
        late = window.setTimeout(wait, 600);
        addEventListener('popstate', land);
      }
      stepBack();
    }, 0);
  };
  const scr = surface(`${sid}-${n}`, host, (tp, L) => build(tp, L, close), o.events ?? [], o.onField);
  return { paint: () => scr.paint(), close, sid: `${sid}-${n}`, actor: (id) => scr.actor(id) };
}
