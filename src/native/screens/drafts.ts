// Drafts (#/drafts) laid out by the phone from the drafts store (docs/native.md): each reel's thumbnail, reference, reciter
// and when it was edited; tap to keep editing, ✕ asks before deleting. Empty: make today's reel or choose ayat.
import { colN, row, safe, type N } from '../nativeUi';
import { alpha, css, iconArt, cssB, cssT, cssTopbar, imageArt, img, surface, svgArt, tx, type Built } from './base';
import { cssSize, cssVal, cssWH } from '../tokens';
import '../../ui/screens.css'; // the list screens' web look (read by cssB / cssT)
import { deleteDraft, draftHash, listDrafts, type Draft } from '../../data/drafts';
import { loadMeta } from '../../data/quran';
import { reciterById } from '../../data/reciters';
import { todaysAyah } from '../../data/daily';
import { tabBar } from '../../ui/tabs';
import { haptic, toast } from '../../ui/dom';
import { dir, locale, t, uiRef } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { myFigureCode } from '../../ui/actor';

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
    const top = cssTopbar(L, { key: backK, tap: tp.on(() => { haptic(6); location.hash = '#/'; }), label: t('mushaf.allSurahs') }, t('list.drafts'), t('dr.sub'));
    if (!list.length) {
      // .empty.empty-glow.dr-empty: the line, the brand button, the chip
      const E = ['screen', 'empty empty-glow dr-empty'];
      const sparkK = await iconArt('sparkle', 18, '#ffffffff');
      // its glow: radial-gradient(closest-side, colour, transparent) — a picture of it laid over the whole box
      // (cssVal gives a value holding a colour back as that colour, #aarrggbb)
      const gv = cssVal('empty empty-glow dr-empty', ['screen'], 'background-image');
      const gc = /^#[0-9a-f]{8}$/i.test(gv) ? css(gv) : /rgba?\([^)]*\)/i.exec(gv)?.[0] ?? 'rgba(255,107,74,.16)';
      const glowK = await svgArt(`dr-glow:${gc}`, `<defs><radialGradient id="drglow" r=".5"><stop offset="0" stop-color="${gc}"/><stop offset="1" stop-color="${gc}" stop-opacity="0"/></radialGradient></defs><rect width="100" height="100" fill="url(#drglow)"/>`, 300, 300, '#ffffffff', '0 0 100 100');
      const mt = cssSize('empty empty-glow dr-empty', ['screen']).mt;
      return { top, body: colN({ ...cssB('screen'), p: [mt, cssB('screen').p?.[1] ?? 16, 0, cssB('screen').p?.[3] ?? 16] }, colN({ ...cssB('empty empty-glow dr-empty', ['screen']), al: 'c', g: undefined },
        glowK ? { t: 'i', img: glowK, abs: [0, 0, 0, 0] } as N : null,
        // .dr-empty-who: the coral clapperboard tile, the user's character standing in front of it
        await (async () => {
          const code = myFigureCode(), filmK = await iconArt('film', code ? 30 : 34, '#ffffffff');
          const tile = (z: number, o: Partial<N>) => colN({ w: z, h: z, r: z * 2 / 7, bg: '#ffff6b4a', edge: [5, '#ffc94a2d'], al: 'c', jc: 'c', ...o }, img(filmK, code ? 30 : 34));
          return code ? colN({ w: 120, h: 124, al: 'c', jc: 'e' }, tile(60, { abs: [4, dir() === 'rtl' ? null : -10, null, dir() === 'rtl' ? -10 : null] }), tp.actor('empty', code, 100, 118))
            : colN({ w: 120, h: 124, al: 'c', jc: 'c' }, tile(84, {}));
        })(),
        colN({ p: [cssSize('<p> muted', E).mt, 0, cssSize('<p> muted', E).mt, 0], al: 'c' }, cssT(t('dr.empty'), '<p> muted', E, { ta: 'c' })),
        row({ ...cssB('primary brand-btn', E), fit: true, label: t('dr.make'),
          tap: tp.on(() => { haptic(); void todaysAyah().then((d) => { location.hash = d ? `#/reel/${d.s}/${d.from}-${d.to}` : '#/'; }); }) },
        img(sparkK, 18), cssT(t('dr.make'), 'primary brand-btn', E, { ln: 1 })),
        row({ ...cssB('chip', E), fit: true, label: t('dr.choose'),
          tap: tp.on(() => { haptic(6); void import('../../ui/ayahPicker').then((m) => m.openAyahPicker()); }) }, cssT(t('dr.choose'), 'chip', E, { ln: 1 })))) } satisfies Built;
    }
    const grid = cssB('draft-grid', ['screen']), gg = grid.gap ?? 14;
    const W = Math.floor((innerWidth - 16 * 2 - gg) / 2), H = Math.round(W * 16 / 9);
    const thumbs = await Promise.all(list.map((d) => { const u = thumbUrl(d); return u ? imageArt(u, W, H).catch(() => '') : Promise.resolve(''); }));
    const DO = ['screen', 'draft-grid', 'draft', 'draft-open'], delW = cssWH('bg-del draft-del', ['draft'])[0] || 24;
    const cards: N[] = list.map((d, i) => {
      const s = meta[d.project.surah - 1];
      const title = s ? uiRef(s, d.project.from, d.project.to) : `${d.project.surah}:${d.project.from}`;
      return colN({ k: `${d.id}:${d.updated}`, w: W, gap: cssB('draft-open', ['draft']).gap ?? 4, tap: tp.on(() => { haptic(6); location.hash = draftHash(d.project, d.id); }), label: title },
        colN({ ...cssB('draft-thumb', DO), w: W, h: H, clip: true },
          thumbs[i] ? img(thumbs[i], W, H) : null,
          row({ ...cssB('bg-del draft-del', ['draft']), abs: [6, null, null, 6], w: delW, h: delW, r: delW / 2, jc: 'c', label: t('dr.delete'), tap: tp.on(() => { haptic(6); ask = d; scr.paint(); }) },
            cssT('✕', 'bg-del draft-del', ['draft'], { ln: 1 }))),
        cssT(title, '<strong>', DO, { ln: 2, p: [4, 0, 0, 0] }),
        d.project.series ? cssT(t('ed.series-part', { k: d.project.series.part, n: d.project.series.of }), '~ muted small', DO) : null,
        cssT(`${reciterById(d.project.reciterId).short} · ${ago(d.updated)}`, '~ muted small', DO, { ln: 1 }));
    });
    const rows: N[] = [];
    for (let i = 0; i < cards.length; i += 2) rows.push(row({ gap: gg, al: 's', k: `r${i}` }, cards[i], cards[i + 1] ?? null));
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
    return { top, body: colN({ p: [grid.p?.[0] ?? 8, 16, 150, 16], gap: gg }, ...rows), dock } satisfies Built;
  }, ['theme-changed', 'drafts-changed']);
  return () => { scr.gone(); urls.forEach((u) => URL.revokeObjectURL(u)); };
}
