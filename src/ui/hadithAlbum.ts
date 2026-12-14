// The hadith card album (#/learn/cards; data/hadithCards.ts): the Forty's 42 slots in order, a card won shows its
// scene and action, a slot still to win shows its outline and number. A tap turns a card large; a tap on it flips it
// to its key line, source and the day it was won. The phone lays the same out natively (native/screens/hadithAlbum.ts).
import './learnPath.css';
import './course.css';
import { courseMap, hadithUnit, type Unit } from '../data/courses';
import { CARD_COURSE, TOTAL, cardStates, cardsSeen, keyLine, type CardState } from '../data/hadithCards';
import { ct } from '../i18n/course';
import { lang, t } from '../i18n';
import { lt } from '../i18n/learn';
import { cardScene, hasScene, TIER_RIM } from './hadithCardArt';
import { h, haptic } from './dom';
import { icon } from './icons';
import { backTarget } from '../backButton';

const TIER = ['c.tier0', 'c.tier1', 'c.tier2'] as const;
export const cardAction = (no: number, title: string) => hasScene(no) ? ct(`c.card.${no}` as 'c.card.1') : title;
const dateOf = (t: number) => new Date(t).toLocaleDateString(lang() === 'ar' ? 'ar' : undefined, { day: 'numeric', month: 'short', year: 'numeric' });

export async function showHadithAlbum(root: HTMLElement): Promise<() => void> {
  const { coursesNative } = await import('../native/courseUi');
  if (coursesNative()) return (await import('../native/screens/hadithAlbum')).mount(root);
  root.classList.add('learn', 'lp', 'cp', 'hc-screen');
  const map = await courseMap(CARD_COURSE);
  const units: Unit[] = map.levels.flatMap((l) => l.units);
  const titles = new Map<number, string>();
  // the cards new on this visit keep their mark until the album is left
  const fresh = new Set(cardStates(units).filter((s) => s.fresh).map((s) => s.no));
  const paint = async () => {
    const all = cardStates(units);
    // the titles of the units whose cards are won (their files are on the phone since the lessons)
    await Promise.all(units.filter((u) => all.some((s) => s.earned && s.u === u.id)).map(async (u) => {
      const hs = await hadithUnit(CARD_COURSE, u).catch(() => null);
      hs?.forEach((x, i) => titles.set((u.p ?? 0) + i, x.ti));
    }));
    const n = all.filter((s) => s.earned).length;
    const slots = all.map((s) => slot(s));
    root.replaceChildren(
      h('header', { class: 'lp-top' },
        h('a', { class: 'icon-btn back-btn', href: backTarget() ?? '#/learn', 'aria-label': lt('learn.backToPath') }, icon('back', 22)),
        h('h1', { class: 'lp-title' }, ct('c.cards'))),
      h('main', { class: 'cp-screen-body' },
        h('div', { class: 'hc-sum' }, h('b', {}, ct('c.cardsOf', { n, of: TOTAL })), h('p', { class: 'muted small' }, ct(n ? 'c.cardsSub' : 'c.cardsEmpty')),
          h('div', { class: 'hc-bar' }, h('i', { style: `width:${Math.round(n / TOTAL * 100)}%` }))),
        h('div', { class: 'hc-grid' }, ...slots)));
    cardsSeen([...fresh]);
  };
  const slot = (s: CardState): HTMLElement => {
    if (!s.earned) return h('div', { class: 'hc-slot', 'aria-label': ct('c.cardHadith', { n: s.no }) }, h('span', {}, String(s.no)));
    const title = cardAction(s.no, titles.get(s.no) ?? ct('c.cardHadith', { n: s.no }));
    const el = h('button', { class: `hc-mini t${s.tier}${s.faded ? ' faded' : ''}${s.shine ? ' shine' : ''}`, type: 'button', style: rim(s),
      onclick: () => { haptic(); void openCard(s, title); } },
    h('span', { class: 'hc-pic', innerHTML: cardScene(s.no, 200) }), h('span', { class: 'hc-act' }, title), h('span', { class: 'hc-no' }, `#${s.no}`),
    fresh.has(s.no) ? h('span', { class: 'hc-new' }, ct('c.cardNew')) : null);
    return el;
  };
  const rim = (s: CardState) => `--rim:${TIER_RIM[s.tier][0]};--rim2:${TIER_RIM[s.tier][1]}`;

  async function openCard(s: CardState, title: string) {
    const u = units.find((x) => x.id === s.u);
    const hs = u ? await hadithUnit(CARD_COURSE, u).catch(() => null) : null;
    const hd = hs?.[s.i ?? 0];
    const k = hd ? keyLine(s.no, hd, lang()) : null;
    const front = h('div', { class: 'hc-face hc-front' },
      h('div', { class: 'hc-scene', innerHTML: cardScene(s.no, 300) }),
      h('span', { class: 'hc-pill' }, ct('c.cardOf', { n: s.no, of: TOTAL })), h('span', { class: `hc-tier t${s.tier}`, title: ct(TIER[s.tier]) }),
      h('div', { class: 'hc-band' }, h('div', { class: 'hc-big' }, title),
        h('div', { class: 'hc-meta' }, h('span', {}, units[0]?.t ?? ''), h('span', {}, s.faded ? ct('c.cardFaded') : ct(TIER[s.tier])))));
    const back = h('div', { class: 'hc-face hc-back' },
      h('div', { class: 'hc-k' }, ct('c.cardKey', { n: s.no })),
      k ? h('div', { class: 'hc-ar', lang: 'ar', dir: 'rtl' }, `«${k.ar}»`) : null,
      k?.tr ? h('div', { class: 'hc-tr' }, `“${k.tr}”`) : null,
      h('div', { class: 'hc-src' }, hd ? h('b', {}, hd.s) : null, ` · ${hd?.g ?? ct('c.cardSahih')}`, h('br'), ct('c.cardFrom', { n: s.no }),
        h('div', { class: 'hc-earned' }, h('span', {}, ct('c.cardEarned', { d: dateOf(s.at!) })), h('span', {}, ct(TIER[s.tier])))));
    const card = h('div', { class: `hc-card t${s.tier}${s.shine ? ' shine' : ''}${s.faded ? ' faded' : ''}`, style: rim(s), role: 'button', tabindex: '0', 'aria-label': ct('c.cardFlip') }, front, back);
    const flip = () => { haptic(4); card.classList.toggle('flipped'); };
    card.onclick = flip; card.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } };
    const d = h('dialog', { class: 'hc-open' }, card, h('p', { class: 'hc-hint' }, ct('c.cardFlip')),
      h('button', { class: 'icon-btn hc-x', type: 'button', 'aria-label': t('common.close'), onclick: () => d.close() }, icon('close', 22))) as HTMLDialogElement;
    d.onclose = () => d.remove();
    d.onclick = (e) => { if (e.target === d) d.close(); };
    document.body.append(d); d.showModal();
  }

  await paint();
  const on = () => void paint();
  addEventListener('cards-changed', on); addEventListener('sync-arrived', on);
  return () => { removeEventListener('cards-changed', on); removeEventListener('sync-arrived', on); };
}
