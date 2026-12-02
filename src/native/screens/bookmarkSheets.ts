// The reader's bookmarks on the phone's own sheets (docs/native.md), from the bookmark list: the list (reference,
// page and date, ✕ to remove) and one bookmark's actions (listen from here, make a reel, remove).
import { colN, row, type N } from '../nativeUi';
import { nativeSheet } from '../kit';
import { tx } from './base';
import { bookmarks, removeBookmark } from '../../data/bookmarks';
import type { SurahMeta } from '../../data/quran';
import { haptic, toast } from '../../ui/dom';
import { locale, t, uiRef } from '../../i18n';

const date = (at: number) => new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short', year: 'numeric' }).format(at);

export function bookmarksSheet(meta: SurahMeta[], pageOf: (s: number, a: number) => number, go: (page: number) => void) {
  const sh = nativeSheet((tp, L, close) => {
    const list = bookmarks();
    const rows: N[] = list.map((b) => row({ k: `${b.s}:${b.a}`, gap: 8, p: [10, 12, 10, 12], r: 14, bg: L.soft, bd: [1.5, L.line] },
      colN({ grow: 1, gap: 2, tap: tp.on(() => { haptic(6); close(); go(pageOf(b.s, b.a)); }), label: uiRef(meta[b.s - 1], b.a, b.a) },
        tx(uiRef(meta[b.s - 1], b.a, b.a), 15, L.text, { wt: 800 }),
        tx(t('bm.pageDate', { page: pageOf(b.s, b.a), date: date(b.at) }), 12, L.muted)),
      row({ w: 38, minH: 38, r: 19, jc: 'c', al: 'c', tap: tp.on(() => { haptic(6); removeBookmark(b.s, b.a); void sh.update(); }), label: t('bm.remove') },
        tx('✕', 15, L.muted, { wt: 900 }))));
    return colN({ gap: 8 }, tx(t('bm.title'), 20, L.text, { wt: 900 }),
      ...(rows.length ? rows : [tx(t('bm.empty'), 14, L.muted, { lh: 20 })]));
  });
  return sh;
}

export function bookmarkSheet(meta: SurahMeta[], s: number, a: number, listen: () => void) {
  const b = bookmarks().find((x) => x.s === s && x.a === a);
  return nativeSheet((tp, L, close) => {
    const item = (label: string, f: () => void) => row({ p: [14, 14, 14, 14], r: 14, bg: L.soft, bd: [1.5, L.line], tap: tp.on(() => { haptic(6); close(); f(); }), label },
      tx(label, 15, L.text, { wt: 800 }));
    return colN({ gap: 8 },
      tx(uiRef(meta[s - 1], a, a), 20, L.text, { wt: 900 }),
      b ? tx(t('bm.on', { date: date(b.at) }), 13, L.muted) : null,
      item(`▶  ${t('bm.listenHere')}`, listen),
      item(t('bm.reel'), () => { location.hash = `#/reel/${s}/${a}-${a}`; }),
      item(`✕  ${t('bm.remove')}`, () => { removeBookmark(s, a); toast(t('mushaf.bookmarkRemoved')); }));
  });
}
