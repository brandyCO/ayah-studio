// The comeback welcome and the waking dawn as the phone's own scenes built from their data (docs/native.md: never
// read from a hidden web screen). comeback.css and dawn.css written out as numbers: the skies, rays, hill and sun are
// light the phone draws itself, the card is one picture drawn here from its words, its buttons tap regions. The
// character is the stage's. Android's back (and a new address) closes them like the web dialog.
import { css, look } from '../screens/base';
import { cssBox, cssText } from '../tokens';
import { safe } from '../nativeUi';
import { rise } from '../../ui/juice';
import { sfx } from '../../ui/sfx';
import { dir } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { Scene, argb, drawCanvas, play, ready, want, type MomentEvent, type Played } from '../moment';
import { stageActor } from '../stageActor';
import { FONT, measure, paintBox, tCol, tFont, type Txt } from './draw';

/** A centred paragraph wrapped at spaces, `lk` × the size between lines. */
function para(s: string, font: string, color: string, max: number, lk: number, rtl: boolean, ls = 0): Txt {
  measure.font = font;
  const px = parseFloat(/(\d+(?:\.\d+)?)px/.exec(font)?.[1] ?? '14');
  const m = measure as CanvasRenderingContext2D & { letterSpacing?: string };
  if ('letterSpacing' in m) m.letterSpacing = `${ls}px`;
  const lines: string[] = [];
  let cur = '';
  for (const w of s.trim().split(/\s+/)) {
    const t = cur ? `${cur} ${w}` : w;
    if (cur && measure.measureText(t).width > max) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  const lh = Math.round(px * lk);
  const w = Math.min(max, Math.ceil(Math.max(1, ...lines.map((l) => measure.measureText(l).width))) + 4);
  if ('letterSpacing' in m) m.letterSpacing = '0px';
  const h = Math.max(lh, lines.length * lh);
  return {
    key: `para|${font}|${color}|${lk}|${ls}|${max}|${s}`, w, h,
    draw: (sc) => drawCanvas(w, h, sc, (g) => {
      g.font = font; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = rtl ? 'rtl' : 'ltr';
      const gg = g as CanvasRenderingContext2D & { letterSpacing?: string };
      if ('letterSpacing' in gg) gg.letterSpacing = `${ls}px`;
      lines.forEach((l, i) => g.fillText(l, w / 2, lh * i + lh / 2 + 1));
    }),
  };
}

/** A card's column of parts (each drawn centred), laid out with `gap` between them. */
type Part = { t: Txt; gap?: number; x?: number } | { box: { w: number; h: number; draw: (g: CanvasRenderingContext2D, x: number, y: number) => void }; gap?: number; tap?: string };

async function fonts(sz: number, more: string[] = []) {
  try { await Promise.race([Promise.all([`800 ${sz}px Nunito`, `900 ${sz}px Nunito`, ...more].map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 1200))]); } catch { /* drawn with what is there */ }
}

/** The brand button as its CSS paints it, `w` wide (or its own width), with its words. */
function brandBtn(label: string, max: number, z: number, pad: [number, number], rtl: boolean, full = false) {
  const b = cssBox('primary brand-btn'), t = cssText('primary brand-btn');
  const T = para(label, tFont(t, z), tCol(t, '#ffffff'), max - pad[1] * 2, 1.3, rtl);
  const w = full ? max : Math.min(max, T.w + pad[1] * 2), h = T.h + pad[0] * 2;
  const edge = b.edge?.[0] ?? 0;
  return { w, h: h + edge, draw: (g: CanvasRenderingContext2D, x: number, y: number) => {
    paintBox(g, { ...b, r: typeof b.r === 'number' ? Math.min(b.r, h / 2) : b.r }, x, y, w, h, '#0f8273');
    g.drawImage(T.draw(3), x + (w - T.w) / 2, y + (h - T.h) / 2, T.w, T.h);
  } };
}
function pill(label: string, z: number, wt: number, fg: string, bg: string | null, pad: [number, number], rtl: boolean) {
  const T = para(label, `${wt} ${z}px ${FONT}`, fg, 600, 1.3, rtl);
  const w = T.w + pad[1] * 2, h = T.h + pad[0] * 2;
  return { w, h, draw: (g: CanvasRenderingContext2D, x: number, y: number) => {
    if (bg) { g.fillStyle = bg; g.beginPath(); g.roundRect(x, y, w, h, h / 2); g.fill(); }
    g.drawImage(T.draw(3), x + (w - T.w) / 2, y + (h - T.h) / 2, T.w, T.h);
  } };
}

/** Lays the parts out down a card `W` wide; returns its height and where each tap part sits (card px). */
function layout(parts: (Part | null)[], W: number, pt: number, pb: number) {
  let y = pt;
  const placed: { p: Part; x: number; y: number; w: number; h: number }[] = [];
  for (const p of parts) {
    if (!p) continue;
    if (placed.length) y += p.gap ?? 8;
    const w = 't' in p ? p.t.w : p.box.w, h = 't' in p ? p.t.h : p.box.h;
    placed.push({ p, x: (W - w) / 2, y, w, h });
    y += h;
  }
  return { h: y + pb, placed };
}

interface Story {
  sid: string;
  /** The scene with its layers in place (the card is added after them); returns the cue's moves before the card's. */
  scene(s: Scene, W: number, H: number): { cardAt: number; play(s: Scene): void };
  card: { parts: (Part | null)[]; bg: string; r: number; shadow?: string; pad: [number, number, number, number]; maxW: number; bottom: number };
  actor?: { code: string | null; size: number; feetY: (H: number) => number; dropAt: number; landed(a: NonNullable<ReturnType<typeof stageActor>>): void };
  tap(ev: string): void;
}

async function playStory(st: Story): Promise<boolean> {
  const SC = Math.min(3, window.devicePixelRatio || 1);
  const W = innerWidth, H = innerHeight;
  const s = new Scene(W, H);
  const R = s.rec.bind(s);
  const pics: number[] = [];
  const base = st.scene(s, W, H);
  // the card, one picture, and its buttons as tap regions
  const c = st.card;
  const CW = Math.min(c.maxW, W - 32);
  const L = layout(c.parts, CW, c.pad[0], c.pad[2]);
  const CH = L.h, cx = (W - CW) / 2, cy = H - c.bottom - CH;
  const key = `story|${st.sid}|${CW}|${CH}|${SC}|${c.parts.map((p) => (p && 't' in p ? p.t.key : '')).join('|')}`;
  const cardPic = want(key, () => drawCanvas(CW, CH + 8, SC, (g) => {
    if (c.shadow) { g.fillStyle = c.shadow; g.beginPath(); g.roundRect(0, 6, CW, CH, c.r); g.fill(); }
    g.fillStyle = c.bg; g.beginPath(); g.roundRect(0, 0, CW, CH, c.r); g.fill();
    for (const q of L.placed) {
      if ('t' in q.p) g.drawImage(q.p.t.draw(SC), q.x, q.y, q.w, q.h);
      else q.p.box.draw(g, q.x, q.y);
    }
  }));
  pics.push(cardPic);
  const card = s.layer({ i: cardPic, x: cx, y: cy, w: CW, h: CH + 8, op: 0 });
  const regions = L.placed.filter((q) => !('t' in q.p) && q.p.tap).map((q) => ({ ev: (q.p as { tap: string }).tap,
    r: s.region([cx + q.x - 6, cy + q.y - 6, q.w + 12, q.h + 12], [], (q.p as { tap: string }).tap, false) }));
  s.cue('in', () => {
    base.play(s);
    s.anim(card, [{ opacity: 0 }, { opacity: 1 }], { d: 1, dl: base.cardAt, fill: 'backwards' });
    rise(R(card), 40, { delay: base.cardAt, feel: 'bouncy', scale0: 0.92 });
    s.ev(base.cardAt, 'card');
    for (const g of regions) s.tap(base.cardAt, g.r, true);
    if (st.actor) s.ev(st.actor.dropAt, 'land');
  });
  s.data.start = 'in';
  s.own.push(...pics);

  const A = st.actor;
  const me = A ? stageActor(`${st.sid}-actor`, A.code, A.size) : null;
  if (me && A) me.place({ x: W / 2 - A.size / 2, y: A.feetY(H) - A.size * 1.24, w: A.size, h: A.size * 1.24 }, 0, true);
  await ready(pics, 1500);
  let p: Played | undefined;
  let done = false;
  const n = Date.now();
  const finish = (ev: string) => {
    if (done) return;
    done = true;
    removeEventListener('popstate', onPop);
    removeEventListener('hashchange', onHash);
    me?.hide(0, 200);
    void p?.end(240);
    if (history.state?.story === n) history.back();
    if (ev) setTimeout(() => st.tap(ev), ev === 'back' ? 0 : 60);
  };
  const onPop = () => { if (history.state?.story !== n) finish('back'); };
  const onHash = () => finish('');
  const on = (e: MomentEvent) => {
    if (e.n === 'land' && me && A) A.landed(me);
    else if (e.n === 'card') sfx.shimmer();
    else if (regions.some((g) => g.ev === e.n)) { try { navigator.vibrate?.(12); } catch { /* ignore */ } finish(e.n); }
  };
  try { p = await play(s, on); } catch { me?.hide(0, 0); return false; }
  history.pushState({ ...(history.state ?? {}), story: n }, '');
  addEventListener('popstate', onPop);
  addEventListener('hashchange', onHash);
  if (me && A) me.show(0, Math.max(0, A.dropAt - 450), 450);
  return true;
}

// ---------- the comeback welcome (comeback.css)
export interface ComebackStory { name: string; kicker: string; title: string; body: string; kept: { label: string; kind: 'light' | 'badge' | 'level' }[]; go: string; goSub: string; later: string; figure: string | null; onGo(): void }
export async function playComebackScene(c: ComebackStory): Promise<boolean> {
  try { return await comeback(c); } catch (e) { console.warn('[w] comeback scene', e); return false; }
}
async function comeback(c: ComebackStory) {
  const dark = matchMedia('(prefers-color-scheme: dark)').matches, rtl = dir() === 'rtl';
  const Lk = look(), W = innerWidth, H = innerHeight;
  await fonts(18);
  const CW = Math.min(520, W - 32), IW = CW - 36;
  const vmin = Math.min(W, H), vmax = Math.max(W, H);
  const keptCol = { light: dark ? ['#ffd978', '#4a3a10'] : ['#8a5a00', '#fff1c9'], badge: dark ? ['#c9c2ff', '#2e2a5a'] : ['#4b3cc4', '#e8e4ff'], level: dark ? ['#8fe0ad', '#163a25'] : ['#1d7a45', '#dff5e7'] };
  const kepts = c.kept.map((k) => pill(k.label, 13, 800, keptCol[k.kind][0], keptCol[k.kind][1], [6, 12], rtl));
  const keptRow = kepts.length ? (() => {
    // a wrapping row, centred, gap 6
    const rows: (typeof kepts)[] = [[]];
    let w = 0;
    for (const k of kepts) { if (rows[rows.length - 1].length && w + 6 + k.w > IW) { rows.push([]); w = 0; } w += (w ? 6 : 0) + k.w; rows[rows.length - 1].push(k); }
    const rh = Math.max(...kepts.map((k) => k.h));
    const rw = Math.max(...rows.map((r) => r.reduce((a, k, i) => a + k.w + (i ? 6 : 0), 0)));
    return { w: rw, h: rows.length * rh + (rows.length - 1) * 6, draw: (g: CanvasRenderingContext2D, x: number, y: number) => {
      rows.forEach((r, j) => {
        const tw = r.reduce((a, k, i) => a + k.w + (i ? 6 : 0), 0);
        let xx = x + (rw - tw) / 2;
        for (const k of r) { k.draw(g, xx, y + j * (rh + 6)); xx += k.w + 6; }
      });
    } };
  })() : null;
  const titleZ = Math.max(24, Math.min(30, W * 0.07));
  const parts: (Part | null)[] = [
    { t: para(c.kicker.toLocaleUpperCase(), `900 13px ${FONT}`, '#e8890c', IW, 1.3, rtl, 13 * 0.06) },
    { t: para(c.title, `900 ${titleZ}px ${FONT}`, css(Lk.text), IW, 1.2, rtl) },
    { t: para(c.body, `400 15px ${FONT}`, css(Lk.muted), IW, 1.45, rtl) },
    keptRow ? { box: keptRow, gap: 12 } : null,
    { box: brandBtn(c.go, Math.min(360, IW), 18, [15, 18], rtl, true), tap: 'go', gap: keptRow ? 14 : 12 },
    { t: para(c.goSub, `400 13px ${FONT}`, css(Lk.muted), IW, 1.3, rtl) },
    { box: pill(c.later, 14, 700, css(Lk.text), null, [8, 14], rtl), tap: 'later', gap: 2 },
  ];
  const stTop = Math.max(0.06 * H, safe().t), stH = 0.4 * H, stBot = stTop + stH;
  const aSize = Math.min(0.46 * vmin, 220);
  return playStory({
    sid: 'cb',
    scene(s) {
      const bg = s.layer({ k: 1, c: dark ? '#ff3a3f74' : '#ffffd9a8', x: 0, y: 0, w: W, h: H });
      void bg;
      const sky = s.layer({ k: 4, an: 180, st: dark ? [[0, '#ff1b2a52'], [0.35, '#ff3a3f74'], [0.7, '#ffa0617a'], [1, '#ffe79a6b']] : [[0, '#ff7fc8d8'], [0.3, '#ffb9dfd6'], [0.62, '#ffffe2b8'], [1, '#ffffc98f']], x: 0, y: 0, w: W, h: H, op: 0 });
      const S = 1.6 * vmax;
      const rays = s.layer({ k: 5, c: argb('#ffffff', 0.26), sp: 22.5, wd: 6, st: [[0, '#ff000000'], [0.04, '#ff000000'], [0.22, '#00000000']], x: W / 2 - S / 2, y: 0.34 * H - S / 2, w: S, h: S, op: 0 });
      const gS = 0.46 * vmin;
      s.layer({ k: 3, cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, st: [[0, '#e6ffffff'], [0.22, '#e6ffffff'], [0.45, '#8cfff4d6'], [0.7, '#00fff4d6']], x: W / 2 - gS / 2, y: stBot - 0.14 * stH - gS, w: gS, h: gS });
      const hw = 0.7 * vmin, hh = 0.15 * stH;
      const hillPic = want(`cb-hill|${dark ? 1 : 0}|${Math.round(hw)}|${Math.round(hh)}`, () => drawCanvas(hw, hh, 3, (g) => {
        const path = () => { g.beginPath(); g.moveTo(0, hh); g.lineTo(0, hh); g.ellipse(hw / 2, hh, hw / 2, hh, 0, Math.PI, 0); g.closePath(); };
        const gr = g.createLinearGradient(0, 0, 0, hh);
        gr.addColorStop(0, dark ? '#3f7a4a' : '#8fd17a'); gr.addColorStop(1, dark ? '#2c5c37' : '#5fb354');
        path(); g.fillStyle = gr; g.fill();
        g.save(); path(); g.clip(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 12;
        g.beginPath(); g.ellipse(hw / 2, hh + 6, hw / 2, hh, 0, Math.PI, 0); g.stroke(); g.restore();
      }));
      const hill = s.layer({ i: hillPic, x: W / 2 - hw / 2, y: stBot - hh, w: hw, h: hh });
      return {
        cardAt: 1250,
        play(s) {
          s.anim(sky, [{ opacity: 0 }, { opacity: 1 }], { d: 600, easing: 'ease' });
          s.anim(rays, [{ opacity: 0 }, { opacity: 1 }], { d: 1200, dl: 300, easing: 'ease', fill: 'backwards' });
          s.anim(rays, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { d: 60000, it: 0, easing: 'linear' });
          s.anim(hill, [{ transform: `translate(0px, ${hh}px)` }, { transform: 'translate(0px, 0px)' }], { d: 600, dl: 200, easing: 'cubic-bezier(.2, .9, .3, 1.2)', fill: 'backwards' });
        },
      };
    },
    card: { parts, bg: css(Lk.card), r: 28, shadow: 'rgba(0,0,0,.08)', pad: [22, 18, 14, 18], maxW: 520, bottom: Math.max(20, safe().b) },
    actor: c.figure ? { code: c.figure, size: aSize, feetY: () => stBot - 0.09 * stH, dropAt: 1000,
      landed(a) { sfx.pop(2); a.hop(0.6); setTimeout(() => { a.welcome(); }, 260); } } : undefined,
    tap(ev) { if (ev === 'go') c.onGo(); },
  });
}

// ---------- the waking dawn (dawn.css)
export interface DawnStory { kicker: string; ar: string; en: string | null; ref: string; say: string; later: string; onSay(): void }
export async function playDawnScene(d: DawnStory): Promise<boolean> {
  try { return await dawn(d); } catch (e) { console.warn('[w] dawn scene', e); return false; }
}
async function dawn(d: DawnStory) {
  const rtl = dir() === 'rtl', W = innerWidth, H = innerHeight, vmin = Math.min(W, H);
  const arZ = Math.max(22, Math.min(30, W * 0.064));
  await fonts(16, [`400 ${arZ}px AmiriQuran`]);
  const CW = Math.min(560, W - 32), IW = CW - 32;
  const parts: (Part | null)[] = [
    { t: para(d.kicker, `800 16px ${FONT}`, '#ffe2a6', IW, 1.3, rtl, 16 * 0.04) },
    { t: para(d.ar, `400 ${arZ}px AmiriQuran, serif`, '#ffffff', IW, 2, true) },
    d.en ? { t: para(d.en, `400 15px ${FONT}`, 'rgba(255,255,255,.82)', IW, 1.5, rtl) } : null,
    { t: para(d.ref, `400 13px ${FONT}`, 'rgba(255,255,255,.6)', IW, 1.3, rtl) },
    { box: brandBtn(d.say, IW, 15, [12, 22], rtl), tap: 'say', gap: 14 },
    { box: pill(d.later, 14, 700, '#ffffff', 'rgba(255,255,255,.12)', [8, 14], rtl), tap: 'later' },
  ];
  return playStory({
    sid: 'dw',
    scene(s) {
      s.layer({ k: 4, an: 180, st: [[0, '#ff070820'], [0.6, '#ff1c1d55'], [1, '#ff3b2e6e']], x: 0, y: 0, w: W, h: H });
      const day = s.layer({ k: 4, an: 180, st: [[0, '#ff5b6fd1'], [0.45, '#ffc58bb8'], [0.72, '#ffffb37a'], [1, '#ffffe2a6']], x: 0, y: 0, w: W, h: H, op: 0 });
      const SH = H * 0.6;
      const starPic = want(`dw-stars|${W}|${Math.round(SH)}`, () => drawCanvas(W, SH, 2, (g) => {
        g.fillStyle = '#ffffff';
        for (const [x, y, r] of [[0.12, 0.18, 1.5], [0.3, 0.08, 1], [0.48, 0.26, 1.5], [0.66, 0.12, 1], [0.84, 0.22, 1.5], [0.92, 0.06, 1], [0.22, 0.36, 1], [0.74, 0.38, 1]]) {
          g.beginPath(); g.arc(x * W, y * SH, r, 0, Math.PI * 2); g.fill();
        }
      }));
      const stars = s.layer({ i: starPic, x: 0, y: 0, w: W, h: SH });
      const sS = 0.46 * vmin;
      const sun = s.layer({ k: 3, cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, st: [[0, '#fffff7da'], [0.28, '#fffff7da'], [0.42, '#ffffd27a'], [0.6, '#59ffbe6e'], [0.71, '#00ffbe6e']], x: W / 2 - sS / 2, y: H * 0.5 - sS, w: sS, h: sS });
      const hh = H * 0.54;
      const hillPic = want(`dw-hills|${W}|${Math.round(hh)}`, () => drawCanvas(W, hh, 2, (g) => {
        g.beginPath(); g.ellipse(W / 2, 0.22 * hh, W / 2, 0.22 * hh, 0, Math.PI, 0); g.lineTo(W, hh); g.lineTo(0, hh); g.closePath();
        g.save(); g.clip();
        g.fillStyle = '#241c3a'; g.fillRect(0, 0, W, hh);
        g.fillStyle = '#3a2b52'; g.beginPath(); g.ellipse(0.85 * W, hh, 1.2 * W * 0.58, hh * 0.58, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#2c2346'; g.beginPath(); g.ellipse(0.2 * W, hh, 1.2 * W * 0.6, 0.9 * hh * 0.6, 0, 0, Math.PI * 2); g.fill();
        g.restore();
      }));
      s.layer({ i: hillPic, x: 0, y: H - hh, w: W, h: hh });
      return {
        cardAt: 1600,
        play(s) {
          s.anim(day, [{ opacity: 0 }, { opacity: 1 }], { d: 3200, easing: 'ease' });
          s.anim(stars, [{ opacity: 1 }, { opacity: 0 }], { d: 2600, easing: 'ease' });
          s.anim(sun, [{ transform: `translate(0px, ${0.6 * vmin}px)` }, { transform: 'translate(0px, 0px)' }], { d: 3400, easing: 'cubic-bezier(.2, .7, .2, 1)', fill: 'backwards' });
        },
      };
    },
    card: { parts, bg: 'rgba(20,14,40,.46)', r: 22, pad: [18, 16, 18, 16], maxW: 560, bottom: Math.max(24, safe().b) },
    tap(ev) { if (ev === 'say') d.onSay(); },
  });
}
