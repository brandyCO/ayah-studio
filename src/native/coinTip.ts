// Duolingo's lesson popover on the path (Marwan 2026-12-22): a tap on a coin opens a card under it, its tail pointing at
// the coin, springing out of that tail (the kit's `tip` / `tipu`): the unit's name, which lesson it is and one big white
// START with the XP it gives, in the unit's colour; a passed coin offers to practise it again; a locked one is a quiet grey
// card saying what comes first. A tap anywhere else, Android's back or leaving the path closes it. The phone's own surface
// over the path (nothing of the page under it).
import { colN, row, lay, canvasMeasure, safe, type N } from './nativeUi';
import { Taps, img, svgArt, tx, ui, type Look } from './screens/base';
import { dpr } from './stage';
import { dir } from '../i18n';
import { haptic } from '../ui/dom';
import { t as tr } from '../i18n';

const SID = 'coin-tip', WHITE = '#ffffffff';
let taps = new Taps(), shown = false, pushed = false, seq = 0;
let tapOff: Promise<{ remove: () => void }> | null = null;

export interface Tip {
  /** the coin's face on the window: x, y, w, h (CSS px) */
  at: [number, number, number, number];
  L: Look;
  title: string; sub: string;
  /** the card's colour and its lip (a locked coin's card is grey) */
  face: string; lip: string; locked?: boolean;
  /** the big button: its words, its colour on white, the XP it gives, what it does */
  go?: { label: string; c: string; xp?: number; run: () => void };
  /** a quieter second button (a locked coin: Topics) */
  alt?: { label: string; run: () => void };
}

const css = (c: string) => `#${c.slice(3)}${c.slice(1, 3)}`; // #aarrggbb → #rrggbbaa

function onPop() { if (pushed) { pushed = false; void closeCoinTip(true); } }
function onHash() { void closeCoinTip(true); }

/** Opens the card for one coin (another open one closes first). */
export async function coinTip(t: Tip): Promise<void> {
  const me = ++seq;
  taps = new Taps();
  const W = innerWidth, H = innerHeight, L = t.L, sf = safe();
  const CW = Math.min(W - 32, 340), TW = 22, TH = 11;
  const cx = t.at[0] + t.at[2] / 2;
  const left = Math.max(16, Math.min(W - 16 - CW, cx - CW / 2)), tailX = Math.max(22, Math.min(CW - 22, cx - left)) - TW / 2;
  const grey = !!t.locked, bg = grey ? L.soft : t.face, fg = grey ? L.muted : WHITE, line = grey ? L.line : null;
  const xpK = t.go?.xp ? await import('./screens/rivalParts').then((m) => m.ptsK()).catch(() => '') : '';
  const go = t.go ? taps.on(() => { haptic(); const f = t.go!.run; void closeCoinTip(false).then(f); }) : '';
  const alt = t.alt ? taps.on(() => { haptic(); const f = t.alt!.run; void closeCoinTip(false).then(f); }) : '';
  const card = colN({ w: CW, r: 18, bg, bd: line ? [2, line] : undefined, p: [16, 16, 16, 16], gap: 12, tap: taps.on(() => {}) },
    colN({ gap: 4 },
      tx(t.title, 18, grey ? L.text : WHITE, { wt: 900, ln: 2, lh: 23 }),
      tx(t.sub, 15, grey ? L.muted : alpha85(fg), { wt: 700, lh: 20 })),
    t.go ? row({ bg: WHITE, edge: [4, grey ? L.line : t.lip], r: 14, minH: 50, jc: 'c', al: 'c', gap: 8, p: [10, 16, 10, 16], tap: go, label: t.go.label },
      tx(t.go.label.toUpperCase(), 16, t.go.c, { wt: 900, ls: 0.8 }),
      t.go.xp ? row({ gap: 3, al: 'c', fit: true }, xpK ? img(xpK, 18) : null, tx(`+${t.go.xp}`, 16, t.go.c, { wt: 900 })) : null) : null,
    t.alt ? row({ bg: grey ? L.card : WHITE, edge: [4, L.line], bd: [2, L.line], r: 14, minH: 46, jc: 'c', al: 'c', p: [8, 16, 8, 16], tap: alt, label: t.alt.label },
      tx(t.alt.label.toUpperCase(), 15, L.muted, { wt: 900, ls: 0.8 })) : null);
  // the tail: the card's own colour (and border) pointing at the coin, over the card's edge so no line shows under it
  const tail = async (up: boolean) => {
    const k = await svgArt(`ctip:${up}:${bg}:${line ?? ''}`, up
      ? `<path d="M1 ${TH + 2} L${TW / 2} 1.5 L${TW - 1} ${TH + 2}" fill="${css(bg)}" ${line ? `stroke="${css(line)}" stroke-width="2"` : ''} stroke-linejoin="round"/>`
      : `<path d="M1 -1 L${TW / 2} ${TH - 1.5} L${TW - 1} -1" fill="${css(bg)}" ${line ? `stroke="${css(line)}" stroke-width="2"` : ''} stroke-linejoin="round"/>`,
    TW, TH + 2, bg, `0 0 ${TW} ${TH + 2}`);
    return img(k, TW, TH + 2, { abs: up ? [-TH, null, null, tailX] : [null, null, -TH, tailX] });
  };
  const ch = lay(card, CW, canvasMeasure(document.createElement('canvas').getContext('2d')!), dir() === 'rtl').h;
  const below = t.at[1] + t.at[3] + 8 + 10, room = H - sf.b - 96; // the tab bar's height
  const down = below + ch <= room || t.at[1] - 10 - ch - TH < sf.t + 60;
  const top = down ? below : t.at[1] - 10 - ch - TH;
  const body = colN({ w: W, h: H, tap: taps.on(() => { void closeCoinTip(false); }), label: tr('common.close') },
    colN({ abs: [top, null, null, left], w: CW, anim: down ? 'tip' : 'tipu', k: `tip${me}:${Date.now() % 1e7}` },
      card, await tail(down)));
  if (me !== seq) return;
  tapOff ??= ui().addListener('tap', (e) => { if (e.sid === SID) taps.fns.get(String(e.tap ?? e.a))?.(); });
  await ui().show({ sid: SID, x: 0, y: 0, w: W, h: H, z: 31, bg: '#00000000', dpr: dpr(), rtl: dir() === 'rtl', body }).catch(() => {});
  if (!shown) {
    shown = true;
    if (!pushed) { pushed = true; history.pushState({ ...(history.state ?? {}), coinTip: me }, ''); }
    addEventListener('popstate', onPop);
    addEventListener('hashchange', onHash);
  }
}

const alpha85 = (c: string) => `#d9${c.slice(3)}`;

/** Closes the card (`fromHistory`: Android's back or a new screen already left its history entry). */
export async function closeCoinTip(fromHistory = false): Promise<void> {
  if (!shown) return;
  shown = false; seq++;
  removeEventListener('popstate', onPop);
  removeEventListener('hashchange', onHash);
  await ui().gone({ sid: SID }).catch(() => {});
  if (pushed && !fromHistory) {
    pushed = false;
    // step back over the card's entry before anything moves on (a lesson's address pushed first would be stepped back).
    // Wait for the step itself: on a slow phone it lands seconds later (rig run 418 and the bench at 12x: a 400 ms limit let
    // START push the lesson first, then the late step back took it away and the path stayed). The limit is only for a
    // step that never comes.
    await new Promise<void>((ok) => {
      const done = () => { clearTimeout(tm); removeEventListener('popstate', done); ok(); };
      const tm = setTimeout(done, 6000);
      addEventListener('popstate', done);
      void import('./kit').then((k) => k.stepBack());
    });
  }
}
/** Whether a card is open (a tap on the path closes it first). */
export const coinTipOpen = () => shown;
