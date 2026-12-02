// Drafts (#/drafts) laid out by the phone from the drafts store (docs/native.md): each reel's thumbnail, reference, reciter
// and when it was edited; tap to keep editing, ✕ asks before deleting. Empty: make today's reel or choose ayat.
import { colN, row, safe, type N } from '../nativeUi';
import { alpha, imageArt, img, surface, svgArt, tx, type Built } from './base';
import { deleteDraft, draftHash, listDrafts, type Draft } from '../../data/drafts';
import { loadMeta } from '../../data/quran';
import { reciterById } from '../../data/reciters';
import { todaysAyah } from '../../data/daily';
import { tabBar } from '../../ui/tabs';
import { haptic, toast } from '../../ui/dom';
import { dir, locale, t, uiRef } from '../../i18n';

function ago(at: number) {
  const s = (Date.now() - at) / 1000;
  if (s < 60) return t('dr.justNow');
  if (s < 3600) return t('dr.minAgo', { n: Math.floor(s / 60) });
  if (s < 86400) return t('dr.hAgo', { n: Math.floor(s / 3600) });
  if (s < 7 * 86400) return t('dr.dAgo', { n: Math.floor(s / 86400) });
  return new Date(at).toLocaleDateString(locale());
}

export function mount(root: HTMLElement): () => void {
  root.append(tabBar('create'));
  const urls = new Map<string, string>();
  let drafts: Draft[] | null = null;
  let ask: Draft | null = null;
  const thumbUrl = (d: Draft) => {
    if (!d.thumb) return '';
    const k = `${d.id}:${d.updated}`;
    let u = urls.get(k);
    if (!u) { u = URL.createObjectURL(d.thumb); urls.set(k, u); }
    return u;
  };
  const scr = surface('drafts', root, async (tp, L) => {
    const [meta, list] = await Promise.all([loadMeta(), drafts ? Promise.resolve(drafts) : listDrafts().catch(() => [] as Draft[])]);
    drafts = list;
    const backK = await svgArt(`back:${dir()}`, dir() === 'rtl' ? '<path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
      : '<path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>', 22, 22, L.text);
    const top = row({ p: [safe().t + 8, 12, 10, 12], gap: 8, bg: L.bg },
      row({ w: 42, h: 42, r: 21, jc: 'c', tap: tp.on(() => { haptic(6); location.hash = '#/'; }), label: t('mushaf.allSurahs') }, img(backK, 22)),
      colN({ grow: 1, gap: 2 }, tx(t('list.drafts'), 24, L.text, { wt: 900 }), tx(t('dr.sub'), 13, L.muted)));
    if (!list.length) {
      return { top, body: colN({ p: [60, 24, 150, 24], gap: 14, al: 'c' },
        tx(t('dr.empty'), 16, L.muted, { ta: 'c', lh: 22 }),
        row({ p: [14, 22, 14, 22], r: 16, fit: true, bg: L.accent, edge: [4, alpha(L.text, 0.25)], label: t('dr.make'),
          tap: tp.on(() => { haptic(); void todaysAyah().then((d) => { location.hash = d ? `#/reel/${d.s}/${d.from}-${d.to}` : '#/'; }); }) },
        tx(t('dr.make'), 16, L.ink, { wt: 900 })),
        row({ p: [10, 18, 10, 18], r: 99, fit: true, bg: L.card, bd: [1.5, L.line], label: t('dr.choose'),
          tap: tp.on(() => { haptic(6); void import('../../ui/ayahPicker').then((m) => m.openAyahPicker()); }) }, tx(t('dr.choose'), 15, L.text, { wt: 800 }))) } satisfies Built;
    }
    const W = Math.floor((innerWidth - 16 * 2 - 12) / 2), H = Math.round(W * 16 / 9);
    const thumbs = await Promise.all(list.map((d) => { const u = thumbUrl(d); return u ? imageArt(u, W, H).catch(() => '') : Promise.resolve(''); }));
    const cards: N[] = list.map((d, i) => {
      const s = meta[d.project.surah - 1];
      const title = s ? uiRef(s, d.project.from, d.project.to) : `${d.project.surah}:${d.project.from}`;
      return colN({ k: `${d.id}:${d.updated}`, w: W, gap: 6, tap: tp.on(() => { haptic(6); location.hash = draftHash(d.project, d.id); }), label: title },
        colN({ w: W, h: H, r: 14, clip: true, bg: L.soft, bd: [1.5, L.line] },
          thumbs[i] ? img(thumbs[i], W, H) : null,
          row({ abs: [6, null, null, 6], w: 32, h: 32, r: 16, jc: 'c', bg: '#99000000', label: t('dr.delete'), tap: tp.on(() => { haptic(6); ask = d; scr.paint(); }) },
            tx('✕', 15, '#ffffffff', { wt: 900 }))),
        tx(title, 14, L.text, { wt: 800, ln: 2 }),
        d.project.series ? tx(t('ed.series-part', { k: d.project.series.part, n: d.project.series.of }), 12, L.muted) : null,
        tx(`${reciterById(d.project.reciterId).short} · ${ago(d.updated)}`, 12, L.muted, { ln: 1 }));
    });
    const rows: N[] = [];
    for (let i = 0; i < cards.length; i += 2) rows.push(row({ gap: 12, al: 's', k: `r${i}` }, cards[i], cards[i + 1] ?? null));
    let dock: N | undefined;
    if (ask) {
      const d = ask;
      dock = colN({ p: [18, 16, 16 + safe().b, 16], gap: 12, bg: L.card, r: [24, 24, 0, 0], bd: [1.5, L.line] },
        tx(t('dr.confirmDelete'), 18, L.text, { wt: 900 }),
        row({ bg: '#ffe5484d', edge: [4, '#ffb8323a'], r: 16, minH: 50, jc: 'c', label: t('dr.delete'), tap: tp.on(() => {
          ask = null;
          void deleteDraft(d.id).then(() => { drafts = (drafts ?? []).filter((x) => x.id !== d.id); scr.paint(); })
            .catch((e) => toast(t('dr.deleteFailed', { msg: e instanceof Error ? e.message : String(e) })));
        }) }, tx(t('dr.delete'), 16, '#ffffffff', { wt: 900 })),
        row({ bg: L.soft, edge: [4, L.line], bd: [2, L.line], r: 16, minH: 50, jc: 'c', label: t('common.cancel'), tap: tp.on(() => { ask = null; scr.paint(); }) },
          tx(t('common.cancel'), 16, L.text, { wt: 900 })));
    }
    return { top, body: colN({ p: [8, 16, 150, 16], gap: 16 }, ...rows), dock } satisfies Built;
  }, ['theme-changed', 'drafts-changed']);
  return () => { scr.gone(); urls.forEach((u) => URL.revokeObjectURL(u)); };
}
