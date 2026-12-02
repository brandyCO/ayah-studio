// A course card's or a Guidebook's data views (ui/courseCards.ts `V`) as kit nodes: the phone's side of `vDom`.
// Text goes over as it is (never cut: no `ln`); Quran words in KFGQPC (`f: 'q'`), a hadith's Arabic in the interface's
// Arabic face. Nothing here reads the page.
import type { V } from '../../ui/courseCards';
import { ct } from '../../i18n/course';
import { colN, row, txt, type N } from '../nativeUi';

export interface Ink { text: string; muted: string; card: string; line: string }
export interface TapMaker { on(fn: () => void): string }
const BLUE = '#ff1cb0f6', BLUE_E = '#ff1899d6', WHITE = '#ffffffff', KICK = '#ffce82ff';
const a = (c: string, k: number) => `#${Math.round(k * 255).toString(16).padStart(2, '0')}${c.slice(3)}`;
const tx = (s: string, z: number, c: string, o: Partial<N> = {}) => txt(s, { z, c, wt: 700, lh: Math.round(z * 1.35), ...o });
/** Arabic as one block: never cut or split here, the Quran in its own font. */
export const arText = (s: string, quran: boolean, z: number, c: string, o: Partial<N> = {}) =>
  txt(s, { z, c, wt: quran ? 400 : 500, f: quran ? 'q' : 'ui', lh: Math.round(z * (quran ? 2 : 1.7)), ta: 'c', rtl: true, ...o });

/** `hadith`: Arabic not marked as Quran is a hadith's (the interface's Arabic face). `fold`: which folds are open
 *  (keyed by their place) and how one is opened / closed. */
export function viewNodes(vs: V[], taps: TapMaker, th: Ink, hadith: boolean, o: { inQuote?: boolean; open?: Set<string>; toggle?: (k: string) => void; at?: string } = {}): N[] {
  return vs.map((v, i): N => {
    const key = `${o.at ?? ''}${i}`;
    switch (v.t) {
      case 'box': {
        const quote = v.cls === 'cc-quote', listen = v.cls === 'cc-listen';
        const kids = viewNodes(v.kids, taps, th, hadith, { ...o, inQuote: quote, at: `${key}.` });
        if (!v.cls || listen) return colN({ gap: 12, al: listen ? 'c' : 'x', p: listen ? [16, 0, 16, 0] : [0, 0, 0, 0] }, ...kids);
        return colN({ bg: th.card, r: 18, edge: [3, a(th.text, 0.1)], p: [16, 16, 16, 16], gap: quote ? 6 : 12, al: quote ? 'c' : 'x' }, ...kids);
      }
      case 'kicker': return tx(v.s.toUpperCase(), 13, KICK, { wt: 900, ls: 0.6 });
      case 'ar': {
        const z = v.size === 'huge' ? 72 : v.size === 'big' ? 40 : 24;
        return arText(v.s, !!v.quran || (!hadith && v.size !== 'huge'), z, th.text);
      }
      case 'tr': return tx(v.s, 16, th.text, { ta: o.inQuote ? 'c' : 's', rtl: v.dir === 'rtl' || undefined, lh: 24 });
      case 'gloss': return tx(v.s, 18, th.muted, { ta: 'c', wt: 800 });
      case 'small': return tx(v.s, 13, th.muted, { ta: o.inQuote ? 'c' : 's' });
      case 'tiles': return row({ wrap: true, jc: 'c', gap: 10, rtl: true },
        ...v.items.map(([w, g]) => colN({ al: 'c', gap: 2, fit: true, p: [0, 4, 0, 4] }, arText(w, true, 26, th.text), g == null ? null : tx(g || '·', 13, th.muted, { ta: 'c' }))));
      case 'play': return row({ self: 'c', w: 56, h: 56, r: 16, bg: BLUE, edge: [4, BLUE_E], jc: 'c', tap: taps.on(v.play), label: ct('c.play') }, tx('▶', 22, WHITE, { ta: 'c' }));
      case 'h3': return tx(v.s.toUpperCase(), 14, th.muted, { wt: 800, ls: 0.4 });
      case 'list': return colN({ gap: 6 }, ...v.items.map((w) => row({ al: 's', gap: 8 }, tx('•', 15, th.muted), tx(w, 15, th.text, { grow: 1, lh: 22 }))));
      case 'words': return row({ wrap: true, jc: 'c', gap: 10, rtl: true },
        ...v.items.map(([w, m, sm]) => colN({ al: 'c', gap: 2, w: 150, bg: a(th.text, 0.05), r: 12, p: [10, 8, 10, 8] },
          arText(w, !hadith, 26, th.text), m ? tx(m, 13, th.muted, { ta: 'c' }) : null, sm ? tx(sm, 12, th.muted, { ta: 'c', wt: 600 }) : null)));
      case 'fold': {
        const isOpen = !!o.open?.has(key);
        return colN({ bg: th.card, r: 18, bd: [2, th.line], edge: [3, th.line], p: [14, 16, 14, 16], gap: 12, k: `f${key}` },
          row({ gap: 8, tap: o.toggle ? taps.on(() => o.toggle!(key)) : undefined, label: v.title },
            tx(v.title, 17, th.text, { wt: 800, grow: 1 }), tx(isOpen ? '⌃' : '⌄', 18, th.muted)),
          ...(isOpen ? viewNodes(v.kids, taps, th, hadith, { ...o, at: `${key}.` }) : []));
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
