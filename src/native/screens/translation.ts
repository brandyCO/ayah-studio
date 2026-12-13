// The translation reading view (#/s/N when the reader picked Translation) laid out by the phone from the bundled text
// (docs/native.md): a card per ayah with the Arabic in the Quran font (whole, never cut, rule 1), its translation and
// reference, and "Tafsir" folding open the published tafsir as written (picker of Quran.com's library, credited, linked).
// Hold an ayah to select it, tap another to extend; the selection bar is the phone's own (readerBars.ts) driven by the
// same selection logic as the web view.
import { colN, kitLineH, lay, row, safe, textScale, txt, type Measure, type N } from '../nativeUi';
import { cssWH, cssText, resetTokens } from '../tokens';
import { Taps, alpha, cssB, cssT, mix, surface, svgArt, tx, img, ui, type Built, type Look } from './base';
import { loadMeta, surahText, surahTranslation, type SurahMeta } from '../../data/quran';
import { currentTranslation, translationInfo } from '../../data/translations';
import { feature } from '../../features';
import { selectionController, type Sel } from '../../ui/selection';
import { setReaderMode } from '../../ui/prefs';
import { haptic } from '../../ui/dom';
import { dir, lang, surahMeaning, surahName, t } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import type { Tafsir, TafsirBlock, TafsirSource } from '../../data/tafsir';

const SIZES = [1, 1.15, 1.3, 1.5, 0.9];
const readSize = () => { try { const v = Number(localStorage.getItem('readerText')); return SIZES.includes(v) ? v : 1; } catch { return 1; } };
const span = (v: string[]) => {
  if (v.length < 2) return v[0] ?? '';
  const [s, a] = v[0].split(':');
  return `${s}:${a}–${v[v.length - 1].split(':')[1]}`;
};

type TState = { open: boolean; loading?: boolean; failed?: boolean; src?: TafsirSource; x?: Tafsir; blocks?: TafsirBlock[]; picking?: boolean };

/** Card heights per surah, kept for the next visit. */
const HEIGHTS = new Map<number, ({ key: string; h: number } | undefined)[]>();
/** The kit's text measure (canvasMeasure's wrapping) from cached word widths: the same lines, without measuring each
 *  growing line again (an ayah's words are measured once per font, so 286 cards lay out in a few ms). */
let fast: Measure | null = null;
export function quickMeasure(): Measure {
  const cx = document.createElement('canvas').getContext('2d')!;
  const cache = new Map<string, Map<string, number>>();
  const width = (font: string, s: string) => {
    let m = cache.get(font);
    if (!m) { m = new Map(); cache.set(font, m); }
    let w = m.get(s);
    if (w === undefined) { cx.font = font; w = cx.measureText(s).width; m.set(s, w); }
    return w;
  };
  return (n, maxW) => {
    const font = `${n.wt ?? 700} ${(n.z ?? 15) * textScale()}px ${n.f === 'q' ? 'UthmanicHafs' : 'Nunito, ArabicUI, sans-serif'}`;
    const lh = kitLineH(n);
    const words = (n.s ?? '').split(/\s+/).filter(Boolean);
    const sp = width(font, ' ');
    let lines = words.length ? 1 : 1, cur = 0, wide = 0;
    for (const w of words) {
      const ww = width(font, w);
      if (cur && cur + sp + ww > maxW + 0.5) { wide = Math.max(wide, cur); lines++; cur = ww; } else cur = cur ? cur + sp + ww : ww;
    }
    wide = Math.max(wide, cur);
    if (n.ln && lines > n.ln) lines = n.ln;
    return { w: Math.min(maxW, Math.ceil(wide)), h: lines * lh };
  };
}

export function mount(root: HTMLElement, n: number, focusAyah?: number): () => void {
  let meta: SurahMeta[] | null = null, arabic: string[] = [], tr: string[] = [];
  let sel: Sel | null = null;
  const taf = new Map<number, TState>();
  let firstAt: number | undefined;
  let laidOnce = false;
  // The selection logic of the web view, without its gestures (the phone reports holds and taps).
  let ctl: ReturnType<typeof selectionController> | null = null;
  const area = document.createElement('div');
  const heights = (HEIGHTS.get(n) ?? HEIGHTS.set(n, []).get(n))!;
  let tops: number[] = [], win: [number, number] = [0, 0], scrollY = 0;
  const measure = () => (fast ??= quickMeasure());
  // The rest of the cards measured while the phone is idle (nothing repainted: they are below the window).
  let idleT = 0;
  const idleMeasure = (m: (i: number) => number, known: (i: number) => number | undefined) => {
    clearTimeout(idleT);
    const step = () => {
      const t0 = performance.now();
      let i = 0;
      while (i < arabic.length && known(i) !== undefined) i++;
      for (; i < arabic.length && performance.now() - t0 < 6; i++) if (known(i) === undefined) m(i);
      if (i < arabic.length) idleT = window.setTimeout(step, 30);
    };
    idleT = window.setTimeout(step, 300);
  };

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
    // .topbar: the round back .icon-btn, .brand (h1 + p.muted), the size button and the Mushaf .chip, as the web
    const TB = ['screen', 'topbar'], bar = cssB('topbar', ['screen']), bp = bar.p ?? [10, 16, 10, 16];
    const [bw, bh] = cssWH('icon-btn back-btn', TB);
    const chip = cssB('chip', TB), chipT = cssText('chip', TB);
    const pill = (label: string, tap: string, ...kids: N[]) => row({ ...chip, fit: true, gap: 2, al: 'e', tap, label }, ...kids);
    const top = colN({ bg: L.bg, gap: 0 },
      row({ ...bar, p: [bp[0] + safe().t, bp[1], bp[2], bp[3]] },
        row({ ...cssB('icon-btn back-btn', TB), w: bw, h: bh, r: bw / 2, jc: 'c', al: 'c', tap: tp.on(() => { haptic(6); location.hash = '#/'; }), label: t('mushaf.allSurahs') }, img(backK, 22)),
        colN({ grow: 1, gap: 0 },
          cssT(t('common.surahTitle', { n: s.n, name: surahName(s) }), '<h1>', [...TB, 'brand'], { ln: 1 }),
          cssT(t('list.surahInfo', { tr: surahMeaning(s), n: s.ayahs }), '<p> muted', [...TB, 'brand'], { ln: 1 })),
        pill(t('reader.textSize'), tp.on(() => {
          haptic(6);
          const v = SIZES[(SIZES.indexOf(readSize()) + 1) % SIZES.length];
          try { localStorage.setItem('readerText', String(v)); } catch { /* ignore */ }
          document.documentElement.style.setProperty('--reader-scale', String(v));
          resetTokens();
          scr.paint();
        }), txt('A', { ...chipT, z: (chipT.z ?? 14) - 1, ln: 1 }), txt('A', { ...chipT, z: (chipT.z ?? 14) + 4, ln: 1 })),
        pill(t('reader.mushaf'), tp.on(() => { haptic(6); setReaderMode('mushaf'); window.dispatchEvent(new HashChangeEvent('hashchange')); }), txt(t('reader.mushaf'), { ...chipT, ln: 1 }))),
      colN({ h: 1, bg: L.line }));

    const selBg = mix(L.accent, L.card, L.dark ? 0.18 : 0.1);
    // .ayat > .ayah: .ayah-ar, then .ayah-en with its .ayah-num, as the web's reading view (sizes follow --reader-scale)
    const W = ['ayat'];
    // .ayah-en: the .ayah-num chip inline before the text (inline-block, margin-inline-end 8 px), so the text's first line
    // starts after it and the next lines run the full width: the chip laid over the start, the first line pushed by en spaces
    const NW = [...W, 'ayah', 'ayah-en'];
    const enBlock = (i: number, a: number, op?: number): N => {
      const r = info.dir === 'rtl', et = cssText('ayah-en', [...W, 'ayah']), z = et.z ?? 16, lh = et.lh ?? Math.round(z * 1.55);
      const chip = colN({ ...cssB('ayah-num', NW), fit: true, rtl: false }, cssT(`${n}:${a}`, 'ayah-num', NW, { ln: 1 }));
      const cb = lay(chip, cw, measure(), false), pad = '\u2002'.repeat(Math.ceil((cb.w + 8) / (z * 0.5)));
      return colN({ p: [8, 0, 0, 0], rtl: r, op },
        cssT(pad + (tr[i] ?? ''), 'ayah-en', [...W, 'ayah'], { rtl: r, ta: 's' }),
        { ...chip, abs: [8 + Math.max(0, (lh - cb.h) / 2), null, null, 0] } as N);
    };
    const card = (i: number): N => {
      const a = i + 1, on = !!sel && a >= sel.lo && a <= sel.hi;
      const hold = tp.on(() => { haptic(12); ctl?.select(n, a); });
      const tap = tp.on(() => { if (sel) { haptic(6); ctl?.extend(a); } });
      const box = cssB(on ? 'ayah sel' : 'ayah', W), en = cssB('ayah-en', [...W, 'ayah']);
      return colN({ ...box, k: `a${a}`, id: `a${a}`, gap: 0, tap, hold, label: `${n}:${a}` },
        // the end-of-ayah number never wraps away from the last word (the web's line breaker keeps them together)
        cssT(arabic[i].replace(/ (?=\S+$)/, '\u00a0'), 'ayah-ar', [...W, 'ayah'], { f: 'q', wt: 400, rtl: true, ta: 's' }),
        enBlock(i, a, en.op),
        feature('tafsir') ? tafsirPart(tp, L, a) : null);
    };
    // Only the ayat near the screen are in the tree (a long surah stays a short tree, so an update stays cheap); the
    // rest are spacers of their measured height, so the scroll place never moves. Heights come from the kit's own
    // layout and are kept until the card's content changes.
    const cw = innerWidth - 32, rtl = dir() === 'rtl';
    const tsig = (a: number) => { const st = taf.get(a); return st?.open ? `${st.loading ? 'l' : st.failed ? 'f' : `${st.src?.id}:${st.blocks?.length}:${st.x?.verses.length}`}${st.picking ? 'p' : ''}` : ''; };
    const keyOf = (i: number) => `${info.id}:${k}:${cw}:${tsig(i + 1)}`;
    const known = (i: number) => { const c = heights[i]; return c && c.key === keyOf(i) ? c.h : undefined; };
    const measureCard = (i: number) => { const h = lay(card(i), cw, measure(), rtl).h; heights[i] = { key: keyOf(i), h }; return h; };
    const hint = cssT(t('reader.hint'), 'hint muted', ['screen'], { ta: 'c' });
    const GAP = 10, hintH = lay(hint, cw, measure(), rtl).h, top0 = 15 + hintH + GAP;
    // Every card down to the end of the window is measured (the spacer above is then exact, so nothing ever moves);
    // the ones below stand in at the average until the idle pass measures them. Long work yields every ~8 ms.
    const view = innerHeight;
    const want = () => (!laidOnce && focusAyah && focusAyah > 1 ? Infinity : scrollY + view * 2.5);
    const hs: number[] = [];
    let y = top0, mark = performance.now();
    for (let i = 0; i < arabic.length; i++) {
      let h = known(i);
      if (h === undefined) {
        if (y > want() && !(focusAyah && !laidOnce && i < focusAyah + 8)) break;
        h = measureCard(i);
        if (performance.now() - mark > 8) { await new Promise((r) => setTimeout(r)); mark = performance.now(); }
      }
      hs.push(h);
      y += h + GAP;
      if (!laidOnce && focusAyah && focusAyah > 1 && i === focusAyah - 1) scrollY = Math.max(0, y - h - GAP - view / 3);
      if (y > scrollY + view * 2.5 && (!focusAyah || laidOnce || i >= focusAyah + 8) && known(i + 1) === undefined) break;
    }
    const measured = hs.length;
    const avg = measured ? hs.reduce((x, v) => x + v, 0) / measured : 300;
    for (let i = measured; i < arabic.length; i++) hs.push(known(i) ?? avg);
    tops = []; let y0 = top0;
    hs.forEach((h) => { tops.push(y0); y0 += h + GAP; });
    if (!laidOnce && focusAyah && focusAyah > 1) firstAt = scrollY;
    const from = Math.max(0, scrollY - view * 1.5), to = scrollY + view * 2.5;
    if (measured < arabic.length) idleMeasure(measureCard, known);
    let first = tops.findIndex((v, i) => v + hs[i] >= from);
    if (first < 0) first = Math.max(0, hs.length - 1);
    let last = first;
    while (last + 1 < measured && tops[last + 1] <= to) last++;
    win = [tops[first] ?? 0, (tops[last] ?? 0) + (hs[last] ?? 0)];
    const span = (a: number, b: number) => { let sum = 0; for (let i = a; i < b; i++) sum += hs[i] + GAP; return sum - GAP; };
    const body = colN({ p: [15, 16, 170, 16], gap: GAP },
      hint,
      first > 0 ? colN({ k: 'above', h: span(0, first) }) : null,
      ...Array.from({ length: last - first + 1 }, (_, j) => card(first + j)),
      last < hs.length - 1 ? colN({ k: 'below', h: span(last + 1, hs.length) }) : null);
    laidOnce = true;
    return { top, body, at: firstAt } satisfies Built;
  }, ['theme-changed', 'translation-changed', 'bars-moved']);

  function tafsirPart(tp: Taps, L: Look, a: number): N {
    const st = taf.get(a);
    const link = row({ p: [6, 0, 12, 0], gap: 6, /* .tafsir-wrap margin 2 0 8 + the button's padding 4 0 */ fit: true, label: t('tafsir.link'), tap: tp.on(() => {
      haptic(6);
      if (st?.open) { st.open = false; scr.paint(); } else void openTafsir(a);
    }) }, cssT(`${t('tafsir.link')} ${st?.open ? '▴' : '▾'}`, '<button> tafsir-link', ['ayah', 'tafsir-wrap'], { ln: 1 }));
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
    return colN({ ...cssB('tafsir', ['ayah', 'tafsir-wrap']), gap: 8 }, ...kids);
  }
  let TAFSIRS: TafsirSource[] = [];
  const TAFSIR_LIST = () => TAFSIRS;
  void import('../../data/tafsir').then((m) => { TAFSIRS = m.TAFSIRS; });

  // Scrolling moves the window of ayat in the tree when the screen nears its edge.
  let offScroll: { remove: () => void } | null = null, gone = false;
  void ui().addListener('scroll', (e) => {
    if (e.sid !== `reader-${n}`) return;
    scrollY = e.y;
    const view = innerHeight;
    const end = tops.length ? tops[tops.length - 1] : 0;
    if ((scrollY - win[0] < view * 0.5 && win[0] > (tops[0] ?? 0)) || (win[1] - (scrollY + view) < view * 0.5 && win[1] < end)) scr.paint();
  }).then((h) => { if (gone) h.remove(); else offScroll = h; }).catch(() => {});

  return () => { gone = true; clearTimeout(idleT); offScroll?.remove(); ctl?.destroy(); scr.gone(); };
}
