// The hadith card album on the phone (ui/hadithAlbum.ts is the web's): the Forty's 42 slots, won cards with their
// scene (drawn as a picture from ui/hadithCardArt.ts) and action, outlines with their number for the rest. A tap opens
// the card on the phone's sheet; a tap on it turns it to its key line, source and the day it was won.
import { colN, row, safe, type N } from '../nativeUi';
import { nativeSheet } from '../kit';
import { drawn, iconArt, iconBtn, img, surface, tx, type Look, type Taps } from './base';
import { courseMap, hadithUnit, type Unit } from '../../data/courses';
import { CARD_COURSE, TOTAL, cardStates, cardsSeen, keyLine, type CardState } from '../../data/hadithCards';
import { ct } from '../../i18n/course';
import { hasMethod, methodOf } from '../../data/hadithMethod';
import { lang } from '../../i18n';
import { lt } from '../../i18n/learn';
import { cardScene, TIER_RIM } from '../../ui/hadithCardArt';
import { cardAction } from '../../ui/hadithAlbum';
import { haptic } from '../../ui/dom';
import { tabBar } from '../../ui/tabs';

const TIER = ['c.tier0', 'c.tier1', 'c.tier2'] as const;
const argb = (hex: string) => `#ff${hex.slice(1)}`;
const sceneEl = (no: number, w: number) => { const d = document.createElement('div'); d.innerHTML = cardScene(no, w); return d.firstElementChild as SVGElement; };
const dateOf = (t: number) => new Date(t).toLocaleDateString(lang() === 'ar' ? 'ar' : undefined, { day: 'numeric', month: 'short', year: 'numeric' });

export async function mount(root: HTMLElement): Promise<() => void> {
  const map = await courseMap(CARD_COURSE);
  const units: Unit[] = map.levels.flatMap((l) => l.units);
  const titles = new Map<number, string>();
  // the cards new on this visit keep their mark until the album is left
  const fresh = new Set(cardStates(units).filter((s) => s.fresh).map((s) => s.no));
  root.append(tabBar('learn'));

  const scr = surface('hadith-album', root, async (tp: Taps, L: Look) => {
    const all = cardStates(units);
    await Promise.all(units.filter((u) => all.some((s) => s.earned && s.u === u.id)).map(async (u) => {
      const hs = await hadithUnit(CARD_COURSE, u).catch(() => null);
      hs?.forEach((x, i) => titles.set((u.p ?? 0) + i, x.ti));
    }));
    const n = all.filter((s) => s.earned).length;
    const W = innerWidth - 32, gap = 10, cols = 3, cw = Math.floor((W - gap * (cols - 1)) / cols), ph = Math.round(cw * 312 / 300);
    const slot = async (s: CardState): Promise<N> => {
      if (!s.earned) return colN({ w: cw, h: ph + 46, r: 14, bd: [2, L.line], jc: 'c', al: 'c', label: ct('c.cardHadith', { n: s.no }) }, tx(String(s.no), 22, L.muted, { wt: 900 }));
      const title = cardAction(s.no, titles.get(s.no) ?? ct('c.cardHadith', { n: s.no }));
      const k = await drawn(`hcard:${s.no}:${cw}`, () => sceneEl(s.no, cw), cw, ph);
      const [rim, rim2] = TIER_RIM[s.tier];
      return colN({ w: cw, r: 14, bg: L.card, bd: [3, argb(rim)], edge: [3, argb(rim2)], op: s.faded ? 0.55 : 1, tap: tp.on(() => { haptic(6); openCard(s, title); }), label: title },
        img(k, cw - 6, ph - 6, { r: 11 }),
        colN({ p: [6, 8, 8, 8], gap: 2 }, tx(title, 12, L.text, { wt: 900, ln: 2 }),
          row({ al: 'c' }, tx(`#${s.no}`, 11, L.muted, { wt: 800, grow: 1 }), fresh.has(s.no) ? tx(ct('c.cardNew'), 11, argb(rim2), { wt: 900 }) : null)));
    };
    const slots = await Promise.all(all.map(slot));
    const rows: N[] = [];
    for (let i = 0; i < slots.length; i += cols) rows.push(row({ gap }, ...slots.slice(i, i + cols)));
    cardsSeen([...fresh]);
    const top = row({ p: [safe().t + 10, 16, 10, 16], gap: 8, al: 'c' },
      iconBtn(await iconArt('back', 22, L.text), tp.on(() => { haptic(6); history.length > 1 ? history.back() : (location.hash = '#/learn'); }), lt('learn.backToPath')),
      tx(ct('c.cards'), 22, L.text, { wt: 900, grow: 1, ln: 1 }));
    const sum = colN({ p: [14, 16, 14, 16], r: 18, bg: L.card, bd: [2, L.line], gap: 6 },
      tx(ct('c.cardsOf', { n, of: TOTAL }), 18, L.text, { wt: 900 }),
      tx(ct(n ? 'c.cardsSub' : 'c.cardsEmpty'), 13, L.muted, { wt: 700 }),
      row({ h: 10, r: 5, bg: L.soft }, n ? row({ w: Math.max(10, Math.round((W - 32) * n / TOTAL)), h: 10, r: 5, bg: argb(TIER_RIM[0][0]) }) : null));
    return { top, body: colN({ p: [6, 16, 120, 16], gap }, sum, ...rows), bg: L.bg, dockB: 64 + safe().b };
  }, ['cards-changed', 'sync-arrived', 'theme-changed']);

  function openCard(s: CardState, title: string) {
    let back = false;
    const u = units.find((x) => x.id === s.u);
    const sh = nativeSheet(async (tp) => {
      const L = (await import('./base')).look();
      const [rim, rim2] = TIER_RIM[s.tier];
      const turn = tp.on(() => { haptic(4); back = !back; void sh.update(); });
      const W = Math.min(320, innerWidth - 48), ph = Math.round(W * 312 / 300);
      if (!back) {
        const k = await drawn(`hcard:${s.no}:${W}`, () => sceneEl(s.no, W), W, ph);
        return colN({ al: 'c', gap: 10, p: [6, 0, 10, 0] },
          colN({ w: W, r: 20, bg: '#fffffaf2', bd: [4, argb(rim)], edge: [4, argb(rim2)], tap: turn, label: ct('c.cardFlip'), ...(s.glow ? { sh: [0, Math.round(8 + 16 * s.glow), `#${Math.round(0x55 + 0x60 * s.glow).toString(16)}ffc800`] as [number, number, string] } : {}) },
            img(k, W - 8, ph - 8, { r: 16 }),
            colN({ p: [12, 14, 14, 14], gap: 8 }, tx(title, 22, '#ff2b2140', { wt: 900 }),
              row({}, tx(units[0]?.t ?? '', 12, '#ff8a7f9f', { wt: 800, grow: 1, ln: 1 }), tx(s.faded ? ct('c.cardFaded') : ct(TIER[s.tier]), 12, '#ff8a7f9f', { wt: 800 })))),
          tx(ct('c.cardFlip'), 13, L.muted, { wt: 700, ta: 'c' }));
      }
      const hs = u ? await hadithUnit(CARD_COURSE, u).catch(() => null) : null;
      const hd = hs?.[s.i ?? 0], kl = hd ? keyLine(s.no, hd, lang()) : null;
      return colN({ al: 'c', gap: 10, p: [6, 0, 10, 0] },
        colN({ w: W, minH: ph + 90, r: 20, bg: '#ff1d1840', bd: [4, argb(rim)], edge: [4, argb(rim2)], p: [18, 16, 16, 16], gap: 10, tap: turn, label: ct('c.cardFlip') },
          tx(ct('c.cardKey', { n: s.no }), 12, '#fff0c27a', { wt: 900 }),
          kl ? tx(`«${kl.ar}»`, 22, '#fffff3d6', { wt: 400, ta: 'c', f: 'a', lh: 40 }) : null,
          kl?.tr ? tx(`“${kl.tr}”`, 15, '#ffe9e4ff', { wt: 700, ta: 'c' }) : null,
          colN({ gap: 3, p: [10, 0, 0, 0] },
            hd ? tx(`${hd.s} · ${hd.g ?? ct('c.cardSahih')}`, 12, '#ffffffff', { wt: 800 }) : null,
            tx(ct('c.cardFrom', { n: s.no }), 12, '#ffb9b3d8', { wt: 700 }),
            row({}, tx(ct('c.cardEarned', { d: dateOf(s.at!) }), 12, '#fff0c27a', { wt: 800, grow: 1 }), tx(ct(TIER[s.tier]), 12, '#fff0c27a', { wt: 800 }))),
          // the hadith's map, as drawn in its Meaning lesson; and "Lived" once "I did it" was said
          ...(() => { const mm = hasMethod(s.no) ? methodOf(s.no, lang()) : null; return mm ? [colN({ gap: 4, p: [10, 0, 0, 0] },
            tx(mm.m.map.title, 13, '#fff0c27a', { wt: 900, ta: 'c' }),
            ...mm.m.map.parts.flatMap((w, n) => [n ? tx('↓', 12, '#ffffc800', { wt: 900, ta: 'c' }) : null, row({ p: [6, 10, 6, 10], r: 10, bd: [1, '#88ffc800'], jc: 'c' }, tx(w, 13, '#ffe9e4ff', { wt: 700, ta: 'c' }))]))] : []; })(),
          s.lived ? row({ fit: true, self: 'c', p: [4, 12, 4, 12], r: 99, bg: '#3358cc02' }, tx(ct('c.mlived'), 13, '#ffb8f28c', { wt: 900 })) : null),
        tx(ct('c.cardFlip'), 13, L.muted, { wt: 700, ta: 'c' }));
    });
    return sh;
  }

  void scr.paint();
  return () => scr.gone();
}
