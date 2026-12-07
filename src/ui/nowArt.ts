// The now-playing cover (owner 2026-12-07: "colored card of player… so it pops out"; then "not only violet… depending
// on the theme chosen"): handed to the phone's media card (Android notification / lock screen, PlaybackService.java) and
// to the page's Media Session (iPhone lock screen, Control Centre). Android 13+ colours the whole card from the cover
// and lays its own title over it, so the cover is a picture with no words: the chosen theme's own gradient edge to edge
// (deeper in dark mode), a glow of its neon, the gold ayah marker with its star, and the user's own character (every
// user has their own, owner rule) in front, head and shoulders, like the app icon; a user without one, the app's own
// character. On Android a violet cover is in the app (res/drawable-nodpi/media_cover.png), so the card has a cover from
// its very first frame.
import { themeById, themeId, type BrandTheme } from './theme';

/** The user's character code (actor.ts myFigureCode, without loading the character code here). */
export function myFigureCode(): string | null {
  try { const c = localStorage.getItem('rankFigure'); return c && /^[0-9a-z]{14}(?:[0-9a-z]{8})?$/.test(c) ? c : null; } catch { return null; }
}

// Big enough for a card that lays the cover edge to edge behind its words (Marwan 2026-12-07, Tecno: the 320 px cover
// stayed a small square on a grey card), still well under the session's limit (320 dp).
const S = 512;
let made: { key: string; url: string } | null = null;
const dark = () => matchMedia('(prefers-color-scheme: dark)').matches;
/** What the cover depends on: the character, the theme, light or dark. */
export const artKey = () => `${myFigureCode() ?? ''}|${themeId()}|${dark() ? 1 : 0}`;

const load = (src: string) => new Promise<HTMLImageElement>((ok, no) => {
  const i = new Image();
  i.onload = () => ok(i);
  i.onerror = no;
  i.src = src;
});
const cap = <T>(p: Promise<T>, ms: number) => Promise.race([p, new Promise<never>((_, no) => setTimeout(() => no(new Error('slow')), ms))]);

/** The eight-pointed marker (two rounded squares, one turned 45°) as one path. */
function marker(g: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  g.beginPath();
  for (const turn of [0, Math.PI / 4]) {
    g.save(); g.translate(cx, cy); g.rotate(turn);
    g.roundRect(-r, -r, 2 * r, 2 * r, r * 0.18);
    g.restore();
  }
}

/** The theme's own sky: its deep gradient corner to corner, a glow of its neon from the top left and a second from the
 *  bottom right; at night a shade deeper. */
function sky(g: CanvasRenderingContext2D, x: BrandTheme, night: boolean) {
  const bg = g.createLinearGradient(0, 0, S, S);
  x.fill.forEach((c, i) => bg.addColorStop(x.fill.length > 1 ? i / (x.fill.length - 1) : 0, c));
  g.fillStyle = bg;
  g.fillRect(0, 0, S, S);
  if (night) { g.fillStyle = 'rgba(4, 2, 12, .34)'; g.fillRect(0, 0, S, S); }
  const glow = (cx: number, cy: number, r: number, col: string, a: number) => {
    const gr = g.createRadialGradient(cx, cy, 0, cx, cy, r);
    gr.addColorStop(0, rgbaOf(col, a));
    gr.addColorStop(1, rgbaOf(col, 0));
    g.fillStyle = gr;
    g.fillRect(0, 0, S, S);
  };
  g.save();
  g.globalCompositeOperation = 'screen';
  glow(S * 0.18, S * 0.12, S * 0.85, x.neon[0], night ? 0.42 : 0.55);
  glow(S * 0.95, S * 0.98, S * 0.7, x.neon[x.neon.length - 1], night ? 0.22 : 0.3);
  g.restore();
}
function rgbaOf(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

/** A JPEG data URL of the cover, or '' (the app's own cover stays). */
export async function nowArt(): Promise<string> {
  const code = myFigureCode() ?? '';
  const key = artKey();
  if (made && made.key === key) return made.url;
  try {
    const x = themeById(themeId());
    const c = document.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext('2d')!;
    {
      const { figureSvg, parse, DEFAULT } = await import('./figure');
      const f = (code ? parse(code) : null) ?? DEFAULT;
      const svg = figureSvg(f, { still: true }).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="838" ');
      const fig = await cap(load(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`), 3000);
      sky(g, x, dark());
      // The gold marker behind the head, edged in cream, and the small white star above it (as on the icon).
      const cx = S / 2, cy = S * 0.5, r = S * 0.3;
      g.save(); g.shadowColor = 'rgba(0, 0, 0, .28)'; g.shadowBlur = S * 0.05; g.shadowOffsetY = S * 0.012;
      marker(g, cx, cy, r + S * 0.035); g.fillStyle = '#fff4dc'; g.fill('nonzero');
      g.restore();
      marker(g, cx, cy, r); g.fillStyle = '#ffc800'; g.fill('nonzero');
      g.save(); g.translate(cx, S * 0.075); g.fillStyle = '#fff';
      g.beginPath();
      for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4, d = k % 2 ? S * 0.012 : S * 0.045; g.lineTo(Math.sin(a) * d, -Math.cos(a) * d); }
      g.closePath(); g.fill(); g.restore();
      // Head and shoulders, as on the icon: the drawing's box is 200 × 262 and the top of the head sits near y 28, so it
      // is scaled for the head to start a fifth of the way down and the shoulders to reach the foot.
      const k = S / 168;
      g.drawImage(fig, 0, 0, fig.naturalWidth, fig.naturalHeight, cx - 100 * k, S * 0.2 - 28 * k, 200 * k, 262 * k);
    }
    const url = c.toDataURL('image/jpeg', 0.9);
    if (!url.startsWith('data:image/jpeg')) return '';
    made = { key, url };
    return url;
  } catch {
    return '';
  }
}

/** The colour phones that tint the whole card from the notification take (Android 8–12, some makers' skins): the
 *  theme's deepest stop, a shade deeper at night. */
export function cardColor(): string {
  const x = themeById(themeId());
  return x.fill[0];
}
