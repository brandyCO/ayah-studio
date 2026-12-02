// The first screen on the phone (ui/firstScreen.ts is the web's): built here from its own few facts (the language, whether
// sign-in is offered, which step), drawn by the kit; the user's character stands in the marker on the Stage. The open
// <dialog> stays as the page's host (covers the page, back, the router's keep) and holds nothing to see.
import { colN, row, safe, type N } from '../nativeUi';
import { nativeSheet } from '../kit';
import { drawn, img, svgArt, surface, tx, type Taps } from './base';
import { appleSignInAvailable, googleSignInAvailable, signInAvailable, type SignInWith } from '../../cloud/auth';
import { fe } from '../../i18n/front';
import { lang, setLang, t } from '../../i18n';
import { LANGS } from '../../i18n/langs';
import { WORD_PATH, WORD_VIEW } from '../../ui/wordmark';
import { DEFAULT, encode, normalize } from '../../ui/figure';
import { appleLogo } from '../../ui/appleLogo';
import { icon } from '../../ui/icons';
import { haptic } from '../../ui/dom';

const WHITE = '#ffffffff', VIOLET = '#ff5b3fbf', INK = '#ff4b30b0';
const SKY: [number, string][] = [[0, '#ff4a2fa8'], [0.38, '#ff7a5ce0'], [1, '#ff4a2fa8']];

const white = <E extends Element>(e: E) => { (e as unknown as HTMLElement).style.color = '#fff'; return e as unknown as HTMLElement; };

export interface FirstActs { start(): void; signIn(how: SignInWith): Promise<void>; hero(): HTMLElement; googleG(): HTMLElement }

export function mountFirst(d: HTMLDialogElement, acts: FirstActs): () => void {
  let step: 'home' | 'sign' = 'home', busy = false;
  const code = encode(normalize({ ...DEFAULT, face: 0 }));
  const cur = LANGS.find((l) => l.id === lang());
  const scr = surface('first-screen', d, async (tp: Taps) => {
    const H = innerHeight, sf = safe();
    const hs = Math.min(innerWidth * 0.8, 360, H * 0.4), box = Math.round(hs * 1.36), pad = (box - hs) / 2;
    const ww = Math.min(innerWidth * 0.62, 270), wh = ww * 98 / 560;
    const [heroK, wordK, globeK, downK] = await Promise.all([
      drawn(`fs1-hero:${Math.round(hs)}`, () => {
        const w = document.createElement('div');
        w.style.cssText = `width:${box}px;height:${box}px;display:grid;place-items:center`;
        const hero = acts.hero(); hero.style.setProperty('--hs', `${hs}px`); hero.style.margin = '0';
        w.append(hero); return w;
      }, box, box),
      svgArt('fs1-word', `<path d="${WORD_PATH}" fill="currentColor"/>`, ww, wh, WHITE, WORD_VIEW),
      drawn('fs1-globe', () => white(icon('globe', 18)), 18, 18), drawn('fs1-down', () => white(icon('down', 14)), 14, 14)]);
    const btn = (label: string, tap: string, solid: boolean, lead: N | null = null, black = false): N =>
      row({ w: Math.min(innerWidth - 40, 420), minH: 54, p: [14, 18, 14, 18], r: 16, al: 'c', jc: 'c', gap: 10, tap, label, self: 'c',
        bg: black ? '#ff000000' : solid ? WHITE : '#00000000', bd: solid || black ? undefined : [2, '#80ffffff'],
        edge: [5, solid ? '#ffd6cdf7' : '#29000000'] },
      lead, tx(label, 17, solid ? INK : WHITE, { wt: 900, ta: 'c', ln: 2 }));
    let foot: N[];
    if (step === 'home') {
      foot = [btn(fe('fw.start'), tp.on(() => { haptic(12); acts.start(); }), true)];
      if (signInAvailable()) foot.push(btn(fe('fw.have'), tp.on(() => { haptic(10); step = 'sign'; scr.paint(); }), false));
    } else {
      const sign = (how: SignInWith) => tp.on(() => {
        if (busy) return;
        busy = true; haptic(10);
        void acts.signIn(how).finally(() => { busy = false; });
      });
      const [aK, gK] = await Promise.all([
        appleSignInAvailable() ? drawn('fs1-apple', () => { const s = appleLogo(); s.style.cssText = 'width:18px;height:18px;fill:#fff;color:#fff'; return s; }, 18, 18) : '',
        googleSignInAvailable() ? drawn('fs1-g', acts.googleG, 28, 28) : '']);
      foot = [];
      if (aK) foot.push(btn(t('acc.apple'), sign('apple'), false, img(aK, 18), true));
      if (gK) foot.push(btn(t('acc.google'), sign('google'), false, img(gK, 28)));
      foot.push(colN({ p: [10, 10, 10, 10], tap: tp.on(() => { haptic(8); step = 'home'; scr.paint(); }), label: t('common.back'), self: 'c', fit: true },
        tx(t('common.back'), 15, '#d9ffffff', { wt: 800 })));
    }
    const dots = [[0.12, 0.14, 5], [0.82, 0.1, 3.5], [0.7, 0.3, 2.5], [0.2, 0.4, 3], [0.9, 0.46, 4]].map(([x, y, r]) =>
      colN({ abs: [y * H, null, null, x * innerWidth], w: r, h: r, r: r / 2, bg: '#8cffffff' }));
    const body = colN({ h: H },
      ...dots,
      row({ p: [sf.t + 12, 16, 0, 16], jc: 'e' },
        row({ gap: 6, p: [10, 12, 10, 12], r: 99, al: 'c', bg: '#29ffffff', fit: true, label: fe('fw.lang'), tap: tp.on(() => { haptic(8); pickLanguage(); }) },
          img(globeK, 18), tx(cur?.name ?? 'English', 14, WHITE, { wt: 800, rtl: cur?.dir === 'rtl' }), img(downK, 14))),
      colN({ grow: 1, al: 'c', jc: 'c' },
        colN({ w: box, h: box },
          img(heroK, box, box),
          tp.actor('fs1', code, hs * 0.72, hs * 0.72 * 262 / 200, { abs: [null, null, pad - hs * 0.16, pad + hs * 0.14] }))),
      colN({ p: [34, 24, 0, 24], al: 'c', gap: 10 },
        img(wordK, ww, wh),
        tx(step === 'home' ? fe('fw.tagline') : fe('fw.signText'), 17, '#dbffffff', { wt: 700, ta: 'c', lh: 24 })),
      colN({ p: [22, 20, 22 + sf.b, 20], gap: 12, al: 'c' }, ...foot));
    return { body, bg: VIOLET, sky: SKY };
  }, ['language-changed']);
  void scr.paint();

  function pickLanguage() {
    const now = lang();
    const list = [...LANGS].sort((x, y) => Number(y.id === now) - Number(x.id === now));
    nativeSheet((tp, L, close) => colN({ gap: 4 },
      colN({ p: [0, 4, 6, 4] }, tx(fe('fw.lang'), 20, L.text, { wt: 900 })),
      ...list.map((l) => row({ p: [12, 14, 12, 14], r: 14, gap: 10, al: 'c', bg: l.id === now ? L.soft : '#00000000',
        tap: tp.on(() => { haptic(8); if (l.id === now) close(); else setLang(l.id); }), label: l.name },
      colN({ grow: 1, gap: 2 }, tx(l.name, 16, L.text, { wt: 800, rtl: l.dir === 'rtl' }), l.id === 'en' ? null : tx(l.en, 12.5, L.muted)),
      l.id === now ? tx('✓', 16, L.accent, { wt: 900 }) : null))));
  }
  return () => scr.gone();
}
