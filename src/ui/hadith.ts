// #/hadith/{id}: a hadith whole — the Arabic original, its translation in the user's language, who reported it and its
// grade, then the explanation and lessons, all as HadeethEnc gives them (never reworded or cut), credited and linked.
// Save (My hadiths), Share as a picture card, Copy. #/hadith: Hadith of the day + My hadiths. Opened from a prayer
// notification (src/ui/prayerAlerts.ts) and from Me's Hadith of the day card.
import './hadith.css';
import { dir, intlLoc, lang } from '../i18n';
import '../i18n/late'; // the English strings outside the first page
import { hdt, hdtAr } from '../i18n/hadith';
import { DEFAULT_THEME, rewardPalette, themeById, themeId } from './theme';
import {
  hadithDetail, hadithLang, hadithOfDay, isSaved, noteHadiths, savedHadiths, sourceUrl, toggleSaved, type HadithDetail,
} from '../data/hadith';
import { hadithPhoto } from '../data/hadithPhotos';
import { h, haptic, skeletonRows, toast } from './dom';
import { icon } from './icons';
import { tabBar } from './tabs';
import { isNative, shareFile, shareableLink } from '../native';

const AR = { lang: 'ar', dir: 'rtl' } as const;

export async function showHadith(root: HTMLElement, id: number): Promise<() => void> {
  const body = h('div', { class: 'hd-body' }, skeletonRows(4));
  const back = () => { haptic(6); if (history.length > 1) history.back(); else location.hash = '#/me'; };
  root.append(
    h('header', { class: 'topbar hd-top' },
      h('button', { class: 'icon-btn back-btn', 'aria-label': hdt('hd.title'), onclick: back }, icon('back', 22)),
      h('div', { class: 'brand' }, h('h1', {}, id ? hdt('hd.title') : hdt('hd.mine')))),
    h('main', { class: 'hd-page' }, body),
    tabBar('me'));
  const code = await hadithLang();
  if (id) body.replaceChildren(await hadithView(id, code));
  else body.replaceChildren(await mineView(code));
  return () => {};
}

/** The record for `id`: the full one when it can be had, else the notification's own text (offline, first time). */
export type Rec = HadithDetail & { as?: string; ag?: string };
export async function record(id: number, code: string): Promise<{ d: Rec; full: boolean } | null> {
  const [d, a] = await Promise.all([hadithDetail(id, code), code === 'ar' ? null : hadithDetail(id, 'ar')]);
  if (d) return { d: { ...d, a: d.a || a?.t || '', as: a?.s, ag: a?.g }, full: true };
  const n = (await noteHadiths(code)).find((x) => x[0] === id);
  return n ? { d: { t: n[1], a: code === 'ar' ? n[1] : '', s: n[2], g: '' }, full: false } : null;
}

async function hadithView(id: number, code: string): Promise<HTMLElement> {
  const r = await record(id, code);
  if (!r) return h('p', { class: 'muted hd-fail' }, hdt('hd.failed'));
  const { d, full } = r;
  const choice = code !== 'ar' && !!d.a;
  let show = showMode(code, d);
  const saveBtn = h('button', { class: 'chip hd-act', 'aria-pressed': String(isSaved(id)) });
  const paintSave = () => {
    const on = isSaved(id);
    saveBtn.classList.toggle('on', on);
    saveBtn.setAttribute('aria-pressed', String(on));
    saveBtn.replaceChildren(icon('bookmark', 16), on ? hdt('hd.saved') : hdt('hd.save'));
  };
  saveBtn.onclick = () => { haptic(); if (toggleSaved(id)) toast(hdt('hd.savedToast')); paintSave(); };
  paintSave();
  const copy = async () => {
    try { await navigator.clipboard.writeText(plain(d, code, show, id)); toast(hdt('hd.copied')); } catch { /* ignore */ }
  };
  const words = h('div', { class: 'hd-words' });
  const src = h('p', { class: 'hd-src' });
  const no = h('a', { class: 'hd-no', href: sourceUrl(id, code), target: '_blank', rel: 'noopener' });
  const orig = h('details', { class: 'hd-sec hd-orig' }, h('summary', {}, hdt('hd.arabic')), h('p', { class: 'hd-ar', ...AR }, ...matnSpans(d.a)));
  const paint = () => {
    const ar = show !== 'tr' ? h('p', { class: 'hd-ar hd-main', ...AR }, ...matnSpans(code === 'ar' ? d.a || d.t : d.a)) : '';
    const trl = show !== 'ar' && code !== 'ar' ? h('p', { class: 'hd-tr hd-main', lang: code, dir: dir() }, ...matnSpans(d.t)) : '';
    words.replaceChildren(
      d.ti && show !== 'ar' && code !== 'ar' ? h('h2', { class: 'hd-ti' }, d.ti) : '',
      ar, ar && trl ? h('span', { class: 'hd-rule', 'aria-hidden': 'true' }) : '', trl);
    orig.hidden = !(choice && show === 'tr');
    const l = sourceLine(id, d, code, show);
    src.replaceChildren(l.s, l.g ? h('span', { class: 'hd-grade' }, l.g) : '');
    src.dir = no.dir = l.ar ? 'rtl' : dir();
    no.textContent = l.no;
  };
  paint();
  return themeVars(h('div', { class: 'hd-view' },
    h('article', { class: 'hd-card hd-photocard' },
      ...photoLayers(id),
      h('span', { class: 'hd-kicker hd-title' }, hdt('hd.title')),
      h('span', { class: 'hd-orn', 'aria-hidden': 'true' }),
      choice ? showChips(show, (m) => { show = m; paint(); }) : '',
      words,
      src, no,
      h('div', { class: 'hd-acts' },
        saveBtn,
        h('button', { class: 'chip hd-act', onclick: () => void shareSheet(id, d, code) }, icon('share', 16), hdt('hd.share')),
        h('button', { class: 'chip hd-act', onclick: copy }, icon('copy', 16), hdt('hd.copy')))),
    choice ? orig : '',
    d.e ? h('section', { class: 'hd-sec' }, h('h3', {}, hdt('hd.explain')), ...paras(d.e, code)) : '',
    d.h?.length ? h('section', { class: 'hd-sec' }, h('h3', {}, hdt('hd.lessons')),
      h('ul', { class: 'hd-lessons', lang: code }, ...d.h.map((x) => h('li', {}, x)))) : '',
    full ? '' : h('p', { class: 'muted small' }, hdt('hd.offline')),
    h('p', { class: 'hd-credit small muted' }, hdt('hd.credit'), ' ',
      h('a', { href: sourceUrl(id, code), target: '_blank', rel: 'noopener' }, hdt('hd.readMore'))),
    h('a', { class: 'chip hd-more', href: '#/hadith' }, icon('library', 16), hdt('hd.mine'))));
}

// ── Which language shows: Arabic + the translation (default), Arabic only, or the translation only (remembered) ──
export type Show = 'both' | 'ar' | 'tr';
export function showMode(code: string, d: HadithDetail): Show {
  if (code === 'ar') return 'ar';
  if (!d.a) return 'tr';
  try { const v = localStorage.getItem('hadithShow'); if (v === 'ar' || v === 'tr') return v; } catch { /* ignore */ }
  return 'both';
}
function showChips(cur: Show, pick: (m: Show) => void): HTMLElement {
  const row = h('div', { class: 'hd-langs', role: 'group', 'aria-label': hdt('hd.show') });
  const opts: [Show, string][] = [['both', hdt('hd.both')], ['ar', hdt('hd.arOnly')], ['tr', hdt('hd.trOnly')]];
  for (const [m, label] of opts) {
    row.append(h('button', { class: `hd-lang${m === cur ? ' on' : ''}`, 'aria-pressed': String(m === cur), onclick: () => {
      haptic(6);
      try { localStorage.setItem('hadithShow', m); } catch { /* ignore */ }
      row.querySelectorAll('.hd-lang').forEach((b, i) => { const on = opts[i][0] === m; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
      pick(m);
    } }, label));
  }
  return row;
}

// ── The Prophet's words ﷺ (inside «…», “…” or "…" as the source marks them) stand out; the narrator's line around them
// is quieter. A text without such marks is shown as it is. The text itself is never changed, only coloured. ──
export type Seg = { s: string; m: boolean | null };
const PAIRS: Record<string, string> = { '«': '»', '“': '”', '"': '"' };
export function matnSegs(text: string): Seg[] {
  const out: Seg[] = [];
  let i = 0, from = 0;
  // A quote inside a quote with straight marks ("He said: "Whoever…!") leaves an odd count: the first one opens the
  // narrator's report, so the pair to mark is the inner one.
  const skip = (text.split('"').length - 1) % 2 ? text.indexOf('"') : -1;
  // Urdu (and other right-to-left translations) open with ” and close with “.
  const rtl = /[\u0600-\u06ff]/.test(text);
  while (i < text.length) {
    const close = i === skip ? undefined : PAIRS[text[i]] ?? (rtl && text[i] === '”' ? '“' : undefined);
    if (!close) { i++; continue; }
    const end = text.indexOf(close, i + 1);
    if (end < 0) break;
    if (i > from) out.push({ s: text.slice(from, i), m: false });
    out.push({ s: text.slice(i, end + 1), m: true });
    from = i = end + 1;
  }
  if (!out.length) return [{ s: text, m: null }];
  if (from < text.length) out.push({ s: text.slice(from), m: false });
  return out;
}
const matnSpans = (text: string) => matnSegs(text).map((x) => x.m === null ? x.s : h('span', { class: x.m ? 'hd-matn' : 'hd-sanad' }, x.s));

const paras = (s: string, code: string) => s.split(/\n+/).map((x) => x.trim()).filter(Boolean).map((x) => h('p', { lang: code }, x));

export function plain(d: Rec, code: string, show: Show, id: number) {
  const lines = code === 'ar' ? [d.a || d.t] : show === 'ar' ? [d.a] : show === 'tr' ? [d.t] : [d.a, d.t].filter(Boolean);
  const l = sourceLine(id, d, code, show);
  return `${lines.join('\n\n')}\n— ${l.s}${l.g ? ` (${l.g})` : ''} · ${l.no}\n\n${hdt('hd.shareFoot')}`;
}

async function mineView(code: string): Promise<HTMLElement> {
  const day = await hadithOfDay();
  const saved = savedHadiths();
  const rows = await Promise.all(saved.map(async (s) => ({ s, r: await record(s.id, code) })));
  const list = await noteHadiths(code);
  if (!day && !list.length) return h('p', { class: 'muted hd-fail' }, hdt('hd.failed'));
  return themeVars(h('div', { class: 'hd-view' },
    day ? h('a', { class: 'hd-card hd-day', href: `#/hadith/${day.h[0]}` },
      h('span', { class: 'hd-kicker' }, icon('sun', 16), hdt('hd.ofDay')),
      h('p', { class: 'hd-main', lang: day.code, dir: day.code === 'ar' ? 'rtl' : dir() }, day.h[1]),
      h('p', { class: 'hd-src' }, day.h[2])) : '',
    h('h2', { class: 'hd-h' }, hdt('hd.mine')),
    rows.length ? h('div', { class: 'hd-list' }, ...rows.filter((x) => x.r).map(({ s, r }) => h('a', { class: 'hd-row', href: `#/hadith/${s.id}` },
      h('p', { lang: code, dir: code === 'ar' ? 'rtl' : dir() }, code === 'ar' ? r!.d.a || r!.d.t : r!.d.t),
      h('span', { class: 'hd-src' }, r!.d.s))))
      : h('p', { class: 'muted hd-none' }, hdt('hd.none'))));
}

/** Me's card: Hadith of the day, a tap opens it. Empty when the hadiths cannot be had. */
export function hadithDayCard(): HTMLElement {
  const box = h('div', { class: 'hd-daycard-slot' });
  void hadithOfDay().then((day) => {
    if (!day) return;
    box.replaceChildren(themeVars(h('a', { class: 'me-card hd-daycard hd-photocard', href: `#/hadith/${day.h[0]}` },
      ...photoLayers(day.h[0]),
      h('span', { class: 'hd-kicker' }, icon('sun', 16), hdt('hd.ofDay')),
      h('p', { class: 'hd-main', lang: day.code, dir: day.code === 'ar' ? 'rtl' : dir() }, day.h[1]),
      h('span', { class: 'hd-src' }, day.h[2]),
      h('span', { class: 'hd-daylinks' }, h('span', { class: 'chip' }, hdt('hd.open'), icon('right', 14))))));
  });
  return box;
}

/** A calm photo for the prayer whose time it is, darkening into the card's night where the words sit, and a fine
 *  gold frame round the whole card with a star in each corner (owner request 2026-11-30: one piece, no box). */
function photoLayers(id: number): HTMLElement[] {
  const photo = h('span', { class: 'hd-photo', 'aria-hidden': 'true' });
  void hadithPhoto(id).then((u) => {
    const im = new Image();
    im.onload = () => { photo.style.backgroundImage = `url("${u}")`; photo.classList.add('in'); };
    im.src = u;
  });
  return [photo, h('span', { class: 'hd-shade', 'aria-hidden': 'true' }),
    h('span', { class: 'hd-frame', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), h('i'))];
}

// ── Share as a picture: 1080 × 1350 (taller when the hadith needs it; never cut, never smaller than legible) ──
// The sheet shows the card itself: which language(s) (as on the page), and "With the app's link" (remembered, on by
// default) adds the app's name to the card and the hadith's link to the message; "Card only" shares the picture alone
// (HadeethEnc's credit and the hadith's number always stay on it).
function shareSheet(id: number, d: Rec, code: string) {
  haptic();
  let link = true;
  let show = showMode(code, d);
  try { link = localStorage.getItem('hadithShareLink') !== '0'; } catch { /* ignore */ }
  const img = h('img', { class: 'hd-share-img', alt: '' }) as HTMLImageElement;
  let url = '';
  let n = 0;
  const draw = async () => {
    const k = ++n;
    const c = await cardCanvas(id, d, code, link, show);
    const b = await new Promise<Blob | null>((ok) => c.toBlob(ok, 'image/png'));
    if (!b || k !== n) return;
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(b);
    img.src = url;
  };
  const opt = (on: boolean, label: string) => h('button', { class: `chip hd-opt${link === on ? ' on' : ''}`, 'aria-pressed': String(link === on),
    onclick: () => {
      link = on;
      try { localStorage.setItem('hadithShareLink', on ? '1' : '0'); } catch { /* ignore */ }
      dlg.querySelectorAll('.hd-opt').forEach((x, i) => { const sel = (i === 0) === on; x.classList.toggle('on', sel); x.setAttribute('aria-pressed', String(sel)); });
      void draw();
    } }, label);
  const close = () => dlg.close();
  const dlg = themeVars(h('dialog', { class: 'sheet bottom hd-share' },
    h('div', { class: 'sheet-head' }, h('h2', {}, hdt('hd.shareAs')),
      h('button', { class: 'icon-btn', 'aria-label': hdt('hd.close'), onclick: close }, '✕')),
    h('div', { class: 'hd-share-prev' }, img),
    code !== 'ar' && d.a ? h('div', { class: 'hd-opts' }, showChips(show, (m) => { show = m; void draw(); })) : '',
    h('div', { class: 'hd-opts', role: 'group' }, opt(true, hdt('hd.withLink')), opt(false, hdt('hd.cardOnly'))),
    h('button', { class: 'primary brand-btn hd-share-go', onclick: () => { close(); void shareCard(id, d, code, link, show); } },
      icon('share', 18), hdt('hd.share')))) as HTMLDialogElement;
  dlg.addEventListener('close', () => { dlg.remove(); if (url) URL.revokeObjectURL(url); });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
  window.addEventListener('hashchange', close, { once: true });
  document.body.append(dlg);
  dlg.showModal();
  void draw();
}

export async function shareCard(id: number, d: Rec, code: string, link: boolean, show: Show) {
  try {
    const c = await cardCanvas(id, d, code, link, show);
    const blob = await new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('no image'))), 'image/png'));
    const name = `hadith-${id}.png`;
    const text = link ? `${hdt('hd.shareText')} ${shareableLink(`#/hadith/${id}`)}` : '';
    if (isNative()) {
      const { Filesystem, Directory } = await import('@capacitor/filesystem');
      const data = await new Promise<string>((ok) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.readAsDataURL(blob); });
      const { uri } = await Filesystem.writeFile({ directory: Directory.Cache, path: name, data });
      await shareFile(uri, hdt('hd.share'), text);
      return;
    }
    const file = new File([blob], name, { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) { await navigator.share(text ? { files: [file], text } : { files: [file] }); return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    if (text) { try { await navigator.clipboard.writeText(`${plain(d, code, show, id)}\n${text}`); } catch { /* ignore */ } }
  } catch (e) {
    // Backing out of the share sheet is the user's choice: no note (Android's plugin says "Share canceled").
    if ((e as Error).name !== 'AbortError' && !/cancel/i.test(String((e as Error).message))) toast((e as Error).message);
  }
}

export const AR_FONT = `'Noto Naskh Arabic', 'AmiriQuran', 'ArabicUI', serif`;
export const UI_FONT = `'Nunito', system-ui, sans-serif`;
const AR_UI = `'ArabicUI', 'Noto Naskh Arabic', system-ui, sans-serif`;

/** A run of words of one kind (the Prophet's words, the narrator's, or unmarked) on one line. */
export type Run = { t: string; m: boolean | null; g?: boolean };
/** Wraps coloured segments to `width`, keeping each word whole and in its segment. A mark that touches a word with no
 *  space (`أمه».`) stays joined to it (`g`): it is drawn against it and never wrapped away from it. */
export function wrapRich(ctx: CanvasRenderingContext2D, segs: Seg[], width: number): Run[][] {
  const words: Run[] = [];
  let spaced = true;
  for (const sg of segs) {
    sg.s.split(/(\s+)/).forEach((w, i) => {
      if (!w) return;
      if (/^\s+$/.test(w)) { spaced = true; return; }
      words.push({ t: w, m: sg.m, g: !spaced && words.length > 0 && i === 0 });
      spaced = false;
    });
  }
  // Whole words (a word plus anything glued to it) are what wrap.
  const whole: Run[][] = [];
  for (const w of words) if (w.g) whole[whole.length - 1].push(w); else whole.push([w]);
  const lines: Run[][] = [];
  let line: Run[] = [], text = '';
  for (const parts of whole) {
    const word = parts.map((x) => x.t).join('');
    const next = text ? `${text} ${word}` : word;
    if (text && ctx.measureText(next).width > width) { lines.push(line); line = []; text = word; } else text = next;
    parts.forEach((w, i) => {
      const last = line[line.length - 1];
      const glued = i > 0;
      if (last && last.m === w.m) last.t += glued ? w.t : ` ${w.t}`;
      else line.push({ t: w.t, m: w.m, g: glued || undefined });
    });
  }
  if (line.length) lines.push(line);
  return lines;
}
/** Draws one line centred on `cx`, run by run, right to left for Arabic (and Urdu, Persian…), each in its colour. */
export function drawRich(ctx: CanvasRenderingContext2D, line: Run[], cx: number, y: number, rtl: boolean, paint: (m: boolean | null) => void) {
  ctx.direction = rtl ? 'rtl' : 'ltr';
  ctx.textAlign = 'left';
  const sp = ctx.measureText(' ').width;
  const ws = line.map((r) => ctx.measureText(r.t).width);
  const gap = (i: number) => (i > 0 && !line[i].g ? sp : 0);
  const total = ws.reduce((a, b, i) => a + b + gap(i), 0);
  let x = rtl ? cx + total / 2 : cx - total / 2;
  line.forEach((r, i) => {
    paint(r.m);
    if (rtl) { x -= gap(i) + ws[i]; ctx.fillText(r.t, x, y); } else { x += gap(i); ctx.fillText(r.t, x, y); x += ws[i]; }
  });
  ctx.shadowBlur = 0;
}

export async function cardCanvas(id: number, d: Rec, code: string, brand: boolean, show: Show): Promise<HTMLCanvasElement> {
  const [photo] = await Promise.all([loadPhoto(id),
    document.fonts.load(`48px ${AR_FONT}`, 'قال'), document.fonts.load(`40px ${UI_FONT}`)].map((p) => p.catch(() => null)));
  const W = 1080, PAD = 104, TW = W - PAD * 2;
  // With a photo the words start on its darker lower part; the sky stays clear above them.
  const TOP = photo ? 500 : 240;
  const probe = document.createElement('canvas').getContext('2d')!;
  const ar = show === 'tr' ? '' : d.a || (code === 'ar' ? d.t : '');
  const tr = code === 'ar' || show === 'ar' ? '' : d.t;
  const arSegs = matnSegs(ar), trSegs = matnSegs(tr);
  const rtlTr = dir() === 'rtl';
  // Largest sizes at which everything fits in 1350; else the card grows (up to 4000), and only then the type shrinks.
  let arSize = 56, trSize = 40, arLines: Run[][] = [], trLines: Run[][] = [], height = 0;
  const measure = () => {
    probe.font = `${arSize}px ${AR_FONT}`;
    probe.direction = 'rtl';
    arLines = ar ? wrapRich(probe, arSegs, TW) : [];
    probe.font = `${trSize}px ${UI_FONT}`;
    probe.direction = rtlTr ? 'rtl' : 'ltr';
    trLines = tr ? wrapRich(probe, trSegs, TW) : [];
    height = TOP + arLines.length * arSize * 1.75 + (ar && tr ? 72 : 0) + trLines.length * trSize * 1.45 + 320;
  };
  measure();
  while (height > 1350 && (arSize > 40 || trSize > 30)) { arSize = Math.max(40, arSize - 2); trSize = Math.max(30, trSize - 2); measure(); }
  const H = Math.max(1350, Math.min(Math.ceil(height), 4000));
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d')!;
  const P = palette();
  // Short hadiths sit lower on the card, not right under the heading; the heading stays just above the words.
  let y = TOP + Math.max(0, (H - height) / 2);
  if (photo) photoBackdrop(ctx, W, H, P, photo as HTMLImageElement); else backdrop(ctx, W, H, P);
  frame(ctx, W, H, P, y - 64);
  ctx.textAlign = 'center';
  ctx.fillStyle = rgbA(P.cream, 0.92);
  ctx.font = `800 34px ${UI_FONT}`;
  ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 14;
  const arCard = show === 'ar' || code === 'ar';
  if (arCard) ctx.font = `700 40px ${AR_UI}`;
  ctx.fillText(arCard ? hdtAr('hd.title') : hdt('hd.title').toUpperCase(), W / 2, y - 100);
  ctx.shadowBlur = 0;
  const tone = (bright: number, glow: number) => (m: boolean | null) => {
    if (m) { ctx.fillStyle = rgbA(P.matn, bright); ctx.shadowColor = rgbA(P.glow, glow); ctx.shadowBlur = 22; }
    else if (m === false) { ctx.fillStyle = rgbA(P.soft, 0.7); ctx.shadowColor = 'rgba(0,0,0,.65)'; ctx.shadowBlur = 14; }
    else { ctx.fillStyle = `rgba(255,255,255,${bright})`; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 14; }
  };
  if (arLines.length) {
    ctx.font = `${arSize}px ${AR_FONT}`;
    const paint = tone(1, 0.55);
    for (const l of arLines) { y += arSize * 1.75; drawRich(ctx, l, W / 2, y - arSize * 0.5, true, paint); }
  }
  if (arLines.length && trLines.length) {
    y += 72;
    divider(ctx, W / 2, y - 40, P);
  }
  if (trLines.length) {
    ctx.font = `${trSize}px ${UI_FONT}`;
    const paint = tone(ar ? 0.9 : 1, ar ? 0.3 : 0.5);
    for (const l of trLines) { y += trSize * 1.45; drawRich(ctx, l, W / 2, y - trSize * 0.35, rtlTr, paint); }
  }
  ctx.textAlign = 'center';
  const l = sourceLine(id, d, code, show);
  ctx.direction = l.ar ? 'rtl' : dir();
  ctx.fillStyle = rgbA(P.cream, 0.95);
  ctx.font = `800 32px ${l.ar ? AR_UI : UI_FONT}`;
  ctx.fillText(`${l.s}${l.g ? ` · ${l.g}` : ''}`, W / 2, H - 214, TW);
  ctx.fillStyle = rgbA(P.cream, 0.7);
  ctx.font = `700 26px ${l.ar ? AR_UI : UI_FONT}`;
  ctx.fillText(l.no, W / 2, H - 172, TW);
  ctx.direction = dir();
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  ctx.font = `24px ${UI_FONT}`;
  if (arCard) { ctx.direction = 'rtl'; ctx.font = `24px ${AR_UI}`; }
  ctx.fillText(arCard ? hdtAr('hd.shareFoot') : hdt('hd.shareFoot'), W / 2, H - 124, TW);
  if (brand) {
    ctx.font = `800 30px ${UI_FONT}`;
    ctx.fillStyle = 'rgba(255,255,255,.88)';
    ctx.fillText('monaya', W / 2, H - 76);
  }
  return c;
}

/** The theme's night into its colour, a faint lattice of eight-pointed stars, light falling from above, dark edges. */
function backdrop(ctx: CanvasRenderingContext2D, W: number, H: number, P: Palette) {
  const css = getComputedStyle(document.documentElement);
  const deep = css.getPropertyValue('--accent').trim() || '#0a6e55';
  const g = ctx.createLinearGradient(0, 0, W * 0.4, H);
  g.addColorStop(0, P.bg); g.addColorStop(0.55, P.bg2); g.addColorStop(1, deep);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.beginPath(); ctx.rect(56, 56, W - 112, H - 112); ctx.clip();
  ctx.strokeStyle = rgbA(P.lit, 0.075); ctx.lineWidth = 1.5;
  const S = 120;
  for (let row = 0, yy = 56; yy < H; row++, yy += S * 0.5) {
    for (let xx = 56 + (row % 2 ? S / 2 : 0); xx < W + S; xx += S) {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (Math.PI / 8) * i, rr = i % 2 ? 22 : 34;
        ctx.lineTo(xx + Math.cos(a) * rr, yy + Math.sin(a) * rr);
      }
      ctx.closePath(); ctx.stroke();
    }
  }
  ctx.restore();
  // Light from above, behind the words.
  const top = ctx.createRadialGradient(W / 2, -H * 0.05, 20, W / 2, -H * 0.05, H * 0.75);
  top.addColorStop(0, rgbA(P.lit, 0.32)); top.addColorStop(0.5, rgbA(P.lit, 0.08)); top.addColorStop(1, rgbA(P.lit, 0));
  ctx.fillStyle = top; ctx.fillRect(0, 0, W, H);
  const mid = ctx.createRadialGradient(W / 2, H * 0.45, 30, W / 2, H * 0.45, W * 0.7);
  mid.addColorStop(0, rgbA(P.cream, 0.12)); mid.addColorStop(1, rgbA(P.cream, 0));
  ctx.fillStyle = mid; ctx.fillRect(0, 0, W, H);
  const vig = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.45, W / 2, H / 2, Math.max(W, H) * 0.78);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,.45)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);
}

async function loadPhoto(id: number): Promise<HTMLImageElement> {
  const im = new Image();
  im.src = await hadithPhoto(id);
  await im.decode();
  return im;
}

/** The prayer's photo across the top (its own 4:5 shape), darkening into the theme's night where the words sit; a
 *  taller card carries on in that night below it. Dark edges. */
function photoBackdrop(ctx: CanvasRenderingContext2D, W: number, H: number, P: Palette, im: HTMLImageElement) {
  ctx.fillStyle = P.bg; ctx.fillRect(0, 0, W, H);
  const ph = W * im.naturalHeight / im.naturalWidth;
  ctx.drawImage(im, 0, 0, W, ph);
  const dark = ctx.createLinearGradient(0, 0, 0, ph);
  dark.addColorStop(0, 'rgba(10,8,5,0)'); dark.addColorStop(0.18, 'rgba(10,8,5,.05)'); dark.addColorStop(0.32, 'rgba(10,8,5,.55)');
  dark.addColorStop(0.46, 'rgba(10,8,5,.82)'); dark.addColorStop(1, 'rgba(10,8,5,.9)');
  ctx.fillStyle = dark; ctx.fillRect(0, 0, W, ph);
  // The theme's night rises over the photo's lower part, so a taller card continues it without an edge.
  const fade = document.createElement('canvas'); fade.width = 1; fade.height = 256;
  const f = fade.getContext('2d')!;
  f.fillStyle = P.bg; f.fillRect(0, 0, 1, 256);
  f.globalCompositeOperation = 'destination-in';
  const m = f.createLinearGradient(0, 0, 0, 256); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, 'rgba(0,0,0,1)');
  f.fillStyle = m; f.fillRect(0, 0, 1, 256);
  ctx.drawImage(fade, 0, ph * 0.42, W, ph * 0.58 + 1);
  const words = ctx.createRadialGradient(W / 2, H * 0.62, 40, W / 2, H * 0.62, W * 0.75);
  words.addColorStop(0, 'rgba(0,0,0,.28)'); words.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = words; ctx.fillRect(0, 0, W, H);
  const vig = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.45, W / 2, H / 2, Math.max(W, H) * 0.8);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,.5)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);
}

/** Between the Arabic and the translation: a short line, a diamond, a short line. */
function divider(ctx: CanvasRenderingContext2D, x: number, y: number, P: Palette) {
  ctx.save();
  ctx.strokeStyle = rgbA(P.lit, 0.45); ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - 90, y); ctx.lineTo(x - 16, y); ctx.moveTo(x + 16, y); ctx.lineTo(x + 90, y); ctx.stroke();
  ctx.fillStyle = rgbA(P.lit, 0.8);
  ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x + 8, y); ctx.lineTo(x, y + 8); ctx.lineTo(x - 8, y); ctx.closePath(); ctx.fill();
  ctx.restore();
}

/** A thin double gold frame with an eight-pointed star in each corner and under the heading. */
function frame(ctx: CanvasRenderingContext2D, W: number, H: number, P: Palette, orn = 176) {
  ctx.save();
  ctx.strokeStyle = rgbA(P.lit, 0.55); ctx.lineWidth = 3;
  ctx.strokeRect(40, 40, W - 80, H - 80);
  ctx.strokeStyle = rgbA(P.lit, 0.28); ctx.lineWidth = 1.5;
  ctx.strokeRect(54, 54, W - 108, H - 108);
  const star = (x: number, y: number, r: number) => {
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (Math.PI / 8) * i - Math.PI / 2, rr = i % 2 ? r * 0.55 : r;
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fillStyle = P.bg; ctx.fill();
    ctx.strokeStyle = rgbA(P.lit, 0.8); ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r * 0.2, 0, Math.PI * 2); ctx.fillStyle = rgbA(P.lit, 0.85); ctx.fill();
  };
  for (const [x, y] of [[47, 47], [W - 47, 47], [47, H - 47], [W - 47, H - 47]]) star(x, y, 20);
  // Ornament under the heading: a line, a star, a line.
  ctx.strokeStyle = rgbA(P.lit, 0.5); ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(W / 2 - 150, orn); ctx.lineTo(W / 2 - 26, orn); ctx.moveTo(W / 2 + 26, orn); ctx.lineTo(W / 2 + 150, orn); ctx.stroke();
  star(W / 2, orn, 13);
  ctx.restore();
}

// ── Theme colours (owner request 2026-11-30): the card takes the user's Theme colours. Emerald keeps its night green
// and gold light; every other theme its own night, with light, the Prophet's words and the frame in its brightest
// colour lifted towards white. Triples (r, g, b) so each use picks its own alpha. ──
export type RGB = [number, number, number];
export type Palette = { bg: string; bg2: string; lit: RGB; cream: RGB; matn: RGB; glow: RGB; soft: RGB; ink: RGB };
const hex = (x: string): RGB => { const n = parseInt(x.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const toward = (c: RGB, t: number): RGB => c.map((v) => Math.round(v + (255 - v) * t)) as RGB;
function hsl(h: number, s: number, l: number): string {
  s /= 100; l /= 100;
  const f = (n: number) => { const k = (n + h / 30) % 12; return Math.round((l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255); };
  return `#${[f(0), f(8), f(4)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}
const rgbA = (c: RGB, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
export function palette(): Palette {
  const x = themeById(themeId());
  if (x.id === DEFAULT_THEME) {
    return { bg: '#0b1712', bg2: '#0e2219', lit: [255, 224, 160], cream: [255, 236, 190], matn: [255, 231, 176],
      glow: [255, 200, 110], soft: [214, 232, 224], ink: [58, 42, 5] };
  }
  const p = rewardPalette(x);
  const n3 = hex(p.n3), n1 = hex(p.n1);
  return {
    bg: hsl(x.hue, 32, 6), bg2: hsl(x.hue, 34, 9), lit: toward(n3, 0.55), cream: toward(n3, 0.78), matn: toward(n3, 0.68),
    glow: n1, soft: hex(hsl(x.hue, 22, 88)), ink: hex(x.accentInkDark),
  };
}
function themeVars<T extends HTMLElement>(el: T): T {
  const P = palette();
  const t = (c: RGB) => c.join(' ');
  el.style.setProperty('--hd-bg', P.bg);
  el.style.setProperty('--hd-lit', t(P.lit));
  el.style.setProperty('--hd-cream', t(P.cream));
  el.style.setProperty('--hd-matn', t(P.matn));
  el.style.setProperty('--hd-glow', t(P.glow));
  el.style.setProperty('--hd-soft', t(P.soft));
  el.style.setProperty('--hd-ink', t(P.ink));
  return el;
}

// ── Who reported it, its grade and its number, in the language the reader chose (owner request 2026-11-30):
// "Arabic" picked → HadeethEnc's Arabic line (رواه مسلم · صحيح). Otherwise the interface language: the line as the
// translation gives it, unless that translation left it in Arabic (or the reader's language has too few hadiths and
// shows English): then a plain source ("Narrated by Muslim", "Agreed upon") is said in the interface language, but only
// when every part of HadeethEnc's Arabic line is one we know; anything longer stays as HadeethEnc wrote it. ──
const COLLECTORS: Record<string, SrcKey> = {
  'البخاري': 'hd.c.bukhari', 'مسلم': 'hd.c.muslim', 'أبو داود': 'hd.c.abuDawud', 'أحمد': 'hd.c.ahmad', 'الإمام أحمد': 'hd.c.ahmad',
  'الترمذي': 'hd.c.tirmidhi', 'ابن ماجه': 'hd.c.ibnMajah', 'النسائي': 'hd.c.nasai', 'الدارمي': 'hd.c.darimi', 'الحاكم': 'hd.c.hakim',
  'ابن حبان': 'hd.c.ibnHibban', 'مالك': 'hd.c.malik', 'البيهقي': 'hd.c.bayhaqi', 'الطبراني': 'hd.c.tabarani',
  'ابن خزيمة': 'hd.c.ibnKhuzaymah', 'الدارقطني': 'hd.c.daraqutni',
};
type SrcKey = Parameters<typeof hdt>[0];
function saidHere(arS: string): string | null {
  const s = arS.trim().replace(/[.،]$/, '');
  if (s === 'متفق عليه') return hdt('hd.agreed');
  const m = s.match(/^رواه\s+(.+)$/);
  if (!m) return null;
  const parts = m[1].split(/\s*،\s*|\s+و(?=\S)/).map((x) => x.trim());
  const keys = parts.map((x) => COLLECTORS[x]);
  if (!keys.length || keys.some((k) => !k)) return null;
  const names = keys.map((k) => hdt(k));
  let who = names.join(', ');
  try { who = new Intl.ListFormat(intlLoc(lang()), { type: 'conjunction' }).format(names); } catch { /* ignore */ }
  return hdt('hd.by', { who });
}
const ARABIC = /[؀-ۿ]/;
export function sourceLine(id: number, d: Rec, code: string, show: Show): { s: string; g: string; no: string; ar: boolean } {
  const ui = lang() as string;
  if (code === 'ar' || (show === 'ar' && d.as)) {
    return { s: code === 'ar' ? d.s : d.as!, g: code === 'ar' ? d.g : d.ag || '', no: hdtAr('hd.no', { n: id }), ar: true };
  }
  const no = hdt('hd.no', { n: id });
  if (ui === 'ar') return { s: d.as || d.s, g: d.ag || d.g, no, ar: true };
  const rtl = dir() === 'rtl';
  const foreign = (x: string) => code !== ui || (!rtl && ARABIC.test(x)) || (!!d.as && x === d.as);
  const s = foreign(d.s) && d.as ? saidHere(d.as) ?? d.s : d.s;
  const g = d.g && foreign(d.g) ? hdt('hd.authentic') : d.g;
  return { s, g, no, ar: false };
}
