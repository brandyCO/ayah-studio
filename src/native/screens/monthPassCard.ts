// The month's set on Goals (owner 24 Dec 2026, data/monthPass.ts): this Hijri month's four stops (a scene on day 1,
// Light on day 3, a piece to hold on day 5, the outfit on day 7 with Devoted), how far the flame has carried the user,
// and the album of every month's set. Counted in lit days, never in a row; nothing counts down and nothing is random.
// The paid stop shows only while Devoted can be had (devotedShown), in full colour with the flat violet tag; a tap asks.
import { colN, row, type N } from '../nativeUi';
import { Taps, alpha, drawn, img, lightStarK, mix, tx, type Look } from './base';
import { nativeSheet } from '../kit';
import { passNow, stops, stopState, takeLight, toNext, PASS_READY, type Stop } from '../../data/monthPass';
import { ownsPiece } from '../../data/wardrobe';
import { devotedShown } from '../../data/devoted';
import { DEVOTED_SETS } from '../../ui/figure';
import { pieceArt } from '../../ui/wardrobeCard';
import { dvt } from '../../i18n/devoted';
import { askDevoted, devotedArt, devotedTag, DV_GOLD } from './devotedTag';
import { haptic, toast } from '../../ui/dom';

const GOLD = DV_GOLD, WHITE = '#ffffffff';
const monthName = (m: number) => dvt(`dv.month.${m}` as never);

/** A piece drawn in colour, or as a grey silhouette (still to come). */
function pieceK(id: string, size: number, grey: boolean) {
  return drawn(`mp:${id}:${size}:${grey ? 1 : 0}`, () => {
    const el = pieceArt(id, size);
    if (grey) el.style.cssText += ';filter:grayscale(1) brightness(.75);opacity:.45';
    return el;
  }, size, size);
}

async function stopTile(tp: Taps, L: Look, s: Stop, st: ReturnType<typeof stopState>, star: string, month: number): Promise<N> {
  const S = 60, grey = st === 'ahead';
  const pic = s.piece
    ? img(await pieceK(s.piece, S, grey), S, S)
    : colN({ w: S, h: S, r: S / 2, bg: grey ? alpha(L.text, 0.08) : alpha(GOLD, 0.18), bd: [2, grey ? alpha(L.text, 0.14) : GOLD], al: 'c', jc: 'c', gap: 0, op: grey ? 0.6 : 1 },
      img(star, 22, 22), tx(`+${s.light}`, 12, grey ? L.muted : L.text, { wt: 900, ln: 1 }));
  const tap = st === 'ready'
    ? tp.on(() => {
      haptic(10);
      if (s.kind === 'light') { const n = takeLight(s.day); if (n) toast(`✦ +${n}`); }
      else location.hash = '#/me/wardrobe';
    })
    : st === 'devoted'
      ? tp.on(() => askDevoted(dvt('dv.mpTitle', { month: monthName(month) })))
      : undefined;
  const mark = st === 'taken'
    ? colN({ abs: [null, -2, -2, null], w: 20, h: 20, r: 10, bg: '#ff2f9e44', bd: [2, L.card], al: 'c', jc: 'c' }, tx('✓', 11, WHITE, { wt: 900, ln: 1 }))
    : null;
  // the day always above (Marwan reads "what do I get, when"), the action under the picture, every tile the same height
  return colN({ k: `mp:${s.day}`, w: 72, al: 'c', gap: 5, tap, label: `${dvt('dv.mpDay', { n: s.day })}` },
    tx(dvt('dv.mpDay', { n: s.day }), 12, grey ? L.muted : L.text, { wt: 800, ln: 1, ta: 'c' }),
    colN({ w: S, h: S }, pic, ...(mark ? [mark] : [])),
    st === 'ready'
      ? row({ h: 22, p: [0, 10, 0, 10], r: 11, al: 'c', bg: L.accent, edge: [2, mix(L.accent, '#ff000000', 0.3)], fit: true }, tx(dvt('dv.mpTake').toUpperCase(), 11, WHITE, { wt: 900, ln: 1 }))
      // a Devoted stop carries its tag from the start, not only once reached (Marwan: "locked and tagged Devoted")
      : st === 'devoted' || (s.paid && st === 'ahead')
        ? devotedTag(await devotedArt(), true)
        : colN({ h: 22 }));
}

/** Goals: this month's set, or nothing when the Hijri date is unknown. */
export async function passCard(tp: Taps, L: Look): Promise<N | null> {
  const p = passNow();
  if (!p) return null;
  const list = stops(p.month).filter((s) => !s.paid || devotedShown());
  const star = await lightStarK(22);
  const tiles = await Promise.all(list.map((s) => stopTile(tp, L, s, stopState(s, p, ownsPiece), star, p.month)));
  const last = list[list.length - 1]?.day ?? 7, f = Math.min(1, p.lit / last);
  const next = toNext(p);
  const nextOk = next && (!next.stop.paid || devotedShown());
  return colN({ k: 'mp-card', gap: 10, p: [12, 14, 14, 14], r: 20, bg: L.card, bd: [1.5, mix(GOLD, L.line, 0.55)], edge: [4, mix(GOLD, L.card, 0.6)] },
    row({ gap: 8, al: 'c' },
      colN({ grow: 1, gap: 2 },
        tx(dvt('dv.mpKick').toUpperCase(), 11, mix(GOLD, L.text, 0.35), { wt: 900, ls: 0.6 }),
        tx(dvt('dv.mpTitle', { month: monthName(p.month) }), 16, L.text, { wt: 900, ln: 1 })),
      row({ p: [6, 12, 6, 12], r: 12, bg: alpha(L.text, 0.06), bd: [1.5, L.line], edge: [2, L.line], fit: true, label: dvt('dv.mpAlbum'),
        tap: tp.on(() => { haptic(6); openPassAlbum(); }) }, tx(dvt('dv.mpAlbum'), 13, L.text, { wt: 900, ln: 1 }))),
    row({ jc: 'b', al: 's' }, ...tiles),
    row({ h: 10, r: 5, bg: alpha(L.text, 0.08), clip: true, al: 's' },
      ...(f > 0 ? [colN({ h: 10, r: 5, bg: GOLD, pw: Math.max(0.05, f) })] : [])),
    // Past the last free stop with the paid one still locked: say so, never "every gift is yours".
    tx(nextOk ? dvt('dv.mpNext', { n: next!.stop.day, lit: p.lit }) : list.some((s) => stopState(s, p, ownsPiece) === 'devoted') ? dvt('dv.mpPaidLeft') : dvt('dv.mpDone'), 13, L.muted, { wt: 700 }));
}

/** Every month's set, from this month on: owned pieces in colour, the rest grey; a month still being drawn says so. */
export function openPassAlbum() {
  const now = passNow()?.month ?? 1;
  const order = Array.from({ length: 12 }, (_, i) => ((now - 1 + i) % 12) + 1);
  nativeSheet(async (_tp, L) => {
    const rows: N[] = [];
    for (const m of order) {
      const set = DEVOTED_SETS[m];
      const ready = !!set && PASS_READY.has(m);
      const pieces = ready ? [set[2], set[1], ...(devotedShown() ? [set[0]] : [])] : [];
      const pics = await Promise.all(pieces.map(async (id) => img(await pieceK(id, 48, !ownsPiece(id)), 48, 48)));
      rows.push(row({ k: `mpa:${m}`, gap: 10, al: 'c', p: [10, 12, 10, 12], r: 16, bg: m === now ? alpha(GOLD, 0.12) : L.card, bd: [1.5, m === now ? GOLD : L.line] },
        colN({ grow: 1, gap: 2 }, tx(monthName(m), 15, L.text, { wt: 900 }),
          ...(ready ? [] : [tx(dvt('dv.mpDrawing'), 12, L.muted, { wt: 700 })])),
        ...pics));
    }
    return colN({ p: [20, 16, 20, 16], gap: 10 },
      tx(dvt('dv.mpAlbumHead'), 22, L.text, { wt: 900 }),
      tx(dvt(devotedShown() ? 'dv.mpAlbumSub' : 'dv.mpAlbumSubFree'), 14, L.muted, { wt: 600, lh: 20 }),
      ...rows);
  }, undefined, true);
}
