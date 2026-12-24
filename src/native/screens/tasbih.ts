// The tasbih counter on the phone (ui/tasbih.ts keeps the web's): one big round button counts, a ring fills towards the
// goal, and behind it today's photo paints in a stroke per count. Built from the journey's counts and drawn by the kit;
// the strokes are the web picture's own (tasbihPicture.ts, painted on a small canvas off screen) sent as a picture.
import { colN, row, safe, type N } from '../nativeUi';
import { alpha, coverKit, drawn, drawnLater, iconArt, mix, img, surface, svgArt, tx, ui, type Look, type Taps } from './base';
import { cssBox, cssSize, cssText } from '../tokens';
import { addDhikr, todayRec } from '../../data/journey';
import { DHIKR, goals, type DhikrId } from '../../data/goals';
import { isDevoted, tasbihPictureShown } from '../../data/devoted';
import { dvt } from '../../i18n/devoted';
import { t, type Key } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { haptic } from '../../ui/dom';
import { cheerArt } from './cheer';
import { picOn, setPicOn, tasbihPicture, type TasbihPicture } from '../../ui/tasbihPicture';

const MW = 270, MH = 480, STROKE_MS = 550;
const WHITE = '#ffffffff';
// The counter's look, read from the web's own rules (styles.css: .tasbih, .tb-*), never typed here (docs/native.md).
const TB = ['tasbih'];
/** A picture of a web box's own background (radial gradients the kit cannot draw), shadow left to the kit. */
// Never awaited (drawnLater): the counter opens at once on plain colours and the pictures come in a moment later
// (Marwan 2026-12-05: Count "didn't open" while the full-screen sky was drawn).
const face = (key: string, cls: string, w: number, h: number, round = false, within = '') => drawnLater(key, () => {
  const el = document.createElement('div');
  el.className = cls;
  el.style.cssText = `display:block;position:static;margin:0;padding:0;width:${w}px;height:${h}px;box-shadow:none;max-width:none;max-height:none${round ? ';border-radius:50%' : ''}`;
  if (!within) return el;
  // A rule that needs its parent (`.tasbih.pic .tb-btn`): the parent around it, with no look of its own.
  const p = document.createElement('div');
  p.className = within;
  p.style.cssText = `display:block;position:static;margin:0;padding:0;width:${w}px;height:${h}px;background:none;border:0`;
  p.append(el);
  return p;
}, w, h);

/** The counter's pictures drawn ahead (Goals calls it while idle), so Count opens on the finished look. */
export function warmTasbih(L: Look) {
  const W = innerWidth, H = innerHeight, size = Math.min(W * 0.78, 300);
  void face(`tb-sky:${L.accent}:${L.bg}:${W}x${H}`, 'tasbih', W, H);
  void face(`tb-face:${L.accent}:${L.card}:0:${size}`, 'tb-btn', size, size, true, '');
}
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
  // One cover on its way at a time (Marwan 5 Dec: fast taps stacked a picture and a repaint every 80 ms each and lagged);
  // a cover asked for meanwhile goes once the one in flight has landed.
  let sending = false, again = false;
  const sendCover = () => {
    const c = pic?.el.querySelector('canvas');
    if (!c) return;
    if (sending) { again = true; return; }
    sending = true;
    const op = c.style.opacity === '0' ? 0 : 1;
    void ui().art({ key: 'tb-cover', png: (c as HTMLCanvasElement).toDataURL('image/png').split(',')[1], w: MW, h: MH })
      .then(() => { coverN = op ? coverN + 1 : -1; scr.paint(); }).catch(() => {})
      .finally(() => { sending = false; if (again) { again = false; sendCover(); } });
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
  // A tap's motion, as the web's: the stroke paints in over STROKE_MS (the cover sent a few times a second while it
  // moves) and the ring's fill eases to its new length over .25 s (.tb-fill's transition).
  let ringFrom = 0, ringTo = 0, ringT0 = 0, loopT = 0;
  const ringNow = () => { const p = Math.min(1, (performance.now() - ringT0) / 250); return ringFrom + (ringTo - ringFrom) * (1 - (1 - p) ** 3); };
  const motion = () => {
    clearTimeout(loopT);
    const t0 = performance.now();
    const step = () => {
      const el = performance.now() - t0;
      if (pic) sendCover(); else if (el < 300) scr.paint(); // the ring's ease is .25 s; no picture: nothing else moves
      if (el < (pic ? STROKE_MS + 60 : 300)) loopT = window.setTimeout(step, pic ? 120 : 60);
    };
    loopT = window.setTimeout(step, 40);
  };
  const setPic = (tap: boolean) => {
    if (!pic) return;
    pic.set(id, count(), target(), tap);
    void sendPhoto();
    clearTimeout(sendT);
    sendCover();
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
    motion();
    scr.paint();
  };

  coverKit('tasbih');
  const scr = surface('tasbih', root, async (tp: Taps, L: Look) => {
    const d = DHIKR.find((x) => x.id === id)!;
    const n = count(), goal = target();
    const laps = n % goal === 0 && n > 0 ? goal : n % goal;
    const met = n >= goal;
    // Over the picture the words keep a glow in the background's colour (the web's text-shadow), never a box.
    const halo: Partial<N> = pic ? { sh: [0, 14, L.bg] } : {};
    const W = innerWidth, H = innerHeight, sf = safe();
    const size = Math.min(W * 0.78, 300);
    const want = laps / goal;
    if (Math.abs(want - ringTo) > 1e-6) { ringFrom = ringT0 ? ringNow() : want; ringTo = want; ringT0 = performance.now(); }
    const R = 104, C = 2 * Math.PI * R, q = Math.round(ringNow() * 120);
    const ringK = await svgArt(`tbring:${q}:${L.line}`, `<circle cx="120" cy="120" r="${R}" fill="none" stroke="${'#' + L.line.slice(3)}" stroke-width="8"/>`
      + (q ? `<circle cx="120" cy="120" r="${R}" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - q / 120)}" transform="rotate(-90 120 120)"/>` : ''),
    size, size, L.accent, '0 0 240 240');
    // The growing picture is Devoted's (owner 10 Dec): free users see its first strokes, and the tag beside its button
    // (owner 13 Dec: every Devoted perk locked and tagged); a tap asks for Devoted.
    const dvM = isDevoted() ? null : await import('./devotedTag');
    const dvA = dvM ? await dvM.devotedArt() : null;
    const [picK, closeK] = await Promise.all([iconArt('scenes', 20, cssText('button:icon-btn', [...TB, 'tb-top', 'tb-acts']).c ?? L.text), iconArt('close', 22, L.text)]);
    const [skyK, faceK] = await Promise.all([
      face(`tb-sky:${L.accent}:${L.bg}:${W}x${H}`, 'tasbih', W, H),
      face(`tb-face:${L.accent}:${L.card}:${pic ? 1 : 0}:${size}`, 'tb-btn', size, size, true, pic ? 'tasbih pic' : '')]);

    // Round complete: the user's own character cheers under the counter (Duolingo's celebrating character).
    const meK = met ? await cheerArt(56, 64) : '';
    const kids: N[] = [colN({ abs: [0, 0, 0, 0] }, img(skyK, W, H))];
    if (pic) {
      const s = Math.max(W / MW, H / MH), pw = MW * s, ph = MH * s;
      const at = [(H - ph) / 2, null, null, (W - pw) / 2];
      if (photoKey) kids.push(colN({ abs: at, w: pw, h: ph }, img(photoKey, pw, ph)));
      if (coverN > 0) kids.push(colN({ abs: at, w: pw, h: ph }, img('tb-cover', pw, ph)));
      else if (!photoKey || coverN === 0) kids.push(colN({ abs: [0, 0, 0, 0] }, img(skyK, W, H)));
      kids.push(colN({ abs: [0, 0, 0, 0], bg: alpha(L.bg, 0.5 * shown) }));
    }
    const CH = [...TB, 'chips tb-chips'];
    // Rows of 3, 2 and 1, each centred on its own (Marwan 5 Dec: the wrapped rows sat off to one side).
    const cg = cssSize('chips tb-chips', TB).gap || 8;
    const chipN = DHIKR.map((x) => {
      const on = x.id === id, cb = cssBox(`button:chip${on ? ' on' : ''}`, CH), ct = cssText(`button:chip${on ? ' on' : ''}`, CH);
      return row({ ...cb, bg: !on && pic ? alpha(L.card, 0.72) : cb.bg, fit: true, al: 'c', tap: tp.on(() => { if (id === x.id) return; haptic(6); id = x.id; setPic(false); scr.paint(); }), label: x.ar },
        tx(x.ar, ct.z!, ct.c ?? L.text, { wt: ct.wt, rtl: true }));
    });
    const chips = colN({ gap: cg, w: W - 32 }, ...[[0, 3], [3, 5], [5, chipN.length]].map(([a, b]) => row({ gap: cg, jc: 'c', w: W - 32 }, ...chipN.slice(a, b))));
    const BT = [...TB, `button:tb-btn${met ? ' met' : ''}`], bb = cssBox(`button:tb-btn${met ? ' met' : ''}`, TB);
    const numT = cssText('b:tb-num', [...BT, 'tb-center']), ofT = cssText('span:tb-of', [...BT, 'tb-center']);
    const btn = colN({ w: size, h: size, r: size / 2, sh: bb.sh, bd: met ? [1, L.accent] : [1, L.line], jc: 'c', al: 'c', gap: 6, tap: tp.on(tapCount), label: t('tb.count') },
      faceK ? colN({ abs: [0, 0, 0, 0] }, img(faceK, size)) : colN({ abs: [0, 0, 0, 0], r: size / 2, bg: L.card, bd: [6, mix(L.accent, L.card, 0.25)] }),
      colN({ abs: [0, 0, 0, 0] }, img(ringK, size)),
      colN({ k: n === goal ? 'n:met' : `n:${id}:${n}`, anim: n === goal ? 'pulse' : 'pop' }, tx(String(n), Math.min(numT.z || 84, W * 0.18), numT.c ?? L.text, { wt: numT.wt, f: numT.f, ta: 'c', ...halo })),
      tx(met ? t('tb.done', { n: goal }) : t('tb.of', { n: goal }), ofT.z!, ofT.c ?? L.muted, { wt: ofT.wt, f: ofT.f, ta: 'c', ...halo }));
    const TP = [...TB, 'tb-top'], ib = cssSize('button:icon-btn', TP), ibB = cssBox('button:icon-btn', TP), h2 = cssText('h2:', TP);
    const und = cssBox('button:chip', [...TP, 'tb-acts']), undT = cssText('button:chip', [...TP, 'tb-acts']);
    const top = row({ p: [sf.t + (cssBox('tasbih').p?.[0] ?? 12), 0, 0, 0], gap: 6, al: 'c' },
      colN({ ...ibB, p: undefined, w: ib.w || 44, h: ib.h || 44, jc: 'c', al: 'c', tap: tp.on(close), label: t('common.close') }, img(closeK, 22)),
      tx(t('tb.title'), h2.z!, h2.c ?? L.text, { wt: h2.wt, grow: 1, ta: 'c', ...halo }),
      tasbihPictureShown() ? colN({ ...ibB, p: undefined, w: ib.w || 44, h: ib.h || 44, jc: 'c', al: 'c', op: pic ? 1 : 0.55, tap: tp.on(() => togglePic(!pic)), label: t('tb.pic') }, img(picK, 20)) : colN({ w: ib.w || 44, h: 44 }),
      dvM && dvA && pic ? row({ h: 44, al: 'c', fit: true, tap: tp.on(() => dvM.askDevoted(dvt('dv.pPicture'))), label: dvt('dv.pPicture') }, dvM.devotedTag(dvA, true)) : null,
      row({ ...und, bg: pic ? alpha(L.card, 0.72) : und.bg, fit: true, al: 'c', tap: tp.on(() => { if (count() > 0) { addDhikr(id, -1); setPic(false); scr.paint(); } }), label: t('tb.undo') },
        tx(t('tb.undo'), undT.z!, undT.c ?? L.text, { wt: undT.wt })));
    const arT = cssText('p:tb-ar', TB), enT = cssText('p:tb-en muted', TB), hiT = cssText('p:muted small tb-hint', TB);
    // As the web's column: the head at the top, the hint at the bottom, the button centred in what is left (margin: auto).
    const gp = cssSize('tasbih').gap || 10;
    const main = colN({ abs: [0, null, null, 0], w: W, h: H, p: [0, 16, Math.max(16, sf.b), 16], al: 'c', jc: 'b' },
      colN({ al: 'c', gap: gp },
        top, chips,
        colN({ al: 'c', gap: 0, p: [18 - gp + 10, 0, 0, 0], fit: true },
          // Amiri's marks rise high and its baseline sits low: a roomy line so the meaning never runs into it (5 Dec)
          tx(d.ar, arT.z || Math.min(44, Math.max(30, W * 0.08)), arT.c ?? L.text, { f: 'a', wt: 400, rtl: true, ta: 'c', lh: Math.round(2.1 * (arT.z || Math.min(44, Math.max(30, W * 0.08)))), ...halo }),
          colN({ h: 6 }),
          tx(t(d.key as Key), enT.z!, pic ? L.text : enT.c ?? L.muted, { ta: 'c', wt: enT.wt, f: enT.f, ...halo }))),
      btn,
      // The web's <p> keeps its 1em bottom margin above the dialog's padding.
      met && meK ? row({ p: [0, 0, hiT.z ?? 13, 0], al: 'c', jc: 'c', gap: 8 }, img(meK, 56, 64, { anim: 'bob' }),
        tx(t('tb.done', { n: goal }), (hiT.z || 13) + 2, pic ? L.text : L.accent, { wt: 900, ...halo })) :
      colN({ p: [0, 0, hiT.z ?? 13, 0], al: 'c' }, tx(t('tb.hint'), hiT.z!, pic ? L.text : hiT.c ?? L.muted, { ta: 'c', wt: hiT.wt, f: hiT.f, lh: Math.round(1.45 * (hiT.z || 13)), ...halo })));
    return { body: colN({ w: W, h: H, clip: true }, ...kids, main), bg: L.bg };
  }, ['theme-changed', 'journey-changed']);

  function close() {
    clearTimeout(sendT); clearTimeout(loopT);
    pic?.destroy();
    host.remove();
    scr.gone();
    root.remove();
    coverKit(null);
    removeEventListener('hashchange', close);
    window.dispatchEvent(new Event('tasbih-closed'));
  }
  addEventListener('hashchange', close, { once: true });
  window.dispatchEvent(new Event('tasbih-opened'));
  if (picOn()) requestAnimationFrame(() => togglePic(true));
  return { close };
}
