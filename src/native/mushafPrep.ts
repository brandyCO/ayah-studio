// "Preparing your mushaf" on the phone's kit (ui/mushafPrep.ts is the web's): a page whose font is still on its way in
// the Play asset pack is not one the phone can draw, so the reader shows the page's skeleton and this card over it,
// laid out as the web's `.mp-prep` (styles.css) from the pack's state (data/fontPack.ts). One at a time; it leaves when
// that page is ready, the reader turns away or leaves.
import { colN, row, type N } from './nativeUi';
import { cssT, look, svgArt, ui, Taps } from './screens/base';
import { dpr } from './stage';
import { dir } from '../i18n';
import '../i18n/late'; // the English strings outside the first page
import { cssBox, cssVal } from './tokens';
import { allowMobileData, onPack, packState } from '../data/fontPack';
import { haptic } from '../ui/dom';
import { t } from '../i18n';

const SID = 'mushaf-prep';
const BOOK = '<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">'
  + '<path d="M32 10c-7-5-17-6-27-4v34c10-2 20-1 27 4 7-5 17-6 27-4V6C49 4 39 5 32 10Z"/><path d="M32 10v34"/>'
  + '<path stroke-width="1.6" opacity=".55" d="M11 15c5-1 11 0 16 2M11 22c5-1 11 0 16 2M11 29c5-1 11 0 16 2M37 17c5-2 11-3 16-2M37 24c5-2 11-3 16-2M37 31c5-2 11-3 16-2"/></g>';
const W = ['mushaf-view', 'mushaf-page loading'];

let still: (() => boolean) | null = null, shown = false, watching = false, taps = new Taps(), book = '';
let tapOff: Promise<{ remove: () => void }> | null = null;

async function tree(): Promise<N> {
  const L = look(), s = packState();
  const accent = cssVal('mp-prep-bar', W, '--accent') || L.accent;
  book ||= await svgArt('mp-prep-book', BOOK, 64, 48, accent, '0 0 64 48');
  const pct = s.total ? Math.max(0, Math.min(100, Math.round(((s.done ?? 0) / s.total) * 100))) : 0;
  const offline = navigator.onLine === false, wifi = s.state === 'wifi' || s.state === 'confirm';
  const sub = offline ? t('mushaf.prepOffline') : wifi ? t('mushaf.prepWifi') : pct > 0 ? t('mushaf.prepPct', { pct }) : t('mushaf.prepWait');
  const C = [...W, 'mp-prep'], box = cssBox('mp-prep', W), bar = cssBox('mp-prep-bar', C);
  taps = new Taps();
  return colN({ ...box, al: 'c', gap: 8, p: box.p ?? [22, 18, 18, 18], r: box.r ?? 22, bg: box.bg ?? L.card },
    book ? { t: 'i', img: book, w: 64, h: 48 } : null,
    cssT(t('mushaf.prep'), 'b:mp-prep-title', C, { ta: 'c' }),
    cssT(sub, 'span:mp-prep-sub', C, { ta: 'c' }),
    row({ w: 220, h: 6, r: 3, bg: bar.bg ?? L.line, clip: true, al: 's' },
      colN({ h: 6, r: 3, pw: Math.max(0.001, pct > 0 ? pct / 100 : offline ? 0 : 0.35), bg: accent })),
    wifi && !offline ? row({ ...cssBox('chip', C), fit: true, tap: taps.on(() => { haptic(6); void allowMobileData(); }), label: t('mushaf.prepData') },
      cssT(t('mushaf.prepData'), 'button:chip mp-prep-data', C, { ln: 1 })) : null);
}

let ph = 200;
async function paint() {
  if (!still?.()) { hide(); return; }
  const body = await tree();
  const w = Math.round(innerWidth * 0.8), x = Math.round(innerWidth * 0.1), o = { dpr: dpr(), rtl: dir() === 'rtl' };
  if (!shown) {
    shown = true;
    tapOff ??= ui().addListener('tap', (e) => { if (e.sid === SID) taps.fns.get(String(e.tap ?? e.a))?.(); });
    // measured off screen, then given just its own height (the rest of the page stays the reader's to swipe)
    const res = await ui().show({ sid: SID, x, y: innerHeight * 2, w, h: innerHeight, z: 5, bg: '#00000000', body, ...o }).catch(() => null);
    ph = res?.h ?? ph;
    const y = Math.round((innerHeight - ph) / 2);
    await ui().update({ sid: SID, x, y: y + 8, w, h: ph, body, bg: '#00000000' }).catch(() => {});
    await ui().move({ sid: SID, op: 0, ms: 0 }).catch(() => {});
    await ui().move({ sid: SID, y, op: 1, ms: 500 }).catch(() => {});
  } else {
    const res = await ui().update({ sid: SID, x, y: Math.round((innerHeight - ph) / 2), w, h: ph, body, bg: '#00000000' }).catch(() => null);
    if (res?.h && Math.abs(res.h - ph) > 1) { ph = res.h; await ui().update({ sid: SID, x, y: Math.round((innerHeight - ph) / 2), w, h: ph, body, bg: '#00000000' }).catch(() => {}); }
  }
}
function hide() {
  if (!shown) return;
  shown = false; still = null;
  void ui().gone({ sid: SID }).catch(() => {});
}

/** The reader's page in view: `waiting` says whether it is still a placeholder waiting on the pack. */
export function prepFor(waiting: () => boolean) {
  still = waiting;
  if (!watching) {
    watching = true;
    const again = () => { if (still) void paint(); };
    onPack(again);
    addEventListener('online', again); addEventListener('offline', again); addEventListener('page-font-kept', again);
    addEventListener('hashchange', () => { if (!location.hash.startsWith('#/s/')) hide(); });
  }
  void paint();
}
export const prepGone = hide;
