// Night listening on the phone (docs/native.md, docs/light.md L1), laid out by the kit from the player's state: the still
// night sky (the same picture light/flat.ts paints, sent once as art), Noor's glow breathing with the word timings (a
// surface faded by the phone), the ayah whole in the Quran font with its translation and reference, turning pages of
// whole words with the recited word (rule 1: never cut, only split between words), ‹ › to turn by hand, and the sleep
// timer fading to dark over its last minute, then pausing. Controls come with a tap and leave after 4 s.
import { canvasMeasure, colN, lay, row, safe, sendArt, txt, type N, type Surface } from '../nativeUi';
import { dpr } from '../stage';
import { ui, Taps } from './base';
import { cssBox, cssWH, cssText } from '../tokens';
import { breathAt, type NightSource } from '../../ui/night';
import { loadWordMap, surahText, surahTranslation } from '../../data/quran';
import { currentTranslation, translationInfo } from '../../data/translations';
import { displayWords, parseSpans } from '../../engine/words';
import { paintNightFlat } from '../../light/flat';
import { reducedMotion } from '../../light/support';
import { haptic } from '../../ui/dom';
import { dir, t, uiRef } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page

const SIZES = [38, 34, 30, 27]; // 27 is the legible minimum on a phone (never smaller)
const SLEEP = [0, 15, 30, 60];
const INK = '#fffff8ec', SOFT = '#dbf6efe2', DIM = '#b3f6efe2';
const Z = 30;

let open: (() => void) | null = null;

export async function openNightNative(src: NightSource) {
  if (open) return;
  open = () => {};
  const W = innerWidth, H = innerHeight, sa = safe();
  const show = (s: Surface) => ui().show({ ...s, dpr: dpr(), rtl: dir() === 'rtl' });
  const move = (o: Record<string, unknown>) => void ui().move(o as never).catch(() => {});
  let taps = new Taps();
  const bg = new Taps();
  // Each layer's taps: the ayah's own (`taps`, made again with each paint), the background layers' (`bg`).
  const BG = new Set(['night-sky', 'night-glow', 'night-dark']);
  const tapOff = ui().addListener('tap', (e) => {
    const k = String(e.tap ?? e.a);
    if (e.sid === 'night-text') taps.fns.get(k)?.();
    else if (BG.has(String(e.sid))) bg.fns.get(k)?.();
  });
  const wakeTap = bg.on(() => onTap());

  // --- the sky (once) and Noor's glow ---
  const cv = document.createElement('canvas');
  cv.style.cssText = `position:fixed;left:-${W * 2}px;top:0;width:${W}px;height:${H}px`;
  document.body.append(cv);
  paintNightFlat(cv);
  const sky = await sendArt(`night-sky:${W}x${H}`, cv.toDataURL('image/png').split(',')[1], W, H).catch(() => '');
  cv.remove();
  const gc = document.createElement('canvas');
  const gs = Math.min(2, devicePixelRatio || 1);
  gc.width = Math.round(W * gs); gc.height = Math.round(H * gs);
  const g = gc.getContext('2d')!;
  g.scale(gs, gs);
  const gr = g.createRadialGradient(W * 0.72, H * 0.8, 0, W * 0.72, H * 0.8, 130);
  gr.addColorStop(0, 'rgba(255,201,119,.45)'); gr.addColorStop(0.75, 'rgba(255,201,119,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const glowArt = await sendArt(`night-glow:${W}x${H}`, gc.toDataURL('image/png').split(',')[1], W, H).catch(() => '');
  const full = (o: Partial<N>, ...kids: (N | null)[]) => colN({ w: W, h: H, tap: wakeTap, label: t('night.open'), ...o }, ...kids);
  await show({ sid: 'night-sky', x: 0, y: 0, w: W, h: H, z: Z, bg: '#ff070b24', body: full({}, sky ? { t: 'i', img: sky, w: W, h: H } : null) });
  await show({ sid: 'night-glow', x: 0, y: 0, w: W, h: H, z: Z + 1, bg: '#00000000', body: full({}, glowArt ? { t: 'i', img: glowArt, w: W, h: H } : null) });
  move({ sid: 'night-glow', op: 0.3, ms: 0 });

  // --- text: one ayah, its words in pages that fit (whole words only) ---
  const wordMap = await loadWordMap().catch(() => ({} as Record<string, string>));
  const trId = currentTranslation(), trRtl = translationInfo(trId).dir === 'rtl';
  const cx = document.createElement('canvas').getContext('2d')!;
  const m = canvasMeasure(cx);
  const TW = Math.min(W - 40, 640), maxAr = Math.max(160, H * 0.42), maxTr = Math.max(120, H * 0.24);
  const arN = (s: string, z: number) => txt(s, { z, c: INK, f: 'q', wt: 400, rtl: true, ta: 'c', lh: Math.round(z * 2.05) });
  const hOf = (n: N) => lay(n, TW, m, true).h;
  interface Block { s: number; a: number; words: string[]; size: number; pages: [number, number][]; page: number; tr: string[]; trSize: number; spans: [number, number][] | null; ref: string }
  let block: Block | null = null, req = 0;

  function paginate(words: string[]): { size: number; pages: [number, number][] } {
    for (const z of SIZES) if (hOf(arN(words.join(' '), z)) <= maxAr) return { size: z, pages: [[0, words.length - 1]] };
    const z = SIZES[SIZES.length - 1], pages: [number, number][] = [];
    let i = 0;
    while (i < words.length) {
      let j = i;
      while (j + 1 < words.length && hOf(arN(words.slice(i, j + 2).join(' '), z)) <= maxAr) j++;
      pages.push([i, j]);
      i = j + 1;
    }
    return { size: z, pages };
  }
  /** The translation shared over the pages in step (whole words), at the largest size that fits. */
  function trPages(text: string, n: number): { size: number; parts: string[] } {
    const words = text.split(/\s+/).filter(Boolean);
    const parts = n < 2 ? [text] : Array.from({ length: n }, (_, k) => words.slice(Math.round((k * words.length) / n), Math.round(((k + 1) * words.length) / n)).join(' '));
    const big = cssText('night-en', ['night', 'night-block']).z ?? 17, wt = cssText('night-en', ['night', 'night-block']).wt ?? 400;
    for (const z of [big, big - 1, big - 2, big - 3]) if (parts.every((p) => hOf(txt(p, { z, wt, lh: Math.round(z * 1.55) })) <= maxTr)) return { size: z, parts };
    return { size: big - 3, parts };
  }

  async function paintText(fade: boolean) {
    const b = block;
    if (!b) return;
    taps = new Taps();
    const wk = taps.on(() => onTap());
    const [x, y] = b.pages[b.page];
    const many = b.pages.length > 1;
    const turn = (d: number) => taps.on(() => { haptic(6); setPage(b, b.page + d); showControls(); });
    const body = colN({ w: W, h: H, jc: 'c', al: 'c', p: [sa.t + 64, 20, sa.b + 96, 20], tap: wk, label: b.ref },
      colN({ w: TW, gap: 14, al: 'c' },
        arN(b.words.slice(x, y + 1).join(' '), b.size),
        b.tr[b.page] ? txt(b.tr[b.page], { ...cssText('night-en', ['night', 'night-block']), z: b.trSize, lh: Math.round(b.trSize * 1.55), ta: 'c', rtl: trRtl }) : null,
        txt(b.ref, { ...cssText('night-ref', ['night', 'night-block']), ta: 'c' }),
        many ? row({ gap: 14, fit: true, al: 'c' },
          row({ ...cssBox('icon-btn night-btn', ['night', 'night-controls']), w: 40, minH: 40, r: 20, jc: 'c', al: 'c', tap: turn(dir() === 'rtl' ? 1 : -1), label: t('pl.prev') }, txt('‹', { z: 20, c: INK, wt: 900 })),
          txt(`${b.page + 1} / ${b.pages.length}`, { z: 13, c: DIM, wt: 700 }),
          row({ ...cssBox('icon-btn night-btn', ['night', 'night-controls']), w: 40, minH: 40, r: 20, jc: 'c', al: 'c', tap: turn(dir() === 'rtl' ? -1 : 1), label: t('pl.next') }, txt('›', { z: 20, c: INK, wt: 900 }))) : null));
    if (fade) { move({ sid: 'night-text', op: 0, ms: 160 }); await new Promise((r) => setTimeout(r, 170)); }
    if (block !== b) return;
    await show({ sid: 'night-text', x: 0, y: 0, w: W, h: H, z: Z + 2, bg: '#00000000', body });
    if (fade) move({ sid: 'night-text', op: 1, ms: 300 });
  }

  async function showAyah(s: number, a: number) {
    const id = ++req;
    const [ar, en] = await Promise.all([surahText(s), surahTranslation(s, trId).catch(() => null)]);
    if (id !== req || !open) return;
    const words = displayWords(ar[a - 1]);
    const { size, pages } = paginate(words);
    const tp = trPages(en?.[a - 1] ?? '', pages.length);
    block = { s, a, words, size, pages, page: 0, tr: tp.parts, trSize: tp.size, spans: parseSpans(wordMap[`${s}:${a}`]), ref: uiRef(src.meta[s - 1], a) };
    await paintText(true);
  }
  function setPage(b: Block, page: number) {
    page = Math.max(0, Math.min(b.pages.length - 1, page));
    if (page === b.page || b !== block) return;
    b.page = page;
    void paintText(true);
  }
  /** The recited word (QDC position) → our word → the page holding it (rule 8: from timings only). */
  function follow(p: { s: number; a: number; w: number | null }) {
    const b = block;
    if (!b || b.s !== p.s || b.a !== p.a || p.w === null || b.pages.length < 2) return;
    const i = b.spans ? b.spans[p.w - 1]?.[0] : p.w - 1;
    if (i === undefined) return;
    const pg = b.pages.findIndex(([x, y]) => i >= x && i <= y);
    if (pg >= 0) setPage(b, pg);
  }

  // --- dark (the sleep timer) and the controls ---
  await show({ sid: 'night-dark', x: 0, y: 0, w: W, h: H, z: Z + 3, bg: '#00000000', body: full({ bg: '#ff000000' }) });
  move({ sid: 'night-dark', op: 0, ms: 0 });
  let sleepMin = 0, sleepAt = 0, asleep = false, ctlShown = false, hideT = 0;
  const TOPH = sa.t + 64, BOTH = sa.b + 76;
  let ctlTaps = new Taps();
  const ctlOff = ui().addListener('tap', (e) => { if (e.sid === 'night-top' || e.sid === 'night-bot') ctlTaps.fns.get(String(e.tap ?? e.a))?.(); });
  async function paintCtl() {
    ctlTaps = new Taps();
    const on = src.playing();
    // .night-controls (top) and .night-controls.night-bottom: .icon-btn.night-btn, the .night-sleep row of .chip
    const NC = ['night', 'night-controls'], NB = ['night', 'night-controls night-bottom', 'night-sleep'];
    const [bw] = cssWH('icon-btn night-btn', NC);
    const btn = (label: string, ch: string, f: () => void) => row({ ...cssBox('icon-btn night-btn', NC), w: bw, h: bw, r: bw / 2, jc: 'c', al: 'c', tap: ctlTaps.on(() => { haptic(6); f(); showControls(); }), label },
      txt(ch, { ...cssText('icon-btn night-btn', NC), z: 18, wt: 900, ln: 1 }));
    const left = sleepAt ? Math.max(0, Math.ceil((sleepAt - Date.now()) / 60000)) : 0;
    const topB = cssBox('night-controls', ['night']), botB = cssBox('night-controls night-bottom', ['night']);
    await show({ sid: 'night-top', x: 0, y: ctlShown ? 0 : -TOPH, w: W, h: TOPH, z: Z + 4, bg: '#00000000',
      body: row({ g: topB.g, w: W, h: TOPH, p: [sa.t + 10, 12, 8, 12], gap: topB.gap ?? 8, al: 's' }, btn(t('night.close'), '✕', close), colN({ grow: 1 }), btn(on ? 'Pause' : 'Play', on ? '❚❚' : '▶', () => src.toggle())) });
    const chip = (mn: number) => {
      const cls = mn === sleepMin ? 'chip on' : 'chip';
      return row({ ...cssBox(cls, NB), k: `s${mn}`, fit: true, tap: ctlTaps.on(() => { haptic(6); setSleep(mn); showControls(); }), label: mn ? t('night.min', { n: mn }) : t('night.off') },
        txt(mn ? t('night.min', { n: mn }) : t('night.off'), { ...cssText(cls, NB), ln: 1 }));
    };
    await show({ sid: 'night-bot', x: 0, y: ctlShown ? H - BOTH : H, w: W, h: BOTH, z: Z + 4, bg: '#00000000',
      body: row({ g: botB.g, w: W, h: BOTH, p: [18, 12, sa.b + 14, 12], gap: cssBox('night-sleep', ['night', 'night-controls night-bottom']).gap ?? 6, wrap: true, jc: 'c', al: 'c' },
        txt(`☾ ${sleepAt ? t('night.left', { n: left }) : t('night.sleep')}`, { ...cssText('night-sleep-label', NB), ln: 1 }),
        ...SLEEP.map(chip)) });
  }
  function showControls() {
    clearTimeout(hideT);
    if (!ctlShown) { ctlShown = true; move({ sid: 'night-top', y: 0, ms: 220 }); move({ sid: 'night-bot', y: H - BOTH, ms: 220 }); }
    hideT = window.setTimeout(() => { ctlShown = false; move({ sid: 'night-top', y: -TOPH, ms: 260 }); move({ sid: 'night-bot', y: H, ms: 260 }); }, 4000);
  }
  function setSleep(mn: number) {
    sleepMin = mn;
    sleepAt = mn ? Date.now() + mn * 60000 : 0;
    move({ sid: 'night-dark', op: 0, ms: 200 });
    void paintCtl();
  }
  function onTap() {
    if (asleep) { asleep = false; move({ sid: 'night-dark', op: 0, ms: 400 }); wake(); }
    showControls();
  }

  // --- the clock: breath, sleep, the play button ---
  const calm = reducedMotion();
  let glowFrom = -1e9, breath = 0, lastOp = 0.3, lastOn = src.playing(), fading = false;
  const tick = window.setInterval(() => {
    if (!asleep) {
      const p = src.position();
      if (p && src.playing()) {
        const now = src.ms();
        let starts: number[] = [];
        for (const a of [p.a - 1, p.a]) starts = starts.concat((src.words(p.s, a) ?? []).map((w) => w[1]).filter((s) => s <= now && now - s < 4000));
        breath = breathAt(starts, now);
      } else breath *= 0.8;
      const glow = Math.max(0, 1 - (performance.now() - glowFrom) / 2500);
      const op = Math.min(1, 0.3 + (calm ? 0 : 0.45 * breath) + 0.5 * glow);
      if (Math.abs(op - lastOp) > 0.03) { lastOp = op; move({ sid: 'night-glow', op, ms: 140 }); }
    }
    if (src.playing() !== lastOn) { lastOn = src.playing(); void paintCtl(); }
    if (sleepAt && !asleep) {
      const left = (sleepAt - Date.now()) / 1000;
      if (left <= 60 && !fading) { fading = true; move({ sid: 'night-dark', op: 1, ms: Math.max(0, left * 1000) }); }
      if (left <= 0) {
        asleep = true; fading = false;
        if (src.playing()) src.toggle();
        void lock?.release().catch(() => {}); lock = null;
        setSleep(0);
        move({ sid: 'night-dark', op: 1, ms: 0 });
      }
    } else fading = false;
  }, 140);
  const minuteT = window.setInterval(() => { if (sleepAt) void paintCtl(); }, 20000);

  let lastS = 0;
  const unsub = src.subscribe((p) => {
    if (!p) { close(); return; }
    if (lastS && p.s !== lastS) glowFrom = performance.now(); // a surah completed: Noor brightens
    lastS = p.s;
    if (!block || block.s !== p.s || block.a !== p.a) void showAyah(p.s, p.a).then(() => follow(p));
    else follow(p);
  });
  const start = src.position();
  if (start) void showAyah(start.s, start.a).then(() => follow(start));

  let lock: WakeLockSentinel | null = null;
  const wake = () => { if (document.visibilityState === 'visible' && !asleep) navigator.wakeLock?.request('screen').then((l) => (lock = l), () => {}); };
  const onVis = () => { if (document.visibilityState === 'visible') wake(); };
  document.addEventListener('visibilitychange', onVis);
  wake();
  // Android's back (and the browser's) leaves.
  history.pushState({ ...(history.state ?? {}), night: 1 }, '');
  const onPop = () => close(true);
  addEventListener('popstate', onPop);
  addEventListener('hashchange', onPop);

  function close(fromHistory = false) {
    if (!open) return;
    open = null; req++;
    unsub();
    clearInterval(tick); clearInterval(minuteT); clearTimeout(hideT);
    removeEventListener('popstate', onPop); removeEventListener('hashchange', onPop);
    document.removeEventListener('visibilitychange', onVis);
    if (!fromHistory && history.state?.night) history.back();
    void lock?.release().catch(() => {});
    for (const h of [tapOff, ctlOff]) void h.then((x) => x.remove()).catch(() => {});
    const ids = ['night-sky', 'night-glow', 'night-text', 'night-dark', 'night-top', 'night-bot'];
    for (const sid of ids) move({ sid, op: 0, ms: 300 });
    window.setTimeout(() => { for (const sid of ids) void ui().gone({ sid }).catch(() => {}); }, 320);
  }
  open = close;
  await paintCtl();
  showControls();
}
