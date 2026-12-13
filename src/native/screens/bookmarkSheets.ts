// The reader's bookmarks on the phone's own sheets (docs/native.md), from the bookmark list: the list (reference,
// page and date, ✕ to remove) and one bookmark's actions (listen from here, make a reel, remove).
import { colN, row, type N } from '../nativeUi';
import { nativeSheet } from '../kit';
import { SHEET, cssB, cssMenuItem, cssNote, cssSheetTitle, cssT, iconArt } from './base';
import { cssWH, cssText } from '../tokens';
import { bookmarks, removeBookmark } from '../../data/bookmarks';
import type { SurahMeta } from '../../data/quran';
import { haptic, toast } from '../../ui/dom';
import { locale, t, uiRef } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page

const date = (at: number) => new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short', year: 'numeric' }).format(at);

export function bookmarksSheet(meta: SurahMeta[], pageOf: (s: number, a: number) => number, go: (page: number) => void) {
  // As the web: head, then .bm-row rows (.menu-item.bm-go with the reference and a muted small line, a ✕ .icon-btn)
  const sh = nativeSheet((tp, _L, close) => {
    const list = bookmarks(), R = [...SHEET, 'sheet-scroll'], BR = [...R, 'bm-row'], GO = [...BR, 'menu-item bm-go'];
    const [xw, xh] = cssWH('icon-btn', BR);
    const rows: N[] = list.map((b) => row({ ...cssB('bm-row', R), k: `${b.s}:${b.a}` },
      colN({ ...cssB('menu-item bm-go', BR), grow: 1, tap: tp.on(() => { haptic(6); close(); go(pageOf(b.s, b.a)); }), label: uiRef(meta[b.s - 1], b.a, b.a) },
        cssT(uiRef(meta[b.s - 1], b.a, b.a), '<span>', GO, { ln: 2 }),
        cssT(t('bm.pageDate', { page: pageOf(b.s, b.a), date: date(b.at) }), '~ muted small', GO, { ln: 1 })),
      row({ ...cssB('icon-btn', BR), w: xw, h: xh, r: xw / 2, jc: 'c', al: 'c', tap: tp.on(() => { haptic(6); removeBookmark(b.s, b.a); void sh.update(); }), label: t('bm.remove') },
        cssT('✕', 'icon-btn', BR, { ln: 1 }))));
    return colN({ gap: 0 }, cssSheetTitle(t('bm.title')),
      ...(rows.length ? rows : [cssT(t('bm.empty'), '<p> muted', SHEET)]));
  });
  return sh;
}

export function bookmarkSheet(meta: SurahMeta[], s: number, a: number, listen: () => void) {
  const b = bookmarks().find((x) => x.s === s && x.a === a);
  return nativeSheet(async (tp, L, close) => {
    const c = cssText('menu-item', [...SHEET, 'menu']).c ?? L.text;
    const [li, fi] = await Promise.all([iconArt('listen', 18, c), iconArt('film', 18, c)]);
    const item = (label: string, f: () => void, icon?: string) => cssMenuItem(label, tp.on(() => { haptic(6); close(); f(); }), { icon });
    return colN({ gap: 0 },
      cssSheetTitle(uiRef(meta[s - 1], a, a)),
      b ? cssNote(t('bm.on', { date: date(b.at) })) : null,
      colN(cssB('menu', SHEET),
        item(t('bm.listenHere'), listen, li || undefined),
        item(t('bm.reel'), () => { location.hash = `#/reel/${s}/${a}-${a}`; }, fi || undefined),
        item(`✕  ${t('bm.remove')}`, () => { removeBookmark(s, a); toast(t('mushaf.bookmarkRemoved')); })));
  });
}
