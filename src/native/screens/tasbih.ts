// The tasbih counter on the phone (ui/tasbih.ts keeps the web's): one big round button counts, a ring fills towards the
// goal, and behind it today's photo paints in a stroke per count. Built from the journey's counts and drawn by the kit;
// the strokes are the web picture's own (tasbihPicture.ts, painted on a small canvas off screen) sent as a picture.
import { colN, row, safe, type N } from '../nativeUi';
import { alpha, coverKit, iconArt, img, surface, svgArt, tx, ui, type Look, type Taps } from './base';
import { addDhikr, todayRec } from '../../data/journey';
import { DHIKR, goals, type DhikrId } from '../../data/goals';
import { t, type Key } from '../../i18n';
import { haptic } from '../../ui/dom';
import { picOn, setPicOn, tasbihPicture, type TasbihPicture } from '../../ui/tasbihPicture';

const MW = 270, MH = 480, STROKE_MS = 550;
const WHITE = '#ffffffff';

export function openTasbihNative(start: DhikrId = 'subhan') {
  let id: DhikrId = start;
  const target = () => goals().dhikr[id] || 33;
  const count = () => todayRec().dk?.[id] ?? 0;
  const root = document.createElement('div');
  root.className = 'nui-own';
  root.style.cssText = 'position:fixed;inset:0;pointer-events:none';
  document.body.append(root);

  // —— the picture: painted by the web's own brush on a small canvas out of sight, sent as two pictures ——
  let pic: TasbihPicture | null = null, shown = 0, photoKey = '', coverN = 0, sendT = 0;
  const host = document.createElement('div');
  host.className = 'tasbih';
  host.style.cssText = `position:fixed;left:-${innerWidth + 4000}px;top:0;width:${innerWidth}px;height:${innerHeight}px;display:block;pointer-events:none`;
  document.body.append(host);
  const sendCover = () => {
    const c = pic?.el.querySelector('canvas');
    if (!c) return;
    const op = c.style.opacity === '0' ? 0 : 1;
    void ui().art({ key: 'tb-cover', png: (c as HTMLCanvasElement).toDataURL('image/png').split(',')[1], w: MW, h: MH }).then(() => { coverN = op ? coverN + 1 : -1; scr.paint(); }).catch(() => {});
  };
  const sendPhoto = async () => {
    const im = pic?.el.querySelector('img');
    if (!im?.src) return;
    const key = `tb-photo:${im.src.split('/').pop()}`;
    if (key === photoKey) return;
    try { if (!im.complete) await im.decode(); } catch { return; }
    if (!im.naturalWidth) return;
    const c = document.createElement('canvas');
    c.width = 720; c.height = 1280;
    try { c.getContext('2d')!.drawImage(im, 0, 0, 720, 1280); } catch { return; }
    await ui().art({ key, png: c.toDataURL('image/jpeg', 0.86).split(',')[1], w: MW, h: MH }).catch(() => {});
    photoKey = key;
    scr.paint();
  };
  const setPic = (tap: boolean) => {
    if (!pic) return;
    pic.set(id, count(), target(), tap);
    void sendPhoto();
    clearTimeout(sendT);
    sendCover();
    if (tap) sendT = window.setTimeout(sendCover, STROKE_MS + 40);
  };
  const togglePic = (on: boolean) => {
    setPicOn(on);
    if (on && !pic) { pic = tasbihPicture((k) => { shown = k; }); host.append(pic.el); pic.el.style.visibility = 'visible'; setPic(false); }
    else if (!on && pic) { pic.destroy(); pic.el.remove(); pic = null; photoKey = ''; coverN = 0; shown = 0; }
    scr.paint();
  };

  const tapCount = () => {
    const before = count();
    addDhikr(id, 1);
    haptic(before + 1 === target() ? 30 : 8);
    void import('../../ui/sfx').then((m) => m.sfx.bead(before + 1 === target()));
    setPic(true);
    scr.paint();
  };

  coverKit('tasbih');
  const scr = surface('tasbih', root, async (tp: Taps, L: Look) => {
    const d = DHIKR.find((x) => x.id === id)!;
    const n = count(), goal = target();
    const laps = n % goal === 0 && n > 0 ? goal : n % goal;
    const met = n >= goal;
    const W = innerWidth, H = innerHeight, sf = safe();
    const size = Math.min(W * 0.78, 300);
    const R = 104, C = 2 * Math.PI * R, q = Math.round((laps / goal) * 120);
    const ringK = await svgArt(`tbring:${q}:${L.line}`, `<circle cx="120" cy="120" r="${R}" fill="none" stroke="${'#' + L.line.slice(3)}" stroke-width="8"/>`
      + (q ? `<circle cx="120" cy="120" r="${R}" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - q / 120)}" transform="rotate(-90 120 120)"/>` : ''),
    size, size, L.accent, '0 0 240 240');
    const [picK, closeK] = await Promise.all([iconArt('scenes', 20, pic ? L.text : L.muted), iconArt('close', 22, L.text)]);

    const kids: N[] = [];
    if (pic) {
      const s = Math.max(W / MW, H / MH), pw = MW * s, ph = MH * s;
      const at = [(H - ph) / 2, null, null, (W - pw) / 2];
      if (photoKey) kids.push(colN({ abs: at, w: pw, h: ph }, img(photoKey, pw, ph)));
      if (coverN > 0) kids.push(colN({ abs: at, w: pw, h: ph }, img('tb-cover', pw, ph)));
      else if (!photoKey || coverN === 0) kids.push(colN({ abs: [0, 0, 0, 0], bg: L.bg }));
      kids.push(colN({ abs: [0, 0, 0, 0], bg: alpha(L.bg, 0.5 * shown) }));
    }
    const chips = row({ gap: 8, wrap: true, jc: 'c' }, ...DHIKR.map((x) => row({ p: [8, 14, 8, 14], r: 99, fit: true, bg: x.id === id ? L.accent : alpha(L.card, 0.9), bd: [1.5, x.id === id ? L.accent : L.line],
      tap: tp.on(() => { if (id === x.id) return; haptic(6); id = x.id; setPic(false); scr.paint(); }), label: x.ar },
    tx(x.ar, 16, x.id === id ? WHITE : L.text, { wt: 400, f: 'q', rtl: true }))));
    const btn = colN({ w: size, h: size, r: size / 2, bg: alpha(L.card, met ? 0.96 : 0.9), bd: met ? [1.5, L.accent] : undefined, sh: met ? [0, 40, alpha(L.accent, 0.5)] : undefined,
      jc: 'c', al: 'c', gap: 6, tap: tp.on(tapCount), label: t('tb.count') },
    colN({ abs: [0, 0, 0, 0] }, img(ringK, size)),
    tx(String(n), Math.min(84, W * 0.18), L.text, { wt: 900, ta: 'c' }),
    tx(met ? t('tb.done', { n: goal }) : t('tb.of', { n: goal }), 15, L.muted, { wt: 700, ta: 'c' }));
    const top = row({ p: [sf.t + 10, 12, 6, 12], gap: 8, al: 'c' },
      colN({ w: 42, h: 42, r: 21, tap: tp.on(close), label: t('common.close') }, img(closeK, 22)),
      tx(t('tb.title'), 20, L.text, { wt: 900, grow: 1, ta: 'c' }),
      colN({ w: 42, h: 42, r: 21, op: pic ? 1 : 0.6, tap: tp.on(() => togglePic(!pic)), label: t('tb.pic') }, img(picK, 20)),
      row({ p: [7, 12, 7, 12], r: 99, fit: true, bg: L.soft, bd: [1.5, L.line], tap: tp.on(() => { if (count() > 0) { addDhikr(id, -1); setPic(false); scr.paint(); } }), label: t('tb.undo') },
        tx(t('tb.undo'), 14, L.text, { wt: 800 })));
    const main = colN({ abs: [0, 0, 0, 0], p: [0, 16, sf.b + 16, 16], al: 'c', gap: 10 },
      top, chips,
      colN({ al: 'c', gap: 2, p: [4, 16, 8, 16], r: 20, fit: true, bg: pic ? alpha(L.bg, 0.78) : undefined },
        tx(d.ar, Math.min(44, Math.max(30, W * 0.08)), L.text, { f: 'q', wt: 400, rtl: true, ta: 'c', lh: 64 }),
        tx(t(d.key as Key), 15, L.muted, { ta: 'c' })),
      colN({ grow: 1, jc: 'c', al: 'c' }, btn),
      colN({ p: [6, 12, 6, 12], r: 14, fit: true, bg: pic ? alpha(L.bg, 0.78) : undefined }, tx(t('tb.hint'), 13, L.muted, { ta: 'c' })));
    return { body: colN({ w: W, h: H, clip: true }, ...kids, main), bg: L.bg };
  }, ['theme-changed', 'journey-changed']);

  function close() {
    clearTimeout(sendT);
    pic?.destroy();
    host.remove();
    scr.gone();
    root.remove();
    coverKit(null);
    removeEventListener('hashchange', close);
    window.dispatchEvent(new Event('tasbih-closed'));
  }
  addEventListener('hashchange', close, { once: true });
  if (picOn()) requestAnimationFrame(() => togglePic(true));
  return { close };
}
