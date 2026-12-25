// The first screen on the phone (ui/firstScreen.ts is the web's): built here from its own few facts (the language, whether
// sign-in is offered, which step), drawn by the kit; the user's character stands in the marker on the Stage. The open
// <dialog> stays as the page's host (covers the page, back, the router's keep) and holds nothing to see.
import { cssBox, cssText } from '../tokens';
import '../../ui/firstScreen.css';
import { colN, row, safe, type N } from '../nativeUi';
import { nativeSheet } from '../kit';
import { drawn, img, svgArt, surface, tx, type Taps } from './base';
import { appleSignInAvailable, googleSignInAvailable, signInAvailable, type SignInWith } from '../../cloud/auth';
import { TERMS_LIVE } from '../../cloud/config';
import { fe } from '../../i18n/front';
import { lang, setLang, t } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { LANGS } from '../../i18n/langs';
import { WORD_PATH, WORD_VIEW } from '../../ui/wordmark';
import { DEFAULT, encode, normalize } from '../../ui/figure';
import { appleLogo } from '../../ui/appleLogo';
import { icon } from '../../ui/icons';
import { haptic } from '../../ui/dom';

const WHITE = '#ffffffff';
// The look, read from the web's own rules (firstScreen.css: dialog.fs1, .fs1-*), never typed here (docs/native.md).
const FS = ['dialog:fs1'], FT = [...FS, 'fs1-foot'];
const violet = () => cssBox('dialog:fs1').bg ?? '#ff5b3fbf';
/** The web's sky (a radial gradient the kit cannot draw) as a picture. */
const skyPic = (W: number, H: number) => drawn(`fs1-sky:${W}x${H}`, () => {
  const e = document.createElement('div'); e.className = 'fs1-sky';
  e.style.cssText = `position:static;opacity:1;transition:none;width:${W}px;height:${H}px`; return e;
}, W, H);
/** A .fs1-btn of the given kind, as the kit row's look. */
const fsBtn = (kind: string) => ({ b: cssBox(`button:fs1-btn ${kind}`, FT), t: cssText(`button:fs1-btn ${kind}`, FT) });

const white = <E extends Element>(e: E) => { (e as unknown as HTMLElement).style.color = '#fff'; return e as unknown as HTMLElement; };

export interface FirstActs { start(): void; signIn(how: SignInWith): Promise<void>; hero(): HTMLElement; googleG(): HTMLElement }

export function mountFirst(d: HTMLDialogElement, acts: FirstActs): () => void {
  let step: 'home' | 'sign' = 'home', busy = false, leaving = false, launched = false;
  // The launch's character fades out over the first screen: this one stands up only once it has gone.
  void import('../../ui/opening').then((m) => m.openingGone).then(() => { launched = true; scr.paint(); });
  const code = encode(normalize({ ...DEFAULT, face: 0 }));
  const cur = LANGS.find((l) => l.id === lang());
  const scr = surface('first-screen', d, async (tp: Taps) => {
    const H = innerHeight, sf = safe();
    const hs = Math.min(innerWidth * 0.8, 360, H * 0.4), box = Math.round(hs * 1.36), pad = (box - hs) / 2;
    const ww = Math.min(innerWidth * 0.62, 270), wh = ww * 98 / 560;
    const skyK = await skyPic(innerWidth, H), dotC = cssBox('i:', [...FS, 'fs1-sky']).bg ?? WHITE;
    const [heroK, wordK, globeK, downK] = await Promise.all([
      drawn(`fs1-hero:${Math.round(hs)}`, () => {
        const w = document.createElement('div');
        w.style.cssText = `width:${box}px;height:${box}px;display:grid;place-items:center`;
        const hero = acts.hero(); hero.style.setProperty('--hs', `${hs}px`); hero.style.margin = '0';
        w.append(hero); return w;
      }, box, box),
      svgArt('fs1-word', `<path d="${WORD_PATH}" fill="currentColor"/>`, ww, wh, WHITE, WORD_VIEW),
      drawn('fs1-globe', () => white(icon('globe', 18)), 18, 18), drawn('fs1-down', () => white(icon('down', 14)), 14, 14)]);
    const btn = (label: string, tap: string, solid: boolean, lead: N | null = null, black = false): N => { const k = fsBtn(solid ? 'fs1-start' : black ? 'fs1-sign apple' : 'fs1-have');
        return row({ ...k.b, w: Math.min(innerWidth - 40, 420), minH: 54, al: 'c', jc: 'c', tap, label, self: 'c' },
          lead, tx(label, k.t.z!, k.t.c ?? WHITE, { wt: k.t.wt, ls: k.t.ls, ta: 'c', ln: 2 })); };
    let foot: N[];
    if (step === 'home') {
      foot = [btn(fe('fw.start'), tp.on(() => {
        haptic(12);
        // One character at a time: the onboarding's own stands up as it slides in, so this one steps off now (the web
        // crossfades two pages; on the phone the Stage is above both screens, so both would show).
        leaving = true; scr.actor('fs1')?.hide(0, 260); acts.start();
      }), true)];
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
        (() => { const l = cssText('button:fs1-link', FT); return tx(t('common.back'), l.z!, l.c ?? WHITE, { wt: l.wt }); })()));
      // Privacy · Terms of use, small under Back (store rules: both a tap away where people sign in).
      const legal = (page: 'privacy' | 'terms', k: 'acc.privacy' | 'acc.terms') => colN({ p: [6, 4, 6, 4], fit: true, label: t(k),
        tap: tp.on(() => { haptic(6); void import('../../legal').then((m) => m.openLegal(page)); }) }, tx(t(k), 13, '#d9ffffff', { wt: 700 }));
      foot.push(row({ self: 'c', fit: true, gap: 22, al: 'c' }, legal('privacy', 'acc.privacy'), TERMS_LIVE ? legal('terms', 'acc.terms') : null));
    }
    const dots = [[0.12, 0.14, 5], [0.82, 0.1, 3.5], [0.7, 0.3, 2.5], [0.2, 0.4, 3], [0.9, 0.46, 4]].map(([x, y, r]) =>
      colN({ abs: [y * H, null, null, x * innerWidth], w: r, h: r, r: r / 2, bg: dotC }));
    const lg = cssBox('button:fs1-lang', [...FS, 'fs1-top']), lgT = cssText('button:fs1-lang', [...FS, 'fs1-top']), tagT = cssText('p:fs1-tag', [...FS, 'fs1-mid']);
    const body = colN({ h: H },
      colN({ abs: [0, 0, 0, 0] }, img(skyK, innerWidth, H)),
      ...dots,
      row({ p: [sf.t + 12, 16, 0, 16], jc: 'e' },
        row({ ...lg, minH: 40, al: 'c', fit: true, label: fe('fw.lang'), tap: tp.on(() => { haptic(8); pickLanguage(); }) },
          img(globeK, 18), tx(cur?.name ?? 'English', lgT.z!, lgT.c ?? WHITE, { wt: lgT.wt, rtl: cur?.dir === 'rtl' }), img(downK, 14))),
      colN({ grow: 1, al: 'c', jc: 'c' },
        colN({ w: box, h: box },
          img(heroK, box, box),
          leaving || !launched ? null : tp.actor('fs1', code, hs * 0.72, hs * 0.72 * 262 / 200, { abs: [null, null, pad - hs * 0.16, pad + hs * 0.14] }))),
      colN({ p: [34, 24, 0, 24], al: 'c', gap: 10 },
        img(wordK, ww, wh),
        tx(step === 'home' ? fe('fw.tagline') : fe('fw.signText'), tagT.z!, tagT.c ?? WHITE, { wt: tagT.wt, ta: 'c', lh: tagT.lh })),
      colN({ p: [22, 20, 22 + sf.b, 20], gap: 12, al: 'c' }, ...foot));
    return { body, bg: violet() };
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

/** What welcome back shows: nothing yet while the progress is on its way, then the streak and the next unlock. */
export interface WbView { title: string; ready: boolean; streak: number; next?: { title: string; art: () => HTMLElement | SVGElement; key: string }; code: string | null }

/** Welcome back after signing in on this phone (ui/firstScreen.ts welcomeBack keeps the facts): the user's own character
 *  greets with the salam on the violet sky, their streak and the next thing to unlock rise in, one button goes on. */
export function mountWelcomeBack(d: HTMLDialogElement, view: () => WbView, go: () => void) {
  let greeted = false;
  const scr = surface('welcome-back', d, async (tp: Taps) => {
    const v = view();
    const H = innerHeight, W = innerWidth, sf = safe();
    const hs = Math.min(W * 0.7, 300, H * 0.36), box = Math.round(hs * 1.36), pad = (box - hs) / 2;
    const code = v.code ?? encode(normalize({ ...DEFAULT, face: 0 }));
    const [heroK, flameK, nextK] = await Promise.all([
      drawn(`fs1-hero:${Math.round(hs)}`, () => {
        const w = document.createElement('div');
        w.style.cssText = `width:${box}px;height:${box}px;display:grid;place-items:center`;
        const hero = heroOf(); hero.style.setProperty('--hs', `${hs}px`); hero.style.margin = '0';
        w.append(hero); return w;
      }, box, box),
      v.ready && v.streak > 0 ? import('../../ui/flame').then(({ flame }) => drawn(`wb-flame:${v.streak >= 7 ? 2 : 1}`, () => flame(v.streak >= 7 ? 2 : 1, 44), 44, 44)) : Promise.resolve(''),
      v.ready && v.next ? drawn(`wb-next:${v.next.key}`, v.next.art, 44, 44) : Promise.resolve('')]);
    // While their progress comes: the gold loading star turning (by the phone, so a busy page never stops it).
    const starK = v.ready ? '' : await drawn('wb-star:30', loadStar, 30, 30);
    const WI = [...FS, 'fs1-mid', 'fs1-wb-info'], wr = cssBox('fs1-wb-row', WI), wb = cssText('b:', [...WI, 'fs1-wb-row']), ws = cssText('small:', [...WI, 'fs1-wb-row']);
    const wt = cssText('h1:fs1-wb-title', [...FS, 'fs1-mid']), wait = cssText('p:fs1-wb-wait', WI), go1 = fsBtn('fs1-start');
    const rowN = (k: string, lead: string, ...kids: (N | null)[]) => row({ ...wr, al: 'c', w: Math.min(W - 48, 360), self: 'c', k },
      lead ? img(lead, 44) : null, colN({ grow: 1, gap: 2 }, ...kids));
    const info: N[] = !v.ready
      ? [row({ gap: 10, al: 'c', jc: 'c' }, starK ? row({ w: 30, h: 30, anim: 'star' }, img(starK, 30)) : null,
          tx(fe('fw.bringing'), wait.z!, wait.c ?? WHITE, { wt: wait.wt, ta: 'c' }))]
      : [v.streak > 0 ? rowN('st', flameK, tx(fe('fw.streak', { n: v.streak }), wb.z!, wb.c ?? WHITE, { wt: wb.wt })) : null,
        v.next ? rowN('nx', nextK, tx(fe('fw.next').toUpperCase(), ws.z!, ws.c ?? WHITE, { wt: ws.wt, ls: ws.ls }), tx(v.next.title, wb.z!, wb.c ?? WHITE, { wt: wb.wt })) : null].filter(Boolean) as N[];
    const body = colN({ h: H, jc: 'b' },
      colN({ al: 'c', jc: 'c', p: [sf.t + 40, 0, 0, 0] },
        // Their own character comes once their progress is here (a stranger's would only swap away); the marker breathes meanwhile.
        colN({ w: box, h: box, ...(v.ready ? {} : { anim: 'pulse' as const }) },
          img(heroK, box, box),
          v.ready ? tp.actor('wb', code, hs * 0.72, hs * 0.72 * 262 / 200, { abs: [null, null, pad - hs * 0.16, pad + hs * 0.14] }) : null)),
      colN({ p: [10, 24, 0, 24], gap: 12, al: 'c' }, tx(v.title, wt.z!, wt.c ?? WHITE, { wt: wt.wt, ta: 'c', lh: wt.lh }), ...info),
      colN({ p: [26, 20, 22 + sf.b, 20], al: 'c' },
        // Locked (dimmed) until their progress is here, then it pops ready.
        row({ ...go1.b, w: Math.min(W - 40, 420), minH: 54, jc: 'c', al: 'c', label: fe('why.go'),
          ...(v.ready ? { tap: tp.on(() => { haptic(12); go(); }), anim: 'pop' as const, k: 'wb-go' } : { op: 0.45 }) },
          tx(fe('why.go'), go1.t.z!, go1.t.c ?? WHITE, { wt: go1.t.wt, ls: go1.t.ls, ta: 'c' }))));
    if (v.ready && !greeted) { greeted = true; setTimeout(() => scr.actor('wb')?.salam?.(), 500); }
    return { body: colN({ h: H }, colN({ abs: [0, 0, 0, 0] }, img(await skyPic(W, H), W, H)), body), bg: violet(), glide: 300 };
  }, []);
  return { paint: () => scr.paint(), gone: () => scr.gone() };
}
/** The gold loading star (styles.css .spinner), drawn once and turned by the phone. */
const loadStar = () => new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="30" height="30"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe680"/><stop offset=".55" stop-color="#ffc22e"/><stop offset="1" stop-color="#ff9f1a"/></linearGradient></defs><path fill="url(#g)" d="M12 1.5c.9 5 2.6 7.6 9.5 10.5-6.9 2.9-8.6 5.5-9.5 10.5-.9-5-2.6-7.6-9.5-10.5C9.4 9.1 11.1 6.5 12 1.5z"/></svg>', 'image/svg+xml').documentElement as unknown as SVGElement;
let heroOf: () => HTMLElement = () => document.createElement('span');
/** The marker behind the character (ui/firstScreen.ts hero()), handed over once. */
export const setHero = (f: () => HTMLElement) => { heroOf = f; };
