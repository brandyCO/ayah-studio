// #/me/support on the phone (docs/native.md): Support Monaya, a one-time purchase that keeps Monaya free and without ads for
// everyone (Devoted thread 2026-12-24). "You keep the door open for everyone" (Marwan "Okay" 2026-12-24): the user's own
// character holds a door open, light comes out and people come in to read and learn. Three amounts with the store's own
// prices; it unlocks nothing, its one sign is the supporter badge (supportBadge.ts: Monaya's marker with a heart, the same
// for every amount, apart from the earned badges) beside the name on Ranks and the profile (rank_face.sp). Never called
// charity, sadaqah or reward, and never a prize, a streak or a count of how much was given.
import { colN, row, type N } from '../nativeUi';
import { Taps, drawn, iconArt, iconBtn, img, meCard, surface, svgArt, tx, type Built, type Look } from './base';
import { dvt } from '../../i18n/devoted';
import { dir, locale, t } from '../../i18n';
import { haptic, toast } from '../../ui/dom';
import { account, signIn } from '../../cloud/auth';
import { canBuy, type Offer } from '../../cloud/billing';
import { buySupport, refreshSupport, supportOffers } from '../../cloud/supportBilling';
import { support } from '../../data/support';
import { isIOS } from '../../native';
import { feel } from '../../haptics';
import { myFigureCode } from '../../ui/actor';
import { DEFAULT, encode, figureSvg, normalize, parse, type Fig } from '../../ui/figure';
import { SUPPORT_BADGE, supportBadgeArt } from './supportBadge';
import { warmFeelings } from '../stageActor';
import { personSvg, type Attitude } from '../../ui/attitudes';

// Buttons: Read's teal, flat with a darker edge (8 Dec rulebook: no gradient buttons). The light is gold.
const TEAL = '#ff0f8a6f', TEAL_E = '#ff0a5e4c', WHITE = '#ffffffff';
const dayFmt = (ms: number) => new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(ms));
const svgEl = (html: string) => { const t0 = document.createElement('template'); t0.innerHTML = html.trim(); return t0.content.firstElementChild as SVGSVGElement; };

// The scene in a 362 × 300 box: a warm wall, a teal door with light pouring out onto the floor. `open` 0..1 swings the leaf.
const GLOW = '<radialGradient id="dg" cx="45%" cy="62%" r="65%"><stop offset="0" stop-color="#fffbe9"/><stop offset=".55" stop-color="#ffe39a"/><stop offset="1" stop-color="#f5b648"/></radialGradient>';
const sceneSvg = (dark: boolean, rtl: boolean) => `<defs>${GLOW}<linearGradient id="wl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dark ? '#3a3a4a' : '#efe3cc'}"/><stop offset="1" stop-color="${dark ? '#2e2f3c' : '#e4d4b6'}"/></linearGradient></defs>`
  + `<g${rtl ? ' transform="translate(362 0) scale(-1 1)"' : ''}>`
  + '<rect width="362" height="300" fill="url(#wl)"/>'
  + `<rect y="260" width="362" height="40" fill="${dark ? '#24252f' : '#cdbb9a'}"/>`
  + '<path d="M120 260 L222 260 L292 300 L50 300 Z" fill="#ffe7a6" opacity=".75"/>'
  + '<rect x="110" y="84" width="120" height="176" rx="10" fill="#0f6e5a"/><rect x="118" y="92" width="104" height="168" rx="4" fill="url(#dg)"/>'
  + '<path d="M222 92 L266 100 L266 252 L222 260 Z" fill="#11866d"/><circle cx="256" cy="178" r="4" fill="#ffd479"/></g>';
// A door badge per amount: ajar, half open, wide open (the same supporter badge for all three).
const doorSvg = (open: number) => `<defs>${GLOW}</defs><path d="M30 84 L70 84 L96 98 L4 98 Z" fill="#ffd479" opacity=".7"/>`
  + '<rect x="14" y="10" width="72" height="78" rx="12" fill="#0a5e4c"/><rect x="14" y="5" width="72" height="78" rx="12" fill="#11866d"/>'
  + '<rect x="27" y="17" width="46" height="66" rx="5" fill="url(#dg)"/>'
  + (open === 1 ? '<path d="M73 17 L38 21 L38 80 L73 83 Z" fill="#0a5e4c"/><circle cx="42" cy="52" r="2.8" fill="#ffd479"/>'
    : open === 2 ? '<path d="M60 17 L73 17 L73 83 L60 83 Z" fill="#0c735d"/><path d="M60 17 L48 23 L48 80 L60 83 Z" fill="#0a5e4c"/><circle cx="51.5" cy="52" r="2.8" fill="#ffd479"/>' : '');
// The people coming in: everyday readers in today's look, never anyone from the stories.
const DOOR_X = 256;
const VISITORS: [Partial<Fig>, number, number, number][] = [
  [{ body: 3, head: 4, headC: 5, outfit: 3, outC: 6, hold: 0, beard: 0 }, 8, 50, 0],
  [{ body: 1, head: 4, headC: 3, outfit: 3, outC: 2, hold: 0, beard: 0 }, 44, 70, 0],
  [{ body: 2, head: 1, outfit: 0, outC: 4, hold: 0, beard: 0, skin: 4 }, 142, 44, 10],
];

export function mount(root: HTMLElement): () => void {
  let offers: Offer[] | null = null, failed = false, busy = '', thanked = 0;
  const mineCode = myFigureCode(), own = parse(mineCode), code = own && mineCode ? mineCode : encode(normalize(own ?? DEFAULT));
  const load = async () => {
    const [o] = await Promise.all([supportOffers().catch(() => { failed = true; return []; }), refreshSupport().catch(() => { /* offline */ })]);
    offers = o;
    scr.paint();
    warmMoves();
  };
  // The thank-you: the badge rises in the doorway, the user's own character puts a hand on the heart, then cheers.
  // The live character stands under the still at the door from the start, its two moves got ready while the page rests
  // (QA runs 441 and 446-448, 6x CPU: moves fetched only at the tap started seconds after the words had gone). The words
  // wait for the character, and stay until the cheer has played.
  // At rest the live character is kept but not drawn (`see(false)`), the still with a hand at the door is what shows.
  let warmedMoves = false;
  const warmMoves = (tries = 0) => {
    const me = scr.actor('sp-me');
    if (me) { if (!thanked) me.see(false); if (!warmedMoves) { warmedMoves = true; void me.ready.then(() => warmFeelings(me, ['grateful', 'cheer'])); } }
    else if (tries < 20) setTimeout(() => warmMoves(tries + 1), 300);
  };
  // The live character is shown only once the repaint without the still has been laid, and hidden again only once the
  // still is back (QA runs 455-457: both showed for ~0.5 s at the switch, then a frame with neither at the end).
  let liveOn = false;
  const thank = async () => {
    if (thanked) return;
    feel('confirm');
    const me = scr.actor('sp-me');
    if (me) await Promise.race([me.ready, new Promise((r) => setTimeout(r, 1500))]);
    thanked = Date.now(); liveOn = false;
    scr.paint();
    setTimeout(() => { thanked = 0; scr.paint(); }, 6500);
  };
  const laidNow = () => {
    const me = scr.actor('sp-me');
    if (thanked && !liveOn && me) {
      liveOn = true; me.see(true); me.move('grateful');
      setTimeout(() => scr.actor('sp-me')?.move('cheer'), 1900);
    } else if (!thanked) { liveOn = false; warmMoves(19); }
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
    const W = Math.min(innerWidth, 480) - 32, k = W / 362, SH = Math.round(300 * k);
    const [backK, sceneK, keepK, badgeK, badgeBig, ...doors] = await Promise.all([
      iconArt('back', 24, L.text),
      svgArt(`sp-scene:${L.dark ? 1 : 0}:${dir() === 'rtl' ? 1 : 0}`, sceneSvg(L.dark, dir() === 'rtl'), W, SH, WHITE, '0 0 362 300'),
      iconArt('check', 18, TEAL),
      supportBadgeArt(34),
      svgArt('sp-badge-big', SUPPORT_BADGE, 96, 96, WHITE, '0 0 100 100'),
      ...[1, 2, 3].map((o) => svgArt(`sp-door:${o}`, doorSvg(o), 30, 30, WHITE, '0 0 100 100')),
    ]);
    const meDoor = await drawn(`sp-medoor:${code}:${Math.round(92 * k)}`, () => svgEl(figureSvg(parse(code) ?? DEFAULT, { still: true, plain: true, pose: 'welcome' })), Math.round(92 * k), Math.round(92 * k * 1.31));
    // The visitors turn toward the door (the shared attitudes: each its own tilt, gaze and arms, eyes open).
    const toward = dir() === 'rtl' ? 'left' : 'right', moods: Attitude[] = ['thinking', 'kind', 'eager']; // eyes open on the door, never closed while walking in
    const visitors = await Promise.all(VISITORS.map(([f], i) => { const fw = Math.round(VISITORS[i][2] * k), fh = Math.round(fw * 1.31);
      return drawn(`sp-v${i}:${fw}:${toward}`, () => {
        // Drawn facing right and mirrored for Arabic, so the eyes look at the door too, not only the body.
        const el = svgEl(personSvg(normalize({ ...DEFAULT, ...f } as Fig), moods[i], { toward: 'right' }));
        if (toward === 'left') {
          const vb = el.viewBox.baseVal, g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
          g.setAttribute('transform', `translate(${2 * vb.x + vb.width} 0) scale(-1 1)`);
          while (el.firstChild) g.appendChild(el.firstChild);
          el.appendChild(g);
        }
        return el;
      }, fw, fh); }));
    const top = row({ p: [10, 12, 8, 12], gap: 6, al: 'c', bg: L.bg },
      iconBtn(backK, tp.on(() => { haptic(6); history.back(); }), t('common.back')),
      tx(dvt('dv.spTitle'), 19, L.text, { wt: 800, grow: 1, ln: 1 }));

    // The scene: the user's own character (today's look) holds the door, the visitors walk towards the light; after a
    // purchase the supporter badge rises in the doorway and the line thanks them.
    const thanks = thanked > 0, A = Math.round(92 * k), AH = Math.round(A * 1.31), floor = Math.round(36 * k);
    const at = (x: number, w: number, h: number, up = 0) => ({ abs: [SH - floor - h - Math.round(up * k), null, null, Math.round(x * k)] as [number, null, null, number], w, h });
    const scene = colN({ k: 'scene', w: W, h: SH, r: 24, clip: true },
      img(sceneK, W, SH),
      ...VISITORS.map(([, x, w0, up], i) => { const fw = Math.round(w0 * k), fh = Math.round(fw * 1.31); return colN(at(x, fw, fh, up), img(visitors[i], fw, fh)); }),
      // At rest a still of today's look with one hand resting on the door's edge (the "welcome" pose: arms open); the live
      // character, standing under it all along, shows for the thank-you.
      colN(at(DOOR_X, A, AH), tp.actor('sp-me', code, A, AH)),
      thanks ? null : colN(at(DOOR_X, A, AH), img(meDoor, A, AH)),
      thanks ? colN({ abs: [Math.round(70 * k), null, null, Math.round(122 * k)], w: Math.round(96 * k), h: Math.round(96 * k) },
        img(badgeBig, Math.round(96 * k), Math.round(96 * k), { anim: 'pop', k: `sp-pop:${thanked}` })) : null);
    const hero = colN({ k: 'hero', gap: 8, p: [0, 0, 4, 0] },
      row({ jc: 'c' }, scene),
      tx(dvt(thanks ? 'dv.spThanks' : 'dv.spHead'), 24, L.text, { wt: 900, ta: 'c', lh: 30, k: thanks ? 'h-thx' : 'h', p: [10, 6, 0, 6] }),
      tx(thanks ? dvt('dv.spThanksSub') : dvt('dv.spSub'), 15, L.muted, { wt: 400, ta: 'c', lh: 21, p: [0, 8, 0, 8] }));

    // Already a supporter: the date it began and the badge others see. No amounts, no totals.
    const mine = s.on ? meCard(L, { k: 'mine', gap: 4 },
      row({ gap: 10, al: 'c' }, img(badgeK, 30, 30),
        tx(s.since ? dvt('dv.spSince', { date: dayFmt(s.since) }) : dvt('dv.spThanks'), 16, L.text, { wt: 800, grow: 1 })),
      tx(dvt('dv.spMark'), 13, L.muted, { wt: 400, lh: 18 })) : null;

    // The three amounts: the door a little wider each time, over the store's own price.
    const tile = (o: Offer, i: number): N => {
      const on = busy === o.product, dim = !!busy && !on, name = dvt((['dv.spA1', 'dv.spA2', 'dv.spA3'] as const)[i]);
      return colN({ k: `amt:${o.product}`, grow: 1, minH: 100, r: 18, bg: dim ? `#73${TEAL.slice(3)}` : TEAL, edge: [4, TEAL_E], al: 'c', jc: 'c', gap: 4,
        p: [10, 6, 11, 6], tap: busy ? undefined : tp.on(give(o)), label: `${name} ${o.price}` },
        img(doors[i], 30, 30),
        colN({ h: 32, jc: 'c', al: 'c' }, tx(name, 13, WHITE, { wt: 800, ta: 'c', ln: 2, lh: 16, op: 0.95 })),
        tx(on ? '…' : o.price, 18, WHITE, { wt: 900, ta: 'c', ln: 1 }));
    };
    let buyPart: N;
    if (!canBuy()) buyPart = tx(dvt('dv.spApp'), 15, L.muted, { wt: 400, ta: 'c', lh: 21 });
    else if (!signedIn) buyPart = row({ k: 'signin', r: 16, minH: 54, bg: TEAL, edge: [4, TEAL_E], jc: 'c', al: 'c', p: [12, 16, 12, 16],
      tap: tp.on(async () => { haptic(8); await signIn().catch(() => { /* cancelled */ }); scr.paint(); }), label: dvt('dv.spSignIn') },
      tx(dvt('dv.spSignIn'), 17, WHITE, { wt: 900, ta: 'c' }));
    else if (offers === null) buyPart = row({ gap: 10 }, ...[0, 1, 2].map((i) => colN({ k: `wait:${i}`, grow: 1, h: 100, r: 18, bg: L.card })));
    else if (!offers.length) buyPart = tx(failed ? dvt('dv.failed') : dvt('dv.spNotYet'), 15, L.muted, { wt: 400, ta: 'c', lh: 21 });
    else buyPart = row({ k: 'amts', gap: 10 }, ...offers.slice(0, 3).map(tile));

    // The badge, shown once on the page: the same for every amount.
    const markRow = s.on ? null : meCard(L, { k: 'mark', gap: 0 }, row({ gap: 12, al: 'c' }, img(badgeK, 34, 34), tx(dvt('dv.spMark'), 14, L.muted, { wt: 600, lh: 19, grow: 1 })));
    // What it keeps free: true for everyone today.
    const keeps = meCard(L, { k: 'keeps', gap: 10 },
      tx(dvt('dv.spKeeps'), 15, L.text, { wt: 900 }),
      ...(['dv.spK1', 'dv.spK2', 'dv.spK3'] as const).map((kk) => row({ gap: 10, al: 'c' },
        colN({ w: 28, h: 28, r: 14, bg: `#24${TEAL.slice(3)}`, al: 'c', jc: 'c' }, img(keepK, 18, 18)),
        tx(dvt(kk), 15, L.text, { wt: 600, grow: 1, lh: 20 }))));

    return { top, body: colN({ p: [4, 16, 120, 16], gap: 16 },
      hero, mine, buyPart, markRow, keeps,
      tx(dvt('dv.spOnce', { store: dvt(isIOS() ? 'dv.appStore' : 'dv.play') }), 12, L.muted, { wt: 400, ta: 'c', lh: 17, op: 0.85 })) };
  }, ['support-changed', 'theme-changed', 'account-changed']);
  scr.onLaid(laidNow);
  void load();
  return () => scr.gone();
}
