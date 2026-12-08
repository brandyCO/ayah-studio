// #/hadith/{id} and #/hadith (My hadiths) laid out by the phone from the hadith data (docs/native.md), as the web's
// hadith page (src/ui/hadith.ts + hadith.css): the photo card in the theme's night with its fine gold frame and corner
// stars, the Prophet's words ﷺ glowing and the narrator's line quieter (drawn from the text itself, never changed), the
// source and grade, Save / Share / Copy, then the original Arabic, the explanation, the lessons and the credit.
import { colN, row, sendArt, type N } from '../nativeUi';
import { alpha, cssTopbar, iconArt, img, surface, svgArt, tx, type Built, type Look, type Taps } from './base';
import { nativeSheet } from '../kit';
import { dpr } from '../stage';
import {
  AR_FONT, UI_FONT, cardCanvas, drawRich, matnSegs, palette, plain, record, shareCard, showMode, sourceLine, wrapRich,
  type RGB, type Rec, type Seg, type Show,
} from '../../ui/hadith';
import { hadithLang, hadithOfDay, isSaved, savedHadiths, sourceUrl, toggleSaved } from '../../data/hadith';
import { hadithPhoto } from '../../data/hadithPhotos';
import { haptic, toast } from '../../ui/dom';
import { dir } from '../../i18n';
import { hdt } from '../../i18n/hadith';

const hexA = (c: RGB, a = 1) => `#${Math.round(a * 255).toString(16).padStart(2, '0')}${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
const rgbA = (c: RGB, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const SYS_FONT = `system-ui, -apple-system, 'Segoe UI', Roboto, 'ArabicUI', sans-serif`;
const WHITE = (a: number) => alpha('#ffffffff', a);
const STAR8 = 'M8 0L9.9 6.1 16 8 9.9 9.9 8 16 6.1 9.9 0 8 6.1 6.1Z';

/** Text with the Prophet's words marked, drawn once as a picture (the phone's text has one colour per run). */
async function richArt(key: string, segs: Seg[], o: { font: string; z: number; lh: number; w: number; rtl: boolean; P: ReturnType<typeof palette>; quiet?: boolean }): Promise<[string, number]> {
  await document.fonts.load(`${o.z}px ${o.font}`, segs.map((s) => s.s).join('').slice(0, 40)).catch(() => {});
  const probe = document.createElement('canvas').getContext('2d')!;
  probe.font = `${o.z}px ${o.font}`;
  probe.direction = o.rtl ? 'rtl' : 'ltr';
  const lines = wrapRich(probe, segs, o.w);
  const lineH = o.z * o.lh, H = Math.ceil(lines.length * lineH + 6);
  const sc = dpr(), c = document.createElement('canvas');
  c.width = Math.round(o.w * sc); c.height = Math.round(H * sc);
  const g = c.getContext('2d')!;
  g.scale(sc, sc);
  g.font = `${o.z}px ${o.font}`;
  g.textBaseline = 'middle';
  const paint = (m: boolean | null) => {
    if (m) { g.fillStyle = rgbA(o.P.matn, 1); g.shadowColor = rgbA(o.P.glow, 0.4); g.shadowBlur = 18 * sc; }
    else if (m === false) { g.fillStyle = rgbA(o.P.soft, 0.74); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 12 * sc; }
    else { g.fillStyle = `rgba(255,255,255,${o.quiet ? 0.9 : 1})`; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 12 * sc; }
  };
  lines.forEach((l, i) => drawRich(g, l, o.w / 2, 3 + (i + 0.5) * lineH, o.rtl, paint));
  return [await sendArt(key, c.toDataURL('image/png').split(',')[1], o.w, H), H];
}

/** The prayer's photo (4:5, from the top) darkening into the card's night, as the web's .hd-photo + .hd-shade. */
async function photoArt(id: number, w: number, P: ReturnType<typeof palette>, band = false): Promise<string> {
  const url = await hadithPhoto(id);
  const key = `hd-photo:${url}:${w}:${P.bg}:${band ? 1 : 0}`;
  const im = new Image();
  im.src = url;
  try { await im.decode(); } catch { return ''; }
  const h = Math.round(w * 1.25), sc = dpr(), c = document.createElement('canvas');
  c.width = Math.round(w * sc); c.height = Math.round(h * sc);
  const g = c.getContext('2d')!;
  g.scale(sc, sc);
  // background: center top / cover (Goals' band: center 20%)
  const k = Math.max(w / im.naturalWidth, h / im.naturalHeight), dw = im.naturalWidth * k, dh = im.naturalHeight * k;
  g.drawImage(im, (w - dw) / 2, band ? (h - dh) * 0.2 : 0, dw, dh);
  const s = g.createLinearGradient(0, 0, 0, h);
  const stops: [number, string][] = band ? [[0, 'rgba(10,8,5,0)'], [0.16, 'rgba(10,8,5,.1)'], [0.3, 'rgba(10,8,5,.62)'], [0.4, 'rgba(10,8,5,.86)'], [0.54, P.bg], [1, P.bg]]
    : [[0, 'rgba(10,8,5,0)'], [0.18, 'rgba(10,8,5,.05)'], [0.32, 'rgba(10,8,5,.58)'], [0.46, 'rgba(10,8,5,.84)'], [0.92, P.bg], [1, P.bg]];
  for (const [o, cl] of stops) s.addColorStop(o, cl);
  g.fillStyle = s; g.fillRect(0, 0, w, h);
  return sendArt(key, c.toDataURL('image/jpeg', 0.86).split(',')[1], w, h);
}

/** The photo card's dressing (fine gold frame, a star in each corner) over a card of the theme's night. */
async function photoCard(P: ReturnType<typeof palette>, photo: string, w: number, pad: number[], kids: (N | null | false)[], o: Partial<N> = {}): Promise<N> {
  const starK = await svgArt(`hd-star:${P.lit.join()}`, `<path d="${STAR8}" fill="${rgbA(P.lit, 1)}"/>`, 16, 16, '#ffffffff', '0 0 16 16');
  return colN({ bg: P.bg.length === 7 ? `#ff${P.bg.slice(1)}` : P.bg, r: 24, clip: true, p: pad, al: 'c', ...o },
    photo ? { t: 'i', img: photo, w, h: Math.round(w * 1.25), abs: [0, 0, null, 0] } as N : null,
    colN({ abs: [14, 14, 14, 14], r: 16, bd: [1.5, hexA(P.lit, 0.5)] }),
    colN({ abs: [19, 19, 19, 19], r: 12, bd: [1, hexA(P.lit, 0.2)] }),
    ...([[6, null, null, 6], [6, 6, null, null], [null, null, 6, 6], [null, 6, 6, null]] as (number | null)[][]).map((a) => img(starK, 16, 16, { abs: a })),
    ...kids);
}

const ornSvg = (P: RGB, w: number, line: number, dot: number) =>
  `<path d="M${w / 2 - 12 - line} 6H${w / 2 - 12}M${w / 2 + 12} 6H${w / 2 + 12 + line}" stroke="${rgbA(P, 0.55)}" stroke-width="1.5"/><circle cx="${w / 2}" cy="6" r="${dot}" fill="${rgbA(P, 0.95)}"/>`;

// The page's slow pieces (the record, the photo darkened into the night, the glowing text as pictures) are made once and
// kept, and Goals' card makes the day's ahead while idle (`warm`), so the page opens at once (QA 8 Dec: 4.8 s at 6x).
const kept = new Map<string, Promise<unknown>>();
function once<T>(key: string, make: () => Promise<T>): Promise<T> {
  let p = kept.get(key) as Promise<T> | undefined;
  if (!p) { p = make(); kept.set(key, p); p.catch(() => kept.delete(key)); if (kept.size > 40) kept.delete(kept.keys().next().value!); }
  return p;
}
const pageW = () => Math.min(innerWidth - 32, 640) - 32; // .screen and .hd-page both pad 16
type Pieces = { rec: { d: Rec; full: boolean } | null; photo: string; ornK: string; ruleK: string; arA: [string, number] | null; trA: [string, number] | null };
function pieces(id: number, code: string, P: ReturnType<typeof palette>, W: number, show0: Show | null): Promise<Pieces & { show: Show | null }> {
  return (async () => {
    const rec = await once(`rec:${id}:${code}`, () => record(id, code));
    if (!rec) return { rec, photo: '', ornK: '', ruleK: '', arA: null, trA: null, show: show0 };
    const { d } = rec;
    const show = show0 ?? showMode(code, d);
    const IW = W - 52;
    const ar = show !== 'tr' ? (code === 'ar' ? d.a || d.t : d.a) : '';
    const trl = show !== 'ar' && code !== 'ar' ? d.t : '';
    const [photo, ornK, ruleK, arA, trA] = await Promise.all([
      once(`ph:${id}:${W}:${P.bg}`, () => photoArt(id, W, P)),
      svgArt(`hd-orn:${P.lit.join()}`, ornSvg(P.lit, 130, 54, 3.5), 130, 12, '#ffffffff', '0 0 130 12'),
      svgArt(`hd-rule:${P.lit.join()}`, ornSvg(P.lit, 120, 44, 3.5), 120, 12, '#ffffffff', '0 0 120 12'),
      ar ? once(`ar:${id}:${IW}:${P.matn.join()}`, () => richArt(`hd-ar:${id}:${IW}:${P.matn.join()}`, matnSegs(ar), { font: AR_FONT, z: 25, lh: 2, w: IW, rtl: true, P })) : null,
      trl ? once(`tr:${id}:${code}:${IW}:${ar ? 17 : 19}:${P.matn.join()}`, () => richArt(`hd-tr:${id}:${code}:${IW}:${ar ? 17 : 19}:${P.matn.join()}`, matnSegs(trl),
        { font: SYS_FONT, z: ar ? 17 : 19, lh: 1.65, w: IW, rtl: dir() === 'rtl', P, quiet: !!ar })) : null]);
    return { rec, photo, ornK, ruleK, arA, trA, show };
  })();
}
/** Makes a hadith's page ahead (Goals' card, while idle), so a tap shows it at once. */
export async function warm(id: number): Promise<void> {
  await pieces(id, await hadithLang(), palette(), pageW(), null).catch(() => {});
}

function back() {
  haptic(6);
  // Where it was opened from (Goals' card, My hadiths, a notification's tab), as Android's back does (src/backButton.ts).
  void import('../../backButton').then(({ backTarget }) => {
    const to = backTarget();
    if (to) location.replace(to); else if (history.length > 1) history.back(); else location.hash = '#/goals';
  });
}

export function mount(root: HTMLElement, at?: string): () => void {
  const id = Number(at) || 0;
  let show: Show | null = null, origOpen = false;
  let rec: { d: Rec; full: boolean } | null | undefined;
  // Each page its own surface: a hadith and My hadiths open over each other, and the one left is pushed out and gone
  // 250 ms later; with one name for both that took the new page with it (QA 8 Dec: My hadiths black, back black too).
  const scr = surface(id ? `hadith-${id}` : 'hadith-mine', root, async (tp, L) => {
    const code = await hadithLang();
    const P = palette();
    const backK = await iconArt('back', 22, L.text);
    const top = cssTopbar(L, { key: backK, tap: tp.on(back), label: hdt('hd.title') }, id ? hdt('hd.title') : hdt('hd.mine'), '');
    const W = pageW();
    const body = id ? await view(tp, L, P, code, W) : await mine(tp, L, P, code, W);
    return { top, body: colN({ p: [8, 32, 130, 32], gap: 16, al: 'c' }, body) } satisfies Built;
  }, ['theme-changed', 'hadiths-changed']);

  async function view(tp: Taps, L: Look, P: ReturnType<typeof palette>, code: string, W: number): Promise<N> {
    const pc = await pieces(id, code, P, W, show);
    rec = pc.rec;
    if (!rec) return tx(hdt('hd.failed'), 15, L.muted, { wt: 400, ta: 'c', p: [24, 8, 24, 8] });
    const { d, full } = rec;
    const choice = code !== 'ar' && !!d.a;
    show = pc.show ?? showMode(code, d);
    // The share sheet's preview made while the page is idle (cardCanvas: a photo and the Arabic, slow on a weak phone).
    const pre = () => void preview(id, d, code, shareLink(), showMode(code, d)).catch(() => {});
    if ('requestIdleCallback' in window) requestIdleCallback(pre, { timeout: 5000 }); else setTimeout(pre, 2000);
    const pad = Math.round(Math.min(300, Math.max(170, W * 0.48))), IW = W - 52;
    const cream = (a: number) => hexA(P.cream, a);
    const { photo, ornK, ruleK, arA, trA } = pc;
    const saved = isSaved(id);
    const ink = hexA(P.ink);
    const [bmK, bmOnK, shK, cpK, libK] = await Promise.all([iconArt('bookmark', 18, '#ffffffff'), iconArt('bookmark', 18, ink),
      iconArt('share', 18, '#ffffffff'), iconArt('copy', 18, '#ffffffff'), iconArt('library', 16, L.text)]);
    // Save / Share / Copy: three equal buttons in one row, the icon over the word, so they fit in every language and stay
    // centred (QA 8 Dec: Copy wrapped alone onto a second row; in Arabic the row sat off-centre).
    const act = (label: string, icon: string, on: boolean, fn: () => void) => colN({ grow: 1, p: [9, 4, 9, 4], minH: 56, r: 16, gap: 4, al: 'c', jc: 'c', label, tap: tp.on(fn),
      bg: on ? cream(0.95) : WHITE(0.12), bd: [1, on ? cream(0.95) : WHITE(0.2)] }, img(icon, 18), tx(label, 13, on ? ink : '#ffffffff', { wt: 800, ln: 1, ta: 'c' }));
    const l = sourceLine(id, d, code, show);
    const langChips = choice ? row({ p: [3, 3, 3, 3], r: 99, gap: 4, fit: true, bg: '#40000000' },
      ...([['both', hdt('hd.both')], ['ar', hdt('hd.arOnly')], ['tr', hdt('hd.trOnly')]] as [Show, string][]).map(([m, lb]) =>
        colN({ p: [6, 12, 6, 12], r: 99, fit: true, bg: m === show ? cream(0.95) : undefined, label: lb, tap: tp.on(() => {
          haptic(6); show = m; try { localStorage.setItem('hadithShow', m); } catch { /* ignore */ } scr.paint();
        }) }, tx(lb, 13, m === show ? ink : WHITE(0.75), { wt: 800 })))) : null;
    const card = await photoCard(P, photo, W, [pad, 26, 24, 26], [
      tx(hdt('hd.title').toUpperCase(), 13, cream(0.95), { wt: 800, ls: 3, ta: 'c', p: [0, 0, 4, 0] }),
      img(ornK, 130, 12, { p: [0, 0, 16, 0] }),
      langChips ? colN({ p: [0, 0, 14, 0], al: 'c' }, langChips) : null,
      d.ti && show !== 'ar' && code !== 'ar' ? tx(d.ti, 16, cream(0.95), { wt: 800, lh: 24, ta: 'c', p: [0, 0, 10, 0] }) : null,
      arA ? img(arA[0], IW, arA[1]) : null,
      arA && trA ? colN({ p: [14, 0, 14, 0], al: 'c' }, img(ruleK, 120, 12)) : null,
      trA ? img(trA[0], IW, trA[1]) : null,
      // Source, then the grade pill under it, both centred (a wrapping row sat off-centre in both directions).
      colN({ w: IW, p: [14, 0, 0, 0], gap: 6, al: 'c' },
        tx(l.s, 14, cream(0.92), { wt: 700, f: 's', ta: 'c', w: IW, rtl: l.ar || undefined }),
        l.g ? colN({ p: [2, 9, 2, 9], r: 99, bg: WHITE(0.14), fit: true }, tx(l.g, 14, cream(0.92), { wt: 800 })) : null),
      tx(l.no, 12.5, cream(0.7), { wt: 700, f: 's', ta: 'c', p: [4, 0, 0, 0], tap: tp.on(() => window.open(sourceUrl(id, code), '_blank')) }),
      row({ w: IW, p: [16, 0, 0, 0], gap: 8, al: 's' },
        act(saved ? hdt('hd.saved') : hdt('hd.save'), saved ? bmOnK : bmK, saved, () => { haptic(); if (toggleSaved(id)) toast(hdt('hd.savedToast')); scr.paint(); }),
        act(hdt('hd.share'), shK, false, () => shareSheet(id, d, code)),
        act(hdt('hd.copy'), cpK, false, () => { void navigator.clipboard.writeText(plain(d, code, show!, id)).then(() => toast(hdt('hd.copied'))).catch(() => {}); })),
    ], { w: W, sh: [10, 28, '#38000000'] });
    const sec = (...k: (N | null)[]) => colN({ w: W, p: [16, 18, 16, 18], r: 20, bg: L.card, bd: [1, L.line], gap: 8 }, ...k);
    const h3 = (s: string, o: Partial<N> = {}) => tx(s, 16, L.accent, { wt: 800, ...o });
    const paras = (s: string) => s.split(/\n+/).map((x) => x.trim()).filter(Boolean).map((x) => tx(x, 16, L.text, { wt: 400, lh: 27 }));
    return colN({ gap: 16, al: 'c' },
      card,
      choice && show === 'tr' ? sec(
        row({ gap: 6, tap: tp.on(() => { origOpen = !origOpen; scr.paint(); }), label: hdt('hd.arabic') }, tx(`${origOpen ? '▾' : '▸'} ${hdt('hd.arabic')}`, 16, L.accent, { wt: 800 })),
        origOpen ? tx(d.a, 23, L.text, { wt: 400, f: 'a', lh: 46, rtl: true, ta: 'e' }) : null) : null,
      d.e ? sec(h3(hdt('hd.explain')), ...paras(d.e)) : null,
      d.h?.length ? sec(h3(hdt('hd.lessons')), ...d.h.map((x) => row({ gap: 8, al: 's' }, tx('•', 16, L.accent, { wt: 900, lh: 26 }), tx(x, 16, L.text, { wt: 400, lh: 26, grow: 1 })))) : null,
      full ? null : tx(hdt('hd.offline'), 13, L.muted, { wt: 400, w: W }),
      row({ w: W, gap: 4, wrap: true },
        tx(hdt('hd.credit'), 13, L.muted, { wt: 400, lh: 20 }),
        tx(hdt('hd.readMore'), 13, L.accent, { wt: 700, lh: 20, tap: tp.on(() => window.open(sourceUrl(id, code), '_blank')) })),
      row({ p: [8, 13, 8, 13], r: 99, gap: 6, fit: true, bg: L.soft, bd: [1.5, L.line], edge: [3, L.line], label: hdt('hd.mine'),
        tap: tp.on(() => { haptic(6); location.hash = '#/hadith'; }) }, img(libK, 16), tx(hdt('hd.mine'), 14, L.text, { wt: 800 })));
  }

  async function mine(tp: Taps, L: Look, P: ReturnType<typeof palette>, code: string, W: number): Promise<N> {
    const day = await hadithOfDay();
    const saved = savedHadiths();
    const rows = (await Promise.all(saved.map(async (s) => ({ s, r: await record(s.id, code) })))).filter((x) => x.r);
    if (!day && !rows.length) return tx(hdt('hd.failed'), 15, L.muted, { wt: 400, ta: 'c', p: [24, 8, 24, 8] });
    const sunK = await iconArt('sun', 16, hexA(P.cream, 0.95));
    const g = { a: 180, s: [[0, mix3(L.accent, P.bg, 0.55)], [0.75, `#ff${P.bg.slice(1)}`]] as [number, string][] };
    return colN({ gap: 16, w: W },
      day ? colN({ r: 24, p: [26, 20, 18, 20], g, edge: [4, mix3(L.accent, '#000000', 0.4)], tap: tp.on(() => { haptic(6); location.hash = `#/hadith/${day.h[0]}`; }), label: hdt('hd.ofDay') },
        row({ gap: 6, jc: 'c', p: [0, 0, 10, 0] }, img(sunK, 16), tx(hdt('hd.ofDay').toUpperCase(), 13, hexA(P.cream, 0.95), { wt: 800, ls: 0.5 })),
        tx(day.h[1], 19, '#ffffffff', { wt: 400, lh: 31, ta: 'c', rtl: day.code === 'ar' || undefined }),
        tx(day.h[2], 14, hexA(P.cream, 0.92), { wt: 700, ta: 'c', p: [14, 0, 0, 0] })) : null,
      tx(hdt('hd.mine'), 18, L.text, { wt: 800, p: [8, 0, 0, 0] }),
      rows.length ? colN({ gap: 10 }, ...rows.map(({ s, r }) => colN({ k: `h${s.id}`, p: [14, 16, 14, 16], r: 18, bg: L.card, bd: [1, L.line], edge: [3, L.line], gap: 6,
        tap: tp.on(() => { haptic(6); location.hash = `#/hadith/${s.id}`; }), label: r!.d.s },
        tx(code === 'ar' ? r!.d.a || r!.d.t : r!.d.t, 15, L.text, { wt: 400, lh: 24, ln: 4, rtl: code === 'ar' || undefined }),
        tx(r!.d.s, 14, L.accent, { wt: 700 }))))
        : tx(hdt('hd.none'), 15, L.muted, { wt: 400, ta: 'c', p: [24, 8, 24, 8] }));
  }

  return () => scr.gone();
}

function mix3(a: string, b: string, k: number): string {
  const n = (c: string) => { const x = c.replace('#', ''); const s = x.length === 8 ? x.slice(2) : x; return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16)); };
  const A = n(a), B = n(b);
  return `#ff${A.map((v, i) => Math.round(v * k + B[i] * (1 - k)).toString(16).padStart(2, '0')).join('')}`;
}

/** Share as a picture, as the web's sheet: the card as it will be sent, which language(s), with the app's link or the card
 *  alone, then Share. */
/** The share card's small preview, made once per look (QA 8 Dec: the Arabic preview was still empty 2.5 s after the sheet
 *  opened at 6x). The page makes the one the sheet opens on while it is idle. */
const previews = new Map<string, Promise<[string, number]>>();
const shareLink = () => { try { return localStorage.getItem('hadithShareLink') !== '0'; } catch { return true; } };
function preview(id: number, d: Rec, code: string, link: boolean, show: Show): Promise<[string, number]> {
  const k = `${id}:${code}:${link ? 1 : 0}:${show}`;
  let p = previews.get(k);
  if (!p) {
    p = cardCanvas(id, d, code, link, show).then(async (c) => {
      const w = 240, h = Math.round(w * c.height / c.width);
      return [await sendArt(`hd-share:${k}`, c.toDataURL('image/jpeg', 0.85).split(',')[1], w, h), h] as [string, number];
    });
    p.catch(() => previews.delete(k));
    previews.set(k, p);
    if (previews.size > 12) previews.delete(previews.keys().next().value!);
  }
  return p;
}

function shareSheet(id: number, d: Rec, code: string) {
  haptic();
  let link = shareLink(), show = showMode(code, d), shotK = '', shotH = 0, n = 0;
  const draw = async () => {
    const k = ++n;
    const [key, h] = await preview(id, d, code, link, show);
    if (k !== n) return;
    shotK = key; shotH = h; sh.update();
  };
  const sh = nativeSheet((tp, L, close) => {
    const pill = (lb: string, on: boolean, fn: () => void) => colN({ p: [8, 14, 8, 14], r: 99, fit: true, label: lb, bg: on ? L.accent : L.soft, bd: [1.5, on ? L.accent : L.line], tap: tp.on(fn) },
      tx(lb, 14, on ? '#ffffffff' : L.text, { wt: 800 }));
    // Stretched as the sheet's own children are (the phone has no `self` stretch: the button shrank to a small square
    // with its word beside it, QA 8 Dec); the preview and the choices centred in their own column.
    return colN({ gap: 14 },
      tx(hdt('hd.shareAs'), 20, L.text, { wt: 800 }),
      colN({ gap: 14, al: 'c' },
        shotK ? img(shotK, 240, shotH, { r: 14 }) : colN({ w: 240, h: 300, r: 14, bg: L.soft }),
        code !== 'ar' && d.a ? row({ gap: 8, wrap: true, jc: 'c' }, ...([['both', hdt('hd.both')], ['ar', hdt('hd.arOnly')], ['tr', hdt('hd.trOnly')]] as [Show, string][])
          .map(([m, lb]) => pill(lb, show === m, () => { show = m; void draw(); sh.update(); }))) : null,
        row({ gap: 8, jc: 'c' }, pill(hdt('hd.withLink'), link, () => { link = true; save(); }), pill(hdt('hd.cardOnly'), !link, () => { link = false; save(); }))),
      row({ r: 16, minH: 52, p: [12, 16, 12, 16], jc: 'c', al: 'c', bg: L.accent, edge: [4, mix3(L.accent, '#000000', 0.7)], label: hdt('hd.share'),
        tap: tp.on(() => { close(); void shareCard(id, d, code, link, show); }) }, tx(hdt('hd.share'), 16, '#ffffffff', { wt: 900, ta: 'c' })));
  });
  const save = () => { try { localStorage.setItem('hadithShareLink', link ? '1' : '0'); } catch { /* ignore */ } void draw(); sh.update(); };
  void draw();
}
