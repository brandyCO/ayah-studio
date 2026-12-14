// Settings → Appearance in place (src/scheme.ts holds the patched queries): every `prefers-color-scheme` media rule of
// the page's style sheets is told the app's scheme, the queries' listeners hear it, the screens repaint.
import { S, hasScheme, realMM, swap } from './scheme';

// —— the style sheets ——
const own = new WeakMap<CSSMediaRule, string>(); // a rule's own media text, before it was told
function tell(rules: CSSRuleList | undefined) {
  if (!rules) return;
  for (const r of Array.from(rules)) {
    if (r instanceof CSSMediaRule) {
      const text = own.get(r) ?? r.media.mediaText;
      if (hasScheme(text)) {
        if (!own.has(r)) own.set(r, text);
        const want = S.forced === null ? text : swap(text, S.forced);
        if (r.media.mediaText !== want) r.media.mediaText = want;
      }
    }
    if ('cssRules' in r) tell((r as CSSGroupingRule).cssRules);
  }
}
function tellAll() {
  for (const s of Array.from(document.styleSheets)) { try { tell(s.cssRules); } catch { /* another origin's sheet */ } }
  for (const m of Array.from(document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"][media]'))) {
    const text = m.dataset.media ?? m.media;
    if (!hasScheme(text)) continue;
    m.dataset.media = text;
    m.media = S.forced === null ? text : swap(text, S.forced);
  }
}
// Sheets that come later (a screen's own CSS loaded with it, the theme's colours written again) are told as they arrive.
let watch: MutationObserver | null = null;
function watchSheets() {
  if (watch) return;
  let queued = false;
  const later = () => { if (queued) return; queued = true; queueMicrotask(() => { queued = false; tellAll(); }); };
  watch = new MutationObserver((ms) => {
    for (const m of ms) {
      const el = m.target instanceof Element ? m.target : m.target.parentElement;
      if (el?.closest('style') || [...m.addedNodes].some((n) => n instanceof HTMLStyleElement || n instanceof HTMLLinkElement || (n instanceof Element && !!n.querySelector('style, link[rel~="stylesheet"]')))) { later(); return; }
    }
  });
  watch.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  // a <link> is told once its sheet is in
  document.addEventListener('load', (e) => { if (e.target instanceof HTMLLinkElement) later(); }, true);
}

/** Tells the page the app's scheme (true = dark; null: the web view's own again), at once, without starting again. */
export function forceScheme(dark: boolean | null) {
  const real = realMM('(prefers-color-scheme: dark)').matches;
  const next = dark === null || dark === real ? null : dark;
  if (next === S.forced) return;
  S.forced = next;
  if (S.forced !== null) watchSheets();
  tellAll();
  for (const f of [...S.fires]) { try { f(); } catch (e) { console.warn('[scheme] a listener failed', e); } }
  window.dispatchEvent(new Event('theme-changed'));
}
