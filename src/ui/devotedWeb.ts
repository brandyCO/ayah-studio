// #/me/devoted on the web and the PWA (the phones lay it out natively: native/screens/devoted.ts). The stores' rules let
// only the apps sell Devoted, so the web shows what it is, what is always free, and what this account has.
import { h } from './dom';
import { dvt, type DevotedKey } from '../i18n/devoted';
import { locale } from '../i18n';
import { devoted, FREE_VOICE_CHECKS } from '../data/devoted';
import { devotedCrest } from './devotedCrest';
import { DEVOTED_SETS } from './figure';
import { devotedFig, devotedLookEl } from './devotedLook';
import { hijriDate } from '../data/hijri';
import { rt, type RankKey } from '../i18n/ranks';

/** The hero's art: the crest and the user's character in this month's Devoted set (shown, never saved). */
function heroArt(): { art: HTMLElement; line: string; month: number } {
  const month = hijriDate(new Date())?.month ?? 0, set = DEVOTED_SETS[month];
  const art = h('div', { style: 'display:flex;align-items:center;justify-content:center;gap:4px' });
  art.innerHTML = `<svg viewBox="0 0 100 100" width="96" height="96" aria-hidden="true">${devotedCrest(true, 'dvweb')}</svg>`;
  art.append(devotedLookEl(devotedFig(month), 160, 176));
  return { art, month, line: set ? set.map((x) => rt(`fb.${x.replace(':', '.')}` as RankKey)).join(' · ') : '' };
}

const PERKS: [DevotedKey, DevotedKey][] = [['dv.pVoice', 'dv.pVoiceSub'], ['dv.pLamps', 'dv.pLampsSub'], ['dv.pPicture', 'dv.pPictureSub'],
  ['dv.pStreak', 'dv.pStreakSub'], ['dv.pLook', 'dv.pLookSub'], ['dv.pCharacter', 'dv.pCharacterSub'], ['dv.pHifz', 'dv.pHifzSub'], ['dv.pStudio', 'dv.pStudioSub']];

export function showDevotedWeb(screen: HTMLElement): () => void {
  const paint = () => {
    const d = devoted(), hero = heroArt();
    const date = (ms: number) => new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(ms));
    screen.replaceChildren(
      h('header', { class: 'topbar' }, h('a', { class: 'icon-btn back-btn', href: '#/me', 'aria-label': 'Back' }, '‹'), h('div', { class: 'brand' }, h('h1', {}, dvt('dv.title')))),
      h('main', { class: 'me-page', style: 'padding:16px;display:grid;gap:14px;max-width:560px;margin:0 auto' },
        h('section', { class: 'me-card', style: 'text-align:center;background:linear-gradient(160deg,#4a2a9c,#2a1a5c 60%,#160e33);color:#fff;border:2px solid #ffc83d8c' },
          hero.art,
          h('h2', {}, d.on ? dvt('dv.on') : dvt('dv.head')),
          h('p', {}, d.on ? (d.member ? dvt('dv.through') : d.trial ? dvt('dv.trialEnds', { date: date(d.until) }) : dvt('dv.renews', { date: date(d.until) })) : dvt('dv.sub')),
          hero.line ? h('p', { style: 'margin:8px auto 0;padding:8px 12px;border-radius:14px;background:#ffffff26;border:1px solid #ffc83d73;max-width:420px' },
            h('b', { style: 'color:#ffc83d;font-size:12px' }, `${dvt('dv.monthNow')} · ${dvt(`dv.month.${hero.month}` as DevotedKey)}`), h('br'), hero.line) : ''),
        h('section', { class: 'me-card' }, h('h3', {}, dvt('dv.perks')),
          ...PERKS.map(([a, b]) => h('p', {}, h('b', {}, dvt(a)), h('br'), h('small', {}, dvt(b, { n: FREE_VOICE_CHECKS }))))),
        d.on ? '' : h('p', { class: 'me-card' }, dvt('dv.inApp')),
        h('p', { style: 'opacity:.75;text-align:center' }, dvt('dv.free'))));
  };
  paint();
  window.addEventListener('devoted-changed', paint);
  return () => window.removeEventListener('devoted-changed', paint);
}
