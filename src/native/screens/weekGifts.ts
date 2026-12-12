// Seven days of gifts on the phone (ui/weekGifts.ts is the web's): the web's centred dialog drawn by the kit from the calendar's own data
// (`giftView()`), each prize's picture made once from its drawing, today's tile claimed through the same `claimToday()`.
// Nothing here reads the page.
import { giftView, lanternsLit, lanternsNeed, jumuahPiece, type Prize, type TileState } from '../../data/weekGift';
import { fe } from '../../i18n/front';
import { colN, row, safe, type N } from '../nativeUi';
import { ui, drawn, iconArt, img, tx, alpha, Taps } from './base';
import { dpr } from '../stage';
import { dir } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { claimToday, dayName, frameArtEl, frameLabel, openUnlock, prizeArt, prizeLabel } from '../../ui/weekGifts';
import { cssBox } from '../tokens';
import { myFigureCode } from '../../ui/actor';
import { cheerArt } from './cheer';
import { themeId } from '../../ui/theme';

const VIOLET = '#ff5b3fc4', VIOLET_D = '#ff3a2392', GOLD = '#ffffd25e', GOLD_E = '#ffc98f12', INK = '#ff2c2250', GREEN = '#ff4caf2a';

const artOf = (p: Prize, i: number, big: boolean) => {
  const s = big ? 92 : 56;
  // Day 7's art at the size .gw-tile.d7 gives it (a 96 × 86 box, the chest 92 wide): drawn alone it kept the small tile's.
  const make = () => {
    const el = prizeArt(p, big);
    if (big) { el.style.width = '96px'; el.style.height = '86px'; el.querySelector<HTMLElement>('.gw-chest')?.style.setProperty('width', '92px'); }
    return el;
  };
  // The lamp refill's three lanterns (22 + 30 + 22 and their gaps) need a wider box than a chest: in 56 the last was cut.
  const w = big ? 96 : p.lamps ? 88 : s, hh = big ? 86 : s;
  return drawn(`gw3:${i}:${JSON.stringify(p)}:${big}:${themeId()}:${p.jumuah ? jumuahPiece() : ''}`, make, w, hh).then((k) => [k, w, hh] as const);
};

function tile(t: Taps, p: Prize, i: number, state: TileState, first: boolean, pic: readonly [string, number, number], claim: () => void, frame = ''): N {
  const last = i === 6, today = state === 'today', got = state === 'got', faded = state === 'missed' || state === 'none';
  const bg = today ? '#fffffdf3' : last ? '#fffff3cf' : faded ? '#8cffffff' : '#ffffffff';
  const edge = today ? '#ffe0a820' : last ? '#ffd9a93a' : faded ? '#1f000000' : '#ffcfc5ef';
  const op = got || faded ? 0.45 : 1;
  const day = tx(dayName(first, i).toUpperCase(), 11, last && !first ? '#ff8a5a00' : '#ff7a6cae', { wt: 900, ta: 'c', ln: 1 });
  const name = tx(prizeLabel(p), last ? 17 : 13.5, INK, { wt: 900, ta: last ? 's' : 'c', op });
  const opens = p.opens ? tx(fe(`wg.opens.${p.opens}` as 'wg.opens.shop'), 10.5, '#ff6c5ce7', { wt: 800, ta: 'c' }) : null;
  const mark = today ? row({ p: [4, 12, 4, 12], r: 99, bg: GREEN, fit: true, edge: [2, '#ff3a8a20'] }, tx(fe('wg.claim'), 12.5, '#ffffffff', { wt: 900 }))
    : state === 'missed' ? tx(fe('wg.missed'), 11, '#ff6b5f8e', { wt: 800 }) : null;
  let extra: N | null = null;
  // .gw-extra: the frame itself (34 px) beside "+ Gold frame"
  if (last && p.frame) extra = row({ gap: 4, al: 'c' }, img(frame, 34, 34), tx(`+ ${fe('wg.frame')}`, 11.5, '#ff8a5a00', { wt: 900 }));
  else if (p.jumuah) {
    const lit = lanternsLit(), need = lanternsNeed();
    extra = colN({ gap: 3 },
      tx(`+ ${frameLabel(jumuahPiece())} · ${fe('wg.freeze')}`, 11.5, '#ff8a5a00', { wt: 900 }),
      got ? null : row({ gap: 3 }, ...Array.from({ length: 6 }, (_, k) => {
        const off = k < 6 - need, on = !off && k - (6 - need) < lit;
        return colN({ w: 12, h: 15, r: [5, 5, 3, 3], bg: off ? '#22000000' : on ? '#ffffcf55' : '#ffb9b2cc' });
      })),
      got ? null : tx(need > 0 && lit >= need ? fe('wg.sixDone') : fe('wg.sixLeft', { n: Math.max(0, need - lit) }), 10.5, '#ff7a6cae', { wt: 800 }));
  }
  const stamp = got ? colN({ abs: [null, null, 6, 6], w: 30, h: 30, r: 15, bg: GREEN, al: 'c', jc: 'c', edge: [2, '#ff3a8a20'] }, tx('✓', 17, '#ffffffff', { wt: 900 })) : null;
  const picture = img(pic[0], pic[1], pic[2], { op: faded ? 0.35 : got ? 0.45 : 1, anim: today ? 'bob' : undefined });
  const o: Partial<N> = { bg, r: 18, edge: [4, edge], bd: today ? [3, GOLD] : undefined, p: last ? [10, 12, 12, 12] : [8, 4, 9, 4], tap: today ? t.on(claim) : undefined, label: today ? fe('wg.claim') : undefined };
  if (last) return colN({ ...o, gap: 4, al: 'c' }, day, row({ gap: 14, jc: 'c' }, picture, colN({ gap: 3, grow: 1 }, name, extra, opens, mark)), stamp);
  return colN({ ...o, grow: 1, gap: 2, al: 'c' }, day, picture, name, opens, mark, stamp);
}

/** The calendar as a sheet. `stamp`: the tile just taken (shown taken); `after` runs when it closes. */
// Draws the calendar's pictures ahead (they are cached), so the button that opens it answers at once: drawn on the
// tap they took ~2 s on a phone (Marwan 2026-12-05, onboarding's gifts step).
export async function warmWeekGifts() {
  const v = giftView();
  for (let i = 0; i < v.prizes.length; i++) await artOf(v.prizes[i], i, i === 6);
  const fr = v.prizes[6]?.frame;
  if (fr) await drawn(`gw-frame:${fr}:${myFigureCode() ?? ''}`, () => frameArtEl(fr, 34), 34, 34);
  const code = myFigureCode();
  if (code) await cheerArt(64, 76, code);
  await iconArt('close', 22, '#ffffffff');
}

export async function openWeekGiftsNative(_stamp?: number, after?: () => void) {
  // Only over the screen it was opened on: a tab switch while its pictures are made, or during the claim's chest
  // moment, leaves it closed (it used to open again over Read / Ranks after the user had left).
  if (openNow) return;
  openNow = true;
  const here = location.hash;
  const v = giftView();
  const pics = await Promise.all(v.prizes.map((p, i) => artOf(p, i, i === 6)));
  const fr = v.prizes[6]?.frame;
  const frame = fr ? await drawn(`gw-frame:${fr}:${myFigureCode() ?? ''}`, () => frameArtEl(fr, 34), 34, 34) : '';
  const code = myFigureCode();
  // The user's character as a still drawing (an actor's element is live layers, which drew as an empty box and left
  // the Claim button pushed aside).
  const me = code ? await cheerArt(64, 76, code) : '';
  let busy = false;
  const claim = async (close: () => void) => {
    if (busy) return;
    busy = true;
    const got = await claimToday(document.createElement('div'), close).finally(() => { busy = false; });
    if (got === 'taken') { close(); return; }
    // Claimed: the chest moment was the answer; the calendar does not come back over the screen (Marwan 2026-12-05:
    // "Why I get it again??"). Its tile shows taken on Me's card and the next time it is opened.
    if (got && got.prize.opens) openUnlock(got.prize.opens);
  };
  const xIcon = await iconArt('close', 22, '#ffffffff');
  if (location.hash !== here) { openNow = false; return; }
  // As the web's dialog.gw: a card min(100 % − 24 px, 440 px) wide in the middle of the screen over a deep violet
  // backdrop (rgba(16, 10, 40, .82)), its own ✕; no bottom sheet round it (it used to sit in a dark kit sheet).
  const W = innerWidth, H = innerHeight, sf = safe(), rtl = dir() === 'rtl', cw = Math.min(W - 24, 440);
  let taps = new Taps(), closed = false;
  const off = ui().addListener('tap', (e) => { if (e.sid === SID) taps.fns.get(String(e.tap ?? e.a))?.(); });
  history.pushState({ ...(history.state ?? {}), gwDlg: ++dlgSeq }, '');
  const mine = dlgSeq;
  const onPop = (e: Event) => { if (!(e as { gwStep?: boolean }).gwStep) close(true); };
  addEventListener('popstate', onPop);
  addEventListener('hashchange', onPop);
  function close(fromHistory = false, claiming = false) {
    if (closed) return;
    closed = true;
    openNow = false;
    removeEventListener('popstate', onPop);
    removeEventListener('hashchange', onPop);
    if (!fromHistory && history.state?.gwDlg === mine) { stepsBack++; history.back(); }
    void off.then((h) => h.remove()).catch(() => {});
    void ui().move({ sid: SID, op: 0, ms: 160 }).catch(() => {});
    window.setTimeout(() => void ui().gone({ sid: SID }).catch(() => {}), 200);
    if (!claiming) after?.();
  }
  const build = () => {
    const t = new Taps();
    const w = giftView();
      const doClaim = () => void claim(() => close(false, true));
      const tiles = w.prizes.map((p, i) => tile(t, p, i, w.states[i], w.first, pics[i], doClaim, frame));
      const rows = [0, 3].map((s) => row({ gap: 9, al: 'x' }, ...tiles.slice(s, s + 3)));
      return [colN({ w: cw, g: { a: 180, s: [[0, '#ff6a4ad8'], [0.58, '#ff4b2fb0'], [1, VIOLET_D]] }, bg: VIOLET, r: 28, p: [18, 14, 14, 14], gap: 9, edge: [8, '#ff2a1870'], tap: t.on(() => {}) },
        // .gw-x: the close button at the card's inline end
        row({ abs: [6, rtl ? null : 6, null, rtl ? 6 : null], w: 40, h: 40, jc: 'c', al: 'c', tap: t.on(() => close()), label: fe('co.close') }, img(xIcon, 22, 22)),
        row({ self: 'c', p: [4, 12, 4, 12], r: 99, bg: GOLD, fit: true, edge: [3, GOLD_E] }, tx(fe(w.first ? 'co.title' : 'wg.thisWeek').toUpperCase(), 12, '#ff4a2a00', { wt: 900 })),
        tx(fe('wg.title'), 26, '#ffffffff', { wt: 900, ta: 'c', w: cw - 28 }),
        tx(fe(w.first ? 'wg.sub' : 'wg.subWeek'), 14, alpha('#ffffffff', 0.84), { ta: 'c', w: cw - 28 - 60, self: 'c' }),
        colN({ gap: 9, p: [8, 0, 6, 0] }, ...rows, tiles[6]),
        row({ gap: 10, al: 'c' },
          me ? img(me, 64, 76) : null,
          // .gw-go: the app's primary brand button (the theme's gradient), 18 px, 15 px padding, 16 px corners. A solid
          // Duolingo button: its darker edge under it, no soft glow (drawn by the phone it smeared round the button).
          row({ ...cssBox('button:primary brand-btn gw-go', ['dialog:gw', 'gw-card', 'gw-foot']), sh: undefined, edge: [5, '#ff2a1870'], grow: 1, p: [15, 12, 15, 12], r: 16, jc: 'c', al: 'c',
            tap: t.on(w.ready ? doClaim : () => close()), label: w.ready ? fe('wg.claimToday') : fe('wg.tomorrow') },
            tx(w.ready ? fe('wg.claimToday') : fe('wg.tomorrow'), 18, '#ffffffff', { wt: 900 })))), t] as const;
  };
  const body = () => {
    const card = build();
    taps = card[1];
    return colN({ minH: H, w: W, jc: 'c', al: 'c', p: [sf.t + 12, 12, sf.b + 12, 12], bg: '#d1100a28', tap: card[1].on(() => close()), label: fe('co.close') }, card[0]);
  };
  try {
    // Shown see-through and faded in by the phone: it used to show fully, vanish a frame later and only then fade in
    // (a visible hitch on opening, Marwan 2026-12-07: "a little bit of lag from the 7 days gifts pop-up").
    const fade = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    await ui().show({ sid: SID, x: 0, y: 0, w: W, h: H, z: 41, scroll: true, doc: false, bg: '#00000000', body: body(), dpr: dpr(), rtl, op: fade ? 0 : 1 });
    if (closed) return void ui().gone({ sid: SID }).catch(() => {});
    if (fade) await ui().move({ sid: SID, op: 1, ms: 220, ease: 'css' }).catch(() => {});
  } catch { close(); }
}
const SID = 'gw-dlg';
let openNow = false, dlgSeq = 0, stepsBack = 0;
/** The calendar is on screen (the phone draws it, so the page's `dialog.gw` check cannot see it). */
export const weekGiftsShowing = () => openNow;
addEventListener('popstate', (e) => { if (stepsBack > 0) { stepsBack--; (e as { gwStep?: boolean }).gwStep = true; } });
