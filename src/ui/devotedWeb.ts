// #/me/devoted on the web and the PWA (the phones lay it out natively: native/screens/devoted.ts). The stores' rules let
// only the apps sell Devoted, so the web shows what it is, what is always free, and what this account has.
import { h } from './dom';
import { dvt, type DevotedKey } from '../i18n/devoted';
import { locale } from '../i18n';
import { devoted, FREE_VOICE_CHECKS } from '../data/devoted';

const PERKS: [DevotedKey, DevotedKey][] = [['dv.pVoice', 'dv.pVoiceSub'], ['dv.pLamps', 'dv.pLampsSub'], ['dv.pPicture', 'dv.pPictureSub'],
  ['dv.pStreak', 'dv.pStreakSub'], ['dv.pLook', 'dv.pLookSub'], ['dv.pCharacter', 'dv.pCharacterSub'], ['dv.pHifz', 'dv.pHifzSub'], ['dv.pStudio', 'dv.pStudioSub']];

export function showDevotedWeb(screen: HTMLElement): () => void {
  const paint = () => {
    const d = devoted();
    const date = (ms: number) => new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(ms));
    screen.replaceChildren(
      h('header', { class: 'topbar' }, h('a', { class: 'icon-btn back-btn', href: '#/me', 'aria-label': 'Back' }, '‹'), h('div', { class: 'brand' }, h('h1', {}, dvt('dv.title')))),
      h('main', { class: 'me-page', style: 'padding:16px;display:grid;gap:14px;max-width:560px;margin:0 auto' },
        h('section', { class: 'me-card', style: 'text-align:center;background:linear-gradient(160deg,#4a2a9c,#1c1240);color:#fff' },
          h('h2', {}, d.on ? dvt('dv.on') : dvt('dv.head')),
          h('p', {}, d.on ? (d.member ? dvt('dv.through') : d.trial ? dvt('dv.trialEnds', { date: date(d.until) }) : dvt('dv.renews', { date: date(d.until) })) : dvt('dv.sub'))),
        h('section', { class: 'me-card' }, h('h3', {}, dvt('dv.perks')),
          ...PERKS.map(([a, b]) => h('p', {}, h('b', {}, dvt(a)), h('br'), h('small', {}, dvt(b, { n: FREE_VOICE_CHECKS }))))),
        d.on ? '' : h('p', { class: 'me-card' }, dvt('dv.inApp')),
        h('p', { style: 'opacity:.75;text-align:center' }, dvt('dv.free'))));
  };
  paint();
  window.addEventListener('devoted-changed', paint);
  return () => window.removeEventListener('devoted-changed', paint);
}
