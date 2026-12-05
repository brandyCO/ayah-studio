// A lantern blown out on a mistake (owner 2026-12-05), played by the phone over the lesson's lamp row: the flame
// flickers hard, is blown sideways and goes out, three puffs of smoke rise, the lantern shakes and turns grey.
// The same art as everywhere (ui/lanternArt.ts), the same timing as the web's (learn.css .lamp.dimming).
import { lanternPieces } from '../../ui/lanternArt';
import { Scene, momentsNative, play, ready, want } from '../moment';
import { svgCanvas } from './draw';

const PUFF = '<circle cx="10" cy="10" r="9" fill="#a7afab"/>';

/** Plays it at `r` (x, y, w, h: the lamp's box in CSS px of the screen); nothing when moments are not the phone's. */
export async function playBlowOut(r: [number, number, number, number], dark: boolean): Promise<void> {
  if (!momentsNative()) return;
  try {
    const SC = Math.min(3, window.devicePixelRatio || 1);
    const [x, y, w, h] = r;
    const P = lanternPieces(dark), vb = '0 0 24 30';
    const pics: number[] = [];
    const pic = (k: string, inner: string, pw = w, ph = h, box = vb) => { const i = want(`bo|${k}|${pw}x${ph}|${SC}`, () => svgCanvas(pw, ph, box, inner, SC)); pics.push(i); return i; };
    const litI = pic('lit', P.lit), outI = pic(`out${dark ? 'd' : ''}`, P.out), flI = pic('fl', P.flame), glI = pic('gl', P.glow), puI = pic('pu', PUFF, 20, 20, '0 0 20 20');
    const s = new Scene(innerWidth, innerHeight);
    // the lantern turns about a point near its cap, as if hanging
    const holder = s.layer({ k: 1, c: '#00000000', x, y, w, h, ox: 0.5, oy: 0.2 });
    const glow = s.layer({ i: glI, x: 0, y: 0, w, h, p: holder });
    s.layer({ i: outI, x: 0, y: 0, w, h, p: holder });
    const lit = s.layer({ i: litI, x: 0, y: 0, w, h, p: holder });
    // the flame turns about its own foot (12, 21 in the 24 × 30 box)
    const flame = s.layer({ i: flI, x: 0, y: 0, w, h, ox: 0.5, oy: 0.7, p: holder });
    const k = w / 24, puffs = [[12, 9, 2.2], [13.5, 7, 1.7], [11, 5.4, 1.3]].map(([cx, cy, rr]) =>
      s.layer({ i: puI, x: x + (cx - rr) * k, y: y + (cy - rr) * k, w: 2 * rr * k, h: 2 * rr * k, op: 0 }));
    s.cue('go', () => {
      s.anim(flame, [
        { transform: 'none', opacity: 1 }, { transform: 'scale(1.12, .86)', offset: 0.18 }, { transform: 'scale(.86, 1.16) rotate(-6deg)', offset: 0.34 },
        { transform: 'scale(1.05, .9) rotate(8deg)', opacity: 1, offset: 0.5 }, { transform: `translate(${3 * k}px, 0) scale(.1) rotate(24deg)`, opacity: 0 },
      ], { d: 500, easing: 'ease-in' });
      s.anim(glow, [{ opacity: 1 }, { opacity: 0 }], { d: 500, easing: 'ease-in' });
      s.anim(lit, [{ opacity: 1 }, { opacity: 0 }], { d: 500, dl: 320, easing: 'ease-out', fill: 'backwards' });
      s.anim(holder, [
        { transform: 'rotate(0deg)' }, { transform: 'rotate(-11deg)', offset: 0.15 }, { transform: 'rotate(9deg)', offset: 0.35 },
        { transform: 'rotate(-6deg)', offset: 0.55 }, { transform: 'rotate(3deg)', offset: 0.75 }, { transform: 'rotate(0deg)' },
      ], { d: 750, dl: 320, easing: 'cubic-bezier(.3, .6, .3, 1)', fill: 'backwards' });
      puffs.forEach((l, i) => s.anim(l, [
        { opacity: 0, transform: 'scale(.3)' }, { opacity: 0.85, transform: 'scale(.7)', offset: 0.2 }, { opacity: 0, transform: `translate(${5 * k}px, ${-14 * k}px) scale(2)` },
      ], { d: 1000, dl: 360 + i * 80, easing: 'ease-out', fill: 'backwards' }));
      s.hap(0, [10, 40, 6]);
    });
    s.data.start = 'go';
    s.own.push(...pics);
    await ready(pics, 600);
    const p = await play(s, () => {});
    setTimeout(() => void p.end(120), 1250);
  } catch { /* the lamp row shows it dark already */ }
}
