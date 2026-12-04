// Seven days of gifts on the phone (ui/weekGifts.ts is the web's): a kit sheet built from the calendar's own data
// (`giftView()`), each prize's picture made once from its drawing, today's tile claimed through the same `claimToday()`.
// Nothing here reads the page.
import { giftView, lanternsLit, lanternsNeed, jumuahPiece, type Prize, type TileState } from '../../data/weekGift';
import { fe } from '../../i18n/front';
import { colN, row, type N } from '../nativeUi';
import { nativeSheet } from '../kit';
import { drawn, img, tx, alpha, type Taps } from './base';
import { claimToday, dayName, frameLabel, openUnlock, prizeArt, prizeLabel } from '../../ui/weekGifts';
import { myFigureCode, actor } from '../../ui/actor';
import { themeId } from '../../ui/theme';

const VIOLET = '#ff5b3fc4', VIOLET_D = '#ff3a2392', GOLD = '#ffffd25e', GOLD_E = '#ffc98f12', INK = '#ff2c2250', GREEN = '#ff4caf2a';

const artOf = (p: Prize, i: number, big: boolean) => {
  const s = big ? 92 : 56;
  return drawn(`gw:${i}:${JSON.stringify(p)}:${big}:${themeId()}:${p.jumuah ? jumuahPiece() : ''}`, () => prizeArt(p, big), s, s).then((k) => [k, s] as const);
};

function tile(t: Taps, p: Prize, i: number, state: TileState, first: boolean, pic: readonly [string, number], claim: () => void): N {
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
  if (last && p.frame) extra = tx(`+ ${fe('wg.frame')}`, 11.5, '#ff8a5a00', { wt: 900 });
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
  const picture = img(pic[0], pic[1], pic[1], { op: faded ? 0.35 : got ? 0.45 : 1, anim: today ? 'bob' : undefined });
  const o: Partial<N> = { bg, r: 18, edge: [4, edge], bd: today ? [3, GOLD] : undefined, p: last ? [10, 12, 12, 12] : [8, 4, 9, 4], tap: today ? t.on(claim) : undefined, label: today ? fe('wg.claim') : undefined };
  if (last) return colN({ ...o, gap: 4, al: 'c' }, day, row({ gap: 14, jc: 'c' }, picture, colN({ gap: 3, grow: 1 }, name, extra, opens, mark)), stamp);
  return colN({ ...o, grow: 1, gap: 2, al: 'c' }, day, picture, name, opens, mark, stamp);
}

/** The calendar as a sheet. `stamp`: the tile just taken (shown taken); `after` runs when it closes. */
export async function openWeekGiftsNative(_stamp?: number, after?: () => void) {
  // Only over the screen it was opened on: a tab switch while its pictures are made, or during the claim's chest
  // moment, leaves it closed (it used to open again over Read / Ranks after the user had left).
  const here = location.hash;
  const v = giftView();
  const pics = await Promise.all(v.prizes.map((p, i) => artOf(p, i, i === 6)));
  const code = myFigureCode();
  const me = code ? await drawn(`gw-me:${code}`, () => (actor('gw-me-n', code)?.el ?? document.createElement('span')) as HTMLElement, 84, 100) : '';
  let busy = false;
  const claim = async (close: () => void) => {
    if (busy) return;
    busy = true;
    const got = await claimToday(document.createElement('div'), close).finally(() => { busy = false; });
    if (got === 'taken') { close(); if (location.hash === here) void openWeekGiftsNative(); return; }
    if (!got) return;
    if (location.hash !== here) { if (got.prize.opens) openUnlock(got.prize.opens); return; }
    void openWeekGiftsNative(got.day - 1, got.prize.opens ? () => openUnlock(got.prize.opens!) : undefined);
  };
  let closing: (() => void) | null = null;
  if (location.hash !== here) return;
  nativeSheet((t, _L, close) => {
    closing = close;
    const w = giftView();
    const doClaim = () => void claim(() => { closing = null; close(); });
    const tiles = w.prizes.map((p, i) => tile(t, p, i, w.states[i], w.first, pics[i], doClaim));
    const rows = [0, 3].map((s) => row({ gap: 9, al: 'x' }, ...tiles.slice(s, s + 3)));
    return colN({ g: { a: 180, s: [[0, '#ff6a4ad8'], [0.58, '#ff4b2fb0'], [1, VIOLET_D]] }, bg: VIOLET, r: 28, p: [18, 14, 14, 14], gap: 9, edge: [6, '#ff2a1870'] },
      row({ self: 'c', p: [4, 12, 4, 12], r: 99, bg: GOLD, fit: true, edge: [3, GOLD_E] }, tx(fe(w.first ? 'co.title' : 'wg.thisWeek').toUpperCase(), 12, '#ff4a2a00', { wt: 900 })),
      tx(fe('wg.title'), 26, '#ffffffff', { wt: 900, ta: 'c' }),
      tx(fe(w.first ? 'wg.sub' : 'wg.subWeek'), 14, alpha('#ffffffff', 0.84), { ta: 'c' }),
      colN({ gap: 9, p: [8, 0, 6, 0] }, ...rows, tiles[6]),
      row({ gap: 10 },
        me ? img(me, 64, 76) : null,
        row({ grow: 1, p: [15, 12, 15, 12], r: 16, jc: 'c', al: 'c', bg: w.ready ? GREEN : '#ffffffff', edge: [4, w.ready ? '#ff3a8a20' : '#ffcfc5ef'],
          tap: t.on(w.ready ? doClaim : close), label: w.ready ? fe('wg.claimToday') : fe('wg.tomorrow') },
          tx(w.ready ? fe('wg.claimToday') : fe('wg.tomorrow'), 17, w.ready ? '#ffffffff' : INK, { wt: 900 }))));
  }, () => { if (closing) after?.(); });
}
