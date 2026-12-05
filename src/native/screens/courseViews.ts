// A course card's or a Guidebook's data views (ui/courseCards.ts `V`) as kit nodes: the phone's side of `vDom`.
// Text goes over as it is (never cut: no `ln`); Quran words in KFGQPC (`f: 'q'`), a hadith's Arabic in the interface's
// Arabic face. Nothing here reads the page.
import type { V } from '../../ui/courseCards';
import { ct } from '../../i18n/course';
import { colN, row, txt, type N } from '../nativeUi';
import { cssBox, cssSize, cssText } from '../tokens';

export interface Ink { text: string; muted: string; card: string; line: string }
export interface TapMaker { on(fn: () => void): string }
const BLUE = '#ff1cb0f6', BLUE_E = '#ff1899d6', WHITE = '#ffffffff', KICK = '#ffce82ff';
const a = (c: string, k: number) => `#${Math.round(k * 255).toString(16).padStart(2, '0')}${c.slice(3)}`;
const tx = (s: string, z: number, c: string, o: Partial<N> = {}) => txt(s, { z, c, wt: 400, f: 'ui', lh: Math.round(z * 1.5), ...o }); // course screens are in Nunito (--ui-round), as the web
/** A web class's text (course.css), its colour falling back to `c`. */
const cx = (s: string, cls: string, within: string[], c: string, o: Partial<N> = {}) => { const k = cssText(cls, within); return txt(s, { ...k, c: k.c ?? c, ...o }); };
const CL = ['screen learn lp cp', 'cl-screen'];
/** Arabic as one block: never cut or split here, the Quran in its own font; a hadith's Arabic in the phone's own Arabic
 *  face (the web's 'Noto Naskh Arabic', the system's Arabic on Android). */
export const arText = (s: string, quran: boolean, z: number, c: string, o: Partial<N> = {}) =>
  txt(s, { z, c, wt: 400, f: quran ? 'q' : 's', lh: Math.round(z * (quran ? 2 : 1.7)), ta: 'c', rtl: true, ...o });

/** `hadith`: Arabic not marked as Quran is a hadith's (the interface's Arabic face). `fold`: which folds are open
 *  (keyed by their place) and how one is opened / closed. */
export function viewNodes(vs: V[], taps: TapMaker, th: Ink, hadith: boolean, o: { folds?: { n: number }; inQuote?: boolean; open?: Set<string>; toggle?: (k: string) => void; at?: string; guide?: string } = {}): N[] {
  const folds = o.folds ?? { n: 0 };
  const GB = [`screen learn lp cp cp-guide-screen ${o.guide ?? ''}`.trim(), 'cp-guidebook'];
  return vs.map((v, i): N => {
    const key = `${o.at ?? ''}${i}`;
    switch (v.t) {
      case 'box': {
        const quote = v.cls === 'cc-quote', listen = v.cls === 'cc-listen';
        const kids = viewNodes(v.kids, taps, th, hadith, { ...o, folds, inQuote: quote, at: `${key}.` });
        if (!v.cls || listen) return colN({ gap: 12, al: listen ? 'c' : 'x', p: listen ? [16, 0, 16, 0] : [0, 0, 0, 0] }, ...kids);
        const b = cssBox(v.cls, v.cls === 'gb-item' ? GB : CL);
        // a class course.css gives no card (the Guidebook's ayah groups) stays a plain column, as on the web
        const boxN = colN({ gap: quote ? 6 : 12, al: quote ? 'c' : 'x', ...b }, ...kids);
        return v.cls === 'gb-item' ? colN({ p: [0, 0, 12, 0] }, boxN) : boxN; // the card's margin-bottom
      }
      case 'kicker': return cx(v.s.toUpperCase(), 'p:cc-kicker', CL, KICK);
      case 'ar': {
        const k = cssText(`span:cc-ar${v.size ? ` cc-ar-${v.size}` : ' cc-ar-block'}`, CL), q = !!v.quran || (!hadith && v.size !== 'huge');
        return arText(v.s, q, k.z || 24, th.text, k.lh && q ? { lh: k.lh } : {});
      }
      case 'tr': return cx(v.s, 'p:cc-tr', CL, th.text, { ta: o.inQuote ? 'c' : 's', rtl: v.dir ? v.dir === 'rtl' : undefined });
      case 'gloss': return cx(v.s, 'p:cc-gloss', CL, th.muted, { ta: 'c' });
      case 'small': return cx(v.s, 'p:cc-ref muted small', CL, th.muted, { ta: o.inQuote ? 'c' : 's' });
      case 'tiles': return row({ wrap: true, jc: 'c', gap: 10, rtl: true },
        ...v.items.map(([w, g]) => colN({ al: 'c', gap: 2, fit: true, p: [0, 4, 0, 4] }, arText(w, true, 26, th.text, { lh: Math.round(26 * 1.7) }), g == null ? null : cx(g || '·', 'small', [...CL, 'cc-tile'], th.muted, { ta: 'c', w: 110 }))));
      case 'play': return row({ self: 'c', w: 56, h: 56, r: 16, bg: BLUE, edge: [4, BLUE_E], jc: 'c', tap: taps.on(v.play), label: ct('c.play') }, tx('▶', 22, WHITE, { ta: 'c' }));
      case 'h3': return colN({ p: [20, 0, 8, 0] }, cx(v.s.toUpperCase(), 'h3:gb-h', GB, th.muted));
      case 'list': return colN({ gap: 8, p: [6, 0, 6, 0] }, ...v.items.map((w) => row({ al: 's', gap: 0 }, colN({ w: 20, al: 'c' }, tx('•', 16, th.text)), tx(w, 16, th.text, { grow: 1 }))));
      case 'words': return row({ wrap: true, jc: 'c', gap: 10, rtl: true },
        ...v.items.map(([w, m, sm]) => colN({ al: 'c', gap: 2, w: 150, ...cssBox('gb-word', [...GB, 'gb-words']) },
          arText(w, !hadith, 40, th.text, { lh: 64 }), m ? tx(m, 16, th.text, { ta: 'c' }) : null, sm ? cx(sm, 'small:muted', GB, th.muted, { ta: 'c' }) : null)));
      case 'fold': {
        // A Duolingo-style card (course.css .gb-item): its number in the unit's colour, the title, a chevron.
        const isOpen = !!o.open?.has(key), no = ++folds.n;
        const fb = cssBox('details:gb-item', GB), sT = cssText('summary:', [...GB, 'details:gb-item']);
        const nB = cssBox('span:gb-num', [...GB, 'details:gb-item', 'summary:']), nT = cssText('span:gb-num', [...GB, 'details:gb-item', 'summary:']), nZ = cssSize('span:gb-num', [...GB, 'details:gb-item', 'summary:']);
        const cT = cssText('span:gb-chev', [...GB, 'details:gb-item', 'summary:']);
        return colN({ p: [0, 0, 12, 0], k: `f${key}` }, colN({ gap: 10, ...fb },
          row({ gap: 12, al: 'c', tap: o.toggle ? taps.on(() => o.toggle!(key)) : undefined, label: v.title },
            row({ w: nZ.w || 34, h: nZ.h || 34, jc: 'c', al: 'c', ...nB, r: (nZ.w || 34) / 2 }, txt(String(no), { ...nT, c: nT.c ?? WHITE, ta: 'c' })),
            txt(v.title, { ...sT, c: sT.c ?? th.text, grow: 1 }), txt(isOpen ? '▲' : '▼', { ...cT, c: cT.c ?? th.muted })),
          ...(isOpen ? viewNodes(v.kids, taps, th, hadith, { ...o, folds, at: `${key}.` }) : [])));
      }
    }
  });
}

/** The Learn lamp (ui/learnLamps.ts lampArt) with its colours written in (learn.css): lit, or cold glass. 24 × 30 box. */
export function lampInner(lit: boolean): string {
  const [lb, lc, lw] = lit ? ['#e3a03b', '#b9772a', '#fff0c2'] : ['#c9cfcb', '#a9b0ac', '#e7ebe8'];
  return (lit ? '<circle cx="12" cy="15" r="11" fill="#ffbf3c" opacity=".28"/>' : '')
    + `<path fill="${lc}" d="M8 6.5h8l-1.2 3H9.2z"/><path fill="${lc}" d="M10.6 3.2h2.8v3.3h-2.8z"/>`
    + `<path fill="${lb}" d="M7.6 9.5h8.8c.9 0 1.4.5 1.4 1.4v9.6c0 1.3-1 2.3-2.3 2.3H8.5c-1.3 0-2.3-1-2.3-2.3v-9.6c0-.9.5-1.4 1.4-1.4z"/>`
    + `<path fill="${lw}" d="M8.8 11.4h6.4v8.8c0 .6-.4 1-1 1h-4.4c-.6 0-1-.4-1-1z"/>`
    + (lit ? '<path fill="#ff8f1f" d="M12 12.6c1.6 1.8 2.3 3.2 2.3 4.6a2.3 2.3 0 0 1-4.6 0c0-1.4.7-2.8 2.3-4.6z"/><path fill="#fff6cf" d="M12 15.6c.7.8 1 1.4 1 2a1 1 0 0 1-2 0c0-.6.3-1.2 1-2z"/>' : '')
    + `<path fill="${lc}" d="M6.6 22.8h10.8l1 2.4H5.6z"/><path fill="#fff" opacity=".55" d="M8.6 10.6h1.6v1.2H8.6z"/>`;
}
