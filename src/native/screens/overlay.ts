// A full page drawn by the phone over the screen shown (docs/native.md): the shop's way, shared by the pages that open
// from anywhere (feedback, report, city search, lamp wall). It has its own history entry, so Android's back and the
// browser's back close it; a new address closes it too. Text fields come through `fields` and `onField` as on any
// kit screen.
import { surface, type Built, type Look, type Taps } from './base';

export interface Overlay { paint(): void; close(): void }

let seq = 0;
export function overlay(sid: string, build: (tp: Taps, L: Look, close: () => void) => Promise<Built>,
  o: { events?: string[]; onField?: (fid: string, value: string, submit: boolean) => void; onClose?: () => void } = {}): Overlay {
  const n = ++seq;
  const host = document.createElement('div');
  host.className = 'screen nui-host';
  document.body.append(host);
  let open = true;
  const shut = () => {
    if (!open) return;
    open = false;
    removeEventListener('popstate', onPop);
    removeEventListener('hashchange', shut);
    scr.gone(); host.remove();
    o.onClose?.();
  };
  history.pushState({ ...(history.state ?? {}), kitPage: n }, '');
  const onPop = () => { if (history.state?.kitPage !== n) shut(); };
  addEventListener('popstate', onPop);
  addEventListener('hashchange', shut);
  const close = () => { if (history.state?.kitPage === n) history.back(); else shut(); };
  const scr = surface(`${sid}-${n}`, host, (tp, L) => build(tp, L, close), o.events ?? [], o.onField);
  return { paint: () => scr.paint(), close };
}
