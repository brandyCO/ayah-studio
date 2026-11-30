// #/hadith/{id}: a hadith whole — the Arabic original, its translation in the user's language, who reported it and its
// grade, then the explanation and lessons, all as HadeethEnc gives them (never reworded or cut), credited and linked.
// Save (My hadiths), Share as a picture card, Copy. #/hadith: Hadith of the day + My hadiths. Opened from a prayer
// notification (src/ui/prayerAlerts.ts) and from Me's Hadith of the day card.
import './hadith.css';
import { dir } from '../i18n';
import { hdt } from '../i18n/hadith';
import {
  hadithDetail, hadithLang, hadithOfDay, isSaved, noteHadiths, savedHadiths, sourceUrl, toggleSaved, type HadithDetail,
} from '../data/hadith';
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
async function record(id: number, code: string): Promise<{ d: HadithDetail; full: boolean } | null> {
  const [d, a] = await Promise.all([hadithDetail(id, code), code === 'ar' ? null : hadithDetail(id, 'ar')]);
  if (d) return { d: { ...d, a: d.a || a?.t || '' }, full: true };
  const n = (await noteHadiths(code)).find((x) => x[0] === id);
  return n ? { d: { t: n[1], a: code === 'ar' ? n[1] : '', s: n[2], g: '' }, full: false } : null;
}

async function hadithView(id: number, code: string): Promise<HTMLElement> {
  const r = await record(id, code);
  if (!r) return h('p', { class: 'muted hd-fail' }, hdt('hd.failed'));
  const { d, full } = r;
  const arOnly = code === 'ar';
  const saveBtn = h('button', { class: 'chip hd-act', 'aria-pressed': String(isSaved(id)) });
  const paintSave = () => {
    const on = isSaved(id);
    saveBtn.classList.toggle('on', on);
    saveBtn.setAttribute('aria-pressed', String(on));
    saveBtn.replaceChildren(icon('bookmark', 16), on ? hdt('hd.saved') : hdt('hd.save'));
  };
  saveBtn.onclick = () => { haptic(); if (toggleSaved(id)) toast(hdt('hd.savedToast')); paintSave(); };
  paintSave();
  const text = (arOnly ? d.a || d.t : d.t);
  const copy = async () => {
    try { await navigator.clipboard.writeText(plain(d, code)); toast(hdt('hd.copied')); } catch { /* ignore */ }
  };
  return h('div', { class: 'hd-view' },
    h('article', { class: 'hd-card' },
      h('span', { class: 'hd-mark', 'aria-hidden': 'true' }, '✦'),
      d.ti && !arOnly ? h('h2', { class: 'hd-ti' }, d.ti) : '',
      arOnly ? h('p', { class: 'hd-ar hd-main', ...AR }, text)
        : h('p', { class: 'hd-tr hd-main', lang: code, dir: dir() }, text),
      h('p', { class: 'hd-src' }, d.s, d.g ? h('span', { class: 'hd-grade' }, d.g) : ''),
      h('div', { class: 'hd-acts' },
        saveBtn,
        h('button', { class: 'chip hd-act', onclick: () => void shareSheet(id, d, code) }, icon('share', 16), hdt('hd.share')),
        h('button', { class: 'chip hd-act', onclick: copy }, icon('copy', 16), hdt('hd.copy')))),
    !arOnly && d.a ? h('details', { class: 'hd-sec hd-orig', open: true },
      h('summary', {}, hdt('hd.arabic')),
      h('p', { class: 'hd-ar', ...AR }, d.a)) : '',
    d.e ? h('section', { class: 'hd-sec' }, h('h3', {}, hdt('hd.explain')), ...paras(d.e, code)) : '',
    d.h?.length ? h('section', { class: 'hd-sec' }, h('h3', {}, hdt('hd.lessons')),
      h('ul', { class: 'hd-lessons', lang: code }, ...d.h.map((x) => h('li', {}, x)))) : '',
    full ? '' : h('p', { class: 'muted small' }, hdt('hd.offline')),
    h('p', { class: 'hd-credit small muted' }, hdt('hd.credit'), ' ',
      h('a', { href: sourceUrl(id, code), target: '_blank', rel: 'noopener' }, hdt('hd.readMore'))),
    h('a', { class: 'chip hd-more', href: '#/hadith' }, icon('library', 16), hdt('hd.mine')));
}

const paras = (s: string, code: string) => s.split(/\n+/).map((x) => x.trim()).filter(Boolean).map((x) => h('p', { lang: code }, x));

function plain(d: HadithDetail, code: string) {
  const lines = code === 'ar' ? [d.a || d.t] : [d.a, d.t].filter(Boolean);
  return `${lines.join('\n\n')}\n— ${d.s}${d.g ? ` (${d.g})` : ''}\n\n${hdt('hd.shareFoot')}`;
}

async function mineView(code: string): Promise<HTMLElement> {
  const day = await hadithOfDay();
  const saved = savedHadiths();
  const rows = await Promise.all(saved.map(async (s) => ({ s, r: await record(s.id, code) })));
  const list = await noteHadiths(code);
  if (!day && !list.length) return h('p', { class: 'muted hd-fail' }, hdt('hd.failed'));
  return h('div', { class: 'hd-view' },
    day ? h('a', { class: 'hd-card hd-day', href: `#/hadith/${day.h[0]}` },
      h('span', { class: 'hd-kicker' }, icon('sun', 16), hdt('hd.ofDay')),
      h('p', { class: 'hd-main', lang: day.code, dir: day.code === 'ar' ? 'rtl' : dir() }, day.h[1]),
      h('p', { class: 'hd-src' }, day.h[2])) : '',
    h('h2', { class: 'hd-h' }, hdt('hd.mine')),
    rows.length ? h('div', { class: 'hd-list' }, ...rows.filter((x) => x.r).map(({ s, r }) => h('a', { class: 'hd-row', href: `#/hadith/${s.id}` },
      h('p', { lang: code, dir: code === 'ar' ? 'rtl' : dir() }, code === 'ar' ? r!.d.a || r!.d.t : r!.d.t),
      h('span', { class: 'hd-src' }, r!.d.s))))
      : h('p', { class: 'muted hd-none' }, hdt('hd.none')));
}

/** Me's card: Hadith of the day, a tap opens it. Empty when the hadiths cannot be had. */
export function hadithDayCard(): HTMLElement {
  const box = h('div', { class: 'hd-daycard-slot' });
  void hadithOfDay().then((day) => {
    if (!day) return;
    box.replaceChildren(h('a', { class: 'me-card hd-daycard', href: `#/hadith/${day.h[0]}` },
      h('span', { class: 'hd-kicker' }, icon('sun', 16), hdt('hd.ofDay')),
      h('p', { class: 'hd-main', lang: day.code, dir: day.code === 'ar' ? 'rtl' : dir() }, day.h[1]),
      h('span', { class: 'hd-src' }, day.h[2]),
      h('span', { class: 'hd-daylinks' }, h('span', { class: 'chip' }, hdt('hd.open'), icon('right', 14)))));
  });
  return box;
}

// ── Share as a picture: 1080 × 1350 (taller when the hadith needs it; never cut, never smaller than legible) ──
// The sheet shows the card itself; "With the app's link" (remembered, on by default) adds the app's name to the card and
// the hadith's link to the message, "Card only" shares the picture alone (HadeethEnc's credit always stays on it).
function shareSheet(id: number, d: HadithDetail, code: string) {
  haptic();
  let link = true;
  try { link = localStorage.getItem('hadithShareLink') !== '0'; } catch { /* ignore */ }
  const img = h('img', { class: 'hd-share-img', alt: '' }) as HTMLImageElement;
  let url = '';
  const draw = async () => {
    const c = await cardCanvas(d, code, link);
    const b = await new Promise<Blob | null>((ok) => c.toBlob(ok, 'image/png'));
    if (!b) return;
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(b);
    img.src = url;
  };
  const opt = (on: boolean, label: string) => {
    const b = h('button', { class: `chip hd-opt${link === on ? ' on' : ''}`, 'aria-pressed': String(link === on),
      onclick: () => {
        link = on;
        try { localStorage.setItem('hadithShareLink', on ? '1' : '0'); } catch { /* ignore */ }
        dlg.querySelectorAll('.hd-opt').forEach((x, i) => { const sel = (i === 0) === on; x.classList.toggle('on', sel); x.setAttribute('aria-pressed', String(sel)); });
        void draw();
      } }, label);
    return b;
  };
  const close = () => dlg.close();
  const dlg = h('dialog', { class: 'sheet bottom hd-share' },
    h('div', { class: 'sheet-head' }, h('h2', {}, hdt('hd.shareAs')),
      h('button', { class: 'icon-btn', 'aria-label': hdt('hd.close'), onclick: close }, '✕')),
    h('div', { class: 'hd-share-prev' }, img),
    h('div', { class: 'hd-opts', role: 'group' }, opt(true, hdt('hd.withLink')), opt(false, hdt('hd.cardOnly'))),
    h('button', { class: 'primary brand-btn hd-share-go', onclick: () => { close(); void shareCard(id, d, code, link); } },
      icon('share', 18), hdt('hd.share'))) as HTMLDialogElement;
  dlg.addEventListener('close', () => { dlg.remove(); if (url) URL.revokeObjectURL(url); });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
  window.addEventListener('hashchange', close, { once: true });
  document.body.append(dlg);
  dlg.showModal();
  void draw();
}

async function shareCard(id: number, d: HadithDetail, code: string, link: boolean) {
  try {
    const c = await cardCanvas(d, code, link);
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
    if (text) { try { await navigator.clipboard.writeText(`${plain(d, code)}\n${text}`); } catch { /* ignore */ } }
  } catch (e) { if ((e as Error).name !== 'AbortError') toast((e as Error).message); }
}

const AR_FONT = `'Noto Naskh Arabic', 'AmiriQuran', 'ArabicUI', serif`;
const UI_FONT = `'Nunito', system-ui, sans-serif`;

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const out: string[] = [];
  for (const para of text.split(/\n+/)) {
    let line = '';
    for (const w of para.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${w}` : w;
      if (line && ctx.measureText(next).width > width) { out.push(line); line = w; } else line = next;
    }
    if (line) out.push(line);
  }
  return out;
}

async function cardCanvas(d: HadithDetail, code: string, brand = true): Promise<HTMLCanvasElement> {
  await Promise.all([document.fonts.load(`48px ${AR_FONT}`, 'قال'), document.fonts.load(`40px ${UI_FONT}`)]).catch(() => {});
  const W = 1080, PAD = 96, TW = W - PAD * 2;
  const probe = document.createElement('canvas').getContext('2d')!;
  const ar = d.a || (code === 'ar' ? d.t : '');
  const tr = code === 'ar' ? '' : d.t;
  // Largest sizes at which everything fits in 1350; else the card grows (up to 1920), and only then the type shrinks.
  let arSize = 54, trSize = 40, arLines: string[] = [], trLines: string[] = [], height = 0;
  const measure = () => {
    probe.font = `${arSize}px ${AR_FONT}`;
    probe.direction = 'rtl';
    arLines = ar ? wrap(probe, ar, TW) : [];
    probe.font = `${trSize}px ${UI_FONT}`;
    probe.direction = dir();
    trLines = tr ? wrap(probe, tr, TW) : [];
    height = 230 + arLines.length * arSize * 1.75 + (ar && tr ? 56 : 0) + trLines.length * trSize * 1.45 + 260;
  };
  measure();
  while (height > 1350 && (arSize > 40 || trSize > 30)) { arSize = Math.max(40, arSize - 2); trSize = Math.max(30, trSize - 2); measure(); }
  const H = Math.max(1350, Math.min(Math.ceil(height), 4000));
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d')!;
  const css = getComputedStyle(document.documentElement);
  const deep = css.getPropertyValue('--accent').trim() || '#0a6e55';
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#0b1712'); g.addColorStop(1, deep);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // A soft light behind the words, and a thin frame.
  const glow = ctx.createRadialGradient(W / 2, H * 0.42, 40, W / 2, H * 0.42, W * 0.8);
  glow.addColorStop(0, 'rgba(255,236,190,.16)'); glow.addColorStop(1, 'rgba(255,236,190,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
  frame(ctx, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,236,190,.9)';
  ctx.font = `700 34px ${UI_FONT}`;
  ctx.fillText(hdt('hd.title').toUpperCase(), W / 2, 140);
  // Short hadiths sit in the middle of the card, not under the heading.
  let y = 230 + Math.max(0, (H - height) / 2);
  ctx.fillStyle = '#fff';
  if (arLines.length) {
    ctx.font = `${arSize}px ${AR_FONT}`;
    ctx.direction = 'rtl';
    for (const l of arLines) { y += arSize * 1.75; ctx.fillText(l, W / 2, y - arSize * 0.5); }
  }
  if (arLines.length && trLines.length) y += 56;
  if (trLines.length) {
    ctx.font = `${trSize}px ${UI_FONT}`;
    ctx.direction = dir();
    ctx.fillStyle = 'rgba(255,255,255,.86)';
    for (const l of trLines) { y += trSize * 1.45; ctx.fillText(l, W / 2, y - trSize * 0.35); }
  }
  ctx.direction = dir();
  ctx.fillStyle = 'rgba(255,236,190,.92)';
  ctx.font = `700 32px ${UI_FONT}`;
  ctx.fillText(`${d.s}${d.g ? ` · ${d.g}` : ''}`, W / 2, H - 170, TW);
  ctx.fillStyle = 'rgba(255,255,255,.6)';
  ctx.font = `26px ${UI_FONT}`;
  ctx.fillText(hdt('hd.shareFoot'), W / 2, H - 118, TW);
  if (brand) {
    ctx.font = `800 30px ${UI_FONT}`;
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    ctx.fillText('ayah studio', W / 2, H - 72);
  }
  return c;
}

/** A thin double gold frame with an eight-pointed star in each corner and under the heading. */
function frame(ctx: CanvasRenderingContext2D, W: number, H: number) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,224,160,.55)'; ctx.lineWidth = 3;
  ctx.strokeRect(40, 40, W - 80, H - 80);
  ctx.strokeStyle = 'rgba(255,224,160,.28)'; ctx.lineWidth = 1.5;
  ctx.strokeRect(54, 54, W - 108, H - 108);
  const star = (x: number, y: number, r: number) => {
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (Math.PI / 8) * i - Math.PI / 2, rr = i % 2 ? r * 0.55 : r;
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fillStyle = '#0d1a14'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,224,160,.8)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r * 0.2, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,224,160,.85)'; ctx.fill();
  };
  for (const [x, y] of [[47, 47], [W - 47, 47], [47, H - 47], [W - 47, H - 47]]) star(x, y, 20);
  // Ornament under the heading: a line, a star, a line.
  ctx.strokeStyle = 'rgba(255,224,160,.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(W / 2 - 150, 176); ctx.lineTo(W / 2 - 26, 176); ctx.moveTo(W / 2 + 26, 176); ctx.lineTo(W / 2 + 150, 176); ctx.stroke();
  star(W / 2, 176, 13);
  ctx.restore();
}
