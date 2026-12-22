// "5 in a row!" (Marwan 2026-12-22, like Duolingo): between two cards the screen goes dark, the user's own character
// flies in from above the screen turning, lands with a squash and stands happy, and "5 in a row!" pops under it. It
// clears by itself after ~1.5 s, or at a tap. Played by the phone; nothing on the web (the bar glows there).
import { DEFAULT, figureSvg, parse } from '../../ui/figure';
import { ct } from '../../i18n/course';
import { dir } from '../../i18n';
import { Scene, drawCanvas, momentsNative, play, ready, want } from '../moment';
import { FONT, load, text } from './draw';

/** Resolves once the moment is gone (at once when moments are not the phone's). */
export async function playCombo(n: number, relit = false): Promise<void> {
  if (!momentsNative()) return;
  try {
    const SC = Math.min(3, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight;
    const code = (() => { try { return localStorage.getItem('rankFigure'); } catch { return null; } })();
    const fig = parse(code) ?? DEFAULT;
    const cw = Math.round(Math.min(W * 0.46, 220)), ch = Math.round(cw * 1.15);
    const figI = want(`combo|fig|${code}|${cw}|${SC}`, async () => {
      const im = await load(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(figureSvg(fig, { still: true, cheer: true, size: cw }))}`);
      const k = Math.min(cw / (im.naturalWidth || cw), ch / (im.naturalHeight || ch));
      const w = (im.naturalWidth || cw) * k, h = (im.naturalHeight || ch) * k;
      return drawCanvas(cw, ch, SC, (g) => g.drawImage(im, (cw - w) / 2, ch - h, w, h));
    });
    const t = text(ct('c.combo', { n }), `900 ${Math.round(Math.min(44, W * 0.11))}px ${FONT}`, '#ffffc800', W - 48, 0, dir() === 'rtl');
    const txI = want(`${t.key}|${SC}!`, () => t.draw(SC));
    // a dimmed lantern came back (plan item 17): one line under the count
    const t2 = relit ? text(ct('c.relit'), `800 ${Math.round(Math.min(22, W * 0.055))}px ${FONT}`, '#ffffffff', W - 48, 0, dir() === 'rtl') : null;
    const t2I = t2 ? want(`${t2.key}|${SC}!`, () => t2.draw(SC)) : null;
    const shI = want(`combo|sh|${cw}|${SC}`, () => drawCanvas(cw, 24, SC, (g) => { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(cw / 2, 12, cw * 0.34, 9, 0, 0, Math.PI * 2); g.fill(); }));
    const s = new Scene(W, H);
    const cx = (W - cw) / 2, cy = H * 0.5 - ch * 0.75;
    const dark = s.layer({ k: 1, c: '#e6000000', x: 0, y: 0, w: W, h: H, op: 0 });
    const shadow = s.layer({ i: shI, x: cx, y: cy + ch - 12, w: cw, h: 24, op: 0 });
    const me = s.layer({ i: figI, x: cx, y: cy, w: cw, h: ch, ox: 0.5, oy: 1 });
    const word = s.layer({ i: txI, x: (W - t.w) / 2, y: cy + ch + 22, w: t.w, h: t.h, op: 0 });
    const word2 = t2 && t2I ? s.layer({ i: t2I, x: (W - t2.w) / 2, y: cy + ch + 22 + t.h + 12, w: t2.w, h: t2.h, op: 0 }) : null;
    const tap = s.region(null, [], 'done', true);
    void tap;
    s.cue('go', () => {
      s.anim(dark, [{ opacity: 0 }, { opacity: 1 }], { d: 220, easing: 'ease-out' });
      // in from above and to the side, turning one and a quarter times, slowing as it comes down
      s.anim(me, [
        { transform: `translate(${-W * 0.55}px, ${-H * 0.7}px) rotate(-450deg) scale(.6)` },
        { transform: 'translate(0px, 0px) rotate(0deg) scale(1, 1)', offset: 0.62 },
        { transform: 'translate(0px, 0px) scale(1.18, .8)', offset: 0.72 },
        { transform: 'translate(0px, -14px) scale(.94, 1.08)', offset: 0.84 },
        { transform: 'translate(0px, 0px) scale(1, 1)' },
      ], { d: 780, easing: 'cubic-bezier(.25, .8, .35, 1)' });
      s.anim(shadow, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 0, transform: 'scale(.3)', offset: 0.55 }, { opacity: 1, transform: 'scale(1)' }], { d: 780 });
      s.anim(word, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1.15)', offset: 0.6 }, { opacity: 1, transform: 'scale(1)' }], { d: 380, dl: 560, easing: 'ease-out', fill: 'backwards' });
      if (word2) s.anim(word2, [{ opacity: 0, transform: 'translate(0px, 10px)' }, { opacity: 1, transform: 'translate(0px, 0px)' }], { d: 320, dl: 820, easing: 'ease-out', fill: 'backwards' });
      // a small happy bounce while it stands
      s.anim(me, [{ transform: 'translate(0px, 0px) scale(1, 1)' }, { transform: 'translate(0px, -10px) scale(.97, 1.04)', offset: 0.5 }, { transform: 'translate(0px, 0px) scale(1, 1)' }], { d: 420, dl: 900, easing: 'ease-in-out', fill: 'backwards' });
      s.hap(480, [18]); s.hap(600, [8, 30, 8]);
      s.ev(relit ? 1900 : 1500, 'done');
    });
    s.data.start = 'go';
    const imgs = [figI, txI, shI, ...(t2I ? [t2I] : [])];
    s.own.push(...imgs);
    await ready(imgs, 500);
    let done!: () => void;
    const over = new Promise<void>((r) => { done = r; });
    let ended = false;
    const p = await play(s, (e) => { if (e.n === 'done' && !ended) { ended = true; void p.end(160).then(done, done); } });
    setTimeout(() => { if (!ended) { ended = true; void p.end(160).then(done, done); } }, 2600);
    await over;
  } catch { /* nothing shown: the lesson goes on */ }
}
