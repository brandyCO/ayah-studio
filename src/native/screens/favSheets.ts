// ★ favourite reciters on the phone's own sheets (docs/native.md), from the download state (data/reciterDownload):
// "Download {name}?" (how much to keep, each with its size), the juz / surah tick lists, and a favourite's sheet
// (progress bar, status line, resume / mobile data, more, remove). The web's are in ui/favourite.ts.
import { colN, row, type N } from '../nativeUi';
import { nativeSheet } from '../kit';
import { SHEET, cssB, cssMenuItem, cssNote, cssT, type Taps } from './base';
import { cssBox, cssText, cssWH } from '../tokens';
import { allSurahs, allowMobileData, downloadProgress, estimateBytes, freeSpace, keptInfo, mobileDataAllowed, resumeDownloads, setFavourite, wantedSurahs } from '../../data/reciterDownload';
import { loadMeta, type SurahMeta } from '../../data/quran';
import { reciterCredit, type Reciter } from '../../data/reciters';
import { haptic, toast } from '../../ui/dom';
import { surahName, t } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { mb, statusText } from '../../ui/favourite';

const F = ['sheet bottom fav-sheet'];
/** .sheet-head: the h2 and its ✕ .icon-btn */
export function sheetHead(tp: Taps, title: string, close: () => void, within = F): N {
  const H = [...within, 'sheet-head'], [w, h] = cssWH('icon-btn', H);
  return row({ ...cssB('sheet-head', within), al: 'c' },
    cssT(title, '<h2>', H, { grow: 1, ln: 2 }),
    row({ ...cssB('icon-btn', H), w, h, r: w / 2, jc: 'c', al: 'c', tap: tp.on(() => { haptic(6); close(); }), label: t('common.close') }, cssT('✕', 'icon-btn', H, { ln: 1 })));
}
/** a tick box as the web's checkbox in a .menu-item: the accent square with a white tick, or an empty outlined one */
function tick(on: boolean): N {
  const c = cssText('menu-item', [...F, 'menu']).c ?? '#ff1f2328', acc = cssBox('chip on', SHEET).bg ?? '#ff0a6e55';
  return colN({ w: 20, h: 20, r: 5, bg: on ? acc : undefined, bd: on ? undefined : [2, c.replace(/^#ff/, '#73')], jc: 'c', al: 'c' },
    on ? cssT('✓', 'menu-item', [...F, 'menu'], { c: '#ffffffff', z: 14, wt: 900, ln: 1 }) : null);
}

/** "Download {name}?": how much to keep, each with its size, then a juz or surah list to tick. */
export function askDownloadN(r: Reciter, surah: number | null, onChange: () => void) {
  const all = allSurahs(r), amma = all.filter((s) => s >= 78);
  type Mode = 'menu' | 'juz' | 'surahs';
  let mode: Mode = 'menu', meta: SurahMeta[] | null = null, juzOf: ((j: number) => number[]) | null = null, free: number | null = null;
  const sizes = new Map<string, number>();
  const ticked = new Set<number>();
  const size = (key: string, list: number[]) => {
    if (!sizes.has(key)) { sizes.set(key, -1); void estimateBytes(r, list).then((b) => { sizes.set(key, b); void sh.update(); }); }
    const b = sizes.get(key)!;
    return b < 0 ? '…' : t('fav.about', { size: mb(b) });
  };
  void freeSpace().then((b) => { free = b; void sh.update(); });
  void loadMeta().then((m) => { meta = m; });
  const pick = async (surahs: number[]) => {
    await setFavourite(r.id, surahs);
    sh.close();
    onChange();
    if (surahs.length) {
      toast(t(keptInfo(r.id).waiting ? 'fav.startedWait' : 'fav.started', { name: r.short }));
      manageFavouriteN(r, surah, onChange);
    }
  };
  const chosen = () => mode === 'juz' ? [...new Set([...ticked].flatMap((j) => juzOf!(j)))] : [...ticked];
  const sh = nativeSheet(async (tp, _L, close) => {
    const M = [...F, 'menu'];
    const opt = (key: string, label: string, list: number[]) => row({ ...cssBox('menu-item fav-opt', M), d: 'c', al: 's', gap: 2, k: key, tap: tp.on(() => { haptic(6); void pick(list); }), label },
      cssT(label, '<span>', [...M, 'menu-item fav-opt'], { ln: 2 }), cssT(size(key, list), '<span> muted small', [...M, 'menu-item fav-opt'], { ln: 1 }));
    const head = sheetHead(tp, t('fav.title', { name: reciterCredit(r) }), close);
    if (mode === 'menu' || !meta) {
      return colN({ gap: 0 }, head,
        cssNote(t('fav.help')),
        free !== null ? colN({ p: [12, 0, 0, 0] }, cssNote(t('fav.free', { size: mb(free) }))) : null,
        colN(cssB('menu', F),
          opt('whole', t('fav.whole'), all),
          amma.length ? opt('amma', t('fav.amma'), amma) : null,
          surah && all.includes(surah) ? opt('this', t('fav.this'), [surah]) : null,
          cssMenuItem(t('fav.chooseJuz'), tp.on(() => { haptic(6); void openJuz(); })),
          cssMenuItem(t('fav.choose'), tp.on(() => { haptic(6); ticked.clear(); wantedSurahs(r.id).forEach((s) => ticked.add(s)); mode = 'surahs'; void sh.update(); })),
          cssMenuItem(t('fav.starOnly'), tp.on(() => { haptic(6); void pick([]); }))));
    }
    // the tick list (.sheet-scroll.fav-list) and .fav-go: the size and Download
    const LI = [...F, 'sheet-scroll fav-list'];
    const items = mode === 'juz'
      ? Array.from({ length: 30 }, (_, i) => i + 1).filter((j) => juzOf!(j).length).map((j) => {
        const ss = juzOf!(j);
        return [j, `${t('pl.juzN', { n: j })} · ${surahName(meta![ss[0] - 1])}${ss.length > 1 ? ` – ${surahName(meta![ss[ss.length - 1] - 1])}` : ''}`] as const;
      })
      : all.map((s) => [s, `${s}. ${surahName(meta![s - 1])}`] as const);
    const list = chosen();
    const go = cssBox('primary brand-btn', [...F, 'fav-go']);
    return colN({ gap: 0 }, head,
      colN({ gap: 2 }, ...items.map(([k, label]) => row({ ...cssBox('menu-item', LI), k: `t${k}`, al: 'c', gap: 12, tap: tp.on(() => { haptic(6); if (ticked.has(k)) ticked.delete(k); else ticked.add(k); void sh.update(); }), label },
        tick(ticked.has(k)), cssT(label, 'menu-item', LI, { grow: 1, ln: 2 })))),
      row({ ...cssB('fav-go', F), jc: 'b', al: 'c' },
        cssT(list.length ? size(`l:${list.join(',')}`, list) : '', '<span> muted small', [...F, 'fav-go'], { ln: 1, grow: 1 }),
        row({ ...go, fit: true, op: list.length ? 1 : 0.5, tap: list.length ? tp.on(() => { haptic(); void pick(chosen()); }) : undefined, label: t('fav.download') },
          cssT(t('fav.download'), 'primary brand-btn', [...F, 'fav-go'], { ln: 1 }))));
  }, undefined, true);
  async function openJuz() {
    const div = await (await import('../../data/search')).loadDivisions();
    meta ??= await loadMeta();
    const has = new Set(all);
    juzOf = (j: number) => {
      const [s0] = div.juz[j - 1];
      const next = div.juz[j];
      const s1 = next ? (next[1] === 1 ? next[0] - 1 : next[0]) : 114;
      return Array.from({ length: s1 - s0 + 1 }, (_, i) => s0 + i).filter((x) => has.has(x));
    };
    ticked.clear(); mode = 'juz'; void sh.update();
  }
  return sh;
}

/** A favourite's sheet: the status line, the bar, Resume / mobile data, Download more, Remove. */
export function manageFavouriteN(r: Reciter, surah: number | null, onChange: () => void) {
  let meta: SurahMeta[] | null = null;
  void loadMeta().then((m) => { meta = m; void sh.update(); });
  const sh = nativeSheet((tp, L, close) => {
    const k = keptInfo(r.id), p = k.running ? downloadProgress(r.id) : null;
    let f = k.wanted ? k.kept / k.wanted : 0;
    if (p && p.left !== null && p.bytes > 0) f = Math.max(f, k.bytes / Math.max(1, k.bytes + p.left));
    const barB = cssB('fav-bar', F), fillB = cssB('fav-fill', [...F, 'fav-bar']);
    const M = [...F, 'menu'], A = [...F, 'fav-actions'];
    const chip = (label: string, f2: () => void) => row({ ...cssB('chip', A), fit: true, tap: tp.on(() => { haptic(6); f2(); void sh.update(); }), label }, cssT(label, 'chip', A, { ln: 1 }));
    const acts = [
      k.paused ? chip(t('fav.resume'), () => resumeDownloads()) : null,
      !k.paused && k.waiting && navigator.onLine && !mobileDataAllowed() && k.kept < k.wanted ? chip(t('fav.mobile'), () => allowMobileData()) : null,
    ].filter(Boolean) as N[];
    return colN({ gap: 0 },
      sheetHead(tp, reciterCredit(r), close),
      colN({ p: [14, 0, 14, 0] }, cssT(statusText(r, meta), '<p>', F, {})),
      !k.wanted || k.kept === k.wanted ? null : row({ ...barB, h: 8, r: 4, bg: barB.bg ?? L.line, p: [0, 0, 0, 0], clip: true, al: 's' },
        colN({ h: 8, r: 4, pw: Math.max(0.001, f), bg: fillB.bg ?? L.accent, g: fillB.g })),
      acts.length ? row({ ...cssB('fav-actions', F), wrap: true, gap: 8 }, ...acts) : null,
      colN(cssB('menu', F),
        cssMenuItem(t('fav.more'), tp.on(() => { haptic(6); close(); askDownloadN(r, surah, onChange); })),
        row({ ...cssBox('menu-item danger', M), tap: tp.on(async () => { haptic(6); await setFavourite(r.id, null); close(); onChange(); }), label: t('fav.remove') },
          cssT(t('fav.remove'), 'menu-item danger', M, { grow: 1, ln: 1 }))));
  }, () => { removeEventListener('favourites-changed', up); clearInterval(timer); });
  const up = () => void sh.update();
  addEventListener('favourites-changed', up);
  const timer = window.setInterval(up, 1000); // the time left counts down between updates
  return sh;
}
