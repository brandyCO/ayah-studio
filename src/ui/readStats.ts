// The Read drop-down's strip (Marwan 2026-12-05, replacing Today's ayah and My ayah there): the streak, the Light to
// spend and the Learn lamps left, as on Learn's top bar. One model for both: the page's bar draws it here
// (`statsEl`), the phone's bar from the same numbers (src/native/readerBars.ts).
import './lightChip.css';
import './readStats.css';
import { streak } from '../data/journey';
import { wallet } from '../data/garden';
import { LAMPS, lamps } from '../data/learnLamps';
import { flame, flameTier, type FlameTier } from './flame';
import { star } from './lightChip';
import { lampArt } from './learnLamps';
import { h } from './dom';
import { t } from '../i18n';
import '../i18n/late'; // the English strings outside the first page

export interface ReadStats { days: number; tier: FlameTier; light: number; lamps: number; max: number }
export function readStats(): ReadStats {
  const s = streak();
  return { days: s.days, tier: flameTier(s.days, s.litToday), light: wallet(), lamps: lamps().n, max: LAMPS };
}
export const openStreak = () => { location.hash = '#/me/streak'; };
export const openLight = () => void import('./shop').then((m) => m.openShop());
export const openLamps = () => void import('./learnLamps').then((m) => m.lampSheet());

/** The pictures, shared with the phone's bar (drawn into images there). */
export const flameArt = (tier: FlameTier, size: number) => flame(tier, size, true);
export function starArt(size: number) { const e = star(); e.style.width = e.style.height = `${size}px`; return e; }
export function lampPic(size: number, lit: boolean) {
  const e = lampArt(size); e.classList.add('lamp-art');
  const b = document.createElement('span'); b.className = `mb-lamp${lit ? '' : ' none'}`; b.append(e); return b;
}

export function statsEl(close: () => void): HTMLElement {
  const st = readStats();
  const pill = (label: string, go: () => void, pic: Element, n: string, cls: string) =>
    h('button', { class: `mb-stat ${cls}`, type: 'button', 'aria-label': label, onclick: () => { close(); go(); } }, pic, h('span', {}, n));
  return h('div', { class: 'mb-stats' },
    pill(t('read.streak', { n: st.days }), openStreak, flameArt(st.tier, 24), String(st.days), 'mb-streak'),
    pill(t('read.light', { n: st.light }), openLight, starArt(22), st.light.toLocaleString(), 'mb-light'),
    pill(t('read.lamps', { n: st.lamps, max: st.max }), openLamps, lampPic(20, st.lamps > 0), `${st.lamps}/${st.max}`, st.lamps ? 'mb-lamps' : 'mb-lamps none'));
}
