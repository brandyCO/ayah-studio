// #/me/support on the phone (docs/native.md): Support Monaya, a one-time purchase that keeps Monaya free and without ads for
// everyone (Devoted thread 2026-12-24). Three amounts with the store's own prices, bought again whenever the user likes; it
// unlocks nothing, its one sign is a small heart beside the name on Ranks and the profile (rank_face.sp). Never called
// charity, sadaqah or reward, and never a prize, a streak or a count of how much was given.
import { colN, row, type N } from '../nativeUi';
import { Taps, iconArt, iconBtn, img, meCard, surface, svgArt, tx, type Built, type Look } from './base';
import { dvt } from '../../i18n/devoted';
import { locale, t } from '../../i18n';
import { haptic, toast } from '../../ui/dom';
import { account, signIn } from '../../cloud/auth';
import { canBuy, type Offer } from '../../cloud/billing';
import { buySupport, refreshSupport, supportOffers } from '../../cloud/supportBilling';
import { support } from '../../data/support';
import { isIOS } from '../../native';
import { feel } from '../../haptics';
import { myFigureCode } from '../../ui/actor';
import { DEFAULT, encode, normalize, parse } from '../../ui/figure';

// The heart's colour role: Create's coral, flat with a darker edge (8 Dec rulebook: no gradient buttons).
const CORAL = '#ffff6b4a', CORAL_E = '#ffd8492b', WHITE = '#ffffffff';
const HEART = 'M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 5.3 3.1 1.7-1.9 3.2-3.1 5.3-3.1 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z';
// One heart, two tones and a soft shine, on a pool of warm light (art may carry depth; buttons stay flat).
const heartSvg = (lit: boolean) => `<defs><radialGradient id="g" cx="50%" cy="55%" r="50%"><stop offset="0" stop-color="#ff6b4a" stop-opacity=".28"/><stop offset="1" stop-color="#ff6b4a" stop-opacity="0"/></radialGradient></defs>`
  + `<circle cx="24" cy="25" r="24" fill="url(#g)"/><g transform="translate(6 6) scale(1.5)"><path d="${HEART}" fill="#d8492b" transform="translate(0 1.2)"/>`
  + `<path d="${HEART}" fill="${lit ? '#ff6b4a' : '#ff8a6e'}"/><path d="M6.6 7.2c-1.6.3-2.6 1.8-2.3 3.4" stroke="#fff" stroke-opacity=".7" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>`;
const dayFmt = (ms: number) => new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(ms));

export function mount(root: HTMLElement): () => void {
  let offers: Offer[] | null = null, failed = false, busy = '', thanked = 0;
  const mineCode = myFigureCode(), own = parse(mineCode), code = own && mineCode ? mineCode : encode(normalize(own ?? DEFAULT));
  const load = async () => {
    const [o] = await Promise.all([supportOffers().catch(() => { failed = true; return []; }), refreshSupport().catch(() => { /* offline */ })]);
    offers = o;
    scr.paint();
  };
  // The thank-you: the heart pops beside the user's own character, who puts a hand on the heart, then cheers.
  const thank = () => {
    feel('confirm'); thanked = Date.now(); scr.paint();
    setTimeout(() => scr.actor('sp-me')?.move('grateful'), 120);
    setTimeout(() => scr.actor('sp-me')?.move('cheer'), 1500);
    setTimeout(() => { thanked = 0; scr.paint(); }, 4200);
  };
  // QA (emulator): localStorage supportTest=1 → window.__spThanks() plays the thank-you without a purchase.
  if (import.meta.env.DEV || localStorage.getItem('supportTest') === '1') (window as unknown as { __spThanks?: () => void }).__spThanks = thank;
  const give = (o: Offer) => async () => {
    if (busy) return;
    busy = o.product; haptic(10); scr.paint();
    try {
      const r = await buySupport(o);
      if (r === 'signin') { await signIn().catch(() => { /* cancelled */ }); return; }
      if (r === 'done') thank();
      else if (r === 'pending') toast(dvt('dv.spPending'));
      else if (r === 'failed') toast(dvt('dv.failed'));
    } finally { busy = ''; scr.paint(); }
  };

  const scr = surface('me-support', root, async (tp: Taps, L: Look): Promise<Built> => {
    const s = support(), signedIn = !!account();
    const [backK, heartK, smallK, keepK] = await Promise.all([
      iconArt('back', 24, L.text),
      svgArt('sp-heart:1', heartSvg(true), 96, 96, WHITE, '0 0 48 48'),
      svgArt('sp-heart:s', `<g transform="scale(.75)"><path d="${HEART}" fill="#ffffff"/></g>`, 18, 18, WHITE, '0 0 18 18'),
      iconArt('check', 18, CORAL_E),
    ]);
    const top = row({ p: [10, 12, 8, 12], gap: 6, al: 'c', bg: L.bg },
      iconBtn(backK, tp.on(() => { haptic(6); history.back(); }), t('common.back')),
      tx(dvt('dv.spTitle'), 19, L.text, { wt: 800, grow: 1, ln: 1 }));

    // The user's own character (as in the app today) beside the heart; after a purchase the heart pops and the line thanks them.
    const A = 112, AH = 140, thanks = thanked > 0;
    const stage = row({ k: 'stage', jc: 'c', al: 'e', gap: 4, h: AH },
      colN({ w: A, h: AH }, tp.actor('sp-me', code, A, AH)),
      colN({ w: 104, h: AH, jc: 'c', al: 'c' }, img(heartK, thanks ? 104 : 80, thanks ? 104 : 80, { anim: thanks ? 'pop' : 'bob', k: thanks ? `sp-pop:${thanked}` : 'sp-bob' })));
    const hero = colN({ k: 'hero', gap: 8, p: [14, 8, 6, 8] },
      stage,
      tx(dvt(thanks ? 'dv.spThanks' : 'dv.spHead'), 24, L.text, { wt: 900, ta: 'c', lh: 30, k: thanks ? 'h-thx' : 'h' }),
      tx(thanks ? dvt('dv.spThanksSub') : dvt('dv.spSub'), 15, L.muted, { wt: 400, ta: 'c', lh: 21 }));

    // Already a supporter: the date it began, and the heart others see. No amounts, no totals.
    const mine = s.on ? meCard(L, { k: 'mine', gap: 4 },
      row({ gap: 10, al: 'c' },
        colN({ w: 30, h: 30, r: 15, bg: CORAL, al: 'c', jc: 'c' }, img(smallK, 18, 18)),
        tx(s.since ? dvt('dv.spSince', { date: dayFmt(s.since) }) : dvt('dv.spThanks'), 16, L.text, { wt: 800, grow: 1 })),
      tx(dvt('dv.spMark'), 13, L.muted, { wt: 400, lh: 18 })) : null;

    // The three amounts: one, two and three hearts over the store's own price.
    const tile = (o: Offer, i: number): N => {
      const on = busy === o.product, dim = !!busy && !on;
      return colN({ k: `amt:${o.product}`, grow: 1, minH: 96, r: 18, bg: dim ? `#73${CORAL.slice(3)}` : CORAL, edge: [4, CORAL_E], al: 'c', jc: 'c', gap: 8,
        p: [12, 6, 12, 6], tap: busy ? undefined : tp.on(give(o)), label: `${dvt((['dv.spA1', 'dv.spA2', 'dv.spA3'] as const)[i])} ${o.price}` },
        row({ gap: 3, jc: 'c' }, ...Array.from({ length: i + 1 }, () => img(smallK, 16, 16))),
        tx(dvt((['dv.spA1', 'dv.spA2', 'dv.spA3'] as const)[i]), 13, WHITE, { wt: 800, ta: 'c', ln: 1, op: 0.95 }),
        tx(on ? '…' : o.price, 18, WHITE, { wt: 900, ta: 'c', ln: 1 }));
    };
    let buyPart: N;
    if (!canBuy()) buyPart = tx(dvt('dv.spApp'), 15, L.muted, { wt: 400, ta: 'c', lh: 21 });
    else if (!signedIn) buyPart = row({ k: 'signin', r: 16, minH: 54, bg: CORAL, edge: [4, CORAL_E], jc: 'c', al: 'c', p: [12, 16, 12, 16],
      tap: tp.on(async () => { haptic(8); await signIn().catch(() => { /* cancelled */ }); scr.paint(); }), label: dvt('dv.spSignIn') },
      tx(dvt('dv.spSignIn'), 17, WHITE, { wt: 900, ta: 'c' }));
    else if (offers === null) buyPart = row({ gap: 10 }, ...[0, 1, 2].map((i) => colN({ k: `wait:${i}`, grow: 1, h: 96, r: 18, bg: L.card })));
    else if (!offers.length) buyPart = tx(failed ? dvt('dv.failed') : dvt('dv.spNotYet'), 15, L.muted, { wt: 400, ta: 'c', lh: 21 });
    else buyPart = row({ k: 'amts', gap: 10 }, ...offers.slice(0, 3).map(tile));

    // What the support keeps free: true for everyone today, and it fills the screen with something worth reading.
    const keeps = meCard(L, { k: 'keeps', gap: 10 },
      tx(dvt('dv.spKeeps'), 15, L.text, { wt: 900 }),
      ...(['dv.spK1', 'dv.spK2', 'dv.spK3'] as const).map((k) => row({ gap: 10, al: 'c' },
        colN({ w: 28, h: 28, r: 14, bg: `#24${CORAL.slice(3)}`, al: 'c', jc: 'c' }, img(keepK, 18, 18)),
        tx(dvt(k), 15, L.text, { wt: 600, grow: 1, lh: 20 }))));

    return { top, body: colN({ p: [0, 16, 120, 16], gap: 16 },
      hero, mine, buyPart, keeps,
      s.on ? null : tx(dvt('dv.spMark'), 13, L.muted, { wt: 400, ta: 'c', lh: 18 }),
      tx(dvt('dv.spOnce', { store: dvt(isIOS() ? 'dv.appStore' : 'dv.play') }), 12, L.muted, { wt: 400, ta: 'c', lh: 17, op: 0.85 })) };
  }, ['support-changed', 'theme-changed', 'account-changed']);
  void load();
  return () => scr.gone();
}
