import { icon } from './icons';
import { todaysAyah } from '../data/daily';
// Drafts list: reels saved while being edited, newest first. Tap to keep editing; ✕ deletes.
import './screens.css';
import { deleteDraft, draftHash, listDrafts, type Draft } from '../data/drafts';
import { loadMeta } from '../data/quran';
import { reciterById } from '../data/reciters';
import { h, toast } from './dom';
import { tabBar } from './tabs';
import { locale, t, uiRef } from '../i18n';
import '../i18n/late'; // the English strings outside the first page

function ago(at: number) {
  const s = (Date.now() - at) / 1000;
  if (s < 60) return t('dr.justNow');
  if (s < 3600) return t('dr.minAgo', { n: Math.floor(s / 60) });
  if (s < 86400) return t('dr.hAgo', { n: Math.floor(s / 3600) });
  if (s < 7 * 86400) return t('dr.dAgo', { n: Math.floor(s / 86400) });
  return new Date(at).toLocaleDateString(locale());
}

export async function showDrafts(root: HTMLElement): Promise<() => void> {
  const [meta, drafts] = await Promise.all([loadMeta(), listDrafts().catch(() => [] as Draft[])]);
  const urls: string[] = [];
  const grid = h('div', { class: 'draft-grid' });

  const card = (d: Draft) => {
    const s = meta[d.project.surah - 1];
    const thumb = d.thumb ? URL.createObjectURL(d.thumb) : '';
    if (thumb) urls.push(thumb);
    const el = h('div', { class: 'draft' },
      h('a', { class: 'draft-open', href: draftHash(d.project, d.id) },
        h('span', { class: 'draft-thumb', style: thumb ? `background-image:url("${thumb}")` : '' }),
        h('strong', {}, s ? uiRef(s, d.project.from, d.project.to) : `${d.project.surah}:${d.project.from}`,
          d.project.series ? h('span', { class: 'muted small' }, ` · ${t('ed.series-part', { k: d.project.series.part, n: d.project.series.of })}`) : null),
        h('span', { class: 'muted small' }, `${reciterById(d.project.reciterId).short} · ${ago(d.updated)}`)),
      h('button', {
        class: 'bg-del draft-del', 'aria-label': t('dr.delete'), title: t('dr.delete'),
        onclick: async () => {
          if (!confirm(t('dr.confirmDelete'))) return;
          await deleteDraft(d.id).catch((e) => toast(t('dr.deleteFailed', { msg: e instanceof Error ? e.message : String(e) })));
          el.remove();
          if (!grid.childElementCount) grid.replaceWith(empty());
        },
      }, '✕'));
    return el;
  };
  // F16: an empty list offers the next tap, not only a sentence about it.
  // the user's character with a clapperboard picture behind it (Marwan 2026-12-05: no empty screen without one)
  const who = () => {
    const pic = h('div', { class: 'dr-empty-who' }, h('span', { class: 'dr-empty-ic' }, icon('film', 34)));
    void import('./actor').then((m) => { const a = m.actor('dr-empty-fig'); if (a) { pic.replaceChildren(h('span', { class: 'dr-empty-ic back' }, icon('film', 30)), a.el); } });
    return pic;
  };
  const empty = () => h('div', { class: 'empty empty-glow dr-empty' },
    who(),
    h('p', { class: 'muted' }, t('dr.empty')),
    h('button', { class: 'primary brand-btn', onclick: () => void todaysAyah().then((d) => { location.hash = d ? `#/reel/${d.s}/${d.from}-${d.to}` : '#/'; }) },
      icon('sparkle', 18), t('dr.make')),
    h('button', { class: 'chip', onclick: () => void import('./ayahPicker').then((m) => m.openAyahPicker()) }, t('dr.choose')));

  grid.append(...drafts.map(card));
  root.append(
    h('header', { class: 'topbar' },
      h('a', { class: 'icon-btn back-btn', href: '#/', 'aria-label': t('mushaf.allSurahs') }, icon('back', 22)),
      h('div', { class: 'brand' }, h('h1', {}, t('list.drafts')), h('p', { class: 'muted' }, t('dr.sub')))),
    drafts.length ? grid : empty(),
    tabBar('create'),
  );
  return () => urls.forEach((u) => URL.revokeObjectURL(u));
}
