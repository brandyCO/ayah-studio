// A course card's or a Guidebook's data views (ui/courseCards.ts `V`) as kit nodes: the phone's side of `vDom`.
// Text goes over as it is (never cut: no `ln`); Quran words in KFGQPC (`f: 'q'`), a hadith's Arabic in the interface's
// Arabic face. Nothing here reads the page.
import { lanternFilled } from '../../ui/lanternArt';
import type { V } from '../../ui/courseCards';
import { ct } from '../../i18n/course';
import { colN, row, txt, type N } from '../nativeUi';
import { cssBox, cssText } from '../tokens';

export interface Ink { text: string; muted: string; card: string; line: string }
export interface TapMaker { on(fn: () => void): string }
const BLUE = '#ff1cb0f6', BLUE_E = '#ff1899d6', WHITE = '#ffffffff', KICK = '#ffce82ff';
const a = (c: string, k: number) => `#${Math.round(k * 255).toString(16).padStart(2, '0')}${c.slice(3)}`;
const tx = (s: string, z: number, c: string, o: Partial<N> = {}) => txt(s, { z, c, wt: 400, f: 'ui', lh: Math.round(z * 1.5), ...o }); // course screens are in Nunito (--ui-round), as the web
/** A web class's text (course.css), its colour falling back to `c`. */
const cx = (s: string, cls: string, within: string[], c: string, o: Partial<N> = {}) => { const k = cssText(cls, within); return txt(s, { ...k, c: k.c ?? c, ...o }); };
const CL = ['screen learn lp cp', 'cl-screen'], GB = ['screen learn lp cp cp-guide-screen', 'cp-guidebook'];
/** Arabic as one block: never cut or split here, the Quran in its own font; a hadith's Arabic in the phone's own Arabic
 *  face (the web's 'Noto Naskh Arabic', the system's Arabic on Android). */
export const arText = (s: string, quran: boolean, z: number, c: string, o: Partial<N> = {}) =>
  txt(s, { z, c, wt: 400, f: quran ? 'q' : 's', lh: Math.round(z * (quran ? 2 : 1.7)), ta: 'c', rtl: true, ...o });

/** `hadith`: Arabic not marked as Quran is a hadith's (the interface's Arabic face). `fold`: which folds are open
 *  (keyed by their place) and how one is opened / closed. */
export function viewNodes(vs: V[], taps: TapMaker, th: Ink, hadith: boolean, o: { inQuote?: boolean; open?: Set<string>; toggle?: (k: string) => void; at?: string; guide?: boolean } = {}): N[] {
  return vs.map((v, i): N => {
    const key = `${o.at ?? ''}${i}`;
    switch (v.t) {
      case 'box': {
        const quote = v.cls === 'cc-quote', listen = v.cls === 'cc-listen';
        const kids = viewNodes(v.kids, taps, th, hadith, { ...o, inQuote: quote, at: `${key}.` });
        if (!v.cls || listen) return colN({ gap: 12, al: listen ? 'c' : 'x', p: listen ? [16, 0, 16, 0] : [0, 0, 0, 0] }, ...kids);
        const b = cssBox(v.cls, CL);
        // a class course.css gives no card (the Guidebook's ayah groups) stays a plain column, as on the web
        return colN({ gap: quote ? 6 : 12, al: quote ? 'c' : 'x', ...b }, ...kids);
      }
      case 'kicker': return cx(v.s.toUpperCase(), 'p:cc-kicker', CL, KICK);
      case 'ar': {
        const k = cssText(`span:cc-ar${v.size ? ` cc-ar-${v.size}` : ' cc-ar-block'}`, CL), q = !!v.quran || (!hadith && v.size !== 'huge');
        return arText(v.s, q, k.z || 24, th.text, k.lh && q ? { lh: k.lh } : {});
      }
      case 'tr': return cx(v.s, 'p:cc-tr', CL, th.text, { ta: o.inQuote ? 'c' : 's', rtl: v.dir === 'rtl' || undefined });
      case 'gloss': return cx(v.s, 'p:cc-gloss', CL, th.muted, { ta: 'c' });
      case 'small': return cx(v.s, 'p:cc-ref muted small', CL, th.muted, { ta: o.inQuote ? 'c' : 's' });
      case 'tiles': return row({ wrap: true, jc: 'c', gap: 10, rtl: true },
        ...v.items.map(([w, g]) => colN({ al: 'c', gap: 2, fit: true, p: [0, 4, 0, 4] }, arText(w, true, 26, th.text, { lh: Math.round(26 * 1.7) }), g == null ? null : cx(g || '·', 'small', [...CL, 'cc-tile'], th.muted, { ta: 'c', w: 110 }))));
      case 'play': return row({ self: 'c', w: 56, h: 56, r: 16, bg: BLUE, edge: [4, BLUE_E], jc: 'c', tap: taps.on(v.play), label: ct('c.play') }, tx('▶', 22, WHITE, { ta: 'c' }));
      case 'h3': return colN({ p: [14, 0, 6, 0] }, cx(v.s, 'h3:gb-h', GB, th.muted));
      case 'list': return colN({ gap: 8, p: [6, 0, 6, 0] }, ...v.items.map((w) => row({ al: 's', gap: 0 }, colN({ w: 20, al: 'c' }, tx('•', 16, th.text)), tx(w, 16, th.text, { grow: 1 }))));
      case 'words': return row({ wrap: true, jc: 'c', gap: 10, rtl: true },
        ...v.items.map(([w, m, sm]) => colN({ al: 'c', gap: 2, w: 150, bg: a(th.text, 0.05), r: 12, p: [10, 8, 10, 8] },
          arText(w, !hadith, 40, th.text, { lh: 64 }), m ? tx(m, 16, th.text, { ta: 'c' }) : null, sm ? cx(sm, 'small:muted', GB, th.muted, { ta: 'c' }) : null)));
      case 'fold': {
        const isOpen = !!o.open?.has(key);
        // The web's <details class="gb-item">: a plain row over a thin line, its summary with the ▶ / ▼ marker.
        const fb = cssBox('details:gb-item', GB);
        return colN({ k: `f${key}` }, colN({ p: fb.p ?? [10, 0, 10, 0], gap: 8 },
          row({ gap: 6, al: 's', tap: o.toggle ? taps.on(() => o.toggle!(key)) : undefined, label: v.title },
            colN({ p: [4, 0, 0, 0], fit: true }, tx(isOpen ? '▼' : document.documentElement.dir === 'rtl' ? '◀' : '▶', 11, th.text)), tx(v.title, 16, th.text, { wt: 800, grow: 1 })),
          ...(isOpen ? viewNodes(v.kids, taps, th, hadith, { ...o, at: `${key}.` }) : [])), row({ h: 1, bg: th.line }));
      }
    }
  });
}

/** The Learn lamp (ui/learnLamps.ts lampArt) with its colours written in (learn.css): lit, or cold glass. 24 × 30 box. */
/** Whether the night look shows (a blown-out lantern is drawn darker then). */
export const dk = (): boolean => { const t = document.documentElement.dataset.theme; return t === 'dark' || (t !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches); };
export function lampInner(lit: boolean): string { return lanternFilled(lit, !lit && dk()); }

// ---------- the lantern blown out on a mistake (owner 2026-12-05) ----------
// The lesson's lamp row gives each lamp an id (`lamp0`…); where the kit laid them is kept here, and when the count drops
// the phone plays the blow-out over the lamp that went out (moments/lampScene.ts), with its soft "fff".
const lampAt: Record<number, [number, number, number, number]> = {};
let lampWas = -1;
/** Keeps where the lamps were laid (the kit's `laid`). */
export function noteLamps(laid: Record<string, [number, number, number, number]> | null | undefined) {
  if (!laid) return;
  for (let k = 0; k < 5; k++) if (laid[`lamp${k}`]) lampAt[k] = laid[`lamp${k}`];
}
/** Watches the count while a lesson is open; returns the way to stop. */
export function watchBlowOut(count: () => number): () => void {
  lampWas = count();
  const on = () => {
    const n = count();
    if (n < lampWas) {
      void import('../../ui/sfx').then((m) => m.sfx.puff());
      for (let k = n; k < lampWas; k++) { const r = lampAt[k]; if (r) void import('../moments/lampScene').then((m) => m.playBlowOut(r, dk())); }
    }
    lampWas = n;
  };
  window.addEventListener('lamps-changed', on);
  return () => window.removeEventListener('lamps-changed', on);
}
