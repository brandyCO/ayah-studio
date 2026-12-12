// Your character as stickers (2026-12-01, the plan's "WhatsApp stickers"): eight 512×512 pictures of the user's own
// character in its feelings — the salam, du'a hands, a heart, a thumbs up, a cheer, a thought, a smile, wonder — each with
// the phrase Muslims say with it, in Arabic, under a white sticker edge on a clear background. A tap shares one as a
// WebP picture (PNG where the browser cannot make WebP); WhatsApp on Android sends a 512×512 WebP as a sticker. Drawn
// on the phone from the character, nothing is uploaded. Opened from the room (Stickers).
import './stickers.css';
import { figureSvg, parse, type PoseName } from './figure';
import { img } from './weekStory';
import { h, haptic, toast } from './dom';
import { isNative, kitOn, shareFile } from '../native';
import { rt } from '../i18n/ranks';
import { t } from '../i18n';
import '../i18n/late'; // the English strings outside the first page

const S = 512;
// The pose and the phrase said with it. Common words of du'a and greeting, never Quran text.
export const SET: [PoseName | 'cheer', string, string][] = [
  ['salam', 'السلام عليكم', 'salam'],
  ['dua', 'آمين', 'ameen'],
  ['heart', 'جزاك الله خيرًا', 'jazakallah'],
  ['thumb', 'ما شاء الله', 'mashaallah'],
  ['cheer', 'الحمد لله', 'alhamdulillah'],
  ['think', 'إن شاء الله', 'inshaallah'],
  ['happy', 'بارك الله فيك', 'barakallah'],
  ['surprised', 'سبحان الله', 'subhanallah'],
];

export async function sticker(code: string, pose: PoseName | 'cheer', phrase: string): Promise<HTMLCanvasElement> {
  const f = parse(code);
  if (!f) throw new Error('no character');
  const svg = figureSvg(f, pose === 'cheer' ? { still: true, cheer: true } : { still: true, pose })
    .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="786" ');
  const [pic] = await Promise.all([img(svg), document.fonts?.load('800 58px ArabicUI', phrase).catch(() => {})]);
  const c = document.createElement('canvas');
  c.width = S; c.height = S;
  const g = c.getContext('2d')!;
  const ch = 388, cw = (ch * 200) / 262, x = (S - cw) / 2, y = 10;
  // The white sticker edge: the character's silhouette in white, spread round it on its own layer, then that layer
  // drawn once with a soft shadow (one blur per sticker, light on slow phones).
  const sil = document.createElement('canvas');
  sil.width = S; sil.height = S;
  const sg = sil.getContext('2d')!;
  sg.drawImage(pic, x, y, cw, ch);
  sg.globalCompositeOperation = 'source-in';
  sg.fillStyle = '#fff'; sg.fillRect(0, 0, S, S);
  const edge = document.createElement('canvas');
  edge.width = S; edge.height = S;
  const eg = edge.getContext('2d')!;
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; eg.drawImage(sil, Math.cos(a) * 9, Math.sin(a) * 9); }
  g.save();
  g.shadowColor = 'rgba(30,20,60,.28)'; g.shadowBlur = 10; g.shadowOffsetY = 4;
  g.drawImage(edge, 0, 0);
  g.restore();
  g.drawImage(pic, x, y, cw, ch);
  sil.width = edge.width = 0;
  // The phrase in chunky Arabic with a white edge.
  g.direction = 'rtl'; g.textAlign = 'center'; g.lineJoin = 'round';
  g.font = '800 58px ArabicUI, "Noto Sans Arabic", system-ui, sans-serif';
  g.save();
  g.shadowColor = 'rgba(30,20,60,.28)'; g.shadowBlur = 8; g.shadowOffsetY = 3;
  g.lineWidth = 18; g.strokeStyle = '#fff'; g.strokeText(phrase, S / 2, 482, 486);
  g.restore();
  g.fillStyle = '#4a2f8f'; g.fillText(phrase, S / 2, 482, 486);
  return c;
}

const blobOf = (c: HTMLCanvasElement) => new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('no image'))), 'image/webp', 0.92));

export async function shareSticker(c: HTMLCanvasElement, id: string) {
  try {
    const blob = await blobOf(c);
    const ext = blob.type === 'image/webp' ? 'webp' : 'png';
    const name = `ayah-studio-sticker-${id}.${ext}`;
    if (isNative()) {
      const { Filesystem, Directory } = await import('@capacitor/filesystem');
      const data = await new Promise<string>((ok) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.readAsDataURL(blob); });
      const { uri } = await Filesystem.writeFile({ directory: Directory.Cache, path: name, data });
      await shareFile(uri, rt('st.title'), '');
      return;
    }
    const file = new File([blob], name, { type: blob.type });
    if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file] }); return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast(rt('cc.saved'));
  } catch (e) { if ((e as Error).name !== 'AbortError') toast((e as Error).message); }
}

/** The stickers sheet: the eight stickers drawn one per frame, a tap shares one. */
export function openStickers(code: string) {
  if (kitOn()) { void import('../native/screens/dialogs').then((m) => m.openStickersNative(code)); return; }
  const grid = h('div', { class: 'stk-grid' });
  const d = h('dialog', { class: 'sheet bottom stk-sheet' },
    h('div', { class: 'sheet-head' }, h('h2', {}, rt('st.title')), h('button', { class: 'icon-btn', 'aria-label': t('common.close'), onclick: () => d.close() }, '✕')),
    h('p', { class: 'muted small' }, rt('st.sub')), grid);
  d.addEventListener('close', () => d.remove());
  document.body.append(d);
  d.showModal();
  const cells = SET.map(([, phrase, id]) => {
    const b = h('button', { type: 'button', class: 'stk-cell', 'aria-label': phrase, disabled: true }, h('span', { class: 'spinner' }));
    b.dataset.id = id;
    grid.append(b);
    return b;
  });
  let i = 0;
  const next = () => {
    if (!d.open || i >= SET.length) return;
    const [pose, phrase, id] = SET[i], cell = cells[i++];
    void sticker(code, pose, phrase).then((c) => {
      cell.replaceChildren(c);
      cell.disabled = false;
      cell.onclick = () => { haptic(8); cell.animate?.([{ scale: 1 }, { scale: 0.9 }, { scale: 1.04 }, { scale: 1 }], { duration: 360, easing: 'ease-out' }); void shareSticker(c, id); };
    }).catch(() => cell.remove()).finally(() => setTimeout(next, 30));
  };
  setTimeout(next, 120);
}
