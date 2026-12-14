// Settings → Appearance changed while the app runs (Android). The web view keeps the colour scheme it was made with
// until the app starts again, and making the activity again restarted the whole app: a blank cream / black page for
// seconds and a phone busy for a minute at 6x (QA run 203). So the page is told the new scheme itself: from then on
// every `prefers-color-scheme` media rule of the page's style sheets and every matchMedia query on it answer the app's
// mode, their listeners hear the change and the screens repaint ('theme-changed'). The next start needs none of this
// (the web view is made in the new scheme). Imported first by main.ts, so every query made by the app goes through it.
// Only the queries are here (they must be patched before any module makes one); the style sheets and forceScheme() are in
// schemeForce.ts, loaded when it is needed, so the first download stays small.
const SCHEME = /\(\s*prefers-color-scheme\s*:\s*(dark|light)\s*\)/gi;
/** `forced`: the scheme the page is told (true = dark), or null: the web view's own. `fires`: the queries listened to. */
export const S = { forced: null as boolean | null, fires: new Set<() => void>() };
export const realMM = window.matchMedia.bind(window);
/** A query with the scheme put in as plain truths: always-true / always-false width tests. */
export const swap = (q: string, dark: boolean) => q.replace(SCHEME, (_m, s: string) => ((s.toLowerCase() === 'dark') === dark ? '(min-width: 0px)' : '(max-width: 0px)'));
export const hasScheme = (q: string) => { SCHEME.lastIndex = 0; const y = SCHEME.test(q); SCHEME.lastIndex = 0; return y; };

// —— matchMedia ——
function schemeQuery(media: string): MediaQueryList {
  const real = realMM(media), t = new EventTarget();
  let hooked = false, onchange: ((this: MediaQueryList, e: MediaQueryListEvent) => unknown) | null = null, was = false;
  const fire = () => {
    const now = q.matches;
    if (now === was) return;
    was = now;
    const e = new Event('change') as MediaQueryListEvent;
    Object.defineProperties(e, { matches: { value: now }, media: { value: media } });
    t.dispatchEvent(e);
    onchange?.call(q, e);
  };
  const hook = () => {
    if (hooked) return;
    hooked = true; was = q.matches;
    S.fires.add(fire);
    const g = () => { if (S.forced === null) fire(); };
    if (real.addEventListener) real.addEventListener('change', g); else real.addListener(g); // Safari < 14
  };
  const q = {
    media,
    get matches() { return S.forced === null ? real.matches : realMM(swap(media, S.forced)).matches; },
    get onchange() { return onchange; },
    set onchange(f) { onchange = f; if (f) hook(); },
    addEventListener(ty: string, f: EventListenerOrEventListenerObject | null, o?: boolean | AddEventListenerOptions) { hook(); t.addEventListener(ty, f, o); },
    removeEventListener(ty: string, f: EventListenerOrEventListenerObject | null, o?: boolean | EventListenerOptions) { t.removeEventListener(ty, f, o); },
    addListener(f: ((this: MediaQueryList, e: MediaQueryListEvent) => unknown) | null) { if (f) { hook(); t.addEventListener('change', f as EventListener); } },
    removeListener(f: ((this: MediaQueryList, e: MediaQueryListEvent) => unknown) | null) { if (f) t.removeEventListener('change', f as EventListener); },
    dispatchEvent(e: Event) { return t.dispatchEvent(e); },
  };
  return q as unknown as MediaQueryList;
}
try {
  window.matchMedia = ((media: string) => {
    if (!hasScheme(media)) return realMM(media);
    try { return schemeQuery(media); } catch { return realMM(media); } // a web view too old for EventTarget()
  }) as typeof window.matchMedia;
} catch { /* a locked-down page: the web view's own scheme */ }
