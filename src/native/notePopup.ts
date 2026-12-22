// Every note the app tells the user, as one small Duolingo-style pop-up drawn by the phone (Marwan 2026-12-07: "all of
// these notes … a small pop-up with a beautiful button to continue, or giving the user a solution"; "no laggy pop-ups").
// The user's own character (or the Light star) beside the message, a chunky Continue button, and where a note has a way
// out, that step as the main button ("Choose another reciter") with Continue under it. Its two surfaces (a light dim and
// the card) are made once when the app starts, kept off screen, and only filled and slid in here, so a note shows in the
// next frame; its picture is drawn ahead too. Inside the safe area: the card sits above the phone's bottom edge.
import { colN, row, safe, type N } from './nativeUi';
import { drawn, img, look, svgArt, tx, ui, type Look, Taps, mix } from './screens/base';
import { dpr } from './stage';
import { dir, errMsg, t } from '../i18n';
import '../i18n/late'; // the English strings outside the first page
import { myFigureCode } from '../ui/actor';

export interface NoteOpts {
  /** a short heading over the message */
  title?: string;
  /** the way out: shown as the main button, Continue under it */
  action?: { label: string; on: () => void };
  /** run when the note closes (any way) */
  onClose?: () => void;
  /** a passing hint ("Press back again to exit"): a small pill above the tab bar that goes by itself after 2 s, with no
   *  dim, no button and no history entry, so it never holds a tap or Android's back (QA 12 Dec: the second back only
   *  closed the note and the app never left) */
  brief?: boolean;
}

const SCRIM = 'kit-note-scrim', CARD = 'kit-note';
const STAR = '<path d="M12 2.6l2.6 5.7 6.2.7-4.6 4.2 1.3 6.1L12 16.2l-5.5 3.1 1.3-6.1-4.6-4.2 6.2-.7z" fill="currentColor"/>';
let prep: Promise<void> | null = null, open = false, seq = 0, ph = 0, brief = false, briefT = 0;
let taps = new Taps(), cur: NoteOpts = {};
const scrimTaps = new Taps();

async function face(): Promise<string> {
  const code = myFigureCode();
  if (code) {
    const { parse, bustMarkup } = await import('../ui/figure');
    const f = parse(code);
    if (f) return drawn(`note:bust:${code}`, () => { const d = document.createElement('div'); d.innerHTML = `<svg viewBox="1 1 38 38" width="64" height="64">${bustMarkup(f, 19)}</svg>`; return d; }, 64, 64);
  }
  return svgArt('note-star', STAR, 40, 40, '#ffffc800');
}

/** Made once at the app's start (kit.ts installToast): both surfaces off screen, the picture drawn. */
export function prepareNote(): Promise<void> {
  if (prep) return prep;
  prep = (async () => {
    const H = innerHeight, W = innerWidth;
    await ui().show({ sid: SCRIM, x: W * 2, y: 0, w: W, h: H, z: 58, bg: '#00000000', dpr: dpr(), rtl: dir() === 'rtl',
      body: colN({ h: H, bg: '#59000000', tap: scrimTaps.on(() => close()), label: t('common.close') }) });
    await ui().move({ sid: SCRIM, op: 0, ms: 0 }).catch(() => {});
    await ui().show({ sid: CARD, x: W * 2, y: H, w: W, h: H, z: 59, bg: '#00000000', dpr: dpr(), rtl: dir() === 'rtl', body: colN({ h: 1 }) });
    void ui().addListener('tap', (e) => {
      if (e.sid === SCRIM) scrimTaps.fns.get(String(e.tap ?? e.a))?.();
      else if (e.sid === CARD) taps.fns.get(String(e.tap ?? e.a))?.();
    });
    await face().catch(() => '');
  })();
  prep.catch(() => { prep = null; });
  return prep;
}

const chunky = (label: string, tap: string, bg: string, c: string, edge: string | null): N =>
  row({ bg, edge: edge ? [4, edge] : undefined, r: 16, minH: 50, jc: 'c', al: 'c', p: [12, 16, 12, 16], tap, label },
    tx(label.toUpperCase(), 16, c, { wt: 900, ls: 0.8, ta: 'c' }));

async function tree(msg: string, o: NoteOpts, L: Look): Promise<N> {
  taps = new Taps();
  const pic = await face().catch(() => '');
  const done = taps.on(() => close());
  const act = o.action ? taps.on(() => { const f = o.action!.on; close(); f(); }) : '';
  const accent = L.accent, edge = mix(accent, '#ff000000', 0.72);
  return colN({ bg: L.card, r: [24, 24, 0, 0], bd: [1, L.line], p: [18, 20, 14 + safe().b, 20], gap: 16 },
    row({ gap: 14, al: 'c' },
      pic ? colN({ w: 64, h: 64, r: 32, bg: mix(accent, L.card, 0.16), al: 'c', jc: 'c', clip: true }, img(pic, pic.startsWith('sv:') ? 40 : 64, pic.startsWith('sv:') ? 40 : 64)) : null,
      colN({ grow: 1, gap: 4 },
        o.title ? tx(o.title, 18, L.text, { wt: 900 }) : null,
        tx(errMsg(msg), 16, o.title ? L.muted : L.text, { wt: 700, lh: 22 }))),
    o.action ? chunky(o.action.label, act, accent, '#ffffffff', edge) : null,
    o.action ? chunky(t('sm.continue'), done, '#00000000', L.muted, null) : chunky(t('sm.continue'), done, accent, '#ffffffff', edge));
}

const onPop = (e: Event) => { if (!(e as { kitStep?: boolean }).kitStep) close(true); };
// The screen under it is being left (shellMove, before its picture): gone at once, no slide.
addEventListener('kit-leave', () => close(true, true));

/** Shows a note (or replaces the one showing). */
export async function notePopup(msg: string, o: NoteOpts = {}): Promise<void> {
  if (o.brief) return briefNote(msg);
  const me = ++seq;
  await prepareNote();
  if (me !== seq) return;
  clearTimeout(briefT);
  if (brief) { open = false; brief = false; } // a passing hint showing: the note takes the card from it
  const was = open;
  if (was && cur !== o) cur.onClose?.();
  cur = o;
  const H = innerHeight, W = innerWidth, L = look();
  const body = await tree(msg, o, L);
  if (me !== seq) return;
  const res = await ui().update({ sid: CARD, x: 0, y: was ? H - ph : H, w: W, h: H, bg: '#00000000', body });
  const h = Math.min(H - safe().t - 12, res?.h ?? 220);
  if (!was) {
    open = true;
    void import('./kit').then((k) => k.coverOn(true));
    history.pushState({ ...(history.state ?? {}), kitNote: me }, '');
    addEventListener('popstate', onPop);
    addEventListener('hashchange', onPop);
    void ui().move({ sid: SCRIM, x: 0, ms: 0 }).then(() => ui().move({ sid: SCRIM, op: 1, ms: 140 })).catch(() => {});
    // The card is brought on screen by a move: the phone's `update` keeps a surface where it is (Android ignores its x),
    // so it stayed off to the side where it waits, and only the dim showed, holding the screen until a tap (Marwan
    // 2026-12-07: "the screen becomes darker and I cannot scroll").
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { ph = h; await ui().move({ sid: CARD, x: 0, y: H - h, op: 1, ms: 0 }).catch(() => {}); return; }
    await ui().move({ sid: CARD, x: 0, y: H - h + 28, op: 0.3, ms: 0 }).catch(() => {});
    ph = h;
    void ui().move({ sid: CARD, y: H - h, op: 1, ms: 260, ease: 'css' }).catch(() => {});
  } else if (Math.abs(h - ph) > 1) { ph = h; void ui().move({ sid: CARD, y: H - h, ms: 180 }).catch(() => {}); }
}

/** The passing hint (NoteOpts.brief): only the card, as a pill above the tab bar; its empty space lets touches through. */
async function briefNote(msg: string): Promise<void> {
  if (open && !brief) return; // a note with a button is up: it says more
  const me = ++seq;
  await prepareNote();
  if (me !== seq) return;
  const H = innerHeight, W = innerWidth, L = look();
  taps = new Taps(); cur = {};
  const body = colN({ al: 'c', p: [0, 24, 0, 24] },
    row({ bg: L.dark ? '#ffeceef0' : '#ff2b2f33', r: 22, p: [10, 18, 10, 18] },
      tx(errMsg(msg), 15, L.dark ? '#ff17191b' : '#ffffffff', { wt: 800, lh: 20, ta: 'c' })));
  const res = await ui().update({ sid: CARD, x: 0, y: H, w: W, h: H, bg: '#00000000', body }).catch(() => null);
  if (me !== seq || !res) return;
  const y = Math.max(safe().t + 12, H - safe().b - 72 - (res.h || 40) - 16);
  open = true; brief = true; ph = H - y;
  await ui().move({ sid: CARD, x: 0, y: y + 10, op: 0, ms: 0 }).catch(() => {});
  void ui().move({ sid: CARD, y, op: 1, ms: 180, ease: 'css' }).catch(() => {});
  clearTimeout(briefT);
  briefT = window.setTimeout(() => { if (me === seq) close(); }, 2000);
}

/** True while a note is on screen (not a passing hint). */
export const noteOpen = () => open && !brief;

function close(fromHistory = false, now = false) {
  if (!open) return;
  open = false;
  seq++;
  clearTimeout(briefT);
  const H = innerHeight, W = innerWidth, o = cur;
  cur = {};
  if (brief) { // only the pill: no dim, no history entry, no cover
    brief = false;
    void ui().move({ sid: CARD, op: 0, ms: now ? 0 : 150, ease: 'css' }).then(() => { if (!open) return ui().move({ sid: CARD, x: W * 2, y: H, ms: 0 }); }).catch(() => {});
    return;
  }
  removeEventListener('popstate', onPop);
  removeEventListener('hashchange', onPop);
  void import('./kit').then((k) => { k.coverOn(false); if (!fromHistory && history.state?.kitNote) k.stepBack(); });
  if (now) {
    void ui().move({ sid: CARD, x: W * 2, y: H, op: 0, ms: 0 }).catch(() => {});
    void ui().move({ sid: SCRIM, x: W * 2, op: 0, ms: 0 }).catch(() => {});
  } else {
    void ui().move({ sid: CARD, y: H - ph + 28, op: 0, ms: 150, ease: 'css' }).then(() => ui().move({ sid: CARD, x: W * 2, y: H, ms: 0 })).catch(() => {});
    void ui().move({ sid: SCRIM, op: 0, ms: 150 }).then(() => { if (!open) return ui().move({ sid: SCRIM, x: W * 2, ms: 0 }); }).catch(() => {});
  }
  o.onClose?.();
}
