// Day 7 of a streak as the user's own character's little film (with "Design living character moments", 2026-12-26): the
// moment's file for this look (../momentFiles) played by the phone (../suit) on the stage over a plain scene of its paper,
// with the streak's words and Continue (Share above it: the milestone's card) as the film lands. A tap while it plays
// shows its last pose and the buttons at once. False when the file is not there yet: today's streak scene plays then.
import { dir } from '../../i18n';
import '../../i18n/late';
import { holdPage } from '../../ui/juice';
import { rewardPalette } from '../../ui/theme';
import { MOMENT_VIEW, readyMoment } from '../momentFiles';
import { Scene, argb, drawCanvas, play, ready, want, type MomentEvent, type Played } from '../moment';
import { celOk, cssText, round, tEm, tFont, text } from './draw';

export interface Day7 {
  words: { count: string; sub: string; ok: string; share?: string };
  /** The milestone's Share button (item 35): sends the streak card. */
  onShare?: () => void;
}

/** The film's own paper (the file's `paper`): the scene is that colour, so the film needs none of its own. */
const PAPER = '#d3efe6';
/** When the words and the buttons come in: as the film's opening (5.2 s) lands. */
const WORDS = 4300, OK = 4800;

export async function playDay7(c: Day7): Promise<boolean> {
  try { return await run(c); } catch (e) { console.warn('[w] day 7 moment', e); return false; }
}

async function run(c: Day7): Promise<boolean> {
  const W = innerWidth, H = innerHeight, rtl = dir() === 'rtl', SC = Math.min(3, window.devicePixelRatio || 1);
  const P = rewardPalette();
  const IN = ['cel go sx'];
  // the film's paper is light in both themes: its words keep dark inks of their own (the CSS colours are a dark theme's)
  const ink = P.deep, subInk = '#3d5c52';
  // ---- layout, from the bottom: Continue, Share above it, the line, the count; the film fills what is left above
  const BW = Math.min(W - 32, 420);
  const ok = celOk(c.words.ok.toUpperCase(), IN, BW, rtl, BW, 'cel-ok sx-ok');
  const okR = { x: (W - ok.w) / 2, y: H - 24 - 8 - ok.h, w: ok.w, h: ok.h };
  const shR = c.words.share ? { x: okR.x, y: okR.y - 12 - ok.h, w: ok.w, h: ok.h } : null;
  const tSub = cssText('sx-sub', IN), tLab = cssText('sx-label', IN);
  const sub = text(c.words.sub, tFont(tSub), subInk, Math.min(320, W - 32), tEm(tSub), rtl);
  const label = text(c.words.count, tFont(tLab), ink, W - 32, tEm(tLab), rtl);
  const subY = (shR ?? okR).y - 22 - sub.h, labelY = subY - 8 - label.h;
  const top = Math.max(H * 0.04, 16);
  const filmH = Math.max(160, Math.min(Math.round(W * MOMENT_VIEW.day7orig[1] / MOMENT_VIEW.day7orig[0]) + 40, labelY - 8 - top));
  const filmR = { x: 0, y: top + Math.max(0, (labelY - 8 - top - filmH) / 2), w: W, h: filmH };

  // its player first, unseen: no file for this look yet, the phone cannot read it or is too busy to have it ready in 2.5 s → today's scene
  const suit = await readyMoment('day7orig', W, filmH, 2500);
  if (!suit) return false;

  const pics: number[] = [];
  const pic = (key: string, make: () => HTMLCanvasElement | Promise<HTMLCanvasElement | null> | null) => { const i = want(key, make); pics.push(i); return i; };
  const s = new Scene(W, H);
  s.data.start = 'in';
  s.layer({ k: 1, c: argb(PAPER), x: 0, y: 0, w: W, h: H });
  const labelL = s.layer({ i: pic(`${label.key}|${SC}`, () => label.draw(SC)), x: (W - label.w) / 2, y: labelY, w: label.w, h: label.h, op: 0 });
  const subL = s.layer({ i: pic(`${sub.key}|${SC}`, () => sub.draw(SC)), x: (W - sub.w) / 2, y: subY, w: sub.w, h: sub.h, op: 0 });
  // Continue (cel.css .cel-ok, the theme's deep gradient)
  const okL = s.layer({ i: pic(`${ok.key}|${SC}`, () => ok.draw(SC)), x: okR.x - 20, y: okR.y - 20, w: ok.w + 40, h: ok.h + 40, op: 0 });
  s.layer({ i: pic(`${ok.T.key}|${SC}`, () => ok.T.draw(SC)), x: 20 + (ok.w - ok.T.w) / 2, y: 20 + (ok.h - ok.T.h) / 2, w: ok.T.w, h: ok.T.h, p: okL });
  const okBtn = s.region([okR.x - 4, okR.y - 4, ok.w + 8, ok.h + 8], [], 'ok', false, true);
  // Share: a white button with a soft green edge and lip, the word in the streak's colour
  let shL = -1, shBtn = -1;
  if (shR && c.words.share) {
    const edge = '#a9d6c6';
    const shT = text(c.words.share.toUpperCase(), tFont(cssText('cel-ok sx-ok', IN)), ink, shR.w - 24, 0.04, rtl);
    shL = s.layer({ i: pic(`d7-share|${Math.round(shR.w)}x${Math.round(shR.h)}|${SC}`, () => drawCanvas(shR.w, shR.h + 4, SC, (g) => {
      round(g, 1.5, 4, shR.w - 3, shR.h - 1.5, Math.min(16, shR.h / 2)); g.fillStyle = edge; g.fill();
      round(g, 1.5, 1.5, shR.w - 3, shR.h - 3, Math.min(16, shR.h / 2)); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = edge; g.stroke();
    })), x: shR.x, y: shR.y, w: shR.w, h: shR.h + 4, op: 0 });
    s.layer({ i: pic(`${shT.key}|${SC}`, () => shT.draw(SC)), x: (shR.w - shT.w) / 2, y: (shR.h - shT.h) / 2, w: shT.w, h: shT.h, p: shL });
  }
  const skipR = s.region(null, ['skip'], 'skip', false);
  const closeR = s.region(null, [], 'ok', false, true);
  // after the screen-wide regions: the last region added is asked first
  if (shR) shBtn = s.region([shR.x - 4, shR.y - 4, shR.w + 8, shR.h + 8], [], 'share', false, true);
  const rise = (l: number, dl: number, dy = 10, d = 450) => s.anim(l, [{ opacity: 0, transform: `translateY(${dy}px)` }, { opacity: 1, transform: 'none' }],
    { d, dl, easing: 'cubic-bezier(.2, 1.4, .4, 1)', fill: 'backwards' });
  s.cue('in', () => {
    s.ev(0, 'start');
    s.tap(300, skipR, true);
    rise(labelL, WORDS);
    s.anim(subL, [{ opacity: 0 }, { opacity: 1 }], { d: 400, dl: WORDS + 200, fill: 'backwards' });
    rise(okL, OK, 14);
    if (shL >= 0) { rise(shL, OK + 120, 14); s.tap(OK, shBtn, true); }
    s.tap(OK, okBtn, true);
    s.tap(OK, skipR, false);
    s.tap(OK, closeR, true);
  });
  // a tap while it plays: the film to its last pose, everything else to its end picture
  s.cue('skip', () => {
    s.tap(0, skipR, false);
    s.tap(0, okBtn, true);
    if (shBtn >= 0) s.tap(0, shBtn, true);
    s.tap(400, closeR, true);
  }, { fin: true });

  let played: Played | null = null, closed = false;
  let done!: () => void;
  const finished = new Promise<void>((r) => { done = r; });
  const close = () => {
    if (closed) return;
    closed = true;
    window.removeEventListener('hashchange', close);
    document.removeEventListener('keydown', onKey);
    suit.hide();
    holdPage(false);
    void (played?.end(280) ?? Promise.resolve()).then(() => done());
  };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' || e.key === 'Enter') close(); };
  const on = (e: MomentEvent) => {
    if (e.n === 'ok') close();
    else if (e.n === 'share') c.onShare?.();
    else if (e.n === 'start') suit.start(0, filmR);
    else if (e.n === 'skip') suit.play(false);
  };
  s.own.push(...pics);
  await ready(pics, 2500);
  try { played = await play(s, on); } catch { suit.hide(); return false; }
  window.addEventListener('hashchange', close);
  document.addEventListener('keydown', onKey);
  holdPage(true);
  await finished;
  return true;
}
