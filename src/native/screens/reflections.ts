// The reflections journal on the phone (docs/native.md, docs/together.md T4), laid out by the kit from the stored notes:
// one note (the reference, the ayah's translation, dated paragraphs: earlier ones tap to edit, today's written in the
// kit's multi-line field, saving itself; copy for a caption; delete with a second tap) and the list of every note,
// grouped by surah, searched as you type. The user's words stay in the interface font, never styled like the ayah.
import { colN, row, safe, type N } from '../nativeUi';
import { surface, svgArt, tx, img, mix, type Built } from './base';
import {
  deleteReflection, findFolded, fold, lastWritten, liveEntries, loadReflections, reflectionAt, reflections, writeEntry, type Entry, type Reflection,
} from '../../data/reflections';
import { surahTranslation, type SurahMeta } from '../../data/quran';
import { currentTranslation, translationInfo } from '../../data/translations';
import { account } from '../../cloud/auth';
import { haptic, toast } from '../../ui/dom';
import { dir, locale, surahName, t, uiRef } from '../../i18n';

const date = (at: number) => new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short', year: 'numeric' }).format(at);
const sameDay = (x: number, d = new Date()) => new Date(x).toDateString() === d.toDateString();
const backSvg = () => (dir() === 'rtl' ? '<path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
  : '<path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>');

/** A page over the current screen: a surface of its own, left by ✕, Android's back or a new address. */
function page(sid: string, build: (close: () => void) => Parameters<typeof surface>[2], onField?: Parameters<typeof surface>[4], onClose?: () => void) {
  const root = document.createElement('div');
  root.style.display = 'none';
  document.body.append(root);
  let closed = false;
  const close = (fromHistory = false) => {
    if (closed) return;
    closed = true;
    removeEventListener('popstate', onPop);
    removeEventListener('hashchange', onPop);
    if (!fromHistory && history.state?.kitPage === sid) history.back();
    onClose?.();
    scr.gone();
    root.remove();
  };
  const onPop = () => close(true);
  history.pushState({ ...(history.state ?? {}), kitPage: sid }, '');
  addEventListener('popstate', onPop);
  addEventListener('hashchange', onPop);
  const scr = surface(sid, root, build(() => close()), ['theme-changed'], onField);
  return { scr, close };
}

/** The note on s:a: read it, add today's paragraph, edit earlier ones. */
export async function reflectionPage(meta: SurahMeta[], s: number, a: number) {
  await loadReflections(); // never write over a stored note that is not loaded yet
  const ref = uiRef(meta[s - 1], a, a);
  const info = translationInfo(currentTranslation());
  const trText = await surahTranslation(s, info.id).then((x) => x[a - 1], () => '');
  const note = reflectionAt(s, a);
  const entries = note ? liveEntries(note) : [];
  const todays = entries.at(-1) && sameDay(entries.at(-1)!.at) ? entries.at(-1)! : null;
  // Paragraph ids being written, their text, and the save each is waiting on.
  const ids = new Map<string, string | null>([['today', todays?.id ?? null]]);
  const texts = new Map<string, string>([['today', todays?.text ?? '']]);
  const editing = new Set<string>();
  const timers = new Map<string, number>();
  let status = t('rf.private'), armed = false, armT = 0;
  const save = (fid: string) => {
    clearTimeout(timers.get(fid));
    timers.delete(fid);
    ids.set(fid, writeEntry(s, a, ids.get(fid) ?? null, texts.get(fid) ?? ''));
    status = account() ? t('rf.savedSynced') : t('rf.savedDevice');
  };
  const flush = () => { for (const fid of [...timers.keys()]) save(fid); };
  // Field boxes keep the height they were given while typing, growing (one repaint) only when the text outgrows them.
  const boxH = new Map<string, number>();
  const heightFor = (fid: string) => {
    const lines = Math.max(4, Math.ceil((texts.get(fid) ?? '').length / 34) + (texts.get(fid) ?? '').split('\n').length);
    const h = Math.min(420, lines * 24 + 24);
    const had = boxH.get(fid) ?? 0;
    if (h > had) boxH.set(fid, h + 48);
    return boxH.get(fid)!;
  };
  const { scr, close } = page(`reflect-${s}-${a}`, (close) => async (tp, L) => {
    const backK = await svgArt(`back:${dir()}`, backSvg(), 22, 22, L.text);
    const top = row({ p: [safe().t + 8, 10, 10, 10], gap: 6, bg: L.bg, edge: [2, L.line] },
      row({ w: 42, minH: 42, r: 21, jc: 'c', al: 'c', tap: tp.on(() => { haptic(6); close(); }), label: t('common.close') }, img(backK, 22)),
      tx(`✎  ${ref}`, 18, L.text, { wt: 900, grow: 1, ln: 1 }));
    const fields: NonNullable<Built['fields']> = [];
    const field = (fid: string, hint: string, focus = false): N => {
      fields.push({ id: `f:${fid}`, value: texts.get(fid) ?? '', hint, lines: 8, z: 16, c: L.text, hc: L.muted, focus, pad: 12 });
      return colN({ id: `f:${fid}`, h: heightFor(fid), r: 14, bg: L.card, bd: [1.5, L.accent] });
    };
    const para = (e: Entry): N => {
      const fid = `e:${e.id}`;
      if (!texts.has(fid)) { texts.set(fid, e.text); ids.set(fid, e.id); }
      return colN({ k: fid, gap: 6 },
        tx(date(e.at), 12, L.muted, { wt: 800 }),
        editing.has(fid) ? field(fid, '')
          : colN({ p: [10, 12, 10, 12], r: 14, bg: L.soft, tap: tp.on(() => { haptic(6); editing.add(fid); scr.paint(); }), label: t('rf.tapEdit') },
            tx(texts.get(fid) ?? '', 16, L.text, { wt: 500, lh: 24 })));
    };
    const copy = tp.on(() => {
      flush();
      const r = reflectionAt(s, a);
      const text = r ? liveEntries(r).map((e) => e.text.trim()).join('\n\n') : '';
      if (!text) return toast(t('rf.writeFirst'));
      void navigator.clipboard.writeText(`${text}\n\n— ${ref}`).then(() => toast(t('rf.copied')), () => toast(t('rf.copyFailed')));
    });
    const del = tp.on(() => {
      haptic(10);
      if (armed) { timers.forEach((x) => clearTimeout(x)); timers.clear(); deleteReflection(s, a); toast(t('rf.deleted')); close(); return; }
      armed = true; scr.paint();
      clearTimeout(armT);
      armT = window.setTimeout(() => { armed = false; scr.paint(); }, 3000);
    });
    const body = colN({ p: [14, 16, 160, 16], gap: 16 },
      trText ? tx(`${trText} (${info.translator})`, 14, L.muted, { wt: 600, lh: 21, rtl: info.dir === 'rtl' }) : null,
      ...entries.filter((e) => e !== todays).map(para),
      colN({ gap: 6 },
        tx(`${t('mushaf.today')} · ${date(Date.now())}`, 12, L.muted, { wt: 800 }),
        field('today', entries.length ? t('rf.addTo') : t('rf.prompt'), !entries.length)),
      row({ gap: 8, wrap: true, al: 'c' },
        tx(status, 12, L.muted, { grow: 1 }),
        row({ p: [8, 14, 8, 14], r: 99, fit: true, bg: L.soft, bd: [1.5, L.line], tap: copy, label: t('rf.copyTitle') }, tx(t('rf.copy'), 14, L.text, { wt: 800 })),
        entries.length ? row({ p: [8, 14, 8, 14], r: 99, fit: true, bg: armed ? '#ffe5484d' : L.soft, bd: [1.5, armed ? '#ffe5484d' : L.line], tap: del, label: t('rf.delete') },
          tx(armed ? t('rf.tapAgainDelete') : t('rf.delete'), 14, armed ? '#ffffffff' : '#ffd1343f', { wt: 800 })) : null));
    return { top, body, fields } satisfies Built;
  }, (fid, value, submit) => {
    const k = fid.replace(/^f:/, '');
    texts.set(k, value);
    clearTimeout(timers.get(k));
    timers.set(k, window.setTimeout(() => { save(k); scr.paint(); }, 600));
    const had = boxH.get(k) ?? 0;
    if (heightFor(k) !== had) scr.paint();
    if (submit) save(k);
  }, () => { flush(); clearTimeout(armT); });
  return close;
}

/** Every note, grouped by surah, searched as you type. */
export async function reflectionsPage(meta: SurahMeta[], onGo: (s: number, a: number) => void) {
  await loadReflections();
  let query = '', qT = 0;
  const { scr } = page('reflections', (close) => async (tp, L) => {
    const backK = await svgArt(`back:${dir()}`, backSvg(), 22, 22, L.text);
    const top = colN({ p: [safe().t + 8, 10, 10, 10], gap: 8, bg: L.bg, edge: [2, L.line] },
      row({ gap: 6 },
        row({ w: 42, minH: 42, r: 21, jc: 'c', al: 'c', tap: tp.on(() => { haptic(6); close(); }), label: t('common.close') }, img(backK, 22)),
        tx(t('rf.title'), 22, L.text, { wt: 900, grow: 1 })),
      colN({ id: 'f:q', h: 44, r: 12, bg: L.card, bd: [1.5, L.line] }));
    const q = fold(query.trim());
    const notes = reflections().sort((x, y) => x.s - y.s || x.a - y.a);
    const match = (r: Reflection) => {
      if (!q) return { r, text: liveEntries(r).at(-1)!.text };
      const hit = liveEntries(r).find((e) => fold(e.text).includes(q));
      if (hit) return { r, text: hit.text };
      const m = meta[r.s - 1];
      return fold(`${m.en} ${m.tr} ${r.s}:${r.a}`).includes(q) ? { r, text: liveEntries(r).at(-1)!.text } : null;
    };
    const found = notes.map(match).filter((x): x is { r: Reflection; text: string } => !!x);
    const rows: N[] = [];
    let surah = 0;
    for (const { r, text } of found) {
      if (r.s !== surah) { surah = r.s; rows.push(tx(`${r.s}. ${surahName(meta[r.s - 1])}`, 15, L.text, { wt: 900, k: `h${r.s}`, p: [8, 0, 0, 0] })); }
      rows.push(colN({ k: `${r.s}:${r.a}`, gap: 4, p: [10, 12, 10, 12], r: 14, bg: L.soft, bd: [1.5, L.line], label: `${r.s}:${r.a}`,
        tap: tp.on(() => { haptic(6); close(); onGo(r.s, r.a); }) },
        row({ gap: 8 }, tx(`${r.s}:${r.a}`, 14, L.text, { wt: 900 }), tx(date(lastWritten(r)), 12, L.muted, { grow: 1, ta: 'e' })),
        snippet(text, q, L.text, mix(L.accent, L.card, 0.3))));
    }
    const body = colN({ p: [12, 16, 160, 16], gap: 8 },
      ...(notes.length ? (found.length ? rows : [tx(t('rf.nothingFound', { q: query.trim() }), 14, L.muted)]) : [tx(t('rf.none'), 14, L.muted, { lh: 20 })]),
      tx(t('rf.privateAll'), 12, L.muted, { p: [8, 0, 0, 0] }));
    return { top, body, fields: [{ id: 'f:q', value: query, hint: t('rf.search'), enter: 'search', pad: 12, c: L.text, hc: L.muted }] } satisfies Built;
  }, (_fid, value) => { query = value; clearTimeout(qT); qT = window.setTimeout(() => scr.paint(), 220); });
}

/** Text around the first match (or the start), the match's words marked; whole words, an ellipsis where it was cut. */
function snippet(text: string, q: string, c: string, markBg: string): N {
  const flat = text.replace(/\s+/g, ' ').trim();
  const hit = findFolded(flat, q);
  let from = 0, to = Math.min(flat.length, 140);
  if (hit) { from = Math.max(0, hit[0] - 50); to = Math.min(flat.length, hit[1] + 90); }
  if (from) from = flat.indexOf(' ', from) + 1 || from;
  const words = flat.slice(from, to).split(' ');
  let at = from;
  return row({ gap: 4, wrap: true, jc: 's' }, ...words.map((w, i) => {
    const s = at, e = at + w.length;
    at = e + 1;
    const on = !!hit && e > hit[0] && s < hit[1];
    const label = `${i === 0 && from ? '…' : ''}${w}${i === words.length - 1 && to < flat.length ? '…' : ''}`;
    return on ? row({ k: `w${i}`, fit: true, r: 4, p: [0, 2, 0, 2], bg: markBg }, tx(label, 14, c, { wt: 600 })) : tx(label, 14, c, { wt: 500, k: `w${i}` });
  }));
}
