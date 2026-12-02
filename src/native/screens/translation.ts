// The translation reading view (#/s/N when the reader picked Translation) laid out by the phone from the bundled text
// (docs/native.md): a card per ayah with the Arabic in the Quran font (whole, never cut, rule 1), its translation and
// reference, and "Tafsir" folding open the published tafsir as written (picker of Quran.com's library, credited, linked).
// Hold an ayah to select it, tap another to extend; the selection bar is the phone's own (readerBars.ts) driven by the
// same selection logic as the web view.
import { canvasMeasure, colN, lay, row, safe, type N } from '../nativeUi';
import { Taps, alpha, mix, surface, svgArt, tx, img, type Built, type Look } from './base';
import { loadMeta, surahText, surahTranslation, type SurahMeta } from '../../data/quran';
import { currentTranslation, translationInfo } from '../../data/translations';
import { feature } from '../../features';
import { selectionController, type Sel } from '../../ui/selection';
import { setReaderMode } from '../../ui/prefs';
import { haptic } from '../../ui/dom';
import { dir, lang, surahMeaning, surahName, t } from '../../i18n';
import type { Tafsir, TafsirBlock, TafsirSource } from '../../data/tafsir';

const SIZES = [1, 1.15, 1.3, 1.5, 0.9];
const readSize = () => { try { const v = Number(localStorage.getItem('readerText')); return SIZES.includes(v) ? v : 1; } catch { return 1; } };
const span = (v: string[]) => {
  if (v.length < 2) return v[0] ?? '';
  const [s, a] = v[0].split(':');
  return `${s}:${a}–${v[v.length - 1].split(':')[1]}`;
};

type TState = { open: boolean; loading?: boolean; failed?: boolean; src?: TafsirSource; x?: Tafsir; blocks?: TafsirBlock[]; picking?: boolean };

export function mount(root: HTMLElement, n: number, focusAyah?: number): () => void {
  let meta: SurahMeta[] | null = null, arabic: string[] = [], tr: string[] = [];
  let sel: Sel | null = null;
  const taf = new Map<number, TState>();
  let firstAt: number | undefined;
  let laidOnce = false;
  // The selection logic of the web view, without its gestures (the phone reports holds and taps).
  let ctl: ReturnType<typeof selectionController> | null = null;
  const area = document.createElement('div');

  async function openTafsir(a: number, pick?: number) {
    const st = taf.get(a) ?? { open: true };
    st.open = true; st.loading = true; st.failed = false; st.picking = false;
    taf.set(a, st);
    scr.paint();
    try {
      const m = await import('../../data/tafsir');
      if (pick) m.pickTafsir(pick);
      const src = m.chosenTafsir(lang());
      const x = await m.loadTafsir(src, n, a);
      Object.assign(st, { loading: false, src, x, blocks: x.html ? m.tafsirBlocks(x.html) : [] });
    } catch { Object.assign(st, { loading: false, failed: true }); }
    scr.paint();
  }

  const scr = surface(`reader-${n}`, root, async (tp, L) => {
    if (!meta) {
      const info0 = translationInfo(currentTranslation());
      [meta, arabic, tr] = await Promise.all([loadMeta(), surahText(n), surahTranslation(n, info0.id)]);
      ctl = selectionController({
        meta, area, paint: (x) => { sel = x; scr.paint(); },
        onReflect: (x) => { ctl?.clear(); void import('../../ui/reflections').then((m) => m.openReflection(meta!, x.surah, x.lo)); },
        onMemorise: (x) => { ctl?.clear(); location.hash = `#/learn/${x.surah}/m${x.lo}-${x.hi}`; },
      });
      root.append(ctl.bar);
    }
    const s = meta[n - 1];
    const info = translationInfo(currentTranslation());
    const k = readSize();
    const backK = await svgArt(`back:${dir()}`, dir() === 'rtl' ? '<path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
      : '<path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>', 22, 22, L.text);
    const pill = (label: string, tap: string, ...kids: N[]) => row({ p: [7, 12, 7, 12], r: 99, fit: true, gap: 2, al: 'e', bg: L.card, bd: [1.5, L.line], tap, label }, ...kids);
    const top = row({ p: [safe().t + 8, 10, 10, 10], gap: 6, bg: L.bg, edge: [2, L.line] },
      row({ w: 42, h: 42, r: 21, jc: 'c', tap: tp.on(() => { haptic(6); location.hash = '#/'; }), label: t('mushaf.allSurahs') }, img(backK, 22)),
      colN({ grow: 1, gap: 2 },
        tx(t('common.surahTitle', { n: s.n, name: surahName(s) }), 18, L.text, { wt: 900, ln: 1 }),
        tx(t('list.surahInfo', { tr: surahMeaning(s), n: s.ayahs }), 12, L.muted, { ln: 1 })),
      pill(t('reader.textSize'), tp.on(() => {
        haptic(6);
        const v = SIZES[(SIZES.indexOf(readSize()) + 1) % SIZES.length];
        try { localStorage.setItem('readerText', String(v)); } catch { /* ignore */ }
        document.documentElement.style.setProperty('--reader-scale', String(v));
        scr.paint();
      }), tx('A', 13, L.text, { wt: 800 }), tx('A', 18, L.text, { wt: 900 })),
      pill(t('reader.mushaf'), tp.on(() => { haptic(6); setReaderMode('mushaf'); window.dispatchEvent(new HashChangeEvent('hashchange')); }), tx(t('reader.mushaf'), 14, L.text, { wt: 800 })));

    const selBg = mix(L.accent, L.card, L.dark ? 0.18 : 0.1);
    const cards: N[] = arabic.map((text, i) => {
      const a = i + 1, on = !!sel && a >= sel.lo && a <= sel.hi;
      const hold = tp.on(() => { haptic(12); ctl?.select(n, a); });
      const tap = tp.on(() => { if (sel) { haptic(6); ctl?.extend(a); } });
      return colN({ k: `a${a}`, id: `a${a}`, gap: 10, p: [16, 16, 12, 16], r: 18, bg: on ? selBg : L.card, bd: [on ? 2 : 1.5, on ? L.accent : L.line], edge: [3, on ? L.accent : L.line], tap, hold, label: `${n}:${a}` },
        tx(text, Math.round(28 * k), L.text, { f: 'q', wt: 400, rtl: true, ta: 'e', lh: Math.round(28 * k * 1.95) }),
        row({ gap: 8, al: 's', rtl: info.dir === 'rtl' },
          colN({ p: [2, 7, 2, 7], r: 8, fit: true, bg: alpha(L.accent, L.dark ? 0.2 : 0.12), rtl: false }, tx(`${n}:${a}`, 12, L.accent, { wt: 900 })),
          tx(tr[i] ?? '', Math.round(16 * k), L.text, { wt: 600, grow: 1, lh: Math.round(16 * k * 1.5), rtl: info.dir === 'rtl' })),
        feature('tafsir') ? tafsirPart(tp, L, a) : null);
    });
    const body = colN({ p: [12, 14, 170, 14], gap: 12 },
      tx(t('reader.hint'), 13, L.muted, { ta: 'c' }),
      ...cards);
    // Opens on the ayah asked for: its place worked out by the same layout the phone uses.
    if (!laidOnce && focusAyah && focusAyah > 1) {
      const cx = document.createElement('canvas').getContext('2d');
      if (cx) {
        const b = lay(body, innerWidth, canvasMeasure(cx), dir() === 'rtl');
        const at = b.kids?.[focusAyah];
        if (at) firstAt = Math.max(0, at.y - innerHeight / 3);
      }
    }
    laidOnce = true;
    return { top, body, at: firstAt } satisfies Built;
  }, ['theme-changed', 'translation-changed', 'bars-moved']);

  function tafsirPart(tp: Taps, L: Look, a: number): N {
    const st = taf.get(a);
    const link = row({ p: [6, 0, 2, 0], gap: 6, fit: true, label: t('tafsir.link'), tap: tp.on(() => {
      haptic(6);
      if (st?.open) { st.open = false; scr.paint(); } else void openTafsir(a);
    }) }, tx(t('tafsir.link'), 14, L.accent, { wt: 800 }), tx(st?.open ? '▴' : '▾', 13, L.accent, { wt: 900 }));
    if (!st?.open) return link;
    const kids: (N | null)[] = [link];
    if (st.loading) kids.push(tx(t('common.loading'), 13, L.muted));
    else if (st.failed || !st.src || !st.x) kids.push(tx(t('tafsir.failed'), 13, L.muted));
    else {
      const src = st.src, x = st.x, rtl = ['ar', 'ur', 'fa', 'ps', 'ku', 'ckb'].includes(src.lang);
      kids.push(row({ gap: 6, wrap: true, jc: 's' },
        row({ p: [5, 10, 5, 10], r: 99, fit: true, bg: L.soft, bd: [1.5, L.line], label: t('tafsir.pick'), tap: tp.on(() => { haptic(6); st.picking = !st.picking; scr.paint(); }) },
          tx(`${src.name} ▾`, 13, L.text, { wt: 800 })),
        tx(`${src.by} · Quran.com`, 12, L.muted)));
      if (st.picking) {
        kids.push(colN({ gap: 6, p: [4, 0, 4, 0] }, ...TAFSIR_LIST().map((o) => row({ k: `t${o.id}`, p: [9, 12, 9, 12], r: 12, bg: o.id === src.id ? mix(L.accent, L.card, 0.15) : L.soft, bd: [1.5, o.id === src.id ? L.accent : L.line],
          tap: tp.on(() => { haptic(6); void openTafsir(a, o.id); }), label: o.name }, tx(o.name, 14, L.text, { wt: 700, grow: 1 }), tx(o.lang.toUpperCase(), 11, L.muted, { wt: 900 })))));
      }
      if (x.verses.length > 1) kids.push(tx(t('tafsir.explains', { ref: span(x.verses) }), 13, L.muted));
      if (!st.blocks?.length) kids.push(tx(t('tafsir.none'), 13, L.muted));
      for (const b of st.blocks ?? []) {
        const ar = b.ar || rtl;
        kids.push(b.ar
          ? tx(b.text, 22, L.text, { f: 'q', wt: 400, rtl: true, ta: 'e', lh: 40 })
          : tx(b.li ? `• ${b.text}` : b.text, b.head ? 16 : 15, L.text, { wt: b.head ? 900 : 500, lh: b.head ? 22 : 23, rtl: ar, ta: ar ? 'e' : 's' }));
      }
      kids.push(row({ p: [6, 0, 2, 0], fit: true, label: t('tafsir.source'), tap: tp.on(() => { window.open(`https://quran.com/${n}:${a}/tafsirs/${src.slug}`, '_blank', 'noopener'); }) },
        tx(t('tafsir.source'), 14, L.accent, { wt: 800 })));
    }
    return colN({ gap: 8, p: [10, 12, 12, 12], r: 14, bg: L.soft, bd: [1.5, L.line] }, ...kids);
  }
  let TAFSIRS: TafsirSource[] = [];
  const TAFSIR_LIST = () => TAFSIRS;
  void import('../../data/tafsir').then((m) => { TAFSIRS = m.TAFSIRS; });

  return () => { ctl?.destroy(); scr.gone(); };
}
