// The opening flare (src/ui/flare.ts) as layers of a phone moment: the same pieces (god rays, bloom, khatam, shock
// rings, sparkles) drawn from the same SVG, moved by the same keyframes, timings and easing, so a chest, badge, gift,
// streak or rank moment bursts on the phone exactly as it did on the page. Built from data, nothing read from a page.
import { argb, svgCanvas, want, type Scene } from '../moment';
import { FLARE_SPARKS, flareColors, flareInner, type Art, type Rarity } from '../../ui/flare';
import { momentLight } from '../../ui/juice';

type Piece = keyof Art;
const E = 'cubic-bezier(.15,.75,.3,1)';
const SOFT = new Set<Piece>(['rays', 'rays2', 'spark', 'spark2']);

export interface NFlare {
  /** Records the burst into the cue being built, starting `dl` ms after the cue's clock. */
  burst(dl?: number): void;
  /** The end picture (a skip): the ray wheel at rest behind the prize when it is kept (hold 0). */
  still(): void;
}

/**
 * Lays a flare's layers into `s` (all hidden until `burst`), centred on (x, y) of `parent` (-1: the screen), `S` across,
 * as flare(host, r, { x, y, size: S, hold }) does. Its pictures go into `pics` (for `ready`).
 */
/** `bloomOnly`: just the soft bloom of light, no ray wheel, star, rings or sparks (an award that carries its own detail). */
export function nFlare(s: Scene, pics: number[], r: Rarity, x: number, y: number, S: number, sc: number, hold = 2600, parent = -1, bloomOnly = false): NFlare {
  const inner = flareInner(r);
  const slow = momentLight();
  // The soft pieces (rays, sparkles) at one pixel per CSS pixel, at most 640, as the page's flare draws them: at the
  // phone's full scale the ray wheel was a 1238 px picture and the bloom 1.9 MB to hand over, which held a slow phone's
  // chest prizes back by seconds (QA run 102). The bloom is a plain radial gradient, which the phone draws itself.
  const pic = (piece: Piece, d: number) => {
    const k = SOFT.has(piece) ? Math.min(1, 640 / d) : sc;
    const i = want(`flare|${r}|${piece}|${Math.round(d)}|${k.toFixed(2)}`, () => svgCanvas(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${inner[piece]}</svg>`, d, d, k));
    pics.push(i);
    return i;
  };
  const at = (d: number, op = 0, p = parent) => ({ x: x - d / 2, y: y - d / 2, w: d, h: d, p, op });
  // God rays: an outer layer that comes in and fades, a picture inside it that keeps turning (both turn the layer, so
  // they are two layers here; on the page `transform` and `rotate` add up on one element).
  const wheels: { outer: number; inner: number; dir: number }[] = [];
  if (r >= 1 && !bloomOnly) {
    const list: [Piece, number][] = [['rays', r >= 3 ? 1.5 : 1.25], ...(inner.rays2 ? [['rays2', 1.3] as [Piece, number]] : [])];
    list.forEach(([piece, k], i) => {
      const d = S * k;
      const outer = s.layer({ k: 1, c: '#00000000', ...at(d) });
      const inn = s.layer({ i: pic(piece, d), x: 0, y: 0, w: d, h: d, p: outer, op: 1 });
      wheels.push({ outer, inner: inn, dir: i ? -1 : 1 });
    });
  }
  const [hi, c] = flareColors(r);
  const bloom = s.layer({ k: 3, st: [[0, argb('#ffffff', 0.95)], [0.25, argb(hi, 0.8)], [0.6, argb(c, 0.3)], [1, argb(c, 0)]], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, ...at(S * 1.1) });
  const khatam = bloomOnly ? -1 : s.layer({ i: pic('khatam', S * 0.62), ...at(S * 0.62) });
  const rings = bloomOnly ? [] : Array.from({ length: r >= 2 ? 2 : 1 }, () => s.layer({ i: pic('ring', S * 0.7), ...at(S * 0.7) }));
  const n = bloomOnly ? 0 : slow ? Math.ceil(FLARE_SPARKS[r] / 2) : FLARE_SPARKS[r];
  const sparks = Array.from({ length: n }, (_, i) => {
    const k = 0.07 + ((i * 53) % 7) / 100;
    const d = S * k;
    return s.layer({ i: pic(inner.spark2 && i % 3 === 0 ? 'spark2' : 'spark', S * 0.13), ...at(d) });
  });

  return {
    still() {
      if (hold) return;
      for (const w of wheels) { s.set(w.outer, { op: r >= 3 ? 0.95 : 0.6, sx: 1, sy: 1, r: w.dir * 20 }); if (r >= 3 && !slow) s.anim(w.inner, [{ rotate: '0deg' }, { rotate: `${w.dir * 360}deg` }], { d: w.dir < 0 ? 30000 : 22000, it: 0, easing: 'linear' }); }
    },
    burst(dl = 0) {
      for (const w of wheels) {
        const peak = r >= 3 ? 0.95 : 0.6;
        s.anim(w.outer, [{ opacity: 0, transform: 'scale(.3) rotate(0deg)' }, { opacity: peak, transform: `scale(1) rotate(${w.dir * 20}deg)` }], { d: 700, dl, easing: E });
        if (r >= 3 && !slow) s.anim(w.inner, [{ rotate: '0deg' }, { rotate: `${w.dir * 360}deg` }], { d: w.dir < 0 ? 30000 : 22000, dl, it: 0, easing: 'linear' });
        if (hold) s.anim(w.outer, [{ opacity: peak }, { opacity: 0 }], { d: 600, dl: dl + hold, easing: 'ease-in' });
      }
      s.anim(bloom, [{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(.9)', offset: 0.25 }, { opacity: 0, transform: 'scale(1.25)' }], { d: 900 + r * 120, dl, easing: E });
      if (khatam >= 0) s.anim(khatam, [{ opacity: 0, transform: 'scale(.2) rotate(-45deg)' }, { opacity: 1, transform: 'scale(.95) rotate(0deg)', offset: 0.4 }, { opacity: 0, transform: 'scale(1.35) rotate(22deg)' }], { d: 1100, dl, easing: E });
      rings.forEach((l, i) => s.anim(l, [{ opacity: 0.95, transform: 'scale(.15)' }, { opacity: 0, transform: `scale(${1.5 + i * 0.35})` }], { d: 800 + i * 200, dl: dl + 60 + i * 180, easing: E, fill: 'backwards' }));
      sparks.forEach((l, i) => {
        const ang = (i / n) * Math.PI * 2 + (i % 3) * 0.31, dist = S * (0.32 + ((i * 37) % 10) / 34);
        const px = Math.cos(ang) * dist, py = Math.sin(ang) * dist;
        s.anim(l, [{ opacity: 0, transform: 'translate(0px, 0px) scale(.2) rotate(0deg)' },
          { opacity: 1, transform: `translate(${(px * 0.7).toFixed(1)}px, ${(py * 0.7).toFixed(1)}px) scale(1.15) rotate(45deg)`, offset: 0.45 },
          { opacity: 0, transform: `translate(${px.toFixed(1)}px, ${(py + 14).toFixed(1)}px) scale(.4) rotate(90deg)` }],
        { d: 900 + (i % 4) * 140, dl: dl + 16 + 64 + (i % 5) * 40, easing: E });
      });
    },
  };
}
